#!/usr/bin/env node
/**
 * Build a print-oriented PDF for every MDX deck using Typst.
 *
 * The source structure comes from the same MDX AST used by the site, but the
 * output is rendered by Typst instead of the browser stylesheet. Only the
 * reading-page content is included: the Mappa concettuale is not part of this
 * pipeline, and JSX components other than the static allowlist are skipped by
 * default so future interactive widgets never leak into the PDFs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { toString as mdastToString } from 'mdast-util-to-string';
import {
  TRACK_LABELS,
  classifyCallout,
  getJsxAttr,
  loadAllSources,
  parseInlineMarkdown,
  rootDir,
} from './lib/source.mjs';

const outDir = path.join(rootDir, 'public/pdf');
const workDir = path.join(outDir, '.src');
const typstBin = process.env.TYPST || 'typst';

/** JSX components that are static markup and safe to include in PDFs. */
const PDF_STATIC_COMPONENTS = new Set(['Collapse']);

const MATH_SPACING = {
  ',': '#h(0.1667em)',
  ':': '#h(0.2222em)',
  ';': '#h(0.2778em)',
  ' ': '#h(0.25em)',
  '!': '#h(-0.1667em)',
  quad: '#h(1em)',
  qquad: '#h(2em)',
  enspace: '#h(0.5em)',
};

const MATH_COMMANDS = {
  sum: 'sum',
  min: 'min',
  max: 'max',
  log: 'log',
  ln: 'ln',
  exp: 'exp',
  lim: 'lim',
  sin: 'sin',
  cos: 'cos',
  tan: 'tan',
  bmod: 'mod',
  infty: 'infinity',
  cdot: 'dot',
  times: 'times',
  pm: 'plus.minus',
  mp: 'minus.plus',
  le: '<=',
  leq: '<=',
  ge: '>=',
  geq: '>=',
  ne: '!=',
  neq: '!=',
  approx: 'approx',
  equiv: 'equiv',
  to: '->',
  rightarrow: '->',
  leftarrow: '<-',
  implies: '=>',
  iff: '<=>',
  ldots: '...',
  dots: '...',
  cdots: 'dots.h',
  in: 'in',
  notin: 'in.not',
  subset: 'subset',
  subseteq: 'subset.eq',
  cup: 'union',
  cap: 'sect',
  forall: 'forall',
  exists: 'exists',
  partial: 'diff',
  nabla: 'nabla',
  alpha: 'alpha',
  beta: 'beta',
  gamma: 'gamma',
  delta: 'delta',
  epsilon: 'epsilon',
  zeta: 'zeta',
  eta: 'eta',
  theta: 'theta',
  iota: 'iota',
  kappa: 'kappa',
  lambda: 'lambda',
  mu: 'mu',
  nu: 'nu',
  xi: 'xi',
  pi: 'pi',
  rho: 'rho',
  sigma: 'sigma',
  tau: 'tau',
  upsilon: 'upsilon',
  phi: 'phi',
  chi: 'chi',
  psi: 'psi',
  omega: 'omega',
  Gamma: 'Gamma',
  Delta: 'Delta',
  Theta: 'Theta',
  Lambda: 'Lambda',
  Xi: 'Xi',
  Pi: 'Pi',
  Sigma: 'Sigma',
  Phi: 'Phi',
  Psi: 'Psi',
  Omega: 'Omega',
};

const MATH_RAW_WORDS = new Set([
  'min',
  'max',
  'log',
  'ln',
  'exp',
  'lim',
  'sin',
  'cos',
  'tan',
  'mod',
  'sum',
]);

function typstString(value) {
  return JSON.stringify(String(value));
}

function escapeMarkup(value) {
  return String(value)
    .replaceAll('\\', '\\\\')
    .replace(/([#*_`$<>@\[\]~])/g, '\\$1')
    .replaceAll('//', '\\/\\/')
    .replaceAll('/*', '\\/\\*')
    .replace(/\r?\n/g, ' ');
}

function protectLineStarts(markup) {
  return markup
    .split('\n')
    .map((line) => line.replace(/^(\s*)([=\-+/])/, (_, space, char) => `${space}\\${char}`))
    .join('\n');
}

function indentLines(text, prefix) {
  return String(text)
    .split('\n')
    .map((line) => (line.trim() ? `${prefix}${line}` : ''))
    .join('\n');
}

function typstImagePath(url) {
  const value = String(url ?? '');
  if (/^[a-z]+:\/\//i.test(value)) {
    throw new Error(`Remote image URLs are not supported in PDF export: ${value}`);
  }
  const relative = value.startsWith('/') ? value.slice(1) : value;
  return `/${relative.startsWith('public/') ? relative : `public/${relative}`}`;
}

function readRawGroup(src, index) {
  let i = index;
  while (i < src.length && /\s/.test(src[i])) i++;
  if (src[i] !== '{') {
    throw new Error(`Expected {...} in math near: ${src.slice(index, index + 30)}`);
  }
  let depth = 0;
  for (let j = i; j < src.length; j += 1) {
    if (src[j] === '\\') {
      j += 1;
      continue;
    }
    if (src[j] === '{') depth += 1;
    else if (src[j] === '}') {
      depth -= 1;
      if (depth === 0) {
        return { raw: src.slice(i + 1, j), end: j + 1 };
      }
    }
  }
  throw new Error(`Unclosed brace in math near: ${src.slice(index, index + 30)}`);
}

function readMathGroup(src, index) {
  const group = readRawGroup(src, index);
  return { ...group, text: latexToTypst(group.raw) };
}

function translateMathCommand(cmd) {
  if (cmd in MATH_COMMANDS) return MATH_COMMANDS[cmd];
  throw new Error(`Unsupported LaTeX math command \\${cmd}`);
}

/**
 * Translate the LaTeX math used in the decks into Typst math syntax.
 * Supports the constructs used by the content build and fails loudly on an
 * unknown command rather than silently dropping a formula.
 */
function latexToTypst(source) {
  const src = String(source ?? '');
  let out = '';
  let i = 0;

  while (i < src.length) {
    const ch = src[i];

    if (ch === '\\') {
      const next = src[i + 1];
      if (next === undefined) {
        i += 1;
        break;
      }
      if (!/[A-Za-z]/.test(next)) {
        i += 2;
        if (next in MATH_SPACING) {
          out += MATH_SPACING[next];
        } else if (next === '\\') {
          out += ' \\ ';
        } else if ('{}$#%&_'.includes(next)) {
          out += `\\${next}`;
        } else {
          out += next;
        }
        continue;
      }
      let j = i + 1;
      while (j < src.length && /[A-Za-z]/.test(src[j])) j += 1;
      const cmd = src.slice(i + 1, j);
      i = j;

      if (cmd in MATH_SPACING) {
        out += MATH_SPACING[cmd];
        continue;
      }
      if (
        [
          'left',
          'right',
          'big',
          'Big',
          'bigg',
          'Bigg',
          'bigl',
          'bigr',
          'Bigl',
          'Bigr',
          'displaystyle',
          'textstyle',
        ].includes(cmd)
      ) {
        continue;
      }
      if (cmd === 'text' || cmd === 'textrm') {
        const group = readRawGroup(src, i);
        i = group.end;
        out += typstString(group.raw);
        continue;
      }
      if (cmd === 'mathrm' || cmd === 'operatorname' || cmd === 'mathbf') {
        const group = readMathGroup(src, i);
        i = group.end;
        out += `op(${typstString(group.text)})`;
        continue;
      }
      if (cmd === 'frac') {
        const first = readMathGroup(src, i);
        const second = readMathGroup(src, first.end);
        i = second.end;
        out += `frac(${first.text.trim()}, ${second.text.trim()})`;
        continue;
      }
      if (cmd === 'sqrt') {
        const group = readMathGroup(src, i);
        i = group.end;
        out += `sqrt(${group.text.trim()})`;
        continue;
      }
      if (cmd === 'mathrel') {
        const group = readRawGroup(src, i);
        i = group.end;
        const raw = group.raw.trim();
        if (raw === '+' && src[i] === '=') {
          i += 1;
          out += 'op("+=")';
        } else {
          out += `op(${typstString(latexToTypst(raw))})`;
        }
        continue;
      }
      out += translateMathCommand(cmd);
      continue;
    }

    if (ch === '_' || ch === '^') {
      i += 1;
      if (i >= src.length) {
        out += ch;
        break;
      }
      if (src[i] === '{') {
        const group = readRawGroup(src, i);
        i = group.end;
        out += `${ch}(${latexToTypst(group.raw).trim()})`;
      } else if (src[i] === '\\') {
        let j = i + 1;
        while (j < src.length && /[A-Za-z]/.test(src[j])) j += 1;
        const cmd = src.slice(i + 1, j);
        out += `${ch}(${translateMathCommand(cmd)})`;
        i = j;
      } else {
        out += `${ch}${src[i]}`;
        i += 1;
      }
      continue;
    }

    if (ch === '{') {
      const group = readRawGroup(src, i);
      i = group.end;
      out += latexToTypst(group.raw);
      continue;
    }

    if (ch === '}') {
      i += 1;
      continue;
    }

    if (/[A-Za-z]/.test(ch)) {
      let j = i + 1;
      while (j < src.length && /[A-Za-z]/.test(src[j])) j += 1;
      const word = src.slice(i, j);
      i = j;
      // Typst treats multi-letter words in math as identifiers; repeat
      // multi-letter variable names letter by letter like LaTeX does.
      out += MATH_RAW_WORDS.has(word) ? word : word.split('').join(' ');
      continue;
    }

    if (ch === '&') {
      out += '\\&';
      i += 1;
      continue;
    }
    if (ch === '~') {
      out += '#h(0.25em)';
      i += 1;
      continue;
    }
    if (/\s/.test(ch)) {
      out += ' ';
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }

  return out.trim();
}

function renderInlineNode(node, ctx) {
  switch (node.type) {
    case 'text':
      return escapeMarkup(node.value ?? '');
    case 'strong':
      return `*${renderInline(node.children, ctx)}*`;
    case 'emphasis':
      return `_${renderInline(node.children, ctx)}_`;
    case 'delete':
      return `#strike[${renderInline(node.children, ctx)}]`;
    case 'inlineCode':
      return `#raw(${typstString(node.value ?? '')})`;
    case 'inlineMath':
      return `$${latexToTypst(node.value)}$`;
    case 'math':
      return `$ ${latexToTypst(node.value)} $`;
    case 'link': {
      const label = renderInline(node.children, ctx) || escapeMarkup(node.url ?? '');
      return `#link(${typstString(node.url ?? '')})[${label}]`;
    }
    case 'image':
      return `#image(${typstString(typstImagePath(node.url))})`;
    case 'break':
      return '#linebreak()';
    case 'mdxJsxTextElement':
      if (PDF_STATIC_COMPONENTS.has(node.name)) {
        return renderInline(node.children, ctx);
      }
      recordSkipped(ctx, node.name);
      return '';
    case 'html':
      return escapeMarkup(node.value ?? '');
    default:
      if (Array.isArray(node.children)) return renderInline(node.children, ctx);
      if (node.value != null) return escapeMarkup(node.value);
      return '';
  }
}

function renderInline(nodes, ctx) {
  return (nodes ?? []).map((node) => renderInlineNode(node, ctx)).join('');
}

function recordSkipped(ctx, name) {
  const key = name || '(fragment)';
  ctx.skipped.set(key, (ctx.skipped.get(key) ?? 0) + 1);
}

function renderFigure(node, ctx) {
  const caption = node.alt ? `,\n  caption: [${escapeMarkup(node.alt)}]` : '';
  return `#figure(\n  image(${typstString(typstImagePath(node.url))}, width: 100%)${caption},\n)`;
}

function renderTable(node, ctx) {
  const rows = node.children ?? [];
  const colCount = rows.reduce((max, row) => Math.max(max, row.children?.length ?? 0), 0) || 1;
  const align = Array.from({ length: colCount }, (_, index) => {
    const value = node.align?.[index];
    return value === 'center' || value === 'right' ? value : 'left';
  });
  const alignValue = align.length === 1 ? align[0] : `(${align.join(', ')})`;
  const cells = (row) =>
    (row.children ?? []).map((cell) => `[${renderInline(cell.children, ctx)}]`).join(', ');
  const lines = [
    '#table(',
    `  columns: ${colCount},`,
    `  align: ${alignValue},`,
  ];
  if (rows[0]) lines.push(`  table.header(${cells(rows[0])}),`);
  for (const row of rows.slice(1)) lines.push(`  ${cells(row)},`);
  lines.push(')');
  return lines.join('\n');
}

function renderList(node, ctx, level = 0) {
  const indent = '  '.repeat(level);
  const marker = node.ordered ? '+' : '-';
  const lines = [];
  for (const item of node.children ?? []) {
    const children = item.children ?? [];
    let first = true;
    for (const child of children) {
      if (child.type === 'list') {
        if (first) {
          lines.push(`${indent}${marker}`);
          first = false;
        }
        lines.push(renderList(child, ctx, level + 1));
        continue;
      }
      if (child.type === 'paragraph') {
        const text = protectLineStarts(renderInline(child.children, ctx));
        if (first) {
          lines.push(`${indent}${marker} ${text}`);
          first = false;
        } else {
          lines.push('');
          lines.push(`${indent}  ${text}`);
        }
        continue;
      }
      const rendered = renderBlock(child, ctx);
      if (!rendered) continue;
      if (first) {
        lines.push(`${indent}${marker}`);
        first = false;
      }
      lines.push('');
      lines.push(indentLines(rendered, `${indent}  `));
      lines.push('');
    }
    if (first) lines.push(`${indent}${marker}`);
  }
  return lines.join('\n');
}

function renderCallout(node, ctx) {
  const children = [...(node.children ?? [])];
  let labelText = null;
  let labelMarkup = null;
  const first = children[0];
  if (first?.type === 'paragraph' && first.children?.[0]?.type === 'strong') {
    const strong = first.children[0];
    labelText = mdastToString(strong).trim();
    labelMarkup = renderInline(strong.children, ctx);
    const rest = first.children.slice(1);
    if (rest.length > 0 && rest[0].type === 'text') {
      rest[0] = { ...rest[0], value: String(rest[0].value ?? '').replace(/^\s+/, '') };
      if (!rest[0].value) rest.shift();
    }
    if (rest.length === 0) children.shift();
    else children[0] = { ...first, children: rest };
  }
  const tone = classifyCallout(labelText);
  const labelArg = labelMarkup ? `[${labelMarkup}]` : 'none';
  const body = renderBlocks(children, ctx);
  return `#callout(${labelArg}, tone: ${typstString(tone)})[\n${indentLines(body, '  ')}\n]`;
}

function renderBlock(node, ctx) {
  switch (node.type) {
    case 'paragraph': {
      const meaningful = (node.children ?? []).filter(
        (child) => !(child.type === 'text' && !String(child.value ?? '').trim()),
      );
      if (meaningful.length === 1 && meaningful[0].type === 'image') {
        return renderFigure(meaningful[0], ctx);
      }
      return protectLineStarts(renderInline(node.children, ctx));
    }
    case 'heading': {
      const level = Math.min(Math.max((node.depth ?? 1) - 1, 1), 5);
      return `${'='.repeat(level)} ${renderInline(node.children, ctx)}`;
    }
    case 'code':
      return `#codice(${typstString(node.lang || 'text')}, ${typstString(node.value ?? '')})`;
    case 'blockquote':
      return renderCallout(node, ctx);
    case 'list':
      return renderList(node, ctx);
    case 'table':
      return renderTable(node, ctx);
    case 'image':
      return renderFigure(node, ctx);
    case 'math':
      return `$ ${latexToTypst(node.value)} $`;
    case 'thematicBreak':
      return '#line(length: 100%)';
    case 'mdxJsxFlowElement': {
      if (node.name === 'Collapse') {
        const rawTitle = getJsxAttr(node, 'title');
        const titleSource =
          typeof rawTitle === 'string' && rawTitle.trim() ? rawTitle : 'Approfondimento';
        const titleMarkup = renderInline(parseInlineMarkdown(titleSource), ctx);
        const body = renderBlocks(node.children, ctx);
        return `#approfondimento([${titleMarkup}])[\n${indentLines(body, '  ')}\n]`;
      }
      if (PDF_STATIC_COMPONENTS.has(node.name)) {
        return renderBlocks(node.children, ctx);
      }
      // Future interactive components are discarded entirely from PDFs.
      recordSkipped(ctx, node.name);
      return '';
    }
    case 'mdxjsEsm':
    case 'yaml':
      return '';
    case 'html':
      throw new Error('Raw HTML blocks are not supported in the PDF export');
    default:
      throw new Error(`Unsupported MDX block type "${node.type}" in the PDF export`);
  }
}

function renderBlocks(nodes, ctx) {
  const parts = [];
  for (const node of nodes ?? []) {
    const rendered = renderBlock(node, ctx);
    if (rendered && rendered.trim()) parts.push(rendered.trim());
  }
  return parts.join('\n\n');
}

function countCollapseNodes(node) {
  if (!node || typeof node !== 'object') return 0;
  let total = node.type === 'mdxJsxFlowElement' && node.name === 'Collapse' ? 1 : 0;
  for (const child of node.children ?? []) total += countCollapseNodes(child);
  return total;
}

function renderModuleTypst(source) {
  const ctx = { skipped: new Map() };
  const trackLabel = TRACK_LABELS[source.track] ?? source.track;
  const title = source.title ?? source.id;
  const sectionCount = source.sections.length;
  const isCheatsheet = /\/cheatsheet-\d+$/.test(source.id);
  const collapseCount = isCheatsheet
    ? source.sections.reduce((total, section) => total + (section.groups?.length ?? 0), 0)
    : countCollapseNodes(source.tree);
  const metaParts = [
    `${sectionCount} ${sectionCount === 1 ? 'sezione' : 'sezioni'}`,
    `${collapseCount} ${collapseCount === 1 ? 'scheda' : 'schede'}`,
    `${source.readTime} min di lettura`,
  ];
  const kicker = isCheatsheet
    ? `${trackLabel} · Cheatsheet`
    : `${trackLabel} · Modulo ${String(source.order ?? 0).padStart(2, '0')}`;

  const parts = [
    '#import "/scripts/typst/dispensa.typ": dispensa, callout, codice, approfondimento',
    '',
    '#show: dispensa.with(',
    `  title: ${typstString(title)},`,
    `  summary: ${typstString(source.summary ?? '')},`,
    `  kicker: ${typstString(kicker)},`,
    `  meta: ${typstString(metaParts.join(' · '))},`,
    ')',
  ];

  const preamble = renderBlocks(source.preamble, ctx);
  if (preamble) parts.push('', preamble);

  source.sections.forEach((section, index) => {
    if (index > 0) parts.push('', '#pagebreak(weak: true)');
    parts.push('', `= ${section.number} · ${renderInline(section.titleNode.children, ctx)}`);
    const lead = renderBlocks(section.leadNodes, ctx);
    if (lead) parts.push('', lead);
    for (const group of section.groups) {
      parts.push('', `== ${group.number} · ${renderInline(group.titleNode.children, ctx)}`);
      const body = renderBlocks(group.nodes, ctx);
      if (body) parts.push('', body);
    }
  });

  return { content: `${parts.join('\n')}\n`, skipped: ctx.skipped };
}

function compileTypst(sourcePath, outputPath, moduleId) {
  try {
    execFileSync(typstBin, ['compile', '--root', rootDir, sourcePath, outputPath], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (error) {
    if (error.code === 'ENOENT') {
      throw new Error(
        `Typst is required to build the PDFs: install \`${typstBin}\` or set the TYPST environment variable.`,
      );
    }
    const stderr = error.stderr ? String(error.stderr) : error.message;
    throw new Error(
      `typst compile failed for ${moduleId}:\n${stderr.trim()}\nGenerated source: ${sourcePath}`,
    );
  }
}

function main() {
  const modules = loadAllSources();
  if (modules.length === 0) throw new Error('No MDX modules found');

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(workDir, { recursive: true });

  for (const source of modules) {
    const safeName = source.id.replaceAll('/', '-');
    const sourcePath = path.join(workDir, `${safeName}.typ`);
    const outputPath = path.join(outDir, `${source.id}.pdf`);
    const { content, skipped } = renderModuleTypst(source);
    fs.writeFileSync(sourcePath, content);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    compileTypst(sourcePath, outputPath, source.id);
    if (skipped.size > 0) {
      const detail = [...skipped.entries()]
        .map(([name, count]) => `${name}${count > 1 ? ` ×${count}` : ''}`)
        .join(', ');
      console.log(`skipped interactive PDF components in ${source.id}: ${detail}`);
    }
    const sizeKb = Math.max(1, Math.round(fs.statSync(outputPath).size / 1024));
    console.log(`built public/pdf/${source.id}.pdf (${sizeKb} KB)`);
  }

  fs.rmSync(workDir, { recursive: true, force: true });
  console.log(`built ${modules.length} PDFs in public/pdf`);
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
