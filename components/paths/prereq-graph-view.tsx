"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GraphEdge } from "@/lib/prereq-graph";

export type PathNode = {
  id: string;
  code: string;
  title: string;
  yearLevel: number;
  prerequisitesText: string | null;
  disciplineSlug: string | null;
  disciplineName: string | null;
  colorAccent: string;
  isExternal: boolean;
  column: number;
};

const COLUMN_WIDTH = 264;
const ROW_HEIGHT = 84;
const NODE_WIDTH = 224;
const NODE_HEIGHT = 68;
const PADDING = 24;

const edgeKey = (e: GraphEdge) => `${e.fromId}->${e.toId}`;

/** Smooth S-curve from the right edge of one card to the left edge of the next. */
function curvePath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = Math.max(32, (x2 - x1) / 2);
  return `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
}

type Chain = {
  /** every course that must come before, with how many steps back it is */
  ancestors: Map<string, number>;
  /** every course this one eventually unlocks, with how many steps ahead */
  descendants: Map<string, number>;
  nodeIds: Set<string>;
  edgeKeys: Set<string>;
};

/**
 * Walks the graph both ways from one course, so the whole path is known:
 * not only its direct neighbours but everything it eventually leads to.
 */
function computeChain(rootId: string, edges: GraphEdge[]): Chain {
  const outgoing = new Map<string, GraphEdge[]>();
  const incoming = new Map<string, GraphEdge[]>();
  for (const e of edges) {
    outgoing.set(e.fromId, [...(outgoing.get(e.fromId) ?? []), e]);
    incoming.set(e.toId, [...(incoming.get(e.toId) ?? []), e]);
  }

  const edgeKeys = new Set<string>();
  const walk = (adjacency: Map<string, GraphEdge[]>, next: (e: GraphEdge) => string) => {
    const depth = new Map<string, number>();
    const queue: string[] = [rootId];
    depth.set(rootId, 0);
    while (queue.length) {
      const id = queue.shift()!;
      for (const e of adjacency.get(id) ?? []) {
        const other = next(e);
        edgeKeys.add(edgeKey(e));
        if (!depth.has(other)) {
          depth.set(other, depth.get(id)! + 1);
          queue.push(other);
        }
      }
    }
    depth.delete(rootId);
    return depth;
  };

  const descendants = walk(outgoing, (e) => e.toId);
  const ancestors = walk(incoming, (e) => e.fromId);
  const nodeIds = new Set<string>([rootId, ...ancestors.keys(), ...descendants.keys()]);
  return { ancestors, descendants, nodeIds, edgeKeys };
}

export function PrereqGraphView({
  disciplines,
  selectedSlug,
  nodes,
  edges,
}: {
  disciplines: { slug: string; name: string; colorAccent: string }[];
  selectedSlug: string;
  nodes: PathNode[];
  edges: GraphEdge[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const scrollerRef = useRef<HTMLDivElement>(null);

  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);
  const nodeByCode = useMemo(() => new Map(nodes.map((n) => [n.code, n])), [nodes]);

  const initialCode = searchParams.get("course");
  const [selectedId, setSelectedId] = useState<string | null>(
    () => (initialCode ? nodeByCode.get(initialCode)?.id : null) ?? null,
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [focusOnly, setFocusOnly] = useState(true);
  const [query, setQuery] = useState("");

  // A different discipline brings a different set of nodes; drop a selection
  // that no longer exists in it.
  const [prevNodes, setPrevNodes] = useState(nodes);
  if (prevNodes !== nodes) {
    setPrevNodes(nodes);
    if (selectedId && !nodeById.has(selectedId)) setSelectedId(null);
  }

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      setQuery("");
      // Keep the selection in the URL so a focused path can be shared, without
      // asking the server to re-render the page.
      const params = new URLSearchParams(window.location.search);
      const code = id ? nodeById.get(id)?.code : null;
      if (code) params.set("course", code);
      else params.delete("course");
      window.history.replaceState(null, "", `${pathname}?${params.toString()}`);
      scrollerRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    },
    [nodeById, pathname],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") select(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [select]);

  const selectedChain = useMemo(
    () => (selectedId ? computeChain(selectedId, edges) : null),
    [selectedId, edges],
  );
  const hoverChain = useMemo(
    () => (hoveredId && hoveredId !== selectedId ? computeChain(hoveredId, edges) : null),
    [hoveredId, selectedId, edges],
  );
  const highlight = hoverChain ?? selectedChain;
  const highlightRootId = hoverChain ? hoveredId : selectedId;

  // With a course selected and focus on, only its path is drawn, packed into
  // consecutive columns so a course eight columns away sits right next to it.
  const visibleIds = useMemo(() => {
    if (selectedChain && focusOnly) return selectedChain.nodeIds;
    return null;
  }, [selectedChain, focusOnly]);

  const layout = useMemo(() => {
    const visible = visibleIds ? nodes.filter((n) => visibleIds.has(n.id)) : nodes;
    const usedColumns = [...new Set(visible.map((n) => n.column))].sort((a, b) => a - b);
    const columnIndex = new Map(usedColumns.map((c, i) => [c, i]));

    const byColumn = new Map<number, PathNode[]>();
    for (const node of visible) {
      const col = columnIndex.get(node.column)!;
      const list = byColumn.get(col) ?? [];
      list.push(node);
      byColumn.set(col, list);
    }
    for (const list of byColumn.values()) {
      list.sort((a, b) => Number(a.isExternal) - Number(b.isExternal) || a.code.localeCompare(b.code));
    }

    const positions = new Map<string, { x: number; y: number }>();
    let maxRows = 0;
    for (const [column, list] of byColumn) {
      maxRows = Math.max(maxRows, list.length);
      list.forEach((node, row) => {
        positions.set(node.id, {
          x: PADDING + column * COLUMN_WIDTH,
          y: PADDING + row * ROW_HEIGHT,
        });
      });
    }

    const columnCount = Math.max(1, usedColumns.length);
    const width = PADDING * 2 + columnCount * COLUMN_WIDTH - (COLUMN_WIDTH - NODE_WIDTH);
    const height = PADDING * 2 + Math.max(1, maxRows) * ROW_HEIGHT - (ROW_HEIGHT - NODE_HEIGHT);

    return { positions, width, height };
  }, [nodes, visibleIds]);

  function changeDiscipline(slug: string) {
    router.push(`${pathname}?discipline=${slug}`, { scroll: false });
  }

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return nodes
      .filter((n) => n.code.toLowerCase().includes(q) || n.title.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query, nodes]);

  const selectedNode = selectedId ? nodeById.get(selectedId) : null;
  const hoveredNode = hoveredId ? nodeById.get(hoveredId) : null;

  const sortedChainList = (m: Map<string, number>) =>
    [...m.entries()]
      .map(([id, depth]) => ({ node: nodeById.get(id)!, depth }))
      .filter((x) => x.node)
      .sort((a, b) => a.depth - b.depth || a.node.code.localeCompare(b.node.code));

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={selectedSlug}
          onChange={(e) => changeDiscipline(e.target.value)}
          className="max-w-full border border-border bg-surface px-3 py-2.5 text-sm text-text"
          aria-label="Choose a discipline"
        >
          {disciplines.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>

        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <label htmlFor="paths-find" className="sr-only">
            Find a course in this graph
          </label>
          <input
            id="paths-find"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && matches[0]) select(matches[0].id);
            }}
            placeholder="Find a course…"
            autoComplete="off"
            className="w-full border border-border bg-surface px-3.5 py-2.5 text-sm text-text placeholder:text-text-muted"
          />
          {matches.length > 0 && (
            <ul className="animate-fade-in absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-border bg-bg-elevated p-1 shadow-lg">
              {matches.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => select(m.id)}
                    className="flex w-full items-baseline gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-hover"
                  >
                    <span className="font-num shrink-0 text-xs text-accent">{m.code}</span>
                    <span className="truncate">{m.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className="inline-block h-3.5 w-6 rounded border border-solid border-text-muted bg-bg" aria-hidden />
            this discipline
          </span>
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className="inline-block h-3.5 w-6 rounded border border-dashed border-text-muted bg-bg" aria-hidden />
            from elsewhere
          </span>
        </div>
      </div>

      {selectedNode && selectedChain ? (
        <section
          aria-label={`Path for ${selectedNode.code}`}
          className="card animate-fade-up mb-4 overflow-hidden p-0"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border bg-gradient-to-r from-accent-soft to-transparent px-5 py-4">
            <div className="min-w-0">
              <p className="font-num text-xs font-medium text-accent">{selectedNode.code}</p>
              <h2 className="text-lg font-semibold leading-snug">{selectedNode.title}</h2>
              {selectedNode.prerequisitesText && (
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-text-muted">
                  <span className="font-medium text-text">Calendar prerequisites:</span>{" "}
                  {selectedNode.prerequisitesText}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={focusOnly}
                onClick={() => setFocusOnly((v) => !v)}
                className="btn btn-secondary btn-sm"
              >
                {focusOnly ? "Show full graph" : "Show only this path"}
              </button>
              <Link
                href={`/course/${encodeURIComponent(selectedNode.code)}`}
                className="btn btn-primary btn-sm"
              >
                Open course page
              </Link>
              <button
                type="button"
                onClick={() => select(null)}
                aria-label="Clear selection"
                className="btn btn-ghost btn-sm"
              >
                Clear
              </button>
            </div>
          </div>
          <div className="grid gap-px bg-border sm:grid-cols-2">
            <ChainList
              title="Needs first"
              empty="No prerequisites in the catalog."
              items={sortedChainList(selectedChain.ancestors)}
              stepLabel={(d) => (d === 1 ? "direct" : `${d} steps back`)}
              onSelect={select}
            />
            <ChainList
              title="Leads to"
              empty="Nothing in the catalog lists this as a prerequisite."
              items={sortedChainList(selectedChain.descendants)}
              stepLabel={(d) => (d === 1 ? "next" : `${d} steps ahead`)}
              onSelect={select}
            />
          </div>
        </section>
      ) : hoveredNode ? (
        <p className="mb-4 min-h-[50px] rounded-xl border border-border bg-surface px-4 py-3 text-sm text-text-muted">
          <span className="font-num font-medium text-text">{hoveredNode.code}</span>
          {" — "}
          {hoveredNode.prerequisitesText
            ? `full prerequisite text: ${hoveredNode.prerequisitesText}`
            : "no listed prerequisites."}{" "}
          <span className="text-accent">Click to pin its path.</span>
        </p>
      ) : (
        <p className="mb-4 min-h-[50px] rounded-xl border border-dashed border-border-strong px-4 py-3 text-sm text-text-muted">
          <span className="font-medium text-text">Tip:</span> hover a course to trace its whole path, or click one to
          pin it and see everything it needs and leads to, side by side.
        </p>
      )}

      {nodes.length === 0 ? (
        <p className="card p-6 text-center text-sm text-text-muted">
          No courses found for this discipline.
        </p>
      ) : (
        <div
          ref={scrollerRef}
          className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm"
        >
          <div
            className="relative transition-[height] duration-500 ease-[var(--ease-out)]"
            style={{ width: layout.width, height: layout.height }}
          >
            <svg
              width={layout.width}
              height={layout.height}
              className="pointer-events-none absolute inset-0"
              aria-hidden
            >
              <defs>
                <marker
                  id="prereq-arrow"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M0 0 L8 4 L0 8 Z" fill="var(--border-strong)" />
                </marker>
                <marker
                  id="prereq-arrow-active"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M0 0 L8 4 L0 8 Z" fill="var(--accent)" />
                </marker>
              </defs>
              {edges.map((edge) => {
                const from = layout.positions.get(edge.fromId);
                const to = layout.positions.get(edge.toId);
                if (!from || !to) return null;
                const key = edgeKey(edge);
                const highlighted = highlight?.edgeKeys.has(key) ?? false;
                const dimmed = highlight !== null && !highlighted;
                return (
                  <path
                    key={key}
                    d={curvePath(from.x + NODE_WIDTH, from.y + NODE_HEIGHT / 2, to.x, to.y + NODE_HEIGHT / 2)}
                    fill="none"
                    stroke={highlighted ? "var(--accent)" : "var(--border-strong)"}
                    strokeWidth={highlighted ? 2 : 1}
                    opacity={dimmed ? 0.15 : 1}
                    markerEnd={`url(#${highlighted ? "prereq-arrow-active" : "prereq-arrow"})`}
                    style={{ transition: "opacity 200ms, stroke 200ms" }}
                  />
                );
              })}
            </svg>

            {nodes.map((node) => {
              const pos = layout.positions.get(node.id);
              if (!pos) return null;
              const isRoot = highlightRootId === node.id;
              const isSelected = selectedId === node.id;
              const inChain = highlight?.nodeIds.has(node.id) ?? false;
              const dimmed = highlight !== null && !inChain;
              const depthAhead = highlight?.descendants.get(node.id);
              const depthBack = highlight?.ancestors.get(node.id);
              return (
                <button
                  key={node.id}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`${node.code} ${node.title}${node.isExternal ? ` (${node.disciplineName})` : ""}. Show its prerequisite path.`}
                  onClick={() => select(isSelected ? null : node.id)}
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(node.id)}
                  onBlur={() => setHoveredId(null)}
                  className={`absolute flex flex-col justify-center gap-0.5 overflow-hidden rounded-lg border bg-bg-elevated px-3 py-1.5 text-left transition-[left,top,opacity,box-shadow,border-color] duration-300 ease-[var(--ease-out)] ${
                    isRoot || isSelected ? "border-accent shadow-glow" : inChain ? "border-accent/50" : "border-border hover:border-border-strong"
                  } ${node.isExternal ? "border-dashed" : "border-solid"}`}
                  style={{
                    left: pos.x,
                    top: pos.y,
                    width: NODE_WIDTH,
                    height: NODE_HEIGHT,
                    borderTopColor: node.colorAccent,
                    borderTopWidth: 3,
                    opacity: dimmed ? 0.3 : 1,
                  }}
                >
                  <span className="font-num flex items-center gap-1.5 text-[11px] text-text-muted">
                    {node.code} · Y{node.yearLevel}
                    {depthAhead != null && (
                      <span className="ml-auto rounded-full bg-accent-soft px-1.5 text-[10px] text-accent">
                        +{depthAhead}
                      </span>
                    )}
                    {depthBack != null && (
                      <span className="ml-auto rounded-full bg-surface-raised px-1.5 text-[10px]">
                        −{depthBack}
                      </span>
                    )}
                  </span>
                  <span
                    className={`${node.isExternal ? "line-clamp-1" : "line-clamp-2"} text-xs font-semibold leading-tight`}
                  >
                    {node.title}
                  </span>
                  {node.isExternal && (
                    <span className="truncate text-[10px] text-text-muted">{node.disciplineName}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="font-num mt-3 flex items-center gap-2 text-xs text-text-muted">
        Prerequisite <span aria-hidden>→</span> the course that needs it
        {selectedNode && (
          <span className="ml-auto hidden sm:inline">
            <kbd className="rounded border border-border px-1">Esc</kbd> to clear
          </span>
        )}
      </p>
    </div>
  );
}

function ChainList({
  title,
  empty,
  items,
  stepLabel,
  onSelect,
}: {
  title: string;
  empty: string;
  items: { node: PathNode; depth: number }[];
  stepLabel: (depth: number) => string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="bg-surface px-5 py-4">
      <h3 className="mb-2.5 flex items-center gap-2 text-sm font-semibold">
        {title}
        <span className="font-num rounded-full bg-surface-raised px-2 py-0.5 text-[11px] font-normal text-text-muted">
          {items.length}
        </span>
      </h3>
      {items.length === 0 ? (
        <p className="text-xs text-text-muted">{empty}</p>
      ) : (
        <ul className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
          {items.map(({ node, depth }) => (
            <li key={node.id}>
              <button
                type="button"
                onClick={() => onSelect(node.id)}
                title={`${node.title} (${stepLabel(depth)})`}
                className="group inline-flex min-h-8 items-center gap-1.5 rounded-full border border-border bg-bg-elevated py-1 pl-2.5 pr-2 text-xs transition-colors hover:border-accent hover:bg-surface-hover"
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: node.colorAccent }} aria-hidden />
                <span className="font-num font-medium group-hover:text-accent">{node.code}</span>
                <span className="text-[10px] text-text-muted">{stepLabel(depth)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
