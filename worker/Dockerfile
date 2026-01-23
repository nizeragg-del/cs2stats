FROM python:3.10-slim

# Install system dependencies for awpy and psycopg2
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV TEMP_STORAGE_PATH=/tmp/demos

# Run the worker
CMD ["python", "main.py"]
