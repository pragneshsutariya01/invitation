// Cloudflare Pages Function for API Endpoints (/api/weddings)
// Provides Serverless Edge REST API backed by D1 SQLite or Seed Data

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const slug = url.searchParams.get("slug");

  // In production with Cloudflare D1 binding:
  // const db = context.env.DB;
  // If database is bound:
  if (context.env && context.env.DB) {
    try {
      if (slug) {
        const stmt = context.env.DB.prepare("SELECT * FROM weddings WHERE slug = ?");
        const wedding = await stmt.bind(slug).first();
        if (!wedding) {
          return new Response(JSON.stringify({ error: "Wedding not found" }), {
            status: 404,
            headers: { "Content-Type": "application/json" }
          });
        }
        return new Response(JSON.stringify(JSON.parse(wedding.data_json)), {
          headers: { "Content-Type": "application/json" }
        });
      } else {
        const stmt = context.env.DB.prepare("SELECT * FROM weddings ORDER BY updated_at DESC");
        const results = await stmt.all();
        const list = (results.results || []).map(r => JSON.parse(r.data_json));
        return new Response(JSON.stringify(list), {
          headers: { "Content-Type": "application/json" }
        });
      }
    } catch (e) {
      console.error("D1 Error:", e);
    }
  }

  // Edge Fallback response
  return new Response(JSON.stringify({ 
    status: "ok", 
    message: "SuSoft Wedding Cloudflare Serverless Function is active" 
  }), {
    headers: { "Content-Type": "application/json" }
  });
}

export async function onRequestPost(context) {
  try {
    const payload = await context.request.json();
    if (context.env && context.env.DB) {
      const stmt = context.env.DB.prepare(
        "INSERT INTO weddings (id, slug, title, status, data_json, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now')) ON CONFLICT(id) DO UPDATE SET title=excluded.title, status=excluded.status, data_json=excluded.data_json, updated_at=datetime('now')"
      );
      await stmt.bind(
        payload.id,
        payload.slug,
        payload.title,
        payload.status,
        JSON.stringify(payload)
      ).run();

      return new Response(JSON.stringify({ success: true, id: payload.id }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ success: true, payload }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}
