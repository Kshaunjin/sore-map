// 酸痛地圖｜主畫面 3D 人體：身體、肌肉、選取、鏡頭與視角提示

const stage=document.getElementById('stage'),err=document.getElementById('err');
if(!HAS3D){err.style.display='grid';err.textContent='3D 模型無法載入，右側清單仍可使用。';renderList();}
else{
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
stage.prepend(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(35,1,.01,50);
const HOME={p:new THREE.Vector3(0,1.05,3.75),t:new THREE.Vector3(0,.9,0)};
const HV={up:{p:new THREE.Vector3(0,1.38,2.1),t:new THREE.Vector3(0,1.25,0)},lo:{p:new THREE.Vector3(0,.62,2.3),t:new THREE.Vector3(0,.52,0)}};HV.run=HV.lo;HV.inj=HV.lo;  // 跑者訓練、跑者傷痛都看下半身
camera.position.copy(HOME.p);
const controls=new THREE.OrbitControls(camera,renderer.domElement);
controls.target.copy(HOME.t);controls.enableDamping=true;controls.minDistance=.35;controls.maxDistance=6;
controls.autoRotate=!reduce;controls.autoRotateSpeed=.7;


const body=new THREE.Group();scene.add(body);


const skin=holo('#4fd2ff',.6,.012,2.4,'#7d6bff'),bone=holo('#d8ecff',.35,.05,1.6);
const V2=a=>a.map(p=>new THREE.Vector2(p[0],p[1]));
function lathe(pts,mat,x=0,sz=1,seg=48){const m=new THREE.Mesh(new THREE.LatheGeometry(V2(pts),seg),mat);m.position.x=x;m.scale.z=sz;body.add(m);return m}
function blob(mat,x,y,z,sx,sy,sz,rz=0,rx=0){const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,0,rz);body.add(m);return m}
function rod(mat,a,b,r){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.85,d.length(),10),mat);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());body.add(m);return m}

// body silhouette
const leg=[[.026,.06],[.03,.09],[.034,.14],[.045,.22],[.055,.3],[.057,.36],[.052,.42],[.045,.48],[.046,.52],[.058,.58],[.068,.66],[.074,.76],[.08,.86],[.085,.94],[.07,.99]];
for(const s of[1,-1]){
  lathe(leg,skin,s*.1,.92);
  blob(skin,s*.1,.035,.04,.045,.035,.12);
  rod(skin,[s*.2,1.42,0],[s*.25,1.13,0],.042);rod(skin,[s*.25,1.13,0],[s*.27,.86,.03],.034);
  blob(skin,s*.275,.8,.035,.03,.06,.018);
  blob(skin,s*.2,1.41,0,.055,.05,.055);
  rod(bone,[s*.02,1.455,.05],[s*.19,1.45,.02],.006);
  // bones
  rod(bone,[s*.085,.93,0],[s*.1,.5,0],.008);rod(bone,[s*.095,.48,.01],[s*.098,.08,.0],.007);rod(bone,[s*.128,.46,-.012],[s*.125,.08,-.01],.0045);
  blob(bone,s*.1,.5,.052,.02,.024,.01);
}
lathe([[.0,.9],[.17,.93],[.175,.98],[.15,1.06],[.135,1.15],[.15,1.25],[.175,1.34],[.19,1.41],[.12,1.47],[.0,1.48]],skin,0,.62);
blob(skin,0,.94,-.01,.19,.11,.125);
rod(skin,[0,1.46,0],[0,1.54,0],.045);
blob(skin,0,1.64,.005,.095,.115,.105);
const faceM=holo('#eafcff',.5,.9,1.4);const MCY=new THREE.Color('#7fd8ff'),MVIO=new THREE.Color('#a48dff');
const face=makeFace(body,0,1.64,.005,faceM);let faceNext=performance.now()+6000;
blob(faceM,0,1.115,.088,.009,.009,.005);
function floorText(txt,z,flip){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle='#fff';x.font='900 92px "Noto Sans TC",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,64,70);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),color:flip?'#a99cff':'#7fe3ff',transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));
  m.rotation.set(-Math.PI/2,0,flip?Math.PI:0);m.position.set(0,.003,z);scene.add(m)}
floorText('前',.78,false);floorText('後',-.78,true);
{const sh=new THREE.Shape();sh.moveTo(0,.06);sh.lineTo(-.05,-.02);sh.lineTo(.05,-.02);sh.closePath();
 const ar=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshBasicMaterial({color:'#7fe3ff',transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));
 ar.rotation.x=-Math.PI/2;ar.position.set(0,.003,.56);scene.add(ar)}
rod(bone,[0,.98,-.04],[0,1.56,-.04],.009);
const pel=new THREE.Mesh(new THREE.TorusGeometry(.11,.012,10,40),bone);pel.position.set(0,.98,0);pel.rotation.x=Math.PI/2;pel.scale.set(1,.7,1);body.add(pel);

// muscles
const meshes=[],mst={};
for(const m of M){
  const mat=holo('#7fd8ff',.9,.05,1.8);mst[m.id]={mat,k:.9,b:.05,c:new THREE.Color('#7fd8ff')};
  const ctr=new THREE.Vector3();
  for(const s of[1,-1])for(const p of m.p){const o=blob(mat,s*p[0],p[1],p[2],p[3],p[4],p[5],s*p[6]);o.userData.id=m.id;meshes.push(o);if(s===1)ctr.add(o.position)}
  m.ctr=ctr.multiplyScalar(1/m.p.length);
}

// floor rings + particles
for(const r of[.35,.6,.9,1.25]){const g=new THREE.BufferGeometry().setFromPoints(new THREE.Path().absarc(0,0,r,0,Math.PI*2).getPoints(96));const l=new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:'#4fd2ff',transparent:true,opacity:.28-r*.12,blending:THREE.AdditiveBlending,depthWrite:false}));l.rotation.x=Math.PI/2;scene.add(l)}
const N=260,pp=new Float32Array(N*3);for(let i=0;i<N;i++){const a=Math.random()*6.283,r=.25+Math.random()*1.1;pp[i*3]=Math.cos(a)*r;pp[i*3+1]=Math.random()*2;pp[i*3+2]=Math.sin(a)*r}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));
const pts=new THREE.Points(pg,new THREE.PointsMaterial({color:'#7fdcff',size:.008,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(pts);

// camera flight
let tw=null,faceState='';const faceEl=document.getElementById('face');
function fly(p,t){if(reduce){camera.position.copy(p);controls.target.copy(t);return}tw=orbitTween(camera,controls.target,p,t)}
controls.addEventListener('start',()=>{tw=null});
function focus(m){const d=new THREE.Vector3(...VIEW[m.v]).normalize().multiplyScalar(m.d*1.7);fly(m.ctr.clone().add(d),m.ctr.clone())}
function orbitView(v){const H=HV[half];const t=sel?byId[sel].ctr.clone():H.t.clone();const dist=sel?byId[sel].d*1.7:H.p.distanceTo(H.t);fly(t.clone().add(new THREE.Vector3(...VIEW[v]).normalize().multiplyScalar(dist)),t)}
document.querySelectorAll('[data-v]').forEach(b=>b.addEventListener('click',()=>{controls.autoRotate=false;orbitView(b.dataset.v)}));
document.getElementById('reset').addEventListener('click',()=>{sym=null;renderChips();select(null,true);fly(HOME.p.clone(),HOME.t.clone());controls.autoRotate=!reduce});
window.__home=()=>{fly(HV[half].p.clone(),HV[half].t.clone())};

window.__focus=(id,stay)=>{if(id)focus(byId[id]);else if(!stay)fly(HV[half].p.clone(),HV[half].t.clone());controls.autoRotate=!id&&!reduce};

// picking
const ray=new THREE.Raycaster(),ptr=new THREE.Vector2(),tip=document.getElementById('tip');let down=null;
function hit(e){const r=renderer.domElement.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,camera);const h=ray.intersectObjects(meshes)[0];return h&&h.object.userData.id}
renderer.domElement.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{if(!down)return;const mv=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(mv>6)return;const id=hit(e);if(id)select(id)});
renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const id=hit(e);renderer.domElement.style.cursor=id?'pointer':'grab';if(id&&id!==sel){const r=stage.getBoundingClientRect();tip.style.display='block';tip.textContent=byId[id].zh;tip.style.left=(e.clientX-r.left+12)+'px';tip.style.top=(e.clientY-r.top+12)+'px'}else tip.style.display='none'});
renderer.domElement.addEventListener('pointerleave',()=>{tip.style.display='none'});

// render loop
const tag=document.getElementById('tag'),tb=tag.querySelector('b'),ts=tag.querySelector('span');
const C={idle:new THREE.Color('#7fd8ff'),rel:new THREE.Color('#ffc35c'),sel:new THREE.Color('#ff6a3d')};
function size(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
const ro=new ResizeObserver(size);ro.observe(stage);size();
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
function loop(now){
  if(window.__demoOpen&&window.__demoOpen()){requestAnimationFrame(loop);return}
  T.value=now/1000;
  if(tw&&stepTween(tw,camera,controls.target,now))tw=null;
  if(now>faceNext){face.rand();faceNext=now+5000+Math.random()*4000}face.tick(now);
  {const v=camera.position.clone().sub(controls.target),a=Math.atan2(v.x,v.z)*180/Math.PI;const wF=THREE.MathUtils.smoothstep(v.z/v.length(),-.35,.35);tintBy(wF,skin,faceM);C.idle.lerpColors(MVIO,MCY,wF);const f=Math.abs(a)<40?'front':Math.abs(a)>140?'back':'side';
   if(f+(a>0)!==faceState){faceState=f+(a>0);faceEl.textContent=f==='front'?'正面':f==='back'?'背面':(a>0?'左側面':'右側面');faceEl.dataset.f=f;
     document.querySelectorAll('.tools [data-v]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===f)))}}
  controls.update();
  const rel=related(),any=sel||rel.size;
  for(const m of M){const s=mst[m.id];let tk,tbv,tc;
    if(sel===m.id){tk=1.9;tbv=.22+.1*Math.sin(now/260);tc=C.sel}
    else if(rel.has(m.id)){tk=1.2;tbv=.1;tc=C.rel}
    else if(any){tk=.35;tbv=.015;tc=C.idle}
    else{tk=.9;tbv=.05;tc=C.idle}
    s.k+=(tk-s.k)*.12;s.b+=(tbv-s.b)*.12;s.c.lerp(tc,.12);
    s.mat.uniforms.k.value=s.k;s.mat.uniforms.b.value=s.b;s.mat.uniforms.c.value.copy(s.c)}
  skin.uniforms.k.value+=((sel?.4:.6)-skin.uniforms.k.value)*.08;
  if(!reduce){const a=pg.attributes.position.array;for(let i=1;i<a.length;i+=3){a[i]+=.0012;if(a[i]>2)a[i]=0}pg.attributes.position.needsUpdate=true}
  if(sel){const m=byId[sel],v=m.ctr.clone().project(camera);if(v.z<1){tag.style.display='block';tag.style.left=((v.x+1)/2*stage.clientWidth)+'px';tag.style.top=((1-v.y)/2*stage.clientHeight)+'px'}else tag.style.display='none';tb.textContent=m.zh;ts.textContent=m.en}else tag.style.display='none';
  renderer.render(scene,camera);requestAnimationFrame(loop)}
requestAnimationFrame(loop);
}
