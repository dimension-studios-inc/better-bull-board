# The major must match the data directory: another one refuses to start on it.
FROM postgres:17.12-trixie

RUN apt-get update \
  && apt-get install -y --no-install-recommends postgresql-17-pg-uuidv7 \
  && rm -rf /var/lib/apt/lists/*
