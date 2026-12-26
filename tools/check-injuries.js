// 酸痛地圖｜跑者傷痛資料檢查：node tools/check-injuries.js
// 檢查必填欄位、肌群 id、示範 id、容易混淆的傷痛 id；有錯誤時以非 0 結束。
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..','js');
let src='';for(const f of['data','exercises','recovery','machines','massage','injuries'])src+=fs.readFileSync(path.join(dir,f+'.js'),'utf8')+'\n';
const {M,EX,INJ,INJ_REGION}=new Function(src+';return {M,EX,INJ,INJ_REGION}')();
const mus=new Set(M.map(m=>m.id)),regions=new Set(INJ_REGION.map(r=>r[0])),ids=new Set(INJ.map(x=>x.id));
const errs=[],err=(id,msg)=>errs.push(`${id}: ${msg}`);
const need=['id','zh','en','region','tier','muscles','sum','sym','red','run','diff','src','rev'],needFull=['cause','test','rec','ms','tr','back','prevent'];
const seen=new Set();
for(const x of INJ){
  if(seen.has(x.id))err(x.id,'id 重複');seen.add(x.id);
  for(const k of need.concat(x.med?[]:needFull)){const v=x[k];if(v==null||v===''||(Array.isArray(v)&&!v.length))err(x.id,`缺少 ${k}`)}
  if(!/^[a-z0-9-]+$/.test(x.id))err(x.id,'id 只能用小寫英文、數字與連字號');
  if(!regions.has(x.region))err(x.id,`region 不存在：${x.region}`);
  if(![1,2].includes(x.tier))err(x.id,'tier 必須是 1 或 2');
  for(const m of x.muscles||[])if(!mus.has(m))err(x.id,`肌群不存在：${m}`);
  if(!x.run||!['green','yellow','red'].includes(x.run.light)||!x.run.text)err(x.id,'run.light / run.text 不正確');
  if(x.med&&x.run&&x.run.light!=='red')err(x.id,'med 傷痛必須是紅燈');
  if(x.med)for(const k of['rec','ms','tr','back'])if(x[k]&&x[k].length)err(x.id,`med 傷痛不應有 ${k}`);
  for(const k of['rec','ms','tr'])for(const e of x[k]||[]){if(typeof e!=='string')err(x.id,`${k} 項目必須是字串`);else if(/^[A-Za-z][A-Za-z0-9]*$/.test(e)&&!EX[e])err(x.id,`${k} 示範不存在：${e}`)}
  for(const d of x.diff||[]){if(!Array.isArray(d)||d.length!==2)err(x.id,'diff 格式應為 [id, 說明]');else if(!ids.has(d[0]))err(x.id,`diff 指到不存在的傷痛：${d[0]}`);else if(d[0]===x.id)err(x.id,'diff 不能指向自己')}
  for(const b of x.back||[])if(!Array.isArray(b)||b.length!==2||!b[0]||!b[1])err(x.id,'back 格式應為 [名稱, 條件]');
  for(const s of x.src||[])if(!Array.isArray(s)||!/^https:\/\//.test(s[1]||''))err(x.id,'src 格式應為 [標題, https 網址]');
  if(!x.rev||!('by' in x.rev)||!('date' in x.rev))err(x.id,'rev 需有 by 與 date');
}
const t1=INJ.filter(x=>x.tier===1).length;
if(errs.length){console.error(errs.join('\n'));console.error(`\n${errs.length} 個錯誤`);process.exit(1)}
console.log(`通過：${INJ.length} 種傷痛（第 1 階段 ${t1} 種），0 個錯誤`);
