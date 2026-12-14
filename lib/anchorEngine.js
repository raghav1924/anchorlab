/**
 * AnchorLab CSS Anchor Positioning & Popover API Engine (Pure JavaScript)
 */

export const POSITION_AREAS = [
  "top left",
  "top",
  "top right",
  "left",
  "center",
  "right",
  "bottom left",
  "bottom",
  "bottom right",
];

export function evaluateAnchorPlacement({
  positionArea = "bottom",
  anchorXPct = 50,
  anchorYPct = 42,
  offsetPx = 10,
  flipBlock = true,
  flipInline = true,
  stageWidth = 640,
  stageHeight = 280,
  popoverWidth = 210,
  popoverHeight = 116,
} = {}) {
  const ax = (anchorXPct / 100) * stageWidth;
  const ay = (anchorYPct / 100) * stageHeight;

  const clearance = {
    top: Math.round(ay - 20),
    bottom: Math.round(stageHeight - ay - 20),
    left: Math.round(ax - 60),
    right: Math.round(stageWidth - ax - 60),
  };

  let resolvedArea = positionArea;
  const fallbacksTriggered = [];

  const wantsTop = positionArea.includes("top");
  const wantsBottom = positionArea.includes("bottom");
  const wantsLeft = positionArea.includes("left");
  const wantsRight = positionArea.includes("right");

  if (flipBlock) {
    if (wantsBottom && clearance.bottom < popoverHeight + offsetPx && clearance.top >= popoverHeight + offsetPx) {
      resolvedArea = resolvedArea.replace("bottom", "top");
      fallbacksTriggered.push("flip-block");
    } else if (wantsTop && clearance.top < popoverHeight + offsetPx && clearance.bottom >= popoverHeight + offsetPx) {
      resolvedArea = resolvedArea.replace("top", "bottom");
      fallbacksTriggered.push("flip-block");
    }
  }

  if (flipInline) {
    if (wantsRight && clearance.right < popoverWidth + offsetPx && clearance.left >= popoverWidth + offsetPx) {
      resolvedArea = resolvedArea.replace("right", "left");
      fallbacksTriggered.push("flip-inline");
    } else if (wantsLeft && clearance.left < popoverWidth + offsetPx && clearance.right >= popoverWidth + offsetPx) {
      resolvedArea = resolvedArea.replace("left", "right");
      fallbacksTriggered.push("flip-inline");
    }
  }

  return {
    requestedArea: positionArea,
    resolvedArea,
    fallbacksTriggered,
    clearance,
    fallbackActive: fallbacksTriggered.length > 0,
  };
}

export function generateAnchorCode({
  format = "css",
  config,
} = {}) {
  const anchorName = config.anchorName || "--trigger-anchor";
  const area = config.positionArea || "bottom";
  const fallbacks = [
    config.flipBlock ? "flip-block" : null,
    config.flipInline ? "flip-inline" : null,
  ]
    .filter(Boolean)
    .join(", ");

  if (format === "css") {
    return `/* AnchorLab: ${config.name} (${area}) */\n.anchor-trigger {\n  anchor-name: ${anchorName};\n}\n\n.anchor-popover {\n  position: fixed;\n  position-anchor: ${anchorName};\n  position-area: ${area};\n  margin: ${config.offsetPx}px;\n  ${fallbacks ? `position-try-fallbacks: ${fallbacks};` : ""}\n}\n\n@supports not (anchor-name: --a) {\n  .anchor-popover { top: 100%; left: 50%; transform: translateX(-50%); }\n}`;
  }

  if (format === "react") {
    return `// AnchorLab React + Native Popover API\nexport function AnchoredPopover() {\n  return (\n    <>\n      <button\n        popoverTarget="anchor-menu"\n        style={{ anchorName: "${anchorName}" }}\n        className="rounded-lg bg-zinc-950 px-4 py-2 text-sm text-white"\n      >\n        Open ${config.name}\n      </button>\n      <div\n        id="anchor-menu"\n        popover="${config.popoverMode || "auto"}"\n        style={{\n          positionAnchor: "${anchorName}",\n          positionArea: "${area}",\n          margin: "${config.offsetPx}px",\n          ${fallbacks ? `positionTryFallbacks: "${fallbacks}",` : ""}\n        }}\n        className="rounded-xl border border-zinc-200 bg-white p-4 shadow-xl"\n      >\n        Anchored top-layer content\n      </div>\n    </>\n  );\n}`;
  }

  // Tailwind v4
  return `{/* Tailwind v4 Arbitrary Anchor Properties */}\n<button\n  popoverTarget="tw-popover"\n  className="[anchor-name:${anchorName}] rounded-lg bg-zinc-950 px-4 py-2 text-white"\n>\n  Trigger\n</button>\n<div\n  id="tw-popover"\n  popover="${config.popoverMode || "auto"}"\n  className="m-0 [position-anchor:${anchorName}] [position-area:${area.replace(/\s+/g, "_")}] rounded-xl border border-zinc-200 bg-white p-4 shadow-xl"\n>\n  Popover body\n</div>`;
}
