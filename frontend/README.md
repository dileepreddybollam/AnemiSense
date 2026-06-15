# AnemiSense — Frontend

Astro 6 + React 19 frontend for the AnemiSense anemia detection application.

## Architecture

The frontend uses **Netlify Functions** and **Edge Functions** as a secure proxy layer. No secrets are exposed to the client.

```
Browser → /api/predict → Netlify Function → HF Space /predict (+ Bearer token)
Browser → /api/chat    → Netlify Edge Fn  → HF Space /chat   (+ Bearer token, SSE stream)
```

## Setup

```bash
npm install
npm run dev        # calls backend at localhost:8000 directly
```

## Build & Deploy

```bash
npm run build      # outputs static files to dist/
# Deploy via Netlify MCP or CLI
```

## Environment Variables (set in Netlify dashboard)

| Variable | Scope | Description |
|----------|-------|-------------|
| `HF_TOKEN` | functions, runtime (secret) | HuggingFace access token for private Space |
| `HF_SPACE_URL` | functions, runtime | HuggingFace Space URL (e.g. `https://dileepreddyb-anemisense-backend.hf.space`) |
