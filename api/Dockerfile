FROM python:3.12-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    git gcc libpq-dev curl \
    && rm -rf /var/lib/apt/lists/*

RUN git clone --depth 1 https://github.com/survivor-ligamx/ligamx-api.git /app

WORKDIR /app

RUN pip install --no-cache-dir -r requirements.txt

COPY startup.sh /startup.sh
RUN chmod +x /startup.sh

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

CMD ["/startup.sh"]
