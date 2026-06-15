FROM python:3.11-slim

# System deps for OpenCV headless and mediapipe
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgl1 \
    libglib2.0-0 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# HuggingFace Spaces requires port 7860
ENV PORT=7860

WORKDIR /app

# Copy requirements first for Docker cache
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy application code and model weights
COPY . .

# Download face_landmarker.task if not present (cached in image)
RUN python -c "from roi_extractor import _get_landmarker; _get_landmarker('/app')" || true

EXPOSE 7860

# HuggingFace Spaces health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s \
    CMD curl -f http://localhost:7860/docs || exit 1

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
