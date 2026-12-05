// 掲示板の画面（全体・各巻で共通）
// 使い方：<section class="board" data-board="general"></section> を置いて、このファイルを読み込む
{
const NICK_KEY = 'pft-nickname';
const getNick = () => { try { return localStorage.getItem(NICK_KEY) || ''; } catch { return ''; } };
const setNick = v => { try { localStorage.setItem(NICK_KEY, v); } catch {} };

const ERR = {
  not_configured: '掲示板は準備中です。もうしばらくお待ちください。',
  too_fast: '続けて投稿するときは、30秒ほど空けてください。',
  daily_limit: '1日に投稿できる回数の上限に達しました。また明日どうぞ。',
  empty: '本文を入力してください。',
  too_many_links: 'リンクは1つの投稿に2つまでです。',
  bad_parent: '返信先の投稿が見つかりませんでした。ページを再読み込みしてください。',
};
const errText = code => ERR[code] || '送信できませんでした。時間をおいてもう一度試してください。';

const el = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  kids.flat().forEach(k => k && e.append(k));
  return e;
};

const fmt = iso => {
  const d = new Date(iso);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

function makeForm(board, parentId, onDone, compact) {
  const nick = el('input', { type: 'text', maxlength: '20', placeholder: '名無しさん', autocomplete: 'nickname' });
  nick.value = getNick();
  const body = el('textarea', { maxlength: '1000', required: '', placeholder: parentId ? '回答や補足を書く' : '質問・相談・教えたいことを書く' });
  const hp = el('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off' });
  const msg = el('span', { class: 'msg', 'aria-live': 'polite' });
  const btn = el('button', { class: 'btn', type: 'submit', text: parentId ? '返信する' : '投稿する' });
  const uid = Math.random().toString(36).slice(2, 8);
  nick.id = 'nick-' + uid; body.id = 'body-' + uid;
  const form = el('form', { class: compact ? 'reply-form' : '' },
    el('label', { for: nick.id, text: 'ニックネーム（空欄なら「名無しさん」）' }), nick,
    el('label', { for: body.id, text: parentId ? '返信' : '本文（1000字まで）' }), body,
    el('div', { class: 'hp', 'aria-hidden': 'true' }, hp),
    el('div', { class: 'row' }, btn, msg));
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (!body.value.trim()) { msg.textContent = ERR.empty; return; }
    btn.disabled = true; msg.textContent = '送信中…';
    try {
      const r = await fetch('/api/posts', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ board, parent_id: parentId, nickname: nick.value, body: body.value, website: hp.value }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { msg.textContent = errText(j.error); return; }
      setNick(nick.value.trim());
      body.value = ''; msg.textContent = '投稿しました。';
      onDone();
    } catch { msg.textContent = errText(); }
    finally { btn.disabled = false; }
  });
  return form;
}

function postView(p, board, reload, isTop) {
  const acts = el('div', { class: 'acts' });
  const wrap = el('article', { class: 'post' },
    el('div', { class: 'head' }, el('span', { class: 'nick', text: p.nickname }), el('time', { datetime: p.created_at, text: fmt(p.created_at) })),
    el('div', { class: 'body', text: p.body }),
    acts);
  if (isTop) {
    let open = null;
    acts.append(el('button', { class: 'link', type: 'button', text: '返信する', onclick: () => {
      if (open) { open.remove(); open = null; return; }
      open = makeForm(board, p.id, reload, true);
      wrap.after(open); open.querySelector('textarea').focus();
    } }));
  }
  let armed = false;
  const rep = el('button', { class: 'link', type: 'button', text: '通報', onclick: async () => {
    if (!armed) { armed = true; rep.textContent = 'もう一度押すと通報します'; rep.classList.add('warn'); return; }
    rep.disabled = true;
    try {
      const r = await fetch('/api/report', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: p.id }) });
      rep.textContent = r.ok ? '通報しました' : '通報できませんでした';
    } catch { rep.textContent = '通報できませんでした'; }
  } });
  acts.append(rep);
  return wrap;
}

async function mount(root) {
  const board = root.dataset.board;
  const list = el('div', { class: 'list' });
  const count = el('p', { class: 'count' });
  root.append(
    el('div', { class: 'rules' },
      el('b', { text: '書き込みのルール' }),
      el('ul', {},
        el('li', { text: '人の悪口、個人を特定できる情報（名前・学籍番号・連絡先など）は書かない' }),
        el('li', { text: '先生や同級生を名指しで批判しない' }),
        el('li', { text: '小テスト・試験の実施中に答えを書き込まない' }),
        el('li', { text: 'ルールに反する投稿は「通報」してください。管理者が削除します（3人以上の通報で自動的に非表示）' }))),
    makeForm(board, null, () => load(), false),
    count, list);

  async function load() {
    try {
      const r = await fetch('/api/posts?board=' + encodeURIComponent(board), { cache: 'no-store' });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { list.replaceChildren(el('p', { class: 'empty', text: errText(j.error) })); count.textContent = ''; return; }
      const posts = j.posts || [];
      const tops = posts.filter(p => p.parent_id === null);
      const kids = {};
      posts.filter(p => p.parent_id !== null).forEach(p => (kids[p.parent_id] ||= []).push(p));
      const shown = tops.reduce((n, t) => n + (kids[t.id] || []).length, 0);
      count.textContent = `${tops.length} 件の話題・${shown} 件の返信`;
      if (!tops.length) { list.replaceChildren(el('p', { class: 'empty', text: 'まだ書き込みはありません。最初の質問をどうぞ。' })); return; }
      list.replaceChildren(...tops.map(t => {
        const rs = (kids[t.id] || []).sort((a, b) => a.created_at.localeCompare(b.created_at));
        return el('div', { class: 'thread' },
          postView(t, board, load, true),
          rs.length ? el('div', { class: 'replies' }, rs.map(r => postView(r, board, load, false))) : null);
      }));
    } catch {
      list.replaceChildren(el('p', { class: 'empty', text: errText('not_configured') }));
    }
  }
  load();
}

document.querySelectorAll('section.board[data-board]').forEach(mount);
}
