// Cloudflare Pages Function for API Endpoints (/api/weddings)
// Full Serverless REST API backed by Cloudflare D1 SQLite (Auto-creates tables)

const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store"
};

let schemaInitialized = false;

async function ensureSchema(db) {
  if (schemaInitialized) return;
  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS weddings (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'published',
        data_json TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_weddings_slug ON weddings(slug)`),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS wedding_assets (
        asset_id TEXT NOT NULL,
        wedding_id TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        chunk_index INTEGER NOT NULL DEFAULT 0,
        total_chunks INTEGER NOT NULL DEFAULT 1,
        data_b64 TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (asset_id, chunk_index)
      )
    `),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_assets_wedding ON wedding_assets(wedding_id)`)
  ]);
  schemaInitialized = true;
}

function base64ToUint8Array(b64) {
  const binStr = atob(b64);
  const len = binStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binStr.charCodeAt(i);
  }
  return bytes;
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: JSON_HEADERS });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const slug = url.searchParams.get("slug");
  const assetId = url.searchParams.get("asset");
  const health = url.searchParams.get("health");
  const db = context.env && context.env.DB ? context.env.DB : null;

  if (health) {
    let dbReady = false;
    if (db) {
      try {
        await ensureSchema(db);
        dbReady = true;
      } catch (e) {
        console.error("D1 health error:", e);
      }
    }
    return new Response(JSON.stringify({
      status: "ok",
      dbConnected: dbReady,
      message: dbReady
        ? "Cloudflare D1 Database Connected"
        : "D1 database binding (DB) not configured yet"
    }), { headers: JSON_HEADERS });
  }

  if (!db) {
    return new Response(JSON.stringify({
      status: "ok",
      dbConnected: false,
      message: "SuSoft Wedding Cloudflare Serverless Function is active (no DB binding)"
    }), { headers: JSON_HEADERS });
  }

  try {
    await ensureSchema(db);

    // 1. Serve Binary Media Asset (Photos / Audio) with HTTP Range support for iOS Safari
    if (assetId) {
      const rows = await db.prepare(
        "SELECT mime_type, chunk_index, data_b64 FROM wedding_assets WHERE asset_id = ? ORDER BY chunk_index ASC"
      ).bind(assetId).all();

      const results = rows.results || [];
      if (results.length === 0) {
        return new Response("Asset not found", { status: 404 });
      }

      const mimeType = results[0].mime_type || "application/octet-stream";
      const chunks = results.map(r => base64ToUint8Array(r.data_b64));
      const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
      const fullBytes = new Uint8Array(totalLen);
      let offset = 0;
      for (const chunk of chunks) {
        fullBytes.set(chunk, offset);
        offset += chunk.length;
      }

      const rangeHeader = context.request.headers.get("Range");
      if (rangeHeader) {
        const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
        if (match) {
          const start = parseInt(match[1], 10);
          const end = match[2] ? Math.min(parseInt(match[2], 10), totalLen - 1) : totalLen - 1;
          if (start >= totalLen || start > end) {
            return new Response(null, {
              status: 416,
              headers: { "Content-Range": `bytes */${totalLen}` }
            });
          }
          const slice = fullBytes.slice(start, end + 1);
          return new Response(slice, {
            status: 206,
            headers: {
              "Content-Type": mimeType,
              "Content-Range": `bytes ${start}-${end}/${totalLen}`,
              "Content-Length": String(slice.length),
              "Accept-Ranges": "bytes",
              "Cache-Control": "public, max-age=31536000, immutable",
              "Access-Control-Allow-Origin": "*"
            }
          });
        }
      }

      return new Response(fullBytes, {
        status: 200,
        headers: {
          "Content-Type": mimeType,
          "Content-Length": String(totalLen),
          "Accept-Ranges": "bytes",
          "Cache-Control": "public, max-age=31536000, immutable",
          "Access-Control-Allow-Origin": "*"
        }
      });
    }

    // 2. Get Single Wedding by Slug
    if (slug) {
      const cleanSlug = slug.trim().toLowerCase();
      const row = await db.prepare(
        "SELECT data_json FROM weddings WHERE LOWER(slug) = ?"
      ).bind(cleanSlug).first();

      if (!row) {
        return new Response(JSON.stringify({ error: "Wedding not found", dbConnected: true }), {
          status: 404,
          headers: JSON_HEADERS
        });
      }

      return new Response(row.data_json, { headers: JSON_HEADERS });
    }

    // 3. List All Weddings
    const results = await db.prepare(
      "SELECT data_json FROM weddings ORDER BY updated_at DESC"
    ).all();
    const list = (results.results || []).map(r => JSON.parse(r.data_json));
    return new Response(JSON.stringify({ dbConnected: true, weddings: list }), {
      headers: JSON_HEADERS
    });
  } catch (e) {
    console.error("D1 GET Error:", e);
    return new Response(JSON.stringify({ error: e.message, dbConnected: false }), {
      status: 500,
      headers: JSON_HEADERS
    });
  }
}

export async function onRequestPost(context) {
  const url = new URL(context.request.url);
  const action = url.searchParams.get("action") || "save";
  const db = context.env && context.env.DB ? context.env.DB : null;

  if (!db) {
    return new Response(JSON.stringify({
      success: false,
      dbConnected: false,
      error: "Cloudflare D1 database (DB) is not bound"
    }), { status: 503, headers: JSON_HEADERS });
  }

  try {
    await ensureSchema(db);
    const payload = await context.request.json();

    // 1. Upload Media Chunk
    if (action === "upload_asset") {
      const { assetId, weddingId, mimeType, chunkIndex, totalChunks, dataB64 } = payload;
      if (!assetId || !dataB64) {
        return new Response(JSON.stringify({ error: "Missing asset payload" }), {
          status: 400,
          headers: JSON_HEADERS
        });
      }
      await db.prepare(
        `INSERT INTO wedding_assets (asset_id, wedding_id, mime_type, chunk_index, total_chunks, data_b64)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(asset_id, chunk_index) DO UPDATE SET
           mime_type = excluded.mime_type,
           total_chunks = excluded.total_chunks,
           data_b64 = excluded.data_b64`
      ).bind(
        assetId,
        weddingId || "shared",
        mimeType || "application/octet-stream",
        Number(chunkIndex || 0),
        Number(totalChunks || 1),
        dataB64
      ).run();

      return new Response(JSON.stringify({ success: true, assetId }), { headers: JSON_HEADERS });
    }

    // 2. Record Visitor View
    if (action === "view") {
      const cleanSlug = (payload.slug || "").trim().toLowerCase();
      if (!cleanSlug) {
        return new Response(JSON.stringify({ success: false }), { headers: JSON_HEADERS });
      }
      const row = await db.prepare(
        "SELECT id, data_json FROM weddings WHERE LOWER(slug) = ?"
      ).bind(cleanSlug).first();

      if (!row) {
        return new Response(JSON.stringify({ success: false, notFound: true }), { headers: JSON_HEADERS });
      }

      const wedding = JSON.parse(row.data_json);
      wedding.views = (wedding.views || 0) + 1;
      wedding.viewers = Array.isArray(wedding.viewers) ? wedding.viewers : [];
      const now = new Date();
      const timeStr = now.toLocaleDateString("gu-IN", { timeZone: "Asia/Kolkata" }) + " " +
        now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });

      wedding.viewers.unshift({
        name: payload.guestName || "સામાન્ય મુલાકાતી (Guest)",
        time: timeStr,
        timestamp: Date.now()
      });
      if (wedding.viewers.length > 100) wedding.viewers = wedding.viewers.slice(0, 100);

      await db.prepare(
        "UPDATE weddings SET data_json = ? WHERE id = ?"
      ).bind(JSON.stringify(wedding), row.id).run();

      return new Response(JSON.stringify({ success: true, views: wedding.views }), { headers: JSON_HEADERS });
    }

    // 3. Save / Update Wedding
    const cleanSlug = (payload.slug || "").trim().toLowerCase().replace(/[^a-z0-9\-]/g, "-");
    if (!payload.id || !cleanSlug) {
      return new Response(JSON.stringify({ error: "Missing wedding id or slug" }), {
        status: 400,
        headers: JSON_HEADERS
      });
    }
    payload.slug = cleanSlug;

    // Check slug conflict with another record
    const clash = await db.prepare(
      "SELECT id FROM weddings WHERE LOWER(slug) = ? AND id != ?"
    ).bind(cleanSlug, payload.id).first();

    if (clash) {
      return new Response(JSON.stringify({
        error: `આ URL (slug) '${cleanSlug}' પહેલેથી બીજા લગ્ન માટે વપરાયેલ છે. કૃપા કરીને અલગ slug લખો.`
      }), { status: 409, headers: JSON_HEADERS });
    }

    await db.prepare(
      `INSERT INTO weddings (id, slug, title, status, data_json, updated_at)
       VALUES (?, ?, ?, ?, ?, datetime('now'))
       ON CONFLICT(id) DO UPDATE SET
         slug = excluded.slug,
         title = excluded.title,
         status = excluded.status,
         data_json = excluded.data_json,
         updated_at = datetime('now')`
    ).bind(
      payload.id,
      cleanSlug,
      payload.title || "શુભ લગ્ન",
      payload.status || "published",
      JSON.stringify(payload)
    ).run();

    return new Response(JSON.stringify({ success: true, dbConnected: true, id: payload.id, slug: cleanSlug }), {
      headers: JSON_HEADERS
    });
  } catch (err) {
    console.error("D1 POST Error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }
}

export async function onRequestDelete(context) {
  const url = new URL(context.request.url);
  const id = url.searchParams.get("id");
  const db = context.env && context.env.DB ? context.env.DB : null;

  if (!db) {
    return new Response(JSON.stringify({ success: false, dbConnected: false }), {
      status: 503,
      headers: JSON_HEADERS
    });
  }

  try {
    await ensureSchema(db);
    if (!id) {
      return new Response(JSON.stringify({ error: "Missing id" }), {
        status: 400,
        headers: JSON_HEADERS
      });
    }

    await db.batch([
      db.prepare("DELETE FROM weddings WHERE id = ?").bind(id),
      db.prepare("DELETE FROM wedding_assets WHERE wedding_id = ?").bind(id)
    ]);

    return new Response(JSON.stringify({ success: true }), { headers: JSON_HEADERS });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: JSON_HEADERS
    });
  }
}
