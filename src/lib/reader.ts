import {
  hueForSection,
  isCheatsheetModule,
  offlineCheatsheetPath,
  TRACK_LABELS,
  TRACK_HUES,
  type ModuleEntry,
} from './content';
import { renderBlocks } from './render';
import {
  moduleHasMap,
  moduleMapNodeCount,
  moduleMapsForSection,
} from '../data/maps';
import { focusMapNode, mountMaps, renderMapCard } from './map-view';
import { bindPageSearch, pageSearchMarkup } from './search';

function escapeHtml(value: string): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const LEGACY_SLIDES_URL = 'https://slides.didattica.mattia-marini.com/';

function legacyModuleUrl(moduleId: string): string {
  return `${LEGACY_SLIDES_URL}${moduleId}/`;
}

function legacyLinkMarkup(module: ModuleEntry): string {
  return `<p class="o-module-legacy"><a href="${escapeHtml(legacyModuleUrl(module.id))}" target="_blank" rel="noopener noreferrer">Versione legacy ↗</a></p>`;
}

function pdfDownloadMarkup(module: ModuleEntry): string {
  const href = `/pdf/${module.id}.pdf`;
  const filename = `${module.slug}.pdf`;
  return `<a class="o-module-btn o-pdf-download" href="${escapeHtml(href)}" download="${escapeHtml(filename)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 19h14"/></svg>
    <span>Scarica PDF</span>
  </a>`;
}

function htmlDownloadMarkup(module: ModuleEntry): string {
  const href = offlineCheatsheetPath(module);
  const filename = `${module.track}-${module.slug}.html`;
  return `<a class="o-module-btn o-pdf-download o-html-download" href="${escapeHtml(href)}" download="${escapeHtml(filename)}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="m9 14-2 2 2 2M15 14l2 2-2 2M13 13l-2 6"/></svg>
    <span>Scarica HTML</span>
  </a>`;
}

function modulePath(module: ModuleEntry): string {
  return `/${module.id}/`;
}

function moduleMapPath(module: ModuleEntry): string {
  return `/${module.id}/mappa/`;
}

function moduleBackTarget(module: ModuleEntry): { href: string; label: string } {
  const hasSection = module.track === 'prime' || module.track === 'seconde' || module.track === 'olimpiadi';
  if (!hasSection) return { href: '/', label: 'Torna alla dashboard' };
  return {
    href: `/${module.track}/`,
    label: `Torna a ${TRACK_LABELS[module.track] ?? module.track}`,
  };
}

function moduleActionsMarkup(module: ModuleEntry, mapView = false, cheatsheet = false): string {
  const actions = cheatsheet
    ? [htmlDownloadMarkup(module), pdfDownloadMarkup(module)]
    : [pdfDownloadMarkup(module)];
  if (mapView) {
    actions.push(
      `<a class="o-module-btn" href="${escapeHtml(modulePath(module))}" data-link><span>Testo completo</span><span aria-hidden="true">→</span></a>`,
    );
  } else if (moduleHasMap(module.id)) {
    actions.push(
      `<a class="o-module-btn" href="${escapeHtml(moduleMapPath(module))}" data-link><span>Mappa concettuale</span><span aria-hidden="true">→</span></a>`,
    );
  }
  if (!cheatsheet) actions.push(legacyLinkMarkup(module));
  return `<div class="o-module-actions">
        ${actions.join('\n        ')}
      </div>`;
}

function moduleNodeCount(moduleId: string): number {
  return moduleMapNodeCount(moduleId);
}


export function renderModule(module: ModuleEntry): string {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 200;
  const totalLabel = String(module.stats.sections).padStart(2, '0');
  const back = moduleBackTarget(module);
  const cheatsheet = isCheatsheetModule(module.id);

  if (!module.hasSections) {
    return `<main id="contenuto" class="o-module">
      <header class="o-module-head" style="--hue:${trackHue}">
        <a class="o-back" data-link href="${escapeHtml(back.href)}">← ${escapeHtml(back.label)}</a>
        <p class="o-kicker">${escapeHtml(trackLabel)} · MODULO ${String(module.order).padStart(2, '0')}</p>
        <h1>${escapeHtml(module.title)}</h1>
        <p class="o-module-summary">${escapeHtml(module.summary)}</p>
        ${moduleActionsMarkup(module)}
      </header>
      <div class="o-empty">
        <span class="o-empty-tag">[ IN PREPARAZIONE ]</span>
        <div class="o-empty-body">${renderBlocks(module.preamble)}</div>
        <a href="${escapeHtml(back.href)}" class="o-btn-primary" data-link>← ${escapeHtml(back.label)}</a>
      </div>
    </main>`;
  }

  const consoleItems = module.sections
    .map(
      (section) => `
        <li class="o-console-item" data-console-item="${section.id}" style="--hue:${hueForSection(section)}">
          <a class="o-console-link" href="#${section.id}" data-jump="${section.id}">
            <span class="o-console-num">${section.number}</span>
            <span class="o-console-label">${escapeHtml(section.title)}</span>
          </a>
          ${
            section.groups.length > 0
              ? `<ol class="o-console-sub">${section.groups
                  .map(
                    (group) =>
                      `<li><a href="#${group.id}" data-jump="${group.id}"><span>${group.number}</span>${escapeHtml(group.title)}</a></li>`,
                  )
                  .join('')}</ol>`
              : ''
          }
        </li>`,
    )
    .join('');

  const mobileItems = module.sections
    .map(
      (section) =>
        `<li style="--hue:${hueForSection(section)}"><a href="#${section.id}" data-jump="${section.id}"><span class="o-mobile-num">${section.number}</span><span>${escapeHtml(section.title)}</span></a></li>`,
    )
    .join('');

  const groupsMarkup = (section: ModuleEntry['sections'][number]): string => {
    const hue = hueForSection(section);
    return section.groups
      .map((group) => {
        const singleCollapse = group.blocks.length === 1 && group.blocks[0].type === 'collapse';
        const body = singleCollapse
          ? renderBlocks(group.blocks[0].blocks ?? [])
          : renderBlocks(group.blocks);
        return `<details class="o-group o-group--collapsible" id="${group.id}" style="--hue:${hue}" data-o-group${cheatsheet ? ' open' : ''}>
            <summary class="o-group-summary">
              <span class="o-group-num" aria-hidden="true">${group.number}</span>
              <span class="o-group-title">${group.titleHtml}</span>
              <span class="o-group-toggle" aria-hidden="true"><span class="o-group-open">+</span><span class="o-group-close">−</span></span>
            </summary>
            <div class="o-group-body">${body}</div>
          </details>`;
      })
      .join('');
  };

  const sheets = module.sections
    .map((section) => {
      const hue = hueForSection(section);
      const leadHtml = section.lead.length > 0 ? renderBlocks(section.lead) : '';
      const groupsHtml = groupsMarkup(section);

      return `<section class="o-sheet" id="${section.id}" data-o-section data-number="${section.number}" data-title="${escapeHtml(section.title)}" style="--hue:${hue}">
        <header class="o-sheet-head">
          <div class="o-sheet-num" aria-hidden="true">${section.number}</div>
          <div class="o-sheet-titles">
            <p class="o-sheet-kicker">Sezione ${section.number} / ${totalLabel}</p>
            <h2>${section.titleHtml}</h2>
          </div>
        </header>
        ${
          leadHtml
            ? `<div class="o-lead">
                <div class="o-lead-head">
                  <span class="o-lead-tag">[ In sintesi ]</span>
                  <span class="o-lead-hint">l'essenziale della sezione</span>
                </div>
                <div class="o-lead-body">${leadHtml}</div>
              </div>`
            : ''
        }
        <div class="o-groups">${groupsHtml}</div>
      </section>`;
    })
    .join('');

  const firstSection = module.sections[0];

  const cardLabel = 'SCHEDE';
  const cardCount = cheatsheet ? module.stats.subsections : module.stats.details;
  const indexTag = cheatsheet ? 'indice.cheatsheet' : 'indice.modulo';

  return `<main id="contenuto" class="o-module${cheatsheet ? ' o-module--cheatsheet' : ''}">
    <header class="o-module-head" style="--hue:${trackHue}">
      <a class="o-back" data-link href="${escapeHtml(back.href)}">← ${escapeHtml(back.label)}</a>
      <p class="o-kicker">${escapeHtml(trackLabel)} · ${cheatsheet ? 'CHEATSHEET' : `MODULO ${String(module.order).padStart(2, '0')}`}</p>
      <h1>${escapeHtml(module.title)}</h1>
      <p class="o-module-summary">${escapeHtml(module.summary)}</p>
      ${moduleActionsMarkup(module, false, cheatsheet)}
      <dl class="o-stats">
        <div><dt>SEZIONI</dt><dd>${module.stats.sections}</dd></div>
        <div><dt>${cardLabel}</dt><dd>${cardCount}</dd></div>
        <div><dt>LETTURA</dt><dd>${module.stats.readTime}<small> min</small></dd></div>
      </dl>
    </header>

    <div class="o-layout">
      <aside class="o-sidebar" aria-label="${cheatsheet ? 'Indice della cheatsheet' : 'Indice del modulo'}">
        <div class="o-sidebar-search">${pageSearchMarkup('sidebar')}</div>
        <div class="o-console">
          <div class="o-console-head">
            <span class="o-console-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>${indexTag}</span>
          </div>
          <p class="o-console-title">${escapeHtml(module.title)}</p>
          <ol class="o-console-list">${consoleItems}</ol>
          <div class="o-console-foot">
            <span data-progress-label>${firstSection.number} / ${totalLabel}</span>
            <div class="o-console-bar" aria-hidden="true"><span data-progress-fill></span></div>
          </div>
        </div>
      </aside>

      <div class="o-content">
        <div class="o-mobile-index">
          ${pageSearchMarkup('mobile')}
          <details>
            <summary>
              <span class="o-mobile-tag">indice</span>
              <strong data-mobile-current>${firstSection.number} · ${escapeHtml(firstSection.title)}</strong>
              <span class="o-mobile-caret" aria-hidden="true">▾</span>
            </summary>
            <ol class="o-mobile-list">${mobileItems}</ol>
          </details>
        </div>
        ${sheets}
        <nav class="o-end" aria-label="Fine del modulo">
          <a href="${escapeHtml(back.href)}" class="o-btn-primary" data-link>← ${escapeHtml(back.label)}</a>
        </nav>
      </div>
    </div>
  </main>`;
}

function renderMapUnavailable(module: ModuleEntry): string {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 200;
  const back = moduleBackTarget(module);
  return `<main id="contenuto" class="o-module o-module--map">
    <header class="o-module-head" style="--hue:${trackHue}">
      <a class="o-back" data-link href="${escapeHtml(modulePath(module))}">← Torna al testo completo</a>
      <p class="o-kicker">${escapeHtml(trackLabel)} · MODULO ${String(module.order).padStart(2, '0')} · MAPPA CONCETTUALE</p>
      <h1>${escapeHtml(module.title)}</h1>
      <p class="o-module-summary">${escapeHtml(module.summary)}</p>
      ${moduleActionsMarkup(module, true)}
      <dl class="o-stats">
        <div><dt>SEZIONI</dt><dd>${module.stats.sections}</dd></div>
        <div><dt>MAPPA</dt><dd>in arrivo</dd></div>
        <div><dt>LETTURA</dt><dd>${module.stats.readTime}<small> min</small></dd></div>
      </dl>
    </header>
    <div class="o-empty o-empty--map">
      <span class="o-empty-tag">[ MAPPA IN ARRIVO ]</span>
      <div class="o-empty-body">
        <p>La mappa concettuale di questo modulo non è ancora disponibile.</p>
        <p>Puoi leggere il testo completo in versione estesa: stessa struttura, stessi contenuti.</p>
      </div>
      <div class="o-map-empty-actions">
        <a class="o-btn-primary" href="${escapeHtml(modulePath(module))}" data-link>Apri il testo completo →</a>
        <a class="o-back" data-link href="${escapeHtml(back.href)}">← ${escapeHtml(back.label)}</a>
      </div>
    </div>
  </main>`;
}

export function renderMapPage(module: ModuleEntry): string {
  const trackLabel = TRACK_LABELS[module.track] ?? module.track;
  const trackHue = TRACK_HUES[module.track] ?? 200;
  const totalLabel = String(module.stats.sections).padStart(2, '0');
  const back = moduleBackTarget(module);

  if (!module.hasSections) {
    return `<main id="contenuto" class="o-module">
      <header class="o-module-head" style="--hue:${trackHue}">
        <a class="o-back" data-link href="${escapeHtml(modulePath(module))}">← Torna al modulo</a>
        <p class="o-kicker">${escapeHtml(trackLabel)} · MODULO ${String(module.order).padStart(2, '0')} · MAPPA CONCETTUALE</p>
        <h1>${escapeHtml(module.title)}</h1>
        <p class="o-module-summary">${escapeHtml(module.summary)}</p>
        ${moduleActionsMarkup(module, true)}
      </header>
      <div class="o-empty o-empty--map">
        <span class="o-empty-tag">[ MAPPA NON DISPONIBILE ]</span>
        <div class="o-empty-body">
          <p>Questo modulo non contiene ancora sezioni da mappare.</p>
        </div>
        <div class="o-map-empty-actions">
          <a class="o-btn-primary" href="${escapeHtml(modulePath(module))}" data-link>Apri il modulo →</a>
          <a class="o-back" data-link href="${escapeHtml(back.href)}">← ${escapeHtml(back.label)}</a>
        </div>
      </div>
    </main>`;
  }

  if (!moduleHasMap(module.id)) return renderMapUnavailable(module);

  const consoleItems = module.sections
    .map(
      (section) => `
        <li class="o-console-item" data-console-item="${section.id}" style="--hue:${hueForSection(section)}">
          <a class="o-console-link" href="#${section.id}" data-jump="${section.id}">
            <span class="o-console-num">${section.number}</span>
            <span class="o-console-label">${escapeHtml(section.title)}</span>
          </a>
          ${
            section.groups.length > 0
              ? `<ol class="o-console-sub">${section.groups
                  .map(
                    (group) =>
                      `<li><a href="#node-${group.id}" data-map-jump="${group.id}"><span>${group.number}</span>${escapeHtml(group.title)}</a></li>`,
                  )
                  .join('')}</ol>`
              : ''
          }
        </li>`,
    )
    .join('');

  const mobileItems = module.sections
    .map(
      (section) =>
        `<li style="--hue:${hueForSection(section)}"><a href="#${section.id}" data-jump="${section.id}"><span class="o-mobile-num">${section.number}</span><span>${escapeHtml(section.title)}</span></a></li>`,
    )
    .join('');

  const sheets = module.sections
    .map((section) => {
      const hue = hueForSection(section);
      const leadHtml = section.lead.length > 0 ? renderBlocks(section.lead) : '';
      const maps = moduleMapsForSection(module.id, section.id);
      const mapHtml =
        maps.length > 0
          ? `<div class="o-sheet-maps${maps.length > 1 ? ' o-sheet-maps--multi' : ''}">${maps
              .map((map, index) =>
                renderMapCard(section.id, section.number, map, hue, index, maps.length),
              )
              .join('')}</div>`
          : '<div class="o-empty o-empty--map"><span class="o-empty-tag">[ MAPPA IN ARRIVO ]</span></div>';

      return `<section class="o-sheet o-sheet--map" id="${section.id}" data-o-section data-number="${section.number}" data-title="${escapeHtml(section.title)}" style="--hue:${hue}">
        <header class="o-sheet-head">
          <div class="o-sheet-num" aria-hidden="true">${section.number}</div>
          <div class="o-sheet-titles">
            <p class="o-sheet-kicker">Sezione ${section.number} / ${totalLabel}</p>
            <h2>${section.titleHtml}</h2>
          </div>
        </header>
        ${
          leadHtml
            ? `<div class="o-lead">
                <div class="o-lead-head">
                  <span class="o-lead-tag">[ In sintesi ]</span>
                  <span class="o-lead-hint">l'essenziale della sezione</span>
                </div>
                <div class="o-lead-body">${leadHtml}</div>
              </div>`
            : ''
        }
        ${mapHtml}
      </section>`;
    })
    .join('');

  const firstSection = module.sections[0];

  return `<main id="contenuto" class="o-module o-module--map">
    <header class="o-module-head" style="--hue:${trackHue}">
      <a class="o-back" data-link href="${escapeHtml(modulePath(module))}">← Torna al testo completo</a>
      <p class="o-kicker">${escapeHtml(trackLabel)} · MODULO ${String(module.order).padStart(2, '0')} · MAPPA CONCETTUALE</p>
      <h1>${escapeHtml(module.title)}</h1>
      <p class="o-module-summary">${escapeHtml(module.summary)}</p>
      ${moduleActionsMarkup(module, true)}
      <dl class="o-stats">
        <div><dt>SEZIONI</dt><dd>${module.stats.sections}</dd></div>
        <div><dt>NODI</dt><dd>${moduleNodeCount(module.id)}</dd></div>
        <div><dt>LETTURA</dt><dd>${module.stats.readTime}<small> min</small></dd></div>
      </dl>
    </header>

    <div class="o-layout">
      <aside class="o-sidebar" aria-label="Indice del modulo">
        <div class="o-sidebar-search">${pageSearchMarkup('sidebar')}</div>
        <div class="o-console">
          <div class="o-console-head">
            <span class="o-console-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span>mappa.modulo</span>
          </div>
          <p class="o-console-title">${escapeHtml(module.title)}</p>
          <ol class="o-console-list">${consoleItems}</ol>
          <div class="o-console-foot">
            <span data-progress-label>${firstSection.number} / ${totalLabel}</span>
            <div class="o-console-bar" aria-hidden="true"><span data-progress-fill></span></div>
          </div>
        </div>
      </aside>

      <div class="o-content">
        <div class="o-mobile-index">
          ${pageSearchMarkup('mobile')}
          <details>
            <summary>
              <span class="o-mobile-tag">indice</span>
              <strong data-mobile-current>${firstSection.number} · ${escapeHtml(firstSection.title)}</strong>
              <span class="o-mobile-caret" aria-hidden="true">▾</span>
            </summary>
            <ol class="o-mobile-list">${mobileItems}</ol>
          </details>
        </div>
        ${sheets}
        <nav class="o-end" aria-label="Fine del modulo">
          <a href="${escapeHtml(modulePath(module))}" class="o-btn-primary" data-link>← Torna al testo completo</a>
        </nav>
      </div>
    </div>
  </main>`;
}


function revealTarget(element: Element): void {
  let details = element instanceof HTMLDetailsElement ? element : element.closest('details');
  while (details) {
    details.open = true;
    const parent = details.parentElement;
    details = parent ? parent.closest('details') : null;
  }
}

/**
 * Pick the section currently being read. A section becomes active when it
 * occupies the largest visible area of the viewport, so the index still
 * advances when a short section cannot scroll up to the header. At the very
 * end of the page the last section is always active.
 */
function pickActiveSection(sheets: HTMLElement[]): HTMLElement | undefined {
  if (sheets.length === 0) return undefined;

  const viewportHeight = window.innerHeight;
  const scrollHeight = document.documentElement.scrollHeight;
  const canScroll = scrollHeight > viewportHeight + 2;
  if (canScroll && window.scrollY + viewportHeight >= scrollHeight - 2) {
    return sheets[sheets.length - 1];
  }

  const topOffset = Math.min(170, viewportHeight * 0.35);
  let active = sheets[0];
  let bestVisible = 0;
  for (const sheet of sheets) {
    const rect = sheet.getBoundingClientRect();
    const visible = Math.max(
      0,
      Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, topOffset),
    );
    if (visible > bestVisible) {
      bestVisible = visible;
      active = sheet;
    }
  }
  return active;
}

export function bindModulePage(): () => void {
  const main = document.querySelector<HTMLElement>('.o-module');
  if (!main) return () => {};

  const sheets = Array.from(document.querySelectorAll<HTMLElement>('[data-o-section]'));
  const consoleItems = Array.from(document.querySelectorAll<HTMLElement>('[data-console-item]'));
  const mobileCurrent = document.querySelector<HTMLElement>('[data-mobile-current]');
  const pageProgress = document.querySelector<HTMLElement>('[data-page-progress]');
  const progressFill = document.querySelector<HTMLElement>('[data-progress-fill]');
  const progressLabel = document.querySelector<HTMLElement>('[data-progress-label]');
  const mobileDetails = document.querySelector<HTMLDetailsElement>('.o-mobile-index details');
  const total = String(sheets.length).padStart(2, '0');
  const destroySearch = bindPageSearch(main, 'module');

  let ticking = false;

  function update() {
    ticking = false;
    const active = pickActiveSection(sheets);
    if (active) {
      const activeId = active.id;
      for (const item of consoleItems) {
        item.classList.toggle('is-active', item.dataset.consoleItem === activeId);
      }
      if (mobileCurrent) {
        mobileCurrent.textContent = `${active.dataset.number ?? ''} · ${active.dataset.title ?? ''}`;
      }
      if (progressLabel) progressLabel.textContent = `${active.dataset.number ?? ''} / ${total}`;
    }

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (pageProgress) pageProgress.style.width = `${ratio * 100}%`;
    if (progressFill) progressFill.style.width = `${ratio * 100}%`;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function onClick(event: Event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const jump = target.closest<HTMLAnchorElement>('[data-jump]');
    if (jump) {
      const id = jump.dataset.jump;
      const element = id ? document.getElementById(id) : null;
      if (!element) return;
      event.preventDefault();
      revealTarget(element);
      element.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
      mobileDetails?.removeAttribute('open');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  main.addEventListener('click', onClick);
  update();

  if (window.location.hash) {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const target = document.getElementById(hash);
    if (target) {
      revealTarget(target);
      requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
        update();
      });
    }
  }

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    main.removeEventListener('click', onClick);
    destroySearch();
  };
}

export function bindMapPage(): () => void {
  const main = document.querySelector<HTMLElement>('.o-module');
  if (!main) return () => {};
  const destroyMaps = mountMaps(main);

  const sheets = Array.from(document.querySelectorAll<HTMLElement>('[data-o-section]'));
  const consoleItems = Array.from(document.querySelectorAll<HTMLElement>('[data-console-item]'));
  const mobileCurrent = document.querySelector<HTMLElement>('[data-mobile-current]');
  const pageProgress = document.querySelector<HTMLElement>('[data-page-progress]');
  const progressFill = document.querySelector<HTMLElement>('[data-progress-fill]');
  const progressLabel = document.querySelector<HTMLElement>('[data-progress-label]');
  const mobileDetails = document.querySelector<HTMLDetailsElement>('.o-mobile-index details');
  const total = String(sheets.length).padStart(2, '0');
  const destroySearch = bindPageSearch(main, 'map');

  let ticking = false;

  function update() {
    ticking = false;
    const active = pickActiveSection(sheets);
    if (active) {
      const activeId = active.id;
      for (const item of consoleItems) {
        item.classList.toggle('is-active', item.dataset.consoleItem === activeId);
      }
      if (mobileCurrent) {
        mobileCurrent.textContent = `${active.dataset.number ?? ''} · ${active.dataset.title ?? ''}`;
      }
      if (progressLabel) progressLabel.textContent = `${active.dataset.number ?? ''} / ${total}`;
    }

    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (pageProgress) pageProgress.style.width = `${ratio * 100}%`;
    if (progressFill) progressFill.style.width = `${ratio * 100}%`;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  function scrollToMapCard(card: HTMLElement) {
    card.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  function onClick(event: Event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const jump = target.closest<HTMLAnchorElement>('[data-jump]');
    if (jump) {
      const id = jump.dataset.jump;
      const element = id ? document.getElementById(id) : null;
      if (!element) return;
      event.preventDefault();
      element.scrollIntoView({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        block: 'start',
      });
      window.history.replaceState(null, '', `${window.location.pathname}#${id}`);
      mobileDetails?.removeAttribute('open');
      return;
    }

    const mapJump = target.closest<HTMLAnchorElement>('[data-map-jump]');
    if (mapJump) {
      const id = mapJump.dataset.mapJump;
      if (!id) return;
      event.preventDefault();
      focusMapNode(id, false);
      const nodeElement = Array.from(
        document.querySelectorAll<HTMLElement>('[data-map-node]'),
      ).find((element) => element.dataset.mapNode === id);
      const card = nodeElement?.closest<HTMLElement>('.o-map-card');
      if (card) scrollToMapCard(card);
      window.history.replaceState(null, '', `${window.location.pathname}#node-${id}`);
      mobileDetails?.removeAttribute('open');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  main.addEventListener('click', onClick);
  update();

  if (window.location.hash) {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash.startsWith('node-')) {
      const nodeId = hash.slice(5);
      requestAnimationFrame(() => focusMapNode(nodeId, true));
    } else {
      const target = document.getElementById(hash);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
          update();
        });
      }
    }
  }

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
    main.removeEventListener('click', onClick);
    destroySearch();
    destroyMaps();
  };
}
