// 章末の「分かりやすさ」評価欄。「完了にする」を押すと、そのボタンの下に出る。
// 答えなくても完了になる。3以下を選んだ人にだけ「どの節？」「何が？」を聞く。名前は聞かない。
// 使い方：assets/feedback.css と、このファイルを巻のページに読み込む（完了ボタン .donebtn があれば動く）。
// 回答は document の 'pft-feedback' イベントで渡す。保存先への送信は、保存先が決まってから足す。
{
const LOW = 3;   // この点以下のとき、くわしく聞く
const WHAT = ['記号が分からない', '式が飛んでいる', '何のためか分からない', 'その他'];
const VOL = document.body.dataset.notes || location.pathname;
const KEY = 'feedback-' + VOL;
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { saved = {}; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  if (tag === 'button') e.type = 'button';
  return e;
};

// 章の見出しから「どの節？」の選択肢を作る（「解説」の中の小見出し＋例題・練習）
function sections(ch) {
  const heads = [...ch.querySelectorAll('h3,h4')].filter(h => !h.closest('.must,.over,.pr,.ex,.qz'));
  const name = h => h.textContent.replace(/（講義[^）]*）/, '').trim();
  let inKaisetsu = false;
  const hasKaisetsu = heads.some(h => h.tagName === 'H3' && name(h) === '解説');
  const h3s = heads.filter(h => h.tagName === 'H3');
  const pick = !h3s.length ? heads : !hasKaisetsu ? h3s : heads.filter(h => {
    if (h.tagName === 'H3') { inKaisetsu = name(h) === '解説'; return !inKaisetsu; }
    return inKaisetsu;
  });
  return pick.map(name);
}

function options(list, onChange) {
  const box = el('div', 'fbopts');
  list.forEach(t => {
    const b = el('button', '', t);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); onChange(); });
    box.append(b);
  });
  box.values = () => [...box.children].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent);
  return box;
}

function build(btn) {
  const chId = btn.dataset.done, ch = btn.closest('section');
  // 点数を選び直したり、後からくわしく答えたりすると同じ id でもう一度送る。集計では最後の1件を使う
  const id = Math.random().toString(36).slice(2, 12);
  let rating = 0;
  const box = el('div', 'fb'); box.hidden = true;
  box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'この章の分かりやすさ');

  const ask = el('div');
  const scale = el('div', 'fbscale');
  const ends = el('div', 'fbends');
  ends.append(el('span', '', '分かりにくい'), el('span', '', '分かりやすい'));
  const more = el('div', 'fbmore'); more.hidden = true;
  const skip = el('button', 'fbskip', '答えずに閉じる');
  const thanks = el('p', '', '回答ありがとうございます。教材を直すときの参考にします。');
  thanks.hidden = true; thanks.tabIndex = -1;

  const secs = sections(ch);
  const send = el('button', 'fbsend', '送る');
  const where = options(secs, () => {}), what = options(WHAT, () => {});
  if (secs.length) more.append(el('p', 'fbq', 'どの節が分かりにくかったですか？'), el('p', 'fbs', 'いくつでも選べます'), where);
  more.append(el('p', 'fbq', '何が分かりにくかったですか？'), el('p', 'fbs', 'いくつでも選べます'), what, send);

  const emit = () => document.dispatchEvent(new CustomEvent('pft-feedback', { detail: {
    id, volume: VOL, chapter: chId, rating, sections: rating <= LOW ? where.values() : [], reasons: rating <= LOW ? what.values() : [],
  } }));
  const finish = () => { ask.hidden = true; thanks.hidden = false; thanks.focus({ preventScroll: true }); };

  for (let n = 1; n <= 5; n++) {
    const b = el('button', '', String(n));
    b.setAttribute('aria-pressed', 'false');
    b.setAttribute('aria-label', `5段階で${n}`);
    b.addEventListener('click', () => {
      if (rating === n) return;
      rating = n; saved[chId] = n; save();
      [...scale.children].forEach(x => x.setAttribute('aria-pressed', x === b));
      emit();
      if (n <= LOW) { more.hidden = false; skip.hidden = true; } else finish();
    });
    scale.append(b);
  }
  send.addEventListener('click', () => { emit(); finish(); });
  skip.addEventListener('click', () => { box.hidden = true; });

  ask.append(el('p', 'fbq', 'この章の分かりやすさは？'), el('p', 'fbs', '名前は聞きません。答えなくても完了になっています。'), scale, ends, more, skip);
  box.append(ask, thanks);
  btn.after(box);

  btn.addEventListener('click', () => {
    // 完了の切り替え（volume.js など）が終わってから見る
    setTimeout(() => {
      const done = btn.getAttribute('aria-pressed') === 'true';
      box.hidden = !done || !!saved[chId];
    }, 0);
  });
}
document.querySelectorAll('.donebtn').forEach(build);
}
