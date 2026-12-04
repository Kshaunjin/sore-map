// 酸痛地圖｜共用 3D 工具：全像著色器、表情臉、鏡頭環繞動畫
// 主畫面 (scene.js) 與動作示範 (demo.js) 都會用到。

// 瀏覽器有 three.js 與 OrbitControls 才啟用 3D；否則只顯示右側清單
const HAS3D=!!(window.THREE&&THREE.OrbitControls);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 全像（hologram）材質 ----------
// 邊緣發光 + 掃描線；傳入 back 時，物件背面會混入另一個顏色
const T={value:0};
const VS=`varying vec3 vN;varying vec3 vV;varying float vY;varying float vOz;
void main(){vOz=normal.z;vec4 wp=modelMatrix*vec4(position,1.0);vY=wp.y;vec4 mv=viewMatrix*wp;vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const FS=`uniform vec3 c;uniform vec3 c2;uniform float fb;uniform float k;uniform float b;uniform float p;uniform float t;varying vec3 vN;varying vec3 vV;varying float vY;varying float vOz;
void main(){float f=pow(1.0-abs(dot(normalize(vN),normalize(vV))),p);float s=.86+.14*sin(vY*240.0-t*2.5);float w=mix(1.0,smoothstep(-.35,.35,vOz),fb);vec3 col=mix(c2,c,w);float a=(f*k+b)*s*mix(.8,1.0,w);gl_FragColor=vec4(col*a,a);}`;
function holo(col,k,b,p,back){return new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(col)},c2:{value:new THREE.Color(back||col)},fb:{value:back?1:0},k:{value:k},b:{value:b},p:{value:p},t:T},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide})}

// 依「看到正面的程度 w（0 背面～1 正面）」改變皮膚顏色與五官亮度
const CY=HAS3D?new THREE.Color('#4fd2ff'):null,VIO=HAS3D?new THREE.Color('#8a6dff'):null;
function tintBy(w,sk,fm){sk.uniforms.c.value.lerpColors(VIO,CY,w);fm.uniforms.b.value=.9*w*w;fm.uniforms.k.value=.5*w}

// ---- face with 4 expressions: 0 喜 1 怒 2 哀 3 樂 ----
function makeFace(parent,cx,cy,cz,mat){
  const g=new THREE.Group();g.position.set(cx,cy,cz);parent.add(g);
  const zOn=(x,y)=>.105*Math.sqrt(Math.max(0,1-(x/.095)**2-(y/.115)**2))+.003;
  const P=(x,y,dz=0)=>new THREE.Vector3(x,y,zOn(x,y)+dz);
  const tube=(pts,r=.0028)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,r,6),mat);
  const dot=(x,y,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),mat);m.position.copy(P(x,y));m.scale.set(sx,sy,sz);return m};
  const nose=dot(0,-.008,.01,.02,.011);g.add(nose);
  const E=[];const mk=fn=>{const e=new THREE.Group();fn(e);e.visible=false;g.add(e);E.push(e)};
  const both=(fn)=>{for(const s of[1,-1])fn(s)};
  // 喜
  mk(e=>{both(s=>{e.add(dot(s*.034,.028,.012,.009,.006));e.add(tube([P(s*.05,.049),P(s*.034,.055),P(s*.018,.049)]))});
    e.add(tube([P(-.028,-.038),P(-.014,-.05),P(0,-.054),P(.014,-.05),P(.028,-.038)],.0032))});
  // 怒
  mk(e=>{both(s=>{e.add(dot(s*.034,.026,.013,.005,.006));e.add(tube([P(s*.052,.058),P(s*.035,.051),P(s*.016,.04)],.0034))});
    e.add(tube([P(-.022,-.054),P(-.01,-.049),P(0,-.048),P(.01,-.049),P(.022,-.054)],.0032))});
  // 哀
  mk(e=>{both(s=>{e.add(dot(s*.034,.024,.011,.008,.006));e.add(tube([P(s*.052,.04),P(s*.035,.048),P(s*.016,.058)]))});
    e.add(tube([P(-.026,-.06),P(-.013,-.05),P(0,-.047),P(.013,-.05),P(.026,-.06)],.0032));
    const t=dot(.04,.002,.004,.008,.004);e.add(t);e.userData.tear=t});
  // 樂
  mk(e=>{both(s=>{e.add(tube([P(s*.048,.024),P(s*.034,.034),P(s*.02,.024)],.0032));e.add(tube([P(s*.05,.054),P(s*.034,.061),P(s*.018,.054)]))});
    const sh=new THREE.Shape();sh.moveTo(-.03,0);sh.lineTo(.03,0);sh.absarc(0,0,.03,0,-Math.PI,true);
    const m=new THREE.Mesh(new THREE.ShapeGeometry(sh,16),mat);m.position.set(0,-.036,zOn(0,-.05)-.004);e.add(m)});
  let cur=-1;
  const api={set(i){if(cur>=0)E[cur].visible=false;cur=i;E[i].visible=true;api.t0=performance.now()},
    rand(){let i;do i=Math.floor(Math.random()*4);while(i===cur);api.set(i)},
    tick(now){const k=Math.min(1,(now-api.t0)/260),sc=1+.25*Math.sin(k*Math.PI);E[cur].scale.setScalar(sc);
      const t=E[2].userData.tear;if(cur===2){const u=((now-api.t0)/1600)%1;t.position.y=.002-u*.05;t.visible=u<.85}},t0:0};
  api.rand();return api}

// ---------- 鏡頭環繞動畫 ----------
// 以球座標內插，讓鏡頭繞著目標轉，不會直線穿過身體
function orbitTween(cam,tg,p,t){const s0=new THREE.Spherical().setFromVector3(cam.position.clone().sub(tg)),s1=new THREE.Spherical().setFromVector3(p.clone().sub(t));
  let d=s1.theta-s0.theta;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;if(Math.abs(Math.abs(d)-Math.PI)<.05)d=Math.PI;
  return{t0:tg.clone(),t1:t.clone(),s0,s1,d,dur:700+600*Math.abs(d)/Math.PI,s:performance.now()}}
function stepTween(w,cam,tg,now){const k=Math.min(1,(now-w.s)/w.dur),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  tg.lerpVectors(w.t0,w.t1,e);const sp=new THREE.Spherical(w.s0.radius+(w.s1.radius-w.s0.radius)*e,w.s0.phi+(w.s1.phi-w.s0.phi)*e,w.s0.theta+w.d*e);
  cam.position.setFromSpherical(sp).add(tg);cam.lookAt(tg);return k===1}
