# Contributing to AnchorLab

Thank you for your interest in contributing to **AnchorLab**!

## Development Workflow

1. Fork or branch from `main` using a descriptive branch name (e.g., `feat/position-try-collision-auditor`).
2. Keep all frontend code in **pure JavaScript** (`.js` / `.jsx`) to maintain project consistency.
3. Run the verification suite before opening a Pull Request:
   ```bash
   npm test
   npm run build
   backend/.venv/bin/python -m unittest backend/test_api.py
   ```
4. Include a brief description of your changes and any UI screenshots if modifying visual components.

## Code Style

- Use clear, modular ES module helpers in `lib/`.
- Preserve existing Light/Dark theme CSS variables and `shadcn/ui`-inspired card geometry.
- Ensure FastAPI endpoints remain backwards-compatible with `GET /api/anchors` and `POST /api/anchors`.

## Collision Auditor Checklist

- Verify `position-try-fallbacks` (`flip-block`, `flip-inline`) across narrow viewports.
- Confirm `popoverTarget` attributes remain valid in React 19 JSX.
