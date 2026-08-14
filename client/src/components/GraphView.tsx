import { useMemo, useState } from "react";
import { forceSimulation, forceLink, forceManyBody, forceCenter, forceCollide } from "d3-force";
import type { GraphEdge, GraphNode } from "../api/client";

interface LaidOutNode extends GraphNode {
  x: number;
  y: number;
}

const WIDTH = 720;
const HEIGHT = 460;

function layout(nodes: GraphNode[], edges: GraphEdge[], rootId: string): LaidOutNode[] {
  const simNodes = nodes.map((n) => ({ ...n }));
  const simLinks = edges.map((e) => ({ source: e.source, target: e.target }));

  const sim = forceSimulation(simNodes as any)
    .force(
      "link",
      forceLink(simLinks as any)
        .id((d: any) => d.id)
        .distance(70)
        .strength(0.5)
    )
    .force("charge", forceManyBody().strength(-160))
    .force("center", forceCenter(WIDTH / 2, HEIGHT / 2))
    .force("collide", forceCollide().radius(26))
    .stop();

  // Pin the root near the center-left so the tree reads left-to-right-ish.
  const root = simNodes.find((n: any) => n.id === rootId) as any;
  if (root) {
    root.fx = WIDTH * 0.28;
    root.fy = HEIGHT / 2;
  }

  for (let i = 0; i < 300; i++) sim.tick();

  return simNodes.map((n: any) => ({
    ...n,
    x: Math.max(24, Math.min(WIDTH - 24, n.x)),
    y: Math.max(24, Math.min(HEIGHT - 24, n.y)),
  }));
}

export function GraphView({
  nodes,
  edges,
  rootId,
  onSelect,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  rootId: string;
  onSelect?: (name: string) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const laidOut = useMemo(() => layout(nodes, edges, rootId), [nodes, edges, rootId]);
  const positionById = useMemo(() => {
    const map = new Map<string, LaidOutNode>();
    laidOut.forEach((n) => map.set(n.id, n));
    return map;
  }, [laidOut]);

  const connectedTo = useMemo(() => {
    if (!hovered) return null;
    const set = new Set<string>();
    edges.forEach((e) => {
      if (e.source === hovered) set.add(e.target);
      if (e.target === hovered) set.add(e.source);
    });
    return set;
  }, [hovered, edges]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full h-auto"
      role="img"
      aria-label={`Dependency graph rooted at ${rootId}`}
    >
      <g>
        {edges.map((e, i) => {
          const a = positionById.get(e.source);
          const b = positionById.get(e.target);
          if (!a || !b) return null;
          const dimmed = hovered && e.source !== hovered && e.target !== hovered;
          return (
            <line
              key={i}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={e.type === "devDependency" ? "#C9B896" : "#8AAE79"}
              strokeOpacity={dimmed ? 0.08 : e.type === "devDependency" ? 0.25 : 0.35}
              strokeDasharray={e.type === "devDependency" ? "3 3" : undefined}
              strokeWidth={1.2}
            />
          );
        })}
      </g>
      <g>
        {laidOut.map((n) => {
          const isRoot = n.id === rootId;
          const isVulnerable = n.vulnerabilityCount > 0;
          const dimmed = hovered && hovered !== n.id && !connectedTo?.has(n.id);
          const radius = isRoot ? 12 : 7;
          return (
            <g
              key={n.id}
              transform={`translate(${n.x}, ${n.y})`}
              opacity={dimmed ? 0.3 : 1}
              className="cursor-pointer"
              onMouseEnter={() => setHovered(n.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => onSelect?.(n.id)}
            >
              <circle
                r={radius}
                fill={isRoot ? "#8AAE79" : isVulnerable ? "#C97D3D" : "#1C2B22"}
                stroke={isVulnerable ? "#E39A5B" : "#8AAE79"}
                strokeWidth={isRoot ? 0 : 1.4}
              />
              {isVulnerable && !isRoot && (
                <circle r={radius + 3} fill="none" stroke="#C97D3D" strokeOpacity={0.4} strokeWidth={1} />
              )}
              <text
                x={radius + 5}
                y={4}
                fontSize={10.5}
                fontFamily="'JetBrains Mono', monospace"
                fill={isRoot ? "#EDE6D6" : "#B9B2A2"}
                className="select-none pointer-events-none"
              >
                {n.id}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
