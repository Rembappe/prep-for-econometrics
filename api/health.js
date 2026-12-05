// 掲示板の設定確認用：GET /api/health
// 鍵そのものは表示しない（種類と長さだけ）

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = (process.env.PFT_DB_URL || process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = (process.env.PFT_DB_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const kind = !key ? 'なし'
    : key.startsWith('sb_secret_') ? 'secret（正しい種類）'
    : key.startsWith('sb_publishable_') ? 'publishable（公開用：これは違う）'
    : key.startsWith('eyJ') ? '旧形式のJWT（service_role なら可、anon なら違う）'
    : 'その他（コピーミスの可能性）';
  const out = {
    url_set: !!url,
    url_looks_ok: /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url),
    key_kind: kind,
    key_length: key.length,
    key_has_space_or_newline: /\s/.test(process.env.PFT_DB_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || ''),
    salt_set: !!(process.env.PFT_IP_SALT || process.env.IP_SALT),
  };
  if (url && key) {
    try {
      const r = await fetch(`${url}/rest/v1/posts?select=id&limit=1`, {
        headers: { apikey: key, ...(key.startsWith('eyJ') ? { Authorization: `Bearer ${key}` } : {}) },
      });
      out.db_status = r.status;
      out.db_message = r.ok ? 'OK（表も鍵も正常）' : (await r.text()).slice(0, 200);
    } catch (e) {
      out.db_status = 'error';
      out.db_message = String(e.message || e).slice(0, 200);
    }
  }
  res.status(200).json(out);
};
