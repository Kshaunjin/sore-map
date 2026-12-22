// 酸痛地圖｜動作示範：可動人形、姿勢內插、貼地計算、道具；
// 可以顯示在彈出視窗（找痠痛模式），也可以直接顯示在左邊大畫面（跑者訓練模式）
if(HAS3D){
const dlg=document.getElementById('dlg'),dstage=document.getElementById('dstage');
let D=null,dOpen=false,inStage=false,lastFocus=null;
function buildDemo(){
  const R=Math.PI/180;
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,2));dstage.prepend(r.domElement);
  const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.01,30);
  const oc=new THREE.OrbitControls(cam,r.domElement);oc.enableDamping=true;oc.minDistance=.6;oc.maxDistance=7;
  const sk=holo('#4fd2ff',.8,.035,2.0,'#7d6bff'),pm=holo('#d8ecff',.6,.06,1.5),mm=holo('#ff6a3d',1.8,.25,1.6),bandM=new THREE.LineBasicMaterial({color:'#ffd36b'}),edgeM=new THREE.LineBasicMaterial({color:'#9fdcff',transparent:true,opacity:.6});
  const G=(p,x=0,y=0,z=0,o)=>{const g=new THREE.Group();g.position.set(x,y,z);if(o)g.rotation.order=o;p.add(g);return g};
  const cap=(p,rad,l,y,mat=sk)=>{const m=new THREE.Mesh(new THREE.CapsuleGeometry(rad,l,6,14),mat);m.position.y=y;m.userData.body=1;p.add(m);return m};
  const ell=(p,sx,sy,sz,x,y,z,mat=sk)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,28,20),mat);m.scale.set(sx,sy,sz);m.position.set(x,y,z);p.add(m);return m};
  const bod=m=>{m.userData.body=1;return m};
  // 建一個可動人形（主角，或徒手按摩時幫忙按的第二個人）
  function makeBody(mat){
    const B={sh:{},hum:{},el:{},wr:{},hp:{},kn:{},an:{},MK:{}},{sh,hum,el,wr,hp,kn,an,MK}=B;
    const root=B.root=G(sc,0,0,0,'YXZ');bod(ell(root,.16,.1,.1,0,0,0,mat));
    const spine=B.spine=G(root,0,.05,0,'YXZ');cap(spine,.095,.1,.1,mat);
    const chest=B.chest=G(spine,0,.2,0,'YXZ');bod(ell(chest,.17,.16,.11,0,.12,0,mat));
    const neck=B.neck=G(chest,0,.29,0,'YXZ');cap(neck,.04,.04,.03,mat);
    const head=B.head=G(neck,0,.07,0);bod(ell(head,.095,.11,.1,0,.08,.01,mat));
    const mk=(n,p,x,y,z,rad)=>{const o=new THREE.Object3D();o.position.set(x,y,z);p.add(o);MK[n]={o,r:rad}};
    for(const s of[1,-1]){const L=s>0?'L':'R';
      sh[s]=G(chest,s*.19,.24,0,'YXZ');hum[s]=G(sh[s]);cap(hum[s],.045,.19,-.14,mat);
      el[s]=G(hum[s],0,-.28,0);cap(el[s],.037,.17,-.12,mat);
      wr[s]=G(el[s],0,-.25,0,'YZX');bod(ell(wr[s],.022,.05,.035,0,-.05,0,mat));
      hp[s]=G(root,s*.09,-.04,0,'YXZ');cap(hp[s],.066,.29,-.21,mat);
      kn[s]=G(hp[s],0,-.42,0);cap(kn[s],.05,.3,-.2,mat);
      an[s]=G(kn[s],0,-.41,0,'XYZ');bod(ell(an[s],.045,.032,.11,0,-.035,.055,mat));
      mk('heel'+L,an[s],0,-.067,-.045,0);mk('toe'+L,an[s],0,-.06,.16,0);mk('hand'+L,wr[s],0,-.09,0,.025);
      mk('knee'+L,kn[s],0,0,.02,.055);mk('elbow'+L,el[s],0,0,0,.04);
      mk('thigh'+L,hp[s],0,-.21,0,.066);mk('shin'+L,kn[s],0,-.2,0,.05);mk('uarm'+L,hum[s],0,-.14,0,.045);mk('farm'+L,el[s],0,-.12,0,.037);
      mk('hip'+L,root,s*.1,-.02,0,.08);mk('shoulder'+L,sh[s],0,0,0,.06);mk('scap'+L,chest,s*.08,.17,-.05,.06);mk('pec'+L,chest,s*.09,.15,.06,.06);
    }
    mk('head',head,0,.08,.01,.11);mk('pelvis',root,0,0,0,.1);mk('waist',spine,0,.1,0,.095);mk('chest',chest,0,.12,0,.11);
    B.bones={thighL:hp[1],thighR:hp[-1],shinL:kn[1],shinR:kn[-1],footL:an[1],footR:an[-1],handL:wr[1],handR:wr[-1],uarmL:hum[1],uarmR:hum[-1],farmL:el[1],farmR:el[-1],chest,spine,root,neck,head};
    B.apply=function(o){root.rotation.set(o.rx*R,o.ry*R,o.rz*R);root.position.set(o.x,0,o.z);
      spine.rotation.set(o.sf*R/2,o.st*R/2,-o.sl*R/2);chest.rotation.set(o.sf*R/2,o.st*R/2,-o.sl*R/2);
      neck.rotation.set(o.nf*R,o.nt*R,-o.nl*R);head.rotation.x=o.hd*R;
      for(const s of[1,-1]){const L=s>0?'L':'R';
        sh[s].position.y=.24+o['shu'+L]/100;sh[s].rotation.set(-o['shf'+L]*R,s*o['shh'+L]*R,s*o['sha'+L]*R);hum[s].rotation.y=s*o['sar'+L]*R;el[s].rotation.x=-o['el'+L]*R;
        wr[s].rotation.set(0,s*o['sup'+L]*R,-s*o['wf'+L]*R);
        hp[s].rotation.set(-o['hf'+L]*R,s*o['hr'+L]*R,s*o['ha'+L]*R);kn[s].rotation.x=o['kn'+L]*R;an[s].rotation.set(o['an'+L]*R,0,s*o['ev'+L]*R)}};
    return B}
  const A=makeBody(sk),{root,spine,chest,neck,head,sh,hum,el,wr,hp,kn,an,MK}=A,apply=A.apply;
  const fm=holo('#eafcff',.5,.9,1.4),FW=new THREE.Vector3(),CP=new THREE.Vector3();const dface=makeFace(head,0,.08,.005,fm);
  // 第二個人（幫忙按摩的人）：平常隱藏
  const sk2=holo('#6ff0c0',.75,.03,2.0),fm2=holo('#eafcff',.4,.5,1.4),P2=makeBody(sk2);P2.root.visible=false;const pface=makeFace(P2.head,0,.08,.005,fm2);
  // 按壓點的光暈
  const pressM=holo('#ffd36b',1.6,.35,1.4),pressGeo=new THREE.SphereGeometry(1,16,12);
  // floor
  for(const rr of[.4,.75,1.1]){const g=new THREE.BufferGeometry().setFromPoints(new THREE.Path().absarc(0,0,rr,0,Math.PI*2).getPoints(80));const l=new THREE.LineLoop(g,new THREE.LineBasicMaterial({color:'#4fd2ff',transparent:true,opacity:.32-rr*.15,blending:THREE.AdditiveBlending,depthWrite:false}));l.rotation.x=Math.PI/2;sc.add(l)}
  const props=new THREE.Group();sc.add(props);
  const dbGeo=(()=>{const g=new THREE.Group();const h=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.15,10),pm);h.rotation.x=Math.PI/2;g.add(h);for(const z of[-.075,.075]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.035,18),pm);p.rotation.x=Math.PI/2;p.position.z=z;g.add(p)}return g})();
  const BK=['shu','sha','shf','shh','sar','el','wf','sup','hf','ha','hr','kn','an','ev'],DEF={sha:8};
  function full(p){const o={rx:p.rx||0,ry:p.ry||0,rz:p.rz||0,x:p.x||0,z:p.z||0,up:p.up||0,sf:p.sf||0,sl:p.sl||0,st:p.st||0,nf:p.nf||0,hd:p.hd||0,nl:p.nl||0,nt:p.nt||0};
    for(const k of BK){const d=DEF[k]||0;o[k+'L']=p[k+'L']??p[k]??d;o[k+'R']=p[k+'R']??p[k]??d}return o}
  const V=new THREE.Vector3();let boxes=[],rollers=[],balls=[];
  const gAt=(x,z)=>{let h=0;for(const b of boxes)if(Math.abs(x-b[0])<b[2]/2+.03&&Math.abs(z-b[1])<b[3]/2+.03)h=Math.max(h,b[4]);
    for(const c of rollers){const al=c[0]==='x'?x-c[1]:z-c[2],ac=c[0]==='x'?z-c[2]:x-c[1];if(Math.abs(al)<c[3]/2&&Math.abs(ac)<c[4])h=Math.max(h,c[4]+Math.sqrt(c[4]*c[4]-ac*ac))}
    for(const c of balls){const d=Math.hypot(x-c[0],z-c[1]);if(d<c[2])h=Math.max(h,c[2]+Math.sqrt(c[2]*c[2]-d*d))}
    return h};
  const contact=m=>{m.o.getWorldPosition(V);return V.y-m.r-gAt(V.x,V.z)};
  function settle(o,ex){root.position.y=0;root.updateMatrixWorld(true);
    if(ex.fix){root.position.y=o.up;root.updateMatrixWorld(true);return}  // 器械：身體高度固定在座椅上
    if(ex.lv){const[a,b,ax]=ex.lv,A=MK[a],B=MK[b],base=root.rotation[ax];
      const f=d=>{root.rotation[ax]=base+d;root.updateMatrixWorld(true);return contact(A)-contact(B)};
      let d0=0,f0=f(0),d1=.05,f1=f(d1);
      for(let i=0;i<10&&Math.abs(f1)>1e-4;i++){const d2=d1-f1*(d1-d0)/((f1-f0)||1e-6);d0=d1;f0=f1;d1=Math.max(-1,Math.min(1,d2));f1=f(d1)}}
    let mn=1e9;for(const k in MK){if(ex.lift&&ex.lift.includes(k))continue;mn=Math.min(mn,contact(MK[k]))}
    root.position.y=-mn+o.up;root.updateMatrixWorld(true)}
  function boneFor(x,y){const s=x>=0?1:-1,ax=Math.abs(x);
    if(ax>.185&&y>.8&&y<1.5)return y>1.13?hum[s]:(y>.86?el[s]:wr[s]);
    if(y<.065)return an[s];if(y<.47)return kn[s];if(y<.88&&ax>.02)return hp[s];if(y<1.05)return root;if(y<1.18)return spine;if(y<1.49)return chest;return neck}
  // ---------- 徒手按摩：反向運動學（IK），讓手貼著身體上的目標點移動 ----------
  const RC=new THREE.Raycaster(),IKK=['shf','sha','shh','sar','el'],LIM=[[-70,190],[-25,175],[-150,50],[-95,95],[0,155]];
  // 目標點 [x,y,z,dx,dy,dz]：從 (x,y,z) 沿方向 d 由外往內找到皮膚表面，再往外留一點手指的厚度
  function surf(q,on,Bd){const P=new THREE.Vector3(q[0],q[1],q[2]),d=new THREE.Vector3(q[3]??0,q[4]??0,q[5]??1).normalize(),bone=on?Bd.bones[on]:boneFor(P.x,P.y);
    RC.set(P.clone().addScaledVector(d,.5),d.clone().negate());const hit=RC.intersectObjects(bone.children.filter(c=>c.userData.body||c.userData.mus),false)[0];
    const w=hit?hit.point.clone().addScaledVector(d,q[6]??.026):P;return{bone,loc:bone.worldToLocal(w)}}
  function armSet(Bd,s,a){Bd.sh[s].rotation.set(-a[0]*R,s*a[2]*R,s*a[1]*R);Bd.hum[s].rotation.y=s*a[3]*R;Bd.el[s].rotation.x=-a[4]*R;Bd.sh[s].updateMatrixWorld(true)}
  function solve(N,g){const n=g.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(N[r][i])>Math.abs(N[p][i]))p=r;[N[i],N[p]]=[N[p],N[i]];[g[i],g[p]]=[g[p],g[i]];
      for(let r=i+1;r<n;r++){const f=N[r][i]/N[i][i];for(let c=i;c<n;c++)N[r][c]-=f*N[i][c];g[r]-=f*g[i]}}
    const x=new Array(n).fill(0);for(let i=n-1;i>=0;i--){let t=g[i];for(let c=i+1;c<n;c++)t-=N[i][c]*x[c];x[i]=t/N[i][i]}return x}
  const H0=new THREE.Vector3(),H1=new THREE.Vector3(),E=new THREE.Vector3();
  function solveIK(Bd,s,tgt,a,prior){const hm=Bd.MK['hand'+(s>0?'L':'R')].o;
    for(let it=0;it<12;it++){armSet(Bd,s,a);hm.getWorldPosition(H0);E.copy(tgt).sub(H0);if(E.lengthSq()<4e-6)break;
      const J=[];for(let j=0;j<5;j++){a[j]+=.5;armSet(Bd,s,a);hm.getWorldPosition(H1);a[j]-=.5;J.push(H1.clone().sub(H0).multiplyScalar(2))}
      const N=[],g=[];for(let i=0;i<5;i++){N.push(J.map((Jj,j)=>J[i].dot(Jj)+(i===j?3e-6:0)));g.push(J[i].dot(E)-2e-7*(a[i]-prior[i]))}
      const d=solve(N,g);for(let i=0;i<5;i++)a[i]=Math.max(LIM[i][0],Math.min(LIM[i][1],a[i]+Math.max(-15,Math.min(15,d[i]))))}
    armSet(Bd,s,a)}
  const TG=new THREE.Vector3(),MID=new THREE.Vector3(),OF=new THREE.Vector3();
  function runIK(q,o,clk){const L=q.s>0?'L':'R',prior=IKK.map(k=>o[k+L]);if(!q.ang)q.ang=prior.slice();
    TG.copy(q.a.loc);let pulse=1;
    const th=2*Math.PI*q.f*clk+q.ph;
    if(q.b&&q.c){const m=MID.copy(q.a.loc).add(q.b.loc).multiplyScalar(.5);TG.copy(m).addScaledVector(OF.copy(q.a.loc).sub(m),Math.cos(th)).addScaledVector(OF.copy(q.c.loc).sub(m),Math.sin(th))}  // 畫圈
    else if(q.b)TG.lerp(q.b.loc,.5-.5*Math.cos(th));  // 來回推
    else pulse=1+.35*Math.sin(th);  // 定點按壓
    q.a.bone.localToWorld(TG);solveIK(q.Bd,q.s,TG,q.ang,prior);q.dot.position.copy(TG);q.dot.scale.setScalar(.02*pulse)}
  function settleP2(o){const B=P2.root;B.position.y=0;B.updateMatrixWorld(true);let mn=1e9;
    for(const k of['heelL','heelR','toeL','toeR','kneeL','kneeR'])mn=Math.min(mn,contact(P2.MK[k]));B.position.y=-mn+o.up;B.updateMatrixWorld(true)}
  let st=null,muscles=[];
  let host=dstage;
  function size(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  const dro=new ResizeObserver(size);dro.observe(dstage);
  // 把 3D 畫面搬到另一個容器（彈出視窗 ↔ 左邊大畫面）
  function mount(el){if(host===el)return;host=el;el.prepend(r.domElement);dro.disconnect();dro.observe(el);size()}
  const CAM={front:[0,.25,1],side:[1,.22,.12],'3q':[.85,.4,1],back:[-.35,.3,-1]};
  let dtw=null;oc.addEventListener('start',()=>{dtw=null});
  function frame(view,anim){const b=new THREE.Box3().setFromObject(root);if(P2.root.visible)b.expandByObject(P2.root);const c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3());
    const d=Math.max(z.x,z.y,z.z)*1.55+.9,p=c.clone().add(new THREE.Vector3(...CAM[view]).normalize().multiplyScalar(d));
    if(anim&&!reduce){dtw=orbitTween(cam,oc.target,p,c);return}dtw=null;cam.position.copy(p);oc.target.copy(c);oc.update()}
  function ikStep(o,u){if(!st||!st.ik.length)return;
    if(st.pp){const n=st.pp.length,a=st.pp[st.i%n],b=st.pp[(st.i+1)%st.poses.length%n],po={};for(const k in a)po[k]=a[k]+(b[k]-a[k])*u;P2.apply(po);settleP2(po);st.po=po}
    for(const q of st.ik)runIK(q,q.Bd===A?o:st.po,st.clk)}
  function load(mid,id){const ex=EX[id];
    props.clear();for(const m of muscles)m.parent.remove(m);muscles=[];
    {const old=[];root.traverse(o=>{if(o.userData.prop)old.push(o)});for(const o of old)o.parent.remove(o)}
    boxes=[];rollers=[];balls=[];
    // rest pose -> attach target muscle
    apply(full({}));settle(full({}),{});
    const m=byId[mid];
    if(m)for(const s of[1,-1])for(const p of m.p){const w=new THREE.Vector3(s*p[0],p[1],p[2]),bone=boneFor(w.x,w.y),loc=bone.worldToLocal(w.clone());
      const o=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),mm);o.position.copy(loc);o.scale.set(p[3],p[4],p[5]);o.rotation.z=s*p[6];o.userData.mus=1;bone.add(o);muscles.push(o)}
    // 徒手按摩的目標點
    const ik=[],mkIK=(Bd,list)=>{for(const q of list||[]){const dot=new THREE.Mesh(pressGeo,pressM);props.add(dot);
      const a=surf(q.a,q.on,A),inA=x=>{if(!x)return null;const t=surf(x,q.on,A);return{bone:a.bone,loc:a.bone.worldToLocal(t.bone.localToWorld(t.loc))}};
      ik.push({Bd,s:q.h==='L'?1:-1,a,b:inA(q.b),c:inA(q.c),f:q.f||.6,ph:q.ph||0,ang:null,dot})}};
    root.updateMatrixWorld(true);  // 剛加上的肌肉也要算進世界座標，射線才找得到表面
    mkIK(A,ex.ik);P2.root.visible=!!ex.pt;if(ex.pt)mkIK(P2,ex.pt.ik);
    if(ex.ik&&!ex._lift){ex._lift=1;const l=new Set(ex.lift||[]);for(const q of ex.ik){const L=q.h;for(const n of['hand','farm','elbow','uarm'])l.add(n+L)}ex.lift=[...l]}
    const pr=ex.pr||{};boxes=pr.box||[];rollers=pr.roller||[];balls=pr.ballF||[];
    for(const c of rollers){const m=new THREE.Mesh(new THREE.CylinderGeometry(c[4],c[4],c[3],24,1,true),pm);m.position.set(c[1],c[4],c[2]);if(c[0]==='x')m.rotation.z=Math.PI/2;else m.rotation.x=Math.PI/2;props.add(m)}
    for(const c of balls){const m=new THREE.Mesh(new THREE.SphereGeometry(c[2],20,16),pm);m.position.set(c[0],c[2],c[1]);props.add(m)}
    for(const v of pr.vbox||[]){const b=new THREE.Mesh(new THREE.BoxGeometry(v[3],v[4],v[5]),pm);b.position.set(v[0],v[1],v[2]);b.rotation.x=(v[6]||0)*R;props.add(b);
      const e=new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry),edgeM);e.position.copy(b.position);e.rotation.copy(b.rotation);props.add(e)}
    // 綁在身體部位上的護墊／握把：{b:'shinL', p:[x,y,z], cyl:[半徑,長度]}（圓柱沿 x 軸）
    const BONE={thighL:hp[1],thighR:hp[-1],shinL:kn[1],shinR:kn[-1],footL:an[1],footR:an[-1],handL:wr[1],handR:wr[-1],uarmL:hum[1],uarmR:hum[-1],farmL:el[1],farmR:el[-1],chest,spine,root};
    for(const a of pr.att||[]){const m=new THREE.Mesh(new THREE.CylinderGeometry(a.cyl[0],a.cyl[0],a.cyl[1],18),pm);m.rotation.z=Math.PI/2;m.position.set(...a.p);m.userData.prop=1;BONE[a.b].add(m)}
    if(pr.hdl)for(const s of[1,-1]){const h=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.15,10),pm);h.rotation.x=Math.PI/2;h.position.y=-.06;h.userData.prop=1;wr[s].add(h)}
    // 槓鈴：跟著雙手移動
    let bar=null;if(pr.bar){bar=new THREE.Group();const rod=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1.6,10),pm);rod.rotation.z=Math.PI/2;bar.add(rod);
      for(const x of[-.62,.62]){const pl=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.05,28),pm);pl.rotation.z=Math.PI/2;pl.position.x=x;bar.add(pl);
        const pe=new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry,30),edgeM);pe.rotation.z=Math.PI/2;pe.position.x=x;bar.add(pe)}
      if(pr.bar==='back'){bar.position.set(0,.2,-.13);bar.userData.prop=1;chest.add(bar);bar=null}else props.add(bar)}  // 'back'：槓鈴固定在上背
    // 腿推機踏板：貼在雙腳腳底
    let plate=null;if(pr.plate){plate=new THREE.Mesh(new THREE.BoxGeometry(.56,.03,.38),pm);props.add(plate);const pe=new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry),edgeM);plate.add(pe)}
    for(const b of boxes){const bx=new THREE.Mesh(new THREE.BoxGeometry(b[2],b[4],b[3]),pm);bx.position.set(b[0],b[4]/2,b[1]);props.add(bx);
      const e=new THREE.LineSegments(new THREE.EdgesGeometry(bx.geometry),new THREE.LineBasicMaterial({color:'#9fdcff',transparent:true,opacity:.6}));e.position.copy(bx.position);props.add(e)}
    if(pr.wall!=null){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.6,2.2),holo('#9fdcff',.0,.05,1));w.position.set(0,1.1,pr.wall);props.add(w);
      const gr=new THREE.GridHelper(1.6,8,'#4fd2ff','#4fd2ff');gr.material.transparent=true;gr.material.opacity=.25;gr.rotation.x=Math.PI/2;gr.position.set(0,1.1,pr.wall);props.add(gr)}
    if(pr.db)for(const s of[1,-1]){if(!pr.db.includes(s>0?'L':'R'))continue;const d=dbGeo.clone();d.position.y=-.06;d.userData.prop=1;wr[s].add(d)}
    if(pr.kb){const k=new THREE.Mesh(new THREE.SphereGeometry(.085,20,16),pm);k.position.set(0,.06,.2);k.userData.prop=1;chest.add(k)}
    const lines=(pr.lines||[]).map(([a,b])=>{const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);const l=new THREE.Line(g,bandM);props.add(l);return{a,b,g}});
    let ball=null;if(pr.ball){ball=new THREE.Mesh(new THREE.SphereGeometry(.075,20,16),pm);props.add(ball)}
    const grips=[];if(pr.grip)for(const s of[1,-1]){const g=new THREE.Mesh(new THREE.SphereGeometry(.035,16,12),pm);g.position.y=-.06;g.userData.prop=1;wr[s].add(g);grips.push(g)}
    st={ex,mid,poses:ex.k.map(full),i:0,tt:0,lines,ball,grips,bar,plate,ik,clk:0,pp:ex.pt?(ex.pt.k||[{}]).map(full):null};dface.rand();
    apply(st.poses[0]);settle(st.poses[0],ex);ikStep(st.poses[0],0);frame(ex.cam||'3q');
  }
  const P=new THREE.Vector3(),Q=new THREE.Vector3(),XV=new THREE.Vector3(1,0,0);
  const pt=(x,out)=>Array.isArray(x)?out.set(...x):MK[x].o.getWorldPosition(out);
  const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  let last=0,playing=true,speed=1;
  let running=false;
  function tick(now){if(!dOpen&&!inStage){running=false;return}const dt=Math.min(.05,(now-(last||now))/1000);last=now;
    if(st){const ex=st.ex,n=st.poses.length,hold=ex.h??.35;
      if(playing)st.tt+=dt*speed;
      let nxt=(st.i+1)%n,dur=ex.k[nxt]._t||ex.t||1.2;
      while(st.tt>hold+dur){st.tt-=hold+dur;st.i=nxt;nxt=(st.i+1)%n;dur=ex.k[nxt]._t||ex.t||1.2}
      const u=st.tt<hold?0:ease((st.tt-hold)/dur),o={},a=st.poses[st.i],b=st.poses[nxt];
      for(const k in a)o[k]=a[k]+(b[k]-a[k])*u;
      apply(o);settle(o,ex);if(playing)st.clk+=dt*speed;ikStep(o,u);
      for(const l of st.lines){pt(l.a,P);pt(l.b,Q);const ar=l.g.attributes.position.array;ar[0]=P.x;ar[1]=P.y;ar[2]=P.z;ar[3]=Q.x;ar[4]=Q.y;ar[5]=Q.z;l.g.attributes.position.needsUpdate=true}
      if(st.ball){pt('kneeL',P);pt('kneeR',Q);st.ball.position.copy(P).add(Q).multiplyScalar(.5)}
      if(st.bar){pt('handL',P);pt('handR',Q);st.bar.position.copy(P).add(Q).multiplyScalar(.5);st.bar.quaternion.setFromUnitVectors(XV,Q.clone().sub(P).normalize().negate())}
      if(st.plate){const c=new THREE.Vector3();for(const n of['heelL','toeL','heelR','toeR'])c.add(pt(n,P));c.multiplyScalar(.25);an[1].getWorldQuaternion(st.plate.quaternion);
        st.plate.position.copy(c).add(new THREE.Vector3(0,-.016,0).applyQuaternion(st.plate.quaternion))}
      const sq=.85+.15*Math.cos(now/220);for(const g of st.grips)g.scale.set(sq,1/sq,sq);
      mm.uniforms.b.value=.22+.08*Math.sin(now/260)}
    T.value=now/1000;dface.tick(now);if(P2.root.visible)pface.tick(now);if(dtw&&stepTween(dtw,cam,oc.target,now))dtw=null;
    chest.getWorldDirection(FW);chest.getWorldPosition(CP);tintBy(THREE.MathUtils.smoothstep(FW.dot(cam.position.clone().sub(CP).normalize()),-.35,.35),sk,fm);oc.update();r.render(sc,cam);requestAnimationFrame(tick)}
  return{load,frame,size,mount,start(){if(running)return;running=true;last=0;requestAnimationFrame(tick)},setPlay(v){playing=v},setSpeed(v){speed=v}};
}
const dT=document.getElementById('dT'),dM=document.getElementById('dM'),dD=document.getElementById('dD'),dC=document.getElementById('dC'),dP=document.getElementById('dP'),dS=document.getElementById('dS');
window.__demo=(mid,id,dose,btn,kind)=>{const ex=EX[id];if(!ex)return;
  lastFocus=btn;dlg.hidden=false;dOpen=true;if(!D)D=buildDemo();D.mount(dstage);D.size();
  const m=byId[mid];dM.textContent=m?(kind==='ms'?'按摩 ':kind==='rec'?'放鬆 ':RUN_KIND[kind]?RUN_KIND[kind]+' · 主要用到 ':'訓練 ')+m.zh:'';document.getElementById('dN').textContent=kind==='ms'?(ex.pt?'橘色是要按摩的肌群，綠色是幫忙按的人，黃點是手按的位置。':'橘色是要按摩的肌群，黃點是手按的位置。'):kind==='rec'?'橘色是這個動作要放鬆或伸展的肌群。':RUN_KIND[kind]?'橘色是這個動作主要用到的肌群。':'橘色是這個動作主要訓練的肌群。';dT.textContent=ex.n;dD.textContent=dose||'';
  dC.innerHTML=ex.c.map(c=>`<li>${esc(c)}</li>`).join('');
  D.setPlay(true);D.setSpeed(1);dP.textContent='暫停';dS.textContent='慢速';dS.setAttribute('aria-pressed','false');
  D.load(mid,id);D.start();document.getElementById('dx').focus()};
function closeDemo(){dlg.hidden=true;dOpen=false;if(lastFocus)lastFocus.focus()}
document.getElementById('dx').addEventListener('click',closeDemo);
dlg.addEventListener('click',e=>{if(e.target===dlg)closeDemo()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&dOpen)closeDemo()});
dP.addEventListener('click',()=>{const p=dP.textContent==='暫停';D.setPlay(!p);dP.textContent=p?'播放':'暫停'});
dS.addEventListener('click',()=>{const s=dS.getAttribute('aria-pressed')!=='true';D.setSpeed(s?.45:1);dS.setAttribute('aria-pressed',String(s))});
dlg.querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>D&&D.frame(b.dataset.c,true)));
window.__demoOpen=()=>dOpen||inStage;
// ---------- 跑者訓練模式：示範直接播在左邊大畫面 ----------
const rHost=document.getElementById('runHost'),rN=document.getElementById('rN'),rD=document.getElementById('rD'),rP=document.getElementById('rP'),rS=document.getElementById('rS');
window.__runMode=on=>{inStage=on;if(!D)D=buildDemo();
  if(on){D.mount(rHost);D.start()}else D.mount(dstage)};
window.__runShow=(mid,id,name,dose)=>{if(!EX[id])return;if(!D)D=buildDemo();
  rN.textContent=name;rD.textContent=dose;D.setPlay(true);D.setSpeed(1);rP.textContent='暫停';rS.setAttribute('aria-pressed','false');
  D.load(mid,id);D.start()};
rP.addEventListener('click',()=>{const p=rP.textContent==='暫停';D.setPlay(!p);rP.textContent=p?'播放':'暫停'});
rS.addEventListener('click',()=>{const s=rS.getAttribute('aria-pressed')!=='true';D.setSpeed(s?.45:1);rS.setAttribute('aria-pressed',String(s))});
document.querySelectorAll('.rview [data-c]').forEach(b=>b.addEventListener('click',()=>D&&D.frame(b.dataset.c,true)));
}
