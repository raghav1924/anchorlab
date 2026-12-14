# AnchorLab — CSS Anchor Positioning & Native Popover Studio

![AnchorLab Studio Overview](docs/screenshots/01-studio-overview.png)

**AnchorLab** is a visual engineering studio for designing, stress-testing, and exporting **CSS Anchor Positioning** (`anchor-name`, `position-anchor`, `position-area`, `position-try-fallbacks`) and **Native Popover API** (`popover`, `popoverTarget`) layouts in **pure JavaScript** (`Next.js 15`, `React 19`, `Tailwind CSS`), backed by a lightweight **FastAPI** preset persistence service.

Built as **Build #35** (JavaScript edition) with a Light-first Dual Theme (`#F6F7F5` canvas, `#FFFFFF` elevated Bento cards, `#C7F241` electric lime accents, and a metallic `ANCHORLAB` footer wordmark), reusable **RenderJet** spatial stage components, and **RenderJoy** Web Audio API tactile feedback.

---

## Live Visual Workbench

![AnchorLab Full Workbench](docs/screenshots/02-full-workbench.png)

---

## Why AnchorLab?

Modern browsers now ship native **CSS Anchor Positioning** and the **HTML Popover API**, eliminating heavy JS positioning libraries for tooltips, comboboxes, hover cards, and floating menus. However, reasoning about `position-area` 3x3 logical coordinates, `position-try-fallbacks` (`flip-block`, `flip-inline`, `flip-start`), and edge-collision clearance across arbitrary viewport sizes is error-prone without a live spatial simulator.

AnchorLab solves this with:
- **3x3 `position-area` Matrix Selector** — interactively toggle logical anchor coordinates (`top left` through `bottom right`, `span-all`, and center alignments) with tactile RenderJoy audio feedback.
- **RenderJet Spatial Viewport Stage** — drag or reposition the anchor element inside a simulated bounded viewport to observe real-time edge collisions, clearance budgets, and automatic `position-try-fallbacks` resolution.
- **Clearance & Fallback Telemetry Chart** — inspect directional clearance margins (`top`, `right`, `bottom`, `left`) and fallback activation thresholds.
- **Zero-Runtime Code Export** — copy clean, production-ready **CSS**, **React (`popoverTarget`)**, and **Tailwind CSS v4** snippets.
- **FastAPI Preset API** — save, list, and delete custom anchor configurations via `backend/main.py` (`GET /api/health`, `GET /api/anchors`, `POST /api/anchors`, `DELETE /api/anchors/{id}`).

---

## Architecture & Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 19, Pure JavaScript (`.js`/`.jsx`), Tailwind CSS |
| **Spatial & Audio** | `components/renderjet/SpatialAnchorStage.jsx` (RenderJet), `lib/renderjoy/sound-engine.js` (RenderJoy) |
| **Core Engine** | `lib/anchorEngine.js` (`POSITION_AREAS`, `evaluateAnchorPlacement`, `generateAnchorCode`) |
| **Backend API** | Python FastAPI (`backend/main.py`, port `8104`) |
| **Testing** | Node.js built-in test runner (`tests/anchor.test.mjs`) + Python `unittest` (`backend/test_api.py`) |

---

## Getting Started

### 1. Frontend (Next.js)
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --port 8104 --reload
```

### 3. Run Tests & Production Build
```bash
npm test
npm run build
backend/.venv/bin/python -m unittest backend/test_api.py
```

---

## License

MIT © 2026 Jatin Sharma
