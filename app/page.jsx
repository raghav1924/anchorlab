"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Anchor,
  BookmarkPlus,
  Compass,
  Github,
  Layers,
  Mail,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { evaluateAnchorPlacement, POSITION_AREAS } from "@/lib/anchorEngine";
import { BUILTIN_ANCHORS } from "@/lib/presets";
import { playRenderJoySound } from "@/lib/renderjoy/sound-engine";
import SpatialAnchorStage from "@/components/renderjet/SpatialAnchorStage";
import AnchorClearanceChart from "@/components/AnchorClearanceChart";
import AnchorCodeExport from "@/components/AnchorCodeExport";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8104";

function AnchorLabLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="7" height="7" rx="2" fill="currentColor" />
      <rect x="11" y="13" width="9" height="7" rx="2" fill="#2563eb" />
      <path d="M7.5 11V16.5H11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

const NAV_ITEMS = [
  { id: "stage", label: "Anchor Stage" },
  { id: "quadrant", label: "3×3 Quadrant" },
  { id: "chart", label: "Clearance Chart" },
  { id: "export", label: "Export" },
];

export default function AnchorLabPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [activeNav, setActiveNav] = useState("stage");

  const [presets, setPresets] = useState(BUILTIN_ANCHORS);
  const [selectedId, setSelectedId] = useState(BUILTIN_ANCHORS[0].id);
  const [config, setConfig] = useState(BUILTIN_ANCHORS[0]);

  const [anchorXPct, setAnchorXPct] = useState(50);
  const [anchorYPct, setAnchorYPct] = useState(32);
  const [popoverOpen, setPopoverOpen] = useState(true);

  const [apiOnline, setApiOnline] = useState(false);
  const [newName, setNewName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/anchors`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.anchors)) {
          setPresets(data.anchors);
          setApiOnline(true);
        }
      })
      .catch(() => {
        if (active) setApiOnline(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const placement = useMemo(
    () =>
      evaluateAnchorPlacement({
        positionArea: config.positionArea,
        anchorXPct,
        anchorYPct,
        offsetPx: config.offsetPx,
        flipBlock: config.flipBlock,
        flipInline: config.flipInline,
      }),
    [config, anchorXPct, anchorYPct]
  );

  const selectPreset = (p) => {
    setSelectedId(p.id);
    setConfig({ ...p });
    setPopoverOpen(true);
    playRenderJoySound("select", soundEnabled);
  };

  const handleSavePreset = async (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setSaving(true);
    const payload = { ...config, name: trimmed, category: "Custom" };

    try {
      if (apiOnline) {
        const res = await fetch(`${API_BASE}/api/anchors`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const created = await res.json();
          setPresets((prev) => [...prev, created]);
          setSelectedId(created.id);
          setNewName("");
          setSaving(false);
          playRenderJoySound("success", soundEnabled);
          return;
        }
      }
    } catch {
      // fallback
    }

    const localItem = { ...payload, id: `local-${Date.now()}`, builtin: false };
    setPresets((prev) => [...prev, localItem]);
    setSelectedId(localItem.id);
    setNewName("");
    setSaving(false);
    playRenderJoySound("success", soundEnabled);
  };

  const handleDeletePreset = async (id) => {
    if (apiOnline && !id.startsWith("local-")) {
      try {
        await fetch(`${API_BASE}/api/anchors/${id}`, { method: "DELETE" });
      } catch {
        // ignore
      }
    }
    setPresets((prev) => prev.filter((p) => p.id !== id));
    if (selectedId === id) selectPreset(BUILTIN_ANCHORS[0]);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-950 transition-colors dark:bg-[#09090B] dark:text-zinc-50">
      {/* Planes-inspired Centered Floating Pill Navbar */}
      <div className="sticky top-0 z-40 flex justify-center px-4 pt-4 pb-2">
        <header className="flex w-full max-w-4xl items-center justify-between gap-4 rounded-full border border-zinc-200/90 bg-white/90 px-4 py-2 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/90">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white">
              <AnchorLabLogo className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">AnchorLab</span>
          </div>

          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  playRenderJoySound("click", soundEnabled);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeNav === item.id
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500" : "bg-zinc-400"
                }`}
              />
              {apiOnline ? "FastAPI" : "Local"}
            </span>

            <button
              type="button"
              onClick={() => setSoundEnabled((v) => !v)}
              title="Toggle RenderJoy Web Audio feedback"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {soundEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                setDarkMode((v) => !v);
                playRenderJoySound(darkMode ? "toggleOff" : "toggleOn", soundEnabled);
              }}
              aria-label="Toggle theme"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Editorial Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/80 pb-5 dark:border-zinc-800">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
              CSS Anchor Positioning · Popover API · JavaScript
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
              Anchor Positioning &amp; Popover Studio
            </h1>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Test <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">position-area</code> quadrants, simulate edge collision flips with{" "}
              <code className="font-mono text-xs text-zinc-800 dark:text-zinc-200">position-try-fallbacks</code>, and export zero-JS code.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAnchorXPct(84);
                setAnchorYPct(78);
                playRenderJoySound("click", soundEnabled);
              }}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
            >
              Test Corner Flip
            </button>
            <button
              type="button"
              onClick={() => {
                setAnchorXPct(50);
                setAnchorYPct(32);
                const found = presets.find((p) => p.id === selectedId) || BUILTIN_ANCHORS[0];
                selectPreset(found);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Center
            </button>
          </div>
        </div>

        {/* shadcn/ui 4-Column KPI Strip */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Requested Area</span>
              <Compass className="h-3.5 w-3.5 text-blue-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              {placement.requestedArea}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Offset: {config.offsetPx}px · m-0 reset
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Resolved Area</span>
              <Anchor className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              {placement.resolvedArea}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {placement.fallbackActive ? "Auto-flipped to fit viewport" : "Fits primary quadrant"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Fallback Status</span>
              <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              {placement.fallbackActive ? "Flipped" : "Primary"}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              {placement.fallbacksTriggered.join(", ") || "No edge collision"}
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span>Top-Layer Popover</span>
              <Layers className="h-3.5 w-3.5 text-zinc-400" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tracking-tight">
              popover=&quot;{config.popoverMode}&quot;
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
              Zero JS light-dismiss
            </p>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Rail (4 cols) */}
          <div className="space-y-6 lg:col-span-4">
            {/* Presets */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <h2 className="text-sm font-semibold">Anchor Presets</h2>
                </div>
                <span className="font-mono text-xs text-zinc-400">{presets.length} presets</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {presets.map((p) => {
                  const active = p.id === selectedId;
                  return (
                    <div
                      key={p.id}
                      onClick={() => selectPreset(p)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === "Enter" && selectPreset(p)}
                      className={`group relative cursor-pointer rounded-lg border p-2.5 transition-all ${
                        active
                          ? "border-zinc-950 bg-zinc-950 text-white shadow-xs dark:border-white dark:bg-white dark:text-zinc-950"
                          : "border-zinc-200 bg-zinc-50/70 text-zinc-900 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold">{p.name}</span>
                        {!p.builtin && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeletePreset(p.id);
                            }}
                            className="opacity-70 hover:text-rose-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                      <div
                        className={`mt-1 flex items-center justify-between font-mono text-[10px] ${
                          active ? "text-zinc-300 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"
                        }`}
                      >
                        <span className="truncate">{p.category}</span>
                        <span>{p.offsetPx}px</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSavePreset} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Save custom anchor..."
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
                />
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-900 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save
                </button>
              </form>
            </div>

            {/* 3x3 Quadrant Picker & Coordinates */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center gap-2">
                <Sliders className="h-4 w-4 text-zinc-700 dark:text-zinc-300" />
                <h2 className="text-sm font-semibold">3×3 position-area Matrix</h2>
              </div>

              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-zinc-950">
                {POSITION_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => {
                      setConfig((c) => ({ ...c, positionArea: area }));
                      playRenderJoySound("click", soundEnabled);
                    }}
                    className={`rounded-md py-2 font-mono text-[10px] font-medium transition-colors ${
                      config.positionArea === area
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-white text-zinc-600 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Anchor X Position</span>
                    <span className="font-mono font-semibold">{anchorXPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={85}
                    step={1}
                    value={anchorXPct}
                    onChange={(e) => setAnchorXPct(Number(e.target.value))}
                    className="anchor-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Anchor Y Position</span>
                    <span className="font-mono font-semibold">{anchorYPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={82}
                    step={1}
                    value={anchorYPct}
                    onChange={(e) => setAnchorYPct(Number(e.target.value))}
                    className="anchor-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-medium text-zinc-600 dark:text-zinc-300">Offset Margin</span>
                    <span className="font-mono font-semibold">{config.offsetPx}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    step={2}
                    value={config.offsetPx}
                    onChange={(e) => setConfig((c) => ({ ...c, offsetPx: Number(e.target.value) }))}
                    className="anchor-slider w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950">
                    <span>flip-block</span>
                    <input
                      type="checkbox"
                      checked={config.flipBlock}
                      onChange={(e) => setConfig((c) => ({ ...c, flipBlock: e.target.checked }))}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-950">
                    <span>flip-inline</span>
                    <input
                      type="checkbox"
                      checked={config.flipInline}
                      onChange={(e) => setConfig((c) => ({ ...c, flipInline: e.target.checked }))}
                      className="h-4 w-4 accent-blue-600"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Workspace (8 cols) */}
          <div className="space-y-6 lg:col-span-8">
            {/* RenderJet Spatial Anchor Stage */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Interactive Anchor Viewport (RenderJet)</h2>
                <button
                  type="button"
                  onClick={() => setPopoverOpen((v) => !v)}
                  className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
                >
                  {popoverOpen ? "Hide Popover" : "Show Popover"}
                </button>
              </div>
              <SpatialAnchorStage
                config={config}
                placement={placement}
                anchorXPct={anchorXPct}
                anchorYPct={anchorYPct}
                popoverOpen={popoverOpen}
                onTogglePopover={() => {
                  setPopoverOpen((v) => !v);
                  playRenderJoySound("click", soundEnabled);
                }}
              />
            </div>

            {/* Clearance Area Chart */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Viewport Edge Clearance Area Chart</h2>
                <span className="font-mono text-[11px] text-zinc-400">Collision telemetry</span>
              </div>
              <AnchorClearanceChart clearance={placement.clearance} />
            </div>

            {/* Code Export */}
            <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-zinc-800 dark:bg-zinc-900/70">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold">Production Code Export</h2>
                <span className="font-mono text-xs text-zinc-400">
                  {config.name} · {config.positionArea}
                </span>
              </div>
              <AnchorCodeExport
                config={config}
                onCopySound={() => playRenderJoySound("success", soundEnabled)}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Planes-style Halftone / Metallic Giant Wordmark Footer */}
      <footer className="mt-14 border-t border-zinc-200 bg-white pt-14 dark:border-zinc-800 dark:bg-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-8 pb-12 md:grid-cols-6">
            <div className="col-span-2 space-y-3">
              <div className="flex items-center gap-2">
                <AnchorLabLogo className="h-5 w-5" />
                <span className="text-sm font-semibold tracking-tight">AnchorLab</span>
              </div>
              <p className="max-w-xs text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                Zero-JS CSS Anchor Positioning (<code className="font-mono text-zinc-700 dark:text-zinc-300">position-area</code>) &amp; native HTML Popover API studio.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Anchor Spec</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>anchor-name</li>
                <li>position-area</li>
                <li>flip-block</li>
                <li>flip-inline</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Ecosystem</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>RenderJet Stage</li>
                <li>RenderJoy Audio</li>
                <li>shadcn/ui Chart</li>
                <li>Popover API</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Export</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>Native CSS</li>
                <li>React Popover</li>
                <li>Tailwind v4</li>
                <li>@supports Guard</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">Project</h4>
              <ul className="mt-3 space-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                <li>FastAPI Backend</li>
                <li>Pure JavaScript</li>
                <li>MIT License</li>
                <li>Open Source</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200/80 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">
            <span>© 2026 AnchorLab. Built by Jatin Sharma.</span>
            <div className="flex items-center gap-4">
              <a
                href="https://github.com/raghav1924/anchorlab"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="GitHub"
              >
                <Github className="h-4 w-4" />
              </a>
              <a
                href="https://jatinsh.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="hover:text-zinc-950 dark:hover:text-white"
                aria-label="Contact"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Sculptural Metallic Giant Wordmark (Planes style) */}
        <div className="relative w-full overflow-hidden pt-4">
          <svg viewBox="0 0 1200 175" className="block w-full select-none" aria-label="ANCHORLAB">
            <defs>
              <linearGradient id="anchorMetallic" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="18%" stopColor="#a1a1aa" />
                <stop offset="32%" stopColor="#09090b" />
                <stop offset="50%" stopColor="#e4e4e7" />
                <stop offset="68%" stopColor="#18181b" />
                <stop offset="85%" stopColor="#a1a1aa" />
                <stop offset="100%" stopColor="#09090b" />
              </linearGradient>
              <linearGradient id="anchorFade" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="72%" stopColor="white" stopOpacity="0.88" />
                <stop offset="100%" stopColor="white" stopOpacity="0.06" />
              </linearGradient>
              <mask id="anchorMask">
                <rect width="1200" height="175" fill="url(#anchorFade)" />
              </mask>
            </defs>
            <g mask="url(#anchorMask)">
              <text
                x="600"
                y="155"
                textAnchor="middle"
                fill="url(#anchorMetallic)"
                fontSize="168"
                fontWeight="900"
                letterSpacing="-7"
                fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
              >
                ANCHORLAB
              </text>
            </g>
          </svg>
        </div>
      </footer>
    </div>
  );
}
