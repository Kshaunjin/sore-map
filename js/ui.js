// 酸痛地圖｜模式切換（找痠痛／跑者訓練）與右側面板：上下半身切換、部位快選、搜尋、肌群清單與選取
let sel=null,sym=null,q='',half='up',runCat='warm',runSel=null,lastHalf='up',dtab='rec';  // dtab：展開肌群時的分頁（rec 恢復方法、tr 重訓加強、mc 器械訓練）  // half：up 上半身、lo 下半身、run 跑者訓練模式
const listEl=document.getElementById('list'),chipsEl=document.getElementById('chips'),segEl=document.getElementById('seg');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SYM=()=>half==='up'?SYM_UP:SYM_LO;
const h2El=document.getElementById('chipsTitle'),qEl=document.getElementById('q');
function renderChips(){const run=half==='run';h2El.textContent=run?'跑者訓練':'我哪裡痛？';qEl.hidden=run;
  chipsEl.innerHTML=run?RUN.map(c=>`<button class="chip" data-r="${c.id}" aria-pressed="${c.id===runCat}">${esc(c.name)}</button>`).join('')
    :SYM().map((s,i)=>`<button class="chip" data-i="${i}" aria-pressed="${i===sym}">${esc(s[0])}</button>`).join('');
  segEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.h===half)))}
function related(){if(half==='run')return new Set(RUN.find(c=>c.id===runCat).items.map(i=>i[3]));return new Set(sym!==null?SYM()[sym][1]:[])}
function renderRun(){const c=RUN.find(x=>x.id===runCat);
  listEl.innerHTML=`<div class="runintro"><p>${esc(c.intro)}</p><p class="runflow">建議順序：暖身 → 馬克操 → 跑步主課表 → 收操；重訓另外排在非高強度日。</p></div>
  <ul class="runlist">${c.items.map(t=>{const on=t[2]===runSel,ex=EX[t[2]];
    return `<li class="exi${on?' on':''}"><button class="ex" data-ex="${t[2]}" aria-current="${on}"><span class="exn">${esc(t[0])}<span class="dose">${esc(t[1])}</span></span><span class="play">${on?'播放中':'▶ 示範'}</span></button>${on&&ex?`<ol class="runcue">${ex.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}</li>`}).join('')}</ul>`}
// 跑者訓練：選一個動作，左邊大畫面播示範
function runPick(id){const t=RUN.find(x=>x.id===runCat).items.find(i=>i[2]===id);if(!t)return;runSel=id;renderRun();
  if(window.__runShow)window.__runShow(t[3],t[2],t[0],t[1])}
const appEl=document.getElementById('app'),modeEl=document.querySelector('.mode');
function setMode(m){
  modeEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));
  if(m==='run'){if(half==='run')return;lastHalf=half;if(sel)select(null,true);appEl.classList.add('run');setHalf('run');
    if(window.__runMode)window.__runMode(true);const items=RUN.find(c=>c.id===runCat).items;runPick(items.some(i=>i[2]===runSel)?runSel:items[0][2])}
  else{if(half!=='run')return;appEl.classList.remove('run');if(window.__runMode)window.__runMode(false);setHalf(lastHalf,true)}}
modeEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.mode)});
function renderList(){
  if(half==='run'&&!q)return renderRun();
  const rel=related();
  let items=M.filter(m=>q?(m.zh+m.en+m.g+m.pain).toLowerCase().includes(q.toLowerCase()):(m.h===half&&(sym===null||rel.has(m.id))));
  if(!items.length){listEl.innerHTML='<p class="empty">找不到符合的肌群，換個關鍵字試試。</p>';return}
  const groups=[...new Set(items.map(m=>m.g))];
  listEl.innerHTML=groups.map(g=>`<div class="grp">${esc(g)}</div>`+items.filter(m=>m.g===g).map(m=>{
    const open=sel===m.id;
    return `<button class="row${rel.has(m.id)?' rel':''}" data-id="${m.id}" aria-expanded="${open}"><span class="dot"></span><span><span class="n">${esc(m.zh)}</span><span class="e">${esc(m.en)}</span></span><span class="ar">▸</span></button>`+
    (open?`<div class="det"><h4>痛在哪裡</h4><p>${esc(m.pain)}</p><h4>常見原因</h4><ul>${m.cause.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>${(()=>{const t=((dtab==='mc'&&!m.mc)||(dtab==='ms'&&!m.ms))?'rec':dtab,tabs=[['rec','恢復方法']].concat(m.ms?[['ms','徒手按摩']]:[],[['tr','重訓加強']],m.mc?[['mc','器械訓練']]:[]);return `<div class="dtabs" role="tablist" aria-label="處理方式">${tabs.map(x=>`<button class="dtab" role="tab" data-t="${x[0]}" aria-selected="${x[0]===t}">${x[1]}</button>`).join('')}</div>`+`<div class="dpane" data-p="rec" role="tabpanel"${t!=='rec'?' hidden':''}><ul>${m.rec.map(c=>Array.isArray(c)?`<li class="exi"><button class="ex" data-ex="${c[1]}" data-m="${m.id}" data-d="${esc(c[0])}" data-k="rec"><span class="exn">${esc(c[0])}</span><span class="play">▶ 示範</span></button></li>`:`<li>${esc(c)}</li>`).join('')}</ul></div>${m.ms?`<div class="dpane" data-p="ms" role="tabpanel"${t!=='ms'?' hidden':''}><ul>${m.ms.map(c=>Array.isArray(c)?`<li class="exi"><button class="ex" data-ex="${c[1]}" data-m="${m.id}" data-d="" data-k="ms"><span class="exn">${esc(c[0])}</span><span class="play">▶ 示範</span></button></li>`:`<li>${esc(c)}</li>`).join('')}</ul><p class="msn">力道以「痠但舒服」為準，不要按到刺痛或麻；腫脹、瘀青或剛受傷的地方先不要按。</p></div>`:''}<div class="dpane" data-p="tr" role="tabpanel"${t!=='tr'?' hidden':''}><ul>${m.tr.map(t=>`<li class="exi"><button class="ex" data-ex="${t[2]}" data-m="${m.id}" data-d="${esc(t[1])}"><span class="exn">${esc(t[0])}<span class="dose">${esc(t[1])}</span></span><span class="play">▶ 示範</span></button></li>`).join('')}</ul></div>${m.mc?`<div class="dpane" data-p="mc" role="tabpanel"${t!=='mc'?' hidden':''}><ul>${m.mc.map(t=>`<li class="exi"><button class="ex" data-ex="${t[2]}" data-m="${m.id}" data-d="${esc(t[1])}"><span class="exn">${esc(t[0])}<span class="dose">${esc(t[1])}</span></span><span class="play">▶ 示範</span></button></li>`).join('')}</ul></div>`:''}`})()}</div>`:'');
  }).join('')).join('');
}
function setHalf(h,fly){if(h===half)return;half=h;sym=null;if(h==='run'){q='';qEl.value=''}renderChips();renderList();if(fly&&window.__home)window.__home()}
segEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(sel)select(null,true);setHalf(b.dataset.h,true);if(window.__home)window.__home()});
listEl.addEventListener('click',e=>{const tb=e.target.closest('.dtab');if(tb){dtab=tb.dataset.t;const d=tb.closest('.det');d.querySelectorAll('.dtab').forEach(b=>b.setAttribute('aria-selected',String(b===tb)));d.querySelectorAll('.dpane').forEach(p=>p.hidden=p.dataset.p!==dtab);return}
  const x=e.target.closest('.ex');if(x){if(half==='run'){runPick(x.dataset.ex);return}if(window.__demo)window.__demo(x.dataset.m,x.dataset.ex,x.dataset.d,x,x.dataset.k);return}const b=e.target.closest('.row');if(!b)return;select(sel===b.dataset.id?null:b.dataset.id)});
chipsEl.addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;
  if(b.dataset.r){runCat=b.dataset.r;renderChips();runPick(RUN.find(c=>c.id===runCat).items[0][2]);return}  // 跑者訓練的類別
  const i=+b.dataset.i;sym=sym===i?null:i;
  renderChips();
  const r=sym===null?[]:SYM()[sym][1];
  // 點部位：展開第一個相關肌群（若目前展開的已在其中就保留），並捲到那裡
  if(r.length)select(r.includes(sel)?sel:r[0]);else renderList()
});
document.getElementById('q').addEventListener('input',e=>{q=e.target.value.trim();renderList()});
renderChips();renderList();

function select(id,stay){
  if(id&&half==='run')setMode('pain');
  if(id&&byId[id].h!==half&&!q){half=byId[id].h;sym=null;renderChips()}
  if(id!==sel)dtab='rec';  // 換肌群時預設回到「恢復方法」
  sel=id;renderList();
  if(window.__focus)window.__focus(id,stay);
  try{history.replaceState(null,'',id?'#'+id:location.pathname+location.search)}catch(e){}
  // 把展開的肌群捲到清單最上方（手機版是 3D 畫面正下方），標題會固定在那裡
  if(id)requestAnimationFrame(()=>{const r=listEl.querySelector(`.row[data-id="${id}"]`);if(r)r.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})
}
const fromHash=()=>{const h=location.hash.slice(1);if(byId[h]&&h!==sel)select(h)};
