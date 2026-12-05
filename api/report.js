// 通報：POST /api/report {id}
// 3人以上が通報した投稿は、データベース側（report_post 関数）で自動的に非表示になる

const crypto = require('crypto');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = (process.env.PFT_DB_URL || process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = (process.env.PFT_DB_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return res.status(503).json({ error: 'not_configured' });
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ error: 'method' }); }

  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const id = Number(b.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'bad_id' });
    const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
    const iph = crypto.createHash('sha256').update((process.env.PFT_IP_SALT || process.env.IP_SALT || 'prep-for-tests') + ip).digest('hex').slice(0, 32);
    const r = await fetch(`${url}/rest/v1/rpc/report_post`, {
      method: 'POST',
      headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}), 'Content-Type': 'application/json' },
      body: JSON.stringify({ pid: id, iph }),
    });
    if (!r.ok) throw new Error(`supabase ${r.status}: ${(await r.text()).slice(0, 200)}`);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
};
