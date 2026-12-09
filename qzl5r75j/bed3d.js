// bed3d.js: мягкая кровать мастерской (three r169 лежит рядом файлом).
// mount(canvas,{onFail,onState}) -> {story(p), config(cfg,ms), fabric(a,b), mode(name), resize(), state()}
// Рисует только по запросу (прокрутка, выбор, смена размера): постоянного цикла кадров нет.
const THREE_URL='./three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,PI=Math.PI,RAD=PI/180;
const seg=(p,a,b)=>sm(cl((p-a)/(b-a)));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const US=1.9,L=2.0,YB=.13,FH=.30,TH=.07,HN=1.28,HT=1.86;
export const FAB={green:'#2d4c40',teal:'#0a86a0',grey:'#8191a0',beige:'#bfb7aa'};

function axisGrid(half,r,k,q){const a=[];
  for(let j=0;j<=k;j++)a.push(-half+r-r*Math.cos(j/k*PI/2));
  const m=Math.max(1,Math.round((2*half-2*r)/q));for(let j=1;j<m;j++)a.push(-half+r+(2*half-2*r)*j/m);
  for(let j=k;j>=0;j--)a.push(half-r+r*Math.cos(j/k*PI/2));return a}

/* мягкий брусок: скруглённые кромки с гладкими нормалями, грани слегка надуты */
function softBox(T,w,h,d,r,o={}){const k=o.k||4,q=o.q||.1,puff=o.puff||0,hx=w/2,hy=h/2,hz=d/2;r=Math.min(r,hx,hy,hz);
  const ax=axisGrid(hx,r,k,q),ay=axisGrid(hy,r,k,q),az=axisGrid(hz,r,k,q),P=[],N=[],U=[],I=[];
  const put=(x,y,z,f)=>{const ix=cl(x,-(hx-r),hx-r),iy=cl(y,-(hy-r),hy-r),iz=cl(z,-(hz-r),hz-r);
    let nx=x-ix,ny=y-iy,nz=z-iz;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    let px=ix+nx*r,py=iy+ny*r,pz=iz+nz*r;
    if(puff){const bu=Math.max(0,1-(x/hx)**2),bv=Math.max(0,1-(y/hy)**2),bw=Math.max(0,1-(z/hz)**2),a=puff*(nx*nx*bv*bw+ny*ny*bu*bw+nz*nz*bu*bv);px+=nx*a;py+=ny*a;pz+=nz*a}
    P.push(px,py,pz);N.push(nx,ny,nz);
    if(f===0)U.push(z*US,y*US);else if(f===1)U.push(x*US,z*US);else U.push(x*US,y*US)};
  const face=(A,B,f,fn,flip)=>{const base=P.length/3,na=A.length,nb=B.length;
    for(let j=0;j<nb;j++)for(let i=0;i<na;i++){const v=fn(A[i],B[j]);put(v[0],v[1],v[2],f)}
    for(let j=0;j<nb-1;j++)for(let i=0;i<na-1;i++){const a=base+j*na+i,b=a+1,c=a+na,e=c+1;if(flip)I.push(a,c,b,b,c,e);else I.push(a,b,c,b,e,c)}};
  face(az,ay,0,(a,b)=>[hx,b,a],true);face(az,ay,0,(a,b)=>[-hx,b,a],false);
  face(ax,az,1,(a,b)=>[a,hy,b],true);face(ax,az,1,(a,b)=>[a,-hy,b],false);
  face(ax,ay,2,(a,b)=>[a,b,hz],false);face(ax,ay,2,(a,b)=>[a,b,-hz],true);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);return g}

function cv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}

export async function mount(canvas,{onFail,onState}={}){
  let T,renderer;
  try{T=await import(THREE_URL);renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  const coarse=matchMedia('(pointer:coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,coarse?1.5:1.75));renderer.setClearColor(0,0);
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=.94;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const R=rng(7),scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.3,60),root=new T.Group();scene.add(root);

  /* студия: светлые панели в окружении, один ключевой свет с мягкой тенью */
  const envS=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
  const panel=(r,g,b,sx,sy,sz,x,y,z)=>{const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);envS.add(m)};
  panel(.66,.65,.63,24,24,24,0,0,0);panel(4.2,4.1,3.9,9,.1,7,0,7,0);panel(5.2,5,4.7,.1,5,6,-7,3,2);panel(2.2,2.3,2.5,.1,5,5,7,3,-2);panel(3,2.9,2.8,7,4,.1,0,3,8);panel(.9,.87,.83,30,.1,30,0,-2,0);
  const pm=new T.PMREMGenerator(renderer),env=pm.fromScene(envS,.04).texture;pm.dispose();envS.traverse(o=>o.material&&o.material.dispose());bx.dispose();
  scene.environment=env;
  const key=new T.DirectionalLight(0xfff4e8,2.2);key.position.set(-4.4,5.2,3.0);scene.add(key,key.target);key.target.position.set(0,.4,0);
  key.castShadow=true;{const s=key.shadow,c=s.camera;s.mapSize.set(coarse?1024:2048,coarse?1024:2048);s.radius=7;s.bias=-.0004;s.normalBias=.03;c.near=1;c.far=16;c.left=-3.2;c.right=3.2;c.top=3.2;c.bottom=-3.2;c.updateProjectionMatrix()}
  const hemi=new T.HemisphereLight(0xffffff,0xd9d3c8,.6);scene.add(hemi);
  const rim=new T.DirectionalLight(0xe8efff,.7);rim.position.set(3.5,3,-4);scene.add(rim);
  const led=new T.PointLight(0x5c86ff,0,1.25,1.4);led.position.set(0,.03,.5);scene.add(led);

  /* фактура велюра: мягкие разводы и мелкое зерно, бесшовно */
  const tFab=(()=>{const c=cv(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);
      for(let i=0;i<220;i++){const x=R()*w,y=R()*h,r=16+R()*56,dk=R()<.55,a=.01+R()*.022,sy=.45+R()*.5,rot=R()*3;
        for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(x+ox,y+oy);g.rotate(rot);g.scale(1,sy);
          const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,dk?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a*1.6})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()}}
      const id=g.getImageData(0,0,w,h),d=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=(R()-.5)*13+((x+y)%3===0?-4:0)+((x-y)%4===0?-3:0);d[i]=cl(d[i]+n,0,255);d[i+1]=cl(d[i+1]+n,0,255);d[i+2]=cl(d[i+2]+n,0,255)}g.putImageData(id,0,0)});
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
  const tGlow=(()=>{const c=cv(128,128,(g,w,h)=>{const id=g.createImageData(w,h),d=id.data;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=Math.abs(x+.5-w/2)/(w/2),py=Math.abs(y+.5-h/2)/(h/2),qx=Math.max(px-.5,0),qy=Math.max(py-.56,0),sd=Math.hypot(qx,qy);
        const v=Math.exp(-(sd*sd)/(.2*.2)),i=(y*w+x)*4;d[i]=92;d[i+1]=134;d[i+2]=255;d[i+3]=Math.round(255*cl(v))}g.putImageData(id,0,0)});return new T.CanvasTexture(c)})();

  /* ткань: новый цвет проходит по кровати волной, как при перетяжке */
  const U={a:{value:new T.Color(FAB.green)},b:{value:new T.Color(FAB.green)},w:{value:-9}};
  const wave=(m,mul,tag)=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uA:U.a,uB:U.b,uW:U.w,uMul:{value:mul}});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;')
        .replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_INSTANCING\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uA;uniform vec3 uB;uniform float uW;uniform float uMul;varying vec3 vWP;')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );',`float wf=uW+.08*sin(vWP.y*7.+vWP.z*5.)+.05*sin(vWP.z*12.-vWP.y*4.);
float wt=1.-smoothstep(wf-.05,wf+.05,vWP.x);float crest=exp(-pow((vWP.x-wf)/.07,2.))*step(-2.4,uW)*step(uW,2.4);
vec4 diffuseColor=vec4(mix(uA,uB,wt)*uMul*(1.+.3*crest),opacity);`)};
    m.customProgramCacheKey=()=>'bedwave'+tag;return m};
  const fabP={color:'#ffffff',map:tFab,bumpMap:tFab,bumpScale:.8,roughness:.92,sheen:1,sheenRoughness:.48,sheenColor:new T.Color('#8a8a8a')};
  const M={fab:wave(new T.MeshPhysicalMaterial(fabP),1,'f'),
    cush:wave(new T.MeshPhysicalMaterial({...fabP,vertexColors:true}),1,'c'),
    btn:wave(new T.MeshPhysicalMaterial({...fabP,bumpMap:null,roughness:.8}),.82,'b'),
    mat:new T.MeshPhysicalMaterial({color:'#cbc8c1',map:tFab,roughness:.95,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#ffffff')}),
    pil:new T.MeshPhysicalMaterial({color:'#c6c3bc',map:tFab,roughness:.95,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#ffffff')}),
    lam:new T.MeshStandardMaterial({color:'#d8cab6',roughness:.6}),
    leg:new T.MeshStandardMaterial({color:'#1a1a1a',roughness:.45,metalness:.5}),
    steel:new T.MeshStandardMaterial({color:'#9aa0a6',roughness:.35,metalness:.8}),
    dark:new T.MeshStandardMaterial({color:'#23252a',roughness:.8}),
    ledm:new T.MeshBasicMaterial({color:'#9db8ff',transparent:true,opacity:0}),
    glow:new T.MeshBasicMaterial({map:tGlow,transparent:true,opacity:0,depthWrite:false})};
  const floor=new T.Mesh(new T.PlaneGeometry(16,16),new T.ShadowMaterial({opacity:.2}));floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);

  /* ===== сборка под ширину спального места ===== */
  let W=0,B=null; // B: части текущей кровати
  const S={P:0,wT:0,wS:0,wG:0,H:HN,float:0,lift:0,night:0,w:0,az:-38,el:16,d:7.4,lx:0,ly:.55,lz:0,cx:.5,cy:.5};
  const sh=o=>{o.castShadow=true;o.receiveShadow=true;return o};
  function build(w){if(B){root.remove(B.g);B.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
    W=w;const g=new T.Group(),wo=W+.16,hwo=wo/2;root.add(g);
    const side=softBox(T,TH,FH,L+.16,.03,{puff:.004});
    for(const sx of[-1,1]){const m=sh(new T.Mesh(side,M.fab));m.position.set(sx*(hwo-TH/2),YB+FH/2,0);g.add(m)}
    const end=softBox(T,W+.02,FH,TH,.03,{puff:.004});
    const foot=sh(new T.Mesh(end,M.fab));foot.position.set(0,YB+FH/2,L/2+.045);g.add(foot);
    const headw=sh(new T.Mesh(end,M.fab));headw.position.set(0,YB+FH/2,-L/2-.045);g.add(headw);
    const inner=new T.Mesh(new T.BoxGeometry(W+.02,.02,L+.02),M.lam);inner.position.set(0,YB+.03,0);inner.receiveShadow=true;g.add(inner);
    /* крышка: настил, матрас, подушки; поворот вокруг изголовья */
    const lid=new T.Group();lid.position.set(0,YB+.19,-L/2);g.add(lid);
    const deck=sh(new T.Mesh(new T.BoxGeometry(W,.025,L-.02),M.lam));deck.position.set(0,.0125,L/2);lid.add(deck);
    const mat=sh(new T.Mesh(softBox(T,W-.01,.22,L-.03,.05,{puff:.012,q:.12}),M.mat));mat.position.set(0,.135,L/2);lid.add(mat);
    const pg=softBox(T,.54,.15,.4,.07,{puff:.055,q:.06,k:5});
    const px=W<1.2?[0]:W<1.5?[-.33,.33]:W<1.7?[-.37,.37]:[-.43,.43];
    px.forEach((x,i)=>{const p=sh(new T.Mesh(pg,M.pil));p.position.set(x,.245+.07,.27);p.rotation.set(-.1,i?-.06:.07,i?.02:-.03);lid.add(p)});
    /* газлифты */
    const sg=new T.CylinderGeometry(.009,.009,1,10),struts=[];
    for(const sx of[-1,1]){const s=new T.Mesh(sg,M.steel);s.visible=false;g.add(s);struts.push({m:s,x:sx*(W/2-.035)})}
    /* ножки, цоколь парящей кровати, подсветка */
    const lg=new T.CylinderGeometry(.02,.012,YB+.01,14),legs=[];
    for(const sx of[-1,1])for(const sz of[-1,1]){const l=sh(new T.Mesh(lg,M.leg));l.position.set(sx*(hwo-.1),(YB+.01)/2,sz*(L/2-.06));l.rotation.set(sz*-.1,0,sx*.1);g.add(l);legs.push(l)}
    const plinth=new T.Mesh(new T.BoxGeometry(wo-.5,YB,L-.4),M.dark);plinth.position.set(0,YB/2,0);plinth.castShadow=true;g.add(plinth);
    const leds=new T.Group();g.add(leds);
    const l1=new T.BoxGeometry(.012,.012,L-.1),l2=new T.BoxGeometry(wo-.2,.012,.012);
    for(const sx of[-1,1]){const m=new T.Mesh(l1,M.ledm);m.position.set(sx*(hwo-.1),YB-.008,0);leds.add(m)}
    {const m=new T.Mesh(l2,M.ledm);m.position.set(0,YB-.008,L/2-.02);leds.add(m)}
    const glow=new T.Mesh(new T.PlaneGeometry(wo+1.5,L+1.7),M.glow);glow.rotation.x=-PI/2;glow.position.set(0,.006,.1);g.add(glow);
    /* изголовье: корпус и подушка-лицо, лицо пересчитывается при каждом изменении */
    const hb=sh(new T.Mesh(new T.BufferGeometry(),M.fab));g.add(hb);
    const nx=Math.round(wo/.0105),ny=152,cg=new T.BufferGeometry(),n=(nx+1)*(ny+1),idx=[];
    cg.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));cg.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*3),3));cg.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));cg.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,e=c+1;idx.push(a,b,c,b,e,c)}cg.setIndex(idx);
    const cush=sh(new T.Mesh(cg,M.cush));cush.position.set(0,0,-L/2-.08);cush.frustumCulled=false;g.add(cush);
    const btn=new T.InstancedMesh(new T.SphereGeometry(.0125,14,10),M.btn,600);btn.frustumCulled=false;btn.castShadow=false;btn.receiveShadow=true;btn.position.copy(cush.position);g.add(btn);
    B={g,lid,struts,legs,plinth,leds,glow,hb,cush,btn,nx,ny,wo,zs:new Float32Array(n),hbH:0,total:0,pulled:0}}

  /* ===== поле высот изголовья: гладкое, полосы, каретная стяжка, геометрия ===== */
  const SX=.115,SY=.098,Y0=.66,YM=.57,TB=.042,RE=.05;
  const GSEG=[[-.2,.58,-1,.3],[-.2,.58,-.5,1],[-.2,.58,.14,0],[-.2,.58,.42,.5],[.42,.5,.26,1],[.42,.5,1,.74],[.42,.5,.14,0]];
  const pulls=new Map();
  const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  function pull(si,ti){const k=si*4096+ti;let v=pulls.get(k);if(v===undefined){const by=Y0+(si-ti)*SY,ord=cl((by-YM)/(HN-YM))*.82+hash(si,ti)*.12;v=sm(cl((S.P*1.24-ord)/.24));pulls.set(k,v)}return v}
  function field(x,y,H,hw){const de=Math.min(x+hw,hw-x,H-y,y+.2),e=de>=RE?1:Math.sqrt(Math.max(0,1-(1-de/RE)**2));let z=TB;
    if(S.wS>.001){const n=Math.max(3,Math.round(hw*2/.175)),f=(x+hw)/(hw*2)*n,fr=f-Math.floor(f);z+=S.wS*.046*(Math.pow(Math.sin(PI*fr),.34)-.62)}
    if(S.wT>.001&&S.P>.001){const m=sm(cl((y-YM+.05)/.09));if(m>0){const a=x/SX,b=(y-Y0)/SY,s=(a+b)/2,t=(a-b)/2,s0=Math.floor(s),t0=Math.floor(t),cs=s-s0,ct=t-t0;
      const pl=(pull(s0,t0)*(1-cs)+pull(s0+1,t0)*cs)*(1-ct)+(pull(s0,t0+1)*(1-cs)+pull(s0+1,t0+1)*cs)*ct;
      if(pl>0){const bulge=Math.pow(Math.sin(PI*cs)*Math.sin(PI*ct),.5),rs=Math.round(s),rt=Math.round(t),bxp=(rs+rt)*SX,byp=Y0+(rs-rt)*SY,db2=(x-bxp)**2+(y-byp)**2;
        z+=S.wT*m*pl*(.046*bulge-.026-.012*Math.exp(-db2/(.018*.018)))}}}
    if(S.wG>.001){let dm=9;const u=x/hw,v=y/H;for(const q of GSEG){const ax=q[0]*hw,ay=q[1]*H,bx2=q[2]*hw,by2=q[3]*H,vx=bx2-ax,vy=by2-ay,tt=cl(((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)),d=Math.hypot(x-ax-vx*tt,y-ay-vy*tt);if(d<dm)dm=d}
      z+=S.wG*(.008-.022*Math.exp(-(dm*dm)/(.012*.012)))}
    return e*z}
  const dum=new T.Object3D();
  function headUpdate(){const b=B,H=S.H,hw=b.wo/2,sig=[S.P,S.wT,S.wS,S.wG,H].map(v=>v.toFixed(4)).join();if(b.sig===sig)return;b.sig=sig;
    if(Math.abs(b.hbH-H)>.0008){b.hb.geometry.dispose();b.hb.geometry=softBox(T,b.wo,H,.1,.035,{q:.14});b.hb.position.set(0,H/2,-L/2-.13);b.hbH=H}
    pulls.clear();const nx=b.nx,ny=b.ny,p=b.cush.geometry.attributes.position,nr=b.cush.geometry.attributes.normal,uv=b.cush.geometry.attributes.uv,co=b.cush.geometry.attributes.color.array,zs=b.zs,dx=b.wo/nx,dy=H/ny,pa=p.array,na=nr.array,ua=uv.array;
    for(let j=0,k=0;j<=ny;j++){const y=j*dy;for(let i=0;i<=nx;i++,k++){const x=-hw+i*dx,z=field(x,y,H,hw);zs[k]=z;pa[k*3]=x;pa[k*3+1]=y;pa[k*3+2]=z;ua[k*2]=x*US;ua[k*2+1]=y*US}}
    for(let j=0,k=0;j<=ny;j++)for(let i=0;i<=nx;i++,k++){const zl=zs[k-(i>0?1:0)],zr=zs[k+(i<nx?1:0)],zd=zs[k-(j>0?nx+1:0)],zu=zs[k+(j<ny?nx+1:0)];
      let ax=-(zr-zl)/((i>0&&i<nx?2:1)*dx),ay=-(zu-zd)/((j>0&&j<ny?2:1)*dy);const l=Math.hypot(ax,ay,1);na[k*3]=ax/l;na[k*3+1]=ay/l;na[k*3+2]=1/l;
      const x=-hw+i*dx,y=j*dy,de=Math.min(x+hw,hw-x,H-y,y+.2),ao=de<RE?1:cl(1+(zs[k]-TB)*15,.5,1.1);co[k*3]=co[k*3+1]=co[k*3+2]=ao}
    b.cush.geometry.attributes.color.needsUpdate=true;
    p.needsUpdate=nr.needsUpdate=uv.needsUpdate=true;
    /* пуговицы */
    let c=0,pulled=0;
    if(S.wT>.02&&S.P>.001){const smax=Math.ceil((hw/SX+(H-Y0)/SY)/2)+2;
      for(let si=-smax;si<=smax;si++)for(let ti=-smax;ti<=smax;ti++){const bxp=(si+ti)*SX,byp=Y0+(si-ti)*SY;if(Math.abs(bxp)>hw-.06||byp<YM+.03||byp>H-.06||c>=600)continue;
        const pl=pull(si,ti);if(pl>.6)pulled++;const sc=S.wT*sm(cl(pl*3.2));if(sc<.02){continue}
        dum.position.set(bxp,byp,TB+S.wT*pl*(-.026-.012)+.0065);dum.scale.set(sc,sc,sc*.6);dum.updateMatrix();b.btn.setMatrixAt(c++,dum.matrix)}
      let tot=0;for(let si=-smax;si<=smax;si++)for(let ti=-smax;ti<=smax;ti++){const bxp=(si+ti)*SX,byp=Y0+(si-ti)*SY;if(Math.abs(bxp)>hw-.06||byp<YM+.03||byp>H-.06)continue;tot++}b.total=tot}
    b.btn.count=c;b.btn.instanceMatrix.needsUpdate=true;b.pulled=pulled}

  const va=new T.Vector3(),vb=new T.Vector3(),up=new T.Vector3(0,1,0);
  function apply(){const b=B;headUpdate();
    const th=-S.lift*.62;b.lid.rotation.x=th;
    for(const s of b.struts){s.m.visible=S.lift>.03;if(!s.m.visible)continue;const y=-.01,z=.95;va.set(s.x,YB+.07,-L/2+.42);vb.set(s.x,YB+.19+y*Math.cos(th)-z*Math.sin(th),-L/2+y*Math.sin(th)+z*Math.cos(th));
      const len=va.distanceTo(vb);s.m.position.copy(va).add(vb).multiplyScalar(.5);s.m.scale.set(1,len,1);s.m.quaternion.setFromUnitVectors(up,vb.sub(va).normalize())}
    const f=S.float;for(const l of b.legs){l.scale.set(1,Math.max(.001,1-f),1);l.position.y=YB-(YB+.01)/2*(1-f)+.005;l.visible=f<.98}
    b.plinth.visible=f>.02;b.plinth.scale.set(1,Math.max(.001,f),1);b.plinth.position.y=YB-YB/2*f;
    M.ledm.opacity=f;b.leds.visible=f>.02;M.glow.opacity=f*(.42+.5*S.night);b.glow.visible=f>.02;led.intensity=f*(1.2+5*S.night);
    const n=S.night;key.intensity=mix(2.2,.32,n);hemi.intensity=mix(.6,.16,n);rim.intensity=mix(.7,.5,n);scene.environmentIntensity=mix(.5,.14,n);floor.material.opacity=mix(.2,.42,n);
    U.w.value=mix(-1.7,1.7,S.w)}
  function camera(){const w=canvas.clientWidth||1,h=canvas.clientHeight||1,az=S.az*RAD,el=S.el*RAD;
    cam.position.set(S.lx+S.d*Math.sin(az)*Math.cos(el),S.ly+S.d*Math.sin(el),S.lz+S.d*Math.cos(az)*Math.cos(el));cam.lookAt(S.lx,S.ly,S.lz);
    cam.aspect=w/h;cam.setViewOffset(w,h,(0.5-S.cx)*w,(0.5-S.cy)*h,w,h);cam.updateProjectionMatrix()}
  let raf=0;const draw=()=>{raf=0;apply();camera();renderer.render(scene,cam);onState&&onState(info())};
  const render=()=>{if(!raf)raf=requestAnimationFrame(draw)};
  const info=()=>({pulled:B.pulled,total:B.total,H:S.H,lift:S.lift,float:S.float,night:S.night,w:S.w,P:S.P});
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);render()}

  /* ===== сюжет по прокрутке: одна кровать, шесть остановок ===== */
  const KL=[[-38,15,5.0,0,.55,0,.64,.55],[-24,5,3.5,0,.97,-.9,.68,.5],[-27,9,6.6,0,.98,-.25,.6,.55],[-50,4,6.2,0,.75,0,.6,.55],[-60,19,6.2,0,.72,0,.58,.55],[33,15,5.5,0,.55,0,.62,.55]];
  const KP=[[-27,24,11,0,.5,0,.5,.3],[-14,8,9.2,0,.9,-.9,.5,.3],[-22,13,11.6,0,.95,-.2,.5,.36],[-34,7,11.4,0,.7,0,.5,.36],[-48,20,11.6,0,.7,0,.5,.36],[25,22,10.2,0,.5,0,.5,.34]];
  const CUT=[[.06,.14],[.30,.38],[.48,.56],[.66,.73],[.84,.90]];
  let MODE='story',P0=0;
  function story(p){P0=p;if(MODE!=='story')return;const w=canvas.clientWidth||1,h=canvas.clientHeight||1,port=w/h<1,K=port?KP:KL;
    let i=0,t=0;for(let c=0;c<CUT.length;c++){if(p>=CUT[c][1]){i=c+1;t=0}else if(p>CUT[c][0]){i=c;t=seg(p,CUT[c][0],CUT[c][1]);break}else break}
    const a=K[i],b=K[Math.min(i+1,K.length-1)];
    S.az=mix(a[0],b[0],t);S.el=mix(a[1],b[1],t);S.d=mix(a[2],b[2],t);S.lx=mix(a[3],b[3],t);S.ly=mix(a[4],b[4],t);S.lz=mix(a[5],b[5],t);
    S.cx=mix(a[6],b[6],t);S.cy=mix(a[7],b[7],t);
    const back=seg(p,.84,.9);
    S.wT=Math.max(1-seg(p,.33,.42),back);S.P=p<.6?seg(p,.09,.30):back;
    S.wS=seg(p,.36,.46)*(1-seg(p,.66,.73));S.wG=0;
    S.H=mix(HN,HT,seg(p,.34,.47)*(1-seg(p,.66,.73)));
    S.night=seg(p,.5,.57)*(1-seg(p,.655,.71));S.float=seg(p,.51,.6)*(1-seg(p,.655,.7));
    S.lift=seg(p,.715,.80)*(1-seg(p,.835,.88));
    render()}

  /* ===== калькулятор: кровать по параметрам, крутится пальцем ===== */
  let tw=0,drag=0;
  function config(c,ms=450){MODE='config';if(c.W&&Math.abs(c.W-W)>.001){build(c.W)}
    const to={P:c.head==='tuft'?1:0,wT:c.head==='tuft'?1:0,wS:c.head==='stripes'?1:0,wG:c.head==='geom'?1:0,H:c.tall?HT:HN,float:c.float?1:0,lift:c.lift?1:0,night:0};
    const from={};for(const k in to)from[k]=S[k];if(to.wT&&!from.wT)from.P=0;
    const port=(canvas.clientWidth||1)/(canvas.clientHeight||1)<.9;
    Object.assign(S,{el:c.lift?20:15,d:(port?9.6:6.3)+(c.tall?.9:0)+(c.lift?.5:0),lx:0,ly:c.tall?.9:.62,lz:0,cx:.5,cy:.52});S.az=(c.lift?-56:-36)+drag;
    cancelAnimationFrame(tw);const t0=performance.now();
    const step=now=>{const t=ms?cl((now-t0)/ms):1,e=1-Math.pow(1-t,3);for(const k in to)S[k]=mix(from[k],to[k],e);S.wT=Math.max(S.wT,0);draw();if(t<1)tw=requestAnimationFrame(step)};
    if(ms)tw=requestAnimationFrame(step);else step(t0+1)}
  function fabric(a,b){U.a.value.set(FAB[a]||a);U.b.value.set(FAB[b]||b);render()}
  function mode(m){MODE=m;if(m==='story'){cancelAnimationFrame(tw);if(Math.abs(W-1.6)>.001)build(1.6);drag=0;story(P0)}}
  /* вращение пальцем в калькуляторе */
  let px0=null;canvas.addEventListener('pointerdown',e=>{if(MODE!=='config')return;px0=e.clientX;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(px0===null||MODE!=='config')return;const dx=e.clientX-px0;px0=e.clientX;drag=cl(drag+dx*.35,-70,110);S.az+=dx*.35;render()});
  const end=()=>{px0=null};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault()});canvas.addEventListener('webglcontextrestored',()=>render());

  build(1.6);resize();
  return{story,config,fabric,mode,resize,render,state:info,wave:w=>{S.w=w;render()}}}
