FROM python:3.12-slim
WORKDIR /app
ENV DATA_DIR=/app/data HOST=0.0.0.0 PORT=8000 PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && mkdir -p /app/data/uploads
COPY . .
EXPOSE 8000
CMD ["python", "app.py"]
