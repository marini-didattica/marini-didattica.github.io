import {
  A_S,
  DASHBOARD_CARDS,
  JUDGE_CONTESTS_API,
  JUDGE_CONTESTS_URL,
  NAV_LINKS,
  RESERVED_LOGIN_URL,
  SECTION_DEFS,
  SITE_DESCRIPTION,
  SITE_NAME,
  type SectionDef,
  type Slide,
} from './data/dashboard';
import {
  findModule,
  isCheatsheetModule,
  offlineCheatsheetPath,
  type ModuleEntry,
} from './lib/content';
import {
  moduleHasMap,
} from './data/maps';
import {
  bindMapPage,
  bindModulePage,
  renderMapPage,
  renderModule,
} from './lib/reader';
import {
  getLayout,
  getSettings,
  resetSettings,
  subscribeSettings,
  updateLayout,
  updateSettings,
  type LayoutName,
  type Settings,
  type ThemeName,
} from './lib/settings';

function escapeHtml(value: string): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function normalize(pathname: string): string {
  const cleaned = pathname.replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}` : '/';
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* --------------------------------------------------------------------------
   Theme & reading preferences (didattica.mattia-marini controls)
   -------------------------------------------------------------------------- */

function themeIcon(theme: ThemeName): string {
  if (theme === 'dark') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>';
}

const THEME_LABELS: Record<ThemeName, string> = {
  light: 'Giorno',
  sepia: 'Seppia',
  dark: 'Notte',
};

function themeButtonMarkup(): string {
  const theme = getSettings().theme;
  return `${themeIcon(theme)}<span class="o-theme-label">${THEME_LABELS[theme]}</span>`;
}

function syncThemeButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (button) {
    const theme = getSettings().theme;
    button.innerHTML = themeButtonMarkup();
    button.setAttribute('aria-label', `Cambia tema, attuale: ${THEME_LABELS[theme].toLowerCase()}`);
  }
}

const LAYOUT_LABELS: Record<LayoutName, string> = {
  wide: 'Vista larga',
  column: 'Colonna singola',
};

function layoutIcon(layout: LayoutName): string {
  if (layout === 'wide') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="6" height="16" rx="1"/><rect x="12" y="4" width="9" height="16" rx="1"/></svg>';
}

function layoutButtonMarkup(): string {
  const layout = getLayout();
  return `${layoutIcon(layout)}<span class="o-layout-label">${LAYOUT_LABELS[layout]}</span>`;
}

function syncLayoutButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-layout-toggle]');
  if (button) {
    const layout = getLayout();
    const next = layout === 'wide' ? 'column' : 'wide';
    button.innerHTML = layoutButtonMarkup();
    button.setAttribute('aria-label', `Cambia disposizione, attuale: ${LAYOUT_LABELS[layout].toLowerCase()}`);
    button.setAttribute('title', `Passa a: ${LAYOUT_LABELS[next]}`);
  }
}


function slidersIcon(): string {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>';
}

function settingsPanelMarkup(): string {
  const themes: { value: ThemeName; label: string; hint: string }[] = [
    { value: 'light', label: 'Chiaro', hint: 'Bianco freddo' },
    { value: 'sepia', label: 'Seppia', hint: 'Carta' },
    { value: 'dark', label: 'Scuro', hint: 'Notte' },
  ];
  const fonts: { value: Settings['font']; label: string; hint: string }[] = [
    { value: 'archivo', label: 'Archivo', hint: 'Predefinito' },
    { value: 'atkinson', label: 'Atkinson', hint: 'Alta leggibilità' },
    { value: 'dyslexic', label: 'OpenDyslexic', hint: 'Per dislessia' },
    { value: 'system', label: 'Sistema', hint: 'Font del dispositivo' },
  ];
  const sizes: { value: Settings['size']; label: string }[] = [
    { value: 1, label: 'Piccolo' },
    { value: 2, label: 'Medio' },
    { value: 3, label: 'Grande' },
    { value: 4, label: 'Maxi' },
  ];
  const spacings: { value: Settings['spacing']; label: string }[] = [
    { value: 'normal', label: 'Normale' },
    { value: 'wide', label: 'Ampia' },
    { value: 'extra', label: 'Molto ampia' },
  ];
  const aligns: { value: Settings['align']; label: string; hint: string }[] = [
    { value: 'left', label: 'A bandiera', hint: 'Più facile per dislessia' },
    { value: 'justify', label: 'Giustificato', hint: 'Stile LaTeX, con sillabazione' },
  ];
  const layouts: { value: LayoutName; label: string; hint: string }[] = [
    { value: 'wide', label: 'Larga', hint: '2–3 colonne, schermo intero' },
    { value: 'column', label: 'Colonna singola', hint: 'Una colonna, lettura concentrata' },
  ];

  const alignIcon = (value: Settings['align']) =>
    value === 'left'
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 10h11M4 14h16M4 18h9"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>';

  return `<button type="button" class="o-settings-backdrop" data-settings-close hidden aria-label="Chiudi le preferenze"></button>
  <aside class="o-settings-panel" data-settings-panel role="dialog" aria-modal="true" aria-labelledby="o-settings-title" hidden>
    <div class="o-settings-head">
      <div>
        <h2 id="o-settings-title">Preferenze di lettura</h2>
        <p>Scegli come vuoi leggere: le modifiche si applicano subito a tutte le pagine.</p>
      </div>
      <button type="button" class="o-icon-btn" data-settings-close aria-label="Chiudi le preferenze">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <div class="o-settings-body">
      <section class="o-option" aria-labelledby="o-opt-layout">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="7" height="16" rx="1"/><rect x="13" y="4" width="8" height="16" rx="1"/></svg></span>
          <div>
            <h3 id="o-opt-layout">Disposizione</h3>
            <p>Scegli tra la vista larga a più colonne e la colonna singola, predefinita.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--2">
          ${layouts
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="layout" data-value="${option.value}" aria-pressed="false">
                ${layoutIcon(option.value as LayoutName)}
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-theme">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.2 0 2-.8 2-1.8 0-.5-.2-.9-.5-1.2-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-4.4-4-7.9-9-7.9z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7.5" r="1"/><circle cx="14.5" cy="7" r="1"/></svg></span>
          <div>
            <h3 id="o-opt-theme">Tema</h3>
            <p>Scegli il colore dello sfondo e del testo.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--3">
          ${themes
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="theme" data-value="${option.value}" aria-pressed="false">
                <span class="o-theme-swatch o-theme-swatch--${option.value}" aria-hidden="true"></span>
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-font">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg></span>
          <div>
            <h3 id="o-opt-font">Carattere</h3>
            <p>Archivo è il predefinito; Atkinson e OpenDyslexic aiutano la lettura.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--4">
          ${fonts
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="font" data-value="${option.value}" aria-pressed="false">
                <span class="o-font-sample o-font-sample--${option.value}" aria-hidden="true">Aa</span>
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-size">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7V5h16v2M9 19h6M12 5v14"/></svg></span>
          <div>
            <h3 id="o-opt-size">Dimensione del testo</h3>
            <p>Ingrandisci o rimpicciolisci il testo delle dispense.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--4">
          ${sizes
            .map(
              (option) => `<button type="button" class="o-seg-btn o-seg-btn--compact" data-setting="size" data-value="${option.value}" aria-pressed="false">
                <span class="o-size-sample o-size-sample--${option.value}" aria-hidden="true">A</span>
                <span class="o-seg-label">${option.label}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-spacing">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h11M4 14h16M4 18h9"/></svg></span>
          <div>
            <h3 id="o-opt-spacing">Spaziatura delle righe</h3>
            <p>Più spazio tra le righe rende il testo meno affollato.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--3">
          ${spacings
            .map(
              (option) => `<button type="button" class="o-seg-btn o-seg-btn--compact" data-setting="spacing" data-value="${option.value}" aria-pressed="false">
                <span class="o-lines-sample o-lines-sample--${option.value}" aria-hidden="true"><span></span><span></span><span></span></span>
                <span class="o-seg-label">${option.label}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>

      <section class="o-option" aria-labelledby="o-opt-align">
        <div class="o-option-head">
          <span class="o-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg></span>
          <div>
            <h3 id="o-opt-align">Allineamento del testo</h3>
            <p>Giustificato imita la pagina di un libro o di LaTeX; a bandiera evita spazi larghi tra le parole.</p>
          </div>
        </div>
        <div class="o-segmented o-segmented--2">
          ${aligns
            .map(
              (option) => `<button type="button" class="o-seg-btn" data-setting="align" data-value="${option.value}" aria-pressed="false">
                ${alignIcon(option.value)}
                <span class="o-seg-label">${option.label}</span>
                <span class="o-seg-hint">${option.hint}</span>
              </button>`,
            )
            .join('')}
        </div>
      </section>
    </div>
    <div class="o-settings-foot">
      <button type="button" class="o-reset" data-settings-reset>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>
        Ripristina predefinite
      </button>
      <span>Salvate su questo dispositivo</span>
    </div>
  </aside>`;
}

function syncSettingsUI(): void {
  const current = getSettings();
  const layout = getLayout();
  document.querySelectorAll<HTMLButtonElement>('[data-setting]').forEach((button) => {
    const key = button.dataset.setting as keyof Settings | 'layout';
    const value = key === 'layout' ? layout : current[key];
    const active = String(value) === button.dataset.value;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const panel = document.querySelector<HTMLElement>('[data-settings-panel]');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (panel && trigger) {
    trigger.setAttribute('aria-expanded', String(!panel.hidden));
  }
  syncThemeButton();
  syncLayoutButton();
}


/* --------------------------------------------------------------------------
   Header, navigation & contest banner
   -------------------------------------------------------------------------- */

type AppRoute =
  | { type: 'home' }
  | { type: 'section'; section: SectionDef }
  | { type: 'reserved' }
  | { type: 'module'; module: ModuleEntry; map: boolean }
  | { type: 'notFound' };

const DASHBOARD_BRAND_MARK = `<svg viewBox="0 0 24 24"><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18"/><circle cx="12" cy="12" r="2.2"/></svg>`;

const DISPENSE_BRAND_MARK = `<svg viewBox="0 0 24 24">
          <path d="M12 6.4C9.8 5.1 6.7 4.6 4 5v13.1c2.7-.4 5.8.1 8 1.4 2.2-1.3 5.3-1.8 8-1.4V5c-2.7-.4-5.8.1-8 1.4Z"/>
          <path d="M12 6.4v13.1"/>
          <path d="M6.8 9h2.4M6.8 11.8h2.4M6.8 14.6h1.6"/>
          <path class="o-mark-accent" d="M15.5 6v6.1l1.35-.9 1.35.9V5.7"/>
        </svg>`;

const MAPPA_BRAND_MARK = `<svg viewBox="0 0 24 24">
          <path d="M12 10V7M10.4 13.4 6.6 16.7M13.6 13.4l3.8 3.3"/>
          <circle cx="12" cy="12" r="2"/>
          <circle cx="12" cy="5.2" r="1.8"/>
          <circle cx="5.8" cy="17.6" r="1.8"/>
          <circle cx="18.2" cy="17.6" r="1.8"/>
        </svg>`;

function brandForRoute(route: AppRoute): { mark: string; subtitle: string; favicon: string } {
  if (route.type === 'module') {
    return route.map
      ? { mark: MAPPA_BRAND_MARK, subtitle: 'dispense', favicon: '/favicon-mappa.svg' }
      : { mark: DISPENSE_BRAND_MARK, subtitle: 'dispense', favicon: '/favicon-dispense.svg' };
  }
  return { mark: DASHBOARD_BRAND_MARK, subtitle: 'dashboard', favicon: '/favicon.svg' };
}

function syncFavicon(route: AppRoute): void {
  const favicon = document.getElementById('site-favicon');
  if (favicon) favicon.setAttribute('href', brandForRoute(route).favicon);
}

function navLinksMarkup(currentPath: string, variant: 'desktop' | 'mobile'): string {
  const current = normalize(currentPath);
  return NAV_LINKS.map((link) => {
    const target = normalize(link.href);
    const active =
      !link.external && (current === target || current.startsWith(`${target}/`));
    const attrs = link.external
      ? 'target="_blank" rel="noopener noreferrer"'
      : 'data-link';
    return `<a href="${escapeHtml(link.href)}" ${attrs}${active ? ' class="is-current" aria-current="page"' : ''}>${escapeHtml(link.label)}${link.external ? '<span class="o-ext-mark" aria-hidden="true">↗</span>' : ''}</a>`;
  }).join('');
}

function headerMarkup(currentPath: string, route: AppRoute): string {
  const brand = brandForRoute(route);
  return `<header class="o-header">
    <div class="o-header-inner">
      <a href="/" class="o-brand" data-link>
        <span class="o-brand-mark${route.type === 'module' && route.map ? ' o-brand-mark--mappa' : ''}" aria-hidden="true">${brand.mark}</span>
        <span class="o-brand-copy">
          <strong>${escapeHtml(SITE_NAME)}</strong>
          <small>${escapeHtml(brand.subtitle)}</small>
        </span>
      </a>
      <nav class="o-dash-nav" aria-label="Navigazione principale">
        ${navLinksMarkup(currentPath, 'desktop')}
      </nav>
      <div class="o-actions">
        ${
          route.type === 'module'
            ? `<button type="button" class="o-layout-btn" data-layout-toggle aria-label="Cambia disposizione">${layoutButtonMarkup()}</button>`
            : ''
        }
        <button type="button" class="o-settings-btn" data-settings-open aria-label="Preferenze di lettura" aria-haspopup="dialog" aria-expanded="false">
          <span class="o-aa" aria-hidden="true">Aa</span>
          <span class="o-settings-label">Testo e lettura</span>
          ${slidersIcon()}
        </button>
        <button type="button" class="o-theme-btn" data-theme-toggle aria-label="Cambia tema">${themeButtonMarkup()}</button>
      </div>
    </div>
    <nav class="o-mobile-nav" aria-label="Navigazione">
      ${navLinksMarkup(currentPath, 'mobile')}
    </nav>
  </header>`;
}

function footerMarkup(): string {
  return `<footer class="o-footer">
    <div class="o-footer-inner">
      <span>© ${new Date().getFullYear()} <strong>${escapeHtml(SITE_NAME)}</strong> // materiale didattico · a.s. ${escapeHtml(A_S)}</span>
      <span>SITO <strong>DIDATTICA.MATTIA-MARINI</strong></span>
    </div>
  </footer>`;
}

interface UpcomingContest {
  slug: string;
  title: string;
  startsAt: string;
  endsAt: string;
}

let upcomingContest: UpcomingContest | null = null;

function contestMarkup(): string {
  if (!upcomingContest) return '';
  const formatter = new Intl.DateTimeFormat('it-IT', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `<div class="o-contest">
    <a href="${escapeHtml(JUDGE_CONTESTS_URL)}" target="_blank" rel="noopener noreferrer">
      <span class="o-contest-main">
        <span class="o-contest-dot" aria-hidden="true">!</span>
        <span>Gara in arrivo: <strong>${escapeHtml(upcomingContest.title)}</strong>
          <span class="o-contest-date">· ${escapeHtml(formatter.format(new Date(upcomingContest.startsAt)))}</span>
        </span>
      </span>
      <span class="o-contest-cta">Apri i contests ↗</span>
    </a>
  </div>`;
}

function contestSlotMarkup(): string {
  return `<div data-contest-slot>${contestMarkup()}</div>`;
}

function loadContest(): void {
  if (!JUDGE_CONTESTS_API) return;
  void (async () => {
    try {
      const response = await fetch(JUDGE_CONTESTS_API, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) return;
      const data = (await response.json()) as { upcoming?: UpcomingContest | null };
      if (data.upcoming && Date.parse(data.upcoming.startsAt) > Date.now()) {
        upcomingContest = data.upcoming;
        const slot = document.querySelector<HTMLElement>('[data-contest-slot]');
        if (slot) slot.innerHTML = contestMarkup();
      }
    } catch {
      // The banner is optional: keep the dashboard usable when Judge is offline.
    }
  })();
}

/* --------------------------------------------------------------------------
   Dashboard home
   -------------------------------------------------------------------------- */

const DASH_HERO_SVG = `<svg class="o-schema-svg" viewBox="0 0 480 360" role="img" aria-label="Schema della dashboard: classi prime, seconde e olimpiadi, archivio materiale e area riservata.">
  <defs>
    <pattern id="o-schema-grid" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 H 0 V 20" fill="none" stroke="var(--border)" stroke-width="0.7" opacity="0.55"/>
    </pattern>
    <marker id="o-arrow-cyan" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 8 4 L 0 8 z" fill="var(--cyan)"/>
    </marker>
    <marker id="o-arrow-amber" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 0 L 8 4 L 0 8 z" fill="var(--amber)"/>
    </marker>
  </defs>
  <rect x="0.5" y="0.5" width="479" height="359" fill="url(#o-schema-grid)"/>
  <g class="o-schema-ticks" stroke="var(--border-strong)" stroke-width="1">
    <path d="M10 24V10h14M456 10h14v14M470 336v14h-14M24 350H10v-14"/>
  </g>

  <g>
    <rect x="34" y="30" width="412" height="66" rx="3" fill="var(--panel-2)" stroke="var(--cyan)" stroke-width="1.4"/>
    <text x="50" y="51" class="o-schema-mono o-schema-cyan">DASHBOARD · A.S. ${escapeHtml(A_S)}</text>
    <text x="50" y="75" class="o-schema-title">Tutto il materiale</text>
    <text x="430" y="52" class="o-schema-mono o-schema-cyan" text-anchor="end">03 CLASSI</text>
    <circle cx="434" cy="75" r="3" fill="var(--cyan)"/>
  </g>

  <g fill="none" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="4 4">
    <path d="M240 96v18" marker-end="url(#o-arrow-cyan)"/>
    <path d="M96 114h288" opacity="0.7"/>
    <path d="M96 114v18" marker-end="url(#o-arrow-cyan)"/>
    <path d="M240 114v18" marker-end="url(#o-arrow-cyan)"/>
    <path d="M384 114v18" marker-end="url(#o-arrow-amber)"/>
    <path d="M132 222v22" marker-end="url(#o-arrow-cyan)"/>
    <path d="M348 222v22" marker-end="url(#o-arrow-amber)"/>
  </g>

  <g>
    <rect x="34" y="132" width="124" height="86" rx="3" fill="var(--panel)" stroke="var(--cyan)" stroke-width="1.3"/>
    <text x="46" y="152" class="o-schema-mono o-schema-cyan">01 · PRIME</text>
    <text x="46" y="176" class="o-schema-title o-schema-title--sm">Classi prime</text>
    <text x="46" y="194" class="o-schema-sub">5 lezioni · 4 extra</text>
  </g>
  <g>
    <rect x="178" y="132" width="124" height="86" rx="3" fill="var(--panel)" stroke="var(--green)" stroke-width="1.3"/>
    <text x="190" y="152" class="o-schema-mono o-schema-green">02 · SECONDE</text>
    <text x="190" y="176" class="o-schema-title o-schema-title--sm">Classi seconde</text>
    <text x="190" y="194" class="o-schema-sub">5 lezioni · 3 extra</text>
  </g>
  <g>
    <rect x="322" y="132" width="124" height="86" rx="3" fill="var(--panel)" stroke="var(--amber)" stroke-width="1.3"/>
    <text x="334" y="152" class="o-schema-mono o-schema-amber">03 · OLIMPIADI</text>
    <text x="334" y="176" class="o-schema-title o-schema-title--sm">Olimpiadi</text>
    <text x="334" y="194" class="o-schema-sub">2 lezioni</text>
  </g>

  <g>
    <rect x="34" y="256" width="188" height="72" rx="3" fill="var(--panel)" stroke="var(--violet)" stroke-width="1.3" stroke-dasharray="4 3"/>
    <text x="48" y="277" class="o-schema-mono o-schema-violet">04 · ARCHIVIO</text>
    <text x="48" y="299" class="o-schema-title o-schema-title--sm">Materiale pubblico</text>
    <text x="48" y="314" class="o-schema-sub">file, PDF, esercizi ↗</text>
  </g>
  <g>
    <rect x="258" y="256" width="188" height="72" rx="3" fill="var(--panel)" stroke="var(--rose)" stroke-width="1.3" stroke-dasharray="4 3"/>
    <text x="272" y="277" class="o-schema-mono o-schema-rose">05 · RISERVATO</text>
    <text x="272" y="299" class="o-schema-title o-schema-title--sm">Area riservata</text>
    <text x="272" y="314" class="o-schema-sub">accesso con codice</text>
  </g>
</svg>`;

function renderHome(): string {
  const cards = DASHBOARD_CARDS.map((card) => {
    const kind = card.slug ? 'SEZIONE' : card.external ? 'ARCHIVIO' : 'RISERVATO';
    const attrs = card.external
      ? 'target="_blank" rel="noopener noreferrer"'
      : 'data-link';
    const style = `--hue:${card.hue}`;
    const cls = `o-dash-card${card.slug ? '' : ' o-dash-card--wide'}`;
    return `<a href="${escapeHtml(card.href)}" class="${cls}" style="${style}" ${attrs}>
      <div class="o-dash-card-top">
        <span class="o-dash-code" aria-hidden="true">${escapeHtml(card.code)}</span>
        <span class="o-dash-kind">${kind}</span>
        <span class="o-dash-arrow" aria-hidden="true">${card.external ? '↗' : '→'}</span>
      </div>
      <h3>${escapeHtml(card.title)}</h3>
      <p>${escapeHtml(card.summary)}</p>
      <div class="o-dash-card-foot">
        <span class="o-dash-cta">${escapeHtml(card.cta)}</span>
        <span class="o-dash-meta">${card.meta.map((item) => `<span>[${escapeHtml(item)}]</span>`).join('')}</span>
      </div>
    </a>`;
  }).join('');

  return `<main id="contenuto" class="o-home m-home">
    <div id="sezioni" class="o-tracks m-home-tracks">
      <div class="o-tracks-head">
        <h1 class="m-home-title">Tutto il materiale</h1>
        <span class="o-tracks-code">a.s. ${escapeHtml(A_S)} · scegli una sezione o un accesso</span>
      </div>
      <div class="o-dash-grid m-home-grid">${cards}</div>
    </div>
  </main>`;
}

/* --------------------------------------------------------------------------
   Class section pages & slide cards
   -------------------------------------------------------------------------- */

function renderDispenseCard(slide: Slide, module: ModuleEntry, section: SectionDef): string {
  const moduleUrl = `/${module.id}/`;
  const mapUrl = `/${module.id}/mappa/`;
  const cheatsheet = isCheatsheetModule(module.id);
  const cardCount = cheatsheet ? module.stats.subsections : module.stats.details;
  const stats = module.hasSections
    ? `<span>[${module.stats.sections} sezioni]</span><span>[${cardCount} schede]</span><span>[${module.stats.readTime} min]</span>`
    : '<span>[in preparazione]</span>';
  const code = cheatsheet
    ? `CS.${module.slug.split('-').pop() ?? ''}`
    : `MOD.${String(module.order).padStart(2, '0')}`;
  const kind = cheatsheet ? 'CHEATSHEET' : 'DISPENSA';
  const links = cheatsheet
    ? `${slide.legacyHref ? `<a class="o-disp-link" href="${escapeHtml(slide.legacyHref)}" target="_blank" rel="noopener noreferrer">Versione legacy ↗</a>` : ''}
      <a class="o-disp-link" href="${escapeHtml(offlineCheatsheetPath(module))}" download="${escapeHtml(`${module.track}-${module.slug}.html`)}">HTML ↗</a>
      <a class="o-disp-link" href="/pdf/${escapeHtml(module.id)}.pdf" target="_blank" rel="noopener noreferrer">PDF ↗</a>`
    : `<a class="o-disp-link" href="${escapeHtml(slide.href)}" target="_blank" rel="noopener noreferrer">Versione legacy ↗</a>
      <a class="o-disp-link" href="${escapeHtml(mapUrl)}" data-link>Mappa →</a>`;
  const cta = cheatsheet ? 'Apri cheatsheet' : 'Apri dispensa';
  return `<article class="o-dash-card o-disp-card${cheatsheet ? ' o-disp-card--cheatsheet' : ''}" style="--hue:${section.hue}">
    <a class="o-disp-card-main" href="${escapeHtml(moduleUrl)}" data-link>
      <div class="o-dash-card-top">
        <span class="o-dash-code" aria-hidden="true">${escapeHtml(code)}</span>
        <span class="o-dash-kind">${kind}</span>
        <span class="o-dash-arrow" aria-hidden="true">→</span>
      </div>
      <h3>${escapeHtml(module.title)}</h3>
      <p>${escapeHtml(module.summary)}</p>
    </a>
    <div class="o-disp-card-links">
      ${links}
    </div>
    <div class="o-dash-card-foot">
      <a class="o-dash-cta o-disp-cta" href="${escapeHtml(moduleUrl)}" data-link>${cta} →</a>
      <span class="o-dash-meta">${stats}</span>
    </div>
  </article>`;
}

function renderMiscCard(slide: Slide, section: SectionDef): string {
  const rating =
    typeof slide.difficulty === 'number'
      ? Math.min(5, Math.max(0, Math.round(slide.difficulty)))
      : undefined;
  const tags = slide.tags ?? [];
  const meta = slide.meta ?? [];
  const isPdf = /\.pdf(?:$|[?#])/i.test(slide.href);
  const isSimulation = /simulazione/i.test(slide.title);
  const code = isPdf ? 'PDF' : isSimulation ? 'SIM' : 'WEB';
  const cta = isPdf ? 'Apri PDF' : isSimulation ? 'Apri simulazione' : 'Apri risorsa';
  const metaHtml =
    meta.length > 0
      ? `<p class="o-disp-meta-line">${meta
          .map(({ label, value }) => `${escapeHtml(label)}: ${escapeHtml(value)}`)
          .join(' · ')}</p>`
      : '';
  const footerMeta: string[] = [];
  if (rating !== undefined) footerMeta.push(`difficoltà ${rating}/5`);
  if (slide.date) footerMeta.push(slide.date);
  footerMeta.push(...tags);

  return `<article class="o-dash-card o-disp-card" style="--hue:${section.hue}">
    <a class="o-disp-card-main" href="${escapeHtml(slide.href)}" target="_blank" rel="noopener noreferrer">
      <div class="o-dash-card-top">
        <span class="o-dash-code" aria-hidden="true">${code}</span>
        <span class="o-dash-kind">MISC</span>
        <span class="o-dash-arrow" aria-hidden="true">↗</span>
      </div>
      <h3>${escapeHtml(slide.title)}</h3>
      ${slide.description ? `<p>${escapeHtml(slide.description)}</p>` : ''}
      ${metaHtml}
    </a>
    <div class="o-disp-card-links">
      <a class="o-disp-link" href="${escapeHtml(slide.href)}" target="_blank" rel="noopener noreferrer">Versione legacy ↗</a>
    </div>
    <div class="o-dash-card-foot">
      <a class="o-dash-cta o-disp-cta" href="${escapeHtml(slide.href)}" target="_blank" rel="noopener noreferrer">${cta} →</a>
      ${
        footerMeta.length > 0
          ? `<span class="o-dash-meta">${footerMeta.map((item) => `<span>[${escapeHtml(item)}]</span>`).join('')}</span>`
          : ''
      }
    </div>
  </article>`;
}

const LEGACY_SLIDES_HOST = 'slides.didattica.mattia-marini.com';

/** Match a legacy slide URL or an internal module route to its dispense module. */
function dispenseModuleForHref(href: string): ModuleEntry | undefined {
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin === window.location.origin) {
      const id = url.pathname.replace(/^\/+|\/+$/g, '');
      if (!id || id.endsWith('/mappa')) return undefined;
      return findModule(id);
    }
    if (url.hostname !== LEGACY_SLIDES_HOST) return undefined;
    const id = url.pathname.replace(/^\/+|\/+$/g, '');
    return id ? findModule(id) : undefined;
  } catch {
    return undefined;
  }
}

function renderSlideCard(slide: Slide, section: SectionDef): string {
  const module = dispenseModuleForHref(slide.href);
  return module ? renderDispenseCard(slide, module, section) : renderMiscCard(slide, section);
}

function renderSection(section: SectionDef): string {
  const total = section.lessons.length + section.extra.length;
  return `<main id="contenuto" class="o-module o-dash-page" style="--hue:${section.hue}">
    <header class="o-module-head">
      <a class="o-back" data-link href="/">← Torna alla dashboard</a>
      <p class="o-kicker">${escapeHtml(section.eyebrow)} · ${escapeHtml(section.label)}</p>
      <h1>${escapeHtml(section.title)}</h1>
      <p class="o-module-summary">${escapeHtml(section.description)}</p>
      <dl class="o-stats">
        <div><dt>LEZIONI</dt><dd>${String(section.lessons.length).padStart(2, '0')}</dd></div>
        <div><dt>EXTRA</dt><dd>${String(section.extra.length).padStart(2, '0')}</dd></div>
        <div><dt>TOTALE</dt><dd>${String(total).padStart(2, '0')}</dd></div>
      </dl>
    </header>
    <div class="o-slide-grid">${section.lessons.map((slide) => renderSlideCard(slide, section)).join('')}</div>
    ${
      section.extra.length > 0
        ? `<div class="o-dash-separator"><span>Extra</span></div>
           <div class="o-slide-grid">${section.extra.map((slide) => renderSlideCard(slide, section)).join('')}</div>`
        : ''
    }
    <nav class="o-end" aria-label="Fine pagina">
      <a href="/" class="o-btn-primary" data-link>← Torna alla dashboard</a>
    </nav>
  </main>`;
}

/* --------------------------------------------------------------------------
   Area riservata
   -------------------------------------------------------------------------- */

function renderReserved(): string {
  return `<main id="contenuto" class="o-module o-dash-page" style="--hue:330">
    <header class="o-module-head">
      <a class="o-back" data-link href="/">← Torna alla dashboard</a>
      <p class="o-kicker">Materiale riservato · accesso</p>
      <h1>Area riservata</h1>
      <p class="o-module-summary">Inserisci il codice fornito in classe per aprire i tuoi materiali.</p>
    </header>
    <div class="o-reserved-grid">
      <section class="o-panel-card">
        <h2>Accedi ai tuoi materiali</h2>
        <p>Ogni studente riceve un codice personale. Il codice apre una cartella in sola lettura con dispense, esercizi e PDF.</p>
        <form id="reserved-code-form" method="POST" action="${escapeHtml(RESERVED_LOGIN_URL)}" class="o-reserved-form" novalidate>
          <input type="hidden" name="next" value="/private/" />
          <input type="hidden" name="from" value="main" />
          <div class="o-field">
            <label for="reserved-code">Codice personale</label>
            <input
              type="password"
              id="reserved-code"
              name="pin"
              required
              autocomplete="current-password"
              autocapitalize="characters"
              spellcheck="false"
              maxlength="12"
              placeholder="Codice di 8 caratteri"
              aria-describedby="reserved-code-error"
            />
            <p id="reserved-code-error" class="o-form-error" role="alert" hidden>Codice non valido. Riprova.</p>
          </div>
          <button type="submit" class="o-btn-primary"><span aria-hidden="true">▸</span> Apri materiale</button>
        </form>
        <p class="o-fineprint">I materiali sono in sola lettura: puoi consultarli e scaricarli, ma non modificarli.</p>
      </section>
      <section class="o-panel-card">
        <h2>Come funziona</h2>
        <ol class="o-numbered-steps">
          <li>Ricevi il codice dal docente.</li>
          <li>Inseriscilo qui sopra e apri la tua cartella.</li>
          <li>Naviga le sottocartelle e apri i file che ti servono.</li>
        </ol>
      </section>
    </div>
  </main>`;
}

function bindReservedForm(): () => void {
  const form = document.getElementById('reserved-code-form');
  const input = document.getElementById('reserved-code');
  const error = document.getElementById('reserved-code-error');
  if (
    !(form instanceof HTMLFormElement) ||
    !(input instanceof HTMLInputElement) ||
    !(error instanceof HTMLElement)
  ) {
    return () => {};
  }

  const codePattern = /^[A-Z0-9]{8}$/;

  const showError = (show: boolean) => {
    error.hidden = !show;
    if (show) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };

  if (new URLSearchParams(window.location.search).get('error') === '1') {
    showError(true);
  }

  const onSubmit = (event: SubmitEvent) => {
    const code = input.value
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    input.value = code;

    if (!codePattern.test(code)) {
      event.preventDefault();
      showError(true);
      input.focus();
      return;
    }
    showError(false);
  };

  const onInput = () => {
    if (!error.hidden) showError(false);
  };

  form.addEventListener('submit', onSubmit);
  input.addEventListener('input', onInput);

  return () => {
    form.removeEventListener('submit', onSubmit);
    input.removeEventListener('input', onInput);
  };
}

function renderNotFound(): string {
  return `<main id="contenuto" class="o-module o-dash-page">
    <header class="o-module-head" style="--hue:20">
      <a class="o-back" data-link href="/">← Torna alla dashboard</a>
      <p class="o-kicker">Errore 404</p>
      <h1>Pagina non trovata</h1>
      <p class="o-module-summary">Questa sezione non esiste nella dashboard.</p>
    </header>
    <div class="o-empty o-empty--map">
      <span class="o-empty-tag">[ 404 ]</span>
      <div class="o-empty-body"><p>Controlla l'indirizzo oppure torna alla dashboard per scegliere una sezione.</p></div>
      <a href="/" class="o-btn-primary" data-link>← Torna alla dashboard</a>
    </div>
  </main>`;
}

/* --------------------------------------------------------------------------
   Settings panel & app shell
   -------------------------------------------------------------------------- */

let formCleanup: (() => void) | null = null;
let pageCleanup: (() => void) | null = null;
const app = document.getElementById('app')!;
let settingsOpen = false;

function openSettingsPanel(): void {
  const backdrop = document.querySelector<HTMLElement>('.o-settings-backdrop');
  const panel = document.querySelector<HTMLElement>('.o-settings-panel');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (!backdrop || !panel) return;
  settingsOpen = true;
  backdrop.hidden = false;
  panel.hidden = false;
  trigger?.setAttribute('aria-expanded', 'true');
  panel.querySelector<HTMLElement>('.o-icon-btn')?.focus();
}

function closeSettingsPanel(): void {
  const backdrop = document.querySelector<HTMLElement>('.o-settings-backdrop');
  const panel = document.querySelector<HTMLElement>('.o-settings-panel');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (!backdrop || !panel) return;
  settingsOpen = false;
  backdrop.hidden = true;
  panel.hidden = true;
  trigger?.setAttribute('aria-expanded', 'false');
  trigger?.focus();
}

function resolveRoute(path: string): AppRoute {
  if (path === '/') return { type: 'home' };
  const section = SECTION_DEFS.find((entry) => `/${entry.slug}` === path);
  if (section) return { type: 'section', section };
  if (path === '/area-riservata') return { type: 'reserved' };

  let rest = path.slice(1);
  let map = false;
  if (rest.endsWith('/mappa')) {
    map = true;
    rest = rest.slice(0, -'/mappa'.length);
  }
  const module = findModule(rest);
  if (module) return { type: 'module', module, map };

  return { type: 'notFound' };
}

function render(): void {
  formCleanup?.();
  formCleanup = null;
  pageCleanup?.();
  pageCleanup = null;
  settingsOpen = false;

  const path = normalize(window.location.pathname);
  const route = resolveRoute(path);

  let title = `${SITE_NAME} — Tutto il materiale`;
  let page = '';
  if (route.type === 'home') {
    title = `Tutto il materiale — ${SITE_NAME}`;
    page = renderHome();
  } else if (route.type === 'section') {
    title = `${route.section.title} — ${SITE_NAME}`;
    page = renderSection(route.section);
  } else if (route.type === 'reserved') {
    title = `Area riservata — ${SITE_NAME}`;
    page = renderReserved();
  } else if (route.type === 'module') {
    title = route.map
      ? `Mappa · ${route.module.title} — ${SITE_NAME}`
      : `${route.module.title} — ${SITE_NAME}`;
    page = route.map ? renderMapPage(route.module) : renderModule(route.module);
  } else {
    title = `Pagina non trovata — ${SITE_NAME}`;
    page = renderNotFound();
  }

  document.title = title;

  app.innerHTML = `
    <a class="skip-link" href="#contenuto">Vai al contenuto</a>
    ${route.type === 'module' ? '<div class="o-progress" aria-hidden="true"><span data-page-progress></span></div>' : ''}
    ${headerMarkup(path, route)}
    ${contestSlotMarkup()}
    ${page}
    ${footerMarkup()}
    ${settingsPanelMarkup()}
  `;

  syncFavicon(route);
  syncSettingsUI();
  if (route.type === 'reserved') formCleanup = bindReservedForm();
  if (route.type === 'module' && route.module.hasSections) {
    pageCleanup = route.map && moduleHasMap(route.module.id) ? bindMapPage() : bindModulePage();
  }
}

function navigate(to: string): void {
  const url = new URL(to, window.location.origin);
  window.history.pushState({}, '', url.pathname + url.search + url.hash);
  render();
  if (url.hash) {
    requestAnimationFrame(() => {
      document.querySelector(url.hash)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function startApp(): void {
  subscribeSettings(() => syncSettingsUI());
  render();
  loadContest();

  window.addEventListener('popstate', () => {
    render();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (settingsOpen) closeSettingsPanel();
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const layoutButton = target.closest<HTMLButtonElement>('[data-layout-toggle]');
    if (layoutButton) {
      const next: LayoutName = getLayout() === 'wide' ? 'column' : 'wide';
      updateLayout(next);
      syncSettingsUI();
      return;
    }

    if (target.closest('[data-settings-open]')) {
      openSettingsPanel();
      syncSettingsUI();
      return;
    }

    if (target.closest('[data-settings-close]')) {
      closeSettingsPanel();
      return;
    }

    const settingButton = target.closest<HTMLButtonElement>('[data-setting]');
    if (settingButton) {
      const key = settingButton.dataset.setting as keyof Settings | 'layout';
      const rawValue = settingButton.dataset.value ?? '';
      if (key === 'layout') {
        updateLayout(rawValue as LayoutName);
      } else {
        const value = key === 'size' ? Number(rawValue) : rawValue;
        updateSettings({ [key]: value } as unknown as Partial<Settings>);
      }
      syncSettingsUI();
      return;
    }

    if (target.closest('[data-settings-reset]')) {
      resetSettings();
      syncSettingsUI();
      return;
    }

    const copyButton = target.closest<HTMLButtonElement>('[data-copy-code]');
    if (copyButton) {
      const card = copyButton.closest('.o-code');
      const code = card?.querySelector('code')?.textContent ?? '';
      navigator.clipboard?.writeText(code).then(() => {
        const label = copyButton.querySelector<HTMLElement>('.o-copy-label');
        copyButton.classList.add('is-copied');
        if (label) label.textContent = 'Copiato!';
        window.setTimeout(() => {
          copyButton.classList.remove('is-copied');
          if (label) label.textContent = 'Copia';
        }, 1600);
      });
      return;
    }

    const themeButton = target.closest<HTMLButtonElement>('[data-theme-toggle]');
    if (themeButton) {
      const order: ThemeName[] = ['light', 'sepia', 'dark'];
      const current = getSettings().theme;
      const next = order[(order.indexOf(current) + 1) % order.length];
      updateSettings({ theme: next });
      syncSettingsUI();
      return;
    }

    const link = target.closest<HTMLAnchorElement>('a[data-link]');
    if (!link) return;
    if (
      event instanceof MouseEvent &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
    ) {
      return;
    }
    event.preventDefault();
    navigate(link.getAttribute('href') || '/');
  });
}
