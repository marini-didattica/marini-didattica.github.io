#!/usr/bin/env node
/**
 * Build conceptual maps for every module section from the compiled content.
 * Existing curated maps for Prime and Seconde → Python idiomatico are kept
 * separately in src/data/python-idiomatico-map.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentPath = path.join(rootDir, 'src/data/content.json');
const outputPath = path.join(rootDir, 'src/data/module-maps.ts');
const KEEP_FROM_CONTENT = new Set([
  'prime/3-python-idiomatico',
  'seconde/3-python-idiomatico',
]);

const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…',
  mdash: '—', ndash: '–', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
  times: '×', divide: '÷', rarr: '→', larr: '←', le: '≤', ge: '≥', ne: '≠',
  middot: '·', bull: '•', deg: '°', minus: '−', plusmn: '±', infin: '∞',
};

function decodeEntities(text) {
  return String(text)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&([a-z][a-z0-9]+);/gi, (entity, name) => NAMED_ENTITIES[name.toLowerCase()] ?? entity);
}

function stripKatex(html) {
  let out = '';
  let cursor = 0;
  while (cursor < html.length) {
    const start = html.indexOf('<span class="katex', cursor);
    if (start === -1) {
      out += html.slice(cursor);
      break;
    }
    out += html.slice(cursor, start);
    let depth = 0;
    let index = start;
    let end = html.length;
    while (index < html.length) {
      const nextOpen = html.indexOf('<span', index + 1);
      const nextClose = html.indexOf('</span>', index + 1);
      if (nextClose === -1) break;
      if (nextOpen !== -1 && nextOpen < nextClose) {
        depth += 1;
        index = nextOpen;
      } else {
        index = nextClose;
        if (depth === 0) {
          end = nextClose + '</span>'.length;
          break;
        }
        depth -= 1;
      }
    }
    const block = html.slice(start, end);
    const annotation = block.match(/<annotation[^>]*>([\s\S]*?)<\/annotation>/i);
    if (annotation) {
      const tex = decodeEntities(annotation[1]).replace(/\s+/g, ' ').trim().replace(/`/g, "'");
      if (tex) out += ` \`${tex}\` `;
    }
    cursor = end;
  }
  return out;
}

function htmlToText(html) {
  if (!html) return '';
  let source = stripKatex(String(html));
  source = source.replace(/<pre[\s\S]*?<\/pre>/gi, ' ');
  source = source.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, code) => {
    const plain = decodeEntities(code.replace(/<[^>]+>/g, '')).replace(/`/g, "'").replace(/\s+/g, ' ').trim();
    return plain ? `\`${plain}\`` : '';
  });
  source = source.replace(/<li[^>]*>/gi, ' ');
  source = source.replace(/<\/(p|div|li|tr|h[1-6])>/gi, ' ');
  source = source.replace(/<br\s*\/?>/gi, ' ');
  source = source.replace(/<[^>]+>/g, ' ');
  source = decodeEntities(source);
  return source.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}

function extractParagraphs(html) {
  if (!html) return [];
  const source = stripKatex(String(html));
  const paragraphs = [];
  const pRe = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let match;
  while ((match = pRe.exec(source))) {
    const text = htmlToText(match[1]);
    if (text) paragraphs.push(text);
  }
  if (paragraphs.length === 0) {
    // Plain text or non-paragraph content (for example a single text node).
    const text = htmlToText(source);
    if (text) paragraphs.push(text);
  }
  return paragraphs;
}

function extractListItems(html) {
  if (!html) return [];
  const items = [];
  const itemRe = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let match;
  while ((match = itemRe.exec(String(html)))) {
    const text = htmlToText(match[1]);
    if (text) items.push(text);
  }
  return items;
}

function makeBucket() {
  return { paragraphs: [], notes: [], lists: [], codes: [] };
}

function addBlockToBucket(block, bucket) {
  if (!block) return;
  switch (block.type) {
    case 'prose': {
      for (const paragraph of extractParagraphs(block.html)) bucket.paragraphs.push(paragraph);
      for (const item of extractListItems(block.html)) bucket.lists.push(item);
      break;
    }
    case 'callout': {
      for (const paragraph of extractParagraphs(block.html)) {
        const label = block.label ? htmlToText(block.label) : '';
        const text = label && !paragraph.startsWith(label) ? `${label}: ${paragraph}` : paragraph;
        bucket.notes.push(text);
      }
      break;
    }
    case 'code': {
      const code = String(block.code ?? '').trim();
      if (code) bucket.codes.push({ lang: block.lang ?? 'python', code });
      break;
    }
    default:
      break;
  }
}

function walkGroup(blocks) {
  const branchBucket = makeBucket();
  const concepts = [];
  let current = branchBucket;

  function visit(list) {
    for (const block of list ?? []) {
      if (!block) continue;
      if (block.type === 'collapse') {
        visit(block.blocks ?? []);
        continue;
      }
      if (block.type === 'heading' && (block.depth ?? 4) >= 4) {
        const concept = { title: block.title ?? '', bucket: makeBucket() };
        concepts.push(concept);
        current = concept.bucket;
        continue;
      }
      addBlockToBucket(block, current);
    }
  }
  visit(blocks);
  return { branchBucket, concepts };
}

function cleanSummary(text) {
  if (!text) return '';
  return String(text).replace(/\s+/g, ' ').trim();
}

function isGenericLine(text) {
  return /^(soluzione|output|input|esempi|risultato|nota|n\.?b\.?|idea|consiglio|pattern|suggerimento|attenzione|obiettivo|traccia|cosa succede|fine|un turno|perché funziona|dati e scontro|danno e output|il problema|il ciclo|la dp|il codice|lista|stringa|intero|booleano)\s*[:.!]?$/i.test(
    text.trim(),
  );
}

function pickSummary(bucket, fallbackTitle) {
  const useful = bucket.paragraphs.find(
    (paragraph) =>
      paragraph.length >= 34 &&
      !isGenericLine(paragraph) &&
      !/\b(?:OIS|OII)\s+\d{4}/.test(paragraph),
  );
  if (useful) return cleanSummary(useful);
  const short = bucket.paragraphs.find(
    (paragraph) =>
      paragraph.length >= 14 &&
      !isGenericLine(paragraph) &&
      !/\b(?:OIS|OII)\s+\d{4}/.test(paragraph),
  );
  if (short) return cleanSummary(short);
  const note = bucket.notes.find((paragraph) => paragraph.length >= 14 && !isGenericLine(paragraph));
  if (note) return cleanSummary(note);
  const firstItem = bucket.lists.find((item) => !isGenericLine(item));
  if (firstItem) return cleanSummary(firstItem);
  if (bucket.codes.length > 0) {
    return /codice/i.test(fallbackTitle)
      ? 'Il codice completo di riferimento.'
      : 'Esempio di codice di riferimento.';
  }
  return null;
}

function cleanPoints(bucket, maxPoints = 5) {
  const seen = new Set();
  const points = [];
  for (const item of bucket.lists) {
    const clean = cleanSummary(item);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    points.push(clean);
    if (points.length >= maxPoints) break;
  }
  return points;
}

function cleanCodes(bucket, maxCodes = 2, maxLines = 22, maxChars = 1200) {
  const all = bucket.codes
    .map((entry) => ({
      lang: entry.lang === 'cpp' ? 'cpp' : entry.lang === 'text' ? 'text' : 'python',
      code: entry.code.replace(/\s+$/g, ''),
    }))
    .filter((entry) => entry.code && entry.code.split('\n').length <= maxLines && entry.code.length <= maxChars);
  const preferred = all.filter((entry) => entry.lang === 'python' || entry.lang === 'cpp');
  const chosen = (preferred.length > 0 ? preferred : all).slice(0, maxCodes);
  const seen = new Set();
  return chosen.filter((entry) => {
    if (seen.has(entry.code)) return false;
    seen.add(entry.code);
    return true;
  });
}

function visibleLength(text) {
  return text.replace(/`/g, '').length;
}

function shortenLabel(text) {
  let clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'Nodo';

  const exerciseMatch = clean.match(/^Esercizio\s+(\d+)(?:\s*[—–-]\s*(.*))?$/i);
  if (exerciseMatch) {
    return `Esercizio ${exerciseMatch[1]}`;
  }
  const categoryMatch = clean.match(/^Categoria\s+(\d+)(?:\s*[—–-]\s*(.*))?$/i);
  if (categoryMatch) {
    const rest = categoryMatch[2]?.trim();
    return rest ? `Categoria ${categoryMatch[1]} · ${rest}` : `Categoria ${categoryMatch[1]}`;
  }

  return clean;
}

function slugify(value) {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'node';
}

function mapIdFor(moduleId, sectionId, partIndex, totalParts) {
  return `${slugify(moduleId)}--${slugify(sectionId)}${totalParts > 1 ? `--${partIndex + 1}` : ''}`;
}

function buildMap(module, section, groups, partIndex, totalParts) {
  const mapId = mapIdFor(module.id, section.id, partIndex, totalParts);
  const mapTitle =
    totalParts > 1 ? `${section.title} · ${partIndex + 1}/${totalParts}` : section.title;

  const leadBucket = makeBucket();
  for (const block of section.lead ?? []) addBlockToBucket(block, leadBucket);
  let rootSummary = pickSummary(leadBucket, mapTitle);
  const rootPoints = cleanPoints(leadBucket, 4);

  const branches = groups.map((group, groupIndex) => {
    const { branchBucket, concepts } = walkGroup(group.blocks ?? []);
    const groupTitle = htmlToText(group.titleHtml ?? group.title) || group.title;
    const conceptNodes = concepts.slice(0, 4).map((concept, conceptIndex) => {
      const title = htmlToText(concept.title) || concept.title;
      return {
        id: `${mapId}--b${groupIndex + 1}-c${conceptIndex + 1}-${slugify(title)}`,
        label: shortenLabel(title),
        title,
        kind: 'concept',
        summary: pickSummary(concept.bucket, title) ?? `Approfondimento: ${title}.`,
        ...(cleanPoints(concept.bucket, 3).length > 0
          ? { points: cleanPoints(concept.bucket, 3) }
          : {}),
        ...(cleanCodes(concept.bucket, 1, 16, 900).length > 0
          ? { codes: cleanCodes(concept.bucket, 1, 16, 900) }
          : {}),
      };
    });

    const hasBranchProse = branchBucket.paragraphs.some(
      (paragraph) =>
        paragraph.length >= 30 &&
        !isGenericLine(paragraph) &&
        !/\b(?:OIS|OII)\s+\d{4}/.test(paragraph),
    );
    let branchSummary = pickSummary(branchBucket, groupTitle);
    if (!hasBranchProse && conceptNodes.length > 0) branchSummary = conceptNodes[0].summary;
    if (!branchSummary && conceptNodes.length > 0) branchSummary = conceptNodes[0].summary;
    if (!branchSummary) branchSummary = `Approfondisci «${groupTitle}».`;
    if (!rootSummary) rootSummary = branchSummary;
    const branchPoints = cleanPoints(branchBucket, 5);
    const branchCodes = cleanCodes(branchBucket, 2, 22, 1200);

    return {
      id: group.id,
      label: shortenLabel(groupTitle),
      title: groupTitle,
      kind: 'topic',
      summary: branchSummary,
      ...(branchPoints.length > 0 ? { points: branchPoints } : {}),
      ...(branchCodes.length > 0 ? { codes: branchCodes } : {}),
      ...(conceptNodes.length > 0 ? { children: conceptNodes } : {}),
    };
  });

  return {
    id: mapId,
    title: mapTitle,
    root: {
      id: `${mapId}--root`,
      label: shortenLabel(mapTitle),
      title: mapTitle,
      kind: 'section',
      summary: rootSummary ?? branches[0]?.summary ?? `Mappa di «${mapTitle}».`,
      ...(rootPoints.length > 0 ? { points: rootPoints } : {}),
      children: branches,
    },
  };
}

function isExerciseCollectionGroup(group) {
  const collapses = (group.blocks ?? []).filter((block) => block.type === 'collapse');
  return (
    collapses.length >= 2 &&
    collapses.every((block) => /^Esercizio\s+\d+/i.test(block.title ?? ''))
  );
}

function buildExerciseCollectionMaps(module, section, group) {
  const mapIdBase = `${slugify(module.id)}--${slugify(section.id)}--${slugify(group.id)}`;
  const title = htmlToText(group.titleHtml ?? group.title) || group.title;
  const collapses = group.blocks.filter((block) => block.type === 'collapse');
  const branches = collapses.map((collapse, index) => {
    const branchTitle = htmlToText(collapse.title) || collapse.title || `Esercizio ${index + 1}`;
    const { branchBucket, concepts } = walkGroup(collapse.blocks ?? []);
    const codes = cleanCodes(branchBucket, 2, 22, 1200);
    const points = cleanPoints(branchBucket, 4);
    const summary = pickSummary(branchBucket, branchTitle) ?? `Esercizio ${index + 1}.`;
    return {
      id: `${mapIdBase}--ex-${index + 1}-${slugify(branchTitle)}`,
      label: shortenLabel(branchTitle),
      title: branchTitle,
      kind: 'topic',
      summary,
      ...(points.length > 0 ? { points } : {}),
      ...(codes.length > 0 ? { codes } : {}),
      ...(concepts.length > 0
        ? {
            children: concepts.slice(0, 4).map((concept, conceptIndex) => {
              const conceptTitle = htmlToText(concept.title) || concept.title;
              return {
                id: `${mapIdBase}--ex-${index + 1}--c${conceptIndex + 1}-${slugify(conceptTitle)}`,
                label: shortenLabel(conceptTitle),
                title: conceptTitle,
                kind: 'concept',
                summary: pickSummary(concept.bucket, conceptTitle) ?? `Approfondimento: ${conceptTitle}.`,
              };
            }),
          }
        : {}),
    };
  });

  const maxPerMap = 6;
  const totalParts = Math.ceil(branches.length / maxPerMap);
  const exerciseTitles = collapses.map((collapse) => htmlToText(collapse.title) || collapse.title);
  const rootSummary = cleanSummary(
    `${title}: ${exerciseTitles.join(' · ')}.`,
    260,
  );
  const maps = [];
  for (let part = 0; part < totalParts; part += 1) {
    const chunk = branches.slice(part * maxPerMap, (part + 1) * maxPerMap);
    const mapId = `${mapIdBase}${totalParts > 1 ? `--${part + 1}` : ''}`;
    const mapTitle = totalParts > 1 ? `${title} · ${part + 1}/${totalParts}` : title;
    maps.push({
      id: mapId,
      title: mapTitle,
      root: {
        id: part === 0 ? group.id : `${mapId}--root`,
        label: shortenLabel(title),
        title,
        kind: 'section',
        summary: rootSummary,
        children: chunk,
      },
    });
  }
  return maps;
}

function buildModuleMaps(module) {
  const moduleMaps = {};
  for (const section of module.sections) {
    const groups = section.groups ?? [];
    if (groups.length === 0) continue;
    if (groups.every(isExerciseCollectionGroup)) {
      moduleMaps[section.id] = groups.flatMap((group) =>
        buildExerciseCollectionMaps(module, section, group),
      );
      continue;
    }
    const totalParts = Math.ceil(groups.length / 4);
    const base = Math.floor(groups.length / totalParts);
    const remainder = groups.length % totalParts;
    const maps = [];
    let cursor = 0;
    for (let part = 0; part < totalParts; part += 1) {
      const size = base + (part < remainder ? 1 : 0);
      const chunk = groups.slice(cursor, cursor + size);
      cursor += size;
      maps.push(buildMap(module, section, chunk, part, totalParts));
    }
    moduleMaps[section.id] = maps;
  }
  return moduleMaps;
}

const generated = {};
for (const module of content.modules) {
  if (KEEP_FROM_CONTENT.has(module.id)) continue;
  if (/\/cheatsheet-\d+$/.test(module.id)) continue;
  generated[module.id] = buildModuleMaps(module);
}

const file = `/* AUTO-GENERATED by scripts/build-maps.mjs — do not edit by hand. */\nimport type { SectionMap } from './python-idiomatico-map';\n\nexport const GENERATED_MODULE_MAPS: Record<string, Record<string, SectionMap[]>> = ${JSON.stringify(generated, null, 2)};\n`;
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, file);

function countNodes(node) {
  return 1 + (node.children ?? []).reduce((total, child) => total + countNodes(child), 0);
}

let totalMaps = 0;
let totalNodes = 0;
let totalBranches = 0;
let totalConcepts = 0;
for (const moduleMaps of Object.values(generated)) {
  for (const maps of Object.values(moduleMaps)) {
    for (const map of maps) {
      totalMaps += 1;
      totalNodes += countNodes(map.root);
      totalBranches += (map.root.children ?? []).length;
      totalConcepts += (map.root.children ?? []).reduce(
        (sum, branch) => sum + (branch.children ?? []).length,
        0,
      );
    }
  }
}
console.log(
  `built maps for ${Object.keys(generated).length} modules: ${totalMaps} maps, ${totalBranches} topics, ${totalConcepts} concepts, ${totalNodes} nodes (${(file.length / 1024).toFixed(1)} KB)`,
);
