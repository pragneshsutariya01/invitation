-- Cloudflare D1 SQLite Schema for SuSoft Wedding Invitations

CREATE TABLE IF NOT EXISTS weddings (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    data_json TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_weddings_slug ON weddings(slug);

-- Chunked media assets (photos / audio) so every D1 row stays safely under 2MB
CREATE TABLE IF NOT EXISTS wedding_assets (
    asset_id TEXT NOT NULL,
    wedding_id TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    chunk_index INTEGER NOT NULL DEFAULT 0,
    total_chunks INTEGER NOT NULL DEFAULT 1,
    data_b64 TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (asset_id, chunk_index)
);

CREATE INDEX IF NOT EXISTS idx_assets_wedding ON wedding_assets(wedding_id);
