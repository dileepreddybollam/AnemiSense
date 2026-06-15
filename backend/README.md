---
title: AnemiSense Backend
emoji: 👁️
colorFrom: blue
colorTo: indigo
sdk: docker
app_port: 7860
pinned: false
license: mit
short_description: AI-powered anemia detection API using conjunctiva analysis
---

# AnemiSense — Backend API

FastAPI backend for AI-powered anemia screening using eye conjunctiva analysis.

## Architecture

- **Model**: MobileNetV2 fine-tuned for anemia detection (94% accuracy)
- **ROI Extraction**: MediaPipe Face Landmarker → lower conjunctiva crop
- **Chatbot**: NVIDIA NIM (Step 3.7 Flash) with medical guardrails
- **Framework**: FastAPI with streaming SSE for chat

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/predict` | Upload eye image → anemia prediction + ablation data |
| `POST` | `/chat` | Streaming chatbot with medical context |
| `GET`  | `/` | Health check |

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NVIDIA_API_KEY` | Yes | NVIDIA NIM API key for the chatbot |
| `CORS_ORIGINS` | No | Comma-separated allowed origins (default: `*`) |
| `PORT` | No | Server port (default: `7860`) |

Set these as **Secrets** in your HuggingFace Space settings.

## Local Development

```bash
# Create .env file
echo "NVIDIA_API_KEY=your_key_here" > .env

# Install dependencies
pip install -r requirements.txt

# Run
uvicorn main:app --host 0.0.0.0 --port 7860
```

## Docker

```bash
docker build -t anemisense-backend .
docker run -p 7860:7860 -e NVIDIA_API_KEY=your_key anemisense-backend
```
