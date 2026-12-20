import raw from '../data/content.json';

export interface Block {
  type: 'prose' | 'table' | 'callout' | 'code' | 'image' | 'heading' | 'collapse';
  html?: string;
  code?: string;
  lang?: string;
  depth?: number;
  id?: string;
  title?: string;
  titleHtml?: string;
  label?: string | null;
  labelHtml?: string | null;
  tone?: string;
  variant?: 'plain' | 'boxed';
  open?: boolean;
  blocks?: Block[];
  src?: string;
  alt?: string;
}

export interface Subsection {
  id: string;
  number: string;
  title: string;
  titleHtml: string;
  blocks: Block[];
}

export interface Section {
  id: string;
  number: string;
  index: number;
  title: string;
  titleHtml: string;
  lead: Block[];
  groups: Subsection[];
}

export interface ModuleEntry {
  id: string;
  slug: string;
  track: string;
  title: string;
  order: number;
  summary: string;
  hasSections: boolean;
  sections: Section[];
  preamble: Block[];
  stats: {
    sections: number;
    subsections: number;
    details: number;
    words: number;
    readTime: number;
  };
}

export interface Track {
  slug: string;
  label: string;
}

export interface ContentData {
  site: { name: string; description: string };
  tracks: Track[];
  modules: ModuleEntry[];
}

export const content = raw as unknown as ContentData;

export const TRACK_LABELS: Record<string, string> = Object.fromEntries(
  content.tracks.map((track) => [track.slug, track.label]),
);

export const TRACK_HUES: Record<string, number> = {
  prime: 200,
  seconde: 150,
  olimpiadi: 45,
  extra: 315,
};

export const SECTION_HUES = [200, 270, 150, 45, 315, 85];

export function hueForSection(section: Section): number {
  return SECTION_HUES[(section.index - 1) % SECTION_HUES.length];
}

export function findModule(id: string): ModuleEntry | undefined {
  return content.modules.find((module) => module.id === id);
}

/** Cheatsheet decks live as regular content modules under /<track>/cheatsheet-N/. */
export function isCheatsheetModule(moduleId: string): boolean {
  return /\/cheatsheet-\d+$/.test(moduleId);
}

/** Public download path of the self-contained offline cheatsheet HTML. */
export function offlineCheatsheetPath(module: Pick<ModuleEntry, 'track' | 'slug'>): string {
  return `/offline/${module.track}-${module.slug}.html`;
}

export function modulesByTrack(): Array<{ track: Track; modules: ModuleEntry[] }> {
  return content.tracks
    .map((track) => ({
      track,
      modules: content.modules.filter((module) => module.track === track.slug),
    }))
    .filter((group) => group.modules.length > 0);
}
