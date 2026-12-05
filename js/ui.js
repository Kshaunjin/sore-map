// 酸痛地圖｜右側面板：上下半身切換、部位快選、搜尋、肌群清單與選取
let sel=null,sym=null,q='',half='up';
const listEl=document.getElementById('list'),chipsEl=document.getElementById('chips'),segEl=document.getElementById('seg');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SYM=()=>half==='up'?SYM_UP:SYM_LO;
function renderChips(){chipsEl.innerHTML=SYM().map((s,i)=>`<button class="chip" data-i="${i}" aria-pressed="${i===sym}">${esc(s[0])}</button>`).join('');
  segEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.h===half)))}
function related(){return new Set(sym!==null?SYM()[sym][1]:[])}
function renderList(){
  const rel=related();
  let items=M.filter(m=>q?(m.zh+m.en+m.g+m.pain).toLowerCase().includes(q.toLowerCase()):(m.h===half&&(sym===null||rel.has(m.id))));
  if(!items.length){listEl.innerHTML='<p class="empty">找不到符合的肌群，換個關鍵字試試。</p>';return}
  const groups=[...new Set(items.map(m=>m.g))];
  listEl.innerHTML=groups.map(g=>`<div class="grp">${esc(g)}</div>`+items.filter(m=>m.g===g).map(m=>{
    const open=sel===m.id;
    return `<button class="row${rel.has(m.id)?' rel':''}" data-id="${m.id}" aria-expanded="${open}"><span class="dot"></span><span><span class="n">${esc(m.zh)}</span><span class="e">${esc(m.en)}</span></span><span class="ar">▸</span></button>`+
    (open?`<div class="det"><h4>痛在哪裡</h4><p>${esc(m.pain)}</p><h4>常見原因</h4><ul>${m.cause.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><h4>恢復方法</h4><ul>${m.rec.map(c=>Array.isArray(c)?`<li class="exi"><button class="ex" data-ex="${c[1]}" data-m="${m.id}" data-d="${esc(c[0])}" data-k="rec"><span class="exn">${esc(c[0])}</span><span class="play">▶ 示範</span></button></li>`:`<li>${esc(c)}</li>`).join('')}</ul><h4>重訓加強</h4><ul>${m.tr.map(t=>`<li class="exi"><button class="ex" data-ex="${t[2]}" data-m="${m.id}" data-d="${esc(t[1])}"><span class="exn">${esc(t[0])}<span class="dose">${esc(t[1])}</span></span><span class="play">▶ 示範</span></button></li>`).join('')}</ul>${m.mc?`<h4>器械訓練</h4><ul>${m.mc.map(t=>`<li class="exi"><button class="ex" data-ex="${t[2]}" data-m="${m.id}" data-d="${esc(t[1])}"><span class="exn">${esc(t[0])}<span class="dose">${esc(t[1])}</span></span><span class="play">▶ 示範</span></button></li>`).join('')}</ul>`:''}</div>`:'');
  }).join('')).join('');
}
function setHalf(h,fly){if(h===half)return;half=h;sym=null;renderChips();renderList();if(fly&&window.__home)window.__home()}
segEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(sel)select(null,true);setHalf(b.dataset.h,true);if(window.__home)window.__home()});
listEl.addEventListener('click',e=>{const x=e.target.closest('.ex');if(x){if(window.__demo)window.__demo(x.dataset.m,x.dataset.ex,x.dataset.d,x,x.dataset.k);return}const b=e.target.closest('.row');if(!b)return;select(sel===b.dataset.id?null:b.dataset.id)});
chipsEl.addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;const i=+b.dataset.i;sym=sym===i?null:i;
  renderChips();
  const r=sym===null?[]:SYM()[sym][1];
  // 點部位：展開第一個相關肌群（若目前展開的已在其中就保留），並捲到那裡
  if(r.length)select(r.includes(sel)?sel:r[0]);else renderList()
});
document.getElementById('q').addEventListener('input',e=>{q=e.target.value.trim();renderList()});
renderChips();renderList();

function select(id,stay){
  if(id&&byId[id].h!==half&&!q){half=byId[id].h;sym=null;renderChips()}
  sel=id;renderList();
  if(window.__focus)window.__focus(id,stay);
  try{history.replaceState(null,'',id?'#'+id:location.pathname+location.search)}catch(e){}
  // 把展開的肌群捲到清單最上方（手機版是 3D 畫面正下方），標題會固定在那裡
  if(id)requestAnimationFrame(()=>{const r=listEl.querySelector(`.row[data-id="${id}"]`);if(r)r.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})
}
const fromHash=()=>{const h=location.hash.slice(1);if(byId[h]&&h!==sel)select(h)};
