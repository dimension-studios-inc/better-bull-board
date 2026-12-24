# A new major does not read the data of the previous one: see docs/kubernetes.md.
FROM postgres:19.0-trixie

RUN apt-get update \
  && apt-get install -y --no-install-recommends postgresql-19-pg-uuidv7 \
  && rm -rf /var/lib/apt/lists/*
