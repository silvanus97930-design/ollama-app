# Ollama Chat Web App

This repository contains a simple **Flask + React + Tailwind** chat interface for a local Ollama model server.

## Architecture

- `backend/`: Flask REST API
  - `app.py`: Flask app with API routes and static React host
  - `routes/chat.py`: `/api/chat` streaming endpoint
  - `routes/models.py`: `/api/models` model list endpoint
  - `services/ollama_service.py`: proxies requests to Ollama local server (`OLLAMA_URL`)
  - `utils/auth.py`: optional API key guard

- `frontend/`: React + Tailwind static UI
  - `index.html` and `app.js` (on CDN, no build step required)
  - `style.css` shared extra styling

## Requirements

- Python 3.11+ (tested)
- `pip install -r requirements.txt`
- Ollama installed and running on VPS (default `http://localhost:11434`)
- OSS models installed in Ollama (for example: `ggml-...` models)

## Configuration

Use `.env` or environment values:

- `OLLAMA_URL` default `http://localhost:11434`
- `API_KEY` default `secret`
- `TIMEOUT` default `60`

## Run the app on VPS

1. Install dependencies:

```powershell
python -m pip install -r requirements.txt
```

2. Start Flask app:

```powershell
cd backend
python app.py
```

3. Open browser from any client laptop:

`http://<VPS_IP>:9005`

No extra environment setup is required on the client laptops (standalone web UI).

## Usage

- Select a model from the dropdown (populates from Ollama's `/api/tags` or `/api/models`).
- Enter prompt in the text box.
- Press `Enter` or click `Send`.
- Chat history is shown in GPT-style bubbles.

## Notes

- The backend authenticates with header `x-api-key: secret` by default. Set your own API key in `.env` and adapt `frontend/app.js` accordingly for production.
- The app supports streaming response from Ollama via `/api/chat`.
