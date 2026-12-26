// 酸痛地圖｜模式切換（找痠痛／跑者訓練／跑者傷痛）與右側面板：上下半身切換、部位快選、搜尋、肌群清單與選取
let sel=null,sym=null,q='',half='up',runCat='warm',runSel=null,lastHalf='up',dtab='rec',injSel=null,injReg=null,injMus=null,itab='run';  // inj*：跑者傷痛模式（展開的傷痛、部位篩選、從 3D 點選的肌群、詳情分頁）  // dtab：展開肌群時的分頁（rec 恢復方法、tr 重訓加強、mc 器械訓練）  // half：up 上半身、lo 下半身、run 跑者訓練模式
const listEl=document.getElementById('list'),chipsEl=document.getElementById('chips'),segEl=document.getElementById('seg');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SYM=()=>half==='up'?SYM_UP:SYM_LO;
const h2El=document.getElementById('chipsTitle'),qEl=document.getElementById('q');
function renderChips(){const run=half==='run',inj=half==='inj';h2El.textContent=run?'跑者訓練':inj?'跑者傷痛':'我哪裡痛？';qEl.hidden=run;
  qEl.placeholder=inj?'搜尋傷痛：中文、英文或縮寫，如 ITBS':'搜尋全身，例如：肩膀、手肘、小腿';
  chipsEl.innerHTML=inj?INJ_REGION.filter(r=>INJ.some(x=>x.region===r[0])).map(r=>`<button class="chip" data-g="${r[0]}" aria-pressed="${r[0]===injReg}">${esc(r[1])}</button>`).join(''):run?RUN.map(c=>`<button class="chip" data-r="${c.id}" aria-pressed="${c.id===runCat}">${esc(c.name)}</button>`).join('')
    :SYM().map((s,i)=>`<button class="chip" data-i="${i}" aria-pressed="${i===sym}">${esc(s[0])}</button>`).join('');
  segEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.h===half)))}
function related(){if(half==='inj'){const x=INJ_BY[injSel];if(x)return new Set(x.muscles);if(injMus)return new Set([injMus]);return new Set(injReg?INJ.filter(i=>i.region===injReg).flatMap(i=>i.muscles):[])}
  if(half==='run')return new Set(RUN.find(c=>c.id===runCat).items.map(i=>i[3]));return new Set(sym!==null?SYM()[sym][1]:[])}
function renderRun(){const c=RUN.find(x=>x.id===runCat);
  listEl.innerHTML=`<div class="runintro"><p>${esc(c.intro)}</p><p class="runflow">建議順序：暖身 → 馬克操 → 跑步主課表 → 收操；重訓另外排在非高強度日。</p></div>
  <ul class="runlist">${c.items.map(t=>{const on=t[2]===runSel,ex=EX[t[2]];
    return `<li class="exi${on?' on':''}"><button class="ex" data-ex="${t[2]}" aria-current="${on}"><span class="exn">${esc(t[0])}<span class="dose">${esc(t[1])}</span></span><span class="play">${on?'播放中':'▶ 示範'}</span></button>${on&&ex?`<ol class="runcue">${ex.c.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}</li>`}).join('')}</ul>`}
// 跑者訓練：選一個動作，左邊大畫面播示範
function runPick(id){const t=RUN.find(x=>x.id===runCat).items.find(i=>i[2]===id);if(!t)return;runSel=id;renderRun();
  if(window.__runShow)window.__runShow(t[3],t[2],t[0],t[1])}
const appEl=document.getElementById('app'),modeEl=document.querySelector('.mode');
function setMode(m){
  const cur=half==='run'?'run':half==='inj'?'inj':'pain';
  modeEl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===m)));
  if(m===cur)return;
  if(cur==='run'){appEl.classList.remove('run');if(window.__runMode)window.__runMode(false)}
  else if(cur==='inj')appEl.classList.remove('inj');
  else{lastHalf=half;if(sel)select(null,true)}
  if(m==='run'){appEl.classList.add('run');setHalf('run');
    if(window.__runMode)window.__runMode(true);const items=RUN.find(c=>c.id===runCat).items;runPick(items.some(i=>i[2]===runSel)?runSel:items[0][2])}
  else if(m==='inj'){appEl.classList.add('inj');setHalf('inj',true);if(injSel)openInj(injSel,true)}
  else{q='';qEl.value='';setHalf(lastHalf,true)}
  if(m!=='inj')try{if(location.hash.startsWith('#inj/'))history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
modeEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.mode)});
function renderList(){
  if(half==='inj')return renderInj();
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
function setHalf(h,fly){if(h===half)return;half=h;sym=null;if(h==='run'||h==='inj'){q='';qEl.value=''}renderChips();renderList();if(fly&&window.__home)window.__home()}
segEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(sel)select(null,true);setHalf(b.dataset.h,true);if(window.__home)window.__home()});
listEl.addEventListener('click',e=>{const tb=e.target.closest('.dtab');if(tb){const d=tb.closest('.det'),t=tb.dataset.t;if(d.classList.contains('injdet'))itab=t;else dtab=t;d.querySelectorAll('.dtab').forEach(b=>b.setAttribute('aria-selected',String(b===tb)));d.querySelectorAll('.dpane').forEach(p=>p.hidden=p.dataset.p!==t);return}
  if(e.target.closest('[data-clear]')){injMus=null;renderChips();renderList();return}
  const il=e.target.closest('[data-inj]');if(il){if(il.classList.contains('injlink')){injReg=null;injMus=null;q='';qEl.value='';renderChips();injSel=null}openInj(il.dataset.inj);return}
  const x=e.target.closest('.ex');if(x){if(half==='run'){runPick(x.dataset.ex);return}if(window.__demo)window.__demo(x.dataset.m,x.dataset.ex,x.dataset.d,x,x.dataset.k);return}const b=e.target.closest('.row');if(!b)return;select(sel===b.dataset.id?null:b.dataset.id)});
chipsEl.addEventListener('click',e=>{
  const b=e.target.closest('.chip');if(!b)return;
  if(b.dataset.g){injReg=injReg===b.dataset.g?null:b.dataset.g;injMus=null;if(injSel&&injReg&&INJ_BY[injSel].region!==injReg)injSel=null;renderChips();renderList();if(window.__focus&&!injSel)window.__focus(null);return}  // 跑者傷痛的部位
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
  if(id&&half==='inj'){injMus=injMus===id?null:id;injSel=null;injReg=null;q='';qEl.value='';renderChips();renderList();if(window.__focus)window.__focus(injMus,true);return}  // 傷痛模式點 3D 肌群：列出相關傷痛
  if(id&&half==='run')setMode('pain');
  if(id&&byId[id].h!==half&&!q){half=byId[id].h;sym=null;renderChips()}
  if(id!==sel)dtab='rec';  // 換肌群時預設回到「恢復方法」
  sel=id;renderList();
  if(window.__focus)window.__focus(id,stay);
  try{history.replaceState(null,'',id?'#'+id:location.pathname+location.search)}catch(e){}
  // 把展開的肌群捲到清單最上方（手機版是 3D 畫面正下方），標題會固定在那裡
  if(id)requestAnimationFrame(()=>{const r=listEl.querySelector(`.row[data-id="${id}"]`);if(r)r.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})
}
const fromHash=()=>{const h=location.hash.slice(1);
  if(h.startsWith('inj/')){const id=h.slice(4);if(!INJ_BY[id])return;if(half!=='inj')setMode('inj');if(injSel!==id){injReg=null;injMus=null;openInj(id)}return}
  if(byId[h]&&h!==sel){if(half==='inj')setMode('pain');select(h)}};

// ---------- 跑者傷痛 ----------
const REG_NAME=Object.fromEntries(INJ_REGION),norm=t=>String(t).toLowerCase().replace(/[\s’'()（）\-]/g,'');
const injText=x=>norm([x.zh,x.en,...(x.alias||[]),REG_NAME[x.region]].join('|'));
// 示範要亮哪個肌群：找這個傷痛的肌群裡，自己資料就有這個動作的那一個
function musFor(x,id){for(const m of x.muscles){const d=byId[m];if(!d)continue;const all=[...d.rec,...(d.ms||[]),...d.tr,...(d.mc||[])];if(all.some(c=>Array.isArray(c)&&c.includes(id)))return m}return x.muscles[0]}
// 重訓動作沿用肌群資料裡的組數次數
function doseFor(x,id){for(const m of x.muscles){const d=byId[m];if(!d)continue;for(const t of [...d.tr,...(d.mc||[])])if(t[2]===id)return t[1]}return ''}
const exBtn=(x,id,k)=>{if(!EX[id])return `<li>${esc(id)}</li>`;const d=k?'':doseFor(x,id);
  return `<li class="exi"><button class="ex" data-ex="${id}" data-m="${musFor(x,id)}" data-d="${esc(d)}" data-k="${k}"><span class="exn">${esc(EX[id].n)}${d?`<span class="dose">${esc(d)}</span>`:''}</span><span class="play">▶ 示範</span></button></li>`};
const exList=(x,list,k)=>`<ul>${(list||[]).map(c=>EX[c]?exBtn(x,c,k):`<li>${esc(c)}</li>`).join('')}</ul>`;
const lightDot=l=>`<span class="dot l-${l}" aria-hidden="true"></span><span class="sr">建議：${INJ_LIGHT[l]}</span>`;
const ul=a=>`<ul>${a.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`;
function injDetail(x){
  const meta=[REG_NAME[x.region]+(x.side?'・'+INJ_SIDE[x.side]:''),x.alias&&x.alias.length?'別名：'+x.alias.join('、'):''].filter(Boolean).join('｜');
  const rev=x.rev&&x.rev.by?`審稿：${esc(x.rev.by)}（${esc(x.rev.date)}）`:'內容審稿中';
  const runBox=`<div class="lightbox l-${x.run.light}">${lightDot(x.run.light)}<b>${INJ_LIGHT[x.run.light]}</b><p>${esc(x.run.text)}</p></div>`;
  let body;
  if(x.med)body=`<h4>可以跑嗎</h4>${runBox}<p class="medonly">這個傷痛需要先確認診斷。恢復方法、訓練與回跑時程，請由醫師或物理治療師安排。</p>`;
  else{const t=['run','rec','ms','tr','back'].includes(itab)?itab:'run',tabs=[['run','可以跑嗎'],['rec','恢復方法'],['ms','徒手按摩'],['tr','重訓加強'],['back','回跑進程']];
    const pane=(k,h)=>`<div class="dpane" data-p="${k}" role="tabpanel"${t!==k?' hidden':''}>${h}</div>`;
    body=`<div class="dtabs injtabs" role="tablist" aria-label="處理方式">${tabs.map(([k,n])=>`<button class="dtab" role="tab" data-t="${k}" aria-selected="${k===t}">${n}</button>`).join('')}</div>`+
      pane('run',runBox+`<table class="lightkey"><tr><td>${lightDot('green')}</td><td>可照常跑：疼痛 0–2/10，隔天沒有更痛</td></tr><tr><td>${lightDot('yellow')}</td><td>減量調整：疼痛 3–4/10，或隔天早上更緊更痛</td></tr><tr><td>${lightDot('red')}</td><td>先停跑：疼痛 5/10 以上、跛行，或出現任何就醫警訊</td></tr></table>`)+
      pane('rec',exList(x,x.rec,'rec'))+
      pane('ms',exList(x,x.ms,'ms')+'<p class="msn">力道以「痠但舒服」為準，不要按到刺痛或麻；腫脹、瘀青或剛受傷的地方先不要按。</p>')+
      pane('tr',exList(x,x.tr,''))+
      pane('back',`<ol class="backlist">${x.back.map(b=>`<li><b>${esc(b[0])}</b><span>${esc(b[1])}</span></li>`).join('')}</ol><p class="msn">每個階段都不痛、隔天也沒加劇，才進到下一階段；痛起來就退回上一階段。</p>`)}
  return `<div class="det injdet"><p class="injnote">以下為一般衛教資訊，不能取代醫師或物理治療師的評估。${x.rev&&x.rev.by?'':'<span class="badge">內容審稿中</span>'}</p>
  <p class="injsum">${esc(x.sum)}</p><p class="injmeta">${esc(meta)}</p>
  <h4>典型症狀</h4>${ul(x.sym)}${x.cause?`<h4>常見原因</h4>${ul(x.cause)}`:''}${x.test?`<h4>自我檢查</h4>${ul(x.test)}<p class="msn">只是參考，不能用來確定是不是這個傷痛。</p>`:''}
  <div class="redbox"><h4>何時就醫</h4><p class="redlead">出現以下任一項，請先停跑並就醫：</p>${ul(INJ_RED)}<p class="redlead">這個傷痛特別要注意：</p>${ul(x.red)}</div>
  ${body}
  ${x.prevent?`<h4>預防</h4>${ul(x.prevent)}`:''}
  <h4>容易混淆</h4><ul>${x.diff.map(([id,t])=>INJ_BY[id]?`<li><button class="injlink" data-inj="${id}">${esc(INJ_BY[id].zh)}</button>：${esc(t)}</li>`:'').join('')}</ul>
  <h4>參考來源</h4><ul class="srcs">${x.src.map(([t,u])=>`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul><p class="rev">${rev}</p></div>`}
function renderInj(){
  const k=norm(q);
  const items=INJ.filter(x=>q?injText(x).includes(k):(!injReg||x.region===injReg)&&(!injMus||x.muscles.includes(injMus)));
  const top=(injMus&&!q?`<div class="injfilter">與「${esc(byId[injMus].zh)}」相關的傷痛<button data-clear>清除</button></div>`:'')+
    `<p class="lightlegend">${['green','yellow','red'].map(l=>`<span>${lightDot(l)}<span aria-hidden="true">${INJ_LIGHT[l]}</span></span>`).join('')}</p>`;
  if(!items.length){listEl.innerHTML=top+`<p class="empty">找不到符合的傷痛，換個關鍵字試試（中文、英文或縮寫都可以）。</p>`;return}
  listEl.innerHTML=top+INJ_REGION.filter(r=>items.some(x=>x.region===r[0])).map(([g,gn])=>`<div class="grp">${esc(gn)}</div>`+items.filter(x=>x.region===g).map(x=>{const open=injSel===x.id;
    return `<button class="row injrow" data-inj="${x.id}" aria-expanded="${open}">${lightDot(x.run.light)}<span><span class="n">${esc(x.zh)}</span><span class="e">${esc(x.en)}</span></span><span class="ar">▸</span></button>`+(open?injDetail(x):'')}).join('')).join('')}
function openInj(id,keep){
  if(!keep){const was=injSel;injSel=injSel===id?null:id;if(injSel!==was)itab='run'}
  renderList();const x=INJ_BY[injSel];
  if(window.__focus)window.__focus(x?x.muscles[0]:null,!x);
  try{history.replaceState(null,'',x?'#inj/'+x.id:location.pathname+location.search)}catch(e){}
  if(x)requestAnimationFrame(()=>{const r=listEl.querySelector(`.row[data-inj="${x.id}"]`);if(r)r.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})})}
