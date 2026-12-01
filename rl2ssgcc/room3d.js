/* Арко: живая 3D-комната с перегородкой. three r169, без сборки.
   Комната-макет (срез квартиры): слева спальня у окна, справа кухня со столом. Перегородка идёт от задней стены к зрителю по x=PX.
   Режимы: room (сцена по прокрутке: рама выходит из стены, створки встают по одной, день и вечер) и config (конструктор). */
const THREE_URL='./three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const eo=x=>1-Math.pow(1-x,3);
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};

/* комната, метры */
const RX0=-2.8,RX1=2.8,Z0=-1.7,PX=.55,WT=.12,ROOM_D=3.4;
const DEF={w:3.4,h:2.7,n:4,profile:'gold',glass:'matte',type:'slide'};
/* профиль: стойка, глубина, нижняя и верхняя обвязка, импост, верхний трек */
const ST=.03,SD=.034,RAIL=.044,BAR=.018,TRK=.064,TRW=.1;
const PROF={black:{c:'#1f1f21',m:.55,r:.42},white:{c:'#e9e8e3',m:.04,r:.36},gold:{c:'#ecc77f',m:.85,r:.3}};
/* лампы спальни: торшер у перегородки и ночник (вечером светятся за матовым стеклом) */
const TOR={x:.02,z:.78,y:1.5},NS={x:-.22,z:-1.42,y:.72};
const EXPOSURE=.92,ENV=.78,KEY=2.6,FILL=.32,FOV=30,FIT=1.04,SHADE_OP=.85,REFL_K=.2;
const NIGHT={env:.14,key:0,fill:.2,lamp:4,pend:3};
const VIEWS={room:{az:.72,el:.36},roomP:{az:.86,el:.3},config:{az:1.02,el:.2},configP:{az:1.08,el:.17}};

export async function mount(canvas,{onFail,mode='room',maxDpr=1.75,quality='auto',onTap=null,onFrame=null}={}){
  let T,renderer;
  const nav=navigator,CFG=mode==='config';
  const LOW=quality==='low'||(quality!=='high'&&((nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4)));
  try{T=await import(THREE_URL);renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  const R=rng(7),phone=Math.min(innerWidth,innerHeight)<700;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,LOW?Math.min(maxDpr,1.3):maxDpr));renderer.setClearColor(0,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=EXPOSURE;renderer.outputColorSpace=T.SRGBColorSpace;
  let SHADOWS=!LOW,REFL=!LOW,TRANS=!LOW;
  if(SHADOWS){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false}
  canvas.dataset.q=LOW?'low':'high';
  const shDirty=()=>{if(SHADOWS)renderer.shadowMap.needsUpdate=true};
  canvas.style.touchAction='pan-y';canvas.style.userSelect='none';canvas.style.webkitUserSelect='none';canvas.style.cursor='grab';
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,.2,80),tanH=Math.tan(FOV*Math.PI/360);

  /* окружение: светлая студия с окнами-софтбоксами. На золоте и стекле дают длинные мягкие блики */
  const envS=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
  const panel=(hex,k,sx,sy,sz,x,y,z,ry=0)=>{const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(k),side:T.DoubleSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.y=ry;envS.add(m)};
  panel('#8d857b',.55,40,40,40,0,0,0);
  panel('#b3a896',.7,40,.1,40,0,-4,0);
  panel('#fff6ea',3.2,12,.1,7,0,12,0);
  panel('#eef4ff',10,.1,7,5,-14,5,2,.2);     /* окно слева: холодный дневной свет */
  panel('#fff0dc',7,.1,8,3,14,6,10,-.6);
  panel('#f2f4f8',12,.1,16,1.2,6,1,14,1.1);  /* полоса спереди справа: блик на стекле со стороны зрителя */
  panel('#ffe6c8',1.5,16,6,.1,0,3,19);
  const pm=new T.PMREMGenerator(renderer),env=pm.fromScene(envS,.02).texture;pm.dispose();
  envS.traverse(o=>o.material&&o.material.dispose());bx.dispose();
  scene.environment=env;scene.environmentIntensity=ENV;
  /* ключевой свет из окна спальни: тени от кровати и тонкие тени профиля на полу кухни */
  const key=new T.DirectionalLight(0xfff2e0,KEY),KD=new T.Vector3(-.78,.6,.3).normalize();
  key.position.copy(KD).multiplyScalar(9).add(new T.Vector3(0,1,0));key.target.position.set(0,1,0);scene.add(key);scene.add(key.target);
  if(SHADOWS){key.castShadow=true;const s=key.shadow;s.mapSize.set(phone?1024:2048,phone?1024:2048);s.radius=3;s.bias=-.0005;s.normalBias=.008;
    const c=s.camera;c.left=c.bottom=-4.4;c.right=c.top=4.4;c.near=3;c.far=16;c.updateProjectionMatrix()}
  const fill=new T.DirectionalLight(0xdfe6f2,FILL);fill.position.set(4,3,6);scene.add(fill);
  /* вечер: торшер в спальне и подвес над столом. Днём выключены, число источников не меняется */
  const pTor=new T.PointLight(0xffbf7a,0,6,2),pPend=new T.PointLight(0xffbf7a,0,5,2);
  pTor.position.set(TOR.x,TOR.y,TOR.z);pPend.position.set(1.75,1.45,.25);
  if(!LOW){scene.add(pTor);scene.add(pPend)}

  /* текстуры */
  const tex=(c,srgb=true)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  /* пол: светлый ламинат под дуб, доски 1,2 × 0,2 м вдоль x. Текстура 2,4 × 2,4 м */
  const tPlank=tex(cv(1024,1024,(g,w,h)=>{const pw=w/2,ph=h/12;
    for(let r=0;r<12;r++){const off=(r*.37%1)*pw;for(let k=-1;k<3;k++){const x=k*pw+off,v=R();
      g.fillStyle=`hsl(${33+v*5},${30+v*10}%,${72+v*7}%)`;g.fillRect(x,r*ph,pw,ph);
      for(let i=0;i<22;i++){g.strokeStyle=`rgba(120,88,52,${.04+R()*.08})`;g.lineWidth=.6+R()*1.4;g.beginPath();const y=r*ph+R()*ph,a=R()*3;
        g.moveTo(x,y);for(let xx=0;xx<=pw;xx+=32)g.lineTo(x+xx,y+Math.sin(xx*.012+a)*2.2);g.stroke()}
      g.fillStyle='rgba(90,64,38,.35)';g.fillRect(x,r*ph,1.5,ph)}
      g.fillStyle='rgba(90,64,38,.3)';g.fillRect(0,r*ph,w,1.5)}}));
  const tRug=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#e9e2d4';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){g.fillStyle=R()<.5?'rgba(120,105,85,.08)':'rgba(255,255,255,.15)';g.fillRect(R()*w,R()*h,1.5,1.5)}
    g.strokeStyle='#b7a98f';g.lineWidth=6;g.strokeRect(14,14,w-28,h-28)}));
  /* окно: небо днём; вечером цвет умножается в синий и видны огни */
  const tWin=tex(cv(128,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#dbe8f3');gr.addColorStop(.7,'#f3f6f6');gr.addColorStop(1,'#d9dcd2');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(160,170,170,.35)';for(let i=0;i<6;i++)g.fillRect(i*22,h*.78-R()*40,18,h);g.fillStyle='rgba(255,214,150,.9)';for(let i=0;i<14;i++)g.fillRect(4+R()*(w-8),h*.72+R()*h*.25,2,3)}));
  /* стекло: мелкая фактура для матового и рифление (карта нормалей вертикальными линзами) */
  const tGrain=tex(cv(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${R()<.5?'200,205,205':'255,255,255'},${.25+R()*.4})`;g.fillRect(R()*w,R()*h,1,1)}}));
  const tFluteN=tex(cv(64,4,(g,w,h)=>{for(let x=0;x<w;x++){const a=Math.sin(x/w*TAU),nx=a*.85;g.fillStyle=`rgb(${Math.round((nx*.5+.5)*255)},128,${Math.round((Math.sqrt(1-nx*nx)*.5+.5)*255)})`;g.fillRect(x,0,1,h)}}),false);
  tFluteN.colorSpace=T.NoColorSpace;
  const tFluteC=tex(cv(64,4,(g,w,h)=>{for(let x=0;x<w;x++){const a=Math.cos(x/w*TAU);g.fillStyle=`rgb(${200+a*40|0},${204+a*40|0},${204+a*40|0})`;g.fillRect(x,0,1,h)}}));
  /* блик, пробегающий по стеклу: диагональная полоса, бесшовная по горизонтали */
  const tGlint=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
    for(const ox of[-w,0,w]){const gr=g.createLinearGradient(ox+60,0,ox+130,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');
      g.save();g.transform(1,0,-.45,1,0,0);g.fillStyle=gr;g.fillRect(ox,0,w*1.6,h);g.restore();
      const g2=g.createLinearGradient(ox+150,0,ox+162,0);g2.addColorStop(0,'rgba(255,255,255,0)');g2.addColorStop(.5,'rgba(255,255,255,.55)');g2.addColorStop(1,'rgba(255,255,255,0)');
      g.save();g.transform(1,0,-.45,1,0,0);g.fillStyle=g2;g.fillRect(ox,0,w*1.6,h);g.restore()}}));
  const tRad=new T.CanvasTexture(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const tBlob=new T.CanvasTexture(cv(128,128,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#555');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const tStrip=new T.CanvasTexture(cv(128,8,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#000');gr.addColorStop(.3,'#fff');gr.addColorStop(.7,'#fff');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h)}));

  /* геометрия */
  const gBox=new T.BoxGeometry(1,1,1),gCyl=new T.CylinderGeometry(1,1,1,28),gSph=new T.SphereGeometry(1,20,14),gPlane=new T.PlaneGeometry(1,1);
  const gCone=new T.CylinderGeometry(.42,1,1,28,1,true),gTube=new T.CylinderGeometry(1,1,1,28,1,true);
  const gFlat=new T.PlaneGeometry(1,1);gFlat.rotateX(-Math.PI/2);
  const gRing=new T.RingGeometry(.93,1,72);gRing.rotateX(-Math.PI/2);
  /* единичный брусок, растущий от z=0 к z=1 (трек выезжает из стены) */
  const gRun=new T.BoxGeometry(1,1,1);gRun.translate(0,0,.5);
  const gUp=new T.BoxGeometry(1,1,1);gUp.translate(0,.5,0);
  const shared=[gBox,gCyl,gSph,gPlane,gCone,gTube,gFlat,gRing,gRun,gUp];

  /* материалы */
  const S=(c,r,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o});
  const mWall=S('#ded6cb',.95),mSage=S('#6f7d65',.92),mCut=S('#c9c0b3',.9),mSlab=S('#cfc6b8',.9);
  const mFloor=S('#ffffff',.48,{map:tPlank,roughnessMap:null,envMapIntensity:.85});
  const mWhite=S('#f1efea',.42),mOak=S('#c49a66',.6),mFab=S('#cbc2b4',.95),mLinen=S('#f3f0ea',.9),mDuvet=S('#a9b49d',.95),mPillow=S('#ece6db',.95);
  const mDark=S('#2a2827',.45,{metalness:.4}),mBrass=S('#c9a15c',.3,{metalness:1}),mPot=S('#e8e3da',.6),mLeaf=S('#4f6b3b',.75),mCurt=S('#e6dac4',.95);
  const mRug=S('#ffffff',.98,{map:tRug});
  const mShadeF=new T.MeshStandardMaterial({color:'#f1e6d2',roughness:.9,side:T.DoubleSide,emissive:'#ffb15e',emissiveIntensity:0});
  const mBulb=new T.MeshBasicMaterial({color:'#e9e1d2',toneMapped:false});
  const mWin=new T.MeshBasicMaterial({map:tWin,toneMapped:false});
  const mProf=new T.MeshStandardMaterial({color:PROF.gold.c,metalness:PROF.gold.m,roughness:PROF.gold.r});
  const mTrack=new T.MeshStandardMaterial({color:'#c9c6bf',metalness:.8,roughness:.35});
  const add={transparent:true,depthWrite:false,toneMapped:false};
  const mSprite=new T.SpriteMaterial({color:'#ffc27a',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mPool=new T.MeshBasicMaterial({color:'#ffae5c',map:tRad,blending:T.AdditiveBlending,opacity:0,...add});
  const mShade=new T.MeshBasicMaterial({color:0x2a2018,alphaMap:tBlob,opacity:.22,...add,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mGlintB=new T.MeshBasicMaterial({map:tGlint,blending:T.AdditiveBlending,opacity:0,...add,side:T.DoubleSide});
  /* стекло: на сильном уровне настоящее пропускание (матовое размывает то, что за ним), на слабом полупрозрачное с фактурой */
  const G={},GL={};
  const fl=(m)=>{m.userData.flute=1;return m};
  GL.matte=new T.MeshStandardMaterial({color:'#f3f5f2',map:tGrain,roughness:.55,transparent:true,opacity:.93,depthWrite:false,emissive:'#8e918c',emissiveIntensity:.35});
  GL.clear=new T.MeshStandardMaterial({color:'#dfe9e7',roughness:.04,metalness:0,transparent:true,opacity:.13,depthWrite:false,envMapIntensity:1.4});
  GL.tint=new T.MeshStandardMaterial({color:'#4a453e',roughness:.08,transparent:true,opacity:.6,depthWrite:false,envMapIntensity:1.2});
  GL.flute=fl(new T.MeshStandardMaterial({color:'#e6ebea',map:tFluteC.clone(),normalMap:tFluteN.clone(),roughness:.2,transparent:true,opacity:.62,depthWrite:false}));
  GL.mirror=new T.MeshStandardMaterial({color:'#eef2f2',metalness:1,roughness:.03,envMapIntensity:1.1});
  if(!LOW){
    const P=o=>new T.MeshPhysicalMaterial({transmission:1,thickness:.008,ior:1.5,specularIntensity:.8,...o});
    G.matte=P({color:'#ffffff',roughness:.55,transmission:.72});
    G.clear=P({color:'#f4fbf9',roughness:.02});
    G.tint=P({color:'#82786b',roughness:.05});
    G.flute=fl(P({color:'#eef2f1',roughness:.2,thickness:.03,normalMap:tFluteN.clone(),normalScale:new T.Vector2(1.6,1.6)}));
    G.mirror=new T.MeshPhysicalMaterial({color:'#eef2f2',metalness:1,roughness:.03,envMapIntensity:1.1});
  }
  for(const m of[GL.flute,G.flute])if(m){if(m.normalMap)m.normalMap.needsUpdate=true;if(m.map)m.map.needsUpdate=true}
  const glassOf=t=>t==='mirror'?mMir:(TRANS&&G[t])||GL[t];

  /* свет из спальни на матовом стекле вечером: считается по мировым координатам, поэтому двигается вместе со створками правильно.
     Яркое пятно абажура торшера, ореол, ночник у кровати и тёплая заливка всей перегородки */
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
        vec3 c=mix(vec3(1.,.66,.36),vec3(1.,.9,.75),shade);
        float a=clamp(g,0.,.92);
        a=mix(a,max(a,.5*uN*uK),pole*(1.-shade));c=mix(c,vec3(.28,.2,.14),pole*(1.-shade)*uN);
        gl_FragColor=vec4(c,a);}`});
  const mBlobP=new T.MeshBasicMaterial({color:0x2a2018,alphaMap:tBlob,opacity:0,...add,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});

  /* затенение в стыках стен и пола (запечено формулой, без второго прохода): пол у стен, стены у пола и в углу */
  const AOJ=`float aoJ(float d){float x=1.-clamp(d/.5,0.,1.);return 1.-.42*x*x;}`;
  const aoMat=(m,kind)=>{m.onBeforeCompile=s=>{s.uniforms.uKind={value:kind};
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uKind;\n'+AOJ)
        .replace('#include <aomap_fragment>',`{vec3 aw=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float ao=1.;
          if(uKind<.5)ao=aoJ(aw.z-(${Z0.toFixed(3)}))*aoJ(aw.x-(${RX0.toFixed(3)}));
          else if(uKind<1.5)ao=aoJ(aw.y)*aoJ(aw.x-(${RX0.toFixed(3)}));
          else ao=aoJ(aw.y)*aoJ(aw.z-(${Z0.toFixed(3)}));
          reflectedLight.indirectDiffuse*=ao;reflectedLight.directDiffuse*=mix(1.,ao,.55);reflectedLight.indirectSpecular*=ao;}`)};
    m.customProgramCacheKey=()=>'arkoao'+kind};
  aoMat(mFloor,0);
  const mWallB=mWall.clone(),mSageB=mSage.clone(),mWallL=mWall.clone();
  aoMat(mWallB,1);aoMat(mSageB,1);aoMat(mWallL,2);
  const mats=[mWall,mSage,mCut,mSlab,mFloor,mWhite,mOak,mFab,mLinen,mDuvet,mPillow,mDark,mBrass,mPot,mLeaf,mCurt,mRug,mShadeF,mBulb,mWin,mProf,mTrack,mSprite,mPool,mShade,mGlintB,mGlow,mBlobP,mWallB,mSageB,mWallL,...Object.values(G),...Object.values(GL)];
  const FLAT=new Set([mShade,mSprite,mPool,mGlintB,mGlow,mBlobP,mWin,mBulb,mFloor,mRug]);

  const put=(p,g,m,sx,sy,sz,x,y,z)=>{const o=new T.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};

  /* ---------- комната: стены и пол-срез ---------- */
  let shell=null,shellTmp=[],roomD=ROOM_D,roomH=2.7;
  function buildShell(D,H){if(shell){scene.remove(shell);for(const g of shellTmp)g.dispose()}shellTmp=[];
    shell=new T.Group();scene.add(shell);roomD=D;roomH=H;
    const z1=Z0+D;
    /* плита пола со срезом по краю, как у архитектурного макета */
    put(shell,gBox,mSlab,RX1-RX0+WT,.14,D+WT,(RX0+RX1-WT)/2,-.07,Z0+D/2-WT/2).userData.flat=1;
    const fg=new T.PlaneGeometry(RX1-RX0,D);fg.rotateX(-Math.PI/2);shellTmp.push(fg);
    const uv=fg.attributes.uv,pp=fg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pp.getX(i))/2.4,(pp.getZ(i))/2.4);
    const fl=new T.Mesh(fg,mFloor);fl.position.set((RX0+RX1)/2,0,Z0+D/2);fl.layers.set(1);fl.receiveShadow=SHADOWS;shell.add(fl);
    /* задняя стена: спальня зелёная, как на их фото, кухня светлая. Левая стена с окном */
    const sp=PX-RX0;
    const bw1=put(shell,gBox,mSageB,sp,H,WT,RX0+sp/2,H/2,Z0-WT/2),bw2=put(shell,gBox,mWallB,RX1-PX,H,WT,PX+(RX1-PX)/2,H/2,Z0-WT/2);
    const wz0=-.15,wz1=1.15,wy0=.82,wy1=2.3;
    const lw=[[Z0,wz0,0,H],[wz1,z1,0,H],[wz0,wz1,0,wy0],[wz0,wz1,wy1,H]];
    for(const[a,b,c,d]of lw)if(b-a>.01&&d-c>.01)put(shell,gBox,mWallL,WT,d-c,b-a,RX0-WT/2,(c+d)/2,(a+b)/2);
    put(shell,gPlane,mWin,wz1-wz0,wy1-wy0,1,RX0-WT+.01,(wy0+wy1)/2,(wz0+wz1)/2).rotation.y=Math.PI/2;
    put(shell,gBox,mWhite,.06,.04,wz1-wz0,RX0-WT/2,(wy0+wy1)/2,(wz0+wz1)/2);  /* импост окна */
    put(shell,gBox,mWhite,.06,wy1-wy0,.04,RX0-WT/2,(wy0+wy1)/2,(wz0+wz1)/2);
    put(shell,gBox,mWhite,.2,.035,wz1-wz0+.12,RX0+.04,wy0-.02,(wz0+wz1)/2);      /* подоконник */
    for(let i=0;i<5;i++)put(shell,gCyl,mCurt,.045,H-.18,.05,RX0+.09+(i%2)*.025,(H-.18)/2+.02,wz1+.1+i*.075);  /* штора складками */
    /* срезы стен сверху чуть темнее: видно толщину */
    put(shell,gBox,mCut,RX1-RX0+WT,.004,WT,(RX0+RX1-WT)/2,H+.002,Z0-WT/2);
    put(shell,gBox,mCut,WT,.004,D,RX0-WT/2,H+.002,Z0+D/2);
    shell.traverse(o=>{if(o.isMesh){const f=FLAT.has(o.material);o.receiveShadow=SHADOWS&&!o.userData.flat;o.castShadow=false}})}

  /* ---------- мебель (статична, по ней запекается контактная тень) ---------- */
  const furn=new T.Group();scene.add(furn);const glows=[];
  function buildFurniture(){
    /* кровать у зелёной стены, изголовье мягкое */
    const bx0=-2.08,bx1=-.48,bz0=Z0+.02,bz1=Z0+2.08,bc=(bx0+bx1)/2,bw=bx1-bx0;
    put(furn,gBox,mFab,bw+.1,1.05,.08,bc,.6,bz0+.04);
    put(furn,gBox,mFab,bw,.3,2.0,bc,.17,Z0+1.1);
    put(furn,gBox,mLinen,bw-.06,.18,1.94,bc,.41,Z0+1.1);
    put(furn,gBox,mDuvet,bw-.02,.07,1.3,bc,.52,Z0+1.42).rotation.x=.01;
    put(furn,gBox,mDuvet,bw-.02,.4,.04,bc,.36,bz1-.02);
    for(const s of[-.38,.38]){const p=put(furn,gBox,mPillow,.62,.16,.4,bc+s,.58,Z0+.36);p.rotation.x=-.25}
    put(furn,gBox,mRug,2.3,.006,1.4,bc+.1,.003,Z0+2.15).userData.flat=1;
    /* тумбы, ночник справа (виден сквозь перегородку) */
    for(const x of[bx0-.32,bx1+.3]){put(furn,gBox,mOak,.44,.46,.4,x,.23,Z0+.22);put(furn,gBox,mDark,.4,.01,.36,x,.465,Z0+.22)}
    put(furn,gCyl,mDark,.012,.24,.012,NS.x,.59,NS.z);
    const ns=put(furn,gTube,mShadeF,.11,.15,.11,NS.x,NS.y,NS.z);
    /* торшер у перегородки: днём просто вещь, вечером его абажур светится сквозь матовое стекло */
    put(furn,gCyl,mDark,.16,.02,.16,TOR.x,.01,TOR.z);put(furn,gCyl,mDark,.012,1.4,.012,TOR.x,.7,TOR.z);
    put(furn,gTube,mShadeF,.2,.3,.2,TOR.x,TOR.y,TOR.z);
    for(const[x,y,z,s]of[[TOR.x,TOR.y,TOR.z,1.1],[NS.x,NS.y,NS.z,.6]]){const sp=new T.Sprite(mSprite);sp.scale.set(s,s,1);sp.position.set(x,y,z);furn.add(sp);glows.push(sp)}
    /* кухня у светлой стены: три модуля, дубовая столешница, полка */
    const kx0=1.0,kx1=RX1-.02,kd=.6;
    put(furn,gBox,mWhite,kx1-kx0,.8,kd-.02,(kx0+kx1)/2,.5,Z0+kd/2);
    put(furn,gBox,mDark,kx1-kx0-.04,.1,kd-.08,(kx0+kx1)/2,.05,Z0+kd/2-.03);
    for(let i=1;i<3;i++)put(furn,gBox,mDark,.004,.76,.004,kx0+(kx1-kx0)*i/3,.5,Z0+kd+.001);
    put(furn,gBox,mOak,kx1-kx0+.02,.04,kd+.02,(kx0+kx1)/2,.92,Z0+kd/2+.01);
    put(furn,gBox,mOak,kx1-kx0-.2,.03,.26,(kx0+kx1)/2+.1,1.55,Z0+.13);
    for(let i=0;i<5;i++){const x=kx0+.25+i*.3;
      put(furn,gCyl,i%2?mPot:mOak,.05+(i%3)*.012,.12+(i%2)*.08,.05+(i%3)*.012,x,1.565+(.06+(i%2)*.04),Z0+.12)}
    put(furn,gCyl,mPot,.09,.18,.09,kx1-.25,1.03,Z0+.3);
    for(let i=0;i<7;i++){const a=i/7*TAU;put(furn,gSph,mLeaf,.05,.13,.05,kx1-.25+Math.cos(a)*.06,1.2+(i%3)*.04,Z0+.3+Math.sin(a)*.06).rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5)}
    /* круглый стол, два стула, подвес */
    const tx=1.78,tz=.25;
    put(furn,gCyl,mOak,.46,.035,.46,tx,.74,tz);put(furn,gCyl,mDark,.035,.7,.035,tx,.37,tz);put(furn,gCyl,mDark,.22,.02,.22,tx,.01,tz);
    for(const[cx,cz,ry]of[[tx-.62,tz+.12,Math.PI/2+.2],[tx+.1,tz+.66,Math.PI+.15]]){const c=new T.Group();c.position.set(cx,0,cz);c.rotation.y=ry;furn.add(c);
      put(c,gBox,mOak,.42,.035,.4,0,.45,0);put(c,gBox,mOak,.42,.32,.025,0,.76,-.19);
      for(const[lx,lz]of[[-.18,-.17],[.18,-.17],[-.18,.17],[.18,.17]])put(c,gCyl,mDark,.012,.45,.012,lx,.225,lz)}
    put(furn,gCyl,mDark,.004,1.0,.004,tx,2.2,tz);
    const sh=put(furn,gCone,mShadeF,.17,.17,.17,tx,1.62,tz);
    put(furn,gSph,mBulb,.035,.035,.035,tx,1.55,tz);
    {const sp=new T.Sprite(mSprite);sp.scale.set(.8,.8,1);sp.position.set(tx,1.54,tz);furn.add(sp);glows.push(sp)}
    {const p=put(furn,gFlat,mPool,1.6,1,1.6,tx,.76,tz);glows.push(p);p.userData.flat=1}
    /* большой фикус в углу кухни у зрителя */
    const fx=2.5,fz=-.72;put(furn,gCyl,mPot,.15,.34,.15,fx,.17,fz);
    for(let i=0;i<14;i++){const a=i/14*TAU*2.3,r=.07+(i%4)*.045;put(furn,gSph,mLeaf,.08,.18,.065,fx+Math.cos(a)*r,.5+i*.052,fz+Math.sin(a)*r).rotation.set(Math.sin(a)*.7,a,-Math.cos(a)*.7)}
    furn.traverse(o=>{if(o.isMesh){const f=FLAT.has(o.material)||o.userData.flat;o.castShadow=SHADOWS&&!f;o.receiveShadow=SHADOWS&&!f}})}

  /* ---------- контактная тень под мебелью: сверху рисуем высоту над полом, размываем, кладём на пол. Один раз ---------- */
  const CS_RES=LOW?256:512,rtOpt={type:T.UnsignedByteType,depthBuffer:false};
  const csA=new T.WebGLRenderTarget(CS_RES,CS_RES,rtOpt),csB=csA.clone(),csC=csA.clone(),csOut=csA.clone();
  const bakeS=new T.Scene(),bakeCam=new T.OrthographicCamera(-1,1,1,-1,.1,20);bakeCam.up.set(0,0,-1);
  bakeS.overrideMaterial=new T.ShaderMaterial({uniforms:{H:{value:.55}},side:T.DoubleSide,depthTest:false,depthWrite:false,
    blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    vertexShader:'varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform float H;varying float vY;void main(){float a=1.-clamp(vY/H,0.,1.);gl_FragColor=vec4(a*a*a,a*a,0.,1.);}'});
  const quadS=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1),quadG=new T.PlaneGeometry(2,2);
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blurM=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:VS,depthTest:false,depthWrite:false,
    fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec4 s=texture2D(t,vUv)*.227027;s+=(texture2D(t,vUv+d*1.384615)+texture2D(t,vUv-d*1.384615))*.316216;s+=(texture2D(t,vUv+d*3.230769)+texture2D(t,vUv-d*3.230769))*.07027;gl_FragColor=s;}'});
  const mixM=new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null}},vertexShader:VS,depthTest:false,depthWrite:false,
    fragmentShader:'uniform sampler2D a,b;varying vec2 vUv;void main(){float t=texture2D(a,vUv).r,w=texture2D(b,vUv).g;vec2 e=smoothstep(0.,.04,vUv)*smoothstep(0.,.04,1.-vUv);float v=1.-(1.-t*.85)*(1.-w*.6);gl_FragColor=vec4(vec3(v*e.x*e.y),1.);}'});
  const quad=new T.Mesh(quadG,blurM);quad.frustumCulled=false;quadS.add(quad);
  const pass=(mat,to)=>{quad.material=mat;renderer.setRenderTarget(to);renderer.render(quadS,quadCam)};
  const blur=(from,via,to,m,sx,sz)=>{blurM.uniforms.t.value=from.texture;blurM.uniforms.d.value.set(m/sx,0);pass(blurM,via);blurM.uniforms.t.value=via.texture;blurM.uniforms.d.value.set(0,m/sz);pass(blurM,to)};
  const mCS=new T.MeshBasicMaterial({color:0x2a2018,alphaMap:csOut.texture,transparent:true,opacity:SHADE_OP,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  FLAT.add(mCS);mats.push(mCS);
  function bakeContact(){const x0=RX0,x1=RX1,z0=Z0,z1=Z0+ROOM_D+.4,sx=x1-x0,sz=z1-z0;
    const hid=[];furn.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&(FLAT.has(o.material)||o.userData.flat)){o.visible=false;hid.push(o)}});
    const pc=renderer.getClearColor(new T.Color()),pa=renderer.getClearAlpha(),ptm=renderer.toneMapping,pse=renderer.shadowMap.enabled;
    renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false;renderer.setClearColor(0,1);
    Object.assign(bakeCam,{left:-sx/2,right:sx/2,top:sz/2,bottom:-sz/2});bakeCam.position.set((x0+x1)/2,10,(z0+z1)/2);bakeCam.lookAt((x0+x1)/2,0,(z0+z1)/2);bakeCam.updateProjectionMatrix();
    scene.remove(furn);bakeS.add(furn);renderer.setRenderTarget(csA);renderer.clear();renderer.render(bakeS,bakeCam);bakeS.remove(furn);scene.add(furn);
    blur(csA,csB,csA,.01,sx,sz);blur(csA,csB,csC,.045,sx,sz);blur(csC,csB,csC,.1,sx,sz);
    mixM.uniforms.a.value=csA.texture;mixM.uniforms.b.value=csC.texture;pass(mixM,csOut);
    renderer.setRenderTarget(null);renderer.setClearColor(pc,pa);renderer.toneMapping=ptm;renderer.shadowMap.enabled=pse;
    for(const o of hid)o.visible=true;
    const pl=new T.Mesh(new T.PlaneGeometry(sx,sz),mCS);pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,.003,(z0+z1)/2);pl.renderOrder=3;pl.layers.set(1);scene.add(pl);csPlane=pl}
  let csPlane=null;

  /* ---------- глянец пола: зеркальный проход в пониженном разрешении, размытый, тает к краям. Только сильный уровень ---------- */
  const RF=phone?.25:.3,rfClip=[new T.Plane(new T.Vector3(0,1,0),-.002)];
  const hf=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const rfRT=new T.WebGLRenderTarget(2,2,{type:hf?T.HalfFloatType:T.UnsignedByteType}),rfCam=new T.PerspectiveCamera(),rfTM=new T.Matrix4();
  const rfM=new T.ShaderMaterial({uniforms:{t:{value:rfRT.texture},tm:{value:rfTM},k:{value:REFL_K},px:{value:new T.Vector2(.002,.002)}},transparent:true,depthWrite:false,
    vertexShader:'uniform mat4 tm;varying vec4 vP;varying vec2 vUv;void main(){vUv=uv;vP=tm*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;uniform float k;uniform vec2 px;varying vec4 vP;varying vec2 vUv;vec2 u;'+
      'vec4 s(vec2 o){vec4 v=texture2D(t,u+o*px);return vec4(min(v.rgb,vec3(.9*v.a)),v.a);}'+
      'void main(){u=vP.xy/vP.w;vec4 c=s(vec2(0.))*.12+(s(vec2(.8,0.))+s(vec2(-.8,0.))+s(vec2(0.,.8))+s(vec2(0.,-.8)))*.1+(s(vec2(.85,.85))+s(vec2(-.85,.85))+s(vec2(.85,-.85))+s(vec2(-.85,-.85)))*.07'+
      '+(s(vec2(1.7,0.))+s(vec2(-1.7,0.))+s(vec2(0.,1.7))+s(vec2(0.,-1.7)))*.05;'+
      'vec2 e=smoothstep(0.,.08,vUv)*smoothstep(0.,.08,1.-vUv);gl_FragColor=vec4(c.rgb/max(c.a,.02),c.a*k*e.x*e.y);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const rfP=new T.Mesh(new T.PlaneGeometry(1,1),rfM);rfP.rotation.x=-Math.PI/2;rfP.position.y=.0015;rfP.renderOrder=1;rfP.layers.set(1);rfP.visible=REFL;scene.add(rfP);
  cam.layers.enable(1);
  const glassMeshes=()=>panels.map(p=>p.glass);
  function reflect(){const p=cam.position;if(p.y<.05){rfP.visible=false;return}rfP.visible=true;
    cam.updateMatrixWorld();const e=cam.matrixWorld.elements;
    rfCam.position.set(p.x,-p.y,p.z);rfCam.up.set(e[4],-e[5],e[6]);rfCam.lookAt(p.x-e[8],-p.y+e[9],p.z-e[10]);
    rfCam.projectionMatrix.copy(cam.projectionMatrix);rfCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);rfCam.updateMatrixWorld();
    rfTM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rfCam.projectionMatrix).multiply(rfCam.matrixWorldInverse).multiply(rfP.matrixWorld);
    /* в отражении стекло дешёвое: без второго прохода пропускания */
    const gm=glassMeshes(),keep=gm.map(m=>m.material);gm.forEach(m=>m.material=GL[cfg.glass]);
    const prt=renderer.getRenderTarget();renderer.setRenderTarget(rfRT);renderer.clippingPlanes=rfClip;renderer.clear();renderer.render(scene,rfCam);renderer.clippingPlanes=[];renderer.setRenderTarget(prt);
    gm.forEach((m,i)=>m.material=keep[i])}
  /* зеркальные створки: плоское отражение комнаты со стороны зрителя (вторая камера за плоскостью перегородки), только когда выбрано зеркало */
  const mrRT=new T.WebGLRenderTarget(2,2,{type:hf?T.HalfFloatType:T.UnsignedByteType}),mrCam=new T.PerspectiveCamera(),mrTM=new T.Matrix4(),mrClip=[new T.Plane(new T.Vector3(1,0,0),-(PX+.05))];
  mrCam.layers.enable(1);const mrBg=new T.Color(),mrBgD=new T.Color('#dcdcd5'),mrBgN=new T.Color('#1b1f1a');
  const mMir=new T.ShaderMaterial({uniforms:{t:{value:mrRT.texture},tm:{value:mrTM}},
    vertexShader:'uniform mat4 tm;varying vec4 vP;varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vP=tm*w;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform sampler2D t;varying vec4 vP;varying vec3 vW,vN;void main(){vec3 c=texture2D(t,vP.xy/vP.w).rgb;vec3 v=normalize(cameraPosition-vW);float f=pow(1.-max(dot(v,vN),0.),4.);'+
      'c=c*vec3(.9,.93,.93)+vec3(.02,.025,.025)+f*.12;if(vN.x<.5)c=vec3(.55,.58,.58);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  function mirror(){if(!panels.length||!part.visible)return;const p=cam.position;cam.updateMatrixWorld();const e=cam.matrixWorld.elements;
    mrCam.position.set(2*PX-p.x,p.y,p.z);mrCam.up.set(-e[4],e[5],e[6]);mrCam.lookAt(2*PX-(p.x-e[8]),p.y-e[9],p.z-e[10]);
    mrCam.projectionMatrix.copy(cam.projectionMatrix);mrCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);mrCam.updateMatrixWorld();
    mrTM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mrCam.projectionMatrix).multiply(mrCam.matrixWorldInverse);
    const v=renderer.getDrawingBufferSize(new T.Vector2()),w=Math.max(2,v.x*.45|0),h=Math.max(2,v.y*.45|0);if(mrRT.width!==w||mrRT.height!==h)mrRT.setSize(w,h);
    const rv=rfP.visible,prt=renderer.getRenderTarget();part.visible=false;rfP.visible=false;
    const pc=renderer.getClearColor(new T.Color()),pa=renderer.getClearAlpha();renderer.setClearColor(mrBg.copy(mrBgD).lerp(mrBgN,nCur),1);
    renderer.setRenderTarget(mrRT);renderer.clippingPlanes=mrClip;renderer.clear();renderer.render(scene,mrCam);renderer.clippingPlanes=[];renderer.setRenderTarget(prt);renderer.setClearColor(pc,pa);
    part.visible=true;rfP.visible=rv}
  const rfSize=()=>{const v=renderer.getDrawingBufferSize(new T.Vector2()),w=Math.max(2,v.x*RF|0),h=Math.max(2,v.y*RF|0);rfRT.setSize(w,h);rfM.uniforms.px.value.set(1.5/w,1.5/h)};

  /* ---------- круги по полу, когда створка касается пола ---------- */
  const rings=[];for(let i=0;i<12;i++){const m=new T.Mesh(gRing,new T.MeshBasicMaterial({color:'#3a3126',transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));
    m.visible=false;m.renderOrder=5;m.layers.set(1);scene.add(m);rings.push({m,dur:0,t:-1});mats.push(m.material)}
  function ripple(x,z,big){const n=big?3:2;for(let j=0;j<n;j++){const r=rings.find(o=>!o.dur)||rings[0];
    Object.assign(r,{t:-j*.14,x,z,dur:big?1.05:.85,r0:.12,r1:big?1.25:.8,op:(big?.42:.3)-.08*j});r.m.position.set(x,.005,z);
    r.m.material.color.set(nCur>.5?'#ffd7a0':'#3a3126')}kick()}

  /* ---------- перегородка ---------- */
  let cfg={...DEF},part=null,ptmp=[],panels=[],rails={};
  function buildPartition(reland){
    if(part){scene.remove(part);for(const g of ptmp)g.dispose();for(const p of panels){p.gm.map.dispose();p.gm.dispose()}}
    ptmp=[];panels=[];part=new T.Group();scene.add(part);
    const{w,h,n,type}=cfg,pw=w/n,slide=type==='slide',y0=slide?.026:.014,ph=h-TRK-y0-.006;
    /* трек сверху, напольная направляющая (только у раздвижной), стартовый профиль на стене, торцевая стойка */
    rails.top=put(part,gRun,mProf,TRW,TRK,w,PX,h-TRK/2,Z0);
    rails.floor=slide?put(part,gRun,mProf,.07,.02,w,PX,.01,Z0):null;
    rails.wall=put(part,gUp,mProf,TRW,h-TRK,.03,PX,0,Z0+.015);
    rails.end=put(part,gUp,mProf,TRW*.8,h-TRK,.03,PX,0,Z0+w-.015);
    const black=cfg.profile==='black',nb=Math.max(1,Math.round(ph/.64)-1),gw=pw-2*ST,gh=ph-2*RAIL;
    const T2=n>2?2:1;
    for(let i=0;i<n;i++){const g=new T.Group();part.add(g);
      put(g,gBox,mProf,SD,ph,ST,0,ph/2,-(pw/2-ST/2));put(g,gBox,mProf,SD,ph,ST,0,ph/2,pw/2-ST/2);
      put(g,gBox,mProf,SD,RAIL,pw-2*ST,0,RAIL/2,0);put(g,gBox,mProf,SD,RAIL,pw-2*ST,0,ph-RAIL/2,0);
      for(let k=1;k<=nb;k++)put(g,gBox,mProf,SD*.8,BAR,gw,0,RAIL+gh*k/(nb+1),0);
      if(black&&pw>.55)put(g,gBox,mProf,SD*.8,gh,BAR,0,ph/2,0);
      const glass=put(g,gBox,glassOf(cfg.glass),.006,gh+.008,gw+.008,0,ph/2,0);glass.userData.glass=1;
      const tg=tGlint.clone();tg.needsUpdate=true;tg.repeat.set(.6,1);const gm=mGlintB.clone();gm.map=tg;
      const gl=put(g,gPlane,gm,gw,gh,1,SD/2+.003,ph/2,0);gl.rotation.y=Math.PI/2;
      const gw2=put(g,gPlane,mGlow,gw,gh,1,SD/2+.004,ph/2,0);gw2.rotation.y=Math.PI/2;gw2.renderOrder=4;
      const blob=put(part,gFlat,mBlobP,.34,1,pw+.18,PX,.004,0);blob.renderOrder=2;blob.layers.set(1);
      const t=Math.min(i,n-1-i),hb=Math.ceil(n/2);
      const zc=Z0+(i+.5)*pw,zo=i<hb?Z0+pw/2+.02+i*.035:Z0+w-pw/2-.02-(n-1-i)*.035;
      const p={g,glass,gl,gm,blob,x:PX+(t-(T2-1)/2)*.044,zc,zo,y0,e:reland?-i*.22:1,pz:zc,py:y0,gv:0,landed:!reland};
      panels.push(p);ptmp.push(tg)}
    /* мягкая тень трека на стенах не нужна; тени профиля на полу дают обычные тени */
    part.traverse(o=>{if(o.isMesh){const f=FLAT.has(o.material)||o.material===mGlow||o.userData.glass||o.material.blending===T.AdditiveBlending;o.castShadow=SHADOWS&&!f;o.receiveShadow=SHADOWS&&!f&&!o.userData.glass}});
    applyProfile();applyPart(0);shDirty()}
  function applyProfile(){const P=PROF[cfg.profile];mProf.color.set(P.c);mProf.metalness=P.m;mProf.roughness=P.r;
    const pw=cfg.w/cfg.n;for(const m of[GL.flute,G.flute])if(m&&m.normalMap){m.normalMap.repeat.set(pw/.022,1);if(m.map)m.map.repeat.set(pw/.022,1)}
    for(const p of panels)p.glass.material=glassOf(cfg.glass);kick()}

  /* состояние: цель задаёт страница (прокрутка или кнопки), текущее догоняет */
  const tg={frame:1,slide:0,night:0,cam:0},cu={frame:1,slide:0,night:0,cam:0};let tgPan=[],tapFlip=false,nCur=0;
  function applyPart(dt){const f=cu.frame;
    rails.top.scale.z=Math.max(.001,eo(cl(f*1.15)))*cfg.w;rails.top.visible=f>.002;
    if(rails.floor){rails.floor.scale.z=Math.max(.001,eo(cl(f*1.3-.3)))*cfg.w;rails.floor.visible=f>.25}
    rails.wall.scale.y=Math.max(.001,eo(cl(f*2.2)))*(cfg.h-TRK);rails.wall.visible=f>.002;
    if(rails.end){const s=sm(cl((f-.78)/.22));rails.end.visible=s>.002;rails.end.scale.y=Math.max(.001,s)*(cfg.h-TRK);rails.end.position.y=(1-s)*(cfg.h-TRK)}
    const sl=sm(cl(tapFlip?1-cu.slide:cu.slide));
    panels.forEach((p,i)=>{const e=CFG?eo(cl(p.e)):cl(p.e),vis=e>.003,lift=.85;
      p.g.visible=vis;p.blob.visible=vis;
      const z=mix(p.zc,p.zo,sl),y=p.y0+lift*(1-e)*(1-e*.35);
      p.g.position.set(p.x,y,z);p.g.rotation.x=(1-e)*.05;
      p.blob.position.z=z;p.blob.position.x=p.x;p.blob.material.opacity=.3;
      /* касание пола: круги и короткий отзвук блика */
      if(!p.landed&&e>.985){p.landed=true;ripple(p.x+.2,z,i===panels.length-1);p.gv=Math.max(p.gv,.9)}
      if(e<.9)p.landed=false;
      if(dt>0){const v=(Math.abs(z-p.pz)+Math.abs(y-p.py)*.6)/dt;p.gv=mix(p.gv,cl(v*.7),1-Math.exp(-dt*8));p.pz=z;p.py=y}
      p.gm.opacity=cl(p.gv)*(1-nCur*.6)*.85;p.gl.visible=p.gm.opacity>.01;
      p.gm.map.offset.x=(z*.55+y*.25)%1});
    mBlobP.opacity=.32;shDirty()}

  /* ---------- вечер ---------- */
  const cWinD=new T.Color('#ffffff'),cWinN=new T.Color('#33405c'),cBulb=[new T.Color('#e9e1d2'),new T.Color('#fff2d6')];
  function applyNight(){const e=sm(cu.night);nCur=e;
    scene.environmentIntensity=mix(ENV,ENV*NIGHT.env,e);key.intensity=mix(KEY,KEY*NIGHT.key,e);fill.intensity=mix(FILL,FILL*NIGHT.fill,e);
    pTor.intensity=NIGHT.lamp*e;pPend.intensity=NIGHT.pend*e;
    mWin.color.copy(cWinD).lerp(cWinN,e);mShadeF.emissiveIntensity=e*(LOW?1.6:1.1);mBulb.color.copy(cBulb[0]).lerp(cBulb[1],e);
    mSprite.opacity=e*.95;mPool.opacity=e*.5;for(const g of glows)g.visible=e>.003;
    mGlow.uniforms.uN.value=e;mGlow.uniforms.uK.value=TRANS?.7:1;
    renderer.toneMappingExposure=mix(EXPOSURE,EXPOSURE*1.12,e);GL.matte.emissiveIntensity=.35*(1-e)}

  /* ---------- камера: орбита вокруг рамки сцены, кадр подбирается под размер экрана ---------- */
  const cur={az:.72,el:.36,zm:1},goal={az:.72,el:.36,zm:1};let userAz=0;
  let box=[RX0,0,Z0,RX1,2.7,Z0+ROOM_D];
  function frameBox(){const port=cam.aspect<.85;
    if(CFG){const{w,h}=cfg;return port?[PX-.6,0,Z0,PX+.25,h,Z0+w]:[PX-1.5,0,Z0-.05,PX+.5,h,Z0+w+.05]}
    const k=cu.cam;return port?[mix(-1.5,-1.2,k),0,Z0,mix(2.4,1.9,k),2.7,Z0+ROOM_D]:[mix(RX0,-2.2,k),0,Z0,mix(RX1,2.4,k),2.7,Z0+ROOM_D]}
  function baseView(){const port=cam.aspect<.85;const v=VIEWS[(CFG?'config':'room')+(port?'P':'')];return v}
  function place(){const v=baseView(),b=box=frameBox(),az=v.az+userAz+(CFG?0:mix(0,.08,cu.cam)),el=cl(v.el+(CFG?0:mix(.04,-.04,cu.cam)),.05,1.2),zm=cur.zm,
      ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el),cx=(b[0]+b[3])/2,cy=(b[1]+b[4])/2,cz=(b[2]+b[5])/2,tx=tanH*cam.aspect;let d=0;
    for(let i=0;i<8;i++){const x=(i&1?b[3]:b[0])-cx,y=(i&2?b[4]:b[1])-cy,z=(i&4?b[5]:b[2])-cz,
        rx=x*ca-z*sa,uy=-x*sa*se+y*ce-z*ca*se,fz=-(x*sa*ce+y*se+z*ca*ce);
      d=Math.max(d,Math.abs(rx)/tx-fz,Math.abs(uy)/tanH-fz)}
    d*=FIT*zm*(CFG?1.12:1);cam.position.set(cx+sa*ce*d,cy+se*d,cz+ca*ce*d);cam.lookAt(cx,cy,cz)}

  /* ---------- цикл ---------- */
  let raf=0,dead=false,last=0;
  const v3=new T.Vector3();
  function dims(){if(!onFrame)return;const{w,h}=cfg,W=canvas.clientWidth,H=canvas.clientHeight;
    const pr=(x,y,z)=>{v3.set(x,y,z).project(cam);return[(v3.x*.5+.5)*W,(-v3.y*.5+.5)*H]};
    onFrame({a:pr(PX+.12,0,Z0),b:pr(PX+.12,0,Z0+w),c:pr(PX+.12,h,Z0+w),d:pr(PX+.12,0,Z0+w),W,H})}
  const draw=()=>{if(dead)return;place();if(REFL)reflect();if(cfg.glass==='mirror')mirror();renderer.render(scene,cam);dims()};
  /* страховка: если не держит ~30 кадров, гаснет зеркальный пол, потом настоящее стекло */
  const fps=[];let stage=LOW?2:0,chain=false,fpsN=0;
  const guard=raw=>{if(stage>=2||raw>.3)return;fps.push(raw);if(fps.length>30)fps.shift();if(fps.length<30||++fpsN%10)return;
    const m=fps.slice().sort((a,b)=>a-b)[15];canvas.dataset.fps=Math.round(1/m);
    if(m>.034){fps.length=0;stage++;if(stage===1){REFL=false;rfP.visible=false;rfRT.setSize(2,2);renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),1.25));canvas.dataset.q='high-off';resize()}
      else{TRANS=false;applyProfile();canvas.dataset.q='high-off2'}}};
  const tick=now=>{raf=0;if(dead)return;const raw=(now-last)/1000,dt=Math.min(.05,Math.max(.001,raw));last=now;let busy=false;if(chain)guard(raw);
    const k=1-Math.exp(-dt*(CFG?7:6));
    for(const p of['frame','slide','cam']){const d=tg[p]-cu[p];if(Math.abs(d)>.0008){cu[p]+=d*k;busy=true}else cu[p]=tg[p]}
    {const d=tg.night-cu.night;if(Math.abs(d)>.001){cu.night=cl(cu.night+Math.sign(d)*Math.min(Math.abs(d),dt/1.1));busy=true}else cu.night=tg.night;applyNight()}
    panels.forEach((p,i)=>{const t=tgPan[i]===undefined?1:tgPan[i];
      if(CFG){if(p.e<t){p.e=Math.min(t,p.e+dt*1.5);busy=true}else if(p.e>t){p.e=t}}
      else{const d=t-p.e;if(Math.abs(d)>.0008){p.e+=d*(1-Math.exp(-dt*5.5));busy=true}else p.e=t}
      if(p.gv>.01)busy=true});
    const dz=goal.zm-cur.zm;if(Math.abs(dz)>.001){cur.zm+=dz*k;busy=true}
    if(Math.abs(az0-userAzGoal)>.001){az0+=(userAzGoal-az0)*k;userAz=az0;busy=true}
    for(const r of rings){if(!r.dur)continue;r.t+=dt;busy=true;if(r.t<0){r.m.visible=false;continue}const e=r.t/r.dur;
      if(e>=1){r.m.visible=false;r.dur=0;continue}const q=1-Math.pow(1-e,3),rad=mix(r.r0,r.r1,q);r.m.visible=true;r.m.scale.set(rad,1,rad);r.m.material.opacity=r.op*(1-e)*(1-e)}
    applyPart(dt);draw();chain=busy;if(busy)raf=requestAnimationFrame(tick)};
  const kick=()=>{if(!raf&&!dead){last=performance.now();chain=false;raf=requestAnimationFrame(tick)}};

  /* жесты: горизонтальный жест поворачивает комнату, тап по стеклу двигает створки */
  let az0=0,userAzGoal=0;const pts=new Map();let moved=false,downT=0,downX=0,downY=0;
  const ray=new T.Raycaster(),ndc=new T.Vector2();
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;pts.set(e.pointerId,{x:e.clientX});moved=false;downT=e.timeStamp;downX=e.clientX;downY=e.clientY;canvas.style.cursor='grabbing'});
  canvas.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x;p.x=e.clientX;
    if(!moved&&Math.hypot(e.clientX-downX,e.clientY-downY)<7)return;if(!moved&&Math.abs(e.clientY-downY)>Math.abs(e.clientX-downX)){pts.delete(e.pointerId);return}
    moved=true;userAzGoal=cl(userAzGoal-dx*2.4/Math.max(240,canvas.clientWidth),-.55,.45);kick()});
  const up=e=>{if(!pts.delete(e.pointerId))return;canvas.style.cursor='grab';
    if(e.type==='pointerup'&&!moved&&e.timeStamp-downT<400){const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
      ray.setFromCamera(ndc,cam);const hit=ray.intersectObjects(panels.map(p=>p.g),true).find(h=>h.object.visible);
      if(hit){tapFlip=!tapFlip;kick();onTap&&onTap({open:tapFlip})}}};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);

  function resize(){const w=canvas.clientWidth|0,h=canvas.clientHeight|0;if(!w||!h||dead)return;renderer.setSize(w,h,false);if(REFL)rfSize();cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
  canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();dead=true;cancelAnimationFrame(raf);onFail&&onFail(new Error('webglcontextlost'))});

  /* сборка */
  buildShell(ROOM_D,2.7);buildFurniture();buildPartition(false);bakeContact();
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  cam.aspect=Math.max(.3,(canvas.clientWidth||1)/(canvas.clientHeight||1));cam.updateProjectionMatrix();
  /* прогрев: все виды стекла и вечерние материалы собираются при монтаже, а не посреди прокрутки */
  {place();const keep=cfg.glass;cu.night=1;applyNight();for(const g of Object.keys(GL)){cfg.glass=g;applyProfile();try{renderer.compile(scene,cam)}catch(e){}}
    cfg.glass=keep;applyProfile();cu.night=0;applyNight()}
  /* пробный кадр: если «сильное» устройство рисует медленно, сразу дешёвый режим */
  if(!LOW)try{const gl=renderer.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    resize();sync();const t0=performance.now();draw();sync();const ms=performance.now()-t0;canvas.dataset.probe=Math.round(ms);
    if(ms>45){stage=2;REFL=false;rfP.visible=false;rfRT.setSize(2,2);TRANS=false;key.castShadow=false;renderer.shadowMap.enabled=false;SHADOWS=false;applyProfile();renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),1.25));canvas.dataset.q='high-probe'}}catch(e){}
  resize();

  /* ---------- API ---------- */
  const norm=c=>{const o={...cfg,...c};o.w=cl(Math.round((+o.w||3.4)*10)/10,1.2,5);o.h=cl(Math.round((+o.h||2.7)*20)/20,2.2,3);o.n=Math.round(cl(+o.n||4,2,4));
    if(!PROF[o.profile])o.profile='gold';if(!GL[o.glass])o.glass='matte';if(o.type!=='hang')o.type='slide';return o};
  function set(c,{reland=false}={}){const o=norm(c),geo=o.w!==cfg.w||o.h!==cfg.h||o.n!==cfg.n||o.type!==cfg.type;cfg=o;
    if(geo){if(CFG&&(o.h!==roomH||Math.max(ROOM_D,o.w+.3)!==roomD))buildShell(Math.max(ROOM_D,o.w+.3),o.h);buildPartition(reland||false);
      if(reland){tgPan=panels.map(()=>1)}}
    else applyProfile();kick()}
  return{set,
    /* сцена по прокрутке: frame 0..1, pan [0..1], slide 0..1, cam 0..1 */
    scene(s){if(s.frame!==undefined)tg.frame=s.frame;if(s.slide!==undefined)tg.slide=s.slide;if(s.cam!==undefined)tg.cam=s.cam;if(s.pan)tgPan=s.pan.slice();kick()},
    night(v){tg.night=typeof v==='number'?cl(v):(v?1:0);kick()},
    snap(){cu.frame=tg.frame;cu.slide=tg.slide;cu.cam=tg.cam;cu.night=tg.night;panels.forEach((p,i)=>{p.e=tgPan[i]===undefined?1:tgPan[i];p.landed=p.e>.985});applyNight();applyPart(0);draw()},
    flip(v){tapFlip=v===undefined?!tapFlip:!!v;kick()},
    reland(){panels.forEach((p,i)=>{p.e=-i*.22;p.landed=false});tgPan=panels.map(()=>1);kick()},
    resize,kick:()=>kick(),
    quality:()=>({low:LOW,q:canvas.dataset.q,trans:TRANS,refl:REFL,shadows:SHADOWS}),
    dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();for(const g of ptmp)g.dispose();for(const g of shellTmp)g.dispose();for(const g of shared)g.dispose();for(const m of mats)m.dispose();
      for(const o of[mrRT,csA,csB,csC,csOut,rfRT,quadG,blurM,mixM,rfM,env])o.dispose();renderer.dispose()}}
}
