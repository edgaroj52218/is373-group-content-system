FROM python:3.12-slim
WORKDIR /srv
COPY requirements.txt .
RUN pip install --no-cache-dir fastapi==0.115.6 uvicorn==0.34.0
COPY app app
COPY pathways pathways
COPY sources sources
COPY career-pathway/frontend career-pathway/frontend
ENV APP_DB=/srv/data/pathways.sqlite3
# --no-access-log: don't keep students' search text in server logs (Edgar's privacy note).
# Re-import on every start: pages are validated first, and a bad page leaves the old data in place.
CMD python -m app.importer || true; uvicorn app.main:app --host 0.0.0.0 --port 8000 --no-access-log
