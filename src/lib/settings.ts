export type ThemeName = 'light' | 'sepia' | 'dark';
export type FontName = 'archivo' | 'atkinson' | 'dyslexic' | 'system';
export type SizeName = 1 | 2 | 3 | 4;
export type SpacingName = 'normal' | 'wide' | 'extra';
export type AlignName = 'left' | 'justify';
export type LayoutName = 'wide' | 'column';

export interface Settings {
  theme: ThemeName;
  font: FontName;
  size: SizeName;
  spacing: SpacingName;
  align: AlignName;
}

export const STORAGE_KEY = 'didattica-settings';
const SHARED_COOKIE_NAME = 'didattica-settings';
const SHARED_COOKIE_DOMAIN = '.didattica.mattia-marini.com';
const SHARED_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const LAYOUT_STORAGE_KEY = 'didattica-dispense-layout';

export const DEFAULTS: Settings = {
  theme: 'dark',
  font: 'archivo',
  size: 2,
  spacing: 'normal',
  align: 'left',
};

export const DEFAULT_LAYOUT: LayoutName = 'column';

const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
const FONTS: FontName[] = ['archivo', 'atkinson', 'dyslexic', 'system'];
const SIZES: SizeName[] = [1, 2, 3, 4];
const SPACINGS: SpacingName[] = ['normal', 'wide', 'extra'];
const ALIGNS: AlignName[] = ['left', 'justify'];
const LAYOUTS: LayoutName[] = ['wide', 'column'];

function normalizeSettings(value: unknown): Settings {
  const parsed = (value && typeof value === 'object' ? value : {}) as Partial<Settings>;
  return {
    theme: THEMES.includes(parsed.theme as ThemeName) ? (parsed.theme as ThemeName) : DEFAULTS.theme,
    font: FONTS.includes(parsed.font as FontName) ? (parsed.font as FontName) : DEFAULTS.font,
    size: SIZES.includes(parsed.size as SizeName) ? (parsed.size as SizeName) : DEFAULTS.size,
    spacing: SPACINGS.includes(parsed.spacing as SpacingName)
      ? (parsed.spacing as SpacingName)
      : DEFAULTS.spacing,
    align: ALIGNS.includes(parsed.align as AlignName) ? (parsed.align as AlignName) : DEFAULTS.align,
  };
}

function isSharedHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'didattica.mattia-marini.com' || host.endsWith('.didattica.mattia-marini.com');
}

function readSharedSettings(): Settings | null {
  if (!isSharedHost()) return null;
  try {
    const prefix = `${SHARED_COOKIE_NAME}=`;
    for (const part of document.cookie.split(';')) {
      const entry = part.trim();
      if (!entry.startsWith(prefix)) continue;
      return normalizeSettings(JSON.parse(decodeURIComponent(entry.slice(prefix.length))));
    }
  } catch {
    // Ignore malformed cookies and fall back to localStorage.
  }
  return null;
}

function readLocalSettings(): Settings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeLocalSettings(value: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in some private contexts.
  }
}

function writeSharedSettings(value: Settings): void {
  if (!isSharedHost()) return;
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    const encoded = encodeURIComponent(JSON.stringify(value));
    document.cookie = `${SHARED_COOKIE_NAME}=${encoded}; Domain=${SHARED_COOKIE_DOMAIN}; Path=/; Max-Age=${SHARED_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  } catch {
    // Cookies can be unavailable in restricted browsing contexts.
  }
}

function sameSettings(a: Settings, b: Settings): boolean {
  return (
    a.theme === b.theme &&
    a.font === b.font &&
    a.size === b.size &&
    a.spacing === b.spacing &&
    a.align === b.align
  );
}

function loadSettings(): Settings {
  const shared = readSharedSettings();
  if (shared) return shared;
  const local = readLocalSettings();
  if (local) {
    // Migrate settings saved before cross-site sync existed.
    writeSharedSettings(local);
    return local;
  }
  return { ...DEFAULTS };
}

function loadLayout(): LayoutName {
  try {
    const raw = localStorage.getItem(LAYOUT_STORAGE_KEY);
    if (raw && LAYOUTS.includes(raw as LayoutName)) return raw as LayoutName;
  } catch {
    // ignore
  }
  return DEFAULT_LAYOUT;
}

function applySettings(value: Settings): void {
  const html = document.documentElement;
  html.dataset.theme = value.theme;
  html.dataset.font = value.font;
  html.dataset.size = String(value.size);
  html.dataset.spacing = value.spacing;
  html.dataset.align = value.align;
  html.classList.toggle('dark', value.theme === 'dark');
  html.style.colorScheme = value.theme === 'dark' ? 'dark' : 'light';
}

function applyLayout(value: LayoutName): void {
  document.documentElement.dataset.layout = value;
}

let current: Settings = loadSettings();
let currentLayout: LayoutName = loadLayout();
const listeners = new Set<(value: Settings) => void>();

function persist(value: Settings): void {
  writeLocalSettings(value);
  writeSharedSettings(value);
}

function syncFromSharedSettings(): void {
  const shared = readSharedSettings();
  if (!shared || sameSettings(shared, current)) return;
  current = shared;
  applySettings(current);
  writeLocalSettings(current);
  listeners.forEach((listener) => listener(current));
}

function syncFromLocalSettings(): void {
  const local = readLocalSettings();
  if (!local || sameSettings(local, current)) return;
  current = local;
  applySettings(current);
  listeners.forEach((listener) => listener(current));
}

function registerSharedSync(): void {
  window.addEventListener('focus', syncFromSharedSettings);
  window.addEventListener('pageshow', syncFromSharedSettings);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncFromSharedSettings();
  });
  window.addEventListener('storage', (event) => {
    if (event.key === LAYOUT_STORAGE_KEY && event.newValue) {
      const next = loadLayout();
      if (next !== currentLayout) {
        currentLayout = next;
        applyLayout(currentLayout);
      }
      return;
    }
    if (event.key !== STORAGE_KEY) return;
    if (readSharedSettings()) syncFromSharedSettings();
    else syncFromLocalSettings();
  });
}

let initialized = false;

export function initSettings(): void {
  current = loadSettings();
  currentLayout = loadLayout();
  applySettings(current);
  applyLayout(currentLayout);
  if (initialized) return;
  initialized = true;
  registerSharedSync();
}

export function getSettings(): Settings {
  return current;
}

export function getLayout(): LayoutName {
  return currentLayout;
}

export function updateSettings(partial: Partial<Settings>): Settings {
  current = { ...current, ...partial };
  applySettings(current);
  persist(current);
  listeners.forEach((listener) => listener(current));
  return current;
}

export function updateLayout(layout: LayoutName): LayoutName {
  currentLayout = LAYOUTS.includes(layout) ? layout : DEFAULT_LAYOUT;
  applyLayout(currentLayout);
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, currentLayout);
  } catch {
    // ignore
  }
  return currentLayout;
}

export function resetSettings(): Settings {
  current = { ...DEFAULTS };
  applySettings(current);
  persist(current);
  currentLayout = DEFAULT_LAYOUT;
  applyLayout(currentLayout);
  try {
    localStorage.setItem(LAYOUT_STORAGE_KEY, currentLayout);
  } catch {
    // ignore
  }
  listeners.forEach((listener) => listener(current));
  return current;
}

export function subscribeSettings(listener: (value: Settings) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
