/* Bes Mas: обеденная группа из сосны поверх движка kitchen3d (A2).
   Кухня движка скрыта: от него берём свет, студийное окружение, тени, отражение пола и камеру (shot/blend).
   Всё остальное строится здесь: брус, детали стола и стула с шипами и пазами, сборка, четыре стула,
   клеймо BES MAS, которое выжигается на столешнице, и светлая комната деревянного дома с лампой на вечер.
   Режимы: scene (сцена по прокрутке, prog(p)) и config (конструктор, set(cfg)).
   Координаты: стол в центре, длинная сторона по x, пол y=0, задняя стена z=BZ. */
import {mount as kMount} from './kitchen3d.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,eo=x=>1-Math.pow(1-x,3);
const seg=(p,a,b)=>cl((p-a)/(b-a));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};

/* доли прокрутки сцены: страница берёт те же числа для подписей */
export const PH={split:[.04,.17],frame:[.21,.36],top:[.39,.53],burn:[.58,.7],room:[.75,.86],eve:[.9,.97]};

/* стол и стул, метры */
const TY=.76,TT=.04,LEGW=.068,APH=.1,APT=.024,TEN=.034;
const SW=.42,SD=.42,SY=.46,ST=.03,SL=.034,BH=.93;
/* комната */
const BZ=-1.55,LX=-2.45,WH=3.1,ROWH=.2,WIN=[.45,1.65,.92,2.18];
export const FIN={nat:{n:'Натуральная сосна',c:'#ffffff',r:.5,m:'pine'},dark:{n:'Тёмная морилка',c:'#5c3d28',r:.42,m:'pine'},white:{n:'Белый',c:'#f3f1ec',r:.4,m:'paint'},ivory:{n:'Слоновая кость',c:'#ecdfc5',r:.4,m:'paint'}};
export const MODELS=['sajdam','klassik','gorizontal','vertikal','ingolf'];

export async function mount(canvas,{onFail,mode='scene',maxDpr=1.6,quality='auto',onFrame=null}={}){
  const CFG=mode==='config';let W=null;
  const K=await kMount(canvas,{onFail,maxDpr,quality,room:false,floor:false,taps:false,wheel:'never',keyDir:[.5,.7,-.5],azLim:[-1.4,1.4],
    fitPortrait:false,window:false,halos:false,extra:a=>{W=world(a);return W}});
  if(!K||!W)return null;
  W.K=K;K.frame([-1.4,0,-1,1.4,1.2,1],[LX,0,BZ,2.6,2.4,1.6]);
  K.set({layout:'straight',lengths:[1.2],facade:{color:'#e9e6df',finish:'film'},top:{color:'#c49a66',kind:'oak'},handles:'none',uppers:false},true);
  K.view('front',true);W.hideKit();await W.ready;W.warm();

  function world({T,scene,cam,renderer,canvas,kick,info}){
  const nav=navigator,LOW=quality==='low'||(quality!=='high'&&((nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4)));
  const SH=()=>renderer.shadowMap.enabled,shDirty=()=>{if(SH())renderer.shadowMap.needsUpdate=true};
  const R=rng(23),tmpG=[],texs=[],mats=[];

  /* ---------- текстуры ---------- */
  const tex=(c,srgb=true,wrap=true)=>{const t=new T.CanvasTexture(c);if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texs.push(t);return t};
  const ld=new T.TextureLoader();
  /* сосна: pine.webp 1024², волокно вдоль u. Зеркальный повтор: шва не видно */
  const tPine=tex(cv(4,4,(g)=>{g.fillStyle='#e9cf9e';g.fillRect(0,0,4,4)}));
  const tLogo=tex(cv(4,4,()=>{}),true,false);
  const ready=Promise.all([
    ld.loadAsync(new URL('./pine.webp',import.meta.url).href).then(t=>{t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texs.push(t);for(const m of pineMats)m.map=t,m.needsUpdate=true;mFloorB.map=tFloor}).catch(()=>{}),
    ld.loadAsync(new URL('./img/logo.webp',import.meta.url).href).then(t=>{t.colorSpace=T.NoColorSpace;t.anisotropy=8;texs.push(t);mBurn.alphaMap=t;mBurn.needsUpdate=true;mBurn.visible=true}).catch(()=>{})]);
  /* краска: почти ровная, сквозь неё чуть читается волокно */
  const tPaint=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const r=rng(4);
    for(let i=0;i<70;i++){g.strokeStyle=`rgba(150,140,125,${.03+r()*.05})`;g.lineWidth=1+r()*2;g.beginPath();const y=r()*h;g.moveTo(0,y);for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x*.02+i)*3);g.stroke()}}));
  /* пол: тёмные доски, как их терраса */
  const tFloor=tex(cv(1024,1024,(g,w,h)=>{const n=8,ph=h/n,r=rng(9);
    for(let row=0;row<n;row++){const off=r()*w;for(let k=-1;k<2;k++){const x=k*w*.62+off%(w*.62),v=r();
      g.fillStyle=`hsl(${22+v*6},${32+v*10}%,${26+v*9}%)`;g.fillRect(x,row*ph,w*.62,ph);
      for(let i=0;i<34;i++){g.strokeStyle=`rgba(${r()<.5?'20,10,4':'120,80,50'},${.05+r()*.1})`;g.lineWidth=.6+r()*1.8;g.beginPath();const y=row*ph+r()*ph,a=r()*6,f=.004+r()*.01;
        g.moveTo(x,y);for(let xx=0;xx<=w*.62;xx+=20)g.lineTo(x+xx,y+Math.sin(xx*f+a)*3.5);g.stroke()}
      g.fillStyle='rgba(10,5,2,.55)';g.fillRect(x,row*ph,2,ph)}
      g.fillStyle='rgba(10,5,2,.6)';g.fillRect(0,row*ph,w,2);g.fillStyle='rgba(255,220,180,.08)';g.fillRect(0,row*ph+2,w,1)}}));
  tFloor.repeat.set(30/1.6,30/1.6);
  const tRad=tex(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}),false,false);
  const tBlob=tex(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.55,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}),false,false);
  /* дым: мягкое неровное облачко */
  const tSmoke=tex(cv(128,128,(g,w)=>{const r=rng(12);for(let i=0;i<26;i++){const x=w*(.3+r()*.4),y=w*(.3+r()*.4),rr=w*(.08+r()*.2),gr=g.createRadialGradient(x,y,0,x,y,rr);
    gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}}),false,false);
  /* окно: якутское лето (небо, сопки, река, луг) и вечер */
  const sky=night=>tex(cv(512,512,(g,w,h)=>{const r=rng(5),gr=g.createLinearGradient(0,0,0,h*.6);
    if(night){gr.addColorStop(0,'#0f1a33');gr.addColorStop(1,'#33405e')}else{gr.addColorStop(0,'#2f6fd0');gr.addColorStop(1,'#a8c8ee')}
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle=night?'#151b24':'#4a6b45';g.beginPath();g.moveTo(0,h*.56);for(let x=0;x<=w;x+=8)g.lineTo(x,h*.5-Math.sin(x*.012)*h*.04-Math.sin(x*.04+1)*h*.012);g.lineTo(w,h*.62);g.lineTo(0,h*.62);g.fill();
    g.fillStyle=night?'#26324a':'#3f6fae';g.fillRect(0,h*.6,w,h*.05);
    g.fillStyle=night?'#1a2218':'#7aa14b';g.fillRect(0,h*.65,w,h);
    if(night)for(let i=0;i<6;i++){g.fillStyle='rgba(255,200,120,.9)';g.fillRect(r()*w,h*.55+r()*8,3,3)}
    else for(let i=0;i<5;i++){const x=r()*w,y=h*.12+r()*h*.2;g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x,y,40+r()*40,6+r()*5,0,0,7);g.fill()}}),true,false);
  const tSkyD=sky(false),tSkyN=sky(true);

  /* ---------- материалы ---------- */
  const S=(c,r,o={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:r,...o});mats.push(m);return m};
  const mNat=S('#ffffff',.5,{map:tPine});                       /* сцена: натуральная сосна */
  const mRough=S('#e2cba4',.92,{map:tPine});                    /* брус: пиленый, матовый */
  const mWallW=S('#efe7d9',.82,{map:tPine});                    /* стены дома: брус, чуть выбеленный */
  const mFin=S('#ffffff',.5,{map:tPine});                       /* конструктор: текущая отделка */
  const pineMats=[mNat,mRough,mWallW,mFin];
  const mFloorB=S('#ffffff',.55,{map:tFloor,transparent:true,opacity:0});
  const mHole=S('#4a2d18',1),mMetal=S('#1f1d1b',.42,{metalness:.65}),mFabric=S('#2b4c80',.95),mFrame=S('#f2efe8',.4),mCord=S('#151413',.6);
  const mShade=S('#1d1c1a',.38,{metalness:.55,side:T.DoubleSide,emissive:'#ffb15e',emissiveIntensity:0});
  const mBulb=new T.MeshBasicMaterial({color:'#d9d4c8',toneMapped:false});mats.push(mBulb);
  const mPane=new T.MeshStandardMaterial({color:'#eef4f8',roughness:.05,transparent:true,opacity:.14,depthWrite:false});mats.push(mPane);
  const mSkyD=new T.MeshBasicMaterial({map:tSkyD,toneMapped:false}),mSkyN=new T.MeshBasicMaterial({map:tSkyN,toneMapped:false,transparent:true,opacity:0,depthWrite:false});mats.push(mSkyD,mSkyN);
  const mCatch=new T.ShadowMaterial({opacity:.2,depthWrite:false});mats.push(mCatch);
  const add={transparent:true,depthWrite:false,toneMapped:false};
  const mBlob=new T.MeshBasicMaterial({color:'#2a1a0e',alphaMap:tBlob,opacity:0,...add,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mats.push(mBlob);
  const mGlow=new T.SpriteMaterial({color:'#ffbf75',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});mats.push(mGlow);
  const mPool=new T.MeshBasicMaterial({color:'#ffb066',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});mats.push(mPool);
  const mSun=new T.MeshBasicMaterial({color:'#fff0d2',map:tBlob,blending:T.AdditiveBlending,opacity:0,...add});mats.push(mSun);
  /* клеймо: тёмный ожог по маске их логотипа. uB 0..1 ведёт фронт слева направо, на фронте тлеет оранжевая кромка */
  const mBurn=new T.MeshStandardMaterial({color:'#2a1408',roughness:.95,transparent:true,depthWrite:false,alphaMap:tLogo,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});mats.push(mBurn);
  const BU={uB:{value:CFG?1:0}};mBurn.visible=false;
  mBurn.onBeforeCompile=s=>{s.uniforms.uB=BU.uB;
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uB;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
      .replace('#include <alphamap_fragment>',`float emK=0.;{vec2 u=vAlphaMapUv;float la=texture2D(alphaMap,u).a,lb=texture2D(alphaMap,u,3.5).a;
        float nz=.5+.28*sin(u.y*37.+1.3)+.22*sin(u.y*91.+u.x*13.);float th=u.x*.86+nz*.1+.02;float fr=uB*1.18-.08;
        float bt=smoothstep(th-.015,th+.015,fr);emK=exp(-pow((fr-th)/.03,2.))*la*(1.-smoothstep(.97,1.,uB));
        diffuseColor.rgb=mix(vec3(.45,.24,.1),diffuseColor.rgb,clamp(la*1.3-.1,0.,1.));diffuseColor.a=clamp(la*.96+lb*.3,0.,1.)*bt;}`)
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.4,.08)*emK*4.;')};
  mBurn.customProgramCacheKey=()=>'bmburn';
  const FLAT=new Set([mBulb,mPane,mSkyD,mSkyN,mCatch,mBlob,mPool,mSun,mBurn,mFloorB]);

  /* ---------- геометрия ---------- */
  /* брусок со скруглёнными рёбрами; волокно вдоль оси ax ('x'|'y'|'z'), su/sv сдвиг рисунка, чтобы детали не повторялись */
  function wbox(w,h,d,r=.003,ax='x',seed=1){r=Math.min(r,w/2.05,h/2.05,d/2.05);
    const a=w/2-r,b=h/2-r,s=new T.Shape(),cr=Math.min(r*.9,a,b);
    if(cr>.0004){s.moveTo(-a+cr,-b);s.lineTo(a-cr,-b);s.quadraticCurveTo(a,-b,a,-b+cr);s.lineTo(a,b-cr);s.quadraticCurveTo(a,b,a-cr,b);s.lineTo(-a+cr,b);s.quadraticCurveTo(-a,b,-a,b-cr);s.lineTo(-a,-b+cr);s.quadraticCurveTo(-a,-b,-a+cr,-b)}
    else{s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b)}
    const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0004,d-2*r),bevelEnabled:r>.0004,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:2});
    g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();woodUV(g,ax,seed);tmpG.push(g);return g}
  function woodUV(g,ax,seed){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),r=rng(seed*97+3),ou=r()*3,ov=r()*3,A='xyz'.indexOf(ax);
    for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],nn=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
      const dom=nn[0]>nn[1]&&nn[0]>nn[2]?0:nn[1]>nn[2]?1:2;let u,v;
      if(dom===A){const o=[0,1,2].filter(k=>k!==A);u=c[o[0]]*1.6;v=c[o[1]]*4}
      else{const o=3-A-dom;u=c[A];v=c[o]*4}
      uv[i*2]=u+ou;uv[i*2+1]=v+ov}
    g.setAttribute('uv',new T.BufferAttribute(uv,2))}
  const gBox=new T.BoxGeometry(1,1,1),gPlane=new T.PlaneGeometry(1,1),gSph=new T.SphereGeometry(1,16,10),gCyl=new T.CylinderGeometry(1,1,1,16);
  const gFlat=new T.PlaneGeometry(1,1);gFlat.rotateX(-Math.PI/2);
  const gRing=new T.RingGeometry(.93,1,64);gRing.rotateX(-Math.PI/2);tmpG.push(gBox,gPlane,gSph,gCyl,gFlat,gRing);
  const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};

  const root=new T.Group();scene.add(root);

  /* ---------- части: путь «из бруса → в разборе → на месте» ---------- */
  const parts=[];
  /* part: o объект, ex сдвиг в разборе, pre сдвиг перед вставкой (шип в паз), rot поворот в разборе, d задержка и dur по ходу сборки */
  function part(o,{ex=[0,0,0],pre=null,rot=[0,0,0],d=0,dur=.1,sp=null,grp=0,land=false}={}){
    const q={o,base:o.position.clone(),br:o.rotation.clone(),ex:new T.Vector3(...ex),pre:pre?new T.Vector3(...pre):null,rot,d,dur,sp:sp||null,grp,land,e:-1,landed:false};parts.push(q);return q}

  /* ---------- стол ---------- */
  function table(par,{shape='rect',L=1.6,D=.9,mat,legMat,seed=1,mortise=false,explode=false}){
    const g=new T.Group();par.add(g);const out={g,joints:[],burnAt:null,ps:[]};
    const lx=L/2-(shape==='oval'?.24:.12),lz=D/2-(shape==='oval'?.16:.1),LH=TY-TT;
    /* столешница: щит из пяти досок или овал */
    if(shape==='rect'){const n=5,pw=D/n;
      for(let i=0;i<n;i++){const m=mesh(g,wbox(L,TT,pw-.0025,.006,'x',seed+i),mat,0,TY-TT/2,-D/2+(i+.5)*pw);
        out.ps.push(part(m,{ex:[(i-2)*.05,.62+i*.05,(i-2)*.22],rot:[0,0,(i-2)*.05],d:.36+i*.05,dur:.13,land:i===4}))}}
    else{const s=new T.Shape(),N=64,a=L/2,b=D/2;for(let i=0;i<=N;i++){const t=i/N*Math.PI*2,c=Math.cos(t),sn=Math.sin(t),k=2.5,x=a*Math.sign(c)*Math.pow(Math.abs(c),2/k),y=b*Math.sign(sn)*Math.pow(Math.abs(sn),2/k);i?s.lineTo(x,y):s.moveTo(x,y)}
      const gg=new T.ExtrudeGeometry(s,{depth:TT-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2,curveSegments:N});gg.rotateX(-Math.PI/2);gg.translate(0,-(TT-.012)/2,0);gg.computeVertexNormals();
      const p=gg.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)+.4;uv[i*2+1]=p.getZ(i)*4+.7}gg.setAttribute('uv',new T.BufferAttribute(uv,2));tmpG.push(gg);
      out.ps.push(part(mesh(g,gg,mat,0,TY-TT/2,0),{ex:[0,.6,0],d:.4,dur:.15,land:true}))}
    /* ножки и царги на шипах */
    const legs=[];for(const sx of[-1,1])for(const sz of[-1,1]){const m=mesh(g,wbox(LEGW,LH,LEGW,.004,'y',seed+10+sx+sz*3),legMat,sx*lx,LH/2,sz*lz);legs.push(m);
      out.ps.push(part(m,{ex:[sx*.32,.06+(sx>0?.04:0),sz*.3],rot:[sz*.18,0,-sx*.14],d:.0+(sx+1)*.012+(sz+1)*.006,dur:.06,land:true}))}
    const ay=LH-APH/2-.01;
    const apron=(len,horizX,sgn)=>{const a=new T.Group(),w=horizX?len:APT,d=horizX?APT:len;
      mesh(a,wbox(w,APH,d,.003,horizX?'x':'z',seed+20+(horizX?1:2)+sgn),mat);
      /* шипы с обоих концов: заходят в ножку */
      for(const e of[-1,1]){const tx=horizX?e*(len/2+TEN/2):0,tz=horizX?0:e*(len/2+TEN/2);mesh(a,wbox(horizX?TEN:.012,APH*.62,horizX?.012:TEN,.002,horizX?'x':'z',seed+30),mat,tx,0,tz)}
      if(horizX)a.position.set(0,ay,sgn*lz);else a.position.set(sgn*lx,ay,0);g.add(a);return a};
    const lenX=2*lx-LEGW,lenZ=2*lz-LEGW;
    const aF=apron(lenX,true,1),aB=apron(lenX,true,-1),aL=apron(lenZ,false,-1),aR=apron(lenZ,false,1);
    /* передняя царга: последней, камера смотрит, как её шип входит в паз правой ножки */
    out.ps.push(part(aB,{ex:[0,.32,-.3],d:.06,dur:.06}));
    out.ps.push(part(aL,{ex:[-.36,.3,0],d:.08,dur:.06}));
    out.ps.push(part(aR,{ex:[.36,.3,0],d:.1,dur:.06}));
    out.ps.push(part(aF,{ex:[-.3,.12,.16],pre:[-.15,0,0],d:.13,dur:.19}));
    /* пазы на ножках: тёмные прорези, видны только в разборе */
    if(mortise){const mm=[];
      for(const L0 of legs){const sx=Math.sign(L0.position.x),sz=Math.sign(L0.position.z);
        const h1=mesh(L0,gPlane,mHole,-sx*(LEGW/2+.0006),ay-LH/2,0);h1.scale.set(.012,APH*.62,1);h1.rotation.y=-sx*Math.PI/2;mm.push(h1);
        const h2=mesh(L0,gPlane,mHole,0,ay-LH/2,-sz*(LEGW/2+.0006));h2.scale.set(.012,APH*.62,1);h2.rotation.y=sz>0?Math.PI:0;mm.push(h2)}
      out.holes=mm}
    out.joint=[lx-LEGW/2,ay,lz];out.burnAt=[L/2-(shape==='oval'?.34:.27),TY+.0004,D/2-(shape==='oval'?.2:.19)];
    out.lx=lx;out.lz=lz;return out}

  /* ---------- стул: пять их моделей по названию ---------- */
  function chair(par,{model='vertikal',mat,soft=false,seed=1,explode=false,dBase=.5}){
    const g=new T.Group();par.add(g);const ps=[],P=(o,opt)=>{if(explode)ps.push(part(o,{...opt,d:dBase+(opt.d||0),dur:opt.dur||.06}))};
    const fx=SW/2-SL/2-.004,fz=SD/2-SL/2-.004,LH=SY-ST;
    /* сиденье */
    P(mesh(g,wbox(SW,ST,SD,.008,'x',seed),mat,0,SY-ST/2,.0),{ex:[0,.36,.0],rot:[.3,0,0],d:.12,dur:.08});
    /* ножки: передние до сиденья, задние до верха спинки */
    for(const sx of[-1,1]){P(mesh(g,wbox(SL,LH,SL,.003,'y',seed+1+sx),mat,sx*fx,LH/2,fz),{ex:[sx*.18,.04,.16],rot:[.2,0,-sx*.2],d:0});
      P(mesh(g,wbox(SL,BH,SL,.003,'y',seed+3+sx),mat,sx*fx,BH/2,-fz),{ex:[sx*.2,.1,-.2],rot:[-.15,0,sx*.12],d:.02})}
    /* царги под сиденьем и проножки */
    const ra=(w,d,x,y,z,ex,ax)=>P(mesh(g,wbox(w,.05,d,.003,ax,seed+7),mat,x,y,z),{ex,d:.06});
    ra(2*fx-SL,.02,0,LH-.03,fz,[0,-.05,.22],'x');ra(2*fx-SL,.02,0,LH-.03,-fz,[0,-.05,-.22],'x');
    ra(.02,2*fz-SL,-fx,LH-.03,0,[-.22,-.05,0],'z');ra(.02,2*fz-SL,fx,LH-.03,0,[.22,-.05,0],'z');
    for(const sx of[-1,1])P(mesh(g,wbox(.018,.026,2*fz-SL,.003,'z',seed+9),mat,sx*fx,.17,0),{ex:[sx*.25,-.02,0],d:.08});
    /* спинка */
    const by0=SY+.07,by1=BH-.02,bw=2*fx-SL,bz=-fz,B=(o,k=0)=>P(o,{ex:[0,.14+k*.03,-.3-k*.04],rot:[-.25,0,0],d:.09+k*.01});
    const rail=(y,h=.05,t=.02)=>mesh(g,wbox(bw,h,t,.004,'x',seed+11),mat,0,y,bz);
    if(model==='gorizontal'){for(let i=0;i<3;i++)B(rail(by1-.03-i*.12,.06),i)}
    else if(model==='vertikal'){B(rail(by1-.035,.07));B(rail(by0+.02,.04),1);const n=5;for(let i=0;i<n;i++)B(mesh(g,wbox(.032,by1-by0-.11,.016,.003,'y',seed+12+i),mat,-bw/2+(i+.5)*bw/n,(by0+by1)/2-.015,bz),2)}
    else if(model==='ingolf'){B(rail(by1-.04,.08,.024));B(rail(by0+.02,.035),1);for(let i=0;i<4;i++){const c=mesh(g,gCyl,mat,-bw/2+(i+.5)*bw/4,(by0+by1)/2-.02,bz);c.scale.set(.009,by1-by0-.12,.009);B(c,2)}}
    else if(model==='klassik'){const tr=mesh(g,wbox(bw+.02,.09,.026,.012,'x',seed+13),mat,0,by1-.045,bz);B(tr);B(mesh(g,wbox(.13,by1-by0-.1,.016,.006,'y',seed+14),mat,0,(by0+by1)/2-.04,bz),1);B(rail(by0+.015,.03),2)}
    else{/* sajdam: X-спинка, как на их белых стульях */
      B(rail(by1-.035,.07));B(rail(by0+.02,.04),1);const hh=by1-by0-.11,len=Math.hypot(bw-.02,hh),ang=Math.atan2(hh,bw-.02);
      for(const s of[-1,1]){const x=mesh(g,wbox(len,.034,.016,.003,'x',seed+15+s),mat,0,(by0+by1)/2-.015,bz);x.rotation.z=s*ang;B(x,2)}}
    if(soft){const c=mesh(g,wbox(SW-.02,.045,SD-.03,.018,'x',seed+20),mFabric,0,SY+.02,.0);P(c,{ex:[0,.5,.1],d:.14})}
    return{g,ps}}

  /* ---------- брус: с него начинается сцена ---------- */
  const beams=[];
  if(!CFG){const bg=new T.Group();root.add(bg);
    const B=[[0,.075,-.24,2.1,.15,.1,0],[0,.075,-.08,2.1,.15,.1,.0],[0,.075,.08,2.1,.15,.1,0],[0,.075,.24,2.1,.15,.1,0],[0,.2,-.16,2.1,.1,.15,0],[0,.2,.16,2.1,.1,.15,0],[.02,.2,0,1.9,.1,.15,0]];
    B.forEach(([x,y,z,l,h,d,ry],i)=>{const m=mesh(bg,wbox(l,h,d,.004,'x',40+i),mRough,x,y,z);m.rotation.y=ry+(R()-.5)*.03;beams.push({m,l,d:i*.035})})}

  /* ---------- группа: стол и стулья ---------- */
  const grp=new T.Group();root.add(grp);
  let T0=null,chairs=[],chairSpots=[];
  const spots=(n,L,D)=>{const o=[],side=n>=8?3:n/2,zz=D/2+.2,xs=side===1?[0]:side===2?[-.36,.36]:[-.56,0,.56];
    for(const s of[1,-1])for(const x of xs)o.push({x,z:s*zz,ry:s>0?Math.PI:0});
    if(n>=8)for(const s of[1,-1])o.push({x:s*(L/2+.2),z:0,ry:s>0?-Math.PI/2:Math.PI/2});return o};

  /* сцена: стол с пазами, один стул из деталей, три подъезжают */
  let burnMesh=null,holes=[];
  function buildScene(){T0=table(grp,{mat:mNat,legMat:mNat,seed:3,mortise:true,explode:true});holes=T0.holes||[];
    chairSpots=spots(4,1.6,.9);
    chairSpots.forEach((s,i)=>{const c=chair(grp,{model:'vertikal',mat:mNat,seed:60+i*0,explode:i===0,dBase:.52});c.g.position.set(s.x,0,s.z);c.g.rotation.y=s.ry;
      if(i===0){for(const q of c.ps){q.base=q.o.position.clone();q.br=q.o.rotation.clone()}}
      chairs.push({g:c.g,s,ps:c.ps,d:i===0?0:.72+(i-1)*.08,from:i===0?null:new T.Vector3(s.x+(i===2?.0:0)*0,0,s.z+Math.sign(s.z)*1.1)})});
    burnMesh=mesh(grp,gPlane,mBurn,...T0.burnAt);burnMesh.rotation.x=-Math.PI/2;burnMesh.scale.set(.21,.21*615/1000,1);burnMesh.renderOrder=4}
  /* конструктор: пересборка при смене формы, модели или числа */
  let cfgNow=null;
  function buildCfg(c){for(const o of[...grp.children])grp.remove(o);parts.length=0;chairs=[];
    const L=c.n>=8?2:c.n>=6?1.8:1.6,D=.9;
    T0=table(grp,{shape:c.shape,L,D,mat:mFin,legMat:mFin,seed:3});
    chairSpots=spots(c.n,L,D);chairSpots.forEach((s,i)=>{const ch=chair(grp,{model:c.model,mat:mFin,soft:c.soft,seed:60});ch.g.position.set(s.x,0,s.z);ch.g.rotation.y=s.ry;chairs.push({g:ch.g,s,e:1})});
    burnMesh=mesh(grp,gPlane,mBurn,...T0.burnAt);burnMesh.rotation.x=-Math.PI/2;burnMesh.scale.set(.2,.2*615/1000,1);burnMesh.renderOrder=4;
    shadowFlags(grp);shDirty()}

  /* ---------- комната деревянного дома ---------- */
  const room=new T.Group();root.add(room);const rows=[];let skyN=null,lampG=null,lampL=null,chest=null;
  {/* пол: тёмные доски на 30 м, плюс ловец теней для студийной части */
    const fl=mesh(room,gFlat,mFloorB,0,0,0);fl.scale.set(30,1,30);fl.layers.set(1);fl.renderOrder=-1;
    const ct=mesh(root,gFlat,mCatch,0,.0005,0);ct.scale.set(30,1,30);ct.layers.set(1);ct.receiveShadow=true;ct.userData.catch=1;
    /* стены: ряды бруса снизу вверх; окно в задней стене режет ряды */
    const nR=Math.ceil(WH/ROWH);let k=0;
    const row=(x0,x1,y,z,alongZ,i)=>{const len=x1-x0,m=mesh(room,wbox(alongZ?.16:len,ROWH-.006,alongZ?len:.16,.035,alongZ?'z':'x',80+k++),mWallW);
      if(alongZ)m.position.set(x0===x1?0:LX-.08,y,(x0+x1)/2);else m.position.set((x0+x1)/2,y,BZ-.08);rows.push({m,y,d:i/nR*.62});return m};
    for(let i=0;i<nR;i++){const y=ROWH/2+i*ROWH,cut=y+ROWH/2>WIN[2]&&y-ROWH/2<WIN[3];
      if(cut){row(LX,WIN[0],y,0,false,i);row(WIN[1],9,y,0,false,i)}else row(LX,9,y,0,false,i);
      const m=row(BZ,6,y,0,true,i);m.position.x=LX-.08;m.position.z=(BZ+6)/2}
    /* окно: рама, импост, стекло, вид */
    const win=new T.Group();room.add(win);const wx=(WIN[0]+WIN[1])/2,wy=(WIN[2]+WIN[3])/2,ww=WIN[1]-WIN[0],wh=WIN[3]-WIN[2];
    const sk=mesh(win,gPlane,mSkyD,wx,wy,BZ-.2);sk.scale.set(ww+.4,wh+.4,1);skyN=mesh(win,gPlane,mSkyN,wx,wy,BZ-.199);skyN.scale.set(ww+.4,wh+.4,1);
    const fr=(x0,x1,y0,y1)=>{const m=mesh(win,gBox,mFrame,(x0+x1)/2,(y0+y1)/2,BZ-.06);m.scale.set(x1-x0,y1-y0,.07)};
    fr(WIN[0],WIN[1],WIN[3]-.07,WIN[3]);fr(WIN[0],WIN[1],WIN[2],WIN[2]+.07);fr(WIN[0],WIN[0]+.07,WIN[2],WIN[3]);fr(WIN[1]-.07,WIN[1],WIN[2],WIN[3]);fr(wx-.03,wx+.03,WIN[2],WIN[3]);
    const pn=mesh(win,gPlane,mPane,wx,wy,BZ-.07);pn.scale.set(ww,wh,1);
    const sill=mesh(win,wbox(ww+.12,.035,.26,.006,'x',90),mFrame,wx,WIN[2]-.02,BZ+.02);void sill;
    rows.push({m:win,y:wy,d:.5,win:1});
    /* пятно солнца из окна на полу */
    const sp=mesh(room,gFlat,mSun,wx-.35,.003,BZ+1.35);sp.scale.set(1.5,1,1.7);sp.rotation.y=.35;sp.layers.set(1);sp.renderOrder=2;
    /* сундук у левой стены, как их сундук из сосны */
    chest=new T.Group();room.add(chest);chest.position.set(LX+.36,0,-.55);chest.rotation.y=Math.PI/2;
    {const c=chest;for(let i=0;i<3;i++)mesh(c,wbox(1,.15,.5,.004,'x',100+i),mNat,0,.08+i*.152,0);
      mesh(c,wbox(1.03,.06,.53,.01,'x',104),mNat,0,.49,0);for(const s of[-1,1])mesh(c,wbox(.05,.47,.52,.006,'y',105),mNat,s*.48,.235,0);
      mesh(c,gBox,mMetal,0,.42,.256).scale.set(.06,.08,.008);for(const s of[-1,1])mesh(c,gBox,mMetal,s*.3,.31,.256).scale.set(.1,.02,.01)}
    rows.push({m:chest,y:0,d:.66,drop:1});
    /* лампа над столом: чёрный металл, как их лофт */
    lampG=new T.Group();room.add(lampG);
    {const sh=new T.LatheGeometry([[.018,0],[.03,-.02],[.15,-.19],[.158,-.205]].map(([x,y])=>new T.Vector2(x,y)),40);tmpG.push(sh);mesh(lampG,sh,mShade,0,1.62,0);
      const cd=mesh(lampG,gCyl,mCord,0,1.62+1.2,0);cd.scale.set(.005,2.4,.005);mesh(lampG,gSph,mBulb,0,1.47,0).scale.setScalar(.035);
      const gl=new T.Sprite(mGlow);gl.position.set(0,1.46,0);gl.scale.set(.9,.9,1);lampG.add(gl);
      const pool=mesh(lampG,gFlat,mPool,0,TY+.003,0);pool.scale.set(1.9,1,1.3);pool.renderOrder=5}
    lampL=new T.PointLight(0xffb468,0,5,1.7);lampL.position.set(0,1.44,0);if(!LOW)scene.add(lampL);
    rows.push({m:lampG,y:0,d:.7,drop:2})}
  const amb=new T.HemisphereLight(0xffd3a2,0x3b2a1c,0);scene.add(amb);

  /* ---------- контактные пятна под столом и стульями (на слабом уровне вместо теней) ---------- */
  const blobs=[];const blob=(x,z,sx,sz)=>{const m=mesh(root,gFlat,mBlob,x,.002,z);m.scale.set(sx,1,sz);m.layers.set(1);m.renderOrder=3;blobs.push(m)};

  /* ---------- стружка и дым ---------- */
  const flakes=[],smoke=[];
  if(!CFG){const fg=new T.PlaneGeometry(.022,.012);tmpG.push(fg);const fm=S('#efd6a8',.8,{side:T.DoubleSide});
    for(let i=0;i<46;i++){const m=new T.Mesh(fg,fm);m.visible=false;root.add(m);flakes.push({m,t:-1,v:new T.Vector3(),w:new T.Vector3()})}
    for(let i=0;i<18;i++){const sm2=new T.SpriteMaterial({color:'#d9d2c6',map:tSmoke,transparent:true,depthWrite:false,opacity:0});mats.push(sm2);const s=new T.Sprite(sm2);s.visible=false;root.add(s);smoke.push({s,t:-1,x:0,z:0})}}
  let fi=0,si=0;
  function emitFlake(x,y,z){const f=flakes[fi++%flakes.length];if(!f)return;f.t=0;f.m.visible=true;f.m.position.set(x,y,z);f.v.set((R()-.5)*1.1,.6+R()*.9,(R()-.5)*1.1);f.w.set(R()*9,R()*9,R()*9);f.m.scale.setScalar(.7+R()*.8)}
  function emitSmoke(x,y,z){const s=smoke[si++%smoke.length];if(!s)return;s.t=0;s.x=x+(R()-.5)*.02;s.z=z+(R()-.5)*.02;s.y=y;s.s.visible=true}

  /* ---------- круги по полу, когда стул встал ---------- */
  const rings=[];for(let i=0;i<6;i++){const m=new T.Mesh(gRing,new T.MeshBasicMaterial({color:'#3a2616',transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    m.visible=false;m.renderOrder=5;m.layers.set(1);root.add(m);rings.push({m,dur:0,t:-1});mats.push(m.material)}
  function ripple(x,z,r1=.7){for(let j=0;j<2;j++){const r=rings.find(o=>!o.dur)||rings[0];Object.assign(r,{t:-j*.14,x,z,dur:.9,r0:.12,r1,op:.26-.07*j});r.m.position.set(x,.004,z)}kick()}

  function shadowFlags(o){o.traverse(m=>{if(m.isMesh){const f=FLAT.has(m.material)||m.userData.catch;m.castShadow=SH()&&!f;m.receiveShadow=SH()&&!f||!!m.userData.catch}})}

  /* ---------- сборка ---------- */
  if(CFG)buildCfg(cfgNow={shape:'rect',n:4,model:'vertikal',fin:'nat',soft:false});else buildScene();
  blob(0,0,2.4,1.7);
  shadowFlags(root);
  /* стартовые позиции частей «в брусе»: каждая деталь вылетает из своего бруса */
  root.updateMatrixWorld(true);
  if(!CFG){const v=new T.Vector3();parts.forEach((q,i)=>{const b=beams[i%beams.length].m;v.set((R()-.5)*1.4,0,0).applyEuler(b.rotation).add(b.position);
    q.o.parent.updateMatrixWorld(true);q.sp=q.o.parent.worldToLocal(v.clone())})}

  const tg={split:0,asm:0,burn:0,room:0,night:0},cu={...tg};
  if(CFG){tg.asm=cu.asm=1;tg.split=cu.split=1;tg.burn=cu.burn=1;tg.room=cu.room=1}
  const _v=new T.Vector3();let lastSig=-1;
  function apply(){let sig=cu.split*3+cu.asm*7+cu.room*11;
    const s=cu.split,a=cu.asm;
    /* брус уходит в пилу: укорачивается к правому краю, детали вылетают */
    for(const b of beams){const e=sm(seg(s,b.d,b.d+.62));b.m.scale.x=Math.max(.001,1-e);b.m.position.x=e*b.l/2;b.m.visible=e<.999}
    for(const q of parts){const sE=eo(seg(s,.05+((q.d*7)%1)*.35,.4+((q.d*7)%1)*.5)),e=sm(seg(a,q.d,q.d+q.dur));
      /* позиция: из бруса в разбор, из разбора к месту (через «перед вставкой», если есть) */
      let tx=q.base.x+q.ex.x,ty=q.base.y+q.ex.y,tz=q.base.z+q.ex.z;
      if(q.pre){const e1=sm(cl(e/.62)),e2=sm(cl((e-.62)/.38));const px=q.base.x+q.pre.x,py=q.base.y+q.pre.y,pz=q.base.z+q.pre.z;
        if(e<.62){tx=mix(tx,px,e1);ty=mix(ty,py,e1);tz=mix(tz,pz,e1)}else{tx=mix(px,q.base.x,e2);ty=mix(py,q.base.y,e2);tz=mix(pz,q.base.z,e2)}}
      else{tx=mix(tx,q.base.x,e);ty=mix(ty,q.base.y,e);tz=mix(tz,q.base.z,e)}
      if(q.sp&&sE<1){tx=mix(q.sp.x,tx,sE);ty=mix(q.sp.y,ty,sE);tz=mix(q.sp.z,tz,sE)}
      q.o.position.set(tx,ty,tz);const k=1-e;q.o.rotation.set(q.br.x+q.rot[0]*k,q.br.y+q.rot[1]*k,q.br.z+q.rot[2]*k);
      const sc=q.sp?mix(.25,1,sE):1;q.o.scale.setScalar(sc);q.o.visible=!q.sp||sE>.01;
      if(q.land&&!q.landed&&e>.985&&a<.995&&!CFG){q.landed=true;q.o.getWorldPosition(_v);if(_v.y<.3)ripple(_v.x,_v.z,.4)}
      if(e<.9)q.landed=false;sig+=e*(q.d+1)+sE}
    /* пазы прячутся, когда царга встала */
    for(const h of holes)h.visible=a<.32;
    /* остальные стулья подъезжают к столу */
    for(const c of chairs){if(!c.from)continue;const e=sm(seg(a,c.d,c.d+.1)),k=1-e;c.g.visible=e>.001;c.g.position.set(mix(c.from.x,c.s.x,e),0,mix(c.from.z,c.s.z,e));c.g.rotation.y=c.s.ry+k*.35*Math.sign(c.s.z);
      if(!c.landed&&e>.985&&a<.995){c.landed=true;ripple(c.s.x,c.s.z)}if(e<.9)c.landed=false;sig+=e*5}
    BU.uB.value=cu.burn;if(burnMesh)burnMesh.visible=mBurn.visible&&cu.burn>.001;
    mBlob.opacity=(SH()?.16:.34)*sm(seg(a,.3,.7));
    /* комната: пол проявляется, брус стен ложится рядами сверху, лампа опускается */
    const r=cu.room;mFloorB.opacity=sm(seg(r,0,.35));mCatch.opacity=.2*(1-sm(seg(r,.2,.4)));room.visible=r>.001;
    for(const w of rows){const e=sm(seg(r,w.d*.85,w.d*.85+.28));w.m.visible=e>.002;
      if(w.drop===2)w.m.position.y=(1-e)*1.4;else if(w.drop===1)w.m.position.y=(1-e)*.5;else if(w.win)w.m.position.y=(1-e)*.4;else w.m.position.y=w.y+(1-e)*.55}
    if(Math.abs(sig-lastSig)>1e-5){lastSig=sig;shDirty()}}
  function applyNight(){const e=sm(cu.night),r=cu.room;mSkyN.opacity=e;mShade.emissiveIntensity=e*1.6;mBulb.color.set(e>.3?'#fff2d6':'#d9d4c8');
    mGlow.opacity=e*.85*r;mPool.opacity=e*.5*r;if(lampL)lampL.intensity=e*3.4*r;amb.intensity=(LOW?1:.5)*e*r;mSun.opacity=(1-e)*.2*sm(seg(r,.5,1))}

  /* ---------- камера: ключевые кадры по прокрутке ---------- */
  const fitD=(b,az,el,fov,fw,fh)=>{const c=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],asp=cam.aspect||1,tv=Math.tan(fov*Math.PI/360),th=tv*asp;
    const ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el),rX=ca,rZ=-sa,uX=-sa*se,uY=ce,uZ=-ca*se,fX=sa*ce,fY=se,fZ=ca*ce;let d=.3;
    for(let i=0;i<8;i++){const x=(i&1?b[3]:b[0])-c[0],y=(i&2?b[4]:b[1])-c[1],z=(i&4?b[5]:b[2])-c[2],rr=x*rX+z*rZ,uu=x*uX+y*uY+z*uZ,ff=x*fX+y*fY+z*fZ;
      d=Math.max(d,ff+Math.abs(rr)/(th*fw),ff+Math.abs(uu)/(tv*fh))}return{target:c,d,az,el,fov,sx:0,sy:0}};
  function keys(){const port=cam.aspect<.9,F=port?34:30,fw=port?.92:.6,fh=port?.5:.62,sy=port?-.03:0;
    const o=(b,az,el,f=F,w=fw,h=fh,y=sy)=>({...fitD(b,az,el,f,w,h),sy:y});
    const BR=o([-1.1,0,-.35,1.1,.28,.35],port?.9:.5,port?.6:.36,F,port?1.02:.62,port?.5:.5);
    const DE=o([-1.25,0,-.8,1.25,1.4,.9],port?.62:.42,port?.32:.22,F,port?1.22:.72,port?.72:.72);
    const j=T0.joint,MA={target:[j[0]-.03,j[1]+.01,j[2]+.02],d:port?1.0:.85,az:-.42,el:.2,fov:24,sx:0,sy:port?-.04:0};
    const AS=o([-1.05,0,-.95,1.05,1.0,.95],port?.78:.55,port?.42:.3,F,port?1.15:.7,port?.66:.7);
    const ba=T0.burnAt,BN={target:[ba[0],ba[1],ba[2]],d:port?1.12:.72,az:.12,el:1.05,fov:26,sx:0,sy:port?-.04:0};
    const RM=o([-1.15,0,-1.1,1.15,1.2,1.1],port?.78:.62,port?.3:.2,port?40:34,port?1.12:.78,port?.7:.82);
    const EV={...RM,d:RM.d*.9,az:RM.az-.08,el:RM.el-.02};
    return[[0,BR],[PH.split[0],BR],[PH.split[1]+.02,DE],[PH.frame[0],DE],[PH.frame[0]+.06,MA],[PH.frame[1]-.01,MA],[PH.top[0]+.01,AS],[PH.burn[0]-.02,AS],
      [PH.burn[0]+.02,BN],[PH.burn[1]+.01,BN],[PH.room[0]+.02,AS],[PH.room[1],RM],[PH.eve[0],RM],[PH.eve[1],EV],[1,EV]]}
  let KS=null,ksAsp=0,pNow=0,cfgAz=0,cfgShot=null;
  function camAt(p){if(!W.K)return;if(!KS||ksAsp!==cam.aspect){KS=keys();ksAsp=cam.aspect}
    let i=0;while(i<KS.length-2&&p>=KS[i+1][0])i++;const a=KS[i],b=KS[i+1];W.K.blend(a[1],b[1],seg(p,a[0],b[0]))}
  function cfgCam(){if(!W.K)return;const port=cam.aspect<.9;const L=cfgNow&&cfgNow.n>=8?2.4:2.1;
    cfgShot={...fitD([-L/2-.1,0,-1.05,L/2+.1,1,1.05],(port?.7:.55)+cfgAz,port?.42:.32,port?34:30,port?1.12:.9,port?.74:.84),sy:port?-.02:0};W.K.blend(cfgShot,cfgShot,1,false)}

  /* перетаскивание в конструкторе: повернуть группу пальцем */
  if(CFG){let dn=null;canvas.addEventListener('pointerdown',e=>{dn={x:e.clientX,a:cfgAz}});
    addEventListener('pointerup',()=>dn=null);canvas.addEventListener('pointermove',e=>{if(!dn)return;cfgAz=cl(dn.a-(e.clientX-dn.x)/Math.max(220,canvas.clientWidth)*2.2,-.9,.9);cfgCam()})}

  /* ---------- конструктор: материалы и пересборка ---------- */
  const finT={c:new T.Color('#ffffff'),r:.5,m:'pine'};let finBusy=false;
  function setFin(k){const f=FIN[k]||FIN.nat;finT.c.set(f.c);finT.r=f.r;finT.m=f.m;finBusy=true;kick()}
  const v3=new T.Vector3(),proj=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*canvas.clientWidth,(-v3.y*.5+.5)*canvas.clientHeight]};

  let lastT=0;
  return{K:null,ready,
    hideKit(){try{const k=info().kit;if(k)k.visible=false}catch(e){}shDirty()},
    tick(dt){let busy=false;const k=1-Math.exp(-dt*7);lastT+=dt;
      for(const p of['split','asm','burn','room']){const d=tg[p]-cu[p];if(Math.abs(d)>.0006){cu[p]+=d*k;busy=true}else cu[p]=tg[p]}
      {const d=tg.night-cu.night;if(Math.abs(d)>.001){cu.night=cl(cu.night+Math.sign(d)*Math.min(Math.abs(d),dt/1.1));busy=true}else cu.night=tg.night}
      /* стружка, пока брус идёт в распил */
      if(!CFG){const sp=cu.split;if(sp>.02&&sp<.9&&Math.abs(tg.split-cu.split)>.002){for(let i=0;i<2;i++){const b=beams[(R()*beams.length)|0].m;emitFlake(b.position.x+(R()-.5)*.3,b.position.y+.08,b.position.z)}}
        for(const f of flakes){if(f.t<0)continue;f.t+=dt;busy=true;const m=f.m;if(m.position.y>.006){f.v.y-=dt*3.2;m.position.addScaledVector(f.v,dt);m.rotation.x+=f.w.x*dt;m.rotation.y+=f.w.y*dt;if(m.position.y<.006){m.position.y=.006;m.rotation.set(-Math.PI/2,m.rotation.y,0)}}
          if(f.t>3.2){const s=cl(1-(f.t-3.2)/.8);m.scale.setScalar(Math.max(.001,s));if(s<=0){m.visible=false;f.t=-1}}}
        /* дым идёт с кромки ожога, пока клеймо выжигается */
        const b=cu.burn;if(b>.03&&b<.97&&Math.abs(tg.burn-b)>.0015&&burnMesh){if(R()<.6){const ba=T0.burnAt,th=cl(b*1.18-.08)/.86;emitSmoke(ba[0]-.105+.21*cl(th),ba[1]+.01,ba[2]+(R()-.5)*.06)}}
        for(const s of smoke){if(s.t<0)continue;s.t+=dt;busy=true;const e=s.t/2.2;if(e>=1){s.s.visible=false;s.t=-1;continue}
          s.s.position.set(s.x+Math.sin(s.t*2.1+s.x*40)*.02*e,s.y+e*.32,s.z);const sc=.04+e*.2;s.s.scale.set(sc,sc,1);s.s.material.opacity=.42*Math.sin(Math.PI*Math.min(1,e*1.4))*(1-e)}}
      for(const r of rings){if(!r.dur)continue;r.t+=dt;busy=true;if(r.t<0){r.m.visible=false;continue}const e=r.t/r.dur;
        if(e>=1){r.m.visible=false;r.dur=0;continue}const q=eo(e),rad=mix(r.r0,r.r1,q);r.m.visible=true;r.m.scale.set(rad,1,rad*.7);r.m.material.opacity=r.op*(1-e)*(1-e)}
      /* конструктор: новые стулья подъезжают, отделка перетекает */
      if(CFG){for(const c of chairs){if(c.e<1){c.e=Math.min(1,c.e+dt/.55);busy=true;const e=eo(cl(c.e)),off=(1-e)*.7,end=Math.abs(c.s.x)>1;c.g.position.set(c.s.x+(end?Math.sign(c.s.x)*off:0),0,c.s.z+(end?0:Math.sign(c.s.z)*off));c.g.visible=c.e>0;shDirty()}}
        if(finBusy){const kk=1-Math.exp(-dt*7);mFin.color.lerp(finT.c,kk);mFin.roughness=mix(mFin.roughness,finT.r,kk);const want=finT.m==='paint'?tPaint:pineMats[0].map;
          const near=Math.abs(mFin.color.r-finT.c.r)+Math.abs(mFin.color.g-finT.c.g)+Math.abs(mFin.color.b-finT.c.b);if(mFin.map!==want&&near<.6){mFin.map=want;mFin.needsUpdate=true}
          if(near<.003){mFin.color.copy(finT.c);finBusy=false}busy=true}}
      apply();applyNight();return busy},
    late(){if(CFG){if(!cfgShot||ksAsp!==cam.aspect){ksAsp=cam.aspect;cfgCam()}}else camAt(pNow);if(onFrame)onFrame(proj,cu,pNow)},
    degrade(){},
    warm(){const keep={...cu};cu.night=1;cu.room=1;cu.burn=.5;applyNight();apply();const hid=[];root.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}});
      try{renderer.compile(scene,cam)}catch(e){}for(const o of hid)o.visible=false;Object.assign(cu,keep);applyNight();apply();kick()},
    prog(p){pNow=p;tg.split=seg(p,...PH.split);tg.asm=seg(p,...PH.frame)*.34+seg(p,...PH.top)*.66;tg.burn=seg(p,...PH.burn);tg.room=seg(p,...PH.room);kick()},
    snap(){for(const p of['split','asm','burn','room','night'])cu[p]=tg[p];parts.forEach(q=>q.landed=true);chairs.forEach(c=>c.landed=true);apply();applyNight();kick()},
    night(v){tg.night=v;kick()},
    set(c){const n={...cfgNow,...c},re=n.shape!==cfgNow.shape||n.n!==cfgNow.n||n.model!==cfgNow.model||n.soft!==cfgNow.soft,cnt=n.n!==cfgNow.n;
      if(n.fin!==cfgNow.fin)setFin(n.fin);cfgNow=n;
      if(re){buildCfg(n);if(cnt)chairs.forEach((ch,i)=>{ch.e=-i*.06});else if(c.model||c.soft!==undefined)chairs.forEach((ch,i)=>{ch.e=.62-i*.03});cfgCam()}kick()},
    dispose(){for(const g of tmpG)g.dispose();for(const m of mats)m.dispose();for(const t of texs)t.dispose();if(lampL)scene.remove(lampL);scene.remove(amb)}}
  }
  return{
    prog:p=>W.prog(p),snap:()=>W.snap(),
    night(v){const n=typeof v==='number'?cl(v):(v?1:0);W.night(n);K.night(n)},
    set:c=>W.set(c),
    resize:()=>K.resize(),kick:()=>K.kick(),
    quality:()=>({...K.quality(),q:canvas.dataset.q}),
    dispose(){W.dispose();K.dispose()}}
}
