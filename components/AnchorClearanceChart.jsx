"use client";

import { useMemo, useState } from "react";

export default function AnchorClearanceChart({ clearance }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const points = useMemo(
    () => [
      { label: "Top", px: Math.max(0, clearance.top) },
      { label: "Right", px: Math.max(0, clearance.right) },
      { label: "Bottom", px: Math.max(0, clearance.bottom) },
      { label: "Left", px: Math.max(0, clearance.left) },
    ],
    [clearance]
  );

  const chart = useMemo(() => {
    const width = 640;
    const height = 215;
    const padL = 40;
    const padR = 18;
    const padT = 18;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;

    const maxPx = 560;
    const toX = (i) => padL + (i / 3) * innerW;
    const toY = (val) => padT + ((maxPx - Math.min(maxPx, val)) / maxPx) * innerH;

    const poly = points.map((p, i) => `${toX(i).toFixed(1)},${toY(p.px).toFixed(1)}`).join(" ");
    const baseY = toY(0);
    const area = `M ${toX(0).toFixed(1)},${baseY.toFixed(1)} L ${poly} L ${toX(3).toFixed(1)},${baseY.toFixed(1)} Z`;

    const yTicks = [0, 120, 280, 560].map((v) => ({ val: `${v}px`, y: toY(v), isThreshold: v === 120 }));
    return { width, height, padL, padT, innerW, innerH, poly, area, yTicks, toX, toY };
  }, [points]);

  const hovered = hoverIdx !== null && points[hoverIdx] ? points[hoverIdx] : null;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 dark:text-zinc-100">
          <span className="h-2 w-2 rounded-full bg-blue-600" />
          Viewport Edge Clearance (px)
        </span>
        {hovered ? (
          <div className="flex items-center gap-2 rounded-md border border-zinc-200 bg-white px-2.5 py-0.5 font-mono text-[11px] text-zinc-900 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
            <span>{hovered.label}:</span>
            <span className="text-blue-600 dark:text-blue-400">{hovered.px}px</span>
          </div>
        ) : (
          <span className="font-mono text-[11px] text-zinc-400">Threshold: 120px</span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="h-48 w-full select-none"
        role="img"
        aria-label="Viewport edge clearance area chart"
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const relX = ((e.clientX - rect.left) / rect.width) * chart.width;
          const ratio = Math.max(0, Math.min(1, (relX - chart.padL) / chart.innerW));
          setHoverIdx(Math.round(ratio * 3));
        }}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="anchorAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="95%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {chart.yTicks.map((t) => (
          <g key={t.val}>
            <line
              x1={chart.padL}
              y1={t.y}
              x2={chart.padL + chart.innerW}
              y2={t.y}
              stroke={t.isThreshold ? "#10b981" : "currentColor"}
              strokeOpacity={t.isThreshold ? 0.6 : 1}
              className={t.isThreshold ? "" : "text-zinc-200 dark:text-zinc-800"}
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={chart.padL - 6}
              y={t.y + 3}
              textAnchor="end"
              fill={t.isThreshold ? "#10b981" : "currentColor"}
              className={t.isThreshold ? "" : "text-zinc-400 dark:text-zinc-500"}
              fontSize="10"
              fontFamily="monospace"
            >
              {t.val}
            </text>
          </g>
        ))}

        {points.map((p, i) => (
          <text
            key={p.label}
            x={chart.toX(i)}
            y={chart.height - 6}
            textAnchor="middle"
            fill="currentColor"
            className="text-zinc-400 dark:text-zinc-500"
            fontSize="10"
            fontFamily="monospace"
          >
            {p.label}
          </text>
        ))}

        <path d={chart.area} fill="url(#anchorAreaGrad)" />
        <polyline
          fill="none"
          stroke="#2563eb"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={chart.poly}
        />

        {hovered && hoverIdx !== null && (
          <circle
            cx={chart.toX(hoverIdx)}
            cy={chart.toY(hovered.px)}
            r="4.5"
            fill="#2563eb"
            stroke="#ffffff"
            strokeWidth="2"
          />
        )}
      </svg>
    </div>
  );
}
