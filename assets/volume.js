// 巻ページ共通の動き：完了チェックと進み具合、本番問題の採点、目次の現在地、「元の場所に戻る」ボタン
// <body data-notes="科目-巻"> の値で、進み具合をブラウザに保存する
{
const KEY='notes-'+(document.body.dataset.notes||location.pathname);let st={};try{st=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){st={}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const chs=[...document.querySelectorAll('.route .st')].map(e=>e.dataset.ch);const NQ=document.querySelectorAll('.qz').length;
function render(){let n=0;chs.forEach(c=>{const d=!!st[c];if(d)n++;document.querySelectorAll(`.st[data-ch="${c}"]`).forEach(e=>e.classList.toggle('done',d));document.querySelectorAll(`.toc a[data-s="${c}"]`).forEach(e=>e.classList.toggle('done',d));const b=document.querySelector(`.donebtn[data-done="${c}"]`);if(b){b.setAttribute('aria-pressed',d);b.querySelector('span').textContent=(d?'完了済み：':'')+b.dataset.label}});
document.getElementById('progTxt').textContent=`${n} / ${chs.length} 完了`;document.getElementById('progBar').style.width=(n/(chs.length||1)*100)+'%';
const q=st.q||{},g=Object.keys(q).length,ts=document.getElementById('totalScore');if(ts)ts.textContent=`採点済み ${g} / ${NQ} 問`+(g?`　選択肢の一致 ${Object.values(q).reduce((a,b)=>a+b,0)}`:'')}
document.querySelectorAll('.donebtn').forEach(b=>{b.dataset.label=b.querySelector('span').textContent;b.addEventListener('click',()=>{const c=b.dataset.done;st[c]=!st[c];save();render()})});

/* 本番 */
document.querySelectorAll('.qz').forEach(q=>{const id=q.dataset.q;const items=[...q.querySelectorAll('.opts li')];const NO=items.length;const res=q.querySelector('.res');
q.querySelector('.grade').addEventListener('click',()=>{let ok=0;items.forEach(li=>{const want=li.hasAttribute('data-ok');const got=li.querySelector('input').checked;li.classList.toggle('miss',want!==got);if(want===got)ok++});
q.querySelector('.opts').classList.add('graded');const key=items.filter(li=>li.hasAttribute('data-ok')).map(li=>li.querySelector('.k').textContent).join('・');
res.textContent=(ok===NO?'全選択肢一致。正解 ':`${NO}つ中 ${ok} つ一致。正解 `)+key;st.q=st.q||{};st.q[id]=ok;if(Object.keys(st.q).length===NQ)st.test=true;save();render()});
q.querySelector('.reset').addEventListener('click',()=>{items.forEach(li=>{li.querySelector('input').checked=false;li.classList.remove('miss')});q.querySelector('.opts').classList.remove('graded');res.textContent=''})});

/* 現在地 */
const links=[...document.querySelectorAll('.toc a')],tc=document.querySelector('.toc');
const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){links.forEach(a=>a.classList.toggle('on',a.dataset.s===e.target.id));const on=links.find(a=>a.dataset.s===e.target.id);if(on&&window.innerWidth<=1000)tc.scrollLeft=on.offsetLeft-tc.clientWidth/2+on.clientWidth/2}})},{rootMargin:'-30% 0px -65% 0px'});
document.querySelectorAll('main section').forEach(s=>io.observe(s));
render();
}
{
const b=document.createElement('button');b.className='backbtn';b.type='button';b.textContent='↩ 元の場所に戻る';b.hidden=true;document.body.append(b);
let y=null;
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||a.closest('.toc,.route,.drillnav'))return;y=window.scrollY;b.hidden=false});
b.addEventListener('click',()=>{if(y!==null)window.scrollTo({top:y,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});b.hidden=true;y=null});
}

