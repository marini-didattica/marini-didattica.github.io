#!/usr/bin/env node
/**
 * Build self-contained offline HTML versions of the cheatsheets.
 *
 * Output: public/offline/<track>-<slug>.html
 * Every CSS rule, SVG, script and text is inline. No fonts or external
 * resources are loaded: the offline copy uses the system font stack so it
 * stays small and works from file:// during an exam.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import hljs from 'highlight.js/lib/core';
import python from 'highlight.js/lib/languages/python';
import cpp from 'highlight.js/lib/languages/cpp';

hljs.registerLanguage('python', python);
hljs.registerLanguage('cpp', cpp);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const contentPath = path.join(rootDir, 'src/data/content.json');
const cssPath = path.join(rootDir, 'src/styles/global.css');
const outDir = path.join(rootDir, 'public/offline');

const content = JSON.parse(fs.readFileSync(contentPath, 'utf8'));
const baseCss = fs.readFileSync(cssPath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

const TRACK_HUES = { prime: 200, seconde: 150, olimpiadi: 45, extra: 315 };
const SECTION_HUES = [200, 270, 150, 45, 315, 85];
const TRACK_LABELS = Object.fromEntries(content.tracks.map((track) => [track.slug, track.label]));

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function truncateLocalText(text) {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

function highlight(code, lang) {
  if (lang === 'python' || lang === 'cpp') {
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      return escapeHtml(code);
    }
  }
  return escapeHtml(code);
}

const LANG_LABELS = { python: 'PYTHON', cpp: 'C++', text: 'TESTO' };
const CALLOUT_ICONS = {
  note: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></svg>',
  idea: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1h5c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
  warn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.8 19.2A1 1 0 0 0 3.7 20.7h16.6a1 1 0 0 0 .9-1.5L12 3z"/><path d="M12 9v5M12 17h.01"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V5M4 19h16"/><path d="m7 14 4-4 3 3 5-6"/></svg>',
  example: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>',
  quote: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11h5v6H4v-5a7 7 0 0 1 5-6M15 11h5v6h-6v-5a7 7 0 0 1 5-6"/></svg>',
};

function renderCode(block) {
  const lang = block.lang ?? 'text';
  const label = LANG_LABELS[lang] ?? lang.toUpperCase();
  const highlighted = highlight(block.code ?? '', lang);
  return `<figure class="o-block o-block--code o-code">
    <figcaption class="o-code-head">
      <span class="o-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="o-code-lang">${escapeHtml(label)}</span>
      <button type="button" class="o-copy" data-copy-code aria-label="Copia il codice">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
        <span class="o-copy-label">Copia</span>
      </button>
    </figcaption>
    <pre tabindex="0"><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre>
  </figure>`;
}

function renderCallout(block) {
  const tone = block.tone ?? 'quote';
  const icon = CALLOUT_ICONS[tone] ?? CALLOUT_ICONS.quote;
  const label = block.labelHtml ?? (tone === 'quote' ? 'Nota' : 'In sintesi');
  return `<aside class="o-block o-block--callout o-callout o-callout--${escapeHtml(tone)}">
    <div class="o-callout-head">
      <span class="o-callout-icon">${icon}</span>
      <span class="o-callout-label">${label}</span>
    </div>
    <div class="o-callout-body">${block.html ?? ''}</div>
  </aside>`;
}

function renderCollapse(block) {
  const variant = block.variant === 'boxed' ? 'boxed' : 'plain';
  return `<details class="o-block o-block--collapse o-detail o-detail--${variant}"${block.open ? ' open' : ''}>
    <summary class="o-detail-summary">
      <span class="o-detail-mark" aria-hidden="true"><span class="o-mark-open">+</span><span class="o-mark-close">−</span></span>
      <span class="o-detail-title">${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
    </summary>
    <div class="o-detail-body">${renderBlocks(block.blocks ?? [])}</div>
  </details>`;
}

function renderBlock(block) {
  switch (block.type) {
    case 'code':
      return renderCode(block);
    case 'callout':
      return renderCallout(block);
    case 'collapse':
      return renderCollapse(block);
    case 'table':
      return `<div class="o-block o-block--table">${block.html ?? ''}</div>`;
    case 'heading':
      return `<h4 class="o-block o-block--heading o-subheading"${block.id ? ` id="${escapeHtml(block.id)}"` : ''}>
        <span class="o-subheading-mark" aria-hidden="true"></span>
        <span>${block.titleHtml ?? escapeHtml(block.title ?? '')}</span>
      </h4>`;
    case 'image':
      return '';
    default:
      return `<div class="o-block o-block--prose">${block.html ?? ''}</div>`;
  }
}

function renderBlocks(blocks) {
  return (blocks ?? []).map(renderBlock).join('\n');
}

/** Offline copies must not contain clickable links to any site. */
function stripLinks(html) {
  let output = html;
  let previous = '';
  while (output !== previous) {
    previous = output;
    output = output.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, '$1');
  }
  return output;
}

function hueForSection(section) {
  return SECTION_HUES[(section.index - 1) % SECTION_HUES.length];
}

function renderGroups(section, hue) {
  return section.groups
    .map((group) => `<details class="o-group o-group--collapsible" id="${escapeHtml(group.id)}" style="--hue:${hue}" data-o-group open>
      <summary class="o-group-summary">
        <span class="o-group-num" aria-hidden="true">${group.number}</span>
        <span class="o-group-title">${group.titleHtml}</span>
        <span class="o-group-toggle" aria-hidden="true"><span class="o-group-open">+</span><span class="o-group-close">−</span></span>
      </summary>
      <div class="o-group-body">${renderBlocks(group.blocks)}</div>
    </details>`)
    .join('\n');
}

function renderSections(module) {
  const totalLabel = String(module.stats.sections).padStart(2, '0');
  return module.sections
    .map((section) => {
      const hue = hueForSection(section);
      const lead = section.lead.length
        ? `<div class="o-lead">
            <div class="o-lead-head">
              <span class="o-lead-tag">[ In sintesi ]</span>
            </div>
            <div class="o-lead-body">${renderBlocks(section.lead)}</div>
          </div>`
        : '';
      return `<section class="o-sheet" id="${escapeHtml(section.id)}" data-o-section style="--hue:${hue}">
        <header class="o-sheet-head">
          <div class="o-sheet-num" aria-hidden="true">${section.number}</div>
          <div class="o-sheet-titles">
            <p class="o-sheet-kicker">Sezione ${section.number} / ${totalLabel}</p>
            <h2>${section.titleHtml}</h2>
          </div>
        </header>
        ${lead}
        <div class="o-groups">${renderGroups(section, hue)}</div>
      </section>`;
    })
    .join('\n');
}

const SEARCH_MARKUP = `<div class="o-search o-search--offline" data-offline-search role="search">
  <div class="o-search-field">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
    <input type="search" class="o-search-input" data-search-input placeholder="Cerca nella cheatsheet…" aria-label="Cerca nella cheatsheet" autocomplete="off" spellcheck="false" />
    <kbd class="o-search-key" aria-hidden="true">/</kbd>
  </div>
  <div class="o-search-results" data-search-results role="listbox" aria-label="Risultati della ricerca" hidden></div>
</div>`;

const OFFLINE_OVERRIDES = `
:root, html[data-theme] {
  --font-display: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --font-body: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  --font-reading: var(--font-body);
  --font-sans: var(--font-body);
}
html, body { background-image: none !important; }
body { font-family: var(--font-body); }
.o-offline {
  max-width: 96rem;
  margin: 0 auto;
  padding: 1.1rem clamp(0.9rem, 2.4vw, 2rem) 2.4rem;
}
.o-offline .o-module-head { margin-bottom: 0.9rem; }
.o-offline-toolbar {
  position: sticky;
  top: 0;
  z-index: 80;
  margin: 0 0 0.9rem;
  padding: 0.45rem 0;
  background: color-mix(in oklch, var(--bg) 94%, transparent);
  backdrop-filter: blur(10px);
}
.o-offline .o-search { max-width: 38rem; }
.o-module.o-offline .o-groups {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.7rem;
}
@media (min-width: 1050px) {
  .o-module.o-offline .o-groups { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (min-width: 1650px) {
  .o-module.o-offline .o-groups { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media print {
  .o-offline-toolbar { display: none !important; }
  .o-offline { max-width: none; padding: 0; }
  .o-module.o-offline .o-groups { display: block; }
  .o-offline .o-sheet { box-shadow: none; break-inside: avoid; }
}
`;

const OFFLINE_SCRIPT = `
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function norm(value) {
    return String(value).normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase().replace(/\\s+/g, ' ').trim();
  }
  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function textOf(element) {
    return element ? (element.textContent || '').replace(/\\s+/g, ' ').trim() : '';
  }
  function reveal(element) {
    var details = element.tagName === 'DETAILS' ? element : element.closest('details');
    while (details) {
      details.open = true;
      details = details.parentElement ? details.parentElement.closest('details') : null;
    }
  }
  function scrollToTarget(element) {
    reveal(element);
    element.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function makeEntries() {
    var entries = [];
    document.querySelectorAll('[data-o-section]').forEach(function (sheet) {
      var title = textOf(sheet.querySelector('.o-sheet-head h2')) || 'Sezione';
      entries.push({ kind: 'Sezione', title: title, text: textOf(sheet), action: function () { scrollToTarget(sheet); } });
      sheet.querySelectorAll('.o-group').forEach(function (group) {
        var groupTitle = textOf(group.querySelector('.o-group-title')) || 'Scheda';
        entries.push({
          kind: 'Scheda',
          title: groupTitle,
          text: groupTitle + ' ' + textOf(group.querySelector('.o-group-body')),
          action: function () { scrollToTarget(group); }
        });
        group.querySelectorAll('.o-detail').forEach(function (detail) {
          var detailTitle = textOf(detail.querySelector('.o-detail-title')) || 'Approfondimento';
          entries.push({
            kind: 'Approfondimento',
            title: detailTitle,
            text: detailTitle + ' ' + textOf(detail.querySelector('.o-detail-body')),
            action: function () { scrollToTarget(detail); }
          });
        });
      });
    });
    return entries;
  }
  function makeSnippet(text, tokens) {
    var clean = text.replace(/\\s+/g, ' ').trim();
    if (!clean) return '';
    var lower = clean.toLowerCase();
    var matchIndex = -1;
    tokens.forEach(function (token) {
      var index = lower.indexOf(token.toLowerCase());
      if (index !== -1 && (matchIndex === -1 || index < matchIndex)) matchIndex = index;
    });
    var start = Math.max(0, (matchIndex === -1 ? 0 : matchIndex) - 42);
    var end = Math.min(clean.length, start + 132);
    var snippet = clean.slice(start, end).trim();
    return (start > 0 ? '… ' : '') + snippet + (end < clean.length ? ' …' : '');
  }

  var search = document.querySelector('[data-offline-search]');
  if (search) {
    var input = search.querySelector('[data-search-input]');
    var results = search.querySelector('[data-search-results]');
    if (input && results) {
      var entries = null;
      var matches = [];
      var active = 0;
      function close() {
        results.hidden = true;
        results.innerHTML = '';
        input.setAttribute('aria-expanded', 'false');
      }
      function choose(index) {
        var entry = matches[index];
        if (!entry) return;
        close();
        input.blur();
        entry.action();
      }
      function paintActive() {
        results.querySelectorAll('[data-search-result]').forEach(function (element, index) {
          var isActive = index === active;
          element.classList.toggle('is-active', isActive);
          element.setAttribute('aria-selected', String(isActive));
          if (isActive) element.scrollIntoView({ block: 'nearest' });
        });
      }
      function render() {
        var query = input.value.trim();
        var q = norm(query);
        if (!q) { matches = []; close(); return; }
        if (!entries) entries = makeEntries();
        var tokens = q.split(' ').filter(Boolean);
        var rawTokens = query.split(/\\s+/).filter(Boolean);
        var scored = [];
        entries.forEach(function (entry, index) {
          var title = norm(entry.title);
          var haystack = norm(entry.title + ' ' + entry.text);
          if (!tokens.every(function (token) { return haystack.indexOf(token) !== -1; })) return;
          var score = 0;
          if (title === q) score += 1000;
          else if (title.indexOf(q) !== -1) score += 500;
          if (haystack.indexOf(q) !== -1) score += 80;
          tokens.forEach(function (token) {
            if (title.indexOf(token) !== -1) score += 60;
            if (haystack.indexOf(token) !== -1) score += 8;
          });
          scored.push({ entry: entry, index: index, score: score });
        });
        scored.sort(function (a, b) { return b.score - a.score || a.index - b.index; });
        matches = scored.slice(0, 12).map(function (item) { return item.entry; });
        active = 0;
        input.setAttribute('aria-expanded', 'true');
        if (!matches.length) {
          results.innerHTML = '<p class="o-search-empty">Nessun risultato per «' + esc(query) + '»</p>';
        } else {
          var html = '<div class="o-search-results-head"><span>Risultati</span><span>' + matches.length + '</span></div>';
          matches.forEach(function (entry, index) {
            html += '<button type="button" class="o-search-result' + (index === 0 ? ' is-active' : '') + '" data-search-result="' + index + '" role="option" aria-selected="' + (index === 0) + '">' +
              '<span class="o-search-result-kind">' + esc(entry.kind) + '</span>' +
              '<span class="o-search-result-title">' + esc(entry.title) + '</span>' +
              '<span class="o-search-result-snippet">' + esc(makeSnippet(entry.text, rawTokens)) + '</span></button>';
          });
          results.innerHTML = html;
        }
        results.hidden = false;
      }
      input.addEventListener('input', render);
      input.addEventListener('focus', function () { if (input.value.trim()) render(); });
      input.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { close(); return; }
        if (results.hidden) return;
        if (event.key === 'ArrowDown') {
          if (!matches.length) return;
          event.preventDefault();
          active = (active + 1) % matches.length;
          paintActive();
        } else if (event.key === 'ArrowUp') {
          if (!matches.length) return;
          event.preventDefault();
          active = (active - 1 + matches.length) % matches.length;
          paintActive();
        } else if (event.key === 'Enter') {
          if (!matches.length) return;
          event.preventDefault();
          choose(active);
        }
      });
      results.addEventListener('click', function (event) {
        var button = event.target instanceof Element ? event.target.closest('[data-search-result]') : null;
        if (!button) return;
        event.preventDefault();
        choose(Number(button.dataset.searchResult));
      });
      document.addEventListener('pointerdown', function (event) {
        if (event.target instanceof Node && !search.contains(event.target)) close();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
        var target = event.target;
        if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/i.test(target.tagName))) return;
        event.preventDefault();
        input.focus();
        input.select();
      });
    }
  }

  document.addEventListener('click', function (event) {
    var button = event.target instanceof Element ? event.target.closest('[data-copy-code]') : null;
    if (!button) return;
    var card = button.closest('.o-code');
    var code = card ? card.querySelector('code') : null;
    if (!code) return;
    var value = code.textContent || '';
    function done() {
      button.classList.add('is-copied');
      var label = button.querySelector('.o-copy-label');
      if (label) label.textContent = 'Copiato!';
      window.setTimeout(function () {
        button.classList.remove('is-copied');
        if (label) label.textContent = 'Copia';
      }, 1600);
    }
    function fallback() {
      var area = document.createElement('textarea');
      area.value = value;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try { document.execCommand('copy'); } catch (error) {}
      document.body.removeChild(area);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done).catch(fallback);
    } else {
      fallback();
    }
  });
})();
`;

function buildOfflineHtml(module) {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const hue = TRACK_HUES[module.track] ?? 200;
  const title = truncateLocalText(module.title);
  const sectionsHtml = stripLinks(renderSections(module));
  const mainHtml = `<main id="contenuto" class="o-module o-module--cheatsheet o-offline">
    <header class="o-module-head" style="--hue:${hue}">
      <p class="o-kicker">${escapeHtml(trackLabel)} · CHEATSHEET</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="o-module-summary">${escapeHtml(module.summary)}</p>
      <dl class="o-stats">
        <div><dt>SEZIONI</dt><dd>${module.stats.sections}</dd></div>
        <div><dt>SCHEDE</dt><dd>${module.stats.subsections}</dd></div>
        <div><dt>LETTURA</dt><dd>${module.stats.readTime}<small> min</small></dd></div>
      </dl>
    </header>
    <div class="o-offline-toolbar">${SEARCH_MARKUP}</div>
    ${sectionsHtml}
  </main>`;

  const html = `<!doctype html>
<html lang="it" data-theme="light" data-font="system" data-size="2" data-spacing="normal" data-align="left">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${escapeHtml(title)} — ${escapeHtml(trackLabel)}</title>
<style>
${baseCss}
${OFFLINE_OVERRIDES}
</style>
</head>
<body>
<div id="app">${mainHtml}</div>
<script>
${OFFLINE_SCRIPT}
</script>
</body>
</html>`;

  if (/<a\b/i.test(html) || /\bhref\s*=/i.test(html) || /\bsrc\s*=/i.test(html) || /<link\b/i.test(html) || /@import\b/i.test(html)) {
    throw new Error(`Offline cheatsheet ${module.id} contains an external link or asset reference`);
  }
  return html;
}

function main() {
  const cheatsheets = content.modules.filter((module) => /\/cheatsheet-\d+$/.test(module.id));
  fs.mkdirSync(outDir, { recursive: true });
  for (const module of cheatsheets) {
    const html = buildOfflineHtml(module);
    const filename = `${module.track}-${module.slug}.html`;
    const outputPath = path.join(outDir, filename);
    fs.writeFileSync(outputPath, html);
    console.log(`built public/offline/${filename} (${Math.round(Buffer.byteLength(html) / 1024)} KB)`);
  }
  console.log(`built ${cheatsheets.length} offline cheatsheets in public/offline`);
}

main();
