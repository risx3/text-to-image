# Text to Image

A local text-to-image generation app using SDXL-Turbo, FastAPI, and React. Runs entirely on Apple Silicon via MPS — no cloud API required after the one-time model download.

## Requirements

- macOS with Apple Silicon (M1/M2/M3)
- Python 3.10+ and [uv](https://docs.astral.sh/uv/)
- Node.js 18+

## Setup

### Backend

```bash
cd backend
uv sync
uv run uvicorn main:app --reload
```

The first run downloads the SDXL-Turbo model (~7 GB). Subsequent starts are fast.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Usage

1. Type a prompt in the text area
2. Adjust the **Steps** slider (1–8). More steps = better quality, slower generation
3. Click **Generate** or press `⌘↵`
4. Image appears in 8–20 seconds depending on hardware

## Architecture

```
text-to-image/
├── backend/
│   ├── main.py           # FastAPI: /generate (POST) and /health (GET)
│   ├── model.py          # SDXL-Turbo pipeline, lazy-loaded singleton
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       └── App.jsx       # Single-page UI
├── .gitignore
└── README.md
```

## API

### `POST /generate`

```json
{ "prompt": "a cat in space", "steps": 4 }
```

Returns a `image/jpeg` blob (512×512).

### `GET /health`

```json
{ "status": "ok", "model_loaded": true }
```
