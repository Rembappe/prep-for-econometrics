// Cloudflare Workers の入口
// /api/* は api/ フォルダの関数（Vercel 用に書いたものをそのまま）に渡し、それ以外は静的ファイルを返す。
// 環境変数（Cloudflare の Settings → Variables and Secrets）：PFT_DB_URL, PFT_DB_KEY, PFT_IP_SALT

import posts from '../api/posts.js';
import report from '../api/report.js';
import health from '../api/health.js';

const ROUTES = { '/api/posts': posts, '/api/report': report, '/api/health': health };

// Vercel の (req, res) の形に合わせる小さな変換
async function runVercelHandler(handler, request) {
  const url = new URL(request.url);
  const headers = Object.fromEntries(request.headers);
  headers['x-forwarded-for'] = request.headers.get('cf-connecting-ip') || headers['x-forwarded-for'] || '';
  let body = undefined;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const text = await request.text();
    try { body = text ? JSON.parse(text) : {}; } catch { body = text; }
  }
  const req = { method: request.method, headers, query: Object.fromEntries(url.searchParams), body, socket: {} };

  let status = 200;
  const outHeaders = new Headers();
  let payload = null;
  const res = {
    setHeader(k, v) { outHeaders.set(k, v); return res; },
    status(s) { status = s; return res; },
    json(obj) { outHeaders.set('Content-Type', 'application/json; charset=utf-8'); payload = JSON.stringify(obj); return res; },
  };
  try {
    await handler(req, res);
  } catch (e) {
    console.error(e);
    status = 500;
    outHeaders.set('Content-Type', 'application/json; charset=utf-8');
    payload = JSON.stringify({ error: 'server' });
  }
  return new Response(payload, { status, headers: outHeaders });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    const handler = ROUTES[pathname.replace(/\/$/, '')];
    if (handler) return runVercelHandler(handler, request);
    if (pathname.startsWith('/api/')) return new Response('{"error":"not_found"}', { status: 404, headers: { 'Content-Type': 'application/json' } });
    return env.ASSETS.fetch(request);
  },
};
