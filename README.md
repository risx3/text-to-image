# Text to Image

A local text-to-image generation app using SDXL-Turbo (or any compatible Hugging Face diffusion model), FastAPI, and React. Runs entirely on your local machine — no cloud API required after the one-time model download.

## Requirements

- Python 3.10+
- Node.js 18+
- **GPU (recommended):** NVIDIA CUDA or Apple Silicon MPS. Falls back to CPU automatically.

## Quick Start with Docker

The easiest way to run the full stack:

```bash
docker-compose up --build
```

Then open [http://localhost:5173](http://localhost:5173).

Model weights are cached in a Docker volume (`hf_cache`) so they survive container restarts.

### NVIDIA GPU (Docker)

Uncomment the `deploy` block in [docker-compose.yml](docker-compose.yml) to enable GPU passthrough:

```yaml
deploy:
  resources:
    reservations:
      devices:
        - driver: nvidia
          count: 1
          capabilities: [gpu]
```

Requires [NVIDIA Container Toolkit](https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html) installed on the host.

### Custom model

Override `MODEL_ID` to use any compatible Hugging Face text-to-image model:

```bash
MODEL_ID=stabilityai/stable-diffusion-2-1 docker-compose up --build
```

Or set it in a `.env` file:

```
MODEL_ID=stabilityai/stable-diffusion-xl-base-1.0
```

## Manual Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

The first run downloads the model (~7 GB for SDXL-Turbo). Subsequent starts are fast.

**Environment variables:**

| Variable | Default | Description |
| --- | --- | --- |
| `MODEL_ID` | `stabilityai/sdxl-turbo` | Hugging Face model ID |
| `IMAGE_HEIGHT` | `512` | Output image height in pixels |
| `IMAGE_WIDTH` | `512` | Output image width in pixels |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:4173` | Comma-separated allowed origins |
| `MAX_STEPS` | `8` | Maximum inference steps allowed |

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Set `VITE_API_URL` to point to a non-default backend:

```bash
VITE_API_URL=http://my-server:8000 npm run dev
```

## Usage

1. Type a prompt in the text area
2. Adjust the **Steps** slider (1–8). More steps = better quality, slower generation
3. Click **Generate** or press `Ctrl+Enter` / `⌘↵`
4. Image appears in a few seconds to ~20 s depending on hardware

## Architecture

```
text-to-image/
├── backend/
│   ├── main.py           # FastAPI: /generate (POST) and /health (GET)
│   ├── model.py          # Diffusion pipeline, lazy-loaded singleton
│   ├── pyproject.toml
│   └── requirements.txt
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx
│       └── App.jsx       # Single-page UI
├── Dockerfile
├── docker-compose.yml
├── .gitignore
└── README.md
```

## API

### `POST /generate`

```json
{ "prompt": "a cat in space", "steps": 4 }
```

Returns an `image/jpeg` blob (dimensions controlled by `IMAGE_HEIGHT` / `IMAGE_WIDTH`).

### `GET /health`

```json
{ "status": "ok", "model_loaded": true }
```
