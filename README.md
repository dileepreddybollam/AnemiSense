# AnemiSense — AI-Powered Anemia Detection

<p align="center">
  <strong>Screen for anemia from your eye in seconds — no blood test needed.</strong>
</p>

AnemiSense uses a MobileNetV2 deep learning model to analyze the conjunctiva (inner eyelid tissue) from a photo of your eye and screen for signs of anemia with **94% accuracy**.

---

## Features

- **Camera-first UX** — Open your camera, align your eye, and capture
- **AI-powered detection** — MobileNetV2 analyzes conjunctiva pallor
- **ROI extraction** — MediaPipe Face Landmarker auto-crops the eye region
- **Ablation study** — Color channel analysis (RGB mean ± std) with probability breakdown
- **Health chatbot** — NVIDIA NIM-powered assistant with full medical context
- **Input guardrails** — Prompt injection protection, topic restriction, message limits
- **Privacy-first** — Images are processed and discarded, nothing stored

## Architecture

```
┌──────────────────┐       POST /predict       ┌───────────────────────┐
│                  │ ──────────────────────────▶│                       │
│   Frontend       │                            │   Backend (FastAPI)   │
│   (Astro + React)│◀──────────────────────────│                       │
│                  │   JSON result + ROI        │  ┌─────────────────┐  │
│                  │                            │  │ MediaPipe Face  │  │
│                  │       POST /chat (SSE)     │  │ Landmarker      │  │
│                  │ ──────────────────────────▶│  └────────┬────────┘  │
│                  │◀──────────────────────────│           │            │
│                  │   Streaming response       │  ┌────────▼────────┐  │
└──────────────────┘                            │  │ MobileNetV2     │  │
                                                │  │ (94% accuracy)  │  │
                                                │  └─────────────────┘  │
                                                │                       │
                                                │  ┌─────────────────┐  │
                                                │  │ NVIDIA NIM      │  │
                                                │  │ Step 3.7 Flash  │  │
                                                │  └─────────────────┘  │
                                                └───────────────────────┘
```

## Project Structure

```
├── frontend/              # Astro + React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Hero.tsx
│   │   │   ├── HowItWorks.tsx
│   │   │   ├── About.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── DetectionUploader.tsx
│   │   │   ├── CameraCapture.tsx
│   │   │   └── InlineChat.tsx
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── styles/
│   ├── package.json
│   └── astro.config.mjs
│
├── backend/               # FastAPI + ML backend
│   ├── main.py            # API server
│   ├── inference.py       # MobileNetV2 model loading & prediction
│   ├── roi_extractor.py   # MediaPipe conjunctiva extraction
│   ├── MobileNet_model94.h5
│   ├── face_landmarker.task
│   ├── Dockerfile
│   ├── requirements.txt
│   └── README.md          # HuggingFace Spaces config
│
└── README.md              # This file
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Astro 6 + React 19 + Tailwind CSS 4 |
| UI | Framer Motion + Phosphor Icons |
| Backend | FastAPI + Uvicorn |
| ML Model | TensorFlow / Keras — MobileNetV2 |
| ROI Detection | MediaPipe Face Landmarker |
| Chatbot | NVIDIA NIM — Step 3.7 Flash |
| Deployment | HuggingFace Spaces (Docker) |

## Environment Variables

### Backend
| Variable | Required | Description |
|----------|----------|-------------|
| `NVIDIA_API_KEY` | Yes | NVIDIA NIM API key for chatbot |
| `CORS_ORIGINS` | No | Comma-separated allowed origins (default: `*`) |

### Frontend
| Variable | Required | Description |
|----------|----------|-------------|
| `PUBLIC_API_URL` | Yes | Backend API URL (e.g. `https://dileepreddyb-anemisense-backend.hf.space`) |

## Getting Started

### Backend

```bash
cd backend
pip install -r requirements.txt
echo "NVIDIA_API_KEY=your_key" > .env
uvicorn main:app --host 0.0.0.0 --port 7860
```

### Frontend

```bash
cd frontend
npm install
echo "PUBLIC_API_URL=http://localhost:7860" > .env
npm run dev
```

## Deployment

- **Backend** → HuggingFace Spaces (Docker SDK) at `dileepreddyb/AnemiSense-backend`
- **Frontend** → Static hosting (Vercel / Netlify / GitHub Pages)

## Medical Disclaimer

> AnemiSense is a **screening tool**, not a medical diagnosis. Always consult a healthcare professional for definitive evaluation and treatment. The AI model analyzes conjunctiva pallor as one indicator — a complete blood count (CBC) test is the gold standard for anemia diagnosis.

