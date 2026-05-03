"use client";

import { useMemo, useState } from "react";
import { Construction, Expand, X } from "lucide-react";

const MIN_CANVAS_WIDTH = 1180;
const MIN_CANVAS_HEIGHT = 900;

const laneStyleMap = {
  actor: { background: "#f8fbff", border: "#d7e8fb", label: "text-slate-500" },
  client: { background: "#fbfcff", border: "#dfe7f4", label: "text-slate-500" },
  gateway: { background: "#fcfcfe", border: "#e5e7eb", label: "text-slate-500" },
  service: { background: "#fefefe", border: "#edf1f5", label: "text-slate-500" },
  data: { background: "#fcfdff", border: "#e4ebf5", label: "text-slate-500" },
  external: { background: "#fffdf8", border: "#f2e8c8", label: "text-amber-600" },
};

const nodeStyleMap = {
  actor: { background: "#e8f3ff", border: "#95b4d8", text: "#475569" },
  frontend: { background: "#f8fafc", border: "#b8c3d5", text: "#475569" },
  gateway: { background: "#eef2f7", border: "#aeb9ca", text: "#475569" },
  service: { background: "#f8fafc", border: "#b7c4d8", text: "#475569" },
  monitoring: { background: "#f8fafc", border: "#b7c4d8", text: "#475569" },
  security: { background: "#f8fafc", border: "#b7c4d8", text: "#475569" },
  data: { background: "#f8fafc", border: "#b5c2d6", text: "#475569" },
  cache: { background: "#f8fafc", border: "#b5c2d6", text: "#475569" },
  queue: { background: "#f8fafc", border: "#b7c4d8", text: "#475569" },
  external: { background: "#fff4b8", border: "#c9bb78", text: "#475569" },
  other: { background: "#f8fafc", border: "#b7c4d8", text: "#475569" },
};

function getDiagram(architecture) {
  if (!architecture) {
    return null;
  }
  if (architecture.views?.systemDiagram) {
    return architecture.views.systemDiagram;
  }
  return architecture;
}

function getExpandedLaneY(laneId, laneIndex) {
  const explicitMap = {
    actor: 0,
    client: 190,
    gateway: 430,
    service: 700,
    data: 1010,
    external: 1320,
  };
  if (explicitMap[laneId] !== undefined) {
    return explicitMap[laneId];
  }
  return laneIndex * 240;
}

function buildRenderDiagram(diagram, fullscreen) {
  if (!diagram || !fullscreen || !Array.isArray(diagram.lanes)) {
    return diagram;
  }

  const expandedLanes = diagram.lanes.map((lane, laneIndex) => ({
    ...lane,
    y: getExpandedLaneY(lane.id, laneIndex),
  }));

  const laneById = new Map(expandedLanes.map((lane) => [lane.id, lane]));
  const originalLaneById = new Map(diagram.lanes.map((lane) => [lane.id, lane]));

  const expandedNodes = diagram.nodes.map((node) => {
    const matchedLane =
      diagram.lanes.find((lane) => Math.abs((node.position?.y ?? 0) - lane.y) < 90) ??
      diagram.lanes.reduce((closest, current) => {
        if (!closest) {
          return current;
        }
        return Math.abs((node.position?.y ?? 0) - current.y) <
          Math.abs((node.position?.y ?? 0) - closest.y)
          ? current
          : closest;
      }, null);

    if (!matchedLane) {
      return node;
    }

    const expandedLane = laneById.get(matchedLane.id);
    const originalLane = originalLaneById.get(matchedLane.id);
    const deltaY = (node.position?.y ?? 0) - (originalLane?.y ?? 0);

    return {
      ...node,
      position: {
        ...node.position,
        y: (expandedLane?.y ?? node.position?.y ?? 0) + deltaY,
      },
    };
  });

  return {
    ...diagram,
    lanes: expandedLanes,
    nodes: expandedNodes,
  };
}

function getNodeLineCount(node) {
  const stackParts = splitStackName(node.exampleStack?.name);
  let lines = 1;
  if (node.subtitle) {
    lines += 1;
  }
  if (stackParts.length) {
    lines += 1 + stackParts.length;
  }
  if (!node.summaryOnly && (node.relatedFp > 0 || node.relatedFunctionCount > 0)) {
    lines += 1;
  }
  return lines;
}

function getNodeHeight(node, fullscreen = false) {
  const baseHeight = node.size?.height ?? 84;
  const lineCount = getNodeLineCount(node);
  const perLine = fullscreen ? 18 : 16;
  const padding = node.shape === "hexagon" ? 36 : 30;
  return Math.max(baseHeight, padding + lineCount * perLine);
}

function getNodeBox(node, fullscreen = false) {
  const width = node.size?.width ?? 180;
  const height = getNodeHeight(node, fullscreen);
  return {
    left: node.position.x - width / 2,
    top: node.position.y,
    width,
    height,
  };
}

function getHandlePoint(node, handle = "bottom", fullscreen = false) {
  const { left, top, width, height } = getNodeBox(node, fullscreen);
  if (handle === "top") {
    return { x: left + width / 2, y: top };
  }
  if (handle === "left") {
    return { x: left, y: top + height / 2 };
  }
  if (handle === "right") {
    return { x: left + width, y: top + height / 2 };
  }
  return { x: left + width / 2, y: top + height };
}

function isPointInsideBox(point, box, padding = 0) {
  return (
    point.x >= box.left - padding &&
    point.x <= box.left + box.width + padding &&
    point.y >= box.top - padding &&
    point.y <= box.top + box.height + padding
  );
}

function resolveSafeLabelPoint(labelPoint, nodes, fullscreen = false) {
  let adjusted = { ...labelPoint };

  for (const node of nodes) {
    const box = getNodeBox(node, fullscreen);
    if (isPointInsideBox(adjusted, box, 14)) {
      const moveAboveY = box.top - 10;
      const moveBelowY = box.top + box.height + 18;
      adjusted = {
        x: adjusted.x,
        y: moveAboveY > 20 ? moveAboveY : moveBelowY,
      };
    }
  }

  return adjusted;
}

function buildOrthogonalPath(sourcePoint, targetPoint) {
  const verticalGap = Math.max(24, Math.abs(targetPoint.y - sourcePoint.y) * 0.4);
  const midY = sourcePoint.y + verticalGap;
  return `M ${sourcePoint.x} ${sourcePoint.y} V ${midY} H ${targetPoint.x} V ${targetPoint.y}`;
}

function getPathMidpoint(sourcePoint, targetPoint) {
  const verticalGap = Math.max(24, Math.abs(targetPoint.y - sourcePoint.y) * 0.4);
  const midY = sourcePoint.y + verticalGap;
  return {
    x: (sourcePoint.x + targetPoint.x) / 2,
    y: midY - 8,
  };
}

function getCanvasSize(diagram, fullscreen = false) {
  const rightMost = Math.max(
    ...diagram.nodes.map((node) => {
      const box = getNodeBox(node, fullscreen);
      return box.left + box.width;
    }),
    0
  );
  const bottomMost = Math.max(
    ...diagram.nodes.map((node) => {
      const box = getNodeBox(node, fullscreen);
      return box.top + box.height;
    }),
    0
  );

  return {
    width: Math.max(MIN_CANVAS_WIDTH, rightMost + 120),
    height: Math.max(MIN_CANVAS_HEIGHT, bottomMost + 120),
  };
}

function getLaneHeight(lanes, laneIndex, canvasHeight) {
  const currentLane = lanes[laneIndex];
  const nextLane = lanes[laneIndex + 1];
  if (!currentLane) {
    return 118;
  }
  if (!nextLane) {
    return Math.max(150, canvasHeight - currentLane.y - 24);
  }
  return Math.max(118, nextLane.y - currentLane.y - 20);
}

function shapeStyle(node, palette) {
  const base = {
    backgroundColor: palette.background,
    border: `2px solid ${palette.border}`,
    color: palette.text,
  };

  if (node.shape === "hexagon") {
    return {
      ...base,
      clipPath: "polygon(12% 0%, 88% 0%, 100% 50%, 88% 100%, 12% 100%, 0% 50%)",
    };
  }

  if (node.shape === "circle") {
    return {
      ...base,
      borderRadius: "999px",
    };
  }

  if (node.shape === "cylinder") {
    return {
      ...base,
      borderRadius: "999px / 18px",
    };
  }

  return {
    ...base,
    borderRadius: "4px",
  };
}

function splitStackName(name) {
  if (!name) {
    return [];
  }
  return String(name)
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean);
}

function compactEdgeLabel(label, fullscreen) {
  if (!fullscreen) {
    return "";
  }
  if (label.length <= 18) {
    return label;
  }
  return `${label.slice(0, 18)}…`;
}

function estimateLabelWidth(label) {
  return Math.min(164, Math.max(48, label.length * 7.2));
}

function buildEdgeLayouts(diagram, fullscreen) {
  const placements = [];

  return diagram.edges
    .map((edge) => {
      const sourceNode = diagram.nodes.find((node) => node.id === edge.source);
      const targetNode = diagram.nodes.find((node) => node.id === edge.target);

      if (!sourceNode || !targetNode) {
        return null;
      }

      const sourcePoint = getHandlePoint(sourceNode, edge.sourceHandle, fullscreen);
      const targetPoint = getHandlePoint(targetNode, edge.targetHandle, fullscreen);
      const path = buildOrthogonalPath(sourcePoint, targetPoint);
      const rawLabelPoint = getPathMidpoint(sourcePoint, targetPoint);
      const displayLabel = compactEdgeLabel(edge.label ?? "", fullscreen);
      const labelPoint = resolveSafeLabelPoint(rawLabelPoint, diagram.nodes, fullscreen);
      const nearbyCount = placements.filter(
        (item) =>
          Math.abs(item.x - labelPoint.x) < 120 && Math.abs(item.y - labelPoint.y) < 18
      ).length;
      const offsetY = nearbyCount * 14;
      placements.push({ x: labelPoint.x, y: labelPoint.y + offsetY });

      return {
        ...edge,
        sourcePoint,
        targetPoint,
        path,
        labelPoint: {
          x: labelPoint.x,
          y: labelPoint.y + offsetY,
        },
        displayLabel,
      };
    })
    .filter(Boolean);
}

function ArchitectureNode({ node, fullscreen }) {
  const palette = nodeStyleMap[node.category] ?? nodeStyleMap.other;
  const box = getNodeBox(node, fullscreen);
  const showMetrics = !node.summaryOnly && (node.relatedFp > 0 || node.relatedFunctionCount > 0);
  const stackParts = splitStackName(node.exampleStack?.name);
  const compact = !fullscreen;
  const titleClassName = compact ? "text-[11px] leading-4" : "text-[13px] leading-5";
  const subtitleClassName = compact ? "text-[10px] leading-4" : "text-[11px] leading-4";
  const stackClassName = compact ? "text-[9px] leading-3.5" : "text-[10px] leading-4";
  const metricsClassName = compact ? "text-[9px] leading-3.5" : "text-[10px] leading-4";

  return (
    <div
      className="absolute z-20 flex items-center justify-center"
      style={{
        left: `${box.left}px`,
        top: `${box.top}px`,
        width: `${box.width}px`,
        height: `${box.height}px`,
      }}
    >
      <div
        className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-3 py-2 text-center shadow-sm"
        style={shapeStyle(node, palette)}
      >
        {node.shape === "cylinder" ? (
          <>
            <div
              className="pointer-events-none absolute left-[8%] right-[8%] top-[-7px] h-3 rounded-[999px] border-2"
              style={{
                borderColor: palette.border,
                backgroundColor: palette.background,
              }}
            />
            <div
              className="pointer-events-none absolute bottom-[-7px] left-[8%] right-[8%] h-3 rounded-[999px] border-2"
              style={{
                borderColor: palette.border,
                backgroundColor: palette.background,
              }}
            />
          </>
        ) : null}

        <div className={`max-w-full break-words font-semibold text-slate-600 ${titleClassName}`}>
          {node.label}
        </div>

        {node.subtitle ? (
          <div className={`mt-1 max-w-full break-words text-slate-500 ${subtitleClassName}`}>
            {node.subtitle}
          </div>
        ) : null}

        {stackParts.length ? (
          <div className={`mt-1 max-w-full text-sky-700 ${stackClassName}`}>
            <div>예시 스택:</div>
            {stackParts.map((part) => (
              <div key={part} className="break-words">
                {part}
              </div>
            ))}
          </div>
        ) : null}

        {showMetrics ? (
          <div className={`mt-1 max-w-full text-slate-400 ${metricsClassName}`}>
            {node.relatedFp} FP
            {node.relatedFunctionCount ? ` · ${node.relatedFunctionCount} functions` : ""}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function DiagramCanvas({ diagram, fullscreen }) {
  const canvasSize = useMemo(() => getCanvasSize(diagram, fullscreen), [diagram, fullscreen]);
  const edgeLayouts = useMemo(() => buildEdgeLayouts(diagram, fullscreen), [diagram, fullscreen]);

  return (
    <div
      className="relative rounded-lg bg-white"
      style={{
        width: `${canvasSize.width}px`,
        height: `${canvasSize.height}px`,
      }}
    >
      {diagram.lanes?.map((lane, laneIndex) => {
        const laneStyle = laneStyleMap[lane.id] ?? laneStyleMap.service;
        return (
          <div
            key={lane.id}
            className="absolute left-0 right-0 rounded-lg border"
            style={{
              top: `${lane.y - 10}px`,
              height: `${getLaneHeight(diagram.lanes, laneIndex, canvasSize.height)}px`,
              backgroundColor: laneStyle.background,
              borderColor: laneStyle.border,
            }}
          >
            <div className="absolute left-4 top-3 z-30">
              <div
                className={`rounded-md bg-white/92 px-3 py-1 text-xs font-semibold shadow-sm ring-1 ring-black/5 ${laneStyle.label}`}
              >
                {lane.label}
              </div>
            </div>
          </div>
        );
      })}

      <svg className="absolute inset-0 z-10 h-full w-full overflow-visible">
        <defs>
          <marker
            id={fullscreen ? "architecture-arrow-fullscreen" : "architecture-arrow"}
            markerWidth="10"
            markerHeight="10"
            refX="8"
            refY="5"
            orient="auto"
            markerUnits="strokeWidth"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#495463" />
          </marker>
        </defs>

        {edgeLayouts.map((edge) => {
          const labelWidth = estimateLabelWidth(edge.displayLabel);
          return (
            <g key={edge.id}>
              <path
                d={edge.path}
                fill="none"
                stroke="#495463"
                strokeWidth="1.6"
                strokeDasharray={edge.animated ? "6 4" : undefined}
                markerEnd={`url(#${fullscreen ? "architecture-arrow-fullscreen" : "architecture-arrow"})`}
              />
              {edge.displayLabel ? (
                <>
                  <rect
                    x={edge.labelPoint.x - labelWidth / 2}
                    y={edge.labelPoint.y - 11}
                    width={labelWidth}
                    height="18"
                    rx="6"
                    fill="rgba(255,255,255,0.94)"
                  />
                  <text
                    x={edge.labelPoint.x}
                    y={edge.labelPoint.y + 1}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px]"
                  >
                    {edge.displayLabel}
                  </text>
                </>
              ) : null}
            </g>
          );
        })}
      </svg>

      {diagram.nodes.map((node) => (
        <ArchitectureNode key={node.id} node={node} fullscreen={fullscreen} />
      ))}
    </div>
  );
}

export default function ArchitecturePanel({ loading, loaded, architecture }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const baseDiagram = useMemo(() => getDiagram(architecture), [architecture]);
  const previewDiagram = useMemo(() => buildRenderDiagram(baseDiagram, false), [baseDiagram]);
  const fullscreenDiagram = useMemo(() => buildRenderDiagram(baseDiagram, true), [baseDiagram]);

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-2xl font-semibold text-gray-900">시스템 아키텍처 다이어그램</h3>
        {loaded && baseDiagram ? (
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <Expand className="h-4 w-4" />
            전체 화면 보기
          </button>
        ) : null}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        {loading || !loaded || !previewDiagram ? (
          <div className="flex h-[360px] items-center justify-center text-center">
            <div>
              <Construction className="mx-auto mb-4 h-9 w-9 text-amber-400" />
              <h4 className="mb-2 text-xl font-medium text-gray-500">
                아키텍처 다이어그램이 생성되지 않았습니다
              </h4>
              <p className="text-lg text-gray-400">AI가 아키텍처를 분석하고 있습니다...</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="block w-full overflow-x-auto rounded-lg text-left"
          >
            <DiagramCanvas diagram={previewDiagram} fullscreen={false} />
          </button>
        )}
      </div>

      {isFullscreen && fullscreenDiagram ? (
        <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-sm">
          <div className="flex h-full flex-col bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h4 className="text-xl font-semibold text-gray-900">시스템 아키텍처 전체 보기</h4>
                <p className="text-sm text-gray-500">스크롤로 전체 다이어그램을 확인할 수 있습니다.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <X className="h-4 w-4" />
                닫기
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-auto bg-slate-50 p-6">
              <DiagramCanvas diagram={fullscreenDiagram} fullscreen />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
