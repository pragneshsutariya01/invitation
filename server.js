const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const ASSETS_DIR = path.join(DATA_DIR, 'assets');
const DB_FILE = path.join(DATA_DIR, 'weddings.json');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(ASSETS_DIR)) fs.mkdirSync(ASSETS_DIR, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg'
};

function readLocalDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (e) {}
  return [];
}

function writeLocalDb(list) {
  fs.writeFileSync(DB_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

async function handleApiRequest(req, res, parsedUrl) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const params = parsedUrl.searchParams;

  if (req.method === 'GET') {
    if (params.get('health')) {
      return sendJson(res, 200, { status: 'ok', dbConnected: true, message: 'Local Node DB Connected' });
    }

    const assetId = params.get('asset');
    if (assetId) {
      const safeId = assetId.replace(/[^a-zA-Z0-9_\-\.]/g, '');
      const metaPath = path.join(ASSETS_DIR, `${safeId}.json`);
      const binPath = path.join(ASSETS_DIR, `${safeId}.bin`);
      if (!fs.existsSync(metaPath) || !fs.existsSync(binPath)) {
        res.writeHead(404);
        res.end('Asset not found');
        return;
      }
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
      const fullBytes = fs.readFileSync(binPath);
      const totalLen = fullBytes.length;
      const rangeHeader = req.headers.range;

      if (rangeHeader) {
        const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
        if (match) {
          const start = parseInt(match[1], 10);
          const end = match[2] ? Math.min(parseInt(match[2], 10), totalLen - 1) : totalLen - 1;
          const slice = fullBytes.subarray(start, end + 1);
          res.writeHead(206, {
            'Content-Type': meta.mimeType || 'application/octet-stream',
            'Content-Range': `bytes ${start}-${end}/${totalLen}`,
            'Content-Length': slice.length,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'public, max-age=31536000'
          });
          res.end(slice);
          return;
        }
      }

      res.writeHead(200, {
        'Content-Type': meta.mimeType || 'application/octet-stream',
        'Content-Length': totalLen,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=31536000'
      });
      res.end(fullBytes);
      return;
    }

    const list = readLocalDb();
    const slug = params.get('slug');
    if (slug) {
      const cleanSlug = slug.trim().toLowerCase();
      const found = list.find(w => (w.slug || '').trim().toLowerCase() === cleanSlug);
      if (!found) {
        return sendJson(res, 404, { error: 'Wedding not found', dbConnected: true });
      }
      return sendJson(res, 200, found);
    }

    return sendJson(res, 200, { dbConnected: true, weddings: list });
  }

  if (req.method === 'POST') {
    try {
      const payload = await readJsonBody(req);
      const action = params.get('action') || 'save';

      if (action === 'upload_asset') {
        const { assetId, mimeType, chunkIndex, totalChunks, dataB64 } = payload;
        const safeId = (assetId || '').replace(/[^a-zA-Z0-9_\-\.]/g, '');
        if (!safeId || !dataB64) return sendJson(res, 400, { error: 'Missing asset payload' });

        const metaPath = path.join(ASSETS_DIR, `${safeId}.json`);
        const binPath = path.join(ASSETS_DIR, `${safeId}.bin`);
        const chunkBuf = Buffer.from(dataB64, 'base64');
        if (Number(chunkIndex) === 0) {
          fs.writeFileSync(binPath, chunkBuf);
          fs.writeFileSync(metaPath, JSON.stringify({ mimeType: mimeType || 'application/octet-stream', totalChunks }));
        } else {
          fs.appendFileSync(binPath, chunkBuf);
        }
        return sendJson(res, 200, { success: true, assetId: safeId });
      }

      if (action === 'view') {
        const cleanSlug = (payload.slug || '').trim().toLowerCase();
        const list = readLocalDb();
        const target = list.find(w => (w.slug || '').trim().toLowerCase() === cleanSlug);
        if (!target) return sendJson(res, 200, { success: false, notFound: true });

        target.views = (target.views || 0) + 1;
        target.viewers = target.viewers || [];
        const now = new Date();
        const timeStr = now.toLocaleDateString('gu-IN', { timeZone: 'Asia/Kolkata' }) + ' ' +
          now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
        target.viewers.unshift({
          name: payload.guestName || 'સામાન્ય મુલાકાતી (Guest)',
          time: timeStr,
          timestamp: Date.now()
        });
        if (target.viewers.length > 100) target.viewers = target.viewers.slice(0, 100);
        writeLocalDb(list);
        return sendJson(res, 200, { success: true, views: target.views });
      }

      // Save / update wedding
      const cleanSlug = (payload.slug || '').trim().toLowerCase().replace(/[^a-z0-9\-]/g, '-');
      if (!payload.id || !cleanSlug) return sendJson(res, 400, { error: 'Missing id or slug' });
      payload.slug = cleanSlug;

      const list = readLocalDb();
      const clash = list.find(w => (w.slug || '').toLowerCase() === cleanSlug && w.id !== payload.id);
      if (clash) {
        return sendJson(res, 409, { error: `આ URL (slug) '${cleanSlug}' પહેલેથી બીજા લગ્ન માટે વપરાયેલ છે.` });
      }

      const idx = list.findIndex(w => w.id === payload.id);
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...payload };
      } else {
        list.unshift(payload);
      }
      writeLocalDb(list);
      return sendJson(res, 200, { success: true, dbConnected: true, id: payload.id, slug: cleanSlug });
    } catch (e) {
      return sendJson(res, 400, { error: e.message });
    }
  }

  if (req.method === 'DELETE') {
    const id = params.get('id');
    const list = readLocalDb().filter(w => w.id !== id);
    writeLocalDb(list);
    return sendJson(res, 200, { success: true });
  }

  return sendJson(res, 405, { error: 'Method not allowed' });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
  let pathname = parsedUrl.pathname;

  if (pathname === '/api/weddings') {
    handleApiRequest(req, res, parsedUrl);
    return;
  }

  // Route /wedding/:slug to index.html
  if (pathname.startsWith('/wedding/')) {
    pathname = '/index.html';
  }

  if (pathname === '/') {
    pathname = '/index.html';
  }

  let filePath = path.join(PUBLIC_DIR, pathname);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Server Internal Error');
        return;
      }

      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content);
    });
  });
});

server.listen(PORT, () => {
  console.log(`SuSoft Wedding Local Server running at http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT}/index.html to view Wedding Invitation`);
  console.log(`Open http://localhost:${PORT}/admin.html to view Admin Panel`);
});
