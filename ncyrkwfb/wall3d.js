/* Mebel na Zakaz: стена с окном и встроенная мебель вокруг него поверх движка kitchen3d (A2).
   Кухня движка не показывается: от него берём свет, студийное окружение, тени, отражение пола и камеру (shot/blend).
   Всё остальное (толстая стена с откосом, батарея, пеналы, полки, антресоль, стол, лампа) строится здесь.
   Координаты: задняя стена z=0 (толщина уходит в минус z), x от RX0 до RX1, пол y=0. */
import {mount as kMount} from './kitchen3d.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};

/* комната, метры. Стена якутская: 0,5 м, поэтому откос глубокий */
const RX0=-1.7,RX1=1.7,H=2.7,WT=.5,SWT=.14,SD=1.5,FD=2.6;
const WX=.5,WY0=.78,WY1=2.2,WFZ=-.34;            /* проём окна и плоскость рамы */
const TY=.78,TT=.036,TD=.62;                      /* столешница: верх, толщина, глубина */
const PW=.8,PD=.6,DR=.018,G=.002;                 /* пенал: ширина, глубина; фасад; зазор */
const MX=.9,SX=.5,UY=1.62,AY=2.3,UD=.36,SHD=.3;   /* средняя зона: полки x от SX до MX, верхние шкафы с UY, антресоль с AY */
const DW=(PW-3*G)/2;                              /* ширина двери пенала */
export const GAP_X=RX1-G-DW-G/2;                  /* где зазор между дверями правого пенала */

export async function mount(canvas,{onFail,maxDpr=1.6,quality='auto',onFrame=null}={}){
  let W=null;
  const K=await kMount(canvas,{onFail,maxDpr,quality,room:false,floor:false,taps:false,wheel:'never',keyDir:[.34,.52,-.78],azLim:[-.8,.9],
    fitPortrait:{h:.62,w:1.2},window:false,halos:false,extra:a=>{W=world(a);return W}});
  if(!K||!W)return null;
  W.K=K;K.frame(W.fbox(),W.lbox);
  K.set({layout:'straight',lengths:[1.2],facade:{color:'#e9e6df',finish:'film'},top:{color:'#c49a66',kind:'oak'},handles:'none',uppers:false},true);
  K.view('front',true);W.hideKit();W.warm();

  function world({T,scene,cam,renderer,canvas,kick,rig,info}){
  const nav=navigator,LOW=quality==='low'||(quality!=='high'&&((nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4)));
  const SH=()=>renderer.shadowMap.enabled,R=rng(11);
  const shDirty=()=>{if(SH())renderer.shadowMap.needsUpdate=true};

  /* ---------- текстуры ---------- */
  const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  /* ламинат: доски 1,2 × 0,2 м, у каждой свой тон, волокна, швы */
  const tPlank=tex(cv(1024,1024,(g,w,h)=>{const pw=w/2,ph=h/12;
    for(let r=0;r<12;r++){const off=(r*.37%1)*pw;for(let k=-1;k<3;k++){const x=k*pw+off,v=R();
      g.fillStyle=`hsl(${28+v*6},${24+v*10}%,${58+v*8}%)`;g.fillRect(x,r*ph,pw,ph);
      for(let i=0;i<26;i++){g.strokeStyle=`rgba(104,74,46,${.035+R()*.08})`;g.lineWidth=.5+R()*1.5;g.beginPath();const y=r*ph+R()*ph,a=R()*3,f=.006+R()*.012;
        g.moveTo(x,y);for(let xx=0;xx<=pw;xx+=24)g.lineTo(x+xx,y+Math.sin(xx*f+a)*2.6);g.stroke()}
      g.fillStyle='rgba(70,50,30,.5)';g.fillRect(x,r*ph,1.6,ph)}
      g.fillStyle='rgba(70,50,30,.45)';g.fillRect(0,r*ph,w,1.6);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(0,r*ph+1.6,w,1)}}));
  const tPlankR=tex(cv(256,256,(g,w,h)=>{const pw=w/2,ph=h/12;for(let r=0;r<12;r++)for(let k=-1;k<3;k++){const v=110+R()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(k*pw+(r*.37%1)*pw,r*ph,pw,ph)}
    g.fillStyle='rgb(230,230,230)';for(let r=0;r<12;r++)g.fillRect(0,r*ph,w,1)}),false);
  const tPlaster=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){const x=R()*w,y=R()*h,r=8+R()*40,c=R()<.5?'255,255,255':'205,205,205',gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},.22)`);gr.addColorStop(1,`rgba(${c},0)`);
      for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(ox,oy);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}}
    for(let i=0;i<5000;i++){g.fillStyle=R()<.5?'rgba(170,170,170,.12)':'rgba(255,255,255,.2)';g.fillRect(R()*w,R()*h,1,1)}}));
  tPlaster.repeat.set(1/1.4,1/1.4);
  /* за окном: зимний Якутск. Днём бледное небо, дома, снег на карнизе; вечером синее небо и окна горят */
  const sky=night=>tex(cv(512,512,(g,w,h)=>{const r=rng(night?5:5),gr=g.createLinearGradient(0,0,0,h);
    if(night){gr.addColorStop(0,'#141d33');gr.addColorStop(.7,'#2a3550');gr.addColorStop(1,'#3a3f52')}else{gr.addColorStop(0,'#9fc0dd');gr.addColorStop(.6,'#dbe7ef');gr.addColorStop(1,'#f1f4f5')}
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(let i=0;i<11;i++){const bw=40+r()*70,bh=90+r()*170,x=r()*w-20,y=h*.78-bh;
      {const v=r();g.fillStyle=night?`rgb(${30+v*12|0},${34+v*12|0},${48+v*14|0})`:`rgb(${200+v*34|0},${206+v*32|0},${214+v*30|0})`}g.fillRect(x,y,bw,bh+h);
      for(let yy=y+10;yy<h*.8;yy+=16)for(let xx=x+6;xx<x+bw-8;xx+=13){const on=r();if(night?on<.42:on<.5){g.fillStyle=night?`rgba(255,${190+r()*40|0},${110+r()*40|0},.95)`:'rgba(120,135,150,.55)';g.fillRect(xx,yy,6,8)}}}
    /* пар из труб: в мороз он стоит столбом */
    for(let i=0;i<3;i++){const x=60+i*170+r()*40;for(let k=0;k<14;k++){const rr=10+k*3.2,y=h*.4-k*16,gg=g.createRadialGradient(x+k*1.5,y,0,x+k*1.5,y,rr);
      gg.addColorStop(0,night?'rgba(120,130,160,.18)':'rgba(255,255,255,.5)');gg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gg;g.fillRect(x-rr+k*1.5,y-rr,rr*2,rr*2)}}
    g.fillStyle=night?'#8d95ad':'#ffffff';g.fillRect(0,h*.86,w,h);g.fillStyle=night?'rgba(70,78,100,.5)':'rgba(205,214,222,.7)';g.fillRect(0,h*.86,w,4)}));
  const tSkyD=sky(false),tSkyN=sky(true);
  const tRad=new T.CanvasTexture(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const tDown=new T.CanvasTexture(cv(8,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}));
  /* луч лазера: яркая середина и мягкий ореол поперёк линии */
  const tBeam=new T.CanvasTexture(cv(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.42,'rgba(255,255,255,.25)');gr.addColorStop(.5,'#fff');gr.addColorStop(.58,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}));
  /* пятно солнца из окна: мягкий прямоугольник */
  const tSun=new T.CanvasTexture(cv(128,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const N=12;g.fillStyle='#fff';for(let i=0;i<N;i++){const k=(i-N/2)*.014;g.globalAlpha=1/N;g.fillRect((.12+k)*w,(.12+k)*h,(.76-2*k)*w,(.76-2*k)*h)}g.globalAlpha=1}));
  const texs=[tPlank,tPlankR,tPlaster,tSkyD,tSkyN,tRad,tDown,tBeam,tSun];
  /* дуб для столешницы: тот же oak.webp, что у движка (из кеша браузера) */
  const mOak=new T.MeshStandardMaterial({color:'#d9b688',roughness:.55});
  new T.TextureLoader().loadAsync(new URL('./oak.webp',import.meta.url).href).then(t=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texs.push(t);mOak.map=t;mOak.color.set('#c99d68');mOak.needsUpdate=true;kick()}).catch(()=>{});

  /* ---------- геометрия: скруглённые бруски (кеш). top: волокно вдоль x для горизонтальных досок ---------- */
  const tmpG=[],rbs=new Map();
  function rb(w,h,d,r=.004,seg=2,top=false){const k=[w,h,d,r,seg,top].map(v=>typeof v==='number'?v.toFixed(4):v).join('|');let g=rbs.get(k);if(g)return g;
    r=Math.min(r,w/2.05,h/2.05,d/2.05);const a=w/2-r,b=h/2-r,s=new T.Shape(),cr=Math.min(r*.9,a,b);
    if(cr>.0005){s.moveTo(-a+cr,-b);s.lineTo(a-cr,-b);s.quadraticCurveTo(a,-b,a,-b+cr);s.lineTo(a,b-cr);s.quadraticCurveTo(a,b,a-cr,b);s.lineTo(-a+cr,b);s.quadraticCurveTo(-a,b,-a,b-cr);s.lineTo(-a,-b+cr);s.quadraticCurveTo(-a,-b,-a+cr,-b)}
    else{s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b)}
    g=new T.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:seg,curveSegments:seg+1});
    g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)top?uv.setXY(i,p.getZ(i)*.9+p.getY(i),p.getX(i)*.62):uv.setXY(i,p.getX(i)+p.getZ(i)*.5,p.getY(i));
    rbs.set(k,g);return g}
  const lathe=(pts,seg=36)=>{const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),seg);g.computeVertexNormals();tmpG.push(g);return g};
  const gBox=new T.BoxGeometry(1,1,1),gCyl=new T.CylinderGeometry(1,1,1,24),gSph=new T.SphereGeometry(1,18,12),gPlane=new T.PlaneGeometry(1,1);
  const gFlat=new T.PlaneGeometry(1,1);gFlat.rotateX(-Math.PI/2);
  const gRing=new T.RingGeometry(.93,1,64);gRing.rotateX(-Math.PI/2);
  tmpG.push(gBox,gCyl,gSph,gPlane,gFlat,gRing);

  /* ---------- материалы ---------- */
  const S=(c,r,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
  const mOlive=S('#5d6851',.44,{envMapIntensity:1.05}),mOliveC=S('#56604b',.6);
  const mWhite=S('#eeebe4',.4),mCarc=S('#e7e3db',.58),mBack=S('#dcd7ce',.7),mPlinth=S('#34322f',.55);
  const mWall=S('#d9d3c9',.93,{map:tPlaster}),mWallS=S('#d4cec3',.93,{map:tPlaster}),mCut=S('#bdb6ab',.9),mSlab=S('#c8bfb1',.9),mBase=S('#f0eee9',.5);
  const mFloor=S('#ffffff',.45,{map:tPlank,roughnessMap:tPlankR,envMapIntensity:.8});
  const mBrass=S('#d3ad68',.26,{metalness:1}),mDark=S('#2a2827',.42,{metalness:.4}),mFrame=S('#f5f4f0',.34),mRad=S('#f3f2ee',.36),mSill=S('#f2f1ec',.3);
  const mCer=S('#ece7de',.35),mLeaf=S('#4f6d3a',.6,{side:T.DoubleSide}),mSoil=S('#3b2d22',1),mPot=S('#b9a184',.7),mMetal=S('#cfcfcc',.3,{metalness:.9});
  const books=['#6f7d66','#b9a183','#36404a','#c9c2b4','#8a4f3a','#e4ded2','#5a6a7a'].map(c=>S(c,.75));
  const mPane=new T.MeshStandardMaterial({color:'#eef4f8',roughness:.05,metalness:0,transparent:true,opacity:.12,envMapIntensity:.5,depthWrite:false});
  const mSkyD=new T.MeshBasicMaterial({map:tSkyD,toneMapped:false}),mSkyN=new T.MeshBasicMaterial({map:tSkyN,toneMapped:false,transparent:true,opacity:0,depthWrite:false});
  const mCeil=S('#f2f0eb',.95,{emissive:'#d8d3c8',emissiveIntensity:.5});
  const add={transparent:true,depthWrite:false,toneMapped:false};
  const mLaser=new T.MeshBasicMaterial({color:'#ff1d0a',map:tBeam,blending:T.AdditiveBlending,opacity:0,...add,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  const mLaserDot=new T.SpriteMaterial({color:'#ff4a2a',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mLens=new T.MeshBasicMaterial({color:'#ff5a3a',toneMapped:false});
  const mShade=new T.MeshStandardMaterial({color:'#f1ece3',roughness:.85,side:T.DoubleSide,emissive:'#ffb766',emissiveIntensity:0});
  const mBulb=new T.MeshBasicMaterial({color:'#e8e2d6',toneMapped:false});
  const mLed=new T.MeshBasicMaterial({color:'#d9d6cf',toneMapped:false});
  const mSprite=new T.SpriteMaterial({color:'#ffc27a',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mPool=new T.MeshBasicMaterial({color:'#ffae5c',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mWash=new T.MeshBasicMaterial({color:'#ffbd7a',map:tDown,blending:T.AdditiveBlending,opacity:0,...add});
  const mSun=new T.MeshBasicMaterial({color:'#fff1d8',alphaMap:tSun,opacity:0,...add,blending:T.AdditiveBlending});
  /* затенение в стыках: пол у стен, стены у пола и в углах */
  const AOJ=`float aoJ(float d){float x=1.-clamp(d/.5,0.,1.);return 1.-.42*x*x;}`;
  const aoMat=(m,kind)=>{m.onBeforeCompile=s=>{
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+AOJ)
        .replace('#include <aomap_fragment>',`{vec3 aw=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float ao=1.;
          ${kind===0?`ao=aoJ(aw.z)*aoJ(aw.x-(${RX0.toFixed(3)}))*aoJ(${RX1.toFixed(3)}-aw.x);`:kind===1?`ao=aoJ(aw.y)*aoJ(aw.x-(${RX0.toFixed(3)}))*aoJ(${RX1.toFixed(3)}-aw.x);`:`ao=aoJ(aw.y)*aoJ(aw.z);`}
          reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.5);reflectedLight.indirectSpecular*=ao;}`)};
    m.customProgramCacheKey=()=>'mnzao'+kind};
  aoMat(mFloor,0);aoMat(mWall,1);aoMat(mWallS,2);
  const mats=[mOak,mOlive,mOliveC,mWhite,mCarc,mBack,mPlinth,mWall,mWallS,mCut,mSlab,mBase,mFloor,mBrass,mDark,mFrame,mRad,mSill,mCer,mLeaf,mSoil,mPot,mMetal,...books,mPane,mSkyD,mSkyN,mCeil,mLaser,mLaserDot,mLens,mShade,mBulb,mLed,mSprite,mPool,mWash,mSun];
  const FLAT=new Set([mSkyD,mSkyN,mPane,mLaser,mLaserDot,mLens,mSprite,mPool,mWash,mSun,mFloor,mCeil,mBulb,mLed]);

  const put=(p,g,m,sx,sy,sz,x,y,z)=>{const o=new T.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};
  const putR=(p,m,w,h,d,r,x,y,z,seg,top)=>put(p,rb(w,h,d,r,seg,top),m,1,1,1,x,y,z);
  /* брусок по углам: x0..x1, y0..y1, z0..z1 */
  const boxA=(p,m,x0,x1,y0,y1,z0,z1,r=.003)=>putR(p,m,x1-x0,y1-y0,z1-z0,r,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const root=new T.Group();scene.add(root);

  /* ---------- оболочка: пол-срез, толстая стена с проёмом, боковые стены, батарея, окно ---------- */
  const shell=new T.Group();root.add(shell);let ceil=null,sill=null,sunF=[];
  {const hb=(m,x0,x1,y0,y1,z0,z1)=>{const o=put(shell,gBox,m,x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return o};
    hb(mSlab,RX0-SWT,RX1+SWT,-.12,0,-WT,FD).userData.flat=1;
    const fg=new T.PlaneGeometry(RX1-RX0,FD);fg.rotateX(-Math.PI/2);tmpG.push(fg);
    const uv=fg.attributes.uv,pp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pp.getX(i)/2.4,(pp.getZ(i)+FD/2)/2.4);
    const fl=new T.Mesh(fg,mFloor);fl.position.set((RX0+RX1)/2,0,FD/2);fl.layers.set(1);shell.add(fl);
    /* задняя стена кусками вокруг проёма: внутренние грани кусков и есть откосы */
    hb(mWall,RX0,-WX,0,H,-WT,0);hb(mWall,WX,RX1,0,H,-WT,0);hb(mWall,-WX,WX,0,WY0,-WT,0);hb(mWall,-WX,WX,WY1,H,-WT,0);
    hb(mWallS,RX0-SWT,RX0,0,H,-WT,SD);hb(mWallS,RX1,RX1+SWT,0,H,-WT,SD);
    /* срезы стен сверху: видна толщина, как у макета */
    for(const[x0,x1,z0,z1]of[[RX0-SWT,RX1+SWT,-WT,0],[RX0-SWT,RX0,0,SD],[RX1,RX1+SWT,0,SD]])hb(mCut,x0,x1,H,H+.004,z0,z1).userData.flat=1;
    hb(mCut,RX0-SWT,RX0,0,H,SD,SD+.004).userData.flat=1;hb(mCut,RX1,RX1+SWT,0,H,SD,SD+.004).userData.flat=1;
    /* плинтус по задней стене */
    boxA(shell,mBase,RX0,RX1,0,.07,0,.016);
    /* окно: небо, рама с импостом и фрамугой, стекло, створка приоткрыта на проветривание */
    const wy=(WY0+WY1)/2,wh=WY1-WY0,ww=2*WX;
    const skyD=put(shell,gPlane,mSkyD,ww+.6,wh+.5,1,0,wy,-WT-.12),skyN=put(shell,gPlane,mSkyN,ww+.6,wh+.5,1,0,wy,-WT-.119);skyD.userData.flat=skyN.userData.flat=1;
    const fz=WFZ;boxA(shell,mFrame,-WX,WX,WY1-.06,WY1,fz-.035,fz+.035,.006);boxA(shell,mFrame,-WX,WX,WY0,WY0+.06,fz-.035,fz+.035,.006);
    boxA(shell,mFrame,-WX,-WX+.06,WY0,WY1,fz-.035,fz+.035,.006);boxA(shell,mFrame,WX-.06,WX,WY0,WY1,fz-.035,fz+.035,.006);
    boxA(shell,mFrame,-.03,.03,WY0,1.86,fz-.03,fz+.03,.005);boxA(shell,mFrame,-WX,WX,1.83,1.89,fz-.03,fz+.03,.005);
    for(const[x0,x1]of[[-WX+.06,-.03],[.03,WX-.06]]){boxA(shell,mFrame,x0,x0+.05,WY0+.06,1.83,fz,fz+.05,.005);boxA(shell,mFrame,x1-.05,x1,WY0+.06,1.83,fz,fz+.05,.005);
      boxA(shell,mFrame,x0,x1,WY0+.06,WY0+.11,fz,fz+.05,.005);boxA(shell,mFrame,x0,x1,1.78,1.83,fz,fz+.05,.005)}
    put(shell,gBox,mDark,.012,.11,.02,.075,1.3,fz+.06);
    for(const[x,y,w,h]of[[-.255,1.3,.42,1.0],[.255,1.3,.42,1.0],[0,2.045,.94,.27]])put(shell,gPlane,mPane,w,h,1,x,y,fz).userData.flat=1;
    /* обычный белый подоконник: потом его закроет дубовая столешница */
    sill=boxA(shell,mSill,-WX,WX,WY0-.03,WY0,fz+.035,.04,.004);
    /* батарея под окном */
    for(let i=0;i<9;i++)putR(shell,mRad,.07,.5,.08,.018,-.36+i*.09,.38,.1,3);
    putR(shell,mRad,.86,.03,.03,.01,0,.12,.1);put(shell,gCyl,mRad,.012,.12,.012,-.47,.08,.08);
    /* потолок: только для вида с уровня глаз */
    ceil=put(shell,gFlat,mCeil,RX1-RX0,1,FD,0,H,FD/2);ceil.rotation.x=Math.PI;ceil.visible=false;ceil.userData.flat=1;
    /* солнце из окна без теней (слабый уровень): пятна на столе и на полу */
    if(LOW){const a=put(shell,gFlat,mSun,.9,1,.55,.12,TY+.003,.34),b=put(shell,gFlat,mSun,1.2,1,1.1,.35,.004,1.5);a.renderOrder=b.renderOrder=3;sunF=[a,b];a.userData.flat=b.userData.flat=1;b.layers.set(1)}
    shell.traverse(o=>{if(o.isMesh){const f=o.userData.flat||FLAT.has(o.material);o.receiveShadow=SH()&&!f;o.castShadow=SH()&&!f}})}

  /* ---------- мебель: модули встают по одному ---------- */
  const furn=new T.Group();root.add(furn);const mods=[];
  /* модуль: группа на своём месте, from откуда приезжает, d задержка, dur длительность, floor стоит на полу (круги) */
  const mod=(from,d,dur=.16,floor=false)=>{const g=new T.Group();furn.add(g);const m={g,from,d,dur,floor,e:0,landed:false};mods.push(m);return m};
  /* пенал во всю высоту: корпус, цоколь, по две двери снизу и на антресоли, латунные ручки в середине пары, как на их оливковой стене */
  function penal(m,x0,skipRight){const g=m.g,x1=x0+PW;
    boxA(g,mOliveC,x0+.001,x1-.001,.1,H-.002,0,PD-DR,.002);boxA(g,mPlinth,x0+.02,x1-.02,0,.1,.02,PD-DR-.04,.002);
    const yM=2.12,doors=[];
    for(let i=0;i<2;i++){const a=x0+G+i*(DW+G);
      boxA(g,mOlive,a,a+DW,2.12+G,H-G-.002,PD-DR,PD,.0025);
      if(skipRight&&i===1)continue;
      boxA(g,mOlive,a,a+DW,.1+G,yM-G/2,PD-DR,PD,.0025);
      const hx=i===0?a+DW-.045:a+.045;handle(g,hx,1.2,PD)}
    return doors}
  function handle(g,x,y,z){/* скоба: планка и две ножки */
    putR(g,mBrass,.012,.2,.012,.005,x,y,z+.03,3);for(const s of[-1,1])putR(g,mBrass,.01,.012,.03,.004,x,y+s*.085,z+.015,2)}
  /* 1, 2: пеналы */
  const mL=mod({z:.9},0,.16,true);penal(mL,RX0,false);
  const mR=mod({z:.9},.08,.16,true);penal(mR,RX1-PW,true);
  /* 3: столешница от пенала до пенала и в глубину откоса вместо подоконника */
  const mT=mod({z:.7,y:.05},.2,.15);
  {const g=mT.g;putR(g,mOak,2*MX-.004,TT,TD,.004,0,TY-TT/2,TD/2,2,true);putR(g,mOak,2*WX-.004,TT,-WFZ-.03,.004,0,TY-TT/2,(WFZ+.035)/2,2,true);
    /* кабель-канал в столешнице, как у них на фото */
    for(const x of[-.28,.28])put(g,gBox,mDark,.22,.002,.03,x,TY+.0005,.05)}
  /* 4: тумба с тремя ящиками */
  const mP=mod({z:.8},.3,.14,true);
  {const g=mP.g,x0=.36,x1=.86,top=TY-TT-.004,hh=(top-.06-2*G)/3;boxA(g,mCarc,x0,x1,.06,top,.02,.56);boxA(g,mPlinth,x0+.02,x1-.02,0,.06,.04,.5);
    for(let i=0;i<3;i++){const y0=.06+i*(hh+G);boxA(g,mWhite,x0+.002,x1-.002,y0,y0+hh,.56,.578,.0025);put(g,gBox,mDark,.16,.008,.004,(x0+x1)/2,y0+hh-.03,.58)}}
  /* 5, 6: открытые полки по бокам от окна, с книгами */
  function shelves(m,x0,x1){const g=m.g,d=SHD;
    boxA(g,mCarc,x0,x0+.018,TY,UY,0,d);boxA(g,mCarc,x1-.018,x1,TY,UY,0,d);
    for(const y of[TY+.27,TY+.55])boxA(g,mCarc,x0+.018,x1-.018,y-.009,y+.009,0,d-.01);
    /* книги и коробка на полках */
    const R2=rng(Math.round(x0*100)+50);
    for(const[y,fill]of[[TY,.7],[TY+.279,.55],[TY+.559,.4]]){let x=x0+.04;const end=x0+.04+(x1-x0-.08)*fill;
      while(x<end){const w=.022+R2()*.02,h=.17+R2()*.07,bm=books[R2()*books.length|0];putR(g,bm,w,h,.17+R2()*.04,.003,x+w/2,y+h/2+.001,.13,1);x+=w+.002}
      if(fill<.6){const bx=x1-.12;putR(g,y>TY+.4?mPot:mCer,.12,.12,.2,.006,bx,y+.06,.13)}}}
  const mS1=mod({z:.5},.38,.12);shelves(mS1,-MX,-SX);
  const mS2=mod({z:.5},.44,.12);shelves(mS2,SX,MX);
  /* 7, 8: верхние шкафы над полками */
  function upper(m,x0,x1){const g=m.g;boxA(g,mCarc,x0+.001,x1-.001,UY,AY-G,0,UD-DR);boxA(g,mWhite,x0+.002,x1-.002,UY,AY-G,UD-DR,UD,.0025);
    /* лента подсветки под шкафом */
    put(g,gBox,mLed,x1-x0-.06,.006,.012,(x0+x1)/2,UY-.003,UD-.08)}
  const mU1=mod({y:.55},.52,.12);upper(mU1,-MX,-SX);
  const mU2=mod({y:.55},.58,.12);upper(mU2,SX,MX);
  /* 9: антресоль над окном, три двери без ручек, снизу лента над столом */
  const mA=mod({y:.5},.66,.14);
  {const g=mA.g,n=3,dw=(2*MX-(n+1)*G)/n;boxA(g,mCarc,-MX+.001,MX-.001,AY,H-.002,0,UD-DR);
    for(let i=0;i<n;i++){const a=-MX+G+i*(dw+G);boxA(g,mWhite,a,a+dw,AY+G,H-G-.002,UD-DR,UD,.0025)}
    put(g,gBox,mLed,2*WX-.06,.006,.012,0,AY-.003,UD-.08)}
  /* 10: последний фасад: правая дверь правого пенала. Петли справа, поэтому качается вокруг правой кромки */
  const mLast=mod({z:.35},.8,.12);const lastPiv=new T.Group();
  {const a=RX1-G-DW;lastPiv.position.set(RX1-G,0,PD);mLast.g.add(lastPiv);
    const d=boxA(lastPiv,mOlive,-DW,0,.1+G,2.12-G/2,-DR,0,.0025);handle(lastPiv,-DW+.045,1.2,0);void a}
  /* 11: жизнь на столе: лампа, кружка, ноутбук, цветок на подоконнике */
  const mLife=mod({y:.22},.92,.1);let lampP=null;
  {const g=mLife.g,lx=-.62,lz=.2;
    put(g,lathe([[0,0],[.075,0],[.075,.012],[.02,.022],[0,.022]]),mDark,1,1,1,lx,TY,lz);
    const arm=put(g,gCyl,mDark,.007,.36,.007,lx,TY+.18,lz);void arm;
    const arm2=put(g,gCyl,mDark,.006,.28,.006,lx+.1,TY+.4,lz+.02);arm2.rotation.z=-1.05;
    const sh=put(g,lathe([[.02,0],[.035,-.01],[.075,-.09],[.08,-.11]]),mShade,1,1,1,lx+.22,TY+.5,lz+.03);sh.rotation.z=.35;
    put(g,gSph,mBulb,.022,.022,.022,lx+.23,TY+.45,lz+.03);
    lampP=[lx+.24,TY+.44,lz+.03];
    /* ноутбук закрыт, кружка */
    putR(g,mMetal,.32,.016,.22,.006,.06,TY+.008,.26);put(g,lathe([[0,0],[.038,0],[.04,.09],[.036,.09],[.034,.006],[0,.006]]),mCer,1,1,1,.42,TY,.18);
    /* цветок в откосе */
    put(g,lathe([[0,0],[.06,0],[.07,.11],[.063,.11],[0,.105]]),mPot,1,1,1,-.3,TY,-.12);put(g,gCyl,mSoil,.06,.006,.06,-.3,TY+.1,-.12);
    const lg=new T.SphereGeometry(1,8,5);lg.scale(1,.14,1);tmpG.push(lg);const R3=rng(3);
    for(let i=0;i<16;i++){const a=i*2.4,h=TY+.12+R3()*.18,r=.02+R3()*.06;const l=put(g,lg,mLeaf,.024,.05,.06,-.3+Math.cos(a)*r,h,-.12+Math.sin(a)*r);l.rotation.set(Math.sin(a)*.7+.4,a,-Math.cos(a)*.5)}}
  furn.traverse(o=>{if(o.isMesh){const f=FLAT.has(o.material);o.castShadow=SH()&&!f;o.receiveShadow=SH()&&!f}});

  /* ---------- вечер: лампа, ленты, ореолы ---------- */
  const glows=[];
  const sprite=(p,x,y,z,s)=>{const sp=new T.Sprite(mSprite);sp.scale.set(s,s,1);sp.position.set(x,y,z);p.add(sp);glows.push(sp);return sp};
  sprite(mLife.g,lampP[0],lampP[1],lampP[2],.5);
  {const p=put(mLife.g,gFlat,mPool,.9,1,.7,lampP[0]+.05,TY+.002,lampP[2]+.12);p.renderOrder=4;glows.push(p)}
  /* свет ленты на задней стенке полок и на стене в откосе: мягкая полоса сверху вниз */
  for(const[x0,x1]of[[-MX+.02,-SX-.02],[SX+.02,MX-.02]]){const w=put(furn,gPlane,mWash,x1-x0,UY-TY-.02,1,(x0+x1)/2,(UY+TY)/2,.006);w.renderOrder=4;glows.push(w)}
  {const w=put(furn,gPlane,mWash,2*WX,.5,1,0,AY-.25,.02);w.renderOrder=4;glows.push(w);
    const p=put(furn,gFlat,mPool,1.6,1,.6,0,TY+.002,.3);p.renderOrder=4;glows.push(p)}
  for(const x of[-.7,.7])sprite(furn,x,UY-.01,UD-.08,.28);
  const pLamp=new T.PointLight(0xffb56a,0,3.2,2),pLed=new T.PointLight(0xffc58a,0,5,1.6);pLed.position.set(0,AY-.08,.6);
  if(!LOW){scene.add(pLamp);scene.add(pLed)}
  /* вечером комната не проваливается в черноту: тёплый отсвет ламп по всей комнате (источник есть всегда, чтобы шейдеры не пересобирались) */
  const amb=new T.HemisphereLight(0xffd2a0,0x3a2c20,0);scene.add(amb);

  /* ---------- лазер: построитель плоскостей на штативе, линии по стенам ---------- */
  const laser=new T.Group();root.add(laser);const LZ=1.55,LY=.42;
  {put(laser,gCyl,mDark,.006,LY,.006,0,LY/2,LZ);for(let i=0;i<3;i++){const a=i*TAU/3,l=put(laser,gCyl,mDark,.005,.46,.005,Math.cos(a)*.1,.2,LZ+Math.sin(a)*.1);l.rotation.set(Math.sin(a)*.24,0,-Math.cos(a)*.24)}
    putR(laser,S('#e8622f',.5),.09,.1,.09,.012,0,LY+.05,LZ,2);put(laser,gBox,mLens,.05,.035,.002,0,LY+.06,LZ-.046)}
  /* линии: горизонтальная по задней и боковым стенам, вертикальная на задней и на левой */
  const beams=[];
  const beam=(w,h,x,y,z,ry,grow)=>{const b=put(laser,gPlane,mLaser,w,h,1,x,y,z);b.rotation.y=ry;b.userData.flat=1;b.renderOrder=6;beams.push({b,w,h,grow,x,y,z});return b};
  beam(RX1-RX0,.06,0,LY+.06,.004,0,'x');
  beam(SD,.06,RX0+.004,LY+.06,SD/2,Math.PI/2,'x');beam(SD,.06,RX1-.004,LY+.06,SD/2,-Math.PI/2,'x');
  beam(.06,H,-1.3,H/2,.004,0,'y');beam(.06,H,RX0+.004,H/2,.45,Math.PI/2,'y');
  const dot=new T.Sprite(mLaserDot);dot.scale.set(.1,.1,1);dot.position.set(0,LY+.06,LZ-.05);laser.add(dot);
  laser.traverse(o=>{if(o.isMesh&&!FLAT.has(o.material)){o.castShadow=SH()}});

  /* ---------- круги по полу, когда пенал или тумба встали ---------- */
  const rings=[];for(let i=0;i<8;i++){const m=new T.Mesh(gRing,new T.MeshBasicMaterial({color:'#3a3126',transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    m.visible=false;m.renderOrder=5;m.layers.set(1);root.add(m);rings.push({m,dur:0,t:-1});mats.push(m.material)}
  function ripple(x,z){for(let j=0;j<2;j++){const r=rings.find(o=>!o.dur)||rings[0];Object.assign(r,{t:-j*.14,x,z,dur:.9,r0:.1,r1:.75,op:.3-.08*j});r.m.position.set(x,.005,z)}kick()}

  /* ---------- состояние: страница задаёт цели, текущее догоняет ---------- */
  const tg={meas:0,asm:0,gap:14,night:0},cu={meas:0,asm:0,gap:14,night:0};let eyeOn=false;
  const fromV=new T.Vector3();
  function applyMods(){const a=cu.asm;let sig=0;
    for(const m of mods){const e=cl((a-m.d)/m.dur),q=1-e,k=q*q*(1+1.6*e);m.e=e;const vis=e>.002;m.g.visible=vis;
      m.g.position.set(0,(m.from.y||0)*k,(m.from.z||0)*k);
      if(m.floor&&!m.landed&&e>.985){m.landed=true;if(cu.asm<.98){const b=new T.Box3().setFromObject(m.g);ripple((b.min.x+b.max.x)/2,PD+.1)}}
      if(e<.9)m.landed=false;sig+=e*(m.d+1)}
    sill.visible=mT.e<.6;
    /* последний фасад: приоткрыт и сдвинут, зазор сходится до 2 мм */
    const gx=(cu.gap-2)/1000;lastPiv.position.x=RX1-G+gx;lastPiv.position.y=-gx*.35;lastPiv.rotation.y=gx*2.2;sig+=gx*31;
    /* лазер гаснет, когда начинается сборка */
    const lm=cu.meas*(1-sm(cl(a/.06)));laser.visible=lm>.002;mLaser.opacity=lm*.95;mLaserDot.opacity=lm;
    for(const s of beams){const k=sm(cl(cu.meas*1.6-(s.grow==='y'?.45:0)));if(s.grow==='x')s.b.scale.x=Math.max(.001,k)*s.w;else{s.b.scale.y=Math.max(.001,k)*s.h;s.b.position.y=s.h*k/2}}
    if(Math.abs(sig-lastSig)>1e-5){lastSig=sig;shDirty()}}
  let lastSig=-1;
  const cSun=new T.Color('#fff1d8');
  function applyNight(){const e=sm(cu.night);nCur=e;
    mSkyN.opacity=e;mShade.emissiveIntensity=e*1.3;mBulb.color.set(e>.3?'#fff3da':'#e8e2d6');mLed.color.set(e>.3?'#fff0d4':'#d9d6cf');
    mSprite.opacity=e*.9;mPool.opacity=e*.45;mWash.opacity=e*.38;for(const g of glows)g.visible=e>.003;
    pLamp.intensity=2.6*e;pLed.intensity=2.4*e;amb.intensity=(LOW?.9:.55)*e;if(lampP)pLamp.position.set(lampP[0],lampP[1]-.02+(mLife.g.position.y),lampP[2]);
    mSun.opacity=(1-e)*.22*mT.e;mCeil.emissiveIntensity=mix(.5,.06,e);mPane.opacity=mix(.16,.28,e);void cSun}
  let nCur=0;

  /* ---------- кадр ---------- */
  const lbox=[RX0-SWT,0,-WT,RX1+SWT,H,FD];
  function fbox(){const port=cam.aspect<.85;return port?[-1.45,0,-.1,1.45,H,.7]:[RX0-.05,0,-.2,RX1+.05,H,.9]}
  let lastBox='';
  function frameNow(){const b=fbox(),key=b.map(v=>v.toFixed(3)).join();if(key!==lastBox&&W.K){lastBox=key;W.K.frame(b)}rig.az=.3;rig.el=.12}
  const v3=new T.Vector3();
  const proj=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*canvas.clientWidth,(-v3.y*.5+.5)*canvas.clientHeight,v3.z<1]};

  /* контактная тень под мебелью: печём один раз из собранной мебели, проявляется вместе со сборкой */
  let csMat=null;
  function bakeContact(){const CS=LOW?256:512,rt={type:T.UnsignedByteType,depthBuffer:false},A=new T.WebGLRenderTarget(CS,CS,rt),B=A.clone(),Cc=A.clone(),O=A.clone();
    const x0=RX0,x1=RX1,z0=0,z1=1.2,sx=x1-x0,sz=z1-z0;
    const bS=new T.Scene(),bC=new T.OrthographicCamera(-sx/2,sx/2,sz/2,-sz/2,.1,20);bC.up.set(0,0,-1);bC.position.set((x0+x1)/2,10,(z0+z1)/2);bC.lookAt((x0+x1)/2,0,(z0+z1)/2);bC.updateProjectionMatrix();
    bS.overrideMaterial=new T.ShaderMaterial({uniforms:{H:{value:.45}},side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
      vertexShader:'varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:'uniform float H;varying float vY;void main(){float a=1.-clamp(vY/H,0.,1.);gl_FragColor=vec4(a*a*a,a*a,0.,1.);}'});
    const qS=new T.Scene(),qC=new T.OrthographicCamera(-1,1,1,-1,0,1),qG=new T.PlaneGeometry(2,2),VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const bl=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:VS,depthTest:false,depthWrite:false,
      fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec4 s=texture2D(t,vUv)*.227027;s+=(texture2D(t,vUv+d*1.384615)+texture2D(t,vUv-d*1.384615))*.316216;s+=(texture2D(t,vUv+d*3.230769)+texture2D(t,vUv-d*3.230769))*.07027;gl_FragColor=s;}'});
    const mx=new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null}},vertexShader:VS,depthTest:false,depthWrite:false,
      fragmentShader:'uniform sampler2D a,b;varying vec2 vUv;void main(){float t=texture2D(a,vUv).r,w=texture2D(b,vUv).g;vec2 e=smoothstep(0.,.04,vUv)*smoothstep(0.,.04,1.-vUv);float v=1.-(1.-t*.85)*(1.-w*.6);gl_FragColor=vec4(vec3(v*e.x*e.y),1.);}'});
    const q=new T.Mesh(qG,bl);q.frustumCulled=false;qS.add(q);
    const ps=(m,to)=>{q.material=m;renderer.setRenderTarget(to);renderer.render(qS,qC)};
    const blur=(f,v,t,m)=>{bl.uniforms.t.value=f.texture;bl.uniforms.d.value.set(m/sx,0);ps(bl,v);bl.uniforms.t.value=v.texture;bl.uniforms.d.value.set(0,m/sz);ps(bl,t)};
    const st=mods.map(m=>[m.g.visible,m.g.position.clone()]);for(const m of mods){m.g.visible=true;m.g.position.set(0,0,0)}
    const hid=[];furn.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&(FLAT.has(o.material)||o.isSprite)){o.visible=false;hid.push(o)}});
    const pc=renderer.getClearColor(new T.Color()),pa=renderer.getClearAlpha(),ptm=renderer.toneMapping,pse=renderer.shadowMap.enabled,prt=renderer.getRenderTarget();
    renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false;renderer.setClearColor(0,1);
    root.remove(furn);bS.add(furn);renderer.setRenderTarget(A);renderer.clear();renderer.render(bS,bC);bS.remove(furn);root.add(furn);
    blur(A,B,A,.008);blur(A,B,Cc,.04);blur(Cc,B,Cc,.09);mx.uniforms.a.value=A.texture;mx.uniforms.b.value=Cc.texture;ps(mx,O);
    renderer.setRenderTarget(prt);renderer.setClearColor(pc,pa);renderer.toneMapping=ptm;renderer.shadowMap.enabled=pse;for(const o of hid)o.visible=true;
    mods.forEach((m,i)=>{m.g.visible=st[i][0];m.g.position.copy(st[i][1])});
    for(const o of[A,B,Cc,qG,bl,mx,bS.overrideMaterial])o.dispose();
    csMat=new T.MeshBasicMaterial({color:0x2a2018,alphaMap:O.texture,transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    csMat.userData.rt=O;mats.push(csMat);const pl=new T.Mesh(new T.PlaneGeometry(sx,sz),csMat);tmpG.push(pl.geometry);pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,.003,(z0+z1)/2);pl.renderOrder=3;pl.layers.set(1);root.add(pl)}

  bakeContact();applyMods();applyNight();
  return{K:null,lbox,fbox,
    hideKit(){try{const k=info().kit;if(k)k.visible=false}catch(e){}shDirty()},
    tick(dt){let busy=false;const k=1-Math.exp(-dt*7);
      for(const p of['meas','asm','gap']){const d=tg[p]-cu[p];if(Math.abs(d)>(p==='gap'?.01:.0008)){cu[p]+=d*k;busy=true}else cu[p]=tg[p]}
      {const d=tg.night-cu.night;if(Math.abs(d)>.001){cu.night=cl(cu.night+Math.sign(d)*Math.min(Math.abs(d),dt/1.1));busy=true}else cu.night=tg.night;applyNight()}
      for(const r of rings){if(!r.dur)continue;r.t+=dt;busy=true;if(r.t<0){r.m.visible=false;continue}const e=r.t/r.dur;
        if(e>=1){r.m.visible=false;r.dur=0;continue}const q=1-Math.pow(1-e,3),rad=mix(r.r0,r.r1,q);r.m.visible=true;r.m.scale.set(rad,1,rad*.6);r.m.material.opacity=r.op*(1-e)*(1-e)}
      if(csMat)csMat.opacity=.8*sm(cl((cu.asm-.05)/.8));
      applyMods();frameNow();return busy},
    late(){frameNow();if(onFrame)onFrame(proj,cu)},
    degrade(){},
    warm(){cu.night=1;applyNight();const hid=[];root.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}});try{renderer.compile(scene,cam)}catch(e){}
      for(const o of hid)o.visible=false;cu.night=tg.night;applyNight();applyMods();kick()},
    set(s){for(const p of['meas','asm','gap'])if(s[p]!==undefined)tg[p]=s[p];kick()},
    snap(){for(const p of['meas','asm','gap'])cu[p]=tg[p];cu.night=tg.night;mods.forEach(m=>m.landed=cl((cu.asm-m.d)/m.dur)>.985);applyMods();applyNight();kick()},
    night(v){tg.night=v;kick()},
    eye(on){if(on!==eyeOn){eyeOn=on;ceil.visible=on;kick()}},
    dispose(){for(const g of tmpG)g.dispose();for(const g of rbs.values())g.dispose();for(const m of mats){if(m.userData&&m.userData.rt)m.userData.rt.dispose();m.dispose()}for(const t of texs)t.dispose()}}
  }
  /* ---------- API для страницы ---------- */
  return{
    set:s=>W.set(s),snap:()=>W.snap(),
    night(v){const n=typeof v==='number'?cl(v):(v?1:0);W.night(n);K.night(n)},
    shot:(a,t)=>K.shot(a,t),blend:(a,b,p,e)=>K.blend(a,b,p,e),eye:on=>W.eye(on),
    resize:()=>K.resize(),kick:()=>K.kick(),
    quality:()=>({...K.quality(),q:canvas.dataset.q}),
    dispose(){W.dispose();K.dispose()}}
}
