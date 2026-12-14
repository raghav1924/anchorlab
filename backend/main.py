from __future__ import annotations

import json
from pathlib import Path
from typing import List
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

APP_DIR = Path(__file__).resolve().parent
CUSTOM_FILE = APP_DIR / "custom_anchors.json"

app = FastAPI(
    title="AnchorLab Positioning API",
    version="1.0.0",
    description="Lightweight FastAPI preset storage for AnchorLab CSS Anchor Positioning Studio.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BUILTIN_ANCHORS = [
    {
        "id": "action-menu",
        "name": "Action Dropdown",
        "category": "Menu · Bottom",
        "anchorName": "--action-anchor",
        "positionArea": "bottom",
        "popoverMode": "auto",
        "offsetPx": 10,
        "flipBlock": True,
        "flipInline": True,
        "builtin": True,
    },
    {
        "id": "tooltip-top",
        "name": "Tooltip Top",
        "category": "Tooltip · Top",
        "anchorName": "--tooltip-anchor",
        "positionArea": "top",
        "popoverMode": "auto",
        "offsetPx": 8,
        "flipBlock": True,
        "flipInline": False,
        "builtin": True,
    },
    {
        "id": "context-right",
        "name": "Side Inspector",
        "category": "Popover · Right",
        "anchorName": "--side-anchor",
        "positionArea": "right",
        "popoverMode": "auto",
        "offsetPx": 12,
        "flipBlock": False,
        "flipInline": True,
        "builtin": True,
    },
    {
        "id": "corner-card",
        "name": "Corner Callout",
        "category": "Floating · Top Right",
        "anchorName": "--callout-anchor",
        "positionArea": "top right",
        "popoverMode": "manual",
        "offsetPx": 10,
        "flipBlock": True,
        "flipInline": True,
        "builtin": True,
    },
]


class AnchorCreateRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=48)
    category: str = Field("Custom", min_length=2, max_length=32)
    anchorName: str = "--custom-anchor"
    positionArea: str = "bottom"
    popoverMode: str = "auto"
    offsetPx: int = Field(10, ge=0, le=32)
    flipBlock: bool = True
    flipInline: bool = True


def _load_custom() -> List[dict]:
    if not CUSTOM_FILE.exists():
        return []
    try:
        return json.loads(CUSTOM_FILE.read_text(encoding="utf-8"))
    except Exception:
        return []


def _save_custom(items: List[dict]) -> None:
    CUSTOM_FILE.write_text(json.dumps(items, indent=2), encoding="utf-8")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "anchorlab-api", "version": "1.0.0"}


@app.get("/api/anchors")
def list_anchors():
    return {"anchors": BUILTIN_ANCHORS + _load_custom()}


@app.post("/api/anchors", status_code=201)
def create_anchor(payload: AnchorCreateRequest):
    custom = _load_custom()
    item = {
        "id": f"custom-{uuid4().hex[:8]}",
        **payload.model_dump(),
        "builtin": False,
    }
    custom.append(item)
    _save_custom(custom)
    return item


@app.delete("/api/anchors/{anchor_id}")
def delete_anchor(anchor_id: str):
    custom = _load_custom()
    remaining = [a for a in custom if a.get("id") != anchor_id]
    if len(remaining) == len(custom):
        raise HTTPException(status_code=404, detail="Custom anchor not found")
    _save_custom(remaining)
    return {"deleted": anchor_id}
