-- Starter PostgreSQL schema for the Next.js full-stack template.
-- Run manually against your database or mount via docker-compose.

CREATE TABLE IF NOT EXISTS learning_items (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  xml_payload TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_learning_items_created_at
  ON learning_items (created_at DESC);

INSERT INTO learning_items (slug, title, summary, xml_payload)
VALUES (
  'welcome-ssr-xml',
  'SSR + XML Starter Document',
  'Sample record stored in PostgreSQL and rendered as XML into the DOM.',
  '<item id="1" status="active"><title>SSR + XML Starter Document</title><source>postgresql</source></item>'
)
ON CONFLICT (slug) DO NOTHING;
