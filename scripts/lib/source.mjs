#!/usr/bin/env node
/**
 * Shared MDX source loading for the site content build and the PDF build.
 *
 * Both outputs consume the same document structure:
 *   preamble -> sections -> groups -> nodes
 * Only the presentation layer differs between HTML and Typst.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { toString as mdastToString } from 'mdast-util-to-string';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import YAML from 'yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.resolve(__dirname, '../..');
export const docsDir = path.join(rootDir, 'src/content/docs');

export const TRACKS = [
  { slug: 'prime', label: 'Prime' },
  { slug: 'seconde', label: 'Seconde' },
  { slug: 'olimpiadi', label: 'Olimpiadi' },
  { slug: 'extra', label: 'Extra' },
];
export const TRACK_ORDER = Object.fromEntries(TRACKS.map((track, index) => [track.slug, index]));
export const TRACK_LABELS = Object.fromEntries(TRACKS.map((track) => [track.slug, track.label]));

export const SITE = {
  name: 'Marini didattica',
  description: 'Dispense e appunti delle lezioni, in formato consultabile e ricercabile.',
};

const mdxParser = unified().use(remarkParse).use(remarkGfm).use(remarkMath).use(remarkMdx);
const mdastParser = unified().use(remarkParse).use(remarkGfm).use(remarkMath);

/**
 * remark-math only recognises display math when the opening and closing `$$`
 * sit on their own lines. The source decks use the compact single-line form
 * `$$ ... $$`; expand those lines (outside fenced code) before parsing.
 */
export function normalizeDisplayMath(body) {
  const lines = body.split('\n');
  const output = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      output.push(line);
      continue;
    }
    if (!inFence) {
      const match = line.match(/^(\s*)\$\$(.+?)\$\$\s*$/);
      if (match) {
        output.push(`${match[1]}$$`, `${match[1]}${match[2].trim()}`, `${match[1]}$$`);
        continue;
      }
    }
    output.push(line);
  }
  return output.join('\n');
}

export function parseFrontmatter(raw) {
  if (!raw.startsWith('---')) return { data: {}, body: raw };
  const end = raw.indexOf('\n---', 3);
  if (end === -1) return { data: {}, body: raw };
  const fm = raw.slice(3, end).trim();
  const bodyStart = raw.indexOf('\n', end + 4);
  const body = bodyStart === -1 ? '' : raw.slice(bodyStart + 1);
  return { data: YAML.parse(fm) ?? {}, body };
}

export function classifyCallout(label) {
  if (!label) return 'quote';
  const value = label.toLowerCase();
  if (/^n\.?\s*b\b/.test(value) || value.includes('nota bene')) return 'note';
  if (value.includes('attenzione') || value.includes('errore')) return 'warn';
  if (value.includes('complessit')) return 'info';
  if (value.includes('esempio') || value.includes('esempi')) return 'example';
  if (
    value.includes('idea') ||
    value.includes('domanda') ||
    value.includes('rifletti') ||
    value.includes('sintesi') ||
    value.includes('non è un algoritmo') ||
    value.includes('sovrapposizione')
  ) {
    return 'idea';
  }
  return 'quote';
}

export function getJsxAttr(node, name) {
  for (const attr of node.attributes ?? []) {
    if (attr.type !== 'mdxJsxAttribute' || attr.name !== name) continue;
    if (attr.value === null) return true;
    if (typeof attr.value === 'string') return attr.value;
    if (attr.value && typeof attr.value === 'object' && 'value' in attr.value) {
      return String(attr.value.value).replace(/^["']|["']$/g, '');
    }
  }
  return undefined;
}

export function parseInlineMarkdown(text) {
  const tree = mdastParser.parse(text);
  const paragraph = tree.children[0];
  if (!paragraph || paragraph.type !== 'paragraph') {
    return [{ type: 'text', value: String(text) }];
  }
  return paragraph.children;
}

export function walkMdx(dir) {
  const result = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...walkMdx(full));
    else if (entry.name.endsWith('.mdx')) result.push(full);
  }
  return result;
}

/**
 * Parse one MDX deck into its source-level structure and original AST nodes.
 */
export function loadModuleSource(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, body } = parseFrontmatter(raw);
  const relative = path.relative(docsDir, filePath).replaceAll(path.sep, '/');
  const id = relative.replace(/\.mdx$/i, '');
  const tree = mdxParser.parse(normalizeDisplayMath(body));

  const preamble = [];
  const sections = [];
  let currentSection = null;
  let currentGroup = null;
  const sectionSlugger = new GithubSlugger();

  for (const node of tree.children ?? []) {
    if (!node) continue;
    if (node.type === 'text' && !String(node.value).trim()) continue;

    if (node.type === 'heading' && node.depth === 2) {
      const title = mdastToString(node).trim();
      const number = String(sections.length + 1).padStart(2, '0');
      currentSection = {
        id: sectionSlugger.slug(title),
        number,
        index: sections.length + 1,
        title,
        titleNode: node,
        leadNodes: [],
        groups: [],
      };
      sections.push(currentSection);
      currentGroup = null;
      continue;
    }

    if (node.type === 'heading' && node.depth === 3 && currentSection) {
      const title = mdastToString(node).trim();
      currentGroup = {
        id: sectionSlugger.slug(title),
        number: `${currentSection.index}.${currentSection.groups.length + 1}`,
        title,
        titleNode: node,
        nodes: [],
      };
      currentSection.groups.push(currentGroup);
      continue;
    }

    if (!currentSection) preamble.push(node);
    else if (currentGroup) currentGroup.nodes.push(node);
    else currentSection.leadNodes.push(node);
  }

  // Plain-text word count for reading time.
  const plain = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ')
    .replace(/[#>*_`|\-]/g, ' ');
  const words = plain.split(/\s+/).filter(Boolean).length;
  const readTime = Math.max(1, Math.round(words / 180));

  return {
    id,
    slug: id.split('/').pop(),
    track: data.track,
    title: data.title,
    order: data.order,
    summary: data.summary,
    raw,
    body,
    tree,
    preamble,
    sections,
    words,
    readTime,
  };
}

export function loadAllSources() {
  const files = walkMdx(docsDir).sort();
  return files
    .map(loadModuleSource)
    .filter((module) => module.track && TRACK_ORDER[module.track] !== undefined)
    .sort((a, b) => {
      const trackDelta = TRACK_ORDER[a.track] - TRACK_ORDER[b.track];
      return trackDelta !== 0 ? trackDelta : (a.order ?? 0) - (b.order ?? 0);
    });
}
