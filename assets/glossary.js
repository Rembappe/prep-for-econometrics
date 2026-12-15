// 記号・用語の辞書：本文の記号（<i>…</i>）や用語（data-term="キー"）をタップすると、読み方・意味・詳しい説明へのリンクを出す
// 項目の形：キー: [表示, 読み方, 意味, 詳しい説明の見出しid, 図のid（省略可）]
// 計量経済学 vol.1 は下の G を使う。ほかの巻は、このファイルより前に読み込む辞書ファイルで
//   window.PFT_GLOSSARY = {...}; window.PFT_ALIAS = {...}; window.PFT_CTX = [[キー, CSSセレクタ, 置き換え先キー], ...];
// を定義すると、そちらが使われる（docs/教材づくり指示書.md を参照）
{
const BUILTIN = {
  // 第0章
  'n':      ['n', 'エヌ', '標本サイズ。集めたデータの個数（人数）。', 's-pop'],
  'Y_i':    ['Yᵢ', 'ワイ・アイ', 'i 番目の人の Y。大文字は「まだ観測していない、取り直すたびに変わる値」。i は何番目かを表す番号。', 's-pop'],
  'y_i':    ['yᵢ', 'ワイ・アイ（小文字）', 'i 番目の人について、実際に出た数字（観測値）。', 's-pop'],
  'X_i':    ['Xᵢ', 'エックス・アイ', 'i 番目の人の説明変数（例：補習時間）。', 's-reg'],
  'Ȳ':      ['Ȳ', 'ワイバー', 'Y の標本平均。大文字なので「標本を取り直すたびに変わる平均」。', 's-sigma'],
  'ȳ':      ['ȳ', 'ワイバー（小文字）', '今回のデータで実際に計算した標本平均の数字。', 's-sigma'],
  'X̄':      ['X̄', 'エックスバー', 'X の標本平均。', 's-sigma'],
  'SXX':    ['S_XX', 'エス・エックスエックス', 'X の平均からのずれを二乗して全部足したもの。X がどれだけ散らばっているかの合計。', 's-sigma'],
  'μ':      ['μ', 'ミュー', '母平均（期待値）。母集団で決まっている本当の平均で、ふつうは分からない。', 's-e'],
  'σ':      ['σ', 'シグマ', '母標準偏差。本当のばらつき。σ² は分散。', 's-e'],
  'Z':      ['Z', 'ゼット', '標準化した値。中心から標準偏差いくつ分離れているか。N(0, 1) に従う。', 's-norm'],
  'z':      ['z', 'ゼット（小文字）', '標準正規分布 N(0, 1) の横軸の値。Φ(z) は z より左の面積。「z 検定」は統計量を N(0, 1) と比べる検定。', 's-norm'],
  'β_0':    ['β₀', 'ベータゼロ', '真の切片（X = 0 のときの Y の平均）。未知。', 's-reg'],
  'β_1':    ['β₁', 'ベータワン', '真の傾き。X が1増えると Y が平均的にいくつ増えるか。未知。', 's-reg'],
  'hatβ_1': ['β̂₁', 'ベータワン・ハット', 'データから計算した傾き（β₁ の推定値）。ハット ^ は「データから推定したもの」の印。', 's-hat'],
  'hatβ_0': ['β̂₀', 'ベータゼロ・ハット', 'データから計算した切片（β₀ の推定値）。', 's-hat'],
  'U_i':    ['Uᵢ', 'ユー・アイ', '誤差。真の直線からの縦のずれ（体調や個人差など）。見ることはできない。', 's-reg'],
  'ê_i':    ['êᵢ', 'イー・ハット・アイ', '残差。データから引いた OLS 直線からの縦のずれ。計算できる。', 's-reg'],
  'Ŷ_i':    ['Ŷᵢ', 'ワイ・ハット・アイ', '予測値。OLS 直線の上の値 β̂₀ + β̂₁Xᵢ。', 's-reg'],
  // 第5回
  'C':      ['C', 'シー', 'この例だけの記号。同じ会場の全員に同じだけ乗るずれ（会場の暑さなど）。', 'c5-3'],
  'E_i':    ['Eᵢ', 'イー・アイ', 'この例だけの記号。一人ひとり別々のずれ（体調など）。', 'c5-3'],
  // 第6回
  'H_0':    ['H₀', 'エイチゼロ', '帰無仮説。「本当の値はこれだ」といったん仮定する候補。', 'c6-1'],
  'H_1':    ['H₁', 'エイチワン', '対立仮説。H₀ が違う場合（両側検定なら大きい・小さいの両方）。', 'c6-1'],
  'μ_0':    ['μ₀', 'ミューゼロ', '帰無仮説で仮定する候補の値。', 'c6-1'],
  'α':      ['α', 'アルファ', '有意水準。「これより起こりにくければ偶然とは言えない」とする基準（例：5%）。', 'c6-1', 'fv-errors'],
  'z_obs':  ['z_obs', 'ゼット・オブス', '今回のデータで計算した z の値。obs は observed（観測された）の略。', 'c6-2', 'fv-ruler'],
  't_obs':  ['t_obs', 'ティー・オブス', '今回のデータで計算した t の値。obs は observed（観測された）の略。', 'c6-3'],
  's_Y':    ['s_Y', 'エス・ワイ', '標本標準偏差。データの平均からのずれの二乗和を n − 1 で割って平方根をとったもの。σ の見積もり。', 'c6-3'],
  't_q':    ['t_q,ν', 'ティー', 't 分布の分位点。自由度 ν の t 分布で、左側の面積が q になる点（例：t₀.₉₇₅,₁₅ = 2.131）。', 'c6-3'],
  'ν':      ['ν', 'ニュー', '自由度。母平均の検定なら n − 1、傾きの検定なら n − 2。', 'c6-3'],
  'p':      ['p', 'ピー', 'p 値。H₀ が正しいとして取り直したとき、今回以上に極端な値が出る確率。', 'c6-5'],
  // 第7回
  's_U':    ['s_U', 'エス・ユー', '誤差の標準偏差 σ の見積もり。残差の二乗和を n − 2 で割って平方根をとったもの。', 'c7-1'],
  'b_0':    ['b₀', 'ビーゼロ', '傾きの候補の値（帰無仮説 H₀: β₁ = b₀ の b₀）。', 'c7-2'],
  'c':      ['c', 'シー', '臨界値。5% の両側検定なら t₀.₉₇₅,n−2。', 'c7-3'],
  'δ':      ['δ', 'デルタ', '本当の母平均と候補の差が、標本平均のぶれ σ/√n の何個分かを表す値。δ = (μ₁ − μ₀)/(σ/√n)。検出力の計算で使う。', 'c6-7'],
  'c8':     ['c', 'シー', '第8回では「追加の費用」（例：肥料1kgを増やす費用）。第7回までの臨界値 c とは別。', 'ch8'],
  'p8':     ['p', 'ピー', '第8回では「1単位あたりの価格」（例：穀物1kgの値段）。p 値とは別。', 'ch8'],
  'β':      ['β', 'ベータ', '第6回 7 の β(μ₁) は「本当の母平均が μ₁ のときに見逃す（第二種の過誤の）確率」。回帰の傾き β₁ とは別の記号。1 − β が検出力。', 'c6-7'],
  'μ_1':    ['μ₁', 'ミューワン', '検出力の計算で考える「本当の母平均」の値（帰無仮説の候補 μ₀ とは違う値）。', 'c6-7'],
  'F_ν':    ['F_ν(t)', 'エフ・ニュー', 't 分布の累積分布関数。自由度 ν の t 分布で t より左の面積。正規分布の Φ の t 分布版（例：F₉₈(2.00) = 0.975866）。', 'c6-3'],
  'k':      ['k', 'ケー', 'この問題だけの記号。棄却するかどうかの境界（|Ȳ − 45| > k なら棄却）。', 'c6-6'],
  // 第8回
  'm':      ['m(x)', 'エム', '条件付き期待値。X = x の人たちだけで見た Y の平均。曲線でもよい。', 'c8-2'],
  'L':      ['L', 'エル', '線形射影。Y を直線（一次式）で予測するとき、二乗誤差の期待値が一番小さくなる式。', 'c8-2'],
  // 第9回
  'D':      ['D', 'ディー', 'ダミー変数。低い群なら 0、高い群なら 1。', 'c9-2'],
  'β_2':    ['β₂', 'ベータツー', '重回帰の、もう一方の説明変数の係数。ダミーなら「同じ時間で群が違うときの予測値の差」。', 'c9-2', 'fv-beta2'],
  'μ_Y1':   ['μ_Y1', 'ミュー・ワイワン', 'D = 1 の群の Y の平均。', 'c9-2'],
  'μ_Y0':   ['μ_Y0', 'ミュー・ワイゼロ', 'D = 0 の群の Y の平均。', 'c9-2'],
  'μ_X1':   ['μ_X1', 'ミュー・エックスワン', 'D = 1 の群の X の平均。', 'c9-2'],
  'μ_X0':   ['μ_X0', 'ミュー・エックスゼロ', 'D = 0 の群の X の平均。', 'c9-2'],
  'μXD':    ['μ_XD', 'ミュー・エックスディー', 'その人が所属する群の X の平均（低い群の人なら μ_X0）。', 'c9-2'],
  'μYD':    ['μ_YD', 'ミュー・ワイディー', 'その人が所属する群の Y の平均。', 'c9-2'],
  'X̃':      ['X̃', 'エックスチルダ', '自分の群の平均（または Z からの予測）からのずれ。正なら「同じ条件の人より長い」。', 'c9-2', 'fv-px'],
  'Ỹ':      ['Ỹ', 'ワイチルダ', '自分の群の平均（または Z からの予測）からの得点のずれ。', 'c9-2', 'fv-px'],
  'Z9':     ['Z', 'ゼット', '第9回の Z は事前得点（連続な変数）。X 以外の説明変数。', 'c9-5'],
  'γ_0':    ['γ₀', 'ガンマゼロ', '補助回帰 P_X(Z) = γ₀ + γ₁Z の切片。', 'c9-5'],
  'γ_1':    ['γ₁', 'ガンマワン', '補助回帰 P_X(Z) = γ₀ + γ₁Z の傾き。Z が1増えると補習時間の予測がいくつ変わるか。', 'c9-5'],
  'PX':     ['P_X(Z)', 'ピー・エックス', 'X を定数と Z で直線予測した値（補助回帰）。「その事前得点ならだいたいこのくらい」。', 'c9-5'],
  'PY':     ['P_Y(Z)', 'ピー・ワイ', 'Y を定数と Z で直線予測した値（補助回帰）。', 'c9-5'],
};
const BUILTIN_ALIAS = { 'F_98':'F_ν','F_18':'F_ν','F_3':'F_ν','F_10':'F_ν','F_8':'F_ν','F_n−2':'F_ν','Fν':'F_ν','Y_1':'Y_i','Y_2':'Y_i','Y_5':'Y_i','Y_16':'Y_i','Y_25':'Y_i','Y_9':'Y_i','Y_36':'Y_i','Y_n':'Y_i','X_1':'X_i','X_n':'X_i','U_1':'U_i','U_3':'U_i','sY':'s_Y','sU':'s_U','Yi':'Y_i','Xi':'X_i','yi':'y_i','Ui':'U_i','êi':'ê_i','Ŷi':'Ŷ_i','Ei':'E_i','Yn':'Y_i' };
const BUILTIN_CTX = [['Z', '#ch9, [data-ctx="z9"], .qz[data-q="6"]', 'Z9'], ['c', '#ch8', 'c8'], ['p', '#ch8', 'p8']];
const G = window.PFT_GLOSSARY || BUILTIN;
const ALIAS = window.PFT_GLOSSARY ? (window.PFT_ALIAS || {}) : BUILTIN_ALIAS;
const CTX = window.PFT_GLOSSARY ? (window.PFT_CTX || []) : BUILTIN_CTX;

function keyOf(el) {
  const hat = el.parentElement && el.parentElement.classList.contains('h');
  const host = hat ? el.parentElement : el;
  const t = el.textContent.trim();
  const sib = host.nextSibling;
  let sub = '';
  if (sib && sib.nodeType === 1 && sib.tagName === 'SUB') sub = sib.textContent.trim();
  let k = (hat ? 'hat' : '') + t + (sub ? '_' + sub : '');
  if (t === 't' && /^0\.\d/.test(sub)) k = 't_q';
  if (k === 'p' && host.nextSibling && /^\s*\(/.test(host.nextSibling.textContent || '')) return null; // 高校の表の p(z) は別物
  if (ALIAS[k]) k = ALIAS[k];
  for (const [from, sel, to] of CTX) if (k === from && host.closest(sel)) k = to;
  return G[k] ? { k, host } : null;
}

const pop = document.createElement('div');
pop.className = 'gpop'; pop.hidden = true; pop.setAttribute('role', 'dialog');
document.body.append(pop);
let cur = null;
const close = () => { pop.hidden = true; cur = null; };
function open(host, k) {
  const [sym, read, mean, ref, fig] = G[k];
  pop.replaceChildren();
  const h = document.createElement('p'); h.className = 'gt';
  const s = document.createElement('b'); s.textContent = sym; h.append(s, document.createTextNode('　' + read));
  const m = document.createElement('p'); m.textContent = mean;
  pop.append(h, m);
  if (ref && document.getElementById(ref)) {
    const a = document.createElement('a'); a.href = '#' + ref; a.className = 'jump'; a.textContent = '詳しい説明へ移動する →';
    a.addEventListener('click', close);
    const p = document.createElement('p'); p.className = 'go'; p.append(a); pop.append(p);
  }
  if (fig && document.getElementById(fig)) {
    const a = document.createElement('a'); a.href = '#' + fig; a.className = 'jump'; a.textContent = '図で見る →';
    a.addEventListener('click', close);
    const p = document.createElement('p'); p.className = 'go'; p.append(a); pop.append(p);
  }
  pop.hidden = false;
  const r = host.getBoundingClientRect(), W = Math.min(320, innerWidth - 32);
  pop.style.width = W + 'px';
  let x = r.left + scrollX; x = Math.max(16 + scrollX, Math.min(x, scrollX + innerWidth - W - 16));
  pop.style.left = x + 'px';
  pop.style.top = (r.bottom + scrollY + 8) + 'px';
  cur = host;
}

document.querySelectorAll('main i').forEach(el => {
  if (el.closest('.gpop, summary, h2, h3, h4, .toc, label, button, .nogl')) return;
  const r = keyOf(el); if (!r) return;
  if (r.host.classList.contains('gl')) return;
  r.host.classList.add('gl'); r.host.dataset.g = r.k; r.host.tabIndex = 0;
  r.host.setAttribute('role', 'button'); r.host.setAttribute('aria-label', G[r.k][0] + 'の意味を表示');
});
document.addEventListener('click', e => {
  const g = e.target.closest('.gl');
  if (g) { e.preventDefault(); if (cur === g) close(); else open(g, g.dataset.g); return; }
  if (!e.target.closest('.gpop')) close();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') close();
  const g = e.target.closest && e.target.closest('.gl');
  if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(g, g.dataset.g); }
});
document.querySelectorAll('main [data-term]').forEach(el => {
  const k = el.dataset.term; if (!G[k]) return;
  el.classList.add('gl'); el.dataset.g = k; el.tabIndex = 0;
  el.setAttribute('role', 'button'); el.setAttribute('aria-label', G[k][0] + 'の意味を表示');
});
addEventListener('resize', close);
}
