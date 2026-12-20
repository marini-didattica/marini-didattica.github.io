#!/usr/bin/env node
/**
 * Compile the MDX study notes in src/content/docs into one normalized
 * JSON document consumed by the site.
 *
 * The output keeps a semantic structure (sections -> subsections -> blocks,
 * with collapses as nested blocks) so every frontend can invent its own
 * presentation without re-parsing MDX.
 */
import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { toString as mdastToString } from 'mdast-util-to-string';
import rehypeKatex from 'rehype-katex';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import {
  SITE,
  TRACKS,
  classifyCallout,
  getJsxAttr,
  loadAllSources,
  parseInlineMarkdown,
  rootDir,
} from './lib/source.mjs';

const htmlPipeline = unified()
  .use(remarkRehype, { allowDangerousHtml: false })
  .use(rehypeKatex, { strict: false, throwOnError: false })
  .use(rehypeStringify);

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderNodesToHtml(nodes) {
  if (!nodes || nodes.length === 0) return '';
  const root = { type: 'root', children: nodes };
  const hast = htmlPipeline.runSync(root);
  return String(htmlPipeline.stringify(hast));
}

function renderInlineChildren(children) {
  const html = renderNodesToHtml([{ type: 'paragraph', children }]);
  return html.replace(/^<p>/, '').replace(/<\/p>\s*$/, '');
}

function renderInlineMarkdown(text) {
  return renderInlineChildren(parseInlineMarkdown(text));
}

function createConverter(slugger) {
  function convertBlocks(nodes) {
    const blocks = [];
    for (const node of nodes ?? []) {
      if (!node) continue;
      if (node.type === 'text' && !String(node.value).trim()) continue;
      if (node.type === 'heading') {
        const text = mdastToString(node).trim();
        blocks.push({
          type: 'heading',
          depth: node.depth,
          id: slugger.slug(text),
          title: text,
          titleHtml: renderInlineChildren(node.children),
        });
        continue;
      }
      if (node.type === 'code') {
        blocks.push({
          type: 'code',
          lang: node.lang || 'text',
          code: node.value,
        });
        continue;
      }
      if (node.type === 'mdxJsxFlowElement' && node.name === 'Collapse') {
        const rawTitle = getJsxAttr(node, 'title');
        const title = typeof rawTitle === 'string' ? rawTitle : 'Approfondimento';
        const variant = getJsxAttr(node, 'variant') === 'plain' ? 'plain' : 'boxed';
        const open = getJsxAttr(node, 'open') === true;
        blocks.push({
          type: 'collapse',
          title,
          titleHtml: renderInlineMarkdown(title),
          variant,
          open,
          blocks: convertBlocks(node.children),
        });
        continue;
      }
      if (node.type === 'mdxJsxFlowElement') {
        // Unknown JSX wrapper: keep its inner content.
        blocks.push(...convertBlocks(node.children));
        continue;
      }
      if (node.type === 'blockquote') {
        const children = [...(node.children ?? [])];
        let label = null;
        const first = children[0];
        if (first && first.type === 'paragraph' && first.children?.[0]?.type === 'strong') {
          label = mdastToString(first.children[0]).trim();
          const rest = first.children.slice(1);
          if (rest.length > 0 && rest[0].type === 'text') {
            rest[0] = { ...rest[0], value: String(rest[0].value).replace(/^\s+/, '') };
            if (!rest[0].value) rest.shift();
          }
          if (rest.length === 0) children.shift();
          else children[0] = { ...first, children: rest };
        }
        blocks.push({
          type: 'callout',
          label,
          labelHtml: label ? renderInlineMarkdown(label) : null,
          tone: classifyCallout(label),
          html: renderNodesToHtml(children),
        });
        continue;
      }
      if (node.type === 'paragraph') {
        const meaningful = (node.children ?? []).filter(
          (child) => !(child.type === 'text' && !String(child.value).trim()),
        );
        if (
          meaningful.length === 1 &&
          meaningful[0].type === 'image'
        ) {
          const image = meaningful[0];
          blocks.push({
            type: 'image',
            src: image.url,
            alt: image.alt ?? '',
            title: image.title ?? null,
          });
          continue;
        }
      }
      if (node.type === 'table') {
        blocks.push({
          type: 'table',
          html: `<div class="table-wrap">${renderNodesToHtml([node])}</div>`,
        });
        continue;
      }
      // Lists, paragraphs, thematic breaks, html-free nodes, etc.
      const html = renderNodesToHtml([node]);
      if (html.trim()) blocks.push({ type: 'prose', html });
    }
    return blocks;
  }

  return convertBlocks;
}

function countCollapses(blocks) {
  let count = 0;
  for (const block of blocks) {
    if (block.type === 'collapse') {
      count += 1 + countCollapses(block.blocks);
    }
  }
  return count;
}

function parseModule(source) {
  const convertBlocks = createConverter(new GithubSlugger());
  const preamble = convertBlocks(source.preamble);
  const sections = source.sections.map((section) => ({
    id: section.id,
    number: section.number,
    index: section.index,
    title: section.title,
    titleHtml: renderInlineChildren(section.titleNode.children),
    lead: convertBlocks(section.leadNodes),
    groups: section.groups.map((group) => ({
      id: group.id,
      number: group.number,
      title: group.title,
      titleHtml: renderInlineChildren(group.titleNode.children),
      blocks: convertBlocks(group.nodes),
    })),
  }));

  let detailCount = countCollapses(preamble);
  for (const section of sections) {
    detailCount += countCollapses(section.lead);
    for (const group of section.groups) detailCount += countCollapses(group.blocks);
  }

  return {
    id: source.id,
    slug: source.slug,
    track: source.track,
    title: source.title,
    order: source.order,
    summary: source.summary,
    hasSections: sections.length > 0,
    sections,
    preamble,
    stats: {
      sections: sections.length,
      subsections: sections.reduce((total, section) => total + section.groups.length, 0),
      details: detailCount,
      words: source.words,
      readTime: source.readTime,
    },
  };
}

function main() {
  const modules = loadAllSources().map(parseModule);

  const payload = {
    site: SITE,
    tracks: TRACKS,
    modules,
  };

  const dataDir = path.join(rootDir, 'src/data');
  fs.mkdirSync(dataDir, { recursive: true });
  const json = JSON.stringify(payload, null, 2);
  fs.writeFileSync(path.join(dataDir, 'content.json'), json);

  const totalSections = modules.reduce((n, m) => n + m.stats.sections, 0);
  const totalDetails = modules.reduce((n, m) => n + m.stats.details, 0);
  console.log(
    `built ${modules.length} modules, ${totalSections} sections, ${totalDetails} details (${(json.length / 1024).toFixed(0)} KB)`,
  );
}

main();
