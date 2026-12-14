"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";

/**
 * Adapted from RenderJet (renderjet-ui) spatial card physics (JavaScript).
 * Renders a bounded viewport stage where the anchor trigger moves across X/Y
 * and the floating popover snaps to the resolved position-area + fallback flip.
 */
export default function SpatialAnchorStage({
  config,
  placement,
  anchorXPct,
  anchorYPct,
  popoverOpen,
  onTogglePopover,
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const area = placement.resolvedArea;

  // Compute relative offset from anchor center based on resolved position-area
  const getPopoverOffset = () => {
    const gap = config.offsetPx + 24;
    let dx = "-50%";
    let dy = "0px";
    let topOffset = `${gap}px`;

    if (area.includes("top")) {
      topOffset = `-${gap + 104}px`;
    } else if (area === "left" || area === "right" || area === "center") {
      topOffset = "-52px";
    }

    if (area.includes("left") && !area.includes("top ") && !area.includes("bottom ")) {
      dx = "calc(-100% - 76px)";
    } else if (area.includes("right") && !area.includes("top ") && !area.includes("bottom ")) {
      dx = "76px";
    } else if (area.includes("left")) {
      dx = "-100%";
    } else if (area.includes("right")) {
      dx = "0%";
    }

    return { topOffset, dx, dy };
  };

  const pos = getPopoverOffset();

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-950/70">
      {/* Subtle coordinate grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(37, 99, 235, 0.18) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Top HUD */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-3 text-[11px]">
        <span className="font-mono text-zinc-500 dark:text-zinc-400">
          Anchor: ({anchorXPct}%, {anchorYPct}%)
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-medium ${
            placement.fallbackActive
              ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30"
              : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30"
          }`}
        >
          {placement.fallbackActive ? (
            <>
              <AlertTriangle className="h-3 w-3" />
              Fallback: {placement.fallbacksTriggered.join(", ")} → {area}
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3 w-3" />
              Active: {area}
            </>
          )}
        </span>
      </div>

      {/* Anchor + Floating Popover */}
      <div
        style={{
          left: `${anchorXPct}%`,
          top: `${anchorYPct}%`,
          transform: "translate(-50%, -50%)",
        }}
        className="absolute z-20 transition-all duration-150"
      >
        <button
          type="button"
          onClick={onTogglePopover}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white shadow-md hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-400 dark:text-blue-600" />
          Anchor Trigger
        </button>

        {popoverOpen && (
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const px = (e.clientX - rect.left) / rect.width - 0.5;
              const py = (e.clientY - rect.top) / rect.height - 0.5;
              setTilt({ rx: -py * 8, ry: px * 8 });
            }}
            onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            style={{
              top: pos.topOffset,
              left: "50%",
              transform: `translateX(${pos.dx}) perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
            className="absolute w-52 rounded-xl border border-zinc-200 bg-white p-3.5 shadow-xl transition-all duration-150 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                {config.anchorName}
              </span>
              <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[9px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {config.popoverMode}
              </span>
            </div>
            <div className="mt-1.5 text-xs font-semibold text-zinc-950 dark:text-white">
              {config.name}
            </div>
            <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
              Resolved <code className="font-mono">{area}</code> ({config.offsetPx}px gap)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
