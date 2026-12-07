FROM python:3.12-slim
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir fastapi==0.115.6 uvicorn==0.34.0
COPY app app
COPY pathways pathways
COPY sources sources
ENV APP_DB=/srv/data/pathways.sqlite3
# Re-import on every start: pages are validated first, and a bad page leaves the old data in place.
CMD python -m app.importer || true; uvicorn app.main:app --host 0.0.0.0 --port 8000
