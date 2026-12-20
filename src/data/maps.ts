import type { SectionMap } from './python-idiomatico-map';
import {
  PYTHON_IDIOMATICO_ID,
  PYTHON_IDIOMATICO_MAPS,
  PYTHON_IDIOMATICO_SECONDE_ID,
  PYTHON_IDIOMATICO_SECONDE_MAPS,
  countMapNodes,
} from './python-idiomatico-map';
import { GENERATED_MODULE_MAPS } from './module-maps';

export type { MapCode, MapNode, MapNodeKind, SectionMap } from './python-idiomatico-map';

/**
 * Every module has conceptual maps for all its sections. Prime and Seconde →
 * Python idiomatico keep curated maps; the other modules are generated from
 * the compiled content by scripts/build-maps.mjs.
 */
export const MAPS_BY_MODULE: Record<string, Record<string, SectionMap[]>> = {
  [PYTHON_IDIOMATICO_ID]: PYTHON_IDIOMATICO_MAPS,
  [PYTHON_IDIOMATICO_SECONDE_ID]: PYTHON_IDIOMATICO_SECONDE_MAPS,
  ...GENERATED_MODULE_MAPS,
};

const MAPS_BY_ID = new Map<string, SectionMap>();
for (const moduleMaps of Object.values(MAPS_BY_MODULE)) {
  for (const sectionMaps of Object.values(moduleMaps)) {
    for (const map of sectionMaps) {
      MAPS_BY_ID.set(map.id, map);
    }
  }
}

export function moduleHasMap(moduleId: string): boolean {
  return Object.keys(MAPS_BY_MODULE[moduleId] ?? {}).length > 0;
}

export function moduleMapsForSection(moduleId: string, sectionId: string): SectionMap[] {
  return MAPS_BY_MODULE[moduleId]?.[sectionId] ?? [];
}

export function moduleMapNodeCount(moduleId: string): number {
  const sectionMaps = Object.values(MAPS_BY_MODULE[moduleId] ?? {});
  return sectionMaps.reduce(
    (total, maps) => total + maps.reduce((sum, map) => sum + countMapNodes(map.root), 0),
    0,
  );
}

export function findMapById(mapId: string): SectionMap | undefined {
  return MAPS_BY_ID.get(mapId);
}
