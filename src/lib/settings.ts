export type ThemeName = 'light' | 'sepia' | 'dark';
export type FontName = 'officina' | 'atkinson' | 'dyslexic' | 'system';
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
  layout: LayoutName;
}

export const STORAGE_KEY = 'officina3-settings';

export const DEFAULTS: Settings = {
  theme: 'dark',
  font: 'officina',
  size: 2,
  spacing: 'normal',
  align: 'left',
  layout: 'wide',
};

const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
const FONTS: FontName[] = ['officina', 'atkinson', 'dyslexic', 'system'];
const SIZES: SizeName[] = [1, 2, 3, 4];
const SPACINGS: SpacingName[] = ['normal', 'wide', 'extra'];
const ALIGNS: AlignName[] = ['left', 'justify'];
const LAYOUTS: LayoutName[] = ['wide', 'column'];

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      theme: THEMES.includes(parsed.theme as ThemeName)
        ? (parsed.theme as ThemeName)
        : DEFAULTS.theme,
      font: FONTS.includes(parsed.font as FontName) ? (parsed.font as FontName) : DEFAULTS.font,
      size: SIZES.includes(parsed.size as SizeName) ? (parsed.size as SizeName) : DEFAULTS.size,
      spacing: SPACINGS.includes(parsed.spacing as SpacingName)
        ? (parsed.spacing as SpacingName)
        : DEFAULTS.spacing,
      align: ALIGNS.includes(parsed.align as AlignName)
        ? (parsed.align as AlignName)
        : DEFAULTS.align,
      layout: LAYOUTS.includes(parsed.layout as LayoutName)
        ? (parsed.layout as LayoutName)
        : DEFAULTS.layout,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

let current: Settings = loadSettings();
const listeners = new Set<(value: Settings) => void>();

export function applySettings(value: Settings): void {
  const html = document.documentElement;
  html.dataset.theme = value.theme;
  html.dataset.font = value.font;
  html.dataset.size = String(value.size);
  html.dataset.spacing = value.spacing;
  html.dataset.align = value.align;
  html.dataset.layout = value.layout;
  html.classList.toggle('dark', value.theme === 'dark');
  html.style.colorScheme = value.theme === 'dark' ? 'dark' : 'light';
}

function persist(value: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in some private contexts.
  }
}

export function initSettings(): void {
  current = loadSettings();
  applySettings(current);
}

export function getSettings(): Settings {
  return current;
}

export function updateSettings(partial: Partial<Settings>): Settings {
  current = { ...current, ...partial };
  applySettings(current);
  persist(current);
  listeners.forEach((listener) => listener(current));
  return current;
}

export function resetSettings(): Settings {
  current = { ...DEFAULTS };
  applySettings(current);
  persist(current);
  listeners.forEach((listener) => listener(current));
  return current;
}

export function subscribeSettings(listener: (value: Settings) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
