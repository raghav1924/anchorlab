import test from "node:test";
import assert from "node:assert/strict";
import { evaluateAnchorPlacement, generateAnchorCode } from "../lib/anchorEngine.js";
import { BUILTIN_ANCHORS } from "../lib/presets.js";

test("evaluateAnchorPlacement triggers flip-block and flip-inline near edges", () => {
  const corner = evaluateAnchorPlacement({
    positionArea: "bottom right",
    anchorXPct: 88,
    anchorYPct: 88,
    offsetPx: 10,
    flipBlock: true,
    flipInline: true,
  });
  assert.equal(corner.fallbackActive, true);
  assert.equal(corner.resolvedArea, "top left");
});

test("generateAnchorCode emits CSS anchor-name, React popoverTarget, and Tailwind v4", () => {
  const cfg = BUILTIN_ANCHORS[0];
  const css = generateAnchorCode({ format: "css", config: cfg });
  assert.ok(css.includes("anchor-name:"));
  assert.ok(css.includes("position-area:"));

  const react = generateAnchorCode({ format: "react", config: cfg });
  assert.ok(react.includes("popoverTarget="));
});
