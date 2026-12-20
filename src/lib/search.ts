import { focusMapNode } from './map-view';

interface SearchEntry {
  kind: string;
  title: string;
  text: string;
  action: () => void;
}

type SearchMode = 'module' | 'map';

function escapeHtml(value: string): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalize(value: string): string {
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function revealDetails(element: Element): void {
  let details = element instanceof HTMLDetailsElement ? element : element.closest('details');
  while (details) {
    details.open = true;
    details = details.parentElement?.closest('details') ?? null;
  }
}

function scrollToTarget(element: HTMLElement): void {
  revealDetails(element);
  element.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function textOf(element: Element | null): string {
  return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}

function buildModuleEntries(root: HTMLElement): SearchEntry[] {
  const entries: SearchEntry[] = [];
  root.querySelectorAll<HTMLElement>('[data-o-section]').forEach((sheet) => {
    const title = textOf(sheet.querySelector('.o-sheet-head h2')) || 'Sezione';
    entries.push({
      kind: 'Sezione',
      title,
      text: textOf(sheet),
      action: () => scrollToTarget(sheet),
    });

    sheet.querySelectorAll<HTMLElement>('.o-group').forEach((group) => {
      const groupTitle = textOf(group.querySelector('.o-group-title')) || 'Scheda';
      const body = textOf(group.querySelector('.o-group-body'));
      entries.push({
        kind: 'Scheda',
        title: groupTitle,
        text: `${groupTitle} ${body}`,
        action: () => scrollToTarget(group),
      });

      group.querySelectorAll<HTMLElement>('.o-detail').forEach((detail) => {
        const detailTitle = textOf(detail.querySelector('.o-detail-title')) || 'Approfondimento';
        entries.push({
          kind: 'Approfondimento',
          title: detailTitle,
          text: `${detailTitle} ${textOf(detail.querySelector('.o-detail-body'))}`,
          action: () => scrollToTarget(detail),
        });
      });
    });
  });
  return entries;
}

function buildMapEntries(root: HTMLElement): SearchEntry[] {
  const entries: SearchEntry[] = [];
  root.querySelectorAll<HTMLButtonElement>('[data-map-node]').forEach((button) => {
    const nodeId = button.dataset.mapNode;
    if (!nodeId) return;
    const nodeKind = button.dataset.nodeKind ?? 'topic';
    const kind =
      nodeKind === 'section' ? 'Mappa' : nodeKind === 'concept' ? 'Concetto' : 'Nodo';
    const title = textOf(button.querySelector('.o-map-node-label')) || 'Nodo';
    const extra = button.dataset.searchText ?? '';
    entries.push({
      kind,
      title,
      text: `${title} ${extra}`,
      action: () => focusMapNode(nodeId, true),
    });
  });
  return entries;
}

function highlight(text: string, rawTokens: string[]): string {
  const tokens = rawTokens.filter(Boolean).sort((a, b) => b.length - a.length);
  if (tokens.length === 0) return escapeHtml(text);
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'gi');
  return text
    .split(pattern)
    .map((part, index) => (index % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
    .join('');
}

function makeSnippet(text: string, rawTokens: string[]): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const lower = clean.toLowerCase();
  let matchIndex = -1;
  for (const token of rawTokens) {
    if (!token) continue;
    const index = lower.indexOf(token.toLowerCase());
    if (index !== -1 && (matchIndex === -1 || index < matchIndex)) matchIndex = index;
  }
  const start = Math.max(0, (matchIndex === -1 ? 0 : matchIndex) - 42);
  const end = Math.min(clean.length, start + 132);
  const snippet = clean.slice(start, end).trim();
  return `${start > 0 ? '… ' : ''}${snippet}${end < clean.length ? ' …' : ''}`;
}

export function pageSearchMarkup(variant: 'sidebar' | 'mobile'): string {
  return `<div class="o-search o-search--${variant}" data-page-search role="search">
    <div class="o-search-field">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
      <input
        type="search"
        class="o-search-input"
        data-search-input
        placeholder="Cerca in questa pagina…"
        aria-label="Cerca in questa pagina"
        autocomplete="off"
        spellcheck="false"
      />
      <kbd class="o-search-key" aria-hidden="true">/</kbd>
    </div>
    <div class="o-search-results" data-search-results role="listbox" aria-label="Risultati della ricerca" hidden></div>
  </div>`;
}

export function bindPageSearch(root: HTMLElement, mode: SearchMode): () => void {
  const widgets = Array.from(root.querySelectorAll<HTMLElement>('[data-page-search]'));
  if (widgets.length === 0) return () => {};

  let cachedEntries: SearchEntry[] | null = null;
  const getEntries = (): SearchEntry[] => {
    if (!cachedEntries) {
      cachedEntries = mode === 'map' ? buildMapEntries(root) : buildModuleEntries(root);
    }
    return cachedEntries;
  };

  const cleanups: (() => void)[] = [];
  const allWidgets = widgets;

  const onShortcut = (event: KeyboardEvent) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/i.test(target.tagName))
    ) {
      return;
    }
    const visibleWidget = allWidgets.find((widget) => widget.getClientRects().length > 0);
    const input = visibleWidget?.querySelector<HTMLInputElement>('[data-search-input]');
    if (!input) return;
    event.preventDefault();
    input.focus();
    input.select();
  };
  document.addEventListener('keydown', onShortcut);
  cleanups.push(() => document.removeEventListener('keydown', onShortcut));

  widgets.forEach((widget) => {
    const input = widget.querySelector<HTMLInputElement>('[data-search-input]');
    const results = widget.querySelector<HTMLElement>('[data-search-results]');
    if (!input || !results) return;

    let matches: SearchEntry[] = [];
    let activeIndex = 0;
    let query = '';

    const close = () => {
      results.hidden = true;
      results.innerHTML = '';
      input.setAttribute('aria-expanded', 'false');
    };

    const choose = (index: number) => {
      const entry = matches[index];
      if (!entry) return;
      close();
      input.blur();
      entry.action();
    };

    const paintActive = () => {
      results.querySelectorAll<HTMLElement>('[data-search-result]').forEach((element, index) => {
        const isActive = index === activeIndex;
        element.classList.toggle('is-active', isActive);
        element.setAttribute('aria-selected', String(isActive));
        if (isActive) element.scrollIntoView({ block: 'nearest' });
      });
    };

    const render = () => {
      query = input.value.trim();
      const q = normalize(query);
      if (!q) {
        matches = [];
        close();
        return;
      }

      const normalizedTokens = q.split(' ').filter(Boolean);
      const rawTokens = query.split(/\s+/).filter(Boolean);
      const scored = getEntries().flatMap((entry, entryIndex) => {
        const title = normalize(entry.title);
        const haystack = normalize(`${entry.title} ${entry.text}`);
        if (!normalizedTokens.every((token) => haystack.includes(token))) return [];
        let score = 0;
        if (title === q) score += 1000;
        else if (title.includes(q)) score += 500;
        if (haystack.includes(q)) score += 80;
        for (const token of normalizedTokens) {
          if (title.includes(token)) score += 60;
          if (haystack.includes(token)) score += 8;
        }
        if (entry.kind === 'Approfondimento' || entry.kind === 'Concetto' || entry.kind === 'Nodo') {
          score += 4;
        }
        return [{ entry, entryIndex, score }];
      });

      scored.sort((a, b) => b.score - a.score || a.entryIndex - b.entryIndex);
      matches = scored.slice(0, 12).map((item) => item.entry);
      activeIndex = 0;
      input.setAttribute('aria-expanded', 'true');

      if (matches.length === 0) {
        results.innerHTML = `<p class="o-search-empty">Nessun risultato per «${escapeHtml(query)}»</p>`;
      } else {
        results.innerHTML = `
          <div class="o-search-results-head">
            <span>Risultati</span>
            <span>${matches.length}</span>
          </div>
          ${matches
            .map(
              (entry, index) => `<button
                type="button"
                class="o-search-result${index === 0 ? ' is-active' : ''}"
                data-search-result="${index}"
                role="option"
                aria-selected="${index === 0}"
              >
                <span class="o-search-result-kind">${escapeHtml(entry.kind)}</span>
                <span class="o-search-result-title">${highlight(entry.title, rawTokens)}</span>
                <span class="o-search-result-snippet">${escapeHtml(makeSnippet(entry.text, rawTokens))}</span>
              </button>`,
            )
            .join('')}`;
      }
      results.hidden = false;
    };

    const onInput = () => render();
    const onFocus = () => {
      if (input.value.trim()) render();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (results.hidden) return;
      if (event.key === 'ArrowDown') {
        if (matches.length === 0) return;
        event.preventDefault();
        activeIndex = (activeIndex + 1) % matches.length;
        paintActive();
      } else if (event.key === 'ArrowUp') {
        if (matches.length === 0) return;
        event.preventDefault();
        activeIndex = (activeIndex - 1 + matches.length) % matches.length;
        paintActive();
      } else if (event.key === 'Enter') {
        if (matches.length === 0) return;
        event.preventDefault();
        choose(activeIndex);
      }
    };
    const onResultsClick = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest<HTMLButtonElement>('[data-search-result]');
      if (!button) return;
      event.preventDefault();
      const index = Number(button.dataset.searchResult);
      if (Number.isFinite(index)) choose(index);
    };
    const onPointerDown = (event: Event) => {
      if (event.target instanceof Node && !widget.contains(event.target)) close();
    };

    input.addEventListener('input', onInput);
    input.addEventListener('focus', onFocus);
    input.addEventListener('keydown', onKeyDown);
    results.addEventListener('click', onResultsClick);
    document.addEventListener('pointerdown', onPointerDown);

    cleanups.push(() => {
      input.removeEventListener('input', onInput);
      input.removeEventListener('focus', onFocus);
      input.removeEventListener('keydown', onKeyDown);
      results.removeEventListener('click', onResultsClick);
      document.removeEventListener('pointerdown', onPointerDown);
    });
  });

  return () => {
    cleanups.forEach((cleanup) => cleanup());
  };
}
