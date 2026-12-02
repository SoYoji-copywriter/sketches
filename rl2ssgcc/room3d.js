/* Арко: живая 3D-комната с перегородкой поверх движка kitchen3d (A2).
   Кухня справа это настоящая кухня kitchen3d: та же сборка, кромки, швы, запечённое затенение и подсветка вечером.
   Всё остальное (стены, окно, спальня, стол, перегородка) строится здесь и встаёт в тот же свет, окружение и отражение пола.
   Координаты kitchen3d: задняя стена z=0, кухня x 0..1,8. Перегородка идёт от задней стены к зрителю по x=PX.
   Режимы: room (сцена по прокрутке) и config (конструктор). */
import {mount as kMount} from './kitchen3d.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const eo=x=>1-Math.pow(1-x,3);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};

/* комната, метры */
const RX0=-3.8,RX1=1.86,Z0=0,PX=-.45,WT=.12,ROOM_D=3.4,KL=1.8;
const DEF={w:3.4,h:2.7,n:4,profile:'gold',glass:'matte',type:'slide'};
const KCFG={layout:'straight',lengths:[KL],facade:{color:'#efede8',finish:'plastic'},top:{color:'#ad8659',kind:'oak'},handles:'profile',uppers:true};
/* профиль: стойка, глубина, обвязка, импост, трек */
const ST=.03,SD=.034,RAIL=.044,BAR=.018,TRK=.06,TRW=.1;
const PROF={black:{c:'#202022',m:.6,r:.36},white:{c:'#e9e8e3',m:.08,r:.3},gold:{c:'#e6c27a',m:.9,r:.26}};
/* лампы спальни: торшер у перегородки и ночник */
const TOR={x:-.98,z:2.48,y:1.5},NS={x:-1.16,z:.24,y:.74};
/* виды: добавка к ракурсу kitchen3d «corner» (az .62, el .36) */
const VIEW={room:{az:.1,el:0},roomP:{az:.24,el:-.06},config:{az:.4,el:-.16},configP:{az:.46,el:-.19}};

export async function mount(canvas,{onFail,mode='room',maxDpr=1.75,quality='auto',onTap=null,onFrame=null}={}){
  const CFG=mode==='config';let W=null;
  /* сцена на телефоне: комната по плотному силуэту на 64% высоты, края (окно, торец кухни) можно чуть срезать */
  const K=await kMount(canvas,{onFail,maxDpr,quality,room:false,floor:false,taps:false,wheel:'never',keyDir:[-.62,.66,.42],azLim:[-.15,1.15],fitPortrait:CFG?false:{h:.64,w:1.34},
    extra:a=>{W=world(a);return W}});
  if(!K||!W)return null;
  W.K=K;K.frame(W.fbox(),W.lbox);K.set(KCFG,true);K.view('corner',true);W.warm();
  function world({T,scene,cam,renderer,canvas,kick,rig}){
  const nav=navigator,LOW=quality==='low'||(quality!=='high'&&((nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4)));
  let TRANS=!LOW;const SH=()=>renderer.shadowMap.enabled;
  const R=rng(7);

  /* ---------- текстуры ---------- */
  const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  /* ламинат под светлый дуб: доски 1,2 × 0,2 м, текстура на 2,4 м. Каждая доска своего тона, волокна, фаски-швы */
  const tPlank=tex(cv(1024,1024,(g,w,h)=>{const pw=w/2,ph=h/12;
    for(let r=0;r<12;r++){const off=(r*.37%1)*pw;for(let k=-1;k<3;k++){const x=k*pw+off,v=R();
      g.fillStyle=`hsl(${31+v*5},${30+v*10}%,${64+v*7}%)`;g.fillRect(x,r*ph,pw,ph);
      for(let i=0;i<26;i++){g.strokeStyle=`rgba(118,84,50,${.035+R()*.08})`;g.lineWidth=.5+R()*1.5;g.beginPath();const y=r*ph+R()*ph,a=R()*3,f=.006+R()*.012;
        g.moveTo(x,y);for(let xx=0;xx<=pw;xx+=24)g.lineTo(x+xx,y+Math.sin(xx*f+a)*2.6);g.stroke()}
      for(let i=0;i<2;i++){const kx=x+R()*pw,ky=r*ph+R()*ph;g.fillStyle='rgba(110,78,46,.18)';g.beginPath();g.ellipse(kx,ky,7+R()*6,2.5,0,0,7);g.fill()}
      g.fillStyle='rgba(80,56,32,.5)';g.fillRect(x,r*ph,1.6,ph)}
      g.fillStyle='rgba(80,56,32,.45)';g.fillRect(0,r*ph,w,1.6);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,r*ph+1.6,w,1)}}));
  /* шероховатость пола: лак блестит неровно, по доскам */
  const tPlankR=tex(cv(256,256,(g,w,h)=>{const pw=w/2,ph=h/12;for(let r=0;r<12;r++)for(let k=-1;k<3;k++){const v=100+R()*60|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(k*pw+(r*.37%1)*pw,r*ph,pw,ph)}
    g.fillStyle='rgb(230,230,230)';for(let r=0;r<12;r++)g.fillRect(0,r*ph,w,1)}),false);
  /* штукатурка: едва заметные пятна, чтобы стена не была пластиком */
  const tPlaster=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){const x=R()*w,y=R()*h,r=8+R()*40,c=R()<.5?'255,255,255':'205,205,205',gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(${c},.22)`);gr.addColorStop(1,`rgba(${c},0)`);
      for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(ox,oy);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}}
    for(let i=0;i<5000;i++){g.fillStyle=R()<.5?'rgba(170,170,170,.12)':'rgba(255,255,255,.2)';g.fillRect(R()*w,R()*h,1,1)}}));
  tPlaster.repeat.set(1/1.4,1/1.4);
  const tRug=tex(cv(512,512,(g,w,h)=>{g.fillStyle='#e6dccb';g.fillRect(0,0,w,h);for(let i=0;i<14000;i++){g.fillStyle=R()<.5?'rgba(120,100,80,.08)':'rgba(255,255,255,.14)';g.fillRect(R()*w,R()*h,1.5,1.5)}
    g.strokeStyle='#b3a385';g.lineWidth=10;g.strokeRect(26,26,w-52,h-52);g.lineWidth=3;g.strokeRect(46,46,w-92,h-92)}));
  /* фактура ткани: мелкое плетение */
  const tWeave=tex(cv(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){g.fillStyle=`rgba(0,0,0,${((x+y)/2%2?.05:.02)+R()*.04})`;g.fillRect(x,y,2,2)}}));
  tWeave.repeat.set(6,6);
  const tSky=tex(cv(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#cfe0ee');gr.addColorStop(.62,'#eef3f4');gr.addColorStop(1,'#d7dbd3');g.fillStyle=gr;g.fillRect(0,0,w,h);
    for(let i=0;i<14;i++){const bw=10+R()*22,bh=40+R()*90,x=R()*w;{const v=168+R()*30|0;g.fillStyle=`rgba(${v},${v+4},${v+8},.5)`};g.fillRect(x,h*.72-bh+40,bw,bh+h);
      g.fillStyle='rgba(255,214,150,.95)';for(let k=0;k<5;k++)g.fillRect(x+2+R()*(bw-5),h*.72-bh+44+R()*bh,2,3)}}));
  const tGrain=tex(cv(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${R()<.5?'200,205,205':'255,255,255'},${.25+R()*.4})`;g.fillRect(R()*w,R()*h,1,1)}}));
  const tFluteN=tex(cv(64,4,(g,w,h)=>{for(let x=0;x<w;x++){const a=Math.sin(x/w*TAU),nx=a*.85;g.fillStyle=`rgb(${Math.round((nx*.5+.5)*255)},128,${Math.round((Math.sqrt(1-nx*nx)*.5+.5)*255)})`;g.fillRect(x,0,1,h)}}),false);
  const tFluteC=tex(cv(64,4,(g,w,h)=>{for(let x=0;x<w;x++){const a=Math.cos(x/w*TAU);g.fillStyle=`rgb(${200+a*40|0},${204+a*40|0},${204+a*40|0})`;g.fillRect(x,0,1,h)}}));
  const tGlint=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
    for(const ox of[-w,0,w]){for(const[a,b,k]of[[60,130,.9],[150,162,.55]]){const gr=g.createLinearGradient(ox+a,0,ox+b,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,`rgba(255,255,255,${k})`);gr.addColorStop(1,'rgba(255,255,255,0)');
      g.save();g.transform(1,0,-.45,1,0,0);g.fillStyle=gr;g.fillRect(ox,0,w*1.6,h);g.restore()}}}));
  const tRad=new T.CanvasTexture(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const tBlob=new T.CanvasTexture(cv(128,128,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#555');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const texs=[tPlank,tPlankR,tPlaster,tRug,tWeave,tSky,tGrain,tFluteN,tFluteC,tGlint,tRad,tBlob];

  /* ---------- геометрия: скруглённые бруски (кешируются), тела вращения ---------- */
  const tmpG=[],rbs=new Map();
  function rb(w,h,d,r=.006,seg=2){const k=[w,h,d,r,seg].map(v=>(+v).toFixed(4)).join('|');let g=rbs.get(k);if(g)return g;
    r=Math.min(r,w/2.05,h/2.05,d/2.05);const a=w/2-r,b=h/2-r,s=new T.Shape(),cr=Math.min(r*.9,a,b);
    if(cr>.0005){s.moveTo(-a+cr,-b);s.lineTo(a-cr,-b);s.quadraticCurveTo(a,-b,a,-b+cr);s.lineTo(a,b-cr);s.quadraticCurveTo(a,b,a-cr,b);s.lineTo(-a+cr,b);s.quadraticCurveTo(-a,b,-a,b-cr);s.lineTo(-a,-b+cr);s.quadraticCurveTo(-a,-b,-a+cr,-b)}
    else{s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b)}
    g=new T.ExtrudeGeometry(s,{depth:Math.max(.0005,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:seg,curveSegments:seg+1});
    g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+p.getZ(i)*.5,p.getY(i));
    rbs.set(k,g);return g}
  const lathe=(pts,seg=40)=>{const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),seg);tmpG.push(g);return g};
  const gBox=new T.BoxGeometry(1,1,1),gCyl=new T.CylinderGeometry(1,1,1,28),gSph=new T.SphereGeometry(1,20,14),gPlane=new T.PlaneGeometry(1,1);
  const gFlat=new T.PlaneGeometry(1,1);gFlat.rotateX(-Math.PI/2);
  const gRing=new T.RingGeometry(.93,1,72);gRing.rotateX(-Math.PI/2);
  const gTaper=new T.CylinderGeometry(.75,1,1,14);
  tmpG.push(gBox,gCyl,gSph,gPlane,gFlat,gRing,gTaper);

  /* ---------- материалы ---------- */
  const S=(c,r,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
  const mWall=S('#ddd5ca',.93,{map:tPlaster}),mSage=S('#6c7a62',.9,{map:tPlaster}),mCut=S('#cbc2b5',.9),mSlab=S('#cfc6b8',.9),mBase=S('#f2f0eb',.5);
  const mFloor=S('#ffffff',.42,{map:tPlank,roughnessMap:tPlankR,envMapIntensity:.8});
  const mWhite=S('#f1efea',.4),mOak=S('#c39a68',.55),mOakD=S('#a97f52',.55),mFab=S('#cfc6b8',.96,{map:tWeave}),mLinen=S('#f4f1eb',.92,{map:tWeave}),mDuvet=S('#aab59f',.97,{map:tWeave}),mThrow=S('#d4b07a',.97,{map:tWeave}),mPillow=S('#ebe5da',.96,{map:tWeave});
  const mDark=S('#2a2827',.42,{metalness:.5}),mBrass=S('#d1ab66',.28,{metalness:1}),mCer=S('#ece8e0',.35),mLeaf=S('#4c6a38',.6,{side:T.DoubleSide}),mLeaf2=S('#5f7f45',.6,{side:T.DoubleSide}),mSoil=S('#3b2d22',1),mTrunk=S('#6d5440',.8),mCurt=S('#e7dcc8',.97,{map:tWeave});
  const mRug=S('#ffffff',.98,{map:tRug}),mRad=S('#f3f2ee',.38),mFrame=S('#f5f4f0',.35);
  const mCeil=S('#f3f1ec',.95,{map:tPlaster,emissive:'#d8d3c8',emissiveIntensity:.55});
  /* картина на правой стене (её видно только в зеркале): спокойная абстракция в цветах спальни */
  const tArt=new T.CanvasTexture(cv(256,176,(g,w,h)=>{g.fillStyle='#efe9dd';g.fillRect(0,0,w,h);g.fillStyle='#6c7a62';g.beginPath();g.arc(w*.36,h*.58,h*.34,0,7);g.fill();
    g.fillStyle='#d8b46c';g.fillRect(w*.56,h*.16,w*.2,h*.62);g.fillStyle='#2e362b';g.fillRect(w*.12,h*.84,w*.76,3)}));tArt.colorSpace=T.SRGBColorSpace;
  const mArt=S('#ffffff',.8,{map:tArt});texs.push(tArt);
  const mPane=new T.MeshPhysicalMaterial({color:'#ffffff',roughness:.04,metalness:0,transparent:true,opacity:.18,envMapIntensity:1.6,depthWrite:false});
  const mShadeF=new T.MeshStandardMaterial({color:'#f2e8d6',roughness:.9,side:T.DoubleSide,map:tWeave,emissive:'#ffb15e',emissiveIntensity:0});
  const mBulb=new T.MeshBasicMaterial({color:'#e9e1d2',toneMapped:false});
  const mSky=new T.MeshBasicMaterial({map:tSky,toneMapped:false});
  const mProf=new T.MeshStandardMaterial({color:PROF.gold.c,metalness:PROF.gold.m,roughness:PROF.gold.r});
  const mTrack=new T.MeshStandardMaterial({color:'#c9c7c1',metalness:.85,roughness:.32});
  const add={transparent:true,depthWrite:false,toneMapped:false};
  const mSprite=new T.SpriteMaterial({color:'#ffc27a',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mPool=new T.MeshBasicMaterial({color:'#ffae5c',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mGlintB=new T.MeshBasicMaterial({map:tGlint,blending:T.AdditiveBlending,opacity:0,...add,side:T.DoubleSide});
  const mBlobP=new T.MeshBasicMaterial({color:0x2a2018,alphaMap:tBlob,opacity:.3,...add,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  /* стекло: на сильном уровне пропускание (матовое размывает то, что за ним), на слабом полупрозрачное с фактурой */
  const G={},GL={};
  GL.matte=S('#f3f5f2',.55,{map:tGrain,transparent:true,opacity:.94,depthWrite:false,emissive:'#d9dcd6',emissiveIntensity:.6});
  GL.clear=S('#dfe9e7',.04,{transparent:true,opacity:.13,depthWrite:false,envMapIntensity:1.4});
  GL.tint=S('#4a453e',.08,{transparent:true,opacity:.6,depthWrite:false,envMapIntensity:1.2});
  GL.flute=S('#e6ebea',.2,{map:tFluteC.clone(),normalMap:tFluteN.clone(),transparent:true,opacity:.62,depthWrite:false});
  GL.mirror=S('#eef2f2',.03,{metalness:1,envMapIntensity:1.1});
  if(!LOW){const P=o=>new T.MeshPhysicalMaterial({transmission:1,thickness:.008,ior:1.5,specularIntensity:.8,...o});
    /* матовое: мягкий размыв, силуэт кровати угадывается; рифлёное: толстое стекло с сильным рельефом, картинка за ним ломается по рёбрам */
    G.matte=P({color:'#ffffff',roughness:.42,transmission:.86});G.clear=P({color:'#f4fbf9',roughness:.02});G.tint=P({color:'#82786b',roughness:.05});
    G.flute=P({color:'#eef2f1',roughness:.07,thickness:.34,ior:1.52,normalMap:tFluteN.clone(),normalScale:new T.Vector2(2.6,2.6)})}
  for(const m of[GL.flute,G.flute])if(m){if(m.normalMap)m.normalMap.needsUpdate=true;if(m.map)m.map.needsUpdate=true}
  /* свет из спальни на матовом стекле вечером: абажур торшера, ореол, ночник, тёплая заливка. Считается по мировым координатам */
  const mGlow=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{uN:{value:0},uT:{value:new T.Vector2(TOR.z,TOR.y)},uS:{value:new T.Vector2(NS.z,NS.y)},uK:{value:1}},
    vertexShader:'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uN,uK;uniform vec2 uT,uS;varying vec3 vW;
      void main(){vec2 p=vec2(vW.z,vW.y);
        vec2 d=(p-uT)/vec2(.17,.15);float shade=exp(-pow(max(abs(d.x)+d.y*.25,abs(d.y)),4.)*1.4);
        float halo=exp(-dot(p-uT,p-uT)/.55);float ns=exp(-dot(p-uS,p-uS)/.09);
        float pole=(1.-smoothstep(.006,.03,abs(p.x-uT.x)))*step(p.y,uT.y-.12)*.35;
        float wash=.16*smoothstep(0.,1.4,p.y)+.1;
        float g=(shade*1.15+halo*.6+ns*.55+wash)*uN*uK;
        vec3 c=mix(vec3(1.,.66,.36),vec3(1.,.9,.75),shade);float a=clamp(g,0.,.92);
        a=mix(a,max(a,.5*uN*uK),pole*(1.-shade));c=mix(c,vec3(.28,.2,.14),pole*(1.-shade)*uN);gl_FragColor=vec4(c,a);}`});
  /* затенение в стыках стен и пола: пол у стен, стены у пола и в углу */
  const AOJ=`float aoJ(float d){float x=1.-clamp(d/.5,0.,1.);return 1.-.42*x*x;}`;
  const aoMat=(m,kind)=>{m.onBeforeCompile=s=>{s.uniforms.uKind={value:kind};
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uKind;\n'+AOJ)
        .replace('#include <aomap_fragment>',`{vec3 aw=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float ao=1.;
          if(uKind<.5)ao=aoJ(aw.z-(${Z0.toFixed(3)}))*aoJ(aw.x-(${RX0.toFixed(3)}));
          else if(uKind<1.5)ao=aoJ(aw.y)*aoJ(aw.x-(${RX0.toFixed(3)}));
          else ao=aoJ(aw.y)*aoJ(aw.z-(${Z0.toFixed(3)}));
          reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.55);reflectedLight.indirectSpecular*=ao;}`)};
    m.customProgramCacheKey=()=>'arkoao'+kind};
  aoMat(mFloor,0);const mWallB=mWall.clone(),mSageB=mSage.clone(),mWallL=mWall.clone();aoMat(mWallB,1);aoMat(mSageB,1);aoMat(mWallL,2);
  const mats=[mCeil,mArt,mWall,mSage,mCut,mSlab,mBase,mFloor,mWhite,mOak,mOakD,mFab,mLinen,mDuvet,mThrow,mPillow,mDark,mBrass,mCer,mLeaf,mLeaf2,mSoil,mTrunk,mCurt,mRug,mRad,mFrame,mPane,mShadeF,mBulb,mSky,mProf,mTrack,mSprite,mPool,mGlintB,mGlow,mBlobP,mWallB,mSageB,mWallL,...Object.values(G),...Object.values(GL)];
  const FLAT=new Set([mCeil,mArt,mSprite,mPool,mGlintB,mGlow,mBlobP,mSky,mBulb,mFloor,mRug,mPane]);
  const glassOf=t=>t==='mirror'?mMir:(TRANS&&G[t])||GL[t];

  const put=(p,g,m,sx,sy,sz,x,y,z)=>{const o=new T.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};
  const putR=(p,m,w,h,d,r,x,y,z,seg)=>put(p,rb(w,h,d,r,seg),m,1,1,1,x,y,z);
  const root=new T.Group();scene.add(root);

  /* ---------- оболочка: пол-срез, стены со штукатуркой, плинтус, окно с откосами ---------- */
  let shell=null,shellG=[],roomD=ROOM_D,roomH=2.7,ceil=null,eyeOn=false;
  const WZ0=1.55,WZ1=2.85,WY0=.84,WY1=2.3;
  function buildShell(D,H){if(shell){root.remove(shell);for(const g of shellG)g.dispose()}shellG=[];
    shell=new T.Group();root.add(shell);roomD=D;roomH=H;const z1=Z0+D;
    put(shell,gBox,mSlab,RX1-RX0+WT,.14,D+WT,(RX0+RX1-WT)/2,-.072,Z0+D/2-WT/2).userData.flat=1;
    const fg=new T.PlaneGeometry(RX1-RX0,D);fg.rotateX(-Math.PI/2);shellG.push(fg);
    const uv=fg.attributes.uv,pp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pp.getX(i)+(RX0+RX1)/2)/2.4,(pp.getZ(i)+Z0+D/2)/2.4);
    const fl=new T.Mesh(fg,mFloor);fl.position.set((RX0+RX1)/2,0,Z0+D/2);fl.layers.set(1);shell.add(fl);
    /* задняя стена: спальня зелёная, как на их фото, кухня светлая */
    const sp=PX-RX0;put(shell,gBox,mSageB,sp,H,WT,RX0+sp/2,H/2,Z0-WT/2);put(shell,gBox,mWallB,RX1-PX,H,WT,PX+(RX1-PX)/2,H/2,Z0-WT/2);
    /* левая стена с оконным проёмом: внутренние грани кусков стены и есть откосы */
    for(const[a,b,c,d]of[[Z0,WZ0,0,H],[WZ1,z1,0,H],[WZ0,WZ1,0,WY0],[WZ0,WZ1,WY1,H]])if(b-a>.01&&d-c>.01)put(shell,gBox,mWallL,WT,d-c,b-a,RX0-WT/2,(c+d)/2,(a+b)/2);
    /* срезы стен сверху: видна толщина, как у макета */
    put(shell,gBox,mCut,RX1-RX0+WT,.004,WT,(RX0+RX1-WT)/2,H+.002,Z0-WT/2);put(shell,gBox,mCut,WT,.004,D,RX0-WT/2,H+.002,Z0+D/2);
    /* плинтус */
    putR(shell,mBase,RX1-RX0-.02,.07,.016,.004,(RX0+RX1)/2,.035,Z0+.008);putR(shell,mBase,.016,.07,D-.02,.004,RX0+.008,.035,Z0+D/2+.01);
    /* окно: небо за проёмом, рама с фаской, импосты, стекло, подоконник, батарея */
    const wz=(WZ0+WZ1)/2,wy=(WY0+WY1)/2,ww=WZ1-WZ0,wh=WY1-WY0,fx=RX0-WT*.62;
    put(shell,gPlane,mSky,ww+.3,wh+.3,1,RX0-WT-.05,wy,wz).rotation.y=Math.PI/2;
    for(const[w,h,y,z]of[[.06,wh,wy,WZ0+.03],[.06,wh,wy,WZ1-.03],[.06,ww,WY1-.03,wz],[.06,ww,WY0+.03,wz]]){const o=putR(shell,mFrame,.07,h===wh?wh:.06,h===wh?.06:ww,.008,fx,y,z);if(h!==wh)o.position.y=y}
    putR(shell,mFrame,.05,wh-.1,.045,.006,fx+.005,wy,wz);putR(shell,mFrame,.05,.045,ww-.1,.006,fx+.005,WY0+wh*.62,wz);
    put(shell,gPlane,mPane,ww-.1,wh-.1,1,fx-.01,wy,wz).rotation.y=Math.PI/2;
    putR(shell,mWhite,.26,.035,ww+.14,.008,RX0+.06,WY0-.017,wz);
    for(let i=0;i<9;i++)putR(shell,mRad,.07,.5,.075,.02,RX0+.085,.42,wz-.36+i*.09,3);
    putR(shell,mRad,.03,.03,.82,.01,RX0+.085,.13,wz);
    /* шторы складками по обе стороны окна */
    for(const[z0,dir]of[[WZ0-.05,-1],[WZ1+.05,1]])for(let i=0;i<6;i++)put(shell,gCyl,mCurt,.04,H-.16,.055,RX0+.09+(i%2)*.03,(H-.16)/2+.02,z0+dir*(.03+i*.062));
    put(shell,gCyl,mBrass,.012,ww+.9,.012,RX0+.12,H-.1,wz).rotation.x=Math.PI/2;
    /* потолок: смотрит вниз, поэтому сверху его не видно; включается только на проходе на уровне глаз (eye) */
    ceil=put(shell,gFlat,mCeil,RX1-RX0,1,D,(RX0+RX1)/2,H,Z0+D/2);ceil.rotation.x=Math.PI;ceil.userData.flat=1;ceil.visible=eyeOn;
    /* стены со стороны зрителя и справа: их видит только зеркало (слой 3), чтобы в зеркальной створке была комната, а не пустота */
    const mOnly=[];const z1w=Z0+D;
    mOnly.push(put(shell,gBox,mWall,RX1-RX0,H,WT,(RX0+RX1)/2,H/2,z1w+WT/2),put(shell,gBox,mWall,WT,H,D,RX1+WT/2,H/2,Z0+D/2),put(shell,gFlat,mCeil,RX1-RX0,1,D,(RX0+RX1)/2,H,Z0+D/2));
    mOnly[2].rotation.x=Math.PI;
    /* дверь в прихожую на ближней стене и картина на правой */
    const dx=Math.min(RX1-.7,.75);mOnly.push(putR(shell,mOakD,.98,2.14,.03,.006,dx,1.07,z1w-.015),putR(shell,mOak,.86,2.04,.035,.006,dx,1.02,z1w-.03),put(shell,gSph,mBrass,.022,.022,.022,dx-.34,1.0,z1w-.06));
    mOnly.push(putR(shell,mDark,.03,.62,.86,.006,RX1-.015,1.55,Z0+D*.55),put(shell,gPlane,mArt,.78,.54,1,RX1-.032,1.55,Z0+D*.55));mOnly[mOnly.length-1].rotation.y=-Math.PI/2;
    for(const o of mOnly){o.layers.set(3);o.userData.flat=1}
    shell.traverse(o=>{if(o.isMesh){o.receiveShadow=SH()&&!o.userData.flat&&!FLAT.has(o.material);o.castShadow=SH()&&(o.material===mCurt||o.material===mFrame||o.material===mRad)}})}

  /* ---------- мебель: кровать с мягкими краями, тумбы, лампы, стол, стулья, фикус ---------- */
  const furn=new T.Group();root.add(furn);const glows=[];
  function lampDrum(p,x,y,z,r,h){const g=lathe([[r*.92,-h/2],[r,h/2]],36);g.computeVertexNormals();const m=put(p,g,mShadeF,1,1,1,x,y,z);
    const sp=new T.Sprite(mSprite);sp.scale.set(r*6,r*6,1);sp.position.set(x,y,z);p.add(sp);glows.push(sp);return m}
  function buildFurniture(){
    /* кровать у зелёной стены: мягкое изголовье с вертикальными каналами, как на их фото, матрас, одеяло, плед, подушки */
    const bx0=-3.08,bx1=-1.48,bc=(bx0+bx1)/2,bw=bx1-bx0,bz=Z0+1.1;
    putR(furn,mFab,bw+.14,.12,.09,.04,bc,1.12,Z0+.045,3);
    for(let i=0;i<7;i++)putR(furn,mFab,(bw+.1)/7-.008,1.0,.085,.035,bx0-.05+(i+.5)*(bw+.1)/7,.62,Z0+.05,4);
    putR(furn,mFab,bw+.04,.3,2.06,.03,bc,.17,bz+.02,3);
    putR(furn,mLinen,bw-.04,.2,1.98,.07,bc,.41,bz,5);
    putR(furn,mDuvet,bw+.02,.08,1.42,.04,bc,.53,bz+.3,4);
    putR(furn,mDuvet,bw+.02,.32,.06,.03,bc,.4,bz+1.01,4);
    putR(furn,mDuvet,.06,.3,1.4,.03,bx0-.02,.4,bz+.3,4);putR(furn,mDuvet,.06,.3,1.4,.03,bx1+.02,.4,bz+.3,4);
    /* плед поперёк изножья, свисает с одного края */
    {const t=putR(furn,mThrow,bw+.1,.035,.52,.016,bc,.585,bz+.7,3);t.rotation.z=.015;const d=putR(furn,mThrow,.035,.36,.5,.015,bx1+.06,.43,bz+.7,3);d.rotation.z=.08}
    for(const s of[-.38,.38]){const p=putR(furn,mPillow,.6,.16,.38,.075,bc+s,.6,Z0+.36,6);p.rotation.x=-.32}
    {const p=putR(furn,mThrow,.42,.13,.3,.06,bc-.05,.6,Z0+.6,5);p.rotation.set(-.4,.15,0)}
    putR(furn,mRug,2.3,.012,1.5,.005,bc+.1,.006,Z0+2.2).userData.flat=1;
    /* тумбы с ящиком и латунной ручкой */
    for(const x of[bx0-.34,bx1+.32]){putR(furn,mOak,.44,.46,.4,.012,x,.25,Z0+.24);put(furn,gBox,mDark,.4,.004,.001,x,.33,Z0+.441);
      put(furn,gSph,mBrass,.014,.014,.014,x,.4,Z0+.45);for(const lx of[-.18,.18])put(furn,gTaper,mOakD,.014,.04,.014,x+lx,.01,Z0+.24)}
    /* ночник: керамическое основание и абажур */
    put(furn,lathe([[0,0],[.06,0],[.075,.06],[.06,.14],[.018,.17],[.012,.24],[0,.24]],32),mCer,1,1,1,NS.x,.48,NS.z);lampDrum(furn,NS.x,NS.y+.02,NS.z,.12,.16);
    /* торшер у перегородки: днём просто вещь, вечером его абажур светится сквозь матовое стекло */
    put(furn,lathe([[0,0],[.16,0],[.16,.012],[.12,.03],[.02,.035],[0,.035]],36),mDark,1,1,1,TOR.x,0,TOR.z);
    put(furn,gCyl,mBrass,.011,1.4,.011,TOR.x,.72,TOR.z);lampDrum(furn,TOR.x,TOR.y,TOR.z,.2,.3);
    /* круглый стол на ножке-тюльпане и два стула с гнутой спинкой */
    const tx=.78,tz=1.95;
    put(furn,lathe([[0,.725],[.44,.725],[.455,.73],[.46,.745],[.455,.758],[.44,.762],[0,.762]],56),mOak,1,1,1,tx,0,tz);
    put(furn,lathe([[0,0],[.24,0],[.24,.015],[.2,.03],[.05,.07],[.035,.2],[.03,.6],[.06,.7],[.12,.725],[0,.725]],40),mWhite,1,1,1,tx,0,tz);
    for(const[cx,cz,ry]of[[tx-.62,tz+.12,Math.PI/2+.25],[tx+.12,tz+.64,Math.PI+.1]]){const c=new T.Group();c.position.set(cx,0,cz);c.rotation.y=ry;furn.add(c);
      putR(c,mOak,.42,.035,.4,.012,0,.45,0,3);
      const bk=new T.CylinderGeometry(.34,.34,.11,24,1,true,Math.PI-.62,1.24);tmpG.push(bk);put(c,bk,mOak,1,1,1,0,.8,.16);
      for(const[lx,lz]of[[-.17,-.16],[.17,-.16],[-.17,.16],[.17,.16]]){const l=put(c,gTaper,mOakD,.016,.45,.016,lx,.225,lz);l.rotation.set(lz>0?-.05:.05,0,lx>0?-.05:.05)}
      for(const lx of[-.15,.15]){const l=put(c,gCyl,mOakD,.012,.36,.012,lx,.63,-.17);l.rotation.x=.12}}
    /* подвес над столом */
    put(furn,gCyl,mDark,.003,1.0,.003,tx,2.2,tz);
    const dome=lathe([[.02,0],[.03,-.01],[.1,-.05],[.16,-.12],[.175,-.16],[.17,-.165],[.155,-.125],[.09,-.06],[.02,-.02]],40);put(furn,dome,mShadeF,1,1,1,tx,1.7,tz);
    put(furn,gSph,mBulb,.035,.035,.035,tx,1.56,tz);
    {const sp=new T.Sprite(mSprite);sp.scale.set(.8,.8,1);sp.position.set(tx,1.54,tz);furn.add(sp);glows.push(sp)}
    {const p=put(furn,gFlat,mPool,1.6,1,1.6,tx,.766,tz);glows.push(p);p.userData.flat=1}
    /* фикус в кашпо у перегородки */
    const px=-.1,pz=.42;put(furn,lathe([[0,0],[.12,0],[.15,.04],[.16,.3],[.165,.32],[.15,.32],[0,.31]],36),mCer,1,1,1,px,0,pz);
    put(furn,gCyl,mSoil,.145,.01,.145,px,.3,pz);put(furn,gCyl,mTrunk,.018,.9,.018,px,.74,pz);
    const leafG=new T.SphereGeometry(1,10,6);leafG.scale(1,.12,1);tmpG.push(leafG);
    const NL=46,lm=new T.InstancedMesh(leafG,mLeaf,NL),lm2=new T.InstancedMesh(leafG,mLeaf2,NL),o=new T.Object3D();
    for(let i=0;i<NL*2;i++){const t=i/(NL*2),h=.55+t*.85,a=i*2.4,r=.06+Math.sin(t*Math.PI)*.17;
      o.position.set(px+Math.cos(a)*r,h,pz+Math.sin(a)*r);o.rotation.set(Math.sin(a)*.6+.3,a,-Math.cos(a)*.5);const s=.05+R()*.03;o.scale.set(s*.55,s,s*1.5);o.updateMatrix();
      (i%2?lm2:lm).setMatrixAt(i>>1,o.matrix)}
    furn.add(lm,lm2);
    furn.traverse(o=>{if(o.isMesh){const f=FLAT.has(o.material)||o.userData.flat;o.castShadow=SH()&&!f;o.receiveShadow=SH()&&!f}})}

  /* ---------- контактная тень под мебелью спальни и стола: один раз ---------- */
  let csPlane=null;
  function bakeContact(){const CS=LOW?256:512,rt={type:T.UnsignedByteType,depthBuffer:false},A=new T.WebGLRenderTarget(CS,CS,rt),B=A.clone(),Cc=A.clone(),O=A.clone();
    const x0=RX0,x1=RX1,z0=Z0,z1=Z0+ROOM_D+.3,sx=x1-x0,sz=z1-z0;
    const bS=new T.Scene(),bC=new T.OrthographicCamera(-sx/2,sx/2,sz/2,-sz/2,.1,20);bC.up.set(0,0,-1);bC.position.set((x0+x1)/2,10,(z0+z1)/2);bC.lookAt((x0+x1)/2,0,(z0+z1)/2);bC.updateProjectionMatrix();
    bS.overrideMaterial=new T.ShaderMaterial({uniforms:{H:{value:.55}},side:T.DoubleSide,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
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
    const hid=[];furn.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&(FLAT.has(o.material)||o.userData.flat)){o.visible=false;hid.push(o)}});
    const pc=renderer.getClearColor(new T.Color()),pa=renderer.getClearAlpha(),ptm=renderer.toneMapping,pse=renderer.shadowMap.enabled,prt=renderer.getRenderTarget();
    renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false;renderer.setClearColor(0,1);
    root.remove(furn);bS.add(furn);renderer.setRenderTarget(A);renderer.clear();renderer.render(bS,bC);bS.remove(furn);root.add(furn);
    blur(A,B,A,.01);blur(A,B,Cc,.045);blur(Cc,B,Cc,.1);mx.uniforms.a.value=A.texture;mx.uniforms.b.value=Cc.texture;ps(mx,O);
    renderer.setRenderTarget(prt);renderer.setClearColor(pc,pa);renderer.toneMapping=ptm;renderer.shadowMap.enabled=pse;for(const o of hid)o.visible=true;
    for(const o of[A,B,Cc,qG,bl,mx,bS.overrideMaterial])o.dispose();
    const m=new T.MeshBasicMaterial({color:0x2a2018,alphaMap:O.texture,transparent:true,opacity:.85,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    m.userData.rt=O;mats.push(m);csPlane=new T.Mesh(new T.PlaneGeometry(sx,sz),m);tmpG.push(csPlane.geometry);csPlane.rotation.x=-Math.PI/2;csPlane.position.set((x0+x1)/2,.003,(z0+z1)/2);csPlane.renderOrder=3;csPlane.layers.set(1);root.add(csPlane)}

  /* ---------- зеркальные створки: плоское отражение комнаты со стороны зрителя, только когда выбрано зеркало ---------- */
  const hf=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const mrRT=new T.WebGLRenderTarget(2,2,{type:hf?T.HalfFloatType:T.UnsignedByteType}),mrCam=new T.PerspectiveCamera(),mrTM=new T.Matrix4(),mrClip=[new T.Plane(new T.Vector3(1,0,0),-(PX+.05))];
  mrCam.layers.enable(1);mrCam.layers.enable(3);const mrBg=new T.Color(),mrBgD=new T.Color('#dcdcd5'),mrBgN=new T.Color('#1b1f1a');
  const mMir=new T.ShaderMaterial({uniforms:{t:{value:mrRT.texture},tm:{value:mrTM},uN:{value:0}},
    vertexShader:'uniform mat4 tm;varying vec4 vP;varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vP=tm*w;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D t;uniform float uN;varying vec4 vP;varying vec3 vW,vN;void main(){vec3 c=texture2D(t,vP.xy/vP.w).rgb;vec3 v=normalize(cameraPosition-vW);float f=pow(1.-max(dot(v,vN),0.),4.);'+
      'float q=vW.z*.62+vW.y*.38;float st=smoothstep(.14,0.,abs(fract(q*.55)-.5)-.16)*.28+smoothstep(.05,0.,abs(fract(q*.55+.31)-.5)-.035)*.18;'+
      'c=c*vec3(.74,.8,.81)*mix(.84,1.,smoothstep(0.,2.2,vW.y))+vec3(.012,.022,.026)+f*.14+st*(1.-uN*.7);if(vN.x<.5)c=vec3(.55,.58,.58);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  mats.push(mMir);
  function mirror(){if(!panels.length)return;const p=cam.position;cam.updateMatrixWorld();const e=cam.matrixWorld.elements;
    mrCam.position.set(2*PX-p.x,p.y,p.z);mrCam.up.set(-e[4],e[5],e[6]);mrCam.lookAt(2*PX-(p.x-e[8]),p.y-e[9],p.z-e[10]);
    mrCam.projectionMatrix.copy(cam.projectionMatrix);mrCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);mrCam.updateMatrixWorld();
    mrTM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mrCam.projectionMatrix).multiply(mrCam.matrixWorldInverse);
    const v=renderer.getDrawingBufferSize(new T.Vector2()),k=LOW?.5:.75,w=Math.max(2,v.x*k|0),h=Math.max(2,v.y*k|0);if(mrRT.width!==w||mrRT.height!==h)mrRT.setSize(w,h);
    const prt=renderer.getRenderTarget(),pc=renderer.getClearColor(new T.Color()),pa=renderer.getClearAlpha();part.visible=false;
    const hid=[];scene.traverse(o=>{if(o.isMesh&&o.layers.mask===2&&o.material&&o.material.isShaderMaterial&&o!==csPlane&&o.visible){o.visible=false;hid.push(o)}}); /* зеркальный пол kitchen3d */
    renderer.setClearColor(mrBg.copy(mrBgD).lerp(mrBgN,nCur),1);renderer.setRenderTarget(mrRT);renderer.clippingPlanes=mrClip;renderer.clear();renderer.render(scene,mrCam);renderer.clippingPlanes=[];
    renderer.setRenderTarget(prt);renderer.setClearColor(pc,pa);part.visible=true;for(const o of hid)o.visible=true}

  /* ---------- круги по полу, когда створка касается пола ---------- */
  const rings=[];for(let i=0;i<12;i++){const m=new T.Mesh(gRing,new T.MeshBasicMaterial({color:'#3a3126',transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    m.visible=false;m.renderOrder=5;m.layers.set(1);root.add(m);rings.push({m,dur:0,t:-1});mats.push(m.material)}
  function ripple(x,z,big){const n=big?3:2;for(let j=0;j<n;j++){const r=rings.find(o=>!o.dur)||rings[0];
    Object.assign(r,{t:-j*.14,x,z,dur:big?1.05:.85,r0:.12,r1:big?1.25:.8,op:(big?.42:.3)-.08*j});r.m.position.set(x,.005,z);r.m.material.color.set(nCur>.5?'#ffd7a0':'#3a3126')}kick()}

  /* ---------- перегородка: профиль со скруглённым ребром (блик по кромке), трек с декоративной планкой, порожек, ручка-профиль ---------- */
  let cfg={...DEF},part=new T.Group(),panels=[],rails={};root.add(part);
  function buildPartition(reland){
    root.remove(part);for(const p of panels){p.gm.map.dispose();p.gm.dispose()}
    panels=[];part=new T.Group();root.add(part);
    const{w,h,n,type}=cfg,pw=w/n,slide=type==='slide',y0=slide?.02:.014,ph=h-TRK-y0-.008;
    rails.top=new T.Group();rails.top.position.set(PX,h,Z0);part.add(rails.top);
    putR(rails.top,mTrack,TRW,TRK,1,.006,0,-TRK/2,.5);putR(rails.top,mProf,.012,TRK+.01,1,.004,TRW/2+.004,-TRK/2-.003,.5);putR(rails.top,mProf,.012,TRK+.01,1,.004,-TRW/2-.004,-TRK/2-.003,.5);
    rails.floor=null;if(slide){rails.floor=new T.Group();rails.floor.position.set(PX,0,Z0);part.add(rails.floor);putR(rails.floor,mProf,.07,.012,1,.004,0,.006,.5);putR(rails.floor,mTrack,.008,.016,1,.003,0,.014,.5)}
    rails.wall=new T.Group();rails.wall.position.set(PX,0,Z0+.016);part.add(rails.wall);putR(rails.wall,mProf,TRW*.7,1,.032,.005,0,.5,0);
    rails.end=new T.Group();rails.end.position.set(PX,0,Z0+w-.016);part.add(rails.end);putR(rails.end,mProf,TRW*.7,1,.032,.005,0,.5,0);
    const black=cfg.profile==='black',nb=Math.max(1,Math.round(ph/.64)-1),gw=pw-2*ST,gh=ph-2*RAIL,T2=n>2?2:1,hb=Math.ceil(n/2);
    for(let i=0;i<n;i++){const g=new T.Group();part.add(g);
      putR(g,mProf,SD,ph,ST,.0045,0,ph/2,-(pw/2-ST/2));putR(g,mProf,SD,ph,ST,.0045,0,ph/2,pw/2-ST/2);
      putR(g,mProf,SD,RAIL,pw-2*ST+.004,.0045,0,RAIL/2,0);putR(g,mProf,SD,RAIL,pw-2*ST+.004,.0045,0,ph-RAIL/2,0);
      for(let k=1;k<=nb;k++)putR(g,mProf,SD*.8,BAR,gw,.004,0,RAIL+gh*k/(nb+1),0);
      if(black&&pw>.55)putR(g,mProf,SD*.8,gh,BAR,.004,0,ph/2,0);
      /* ручка-профиль по кромке, которая уходит в проём */
      const ez=(i<hb?1:-1)*(pw/2-ST/2);for(const s of[1,-1])putR(g,mProf,.016,ph*.72,.02,.005,s*(SD/2+.008),ph*.5,ez);
      const glass=put(g,gBox,glassOf(cfg.glass),.006,gh+.008,gw+.008,0,ph/2,0);glass.userData.glass=1;
      const tg=tGlint.clone();tg.needsUpdate=true;tg.repeat.set(.6,1);const gm=mGlintB.clone();gm.map=tg;
      const gl=put(g,gPlane,gm,gw,gh,1,SD/2+.003,ph/2,0);gl.rotation.y=Math.PI/2;
      const gw2=put(g,gPlane,mGlow,gw,gh,1,SD/2+.004,ph/2,0);gw2.rotation.y=Math.PI/2;gw2.renderOrder=4;
      const blob=put(part,gFlat,mBlobP,.34,1,pw+.18,PX,.004,0);blob.renderOrder=2;blob.layers.set(1);
      const t=Math.min(i,n-1-i),zc=Z0+(i+.5)*pw,zo=i<hb?Z0+pw/2+.02+i*.035:Z0+w-pw/2-.02-(n-1-i)*.035;
      panels.push({g,glass,gl,gm,blob,x:PX+(t-(T2-1)/2)*.044,zc,zo,y0,e:reland?-i*.22:1,pz:zc,py:y0,gv:0,landed:!reland})}
    part.traverse(o=>{if(o.isMesh){const f=FLAT.has(o.material)||o.material===mGlow||o.userData.glass||o.material.blending===T.AdditiveBlending;o.castShadow=SH()&&!f;o.receiveShadow=SH()&&!f&&!o.userData.glass}});
    applyProfile();applyPart(0)}
  function applyProfile(){const P=PROF[cfg.profile];mProf.color.set(P.c);mProf.metalness=P.m;mProf.roughness=P.r;
    const pw=cfg.w/cfg.n;for(const m of[GL.flute,G.flute])if(m&&m.normalMap){m.normalMap.repeat.set(pw/.022,1);if(m.map)m.map.repeat.set(pw/.022,1)}
    for(const p of panels)p.glass.material=glassOf(cfg.glass);kick()}

  /* состояние: цель задаёт страница, текущее догоняет */
  const tg={frame:1,slide:0,night:0,cam:0},cu={frame:1,slide:0,night:0,cam:0};let tgPan=[],tapFlip=false,nCur=0;
  const shDirty=()=>{if(SH())renderer.shadowMap.needsUpdate=true};
  function applyPart(dt){const f=cu.frame,w=cfg.w,hh=cfg.h-TRK;let sig=0;
    rails.top.scale.z=Math.max(.001,eo(cl(f*1.15)))*w;rails.top.visible=f>.002;
    if(rails.floor){rails.floor.scale.z=Math.max(.001,eo(cl(f*1.3-.3)))*w;rails.floor.visible=f>.25}
    rails.wall.scale.y=Math.max(.001,eo(cl(f*2.2)))*hh;rails.wall.visible=f>.002;
    {const s=sm(cl((f-.78)/.22));rails.end.visible=s>.002;rails.end.scale.y=Math.max(.001,s)*hh;rails.end.position.y=(1-s)*hh}
    const sl=sm(cl(tapFlip?1-cu.slide:cu.slide));
    panels.forEach((p,i)=>{const e=CFG?eo(cl(p.e)):cl(p.e),vis=e>.003,lift=.85;p.g.visible=vis;p.blob.visible=vis;
      const z=mix(p.zc,p.zo,sl),y=p.y0+lift*(1-e)*(1-e*.35);p.g.position.set(p.x,y,z);p.g.rotation.x=(1-e)*.05;p.blob.position.set(p.x,.004,z);
      if(!p.landed&&e>.985){p.landed=true;ripple(p.x+.2,z,i===panels.length-1);p.gv=Math.max(p.gv,.9)}
      if(e<.9)p.landed=false;
      if(dt>0){const v=(Math.abs(z-p.pz)+Math.abs(y-p.py)*.6)/dt;p.gv=mix(p.gv,cl(v*.7),1-Math.exp(-dt*12));p.pz=z;p.py=y}
      p.gm.opacity=cl(p.gv)*(1-nCur*.6)*.85;p.gl.visible=p.gm.opacity>.01;p.gm.map.offset.x=(z*.55+y*.25)%1;sig+=z*7+y*13+(vis?1:0)});
    sig+=f*3;if(Math.abs(sig-lastSig)>1e-5){lastSig=sig;shDirty()}}
  let lastSig=-1;

  /* ---------- вечер: свет kitchen3d гаснет сам (W.K.night), здесь лампы спальни, стекло, окно ---------- */
  const pTor=new T.PointLight(0xffbf7a,0,6,2),pPend=new T.PointLight(0xffbf7a,0,5,2);pTor.position.set(TOR.x,TOR.y,TOR.z);pPend.position.set(.78,1.45,1.95);
  if(!LOW){scene.add(pTor);scene.add(pPend)}
  const cSkyD=new T.Color('#ffffff'),cSkyN=new T.Color('#2c3852'),cBulb=[new T.Color('#e9e1d2'),new T.Color('#fff2d6')];
  function applyNight(){const e=sm(cu.night);nCur=e;pTor.intensity=4*e;pPend.intensity=3*e;
    mSky.color.copy(cSkyD).lerp(cSkyN,e);mShadeF.emissiveIntensity=e*(LOW?1.6:1.1);mBulb.color.copy(cBulb[0]).lerp(cBulb[1],e);
    mSprite.opacity=e*.95;mPool.opacity=e*.5;for(const g of glows)g.visible=e>.003;
    mGlow.uniforms.uN.value=e;mGlow.uniforms.uK.value=TRANS?.7:1;GL.matte.emissiveIntensity=.6*(1-e)+.08;mPane.opacity=mix(.18,.32,e);mCeil.emissiveIntensity=mix(.55,.05,e);mMir.uniforms.uN.value=e}

  /* ---------- кадр: рамка сцены для kitchen3d и добавка к ракурсу ---------- */
  const lbox=[RX0,0,Z0,RX1,2.7,Z0+ROOM_D];let lastBox='',rigX={sx:0,sy:0,zm:1};
  function fbox(){const port=cam.aspect<.85;
    if(CFG){const{w,h}=cfg;return port?[PX-.6,0,Z0,PX+.25,h,Z0+w]:[PX-1.5,0,Z0-.05,PX+.5,h,Z0+w+.05]}
    const k=cu.cam;return port?[mix(-2.5,-2.2,k),0,Z0,mix(1.4,.9,k),2.7,Z0+ROOM_D]:[mix(RX0,-3.2,k),0,Z0,mix(RX1,1.4,k),2.7,Z0+ROOM_D]}
  function frameNow(){const b=fbox(),key=b.map(v=>v.toFixed(3)).join();if(key!==lastBox&&W.K){lastBox=key;W.K.frame(b)}
    const port=cam.aspect<.85,v=VIEW[(CFG?'config':'room')+(port?'P':'')];rig.az=v.az+(CFG?0:mix(0,.08,cu.cam));rig.el=v.el+(CFG?0:mix(.04,-.04,cu.cam));rig.zm=CFG?1.1:rigX.zm;if(!CFG){rig.sx=rigX.sx;rig.sy=rigX.sy}}

  const v3=new T.Vector3();
  function dims(){if(!onFrame)return;const{w,h}=cfg,Wd=canvas.clientWidth,Hd=canvas.clientHeight;cam.updateMatrixWorld();
    const pr=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*Wd,(-v3.y*.5+.5)*Hd]};
    onFrame({a:pr(PX+.12,0,Z0),b:pr(PX+.12,0,Z0+w),c:pr(PX+.12,h,Z0+w),d:pr(PX+.12,0,Z0+w),W:Wd,H:Hd})}

  /* тап по стеклу двигает створки */
  const ray=new T.Raycaster(),ndc=new T.Vector2();let dn=null;
  canvas.addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:e.timeStamp}});
  canvas.addEventListener('pointerup',e=>{if(!dn||Math.hypot(e.clientX-dn.x,e.clientY-dn.y)>7||e.timeStamp-dn.t>400){dn=null;return}dn=null;
    const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(ndc,cam);
    const hit=ray.intersectObjects(panels.map(p=>p.g),true).find(h=>h.object.visible);if(hit){tapFlip=!tapFlip;kick();onTap&&onTap({open:tapFlip})}});

  buildShell(ROOM_D,2.7);buildFurniture();buildPartition(false);bakeContact();applyNight();
  return{K:null,lbox,fbox,
    tick(dt){let busy=false;const k=1-Math.exp(-dt*(CFG?7:6));
      for(const p of['frame','slide','cam']){const d=tg[p]-cu[p];if(Math.abs(d)>.0008){cu[p]+=d*k;busy=true}else cu[p]=tg[p]}
      {const d=tg.night-cu.night;if(Math.abs(d)>.001){cu.night=cl(cu.night+Math.sign(d)*Math.min(Math.abs(d),dt/1.1));busy=true}else cu.night=tg.night;applyNight()}
      panels.forEach((p,i)=>{const t=tgPan[i]===undefined?1:tgPan[i];
        if(CFG){if(p.e<t){p.e=Math.min(t,p.e+dt*1.5);busy=true}else if(p.e>t)p.e=t}
        else{const d=t-p.e;if(Math.abs(d)>.0008){p.e+=d*(1-Math.exp(-dt*5.5));busy=true}else p.e=t}
        if(p.gv>.01)busy=true});
      for(const r of rings){if(!r.dur)continue;r.t+=dt;busy=true;if(r.t<0){r.m.visible=false;continue}const e=r.t/r.dur;
        if(e>=1){r.m.visible=false;r.dur=0;continue}const q=1-Math.pow(1-e,3),rad=mix(r.r0,r.r1,q);r.m.visible=true;r.m.scale.set(rad,1,rad);r.m.material.opacity=r.op*(1-e)*(1-e)}
      applyPart(dt);frameNow();return busy},
    late(){frameNow();if(cfg.glass==='mirror')mirror();dims()},
    /* зеркальный пол kitchen3d: стекло в отражении дешёвое, без второго прохода пропускания */
    refl(on){for(const p of panels)p.glass.material=on?GL[cfg.glass]:glassOf(cfg.glass)},
    degrade(){if(TRANS){TRANS=false;applyProfile();canvas.dataset.glass='low'}},
    warm(){const keep=cfg.glass;cu.night=1;applyNight();const hid=[];root.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}});try{renderer.compile(scene,cam)}catch(e){}
      for(const g of Object.keys(GL)){cfg.glass=g;applyProfile();try{renderer.compile(scene,cam)}catch(e){}}cfg.glass=keep;applyProfile();for(const o of hid)o.visible=false;cu.night=tg.night;applyNight();kick()},
    set(c,{reland=false}={}){const o=norm(c),geo=o.w!==cfg.w||o.h!==cfg.h||o.n!==cfg.n||o.type!==cfg.type;cfg=o;
      if(geo){if(CFG&&(o.h!==roomH||Math.max(ROOM_D,o.w+.3)!==roomD))buildShell(Math.max(ROOM_D,o.w+.3),o.h);buildPartition(reland);if(reland)tgPan=panels.map(()=>1)}
      else applyProfile();kick()},
    scene(s){if(s.frame!==undefined)tg.frame=s.frame;if(s.slide!==undefined)tg.slide=s.slide;if(s.cam!==undefined)tg.cam=s.cam;if(s.pan)tgPan=s.pan.slice();kick()},
    night(v){tg.night=v;kick()},
    eye(k){const on=k>0;if(on!==eyeOn){eyeOn=on;if(ceil)ceil.visible=on;kick()}},
    look(o){Object.assign(rigX,o);kick()},
    snap(){cu.frame=tg.frame;cu.slide=tg.slide;cu.cam=tg.cam;cu.night=tg.night;panels.forEach((p,i)=>{p.e=tgPan[i]===undefined?1:tgPan[i];p.landed=p.e>.985});applyNight();applyPart(0);frameNow();kick()},
    flip(v){tapFlip=v===undefined?!tapFlip:!!v;kick()},
    reland(){panels.forEach((p,i)=>{p.e=-i*.22;p.landed=false});tgPan=panels.map(()=>1);kick()},
    trans:()=>TRANS,
    dispose(){for(const g of tmpG)g.dispose();for(const g of rbs.values())g.dispose();for(const g of shellG)g.dispose();for(const m of mats){if(m.userData&&m.userData.rt)m.userData.rt.dispose();m.dispose()}for(const t of texs)t.dispose();mrRT.dispose()}}
  }
  function norm(c){const o={...DEF,...c};o.w=cl(Math.round((+o.w||3.4)*10)/10,1.2,5);o.h=cl(Math.round((+o.h||2.7)*20)/20,2.2,3);o.n=Math.round(cl(+o.n||4,2,4));
    if(!PROF[o.profile])o.profile='gold';if(!['matte','clear','tint','flute','mirror'].includes(o.glass))o.glass='matte';if(o.type!=='hang')o.type='slide';return o}
  /* ---------- API для страницы (как раньше) ---------- */
  return{
    set:(c,o)=>W.set(c,o),
    scene:s=>W.scene(s),
    night(v){const n=typeof v==='number'?cl(v):(v?1:0);W.night(n);K.night(n)},
    snap:()=>W.snap(),flip:v=>W.flip(v),reland:()=>W.reland(),
    /* камера движка: пролёт по кадрам, кадр между двумя по прокрутке, яркость пятна окна; eye(k) включает потолок на проходе */
    shot:(a,t)=>K.shot(a,t),blend:(a,b,p,e)=>K.blend(a,b,p,e),win:k=>K.win(k),eye:k=>W.eye(k),look:o=>W.look(o),
    resize:()=>K.resize(),kick:()=>K.kick(),
    quality:()=>({...K.quality(),q:canvas.dataset.q,trans:W.trans()}),
    dispose(){W.dispose();K.dispose()}}
}
