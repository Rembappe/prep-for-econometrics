// 掲示板の読み書き（Vercel の Node.js 関数）
// GET  /api/posts?board=general            → 表示中の投稿一覧
// POST /api/posts {board, parent_id, nickname, body, website}
//
// Vercel の環境変数：PFT_DB_URL, PFT_DB_KEY, PFT_IP_SALT

const crypto = require('crypto');

// 書き込める掲示板。巻を足したらここにも1行足す
const BOARDS = ['general', 'econometrics-vol1', 'econometrics-v1', 'macroeconomics-vol2'];

const MAX_BODY = 1000;
const MAX_NICK = 20;
const MIN_INTERVAL_SEC = 30;   // 同じ人の連続投稿の間隔
const MAX_PER_DAY = 20;        // 同じ人の1日の投稿数

function env() {
  const url = (process.env.PFT_DB_URL || process.env.SUPABASE_URL || '').trim();
  const key = (process.env.PFT_DB_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return url && key ? { url: url.replace(/\/$/, ''), key } : null;
}

function ipHash(req) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  return crypto.createHash('sha256').update((process.env.PFT_IP_SALT || process.env.IP_SALT || 'prep-for-tests') + ip).digest('hex').slice(0, 32);
}

async function sb(cfg, path, opts = {}) {
  const r = await fetch(`${cfg.url}/rest/v1/${path}`, {
    ...opts,
    headers: {
      apikey: cfg.key,
      // 旧形式の鍵（eyJ…で始まる service_role）のときだけ Authorization も付ける
      ...(cfg.key.startsWith('eyJ') ? { Authorization: `Bearer ${cfg.key}` } : {}),
      'Content-Type': 'application/json',
      ...(opts.headers || {}),
    },
  });
  const text = await r.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!r.ok) throw new Error(`supabase ${r.status}: ${text.slice(0, 200)}`);
  return data;
}

function clean(s, max) {
  return String(s ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .slice(0, max);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const cfg = env();
  if (!cfg) return res.status(503).json({ error: 'not_configured' });

  try {
    if (req.method === 'GET') {
      const board = String(req.query.board || '');
      if (!BOARDS.includes(board)) return res.status(400).json({ error: 'bad_board' });
      const rows = await sb(cfg,
        `posts?board=eq.${encodeURIComponent(board)}&hidden=eq.false` +
        `&select=id,parent_id,nickname,body,created_at&order=created_at.desc&limit=500`);
      return res.status(200).json({ posts: rows });
    }

    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (b.website) return res.status(200).json({ ok: true }); // 機械的な投稿よけ（人には見えない欄）
      const board = String(b.board || '');
      if (!BOARDS.includes(board)) return res.status(400).json({ error: 'bad_board' });
      const body = clean(b.body, MAX_BODY);
      const nickname = clean(b.nickname, MAX_NICK).replace(/\n/g, ' ') || '名無しさん';
      if (!body) return res.status(400).json({ error: 'empty' });
      if ((body.match(/https?:\/\//g) || []).length > 2) return res.status(400).json({ error: 'too_many_links' });

      let parent_id = null;
      if (b.parent_id != null && b.parent_id !== '') {
        parent_id = Number(b.parent_id);
        if (!Number.isInteger(parent_id)) return res.status(400).json({ error: 'bad_parent' });
        const p = await sb(cfg, `posts?id=eq.${parent_id}&select=id,board,parent_id,hidden`);
        if (!p.length || p[0].board !== board || p[0].parent_id !== null || p[0].hidden) {
          return res.status(400).json({ error: 'bad_parent' });
        }
      }

      const ih = ipHash(req);
      const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
      const mine = await sb(cfg,
        `posts?ip_hash=eq.${ih}&created_at=gte.${encodeURIComponent(since)}&select=created_at&order=created_at.desc&limit=${MAX_PER_DAY}`);
      if (mine.length >= MAX_PER_DAY) return res.status(429).json({ error: 'daily_limit' });
      if (mine.length && Date.now() - new Date(mine[0].created_at).getTime() < MIN_INTERVAL_SEC * 1000) {
        return res.status(429).json({ error: 'too_fast' });
      }

      const row = await sb(cfg, 'posts?select=id,parent_id,nickname,body,created_at', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ board, parent_id, nickname, body, ip_hash: ih }),
      });
      const { id, nickname: n, body: t, created_at, parent_id: pid } = row[0];
      return res.status(201).json({ post: { id, parent_id: pid, nickname: n, body: t, created_at } });
    }

    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
