import hljs from 'highlight.js/lib/core';
import cpp from 'highlight.js/lib/languages/cpp';
import python from 'highlight.js/lib/languages/python';
import { findMapById } from '../data/maps';
import type {
  MapCode,
  MapNode,
  MapNodeKind,
  SectionMap,
} from '../data/python-idiomatico-map';

hljs.registerLanguage('python', python);
hljs.registerLanguage('cpp', cpp);

const LANG_LABELS: Record<string, string> = {
  python: 'PYTHON',
  cpp: 'C++',
  text: 'TESTO',
};

const BRANCH_COLORS = [
  'var(--cyan)',
  'var(--amber)',
  'var(--violet)',
  'var(--green)',
  'var(--rose)',
];

const KIND_LABELS: Record<MapNodeKind, string> = {
  section: 'Sezione',
  topic: 'Sottosezione',
  concept: 'Concetto',
};

const FONT_STORAGE_KEY = 'didattica-dispense-map-font-scale';
const FONT_MIN = 0.82;
const FONT_MAX = 1.32;
const FONT_STEP = 0.08;

function loadFontScale(): number {
  try {
    const raw = Number(localStorage.getItem(FONT_STORAGE_KEY));
    if (Number.isFinite(raw) && raw >= FONT_MIN && raw <= FONT_MAX) return raw;
  } catch {
    // ignore
  }
  return 1;
}

let fontScale = loadFontScale();

function saveFontScale(): void {
  try {
    localStorage.setItem(FONT_STORAGE_KEY, String(fontScale));
  } catch {
    // ignore
  }
}

function updateFontScaleUI(): void {
  document.querySelectorAll<HTMLElement>('[data-map-canvas]').forEach((canvas) => {
    canvas.style.setProperty('--map-font-scale', String(fontScale));
  });
  document.querySelectorAll<HTMLElement>('[data-map-font-value]').forEach((label) => {
    label.textContent = `${Math.round(fontScale * 100)}%`;
  });
  document.querySelectorAll<HTMLElement>('[data-map-font-dec]').forEach((button) => {
    button.toggleAttribute('disabled', fontScale <= FONT_MIN + 0.001);
  });
  document.querySelectorAll<HTMLElement>('[data-map-font-inc]').forEach((button) => {
    button.toggleAttribute('disabled', fontScale >= FONT_MAX - 0.001);
  });
}

function setFontScale(value: number): void {
  fontScale = Math.min(FONT_MAX, Math.max(FONT_MIN, Math.round(value * 100) / 100));
  saveFontScale();
  updateFontScaleUI();
}

function escapeHtml(value: string): string {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderInline(value: string): string {
  return String(value)
    .split(/(`[^`]+`)/g)
    .map((part) => {
      if (part.length > 1 && part.startsWith('`') && part.endsWith('`')) {
        return `<code>${escapeHtml(part.slice(1, -1))}</code>`;
      }
      return escapeHtml(part);
    })
    .join('');
}

function highlightCode(code: string, lang: string): string {
  if (lang === 'python' || lang === 'cpp') {
    try {
      return hljs.highlight(code, { language: lang }).value;
    } catch {
      return escapeHtml(code);
    }
  }
  return escapeHtml(code);
}

function renderCodeBlock(block: MapCode): string {
  const lang = block.lang ?? 'python';
  const label = LANG_LABELS[lang] ?? lang.toUpperCase();
  const highlighted = highlightCode(block.code, lang);
  return `<figure class="o-code o-map-code">
    <figcaption class="o-code-head">
      <span class="o-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="o-code-lang">${escapeHtml(label)}</span>
      ${block.caption ? `<span class="o-map-code-caption">${renderInline(block.caption)}</span>` : ''}
    </figcaption>
    <pre tabindex="0"><code class="hljs language-${escapeHtml(lang)}">${highlighted}</code></pre>
  </figure>`;
}

function colorForBranch(index: number): string {
  if (index < 0) return 'var(--cyan)';
  return BRANCH_COLORS[index % BRANCH_COLORS.length];
}

function nodeButton(node: MapNode, branchIndex: number): string {
  const color = colorForBranch(branchIndex);
  const searchText = escapeHtml(
    [node.title, node.summary, ...(node.points ?? []), ...(node.codes?.map((entry) => entry.code) ?? [])]
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim(),
  );
  return `<button type="button" class="o-map-node o-map-node--${node.kind}" id="node-${escapeHtml(node.id)}" data-map-node="${escapeHtml(node.id)}" data-node-kind="${node.kind}" data-branch="${branchIndex}" data-search-text="${searchText}" aria-expanded="false" style="--branch-color:${color}">
    <span class="o-map-node-label">${renderInline(node.label)}</span>
  </button>`;
}

export function renderMapCard(
  sectionId: string,
  sectionNumber: string,
  map: SectionMap,
  hue: number,
  index = 0,
  total = 1,
): string {
  const root = map.root;
  const branches = root.children ?? [];
  const nodesHtml = [
    nodeButton(root, -1),
    ...branches.flatMap((branch, branchIndex) => [
      nodeButton(branch, branchIndex),
      ...(branch.children ?? []).map((leaf) => nodeButton(leaf, branchIndex)),
    ]),
  ].join('');
  const kicker =
    total > 1
      ? `Mappa concettuale · sezione ${escapeHtml(sectionNumber)} · ${index + 1}/${total}`
      : `Mappa concettuale · sezione ${escapeHtml(sectionNumber)}`;

  return `<div class="o-map-card" data-map-card data-map-section="${escapeHtml(sectionId)}" data-map-id="${escapeHtml(map.id)}" style="--hue:${hue}">
    <div class="o-map-card-head">
      <div>
        <p class="o-map-kicker">${kicker}</p>
        <h3>${escapeHtml(map.title)}</h3>
      </div>
      <div class="o-map-head-side">
        <p class="o-map-hint">Clicca un nodo per aprire il riassunto</p>
        <div class="o-map-font-tools" role="group" aria-label="Dimensione testo mappa">
          <button type="button" class="o-map-font-btn" data-map-font-dec aria-label="Riduci testo mappa" title="Riduci testo mappa">A−</button>
          <button type="button" class="o-map-font-value" data-map-font-reset aria-label="Ripristina dimensione testo mappa" title="Ripristina 100%"><span data-map-font-value>100%</span></button>
          <button type="button" class="o-map-font-btn" data-map-font-inc aria-label="Aumenta testo mappa" title="Aumenta testo mappa">A+</button>
        </div>
      </div>
    </div>
    <div class="o-map-scroll">
      <div class="o-map-canvas" data-map-canvas>
        <svg class="o-map-edges" data-map-edges aria-hidden="true"></svg>
        ${nodesHtml}
      </div>
    </div>
    <div class="o-map-detail" data-map-detail aria-live="polite" hidden></div>
  </div>`;
}

interface MapController {
  select(nodeId: string, toggle?: boolean): void;
  destroy(): void;
}

const controllers = new WeakMap<HTMLElement, MapController>();

interface Point {
  x: number;
  y: number;
  angle: number;
}

function createController(card: HTMLElement, root: MapNode): MapController {
  const canvas = card.querySelector<HTMLElement>('[data-map-canvas]');
  const edges = card.querySelector<SVGElement>('[data-map-edges]');
  const detail = card.querySelector<HTMLElement>('[data-map-detail]');
  const scrollEl = card.querySelector<HTMLElement>('.o-map-scroll');
  if (!canvas || !edges || !detail) {
    return { select: () => {}, destroy: () => {} };
  }
  const canvasEl = canvas;
  const edgesEl = edges;
  const detailEl = detail;

  const nodesById = new Map<string, MapNode>();
  const nodeEls = new Map<string, HTMLButtonElement>();
  const branches = root.children ?? [];
  const branchIndexById = new Map<string, number>();

  const indexNode = (node: MapNode, branchIndex: number) => {
    nodesById.set(node.id, node);
    branchIndexById.set(node.id, branchIndex);
  };
  indexNode(root, -1);
  branches.forEach((branch, index) => {
    indexNode(branch, index);
    (branch.children ?? []).forEach((leaf) => indexNode(leaf, index));
  });

  card.querySelectorAll<HTMLButtonElement>('[data-map-node]').forEach((element) => {
    const id = element.dataset.mapNode;
    if (id) nodeEls.set(id, element);
  });

  let selectedId: string | null = null;
  let centered = false;
  let positions = new Map<string, Point>();

  function layout(): void {
    const W = Math.max(canvasEl.clientWidth, 280);
    const H = Math.max(canvasEl.clientHeight, 280);
    const cx = W / 2;
    const cy = H / 2;

    const autoFont = Math.max(12.8, Math.min(16.5, Math.min(W / 55, H / 48)));
    canvasEl.style.setProperty('--map-auto-font', `${autoFont.toFixed(2)}px`);
    canvasEl.style.setProperty('--map-font-scale', String(fontScale));

    const weights = branches.map((branch) => 1 + (branch.children?.length ?? 0) * 0.3);
    const totalWeight = weights.reduce((total, weight) => total + weight, 0) || 1;
    const r1 = Math.min(W * 0.22, H * 0.26);
    const rx2 = W * 0.405;
    const ry2 = H * 0.45;

    positions = new Map();
    positions.set(root.id, { x: cx, y: cy, angle: 0 });

    const branchPositions: { node: MapNode; point: Point; index: number }[] = [];
    let cursor = -Math.PI / 2;

    branches.forEach((branch, index) => {
      const sector = (Math.PI * 2 * weights[index]) / totalWeight;
      const angle = cursor + sector / 2;
      cursor += sector;
      const x = cx + Math.cos(angle) * r1;
      const y = cy + Math.sin(angle) * r1;
      const point: Point = { x, y, angle };
      positions.set(branch.id, point);
      branchPositions.push({ node: branch, point, index });

      const leaves = branch.children ?? [];
      const spread = Math.min(Math.PI * 0.42, sector * 0.70);
      leaves.forEach((leaf, leafIndex) => {
        const leafAngle =
          leaves.length === 1
            ? angle + Math.min(sector * 0.12, 0.22)
            : angle - spread / 2 + (leafIndex * spread) / (leaves.length - 1);
        const lx = cx + Math.cos(leafAngle) * rx2;
        const ly = cy + Math.sin(leafAngle) * ry2;
        positions.set(leaf.id, { x: lx, y: ly, angle: leafAngle });
      });
    });

    // Place the nodes once so the browser can measure their actual size
    // (labels wrap freely and are never truncated).
    nodeEls.forEach((element, id) => {
      const point = positions.get(id);
      if (!point) return;
      element.style.left = `${point.x}px`;
      element.style.top = `${point.y}px`;
    });

    const sizes = new Map<string, { w: number; h: number }>();
    nodeEls.forEach((element, id) => {
      sizes.set(id, {
        w: element.offsetWidth || 110,
        h: element.offsetHeight || 44,
      });
    });

    const rootId = root.id;
    const ids = [...positions.keys()].filter((id) => sizes.has(id));
    const margin = 10;
    const edgePad = 6;

    // Relax any label collisions while keeping the radial flower shape and
    // clamping every node inside the canvas.
    for (let iteration = 0; iteration < 140; iteration += 1) {
      let moved = false;
      for (let i = 0; i < ids.length; i += 1) {
        for (let j = i + 1; j < ids.length; j += 1) {
          const idA = ids[i];
          const idB = ids[j];
          const a = positions.get(idA);
          const b = positions.get(idB);
          const sa = sizes.get(idA);
          const sb = sizes.get(idB);
          if (!a || !b || !sa || !sb) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const overlapX = sa.w / 2 + sb.w / 2 + margin - Math.abs(dx);
          const overlapY = sa.h / 2 + sb.h / 2 + margin - Math.abs(dy);
          if (overlapX <= 0.5 || overlapY <= 0.5) continue;
          moved = true;
          const aFixed = idA === rootId;
          const bFixed = idB === rootId;
          const factor = aFixed || bFixed ? 1 : 0.5;
          const withinBounds = (id: string, x: number, y: number): boolean => {
            const nodeSize = sizes.get(id);
            if (!nodeSize) return true;
            const halfW = nodeSize.w / 2 + edgePad;
            const halfH = nodeSize.h / 2 + edgePad;
            return (
              x >= halfW - 0.01 &&
              x <= W - halfW + 0.01 &&
              y >= halfH - 0.01 &&
              y <= H - halfH + 0.01
            );
          };
          const pushAlong = (axis: 'x' | 'y'): boolean => {
            const overlap = axis === 'x' ? overlapX : overlapY;
            const delta = axis === 'x' ? dx : dy;
            const dir = delta === 0 ? ((i + j) % 2 === 0 ? 1 : -1) : Math.sign(delta);
            const ax = aFixed ? a.x : a.x - (axis === 'x' ? dir * overlap * factor : 0);
            const ay = aFixed ? a.y : a.y - (axis === 'y' ? dir * overlap * factor : 0);
            const bx = bFixed ? b.x : b.x + (axis === 'x' ? dir * overlap * factor : 0);
            const by = bFixed ? b.y : b.y + (axis === 'y' ? dir * overlap * factor : 0);
            if ((!aFixed && !withinBounds(idA, ax, ay)) || (!bFixed && !withinBounds(idB, bx, by))) {
              return false;
            }
            if (!aFixed) {
              a.x = ax;
              a.y = ay;
            }
            if (!bFixed) {
              b.x = bx;
              b.y = by;
            }
            return true;
          };
          const primary: 'x' | 'y' = overlapX < overlapY ? 'x' : 'y';
          const secondary: 'x' | 'y' = primary === 'x' ? 'y' : 'x';
          if (!pushAlong(primary)) pushAlong(secondary);
        }
      }

      for (const id of ids) {
        if (id === rootId) continue;
        const point = positions.get(id);
        const size = sizes.get(id);
        if (!point || !size) continue;
        const halfW = size.w / 2 + edgePad;
        const halfH = size.h / 2 + edgePad;
        if (halfW * 2 >= W) point.x = W / 2;
        else point.x = Math.min(W - halfW, Math.max(halfW, point.x));
        if (halfH * 2 >= H) point.y = H / 2;
        else point.y = Math.min(H - halfH, Math.max(halfH, point.y));
      }

      if (!moved) break;
    }

    nodeEls.forEach((element, id) => {
      const point = positions.get(id);
      if (!point) return;
      element.style.left = `${point.x}px`;
      element.style.top = `${point.y}px`;
    });

    const parts: string[] = [];
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${r1}" class="o-map-ring"/>`);
    parts.push(
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx2}" ry="${ry2}" class="o-map-ring o-map-ring--outer"/>`,
    );

    const branchEdges: string[] = [];
    const leafEdges: string[] = [];

    for (const branch of branchPositions) {
      const color = colorForBranch(branch.index);
      const branchPoint = positions.get(branch.node.id) ?? branch.point;
      const { x: bx, y: by } = branchPoint;
      const angle = Math.atan2(by - cy, bx - cx);
      const ctrlX = cx + Math.cos(angle) * r1 * 0.55;
      const ctrlY = cy + Math.sin(angle) * r1 * 0.55;
      branchEdges.push(
        `<path class="o-map-edge o-map-edge--branch" d="M ${cx.toFixed(1)} ${cy.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}" style="--edge-color:${color}"/>`,
      );

      for (const leaf of branch.node.children ?? []) {
        const leafPoint = positions.get(leaf.id);
        if (!leafPoint) continue;
        const { x: lx, y: ly } = leafPoint;
        const leafAngle = Math.atan2(ly - cy, lx - cx);
        const c1x = bx + Math.cos(angle) * (rx2 - r1) * 0.36;
        const c1y = by + Math.sin(angle) * (ry2 - r1) * 0.36;
        const c2x = lx - Math.cos(leafAngle) * (rx2 - r1) * 0.32;
        const c2y = ly - Math.sin(leafAngle) * (ry2 - r1) * 0.32;
        leafEdges.push(
          `<path class="o-map-edge o-map-edge--leaf" d="M ${bx.toFixed(1)} ${by.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)}" style="--edge-color:${color}"/>`,
        );
      }
    }

    edgesEl.setAttribute('viewBox', `0 0 ${W} ${H}`);
    edgesEl.innerHTML = [...parts, ...branchEdges, ...leafEdges].join('');

    if (scrollEl && !centered && scrollEl.scrollWidth > scrollEl.clientWidth + 4) {
      scrollEl.scrollLeft = (scrollEl.scrollWidth - scrollEl.clientWidth) / 2;
      centered = true;
    }
  }

  function renderSelection(): void {
    nodeEls.forEach((element, id) => {
      const selected = id === selectedId;
      element.classList.toggle('is-selected', selected);
      element.setAttribute('aria-expanded', String(selected));

      const branchIndex = branchIndexById.get(id) ?? -1;
      const selectedNode = selectedId ? nodesById.get(selectedId) : undefined;
      const selectedBranch = selectedNode ? branchIndexById.get(selectedNode.id) : undefined;
      element.classList.toggle(
        'is-in-branch',
        selectedId !== null &&
          id !== selectedId &&
          selectedNode?.kind === 'topic' &&
          branchIndex === selectedBranch,
      );
    });

    if (!selectedId) {
      detailEl.hidden = true;
      detailEl.innerHTML = '';
      return;
    }

    const node = nodesById.get(selectedId);
    if (!node) {
      detailEl.hidden = true;
      detailEl.innerHTML = '';
      return;
    }

    const pointsHtml = node.points?.length
      ? `<ul class="o-map-detail-points">${node.points.map((point) => `<li>${renderInline(point)}</li>`).join('')}</ul>`
      : '';
    const codes = node.codes ?? (node.code ? [{ lang: 'python', code: node.code }] : []);
    const codesHtml = codes.map(renderCodeBlock).join('');

    detailEl.innerHTML = `<div class="o-map-detail-head">
        <div>
          <p class="o-map-detail-kicker">${KIND_LABELS[node.kind]}</p>
          <h3>${renderInline(node.title)}</h3>
        </div>
        <button type="button" class="o-map-detail-close" data-map-detail-close aria-label="Chiudi il riassunto">×</button>
      </div>
      <p class="o-map-detail-summary">${renderInline(node.summary)}</p>
      ${pointsHtml}
      ${codesHtml}`;
    detailEl.hidden = false;
  }

  function select(nodeId: string, toggle = true): void {
    if (!nodesById.has(nodeId)) return;
    if (toggle && selectedId === nodeId) {
      selectedId = null;
      renderSelection();
      return;
    }
    selectedId = nodeId;
    renderSelection();
  }

  function onClick(event: Event): void {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-map-font-inc]')) {
      setFontScale(fontScale + FONT_STEP);
      return;
    }
    if (target.closest('[data-map-font-dec]')) {
      setFontScale(fontScale - FONT_STEP);
      return;
    }
    if (target.closest('[data-map-font-reset]')) {
      setFontScale(1);
      return;
    }
    const close = target.closest('[data-map-detail-close]');
    if (close) {
      selectedId = null;
      renderSelection();
      return;
    }
    const nodeButtonEl = target.closest<HTMLButtonElement>('[data-map-node]');
    if (nodeButtonEl) {
      const id = nodeButtonEl.dataset.mapNode;
      if (id) select(id, true);
    }
  }

  card.addEventListener('click', onClick);
  const resizeObserver = new ResizeObserver(() => layout());
  resizeObserver.observe(canvasEl);
  layout();
  let destroyed = false;
  // Web fonts can change node sizes after the first layout: re-run the
  // collision solver once the fonts are ready.
  void document.fonts?.ready.then(() => {
    if (!destroyed) layout();
  });

  return {
    select,
    destroy: () => {
      destroyed = true;
      card.removeEventListener('click', onClick);
      resizeObserver.disconnect();
    },
  };
}

export function mountMaps(scope: ParentNode = document): () => void {
  const cleanups: (() => void)[] = [];
  scope.querySelectorAll<HTMLElement>('[data-map-card]').forEach((card) => {
    const mapId = card.dataset.mapId;
    if (!mapId) return;
    const map = findMapById(mapId);
    if (!map) return;
    const controller = createController(card, map.root);
    controllers.set(card, controller);
    cleanups.push(() => controller.destroy());
  });
  updateFontScaleUI();
  return () => cleanups.forEach((cleanup) => cleanup());
}

export function focusMapNode(nodeId: string, scroll = true): void {
  const element = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-map-node]')).find(
    (button) => button.dataset.mapNode === nodeId,
  );
  if (!element) return;
  const card = element.closest<HTMLElement>('[data-map-card]');
  if (!card) return;
  controllers.get(card)?.select(nodeId, false);
  if (scroll) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
}
