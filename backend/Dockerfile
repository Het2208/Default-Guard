FROM python:3.11-slim

WORKDIR /app

# Install system dependencies for psycopg2 and building libraries
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend app and model
COPY backend/ ./backend/
COPY balanced_random_forest.pkl ./balanced_random_forest.pkl

ENV PYTHONPATH="/app"
ENV MODEL_PATH="/app/balanced_random_forest.pkl"
ENV PORT=8000

EXPOSE 8000

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
