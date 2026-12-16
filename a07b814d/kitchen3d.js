/* kitchen3d: эталон в .claude/skills/restaurant-sketch/templates/3d, копии в папках набросков (prayd-mebel-a2, stroymebel, arko).
   03.12: форма под фото (mogumebel14): talls, mezz, hood, micro, hobOven, tall, apron в set(); без них всё как раньше.
   Править только эталон и копировать байт в байт вместе с ao.png и oak.webp. */
const THREE_URL='./three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};

/* размеры в метрах */
const K={mod:.6,depth:.56,door:.018,plinth:.1,lowH:.85,topT:.04,topD:.62,gap:.6,upH:.72,upC:.3,tallW:.6,isl:[1.8,.9],aisle:1.2};
const Y_TOP=K.lowH+K.topT,Y_UP=Y_TOP+K.gap,Y_MAX=Y_UP+K.upH,UPD=K.upC+K.door,FZ=K.depth+K.door;
/* отделки: r шероховатость, c лак, cr шероховатость лака */
const FIN={film:{r:.62,c:0,cr:.4},plastic:{r:.16,c:1,cr:.05},enamel:{r:.36,c:.55,cr:.28},wood:{r:.55,c:.12,cr:.5}};
const TOPK={ldsp:{r:.72,c:0},oak:{r:.58,c:.06},compact:{r:.5,c:0},stone:{r:.32,c:.25},quartz:{r:.22,c:.5}};
const COL={carcass:'#cebfa9',plinth:'#35322f',metal:'#433e38',steel:'#d0d2d2',glass:'#0b0b0d',apron:'#f3efe7',wall:'#867560',floor:'#83634e',seat:'#4c4036',shade:0x2a1d14};
/* свет и кадр */
const EXPOSURE=.84,ENV=.54,KEY=1.62,FILL=.24,HERO=6,FOV=36,FIT=1.01,ZM=[.5,1.35],EL=[.1,1.42],SHADE=.2,HALO=.2;
const VIEW_ORDER=['corner','front','top'];
/* портрет (экран выше, чем шире): предмет по плотному силуэту, h доля высоты кадра, w сколько ширины кадра он может занять (больше 1: края чуть срезаются) */
const PORTRAIT={h:.62,w:1.1};
/* заготовки кадров для shot()/blend(): общий, макро кромки фасада, уровень глаз. Пустые поля берутся из текущего ракурса */
const SHOTS={wide:{fov:34},macro:{at:'edge',az:.62,el:.2,d:.95,fov:22},eye:{at:'mid',ty:1.02,az:.3,eyeY:1.6,zm:.78,fov:44}};
/* зазор между фасадами (м) и свет окна днём */
const GAP=.003,WIN={floor:.16,wall:.08};
/* вечер: во сколько раз гаснет общий свет; вид «встать на кухне»: рост глаз и угол обзора */
const NIGHT={env:.66,key:.18,fill:.32,lamp:.69,hero:.3},EYE_H=1.58,EYE_FOV=64;
/* студийная картинка: радиус кромки фасада, мягкая контактная тень, швы между фасадами */
const EDGE=.0018,EDGE_TOP=.003,CS_OP=.9,SEAM=.55,UNDER=.5,REFL_K=.045,KEY_DIR=[.84,.49,.42];
/* A2: запечённое затенение. Таблицы в ao.png посчитаны лучами офлайн по эталонной угловой кухне (scratchpad ptrace/ao/bake.mjs):
   строки 0..5 высотные профили (низ, верх, стык двух плоскостей), ниже четыре блока 64×64 (угол низа, угол верха, фартук, столешница).
   В шейдере берутся по мировым координатам, поэтому не зависят от цвета фасада и работают при любых размерах из калькулятора */
const AO_K={dir:.35,dirLow:.7,spec:.75},RF_L=1.45; /* RF_L: яркость фасада в запечённом отражении пола */
const AO_FP=`
uniform sampler2D uAOT,uBranches;uniform float uDay;uniform float uAOk,uAODir,uK,uOpen;uniform vec2 uCL[3],uCU[3];uniform vec4 uWr,uWm;
uniform vec3 uFP,uFC;

float aoL1(float r,float x){return texture2D(uAOT,vec2((clamp(x,0.,1.)*255.+.5)/256.,r/72.)).r;}
float aoL2(float b,vec2 u){u=clamp(u,0.,1.);return texture2D(uAOT,vec2((b*64.+.5+u.x*63.)/256.,(8.5+u.y*63.)/72.)).r;}
/* стык двух плоскостей (стена и пол, две стены): кривая подогнана под запечённую строку J, без выборки из текстуры */
float aoJ(float d){float x=1.-clamp(d/.55,0.,1.);return 1.-.5*x*x;}
float aoCr(vec2 p,vec2 a,vec2 b,vec2 c){vec2 x=p-a,y=p-b,z=p-c;return sqrt(min(min(dot(x,x),dot(y,y)),dot(z,z)));}
vec2 aoWd(vec3 p,vec4 w){float a=w.x>.5?abs(p.z):99.,b=w.y>.5?abs(p.x):99.,c=w.z>.5?abs(w.w-p.x):99.;
  float d1=min(a,min(b,c)),d3=max(a,max(b,c));return vec2(d1,a+b+c-d1-d3);}
float kAO(vec3 p,vec3 n){float ao=1.,hz=1.-abs(n.y);
  if(uK<.5)ao=mix(1.,aoL2(0.,vec2(aoCr(p.xz,uCL[0],uCL[1],uCL[2]),p.y/.9)),hz*step(p.y,.9)*(1.-uOpen*.8));
  else if(uK<1.5)ao=aoL2(1.,vec2(aoCr(p.xz,uCU[0],uCU[1],uCU[2]),(p.y-1.49)/.72));
  else if(uK<2.5){if(n.y>.5){vec2 d=aoWd(p,uWr);ao=mix(aoL2(3.,vec2(d.x/.62,d.y)),1.,smoothstep(.62,.8,d.x));}
    else ao=aoL2(0.,vec2(aoCr(p.xz,uCL[0],uCL[1],uCL[2]),p.y/.9));}
  else if(uK<3.5){vec2 d=aoWd(p,uWr);ao=aoL2(2.,vec2(d.y,(p.y-.89)/.6));}
  else if(uK<4.5){vec2 d=aoWd(p,uWm);ao=aoJ(p.y)*aoJ(d.y);}
  else if(uK<5.5){vec2 d=aoWd(p,uWm);ao=aoJ(d.x)*aoJ(d.y);}
  else ao=aoL1(1.,min(p.y,.6)/.9);
  return ao;}
`;
/* после света: AO гасит рассеянный свет и отражение окружения, часть прямого (на слабых, где нет карты теней, больше).
   Тут же лампа без бликов: на слабом уровне ею заменяется верхний студийный свет */
const AO_F=`
{vec3 aoN=inverseTransformDirection(normalize(vNormal),viewMatrix),aoW=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;float aoV=mix(1.,kAO(aoW,aoN),uAOk);
 {vec3 L=uFP-aoW;float d2=dot(L,L);reflectedLight.directDiffuse+=uFC*(max(dot(aoN,L),0.)*inversesqrt(d2)/d2*RECIPROCAL_PI)*material.diffuseColor;}
 reflectedLight.indirectDiffuse*=aoV;reflectedLight.directDiffuse*=mix(1.,aoV,uAODir);
 float aoS=mix(1.,aoV,${AO_K.spec});reflectedLight.indirectSpecular*=aoS;
 #ifdef USE_CLEARCOAT
 clearcoatSpecularIndirect*=aoS;
 #endif
}
`;
/* запечённое отражение пола: луч из зеркальной камеры через точку пола до плоскости фасадов (до 4 рядов).
   Цоколь, фасады, духовка, пенал и кромка столешницы известны по размерам, поэтому вместо второго прохода сцены несколько строк математики */
const RF_FP=`
uniform float uRK,uRN;uniform vec4 uRB[4],uRS[4],uRO[4],uRC;uniform vec3 uRF,uRP,uRT;
vec4 aRefl(vec3 P){vec3 C=cameraPosition;float fd=uRK*(1.-smoothstep(.25,1.,length((P.xz-uRC.xy)/uRC.zw)));if(C.y<.05||fd<.004)return vec4(0.);
  vec3 M=vec3(C.x,-C.y,C.z);float best=1e9;vec4 res=vec4(0.);
  for(int i=0;i<4;i++){if(float(i)>=uRN)break;vec4 B=uRB[i];vec2 n=B.xy,t=vec2(-n.y,n.x);
    float a=dot(n,M.xz),b=dot(n,P.xz);if(b<=B.z||a<=b)continue;
    float s=(B.z-a)/(b-a);if(s>=best)continue;
    vec3 X=M+s*(P-M);float h=X.y,u=dot(t,X.xz);vec4 S=uRS[i],O=uRO[i];
    bool tl=u>S.z&&u<S.w;float hm=tl?2.21:.89;
    if(h<0.||h>hm||u<S.x||u>S.y)continue;
    best=s;vec3 col=h<.1?uRP:(h<.85||tl)?uRF*(.82+.18*smoothstep(.1,.4,h)):uRT;
    if(!tl&&u>O.x&&u<O.y&&h>.16&&h<.84)col=uRP*.3;
    float e=min(min(u-S.x,S.y-u),hm-h),w=.04+.18*(s-1.);
    res=vec4(col,smoothstep(-.3*w,w,e)*(.72-.47*smoothstep(.15,1.,h)));}
  res.a*=fd;return res;}
`;

export async function mount(canvas,{onFail,maxDpr=1.75,wheel='active',extra=null,room:roomOn=true,floor:floorOn=true,taps=true,keyDir=null,azLim=null,tone=null,cache:useCache=false,quality='auto',fitPortrait,window:winOn=true,halos=true,pad=false}={}){
  /* Арко: keyDir свет из окна, floor:false пол строит страница, taps:false без смены ракурса двойным тапом, frame(b) рамка кадра и света под всю комнату.
     fitPortrait: false выключает портретное кадрирование, число задаёт долю высоты, {h,w} обе доли. Без него портрет работает, пока страница не задала frame().
     window:false без пятна света от окна, halos:false без ореолов ленты вечером */
  const KD=keyDir||KEY_DIR;
  const PF=fitPortrait===false||fitPortrait===0?null:typeof fitPortrait==='number'?{h:fitPortrait,w:PORTRAIT.w}:fitPortrait&&typeof fitPortrait==='object'?{...PORTRAIT,...fitPortrait}:PORTRAIT,PF_SET=fitPortrait!==undefined;
  let T,renderer;
  /* уровень качества: на слабых телефонах без карты теней, окружение и тонмаппинг остаются */
  const nav=navigator,LOW=quality==='low'||(quality!=='high'&&((nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4)||document.documentElement.classList.contains('flat')));
  try{T=await import(THREE_URL);renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  /* таблицы запечённого AO: 3 КБ. Если не загрузились, кухня рисуется как в A */
  /* дуб: oak.webp 1024×1024, бесшовный (scripts/gen_oak.py). Если не загрузился, дерево рисуется канвасом, как раньше */
  const ldr=new T.TextureLoader(),ld=n=>ldr.loadAsync(new URL(n,import.meta.url).href).catch(()=>null);
  let[tAOL,tOak]=await Promise.all([ld('./ao.png'),ld('./oak.webp')]);
  if(tAOL){tAOL.flipY=false;tAOL.colorSpace=T.NoColorSpace;tAOL.generateMipmaps=false;tAOL.minFilter=tAOL.magFilter=T.LinearFilter;tAOL.needsUpdate=true}
  const R=rng(5),phone=Math.min(innerWidth,innerHeight)<700;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,LOW?Math.min(maxDpr,1.3):maxDpr));renderer.setClearColor(0,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=EXPOSURE;renderer.outputColorSpace=T.SRGBColorSpace;
  /* тени от ключевого света: мягкий PCF, карта обновляется только когда кухня меняется, а не на каждый кадр */
  const SHADOWS=!LOW;let FOLD=LOW; /* FOLD: лак в самой отделке, без второго слоя (слабый уровень и провал пробного кадра) */
  if(SHADOWS){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false}
  canvas.dataset.q=LOW?'low':'high'; /* уровень качества виден снаружи: для проверки */
  const shDirty=()=>{if(SHADOWS)renderer.shadowMap.needsUpdate=true};
  let padEl=null; /* кружок-джойстик, см. жесты */
  canvas.style.touchAction='pan-y';canvas.style.userSelect='none';canvas.style.webkitUserSelect='none';canvas.style.cursor='grab';
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(FOV,1,.2,80),tanH=Math.tan(FOV*Math.PI/360);

  /* окружение: фотостудия. Тёплая комната, большой софтбокс под потолком и узкие стрип-боксы:
     на эмали и глянце они дают мягкие длинные блики, как на фото крашеных фасадов */
  const envS=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
  const panel=(hex,k,sx,sy,sz,x,y,z,ry=0)=>{const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(k),side:T.DoubleSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.y=ry;envS.add(m)};
  panel('#8a8178',.5,40,40,40,0,0,0);               /* стены, пол и потолок студии */
  panel('#a39a90',.62,40,.1,40,0,-4,0);             /* светлый пол-циклорама: фасады снизу не проваливаются в черноту */
  panel('#fff4e6',3.4,12,.1,7,0,12,0);              /* верхний софтбокс: столешница и верх */
  panel('#fff1dd',9,.1,8,3,14,6,10,-.6);            /* ключевой бокс справа спереди, тёплый, как ключевой свет */
  /* высокие стрип-боксы до самого пола: при взгляде сверху фасад отражает низ, туда и ставим полосу */
  panel('#e8eef8',15,.1,16,1.3,-8,1,12,.6);         /* слева спереди: полоса на фасадах стены А */
  panel('#eef2f8',12,.1,16,1.3,12,1,-8,-.95);       /* справа сзади: полоса на фасадах стены Б */
  panel('#f3efe8',6,.1,3,9,-14,9,-6,.5);            /* сзади слева сверху: блик на столешнице */
  panel('#ffe7cc',1.4,16,6,.1,0,3,19);              /* тёплая стена за камерой */
  const pm=new T.PMREMGenerator(renderer),env=pm.fromScene(envS,.02).texture;pm.dispose();
  envS.traverse(o=>o.material&&o.material.dispose());bx.dispose();
  scene.environment=env;scene.environmentIntensity=ENV;
  const key=new T.DirectionalLight(0xffe6bc,KEY);key.position.set(KD[0]*9,KD[1]*9,KD[2]*9);scene.add(key);scene.add(key.target);
  if(SHADOWS){key.castShadow=true;const s=key.shadow;s.mapSize.set(phone?1024:2048,phone?1024:2048);s.radius=phone?3:4;s.bias=-.0004;s.normalBias=.006}
  const fill=new T.DirectionalLight(0xd6e2f4,FILL);fill.position.set(-4,3,3);scene.add(fill);
  /* вечер: тёплая лампа под верхними шкафами, днём выключена (число источников не меняется, шейдеры не пересобираются) */
  const lamp=new T.PointLight(0xffa458,0,4,2);lamp.position.set(1.2,1.25,.45);if(!LOW)scene.add(lamp); /* на слабых вечер держится на свечении ленты, как раньше */
  /* студийный «верхний свет» спереди: свет спадает к краям и к полу, на эмали мягкое пятно блика */
  const hero=new T.PointLight(0xfff0de,HERO,0,2);if(!LOW)scene.add(hero); /* на слабых без него: один источник меньше в каждом пикселе */

  /* процедурные текстуры: светлая основа, цвет даёт материал */
  const tex=c=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
  const tWhite=tex(cv(4,4,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)}));
  /* дерево: волокна вдоль v. UV фасадов и столешниц в метрах, один тайл на 1 м */
  const tWood=tOak?(tOak.wrapS=tOak.wrapT=T.RepeatWrapping,tOak.colorSpace=T.SRGBColorSpace,tOak.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy()),tOak.needsUpdate=true,tOak):tex(cv(256,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);
    for(let i=0;i<10;i++){g.fillStyle='#7a5a3c';g.globalAlpha=.03+R()*.07;g.fillRect(R()*w,0,10+R()*50,h)}
    for(let i=0;i<120;i++){const x=R()*w,a=1+R()*5,f=.004+R()*.01,ph=R()*7;g.strokeStyle='#5a3c22';g.globalAlpha=.05+R()*.2;g.lineWidth=.5+R()*1.8;g.beginPath();
      for(let y=0;y<=h;y+=16){const xx=x+Math.sin(y*f+ph)*a;y?g.lineTo(xx,y):g.moveTo(xx,y)}g.stroke()}g.globalAlpha=1}));
  if(!tOak)tWood.repeat.set(1/.6,1/.75); /* канвас был натянут на один фасад: UV теперь в метрах, масштаб прежний */
  /* окно: мягкий проём с крестом рамы, края размыты накоплением (без ctx.filter, его нет в Safari) */
  const tWin=new T.CanvasTexture(cv(128,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const N=14;g.fillStyle='#fff';
    for(const[x0,y0,x1,y1]of[[.12,.1,.48,.48],[.52,.1,.88,.48],[.12,.52,.48,.9],[.52,.52,.88,.9]])for(let i=0;i<N;i++){const k=(i-N/2)*.012;g.globalAlpha=1/N;g.fillRect((x0+k)*w,(y0+k)*h,(x1-x0-2*k)*w,(y1-y0-2*k)*h)}g.globalAlpha=1}));
  const tVein=tex(cv(512,512,(g,w,h)=>{g.fillStyle='#ececec';g.fillRect(0,0,w,h);
    for(let i=0;i<50;i++){const x=R()*w,y=R()*h,r=40+R()*110,gr=g.createRadialGradient(x,y,0,x,y,r),c=R()<.5?'255,255,255':'120,120,125';
      gr.addColorStop(0,`rgba(${c},.1)`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
    g.lineCap='round';
    for(let i=0;i<16;i++){const p=[];let x=R()*w,y=R()*h,a=R()*TAU;for(let s=0;s<40;s++){p.push(x,y);a+=(R()-.5)*.7;x+=Math.cos(a)*14;y+=Math.sin(a)*14}
      g.strokeStyle=R()<.3?'#fff':'#6f6f76';g.globalAlpha=.12+R()*.3;g.lineWidth=.6+R()*R()*3;
      for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.beginPath();for(let s=0;s<p.length;s+=2)s?g.lineTo(p[s]+ox,p[s+1]+oy):g.moveTo(p[s]+ox,p[s+1]+oy);g.stroke()}}
    g.globalAlpha=1}));
  const tSpeck=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#e9e9e9';g.fillRect(0,0,w,h);
    for(let i=0;i<2600;i++){g.fillStyle=R()<.6?'#55555a':'#fff';g.globalAlpha=.25+R()*.45;g.beginPath();g.arc(R()*w,R()*h,.4+R()*R()*1.6,0,7);g.fill()}g.globalAlpha=1}));
  tVein.repeat.set(1/1.5,1/1.5);tSpeck.repeat.set(1/.45,1/.45);
  /* фартук-плитка «пэчворк»: квадраты 15 см с серо-синим узором, затирка светлая */
  const tTile=tex(cv(256,256,(g,w)=>{const s=w/4;g.fillStyle='#d9d9d6';g.fillRect(0,0,w,w);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*s,y=j*s,v=(i*3+j*5)%4;g.fillStyle='#f4f3ef';g.fillRect(x+2,y+2,s-4,s-4);
      g.strokeStyle=g.fillStyle=['#55606c','#7b8794','#3f4852','#97a1aa'][v];g.lineWidth=3;
      g.beginPath();g.moveTo(x+s/2,y+6);g.lineTo(x+s-6,y+s/2);g.lineTo(x+s/2,y+s-6);g.lineTo(x+6,y+s/2);g.closePath();v&1?g.stroke():g.fill();
      g.fillStyle='#f4f3ef';g.beginPath();g.arc(x+s/2,y+s/2,s*.16,0,7);g.fill();
      g.fillStyle=g.strokeStyle;for(const[cx,cy]of[[x+2,y+2],[x+s-2,y+2],[x+2,y+s-2],[x+s-2,y+s-2]]){g.beginPath();g.arc(cx,cy,s*.13,0,7);g.fill()}}}));
  tTile.repeat.set(1/.6,1/.6);
  /* маски свечения: вертикальная (свет сверху вниз) и круглая */
  const tGlow=new T.CanvasTexture(cv(8,128,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}));
  const tRad=new T.CanvasTexture(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const tBlob=new T.CanvasTexture(cv(128,128,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#555');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  /* затемнение в стыке столешницы и фартука: снизу плотно, вверх тает */
  const tAO=new T.CanvasTexture(cv(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#000');gr.addColorStop(.55,'#2a2a2a');gr.addColorStop(1,'#fff');g.fillStyle=gr;g.fillRect(0,0,w,h)}));
  /* пол: полированная плита, лёгкие облака в цвете и шероховатости. Ложится вторым набором UV в метрах */
  const tFloor=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);
    for(let i=0;i<70;i++){const x=R()*w,y=R()*h,r=20+R()*70,gr=g.createRadialGradient(x,y,0,x,y,r),c=R()<.5?'255,255,255':'200,200,200';
      gr.addColorStop(0,`rgba(${c},.22)`);gr.addColorStop(1,`rgba(${c},0)`);
      for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(ox,oy);g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}}}));
  const tUnder=new T.CanvasTexture(cv(4,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#7a7a7a');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h)}));
  tFloor.colorSpace=T.NoColorSpace;tFloor.channel=1;tFloor.repeat.set(1/1.6,1/1.6);

  /* общая геометрия: единичные заготовки, размеры через scale */
  const cut=skip=>{const g=new T.BoxGeometry(1,1,1),ix=g.index.array,out=[];for(let f=0;f<6;f++)if(!skip.includes(f))for(let i=0;i<6;i++)out.push(ix[f*6+i]);g.setIndex(out);return g};
  const gBox=new T.BoxGeometry(1,1,1),gOpen=cut([4]),gOpenLow=cut([4,2]),gBowl=cut([2]),gCyl=new T.CylinderGeometry(1,1,1,24);
  const gRing=new T.RingGeometry(.72,1,32);gRing.rotateX(-Math.PI/2);
  const gTor=new T.TorusGeometry(1,.07,8,28);gTor.rotateX(Math.PI/2);
  const gBlob=new T.PlaneGeometry(1,1);gBlob.rotateX(-Math.PI/2);
  const gPlane=new T.PlaneGeometry(1,1),gSph=new T.SphereGeometry(1,16,12),gCone=new T.CylinderGeometry(.35,1,1,24,1,true);
  const shared=[gBox,gOpen,gOpenLow,gBowl,gCyl,gRing,gTor,gBlob,gPlane,gSph,gCone];

  /* фасад со скруглённой кромкой: на ребре ловится блик. Кешируется по размеру, одинаковые двери делят геометрию.
     UV в метрах (шпон одного масштаба на фасадах и столешнице), vr: один из четырёх сдвигов, чтобы соседние двери не повторяли рисунок */
  const rbs=new Map(),VR=[[0,0],[.37,.21],[.71,.53],[.19,.79]];
  function rbox(w,h,d,vr=0){const k=w.toFixed(4)+'|'+h.toFixed(4)+'|'+d.toFixed(4)+'|'+vr;let g=rbs.get(k);if(g)return g;
    const r=Math.min(EDGE,w/5,h/5,d/4),a=w/2-r,b=h/2-r,s=new T.Shape();
    s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);
    g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:1});
    g.translate(0,0,-(d-2*r)/2);
    const p=g.attributes.position,uv=g.attributes.uv,o=VR[vr&3];for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)+w/2+o[0],p.getY(i)+h/2+o[1]);
    rbs.set(k,g);return g}
  let vrN=0; /* счётчик вариантов шпона, сбрасывается на каждую сборку */

  /* материалы. clearcoat и map всегда заданы, чтобы смена отделки не пересобирала шейдер */
  tWood.repeat.set(2.1,1.15);const mFac=new T.MeshPhysicalMaterial({color:'#e9e4da',map:tWhite,roughness:.6,clearcoat:LOW?0:.001,clearcoatRoughness:.3});
  const mUp=new T.MeshPhysicalMaterial({color:'#e9e4da',map:tWhite,roughness:.6,clearcoat:LOW?0:.001,clearcoatRoughness:.3});
  const mTop=new T.MeshPhysicalMaterial({color:'#d9d4cb',map:tWhite,roughness:.5,clearcoat:LOW?0:.001,clearcoatRoughness:.2});
  const mCarc=new T.MeshStandardMaterial({color:COL.carcass,roughness:.85,side:T.DoubleSide});
  const mPlinth=new T.MeshStandardMaterial({color:COL.plinth,roughness:.8});
  const mMetal=new T.MeshStandardMaterial({color:COL.metal,metalness:1,roughness:.32});
  const mSteel=new T.MeshStandardMaterial({color:COL.steel,metalness:1,roughness:.3,side:T.DoubleSide});
  const ovenTrim=new T.MeshStandardMaterial({color:'#3e3935',metalness:.55,roughness:.27})
  const ovenWindow=new T.MeshStandardMaterial({color:'#272220',metalness:.19,roughness:.17})
  const mGlass=new T.MeshStandardMaterial({color:COL.glass,roughness:.05});
  const mRing=new T.MeshBasicMaterial({color:'#4a4a4c',polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mApron=new T.MeshStandardMaterial({color:COL.apron,map:tWhite,roughness:.3});
  /* техника в колоннах: стиральная машина, холодильник, корпус микроволновки */
  const mApp=new T.MeshStandardMaterial({color:'#f2f2f0',roughness:.22});
  const mWall=new T.MeshStandardMaterial({color:COL.wall,roughness:.95,alphaMap:null,transparent:false});
  const mFloor=new T.MeshStandardMaterial({color:COL.floor,map:tFloor,roughnessMap:tFloor,roughness:.5,envMapIntensity:.9,alphaMap:null,transparent:false});
  if(tone){if(tone.wall)mWall.color.set(tone.wall);if(tone.floor)mFloor.color.set(tone.floor)}
  const mSeat=new T.MeshStandardMaterial({color:COL.seat,roughness:.6});
  const blobM=op=>new T.MeshBasicMaterial({color:COL.shade,alphaMap:tBlob,transparent:true,opacity:op,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mShade=blobM(SHADE),mHalo=blobM(HALO);
  /* швы: тёмная подложка за каждым фасадом видна только в зазоре, при открытых дверцах гаснет */
  const mSeam=new T.MeshBasicMaterial({color:'#0d0a08',transparent:true,opacity:SEAM,depthWrite:false});
  const mUnder=new T.MeshBasicMaterial({color:COL.shade,alphaMap:tUnder,transparent:true,opacity:UNDER,depthWrite:false,toneMapped:false});
  const mAO=new T.MeshBasicMaterial({color:COL.shade,alphaMap:tAO,transparent:true,opacity:.42,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  /* тень под нижней кромкой фасадов на цоколе: цоколь утоплен, сверху его накрывают двери */
  const mToe=new T.MeshBasicMaterial({color:'#000',alphaMap:tUnder,transparent:true,opacity:.55,depthWrite:false,toneMapped:false});
  /* пятно света от окна на полу и стене: аддитивное, днём, гаснет вечером и пока кухня не собрана */
  const winA={map:tWin,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4};
  const mWinF=new T.MeshBasicMaterial({color:'#ffe9c8',...winA}),mWinW=new T.MeshBasicMaterial({color:'#ffedd2',...winA});
  let winK=1;
  /* вечер: подсветка под верхними шкафами, лампы над островом. Свечение аддитивное, днём прозрачное */
  const add={transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false};
  const mGlowA=new T.MeshBasicMaterial({color:'#ffb35e',map:tGlow,side:T.DoubleSide,...add}),mGlowT=new T.MeshBasicMaterial({color:'#ffb35e',map:tGlow,...add});
  const mPool=new T.MeshBasicMaterial({color:'#ffa850',map:tRad,...add}),mSprite=new T.SpriteMaterial({color:'#ffc27a',map:tRad,...add});
  /* ореолы вокруг ленты: вытянутые спрайты вдоль неё, вечером. И широкий мягкий ореол вокруг ламп над островом */
  const mLedH=new T.SpriteMaterial({color:'#ffb867',map:tRad,...add}),mLampH=new T.SpriteMaterial({color:'#ffb060',map:tRad,...add});
  const mStrip=new T.MeshBasicMaterial({color:'#cfcac0',toneMapped:false}),mBulb=new T.MeshBasicMaterial({color:'#e6dfd2',toneMapped:false});
  const cStrip=[new T.Color('#cfcac0'),new T.Color('#fff2d8')],cBulb=[new T.Color('#e6dfd2'),new T.Color('#fff4dc')];
  const mLamp=new T.MeshStandardMaterial({color:'#24211e',roughness:.45,metalness:.35,side:T.DoubleSide});
  /* мелочи, чтобы кухня была жилой */
  const mPot=new T.MeshStandardMaterial({color:'#483427',roughness:.78}),mLeaf=new T.MeshStandardMaterial({color:'#72663c',roughness:.7});
  const mBoard=new T.MeshStandardMaterial({color:'#996736',map:tWood,roughness:.6}),mKettle=new T.MeshStandardMaterial({color:'#2c2c2d',metalness:.5,roughness:.35});
  const mFruit=new T.MeshStandardMaterial({color:'#e58a2c',roughness:.45});
  /* пенал: та же отделка, что у фасадов, но без тени от свеса столешницы (над ним столешницы нет) */
  const mFacT=mFac.clone();
  const syncT=()=>{if(cfg&&cfg.tall){mFacT.map=cfg.tall.finish==='wood'?tWood:tWhite;return} /* свой цвет колонн: идёт своим шагом в matStep */
    mFacT.color.copy(mFac.color);mFacT.roughness=mFac.roughness;mFacT.clearcoat=mFac.clearcoat;mFacT.clearcoatRoughness=mFac.clearcoatRoughness;mFacT.map=mFac.map};
  /* общие uniform-ы запечённого света: значения меняются на лету, шейдеры не пересобираются */
  const V2=()=>new T.Vector2(99,99),V3=()=>new T.Vector3();
  const AOU={uAOT:{value:tAOL||tWhite},uAOk:{value:0},uAODir:{value:SHADOWS?AO_K.dir:AO_K.dirLow},uOpen:{value:0},
    uCL:{value:[V2(),V2(),V2()]},uCU:{value:[V2(),V2(),V2()]},uWr:{value:new T.Vector4()},uWm:{value:new T.Vector4()},
    uFP:{value:V3()},uFC:{value:V3()},
    uRK:{value:0},uRN:{value:0},uRB:{value:[0,1,2,3].map(()=>new T.Vector4())},uRS:{value:[0,1,2,3].map(()=>new T.Vector4())},uRO:{value:[0,1,2,3].map(()=>new T.Vector4(99,99,0,0))},
    uRC:{value:new T.Vector4(0,0,1,1)},uRF:{value:V3()},uRP:{value:V3()},uRT:{value:V3()}};
  /* kind: 0 низ (фасады, цоколь), 1 верхние фасады, 2 столешница, 3 фартук, 4 стены, 5 пол, 6 пенал */
    // Light projected through the window, in room coordinates.
  const twigs=new T.CanvasTexture(cv(1024,768,(g,w,h)=>{
    g.fillStyle='white';g.fillRect(0,0,w,h)
    const r=rng(182),stem=(x,y,a,l,d)=>{
      const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l
      g.strokeStyle='rgba(8,3,0,.81)';g.lineWidth=.85+d*1.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)*.5+r()*14,(y+v)*.5,u,v);g.stroke()
      if(d>0){stem(u,v,a+(r()-.53)*.48,l*.86,d-1);stem(u,v,a+(r()>.5?1:-1)*(.35+r()*.68),l*(.52+.28*r()),d-1)}
      else{g.fillStyle='rgba(16,6,0,.68)';g.beginPath();g.ellipse(u,v,4+r()*4,11+r()*8,a+1.4,0,TAU);g.fill()}
    }
    stem(60,592,-.95,122,7);stem(-70,475,-.53,125,6);stem(989,-46,2.1,95,5)
    g.filter='blur(3px)';g.drawImage(g.canvas,0,0);g.filter='none'
  }))
  const daylight={value:1}
  const litSurface=`
    vec3 wp=(-vViewPosition)*mat3(viewMatrix)+cameraPosition;
    float x=wp.x-1.42*wp.z;
    float y=wp.y-.32*wp.x-.08*wp.z;
    float sun=smoothstep(-.58,-.38,y)*(1.-smoothstep(1.16,1.29,y))*smoothstep(-1.6,-1.47,x)*(1.-smoothstep(3.28,3.44,x));
    sun*=.33+.67*smoothstep(.012,.061,abs(x-1.07));
    vec2 leafUV=vec2((x+.62)/4.3,(wp.y-.14*wp.z)/3.);
    sun*=.23+.77*texture2D(uBranches,clamp(leafUV,.0,1.)).r;
    float led=exp(-5.*abs(wp.y-1.45))*smoothstep(.0,.13,wp.x)*(1.-smoothstep(.05,.62,wp.z));
    vec3 base=diffuseColor.rgb;
    outgoingLight*=mix(vec3(1.,.94,.91),vec3(.68,.615,.54),uDay);
    outgoingLight+=base*vec3(1.,.76,.56)*sun*.58*uDay;
    if(uK==3.||uK==2.)outgoingLight+=vec3(1.,.52,.23)*(.07+base)*led*(.95-.61*uDay);
    if(uK==0.||uK==1.||uK==6.||uK==7.){
      float bounce=.58+.44*smoothstep(-.25,2.6,wp.x)+.11*sin(5.*wp.x+wp.y);
      float satin=.075*exp(-2.*abs(wp.x+wp.y*.29-2.53));
      float tooth=fract(sin(dot(floor(wp.xy*560.),vec2(12.989,78.233)))*4375.5);
      outgoingLight*=bounce*(.946+.106*tooth);
      outgoingLight+=satin*(base+.055)*vec3(1.,.84,.65)*(.6+.4*uDay);
      outgoingLight*=.88+.12*smoothstep(.04,.31,wp.y);
      if(uK==7.)outgoingLight*=.47+.48*smoothstep(.03,.61,wp.z);
    }
    if(uK==4.)outgoingLight*=.64+.24*smoothstep(0.,3.2,wp.x);
    if(uK==5.){
      float board=wp.x*6.;
      float grain=sin(wp.x*560.+1.8*sin(wp.z*2.+wp.x*32.));
      outgoingLight*=.95+.026*grain+.07*sin(floor(board)*83.);
      outgoingLight*=.76+.24*smoothstep(0.,.012,fract(board));
    }
  `;

  const aoMat=(m,kind)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,AOU);s.uniforms.uK={value:kind};s.uniforms.uBranches={value:twigs};s.uniforms.uDay=daylight;
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+AO_FP+(kind===5?RF_FP:'')).replace('#include <aomap_fragment>',AO_F)
        .replace('#include <opaque_fragment>',litSurface+(kind===5?'if(uRK>0.){vec4 rf=aRefl((-vViewPosition)*mat3(viewMatrix)+cameraPosition);outgoingLight=mix(outgoingLight,rf.rgb,rf.a);}\n#include <opaque_fragment>':'#include <opaque_fragment>'))};
    m.customProgramCacheKey=()=>'a2ao'+(kind===5?'f':'')};
  aoMat(mFac,0);aoMat(mPlinth,0);aoMat(mUp,1);aoMat(mTop,2);aoMat(mApron,3);aoMat(mWall,4);aoMat(mFloor,5);aoMat(mFacT,6);aoMat(mCarc,7);
  const mats=[ovenTrim,ovenWindow,mFac,mFacT,mUp,mTop,mCarc,mPlinth,mMetal,mSteel,mGlass,mRing,mApron,mApp,mWall,mFloor,mSeat,mShade,mHalo,mGlowA,mGlowT,mPool,mSprite,mStrip,mBulb,mLamp,mPot,mLeaf,mBoard,mKettle,mFruit,mSeam,mAO,mUnder,mToe,mWinF,mWinW,mLedH,mLampH];
  /* что не отбрасывает и не принимает тень и не попадает в запечённую контактную тень */
  const FLAT=new Set([mUnder,mShade,mHalo,mGlowA,mGlowT,mPool,mSprite,mStrip,mBulb,mRing,mSeam,mAO,mWall,mFloor,mToe,mWinF,mWinW,mLedH,mLampH]);

  /* контактная тень, как в студийном рендере: сверху рисуем, насколько низко над полом каждая поверхность
     (смешивание MAX, побеждает самая низкая), потом размываем узко и широко и кладём текстурой на пол.
     Считается один раз на сборку кухни */
  const CS_RES=LOW?256:512;
  const rtOpt={type:T.UnsignedByteType,depthBuffer:false};
  const csA=new T.WebGLRenderTarget(CS_RES,CS_RES,rtOpt),csB=csA.clone(),csC=csA.clone();
  const bakeS=new T.Scene(),bakeCam=new T.OrthographicCamera(-1,1,1,-1,.1,20);bakeCam.up.set(0,0,-1);
  bakeS.overrideMaterial=new T.ShaderMaterial({uniforms:{H:{value:.5}},side:T.DoubleSide,depthTest:false,depthWrite:false,
    blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    vertexShader:'varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform float H;varying float vY;void main(){float a=1.-clamp(vY/H,0.,1.);gl_FragColor=vec4(a*a*a,a*a,0.,1.);}'});
  const quadS=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1),quadG=new T.PlaneGeometry(2,2);
  const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blurM=new T.ShaderMaterial({uniforms:{t:{value:null},d:{value:new T.Vector2()}},vertexShader:VS,depthTest:false,depthWrite:false,
    fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 vUv;void main(){vec4 s=texture2D(t,vUv)*.227027;'+
      's+=(texture2D(t,vUv+d*1.384615)+texture2D(t,vUv-d*1.384615))*.316216;s+=(texture2D(t,vUv+d*3.230769)+texture2D(t,vUv-d*3.230769))*.07027;gl_FragColor=s;}'});
  /* итог: узкая плотная тень у самого цоколя плюс широкая мягкая */
  const mixM=new T.ShaderMaterial({uniforms:{a:{value:null},b:{value:null}},vertexShader:VS,depthTest:false,depthWrite:false,
    fragmentShader:'uniform sampler2D a,b;varying vec2 vUv;void main(){float t=texture2D(a,vUv).r,w=texture2D(b,vUv).g;'+
      'vec2 e=smoothstep(0.,.06,vUv)*smoothstep(0.,.06,1.-vUv);float v=1.-(1.-t*.85)*(1.-w*.62);gl_FragColor=vec4(vec3(v*e.x*e.y),1.);}'});
  const quad=new T.Mesh(quadG,blurM);quad.frustumCulled=false;quadS.add(quad);
  const pass=(mat,to)=>{quad.material=mat;renderer.setRenderTarget(to);renderer.render(quadS,quadCam)};
  const blur=(from,via,to,m,sx,sz)=>{blurM.uniforms.t.value=from.texture;blurM.uniforms.d.value.set(m/sx,0);pass(blurM,via);
    blurM.uniforms.t.value=via.texture;blurM.uniforms.d.value.set(0,m/sz);pass(blurM,to)};
  const csMats=[];

  /* глянцевый пол: зеркальный проход в пониженном разрешении, размытый и тающий к краям. Только на сильных устройствах.
     Пол, тени на полу и сама плоскость лежат в слое 1: основная камера их видит, зеркальная нет */
  let REFL=SHADOWS;const RF=phone?.25:.3,rfClip=[new T.Plane(new T.Vector3(0,-1,0),Y_TOP+.004)];
  const hf=renderer.extensions.has('EXT_color_buffer_float')||renderer.extensions.has('EXT_color_buffer_half_float');
  const rfRT=new T.WebGLRenderTarget(2,2,{type:hf?T.HalfFloatType:T.UnsignedByteType}),rfCam=new T.PerspectiveCamera(),rfTM=new T.Matrix4();
  const rfM=new T.ShaderMaterial({uniforms:{t:{value:rfRT.texture},tm:{value:rfTM},k:{value:REFL_K},px:{value:new T.Vector2(.002,.002)}},transparent:true,depthWrite:false,
    vertexShader:'uniform mat4 tm;varying vec4 vP;varying vec2 vUv;void main(){vUv=uv;vP=tm*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform sampler2D t;uniform float k;uniform vec2 px;varying vec4 vP;varying vec2 vUv;vec2 u;'+
      'vec4 s(vec2 o){vec4 v=texture2D(t,u+o*px);return vec4(min(v.rgb,vec3(.9*v.a)),v.a);}'+ /* яркий блик не размазывается крестиком */
      'void main(){u=vP.xy/vP.w;vec4 c=s(vec2(0.))*.12+(s(vec2(.8,0.))+s(vec2(-.8,0.))+s(vec2(0.,.8))+s(vec2(0.,-.8)))*.1+(s(vec2(.85,.85))+s(vec2(-.85,.85))+s(vec2(.85,-.85))+s(vec2(-.85,-.85)))*.07'+
      '+(s(vec2(1.7,0.))+s(vec2(-1.7,0.))+s(vec2(0.,1.7))+s(vec2(0.,-1.7)))*.05;'+
      'float f=1.-smoothstep(.25,1.,length((vUv-.5)*2.));gl_FragColor=vec4(c.rgb/max(c.a,.02),c.a*k*f);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'});
  const rfP=new T.Mesh(new T.PlaneGeometry(1,1),rfM);rfP.rotation.x=-Math.PI/2;rfP.position.y=.0015;rfP.renderOrder=1;rfP.layers.set(1);rfP.visible=REFL;scene.add(rfP);
  cam.layers.enable(1);
  function reflect(){const p=cam.position;if(p.y<.05){rfP.visible=false;return}rfP.visible=true;
    cam.updateMatrixWorld();const e=cam.matrixWorld.elements;
    rfCam.position.set(p.x,-p.y,p.z);rfCam.up.set(e[4],-e[5],e[6]);rfCam.lookAt(p.x-e[8],-p.y+e[9],p.z-e[10]);
    rfCam.projectionMatrix.copy(cam.projectionMatrix);rfCam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);rfCam.updateMatrixWorld();
    rfTM.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rfCam.projectionMatrix).multiply(rfCam.matrixWorldInverse).multiply(rfP.matrixWorld);
    if(ex&&ex.refl)ex.refl(true);const prt=renderer.getRenderTarget();renderer.setRenderTarget(rfRT);renderer.clippingPlanes=rfClip;renderer.clear();renderer.render(scene,rfCam);renderer.clippingPlanes=[];renderer.setRenderTarget(prt);if(ex&&ex.refl)ex.refl(false)}
  const rfSize=()=>{const v=renderer.getDrawingBufferSize(new T.Vector2()),w=Math.max(2,v.x*RF|0),h=Math.max(2,v.y*RF|0);rfRT.setSize(w,h);rfM.uniforms.px.value.set(1.5/w,1.5/h)};
  function bakeContact(b){const M=.75,x0=b[0]-M,x1=b[3]+M,z0=b[2]-M,z1=b[5]+M,sx=x1-x0,sz=z1-z0;
    /* кухня на миг собирается целиком и с закрытыми дверцами */
    for(const it of items){it.o.visible=true;if(it.m)it.o.position.y=0;else it.o.scale.y=1}
    for(const d of doors)d.piv.rotation.y=0;for(const s of slides)s.g.position.z=s.z;
    const hid=[];kit.traverse(o=>{if((o.isMesh||o.isSprite)&&o.visible&&FLAT.has(o.material)){o.visible=false;hid.push(o)}});
    tightBoxes();
    const pc=renderer.getClearColor(new T.Color()),pa=renderer.getClearAlpha(),prt=renderer.getRenderTarget(),ptm=renderer.toneMapping,pse=renderer.shadowMap.enabled;
    renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false;renderer.setClearColor(0,1);
    Object.assign(bakeCam,{left:-sx/2,right:sx/2,top:sz/2,bottom:-sz/2});bakeCam.position.set((x0+x1)/2,10,(z0+z1)/2);bakeCam.lookAt((x0+x1)/2,0,(z0+z1)/2);bakeCam.updateProjectionMatrix();
    const par=kit.parent;bakeS.add(kit);renderer.setRenderTarget(csA);renderer.clear();renderer.render(bakeS,bakeCam);par.add(kit);
    blur(csA,csB,csA,.012,sx,sz);                       /* узкая: у цоколя */
    blur(csA,csB,csC,.05,sx,sz);blur(csC,csB,csC,.11,sx,sz); /* широкая: мягкий ореол */
    const out=new T.WebGLRenderTarget(CS_RES,CS_RES,rtOpt);mixM.uniforms.a.value=csA.texture;mixM.uniforms.b.value=csC.texture;pass(mixM,out);
    renderer.setRenderTarget(prt);renderer.setClearColor(pc,pa);renderer.toneMapping=ptm;renderer.shadowMap.enabled=pse;
    for(const o of hid)o.visible=true;
    const m=new T.MeshBasicMaterial({color:COL.shade,alphaMap:out.texture,transparent:true,opacity:0,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
    m.userData.rt=out;csMats.push(m);FLAT.add(m);
    const pl=new T.Mesh(new T.PlaneGeometry(sx,sz),m);pl.layers.set(1);tmp.push(pl.geometry);pl.rotation.x=-Math.PI/2;pl.position.set((x0+x1)/2,.003,(z0+z1)/2);pl.renderOrder=3;kit.add(pl);
    return m}

  /* плотный силуэт для портрета: до 5 коробок (стороны кухни и остров) по настоящим мешам, без теней и свечения.
     Хранятся плоским массивом из 30 чисел, чтобы плавно перетекать при смене кухни, как рамка b */
  const NB=5,_b3=new T.Box3(),_g3=new T.Box3();let tbox=null;
  function tightBoxes(){kit.updateMatrixWorld(true);const out=[];
    for(const c of kit.children){if(c.isMesh)continue;_b3.makeEmpty();
      c.traverse(m=>{if(!m.isMesh||!m.visible||FLAT.has(m.material))return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();_g3.copy(g.boundingBox).applyMatrix4(m.matrixWorld);_b3.union(_g3)});
      if(!_b3.isEmpty())out.push([_b3.min.x,_b3.min.y,_b3.min.z,_b3.max.x,_b3.max.y,_b3.max.z])}
    if(!out.length){tbox=null;return}
    while(out.length<NB)out.push(out[0]);tbox=out.slice(0,NB).flat()}
  let kbox=[0,0,0,3,2.2,.6],fbox=null,lbox=null,mz=0;
  let cfg=null,sKey='',kit=null,kitCS=null,tmp=[],doors=[],slides=[],items=[],glows=[],eye={p:[1.5,EYE_H,1.8],yaw:0};
    function lathe(parent,mat,x,y,z,profile){
    const geo=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),32)
    tmp.push(geo);return put(parent,geo,mat,1,1,1,x,y,z)
  }
  function tap(parent,x){
    const y=Y_TOP,z=.078
    const curve=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(0,.24,0),
      new T.Vector3(0,.322,.03),new T.Vector3(0,.35,.091),new T.Vector3(0,.32,.153),new T.Vector3(0,.235,.18)])
    const arch=new T.TubeGeometry(curve,36,.012,12,false)
    tmp.push(arch);put(parent,arch,mMetal,1,1,1,x,y,z)
    put(parent,gCyl,mMetal,.023,.009,.023,x,y+.005,z)
    put(parent,gCyl,mMetal,.016,.096,.016,x,y+.05,z)
    put(parent,gCyl,mMetal,.014,.026,.014,x,y+.229,z+.18)
    put(parent,gCyl,mMetal,.012,.075,.012,x+.034,y+.056,z).rotation.z=Math.PI/2
    put(parent,gCyl,mMetal,.004,.094,.004,x+.067,y+.1,z)
  }
  function objects(parent,free){
    if(!free.length)return
    const x=free[0].x+free[0].w*.39,y=Y_TOP,z=.285
    lathe(parent,mPot,x,y,z,[[0,0],[.07,0],[.087,.015],[.106,.075],[.111,.14],[.098,.193],[.048,.23],[.04,.257],[.04,.28],[.033,.28],[.03,.22],[0,.17]])
    const r=rng(83)
    const twig=(a,b,width)=>{
      const mid=a.clone().lerp(b,.5),v=b.clone().sub(a)
      const obj=put(parent,gCyl,mBoard,width,v.length(),width,mid.x,mid.y,mid.z)
      obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    }
    for(let i=0;i<5;i++){
      const origin=new T.Vector3(x,y+.22,z),end=new T.Vector3(x+(i-2)*.103,y+.453+r()*.104,z+(r()-.5)*.24)
      twig(origin,end,.0029)
      for(let j=0;j<5;j++){
        const a=origin.clone().lerp(end,.42+r()*.55),b=a.clone().add(new T.Vector3((r()-.5)*.19,.04+r()*.052,(r()-.5)*.1))
        twig(a,b,.0016)
        put(parent,gSph,mLeaf,.009,.025,.006,b.x,b.y,b.z).rotation.set(.3,r()*3,(r()-.5)*2)
      }
    }
    const bowl=(x,z)=>lathe(parent,mPot,x,y,z,[[0,0],[.047,0],[.055,.006],[.085,.042],[.1,.084],[.093,.084],[.079,.042],[.045,.014],[0,.014]])
    bowl(x+.203,.42)
    if(free.length>1){
      const last=free.at(-1),q=last.x+last.w*.58
      put(parent,gBox,mBoard,.26,.34,.024,q,y+.17,.058).rotation.x=.12
      put(parent,gCyl,mBoard,.105,.028,.105,q-.089,y+.11,.126).rotation.x=Math.PI/2
      lathe(parent,mKettle,q+.06,y,.315,[[0,0],[.066,0],[.068,.15],[.066,.159],[.057,.16],[.056,.017],[0,.017]])
    }
  }

  const put=(p,g,m,sx,sy,sz,x,y,z)=>{const o=new T.Mesh(g,m);o.scale.set(sx,sy,sz);o.position.set(x,y,z);p.add(o);return o};

  /* плоскость 9-slice под блоб: середина плотная, края тают на ширину полей */
  const US=[0,.5,.5,1];
  const slice9=(x0,x1,y0,y1,ml,mr,mb,mt)=>{
    if(ml+mr>x1-x0){const k=(x1-x0)/(ml+mr);ml*=k;mr*=k}
    if(mb+mt>y1-y0){const k=(y1-y0)/(mb+mt);mb*=k;mt*=k}
    const g=new T.PlaneGeometry(1,1,3,3),p=g.attributes.position,uv=g.attributes.uv,xs=[x0,x0+ml,x1-mr,x1],ys=[y0,y0+mb,y1-mt,y1];
    for(let iy=0;iy<4;iy++)for(let ix=0;ix<4;ix++){const i=iy*4+ix;p.setXYZ(i,xs[ix],ys[3-iy],0);uv.setXY(i,US[ix],US[3-iy])}
    g.setAttribute('uv1',new T.BufferAttribute(Float32Array.from({length:32},(_,j)=>p.array[(j>>1)*3+(j&1)]),2)); /* второй UV в метрах: фактура пола */
    tmp.push(g);return g};
  /* плита с UV в метрах, чтобы прожилки не тянулись */
  /* открытые продольные кромки (rf перед, rb зад) скруглены: профиль вытягивается вдоль x, торцы на стыках остаются ровными */
  const slab=(x0,x1,z0,z1,y0,y1,rf=0,rb=0)=>{let g;
    if(rf||rb){const r=EDGE_TOP,s=new T.Shape(),N=3,P=[];
      const arc=(cz,cy,a0)=>{for(let i=0;i<=N;i++){const a=a0+i/N*Math.PI/2;P.push([cz+Math.cos(a)*r,cy+Math.sin(a)*r])}};
      if(rf){arc(z1-r,y0+r,-Math.PI/2);arc(z1-r,y1-r,0)}else P.push([z1,y0],[z1,y1]);
      if(rb){arc(z0+r,y1-r,Math.PI/2);arc(z0+r,y0+r,Math.PI)}else P.push([z0,y1],[z0,y0]);
      P.forEach(([z,y],i)=>i?s.lineTo(-z,y):s.moveTo(-z,y));
      g=new T.ExtrudeGeometry(s,{depth:x1-x0,bevelEnabled:false,curveSegments:1});g.rotateY(Math.PI/2);g.translate(x0,0,0)}
    else{g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2)}
    const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));
      ay>.5?uv.setXY(i,p.getZ(i),p.getX(i)):ax>.5?uv.setXY(i,p.getY(i),p.getZ(i)):uv.setXY(i,p.getY(i),p.getX(i))} /* волокна (ось v) вдоль длины столешницы */
    tmp.push(g);return g};

  /* ручки: side показывает, где свободный край двери */
  function handle(p,cx,cy,w,h,hp,side){const H=cfg.handles,zf=K.door;
    if(H==='bar'){ /* скоба: пруток на двух ножках, с тенью-зазором до фасада */
      if(hp==='bottom')return; if(hp==='h'||hp==='top'){const L=Math.min(.2,w*.56),y=cy+h/2-.043;put(p,gCyl,mMetal,.008,L,.008,cx,y,zf+.024).rotation.z=Math.PI/2;
        for(const s of[-1,1])put(p,gCyl,mMetal,.0045,.022,.0045,cx+s*(L/2-.012),y,zf+.012).rotation.x=Math.PI/2}
      else{const x=cx+side*(w/2-.045),y=hp==='top'?cy+h/2-.13:hp==='bottom'?cy-h/2+.13:cy+.3;put(p,gCyl,mMetal,.006,.16,.006,x,y,zf+.024);
        for(const s of[-1,1])put(p,gCyl,mMetal,.0045,.022,.0045,x,y+s*.068,zf+.012).rotation.x=Math.PI/2}}
    else if(H==='profile')put(p,gBox,mMetal,w-.002,.014,zf+.012,cx,cy+(hp==='bottom'?-1:1)*(h/2-.006),(zf+.012)/2)}

  /* дверь на петле. x,y левый нижний угол проёма */
  function door(p,x,y,w,h,z,hinge,hp,ang=1.4,mat=mFac){const piv=new T.Group(),s=hinge==='l'?1:-1,dw=w-GAP,dh=h-GAP;
    /* ось петли у наружного края фасада: при открытии торец уходит в свою сторону и не заходит в соседнюю дверь */
    piv.position.set(hinge==='l'?x+GAP/2:x+w-GAP/2,y+h/2,z+K.door);p.add(piv);const q=new T.Group();q.position.z=-K.door;piv.add(q);
    put(q,rbox(dw,dh,K.door,vrN++),mat,1,1,1,s*dw/2,0,K.door/2);handle(q,s*dw/2,0,dw,dh,hp,s);
    put(q,gPlane,mSeam,dw+GAP,dh+GAP,1,s*dw/2,0,-.0025);
    doors.push({piv,rot:-s*ang})}

  /* открытые дверцы и ящики не должны входить друг в друга (у углов и у колонн). Проверяем коробки (OBB) в открытом
     положении и, где упираются, открываем дверь на меньший угол, а ящик выдвигаем меньше, как упёрлось бы в жизни */
  function settle(){if(!doors.length&&!slides.length)return;
    const V=()=>new T.Vector3(),ob=(m,sh)=>{m.updateWorldMatrix(true,false);const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();
      const c=V(),h=V();g.boundingBox.getCenter(c);g.boundingBox.getSize(h).multiplyScalar(.5);const M=m.matrixWorld,a=[0,1,2].map(i=>V().setFromMatrixColumn(M,i)),
      sc=a.map(v=>v.length());a.forEach(v=>v.normalize());return{c:c.applyMatrix4(M),a,h:[0,1,2].map(i=>Math.max(0,h.getComponent(i)*sc[i]-sh))}};
    const hit=(A,B)=>{const t=B.c.clone().sub(A.c),ax=[...A.a,...B.a];for(const p of A.a)for(const q of B.a){const x=p.clone().cross(q);if(x.lengthSq()>1e-8)ax.push(x.normalize())}
      for(const L of ax){let ra=0,rb=0;for(let i=0;i<3;i++){ra+=A.h[i]*Math.abs(A.a[i].dot(L));rb+=B.h[i]*Math.abs(B.a[i].dot(L))}if(Math.abs(t.dot(L))>ra+rb)return false}return true};
    const mv=[];
    for(const d of doors){let m=null;d.piv.traverse(o=>{if(!m&&o.isMesh&&o.material!==mSeam)m=o});if(m)mv.push({d,ms:[m],grp:d.piv.parent})}
    for(const sl of slides){const ms=sl.g.children.filter((o,i)=>o.isMesh&&(i===0||i===2));if(ms.length)mv.push({s:sl,ms,grp:sl.g.parent})}
    const pose=(x,on)=>{if(x.d)x.d.piv.rotation.y=on?x.d.rot:0;else x.s.g.position.z=x.s.z+(on?x.s.d:0);(x.d?x.d.piv:x.s.g).updateMatrixWorld(true)},
      box=x=>x.ms.map(m=>ob(m,.004)),meet=(x,y)=>{const A=box(x),B=box(y);return A.some(p=>B.some(q=>hit(p,q)))};
    for(const x of mv)pose(x,1);kit.updateMatrixWorld(true);
    for(let pass=0;pass<3;pass++){let any=false;
      for(let i=0;i<mv.length;i++)for(let j=i+1;j<mv.length;j++){const x=mv[i],y=mv[j];if(x.grp===y.grp||!meet(x,y))continue;any=true;
        /* если места нет совсем, дверь остаётся закрытой. Уступает дверь (она шире раскрывается), из двух дверей та, что открыта сильнее; из ящиков тот, что дальше выезжает */
        let u=x.d&&!y.d?x:y.d&&!x.d?y:x.d?(Math.abs(x.d.rot)>=Math.abs(y.d.rot)?x:y):(x.s.d>=y.s.d?x:y);
        for(let k=0;k<32&&meet(x,y);k++){if(u.d?!u.d.rot:!u.s.d)u=u===x?y:x; /* этот уже закрыт, уступает второй */
          if(u.d){const r=Math.abs(u.d.rot);if(r<=0)break;u.d.rot=Math.sign(u.d.rot)*(r>.35?r-.12:0)}else{if(u.s.d<=0)break;u.s.d=u.s.d>.05?u.s.d*.7:0}pose(u,1)}}
      if(!any)break}
    for(const x of mv)pose(x,0);kit.updateMatrixWorld(true)}

  /* ящики: hs высоты фасадов сверху вниз, верхний выезжает дальше */
  function drawers(p,w,y0,hs,z,k,mat=mFac){let y=y0+hs.reduce((a,b)=>a+b,0);
    hs.forEach((h,i)=>{y-=h;const g=new T.Group();g.position.set(w/2,y+h/2,z);p.add(g);
      put(g,rbox(w-GAP,h-GAP,K.door,vrN++),mat,1,1,1,0,0,K.door/2);put(g,gPlane,mSeam,w,h,1,0,0,-.0025);
      put(g,gBowl,mCarc,w-.07,Math.max(.06,h-.07),K.depth-.08,0,-.01,-(K.depth-.08)/2);
      handle(g,0,0,w-GAP,h-GAP,'h',1);slides.push({g,z,d:(.34-.1*i)*k})})}

  function lower(run,x,w,type,o){const g=new T.Group(),h=K.lowH-K.plinth,cz=K.depth-.012,yc=K.plinth+h/2,zc=.012+cz/2;
    g.position.x=x;run.add(g);items.push({o:g,d:o.delay||0,m:0});
    put(g,gOpenLow,mCarc,w-.002,h,cz,w/2,yc,zc);
    if(o.endL)put(g,rbox(.016,h,cz),mFac,1,1,1,.008,yc,zc);
    if(o.endR)put(g,rbox(.016,h,cz),mFac,1,1,1,w-.008,yc,zc);
    if(type==='drawers')drawers(g,w,K.plinth,[.15,.3,.3],K.depth,o.k||1);
    else if(type==='oven'){ /* духовка под варочной: стекло, ручка, планка снизу */
      put(g,gBox,mGlass,w-.004,.596,K.door,w/2,K.lowH-.3,K.depth+K.door/2);
      const front=K.depth+K.door
      put(g,gBox,ovenTrim,w-.012,.1,.005,w/2,K.lowH-.053,front+.003)
      for(const side of [-1,1]){
        const dx=w/2+side*(w*.333)
        put(g,gCyl,mSteel,.029,.024,.029,dx,K.lowH-.053,front+.015).rotation.x=Math.PI/2
        put(g,gCyl,ovenTrim,.024,.025,.024,dx,K.lowH-.053,front+.017).rotation.x=Math.PI/2
        put(g,gBox,mSteel,.002,.013,.002,dx,K.lowH-.04,front+.031)
        put(g,gBox,mSteel,.016,.018,.042,dx,K.lowH-.14,front+.022)
      }
      put(g,gBox,mGlass,.136,.05,.005,w/2,K.lowH-.052,front+.006)
      put(g,gBox,mSteel,w-.08,.018,.024,w/2,K.lowH-.14,front+.043)
      put(g,gBox,ovenWindow,w-.119,.307,.003,w/2,K.lowH-.377,front+.002)
      for(let j=0;j<3;j++)put(g,gBox,ovenTrim,w-.14,.003,.002,w/2,K.lowH-.32-.065*j,front+.004)
      put(g,gBox,mSteel,w-.01,.007,.004,w/2,K.lowH-.59,front+.003)
      put(g,gBox,mFac,w-.004,.146,K.door,w/2,K.plinth+.075,K.depth+K.door/2)}
    else{
      put(g,gBox,mCarc,w-.03,.016,cz-.04,w/2,K.plinth+.016,zc-.02)
      put(g,gBox,mCarc,w-.03,.016,cz-.04,w/2,yc,zc-.02);
      if(w>.43){
        for(let i=0;i<4;i++)lathe(g,mPot,w*.5,K.plinth+.024+i*.019,.285,[[0,0],[.09,0],[.125,.027],[.12,.031],[.085,.009],[0,.009]])
      }
      if(w>.66&&!o.single){door(g,0,K.plinth,w/2,h,K.depth,'l','top');door(g,w/2,K.plinth,w/2,h,K.depth,'r','top')}
      else door(g,0,K.plinth,w,h,K.depth,o.hinge||'l','top',o.ang)}}

  /* верхний шкаф. o.hood: над варочной, низ занят наклонной вытяжкой; o.micro: внизу открытая ниша с микроволновкой.
     mz (cfg.mezz) второй ряд антресолей до потолка */
  function upper(run,x,w,o){const g=new T.Group(),cz=K.upC-.012,zc=.012+cz/2,H=K.upH+mz,dbl=w>.66&&!o.single;
    g.position.set(x,Y_UP,0);run.add(g);items.push({o:g,d:(o.delay||0)+.12,m:0});
    const y0=o.hood?.34:o.micro?.38:0; /* где начинаются двери */
    put(g,gOpen,mCarc,w-.002,K.upH,cz,w/2,K.upH/2,zc);put(g,gBox,mCarc,w-.03,.016,cz-.02,w/2,o.micro?y0:K.upH/2,zc);
    put(g,gBox,mUp,w,.006,K.upC+K.door,w/2,H+.003,(K.upC+K.door)/2);
    if(o.endL)put(g,gBox,mUp,.016,H+.002,cz,.008,H/2+.001,zc);
    if(o.endR)put(g,gBox,mUp,.016,H+.002,cz,w-.008,H/2+.001,zc);
    const row=(y,h)=>{if(dbl){door(g,0,y,w/2,h,K.upC,'l','bottom',1.4,mUp);door(g,w/2,y,w/2,h,K.upC,'r','bottom',1.4,mUp)}
      else door(g,0,y,w,h,K.upC,o.hinge||'l','bottom',1.4,mUp)};
    row(y0,K.upH-y0);
    if(mz){put(g,gOpen,mCarc,w-.002,mz,cz,w/2,K.upH+mz/2,zc);row(K.upH,mz)}
    if(o.hood){const p=put(g,gBox,mGlass,w-.05,.38,.012,w/2,.17,K.upC-.07);p.rotation.x=-.62; /* стекло наклонной вытяжки */
      put(g,gBox,mSteel,w-.1,.05,.24,w/2,.315,.14)}
    if(o.micro){const mw=Math.min(.5,w-.08);put(g,gBox,mApp,mw,.28,.3,w/2,.16,.17);
      put(g,gBox,mGlass,mw*.64,.2,.004,w/2-mw*.14,.16,.322);put(g,gBox,mGlass,mw*.18,.05,.004,w/2+mw*.34,.22,.322)}}

  /* колонна (пенал) во всю высоту. kind: plain две двери; oven ящики, духовка и микроволновка на уровне глаз;
     fridge холодильник с дверями, над ним шкаф; washer стиральная машина, над ней ниша и шкаф.
     tone: split низ в цвет нижних фасадов, верх в цвет верхних */
  function tall(run,x,hinge,delay,kind='plain',tone){const g=new T.Group(),w=K.tallW,top=Y_MAX+mz,app=kind==='fridge'||kind==='washer',
      yb=app?0:K.plinth,h=top-yb,cz=K.depth-.012,zc=.012+cz/2,mL=tone==='split'?mFac:mFacT,mU=tone==='split'?mUp:mFacT;
    g.position.x=x;run.add(g);items.push({o:g,d:delay,m:0});
    put(g,gOpen,mCarc,w-.002,h,cz,w/2,yb+h/2,zc);
    put(g,gBox,mFacT,w,.006,K.depth+K.door,w/2,top+.003,(K.depth+K.door)/2);
    for(const sx of[.008,w-.008])put(g,gBox,mFacT,.016,h+.002,cz,sx,yb+h/2+.001,zc);
    const hi=y=>{if(y<Y_MAX-.05)door(g,0,y,w,Y_MAX-y,K.depth,hinge,'bottom',1.4,mU);if(mz)door(g,0,Y_MAX,w,mz,K.depth,hinge,'bottom',1.4,mU)},
      fz=K.depth+K.door/2;
    if(kind==='oven'){const y1=K.plinth+.66,y2=y1+.6;drawers(g,w,K.plinth,[.33,.33],K.depth,1,mL);
      put(g,gBox,mGlass,w-.004,.596,K.door,w/2,y1+.3,fz);put(g,gBox,mMetal,w-.14,.014,.03,w/2,y2-.07,K.depth+K.door+.015);
      put(g,gBox,mGlass,w-.004,.376,K.door,w/2,y2+.19,fz);put(g,gBox,mMetal,.01,.16,.006,w-.06,y2+.19,K.depth+K.door+.003);
      const base=y2+.38,H=top-base,half=H/2
      put(g,gBox,mBoard,w-.028,H-.02,.012,w/2,base+half,.031)
      for(const x of [.013,w-.013])put(g,gBox,mMetal,.023,H,.036,x,base+half,K.depth)
      for(const y of [base+.012,base+half,top-.012])put(g,gBox,mMetal,w-.02,.014,.54,w/2,y,.29)
      for(const x of [.048,w-.048])put(g,gBox,mStrip,.012,H-.04,.011,x,base+half,.10)
      for(const y of [base+.021,base+half+.008]){
        lathe(g,mBoard,.21,y,.36,[[0,0],[.049,0],[.09,.06],[.093,.082],[.085,.082],[.076,.063],[0,.008]])
        lathe(g,mSteel,.417,y,.33,[[0,0],[.045,0],[.045,.009],[.006,.012],[.006,.071],[.041,.095],[.044,.149],[.04,.15],[0,.084]])
      }
      put(g,gBox,mMetal,w-.01,.017,.024,w/2,y2+.002,K.depth+.014)
      put(g,gBox,ovenWindow,w-.115,.32,.003,w/2,y1+.26,K.depth+.021)
      put(g,gBox,ovenWindow,w-.19,.212,.003,w/2-.025,y2+.195,K.depth+.021)
      for(const x of [.075,w-.075])put(g,gCyl,mSteel,.028,.022,.028,x,y2-.047,K.depth+.025).rotation.x=Math.PI/2}
    else if(kind==='washer'){put(g,gBox,mApp,w-.03,.84,.56,w/2,.42,.3);
      put(g,gTor,mMetal,.19,.19,.19,w/2,.4,.585).rotation.x=Math.PI/2;put(g,gCyl,mGlass,.165,.02,.165,w/2,.4,.582).rotation.x=Math.PI/2;
      put(g,gBox,mGlass,.2,.05,.004,w/2+.08,.775,.581);put(g,gCyl,mMetal,.022,.02,.022,w/2-.16,.775,.585).rotation.x=Math.PI/2;
      for(const y of[.86,1.22])put(g,gBox,mCarc,w-.03,.016,cz,w/2,y,zc);hi(1.23)}
    else if(kind==='fridge'){const fh=1.86;put(g,gBox,mApp,w-.03,fh-.01,.56,w/2,fh/2,.3);
      put(g,rbox(w-.035,.7,.02),mApp,1,1,1,w/2,.36,.59);put(g,rbox(w-.035,fh-.74,.02),mApp,1,1,1,w/2,.72+(fh-.72)/2,.59);
      const hx=hinge==='l'?w-.06:.06;put(g,gCyl,mMetal,.009,.28,.009,hx,.55,.615);put(g,gCyl,mMetal,.009,.42,.009,hx,1.0,.615);
      for(const z of[.605])for(const y of[.55,1.0])for(const s of[-1,1])put(g,gCyl,mMetal,.006,.02,.006,hx,y+s*(y>.6?.19:.12),z).rotation.x=Math.PI/2;
      hi(fh+.02)}
    else{for(const y of[.5,.95,Y_UP-.01,Y_UP+.36])put(g,gBox,mCarc,w-.04,.016,cz-.03,w/2,y,zc);
      if(tone==='split'){door(g,0,K.plinth,w,K.lowH-K.plinth,K.depth,hinge,'top',1.4,mL);hi(K.lowH)}
      else{door(g,0,K.plinth,w,Y_UP-K.plinth,K.depth,hinge,'mid',1.4,mL);door(g,0,Y_UP,w,K.upH,K.depth,hinge,'bottom',1.4,mU);if(mz)door(g,0,Y_MAX,w,mz,K.depth,hinge,'bottom',1.4,mU)}}}

  /* раскладка стороны. s,e: wall стена, free свободный торец, own угол наш, skip угол занят соседней стороной */
  const split=u=>{const n=Math.floor(u/K.mod+1e-6),r=u-n*K.mod,ws=Array(n).fill(K.mod);
    if(r>.02){if(r>=.3||!n)ws.push(r);else ws[n-1]+=r}return ws};
  /* tl (cfg.talls этой стороны): список колонн {at:'s'|'e', kind, tone}, от торца внутрь. Без него одна колонна по tallAt, как раньше */
  function plan(len,s,e,tallAt,tl){const cor=v=>v==='own'||v==='skip';let a=cor(s)?K.mod:0,b=len-(cor(e)?K.mod:0),tx=-1;const talls=[];
    if(tl){for(const t of tl){if(t.at==='e'){b-=K.tallW;talls.push({...t,at:'e',x:b})}else{talls.push({...t,at:'s',x:a});a+=K.tallW}}
      tallAt=talls.some(t=>t.at==='s')?'s':talls.length?'e':0;tx=talls.length?talls[0].x:-1}
    else if(tallAt==='s'){tx=a;a+=K.tallW;talls.push({at:'s',x:tx})}else if(tallAt==='e'){b-=K.tallW;tx=b;talls.push({at:'e',x:tx})}
    const mods=[];let x=a;
    split(Math.max(.3,b-a)).forEach((w,i)=>{mods.push({x,w,type:i%3===2?'drawers':'door',hinge:i%2?'r':'l'});x+=w});
    const m0=mods[0],ml=mods[mods.length-1];
    /* у угла: на главной стороне ящики с коротким ходом, на боковой одна дверь с петлёй от угла, чтобы не сталкивались */
    if(s==='own')Object.assign(m0,{type:'drawers',k:.7,cor:1,hinge:'r'});
    if(e==='own')Object.assign(ml,{type:'drawers',k:.7,cor:1,hinge:'l'});
    if(s==='skip')Object.assign(m0,{type:'door',single:1,hinge:'r'});
    if(e==='skip')Object.assign(ml,{type:'door',single:1,hinge:'l'});
    return{len,s,e,a,b,tx,tallAt,talls,mods}}
  const sinkIn=(P,i)=>{const m=P.mods[i];m.sink=1;if(m.type!=='door'){m.type='door';if(m.cor){m.single=1;m.ang=1}}};
  const hobIn=(P,i)=>{const m=P.mods[i];if(!m||m.w<.5||m.sink)return false;m.hob=1;m.type=cfg.hobOven===false?'drawers':'oven';return true};

  function buildRun(P,d0){const g=new T.Group(),n=P.mods.length,len=P.len,ts=P.talls.some(t=>t.at==='s'),te=P.talls.some(t=>t.at==='e'),cor=v=>v==='own'||v==='skip';
    g.position.set(P.at[0],0,P.at[1]);g.rotation.y=P.at[2];kit.add(g);
    const tg=new T.Group();g.add(tg);items.push({o:tg,d:d0+.1+n*.03,m:1});
    /* цоколь, фартук и лента тоже собираются и разбираются вместе с кухней */
    const bg=new T.Group();g.add(bg);items.push({o:bg,d:d0+.05,m:0});
    let hole=null;
    P.mods.forEach((m,i)=>{const o={...m,delay:d0+i*.05,endL:!i&&P.s==='free'&&!ts,endR:i===n-1&&P.e==='free'&&!te},cx=m.x+m.w/2;
      lower(g,m.x,m.w,m.type,o);if(cfg.uppers)upper(g,m.x,m.w,{...o,hood:m.hob&&cfg.hood,micro:!d0&&i===cfg.micro&&!m.hob});
      if(m.sink){const hw=Math.min(.23,m.w/2-.04);hole=[cx-hw,cx+hw];
        put(tg,gBowl,mSteel,2*hw-.004,.17,.396,cx,Y_TOP-.083,.32);
        tap(tg,cx)}

      if(m.hob){const hw=Math.min(.28,m.w/2-.03),k=hw/.28;put(tg,gBox,mGlass,2*hw,.008,.5,cx,Y_TOP+.004,.32);
        for(const[dx,dz,r]of[[-.13,-.11,.085],[.13,-.11,.065],[-.13,.12,.065],[.13,.12,.085]])put(tg,gRing,mRing,r*k,1,r*k,cx+dx*k,Y_TOP+.0086,.32+dz)}});
    for(const t of P.talls)tall(g,t.x,t.at==='e'?'r':'l',d0,t.kind,t.tone);
    /* цоколь */
    const p0=P.s==='skip'?K.depth-.04:0,p1=P.e==='skip'?len-K.depth+.04:len;
    put(bg,gBox,mPlinth,p1-p0-.004,K.plinth,K.depth-.06,(p0+p1)/2,K.plinth/2,.02+(K.depth-.06)/2);
    put(bg,gPlane,mToe,p1-p0-.004,.07,1,(p0+p1)/2,K.plinth-.035,K.depth-.04+.0012).renderOrder=2; /* тень от фасадов на утопленном цоколе */
    /* столешница, вокруг мойки четырьмя кусками */
    const t0=ts?P.a:P.s==='skip'?K.topD:P.s==='free'?-.01:0,t1=te?P.b:P.e==='skip'?len-K.topD:P.e==='free'?len+.01:len;
    const sl=(a,b,c,d)=>{if(b-a>.001)tg.add(new T.Mesh(slab(a,b,c,d,K.lowH,Y_TOP,d>K.topD-1e-6?1:0),mTop))};
    if(hole){sl(t0,hole[0],0,K.topD);sl(hole[1],t1,0,K.topD);sl(hole[0],hole[1],0,.12);sl(hole[0],hole[1],.52,K.topD)}else sl(t0,t1,0,K.topD);
    /* фартук */
    const a0=ts?P.a:0,a1=te?P.b:len;bg.add(new T.Mesh(slab(a0,a1,0,.008,Y_TOP,Y_TOP+K.gap),mApron)); /* UV в метрах: плитка и дерево не тянутся */
    put(bg,gPlane,mAO,a1-a0,.07,1,(a0+a1)/2,Y_TOP+.035,.0086).renderOrder=2; /* тень в стыке со столешницей */
    /* тень от свеса столешницы на верх фасадов: гаснет, когда дверцы открыты */
    {const m0=P.mods[0],m1=P.mods[n-1],u0=m0.x,u1=m1.x+m1.w,u=put(bg,gPlane,mUnder,u1-u0,.1,1,(u0+u1)/2,K.lowH-.05,K.depth+K.door+.0008);u.renderOrder=2}
    if(cfg.uppers){const ug=new T.Group();ug.position.y=Y_UP;g.add(ug);items.push({o:ug,d:d0+.1,m:0});
      /* глухой верхний угол: короб и фальшпанель */
      const H=K.upH+mz,blk=(x0,x1,f0,f1)=>{put(ug,gBox,mCarc,x1-x0-.002,H,K.upC-.012,(x0+x1)/2,H/2,.012+(K.upC-.012)/2);
        put(ug,gBox,mUp,f1-f0-.004,K.upH-.004,K.door,(f0+f1)/2,K.upH/2,K.upC+K.door/2);
        if(mz)put(ug,gBox,mUp,f1-f0-.004,mz-.004,K.door,(f0+f1)/2,K.upH+mz/2,K.upC+K.door/2);
        put(ug,gBox,mUp,x1-x0,.006,K.upC+K.door,(x0+x1)/2,H+.003,(K.upC+K.door)/2)};
      if(cor(P.s))blk(P.s==='own'?0:UPD,K.mod,UPD,K.mod);
      if(cor(P.e))blk(len-K.mod,P.e==='own'?len:len-UPD,len-K.mod,len-UPD);
      /* мягкая тень от верхних шкафов на стене и фартуке */
      const hl=P.s==='free'&&!ts?.14:0,hr=P.e==='free'&&!te?.14:0;
      const hm=new T.Mesh(slice9(a0-hl,a1+hr,-.24,H+.14,hl?.3:0,hr?.3:0,.32,.3),mHalo);hm.position.z=.014;hm.renderOrder=2;ug.add(hm);
      /* лента под шкафами и её свет на фартуке и столешнице */
      put(bg,gBox,mStrip,a1-a0-.06,.008,.014,(a0+a1)/2,Y_UP-.005,UPD-.06);
      if(halos){const n=Math.max(2,Math.round((a1-a0)/.42));for(let i=0;i<n;i++){const sp=new T.Sprite(mLedH);sp.scale.set(.62,.2,1);sp.position.set(a0+.05+(a1-a0-.1)*(i+.5)/n,Y_UP-.03,UPD-.03);bg.add(sp);glows.push(sp)}}
      glows.push(put(bg,gPlane,mGlowA,a1-a0,K.gap-.01,1,(a0+a1)/2,Y_TOP+K.gap/2,.012));
      const gt=put(tg,gPlane,mGlowT,t1-t0,K.topD-.02,1,(t0+t1)/2,Y_TOP+.003,K.topD/2);gt.rotation.x=-Math.PI/2;glows.push(gt)}
    /* жилые мелочи на главной стороне: чайник, доска у фартука, цветок в горшке */
    if(!d0){const free=P.mods.filter(m=>!m.sink&&!m.hob&&!m.cor&&m.w>=.45);
      objects(tg,free)}
    /* тень на полу */
    const f0=P.s==='free'?-.3:P.s==='skip'?K.depth:0,f1=P.e==='free'?len+.3:P.e==='skip'?len-K.depth:len;
    const sh=new T.Mesh(slice9(f0,f1,-(K.depth+.45),0,P.s==='free'?.4:0,P.e==='free'?.4:0,.5,0),mShade);
    sh.rotation.x=-Math.PI/2;sh.position.y=.004;sh.renderOrder=2;g.add(sh)}

  /* остров: ящики к кухне, вынос столешницы и стулья с другой стороны */
  function island(cx,d0){const g=new T.Group(),[W,D]=K.isl,h=K.lowH-K.plinth,zc=D-.02-K.depth-K.door,zFar=K.depth+K.door+K.aisle+D-.02;
    g.position.set(cx+W/2,0,zFar);g.rotation.y=Math.PI;kit.add(g);
    const sub=new T.Group();sub.position.z=zc;g.add(sub);
    for(let i=0;i<3;i++)lower(sub,i*K.mod,K.mod,'drawers',{delay:d0+i*.05,endL:!i,endR:i===2});
    const ib=new T.Group();g.add(ib);items.push({o:ib,d:d0+.05,m:0});
    put(ib,rbox(W,h,.016),mFac,1,1,1,W/2,K.plinth+h/2,zc+.002);
    put(ib,gBox,mPlinth,W-.1,K.plinth,K.depth-.1,W/2,K.plinth/2,zc+.06+(K.depth-.1)/2);
    const tg=new T.Group();g.add(tg);items.push({o:tg,d:d0+.2,m:1});
    tg.add(new T.Mesh(slab(-.02,W+.02,0,D,K.lowH,Y_TOP,1,1),mTop));
    const sh=new T.Mesh(slice9(-.35,W+.35,-(D+.35),.35,.45,.45,.45,.45),mShade);sh.rotation.x=-Math.PI/2;sh.position.y=.004;sh.renderOrder=2;g.add(sh);
    for(const sx of[-.42,.42]){const st=new T.Group();st.position.set(W/2+sx,0,-.1);g.add(st);items.push({o:st,d:d0+.3,m:0});
      put(st,gCyl,mSeat,.17,.045,.17,0,.66,0);put(st,gCyl,mMetal,.022,.63,.022,0,.325,0);put(st,gCyl,mMetal,.2,.016,.2,0,.008,0);
      put(st,gTor,mMetal,.13,.13,.13,0,.26,0);
      const b=put(g,gBlob,mShade,.62,1,.62,W/2+sx,.005,-.1);b.renderOrder=2}
    /* миска с апельсинами и две лампы над островом */
    put(tg,gCyl,mBoard,.15,.06,.15,W/2-.35,Y_TOP+.03,D*.42);
    for(const[fx,fz]of[[-.05,0],[.05,.02],[0,-.05]])put(tg,gSph,mFruit,.042,.042,.042,W/2-.35+fx,Y_TOP+.09,D*.42+fz);
    const lg=new T.Group();g.add(lg);items.push({o:lg,d:d0+.45,m:1});
    for(const sx of[-.45,.45]){const x=W/2+sx,z=D/2;
      put(lg,gCyl,mKettle,.004,.75,.004,x,2.33,z);put(lg,gCone,mLamp,.16,.18,.16,x,1.86,z);put(lg,gSph,mBulb,.045,.045,.045,x,1.79,z);
      const sp=new T.Sprite(mSprite);sp.scale.set(.75,.75,1);sp.position.set(x,1.78,z);lg.add(sp);glows.push(sp);
      if(halos){const h=new T.Sprite(mLampH);h.scale.set(1.9,1.6,1);h.position.set(x,1.74,z);lg.add(h);glows.push(h)}
      glows.push(put(tg,gBlob,mPool,1.2,1,1.2,x,Y_TOP+.004,z))}
    eye.p=[cx+W/2,EYE_H,zFar+.8];eye.yaw=0;eye.pt=-.3;
    islD=[cx+W/2,zFar,zc];return zFar}

  /* A2: где у этой кухни внутренние углы, стены и плоскости фасадов (для AO и запечённого отражения пола) */
  let islD=null;
  function aoPlan(runs,lay,L,isl){const cl=[],cu=[],rb=[],rs=[],ro=[];
    const tw=(P,x,z)=>{const[ax,az,th]=P.at,c=Math.cos(th),s=Math.sin(th);return[ax+x*c+z*s,az-x*s+z*c]};
    if(lay==='corner'){cl.push([FZ,FZ]);cu.push([UPD,UPD])}
    if(lay==='u'){cl.push([FZ,FZ],[L[1]-FZ,FZ]);cu.push([UPD,UPD],[L[1]-UPD,UPD])}
    for(const P of runs){const[ax,az,th]=P.at,c=Math.cos(th),s=Math.sin(th),u0=-ax*c+az*s;
      if(cfg.uppers){if(P.talls.some(t=>t.at==='s'))cu.push(tw(P,P.a,UPD));if(P.talls.some(t=>t.at==='e'))cu.push(tw(P,P.b,UPD))}
      const m0=P.mods[0],m1=P.mods[P.mods.length-1];let x0=P.s==='own'?FZ:m0.x,x1=P.e==='own'?P.len-FZ:m1.x+m1.w;
      for(const t of P.talls){x0=Math.min(x0,t.x);x1=Math.max(x1,t.x+K.tallW)}
      const ov=P.mods.find(m=>m.type==='oven');
      rb.push([s,c,ax*s+az*c+FZ,0]);rs.push([u0-x1,u0-x0,P.tx>=0?u0-P.tx-K.tallW:99,P.tx>=0?u0-P.tx:99]);ro.push(ov?[u0-ov.x-ov.w,u0-ov.x,0,0]:[99,99,0,0])}
    if(isl){const[gx,zF,zc]=isl,W=K.isl[0];rb.push([0,1,zF-zc+.006,0]);rs.push([-gx,-(gx-W),99,99]);ro.push([99,99,0,0])}
    const u=lay==='u',W=L[1];
    const wm=roomOn?[1,1,u?1:0,u?W:0]:[0,0,0,0],wr=[1,lay==='corner'||u||roomOn?1:0,u?1:0,u?W:0];
    return{cl,cu,rb:rb.slice(0,4),rs,ro,wm,wr}}
  function aoApply(a){const f=(arr,src,d)=>arr.forEach((v,i)=>{const q=src[i]||d;v.fromArray(q)});
    f(AOU.uCL.value,a.cl,[99,99]);f(AOU.uCU.value,a.cu,[99,99]);f(AOU.uRB.value,a.rb,[0,1,-99,0]);f(AOU.uRS.value,a.rs,[0,0,99,99]);f(AOU.uRO.value,a.ro,[99,99,0,0]);
    AOU.uRN.value=a.rb.length;AOU.uWm.value.fromArray(a.wm);AOU.uWr.value.fromArray(a.wr)}
  let aoCur=null;

  /* комната: пол и стены тают к краям, стены односторонние и не закрывают кухню сзади */
    const linen=new T.MeshStandardMaterial({color:'#dbc3a6',roughness:1,side:T.DoubleSide})
  const pane=new T.MeshBasicMaterial({color:'#ffe5ba',toneMapped:false})
  const mullion=new T.MeshStandardMaterial({color:'#493a2d',roughness:.65})
  const paper=new T.MeshStandardMaterial({color:'#ffddae',emissive:'#ffbc6a',emissiveIntensity:.42,roughness:.87,side:T.DoubleSide})
  const rib=new T.MeshStandardMaterial({color:'#916438',roughness:.8})
  mats.push(linen,pane,mullion,paper,rib)
  const dusk=new T.Color('#24334b'),afternoon=new T.Color('#fff1cc')
  let pend
  function dressRoom(width){
    const l=width+.105,span=1.48
    put(kit,gPlane,pane,span,3.8,1,l+span/2,1.91,.025)
    for(const x of [l,l+.82,l+span])put(kit,gBox,mullion,.041,3.8,.05,x,1.91,.055)
    put(kit,gBox,mullion,span,.06,.12,l+span/2,.12,.08)
    for(const [off,wid] of [[-.078,.36],[1.08,.54]]){
      const geo=new T.PlaneGeometry(wid,3.9,84,12),pos=geo.attributes.position
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i)
        pos.setZ(i,.036*Math.sin(x*92+.14*Math.sin(y*3+x*13))+.014*Math.sin(x*47))
        pos.setX(i,x*(1-.055*y))
      }
      geo.computeVertexNormals();tmp.push(geo)
      put(kit,geo,linen,1,1,1,l+off+wid*.5,1.96,.192)
    }
    pend=new T.Group();kit.add(pend);pend.position.set(width+.02,2.17,1.03)
    put(pend,gCyl,mullion,.004,1.8,.004,0,.98,0)
    const lampProfile=[]
    for(let i=0;i<=22;i++){
      const y=(i/22-.5)*.303,r=.223*Math.sqrt(1-(y/.164)**2)
      lampProfile.push([r,y])
      if(i%2===0){const ring=new T.TorusGeometry(r,.0017,5,44);tmp.push(ring);put(pend,ring,rib,1,1,1,0,y,0).rotation.x=Math.PI/2}
    }
    lathe(pend,paper,0,0,0,lampProfile)
  }

  function room(W,Dz,u){dressRoom(W);const H=2.7,xr=u?0:1,add=(geo,mat,rx,ry,x)=>{const m=new T.Mesh(geo,mat);m.rotation.set(rx,ry,0);m.position.x=x;kit.add(m)};
    if(floorOn)add(slice9(-8,W+8,-12,0,0,1,1,0),mFloor,-Math.PI/2,0,0);
    /* свет из окна справа спереди: перекошенный проём на полу перед кухней и мягкий прямоугольник на стене за краем кухни */
    if(winOn&&floorOn){const g=new T.PlaneGeometry(1.5,1.05),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)-p.getY(i)*.55);tmp.push(g);
      const m=new T.Mesh(g,mWinF);m.rotation.x=-Math.PI/2;m.position.set(Math.min(W,3.2)*.58,.005,(u?Dz*.55:K.depth+1.05));m.renderOrder=2;m.layers.set(1);kit.add(m)}
    if(!roomOn)return; /* room:false оставляет только пол, стены не загораживают мир страницы */
    add(slice9(-8,W+8,0,7,0,1,0,.7),mWall,0,0,0);
    
    if(u)add(slice9(0,Dz,0,H,0,1,0,.7),mWall,0,-Math.PI/2,W);
    if(winOn&&!u){const m=new T.Mesh(gPlane,mWinW);m.scale.set(.62,1.05,1);m.position.set(W+.42,1.35,.006);m.renderOrder=2;kit.add(m)}}

  /* камера */
  const cur={az:.62,el:.36,zm:1,ev:0,yw:0,pt:-.26,b:[0,0,0,3,2.2,.6],bx:null},goal={az:.62,el:.36,zm:1,ev:0,yw:0,pt:-.26,b:[0,0,0,3,2.2,.6],bx:null};
  let lim=[-1.25,1.25],vName='corner';
  const viewOf=n=>{const u=cfg.layout==='u',c=cfg.layout==='corner';
    return n==='top'?{az:0,el:1.38}:n==='front'?{az:0,el:u?.34:.06}:{az:u?.24:c?.56:-.19,el:u?.52:.13}};
  /* rig: добавки от страницы. az, el прибавляются к орбите, zm умножает отъезд, sx, sy сдвигают кадр в долях экрана (вправо, вниз). В виде «изнутри» гаснут */
  const rig={az:0,el:0,zm:1,sx:0,sy:0};let vo=[0,0,0];
  const DEG=Math.PI/180,_P=new Float32Array(NB*24),_R=new Float32Array(NB*8),_U=new Float32Array(NB*8),_F=new Float32Array(NB*8);
  /* кадр: на каком расстоянии и куда смотреть, чтобы предмет влез. Широкий экран: рамка b целиком, симметрично, как раньше.
     Портрет: плотный силуэт (коробки сторон), центр подстраивается под силуэт, а не под пустой угол рамки */
  function fitCam(az,el,fov,o){const b=cur.b,th=Math.tan(fov*DEG/2),tx=th*cam.aspect,ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el);
    if(!(PF&&cam.aspect<1&&(PF_SET||!fbox))){const cx=(b[0]+b[3])/2,cy=(b[1]+b[4])/2,cz=(b[2]+b[5])/2;let d=0;
      for(let i=0;i<8;i++){const x=(i&1?b[3]:b[0])-cx,y=(i&2?b[4]:b[1])-cy,z=(i&4?b[5]:b[2])-cz,
          rx=x*ca-z*sa,uy=-x*sa*se+y*ce-z*ca*se,fz=-(x*sa*ce+y*se+z*ca*ce);
        d=Math.max(d,Math.abs(rx)/tx-fz,Math.abs(uy)/th-fz)}
      o.d=d*FIT;o.c[0]=cx;o.c[1]=cy;o.c[2]=cz;return o}
    const src=!fbox&&!(cfg&&cfg.fit)&&cur.bx?cur.bx:b,nb=src===b?1:NB;let n=0,x0=1e9,y0=1e9,z0=1e9,x1=-1e9,y1=-1e9,z1=-1e9;
    for(let j=0;j<nb;j++){const q=j*6;for(let i=0;i<8;i++){const x=src[q+(i&1?3:0)],y=src[q+(i&2?4:1)],z=src[q+(i&4?5:2)];
      _P[n*3]=x;_P[n*3+1]=y;_P[n*3+2]=z;n++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);z0=Math.min(z0,z);z1=Math.max(z1,z)}}
    let cx=(x0+x1)/2,cy=(y0+y1)/2,cz=(z0+z1)/2,d=1;const H=PF.h,Wf=PF.w,rX=ca,rZ=-sa,uX=-sa*se,uY=ce,uZ=-ca*se,fX=-sa*ce,fY=-se,fZ=-ca*ce;
    const span=dd=>{let a=1e9,bb=-1e9,c=1e9,e=-1e9;for(let i=0;i<n;i++){const w=dd+_F[i],x=_R[i]/(tx*w),y=_U[i]/(th*w);if(x<a)a=x;if(x>bb)bb=x;if(y<c)c=y;if(y>e)e=y}return[a,bb,c,e]};
    for(let it=0;it<3;it++){let lo=0,hi=0;
      for(let i=0;i<n;i++){const qx=_P[i*3]-cx,qy=_P[i*3+1]-cy,qz=_P[i*3+2]-cz,r=qx*rX+qz*rZ,u=qx*uX+qy*uY+qz*uZ,f=qx*fX+qy*fY+qz*fZ;
        _R[i]=r;_U[i]=u;_F[i]=f;lo=Math.max(lo,.3-f);hi=Math.max(hi,Math.abs(r)/tx-f,Math.abs(u)/th-f)}
      hi=Math.max(lo+.01,hi*3/Math.min(H,Wf,1));
      for(let k=0;k<18;k++){const m=(lo+hi)/2,s=span(m);if((s[1]-s[0])/2<=Wf&&(s[3]-s[2])/2<=H)hi=m;else lo=m}
      d=hi;const s=span(d),xc=(s[0]+s[1])/2*tx*d,yc=(s[2]+s[3])/2*th*d;cx+=rX*xc+uX*yc;cy+=uY*yc;cz+=rZ*xc+uZ*yc}
    o.d=d;o.c[0]=cx;o.c[1]=cy;o.c[2]=cz;return o}
  /* камера с ключевыми кадрами. Кадр: {az, el, zm|d, sx, sy, fov, target:[x,y,z] | at:'edge'|'mid'|'top', ty, eyeY, pos:[x,y,z]}.
     Пустые поля берутся из текущего ракурса (орбита плюс rig), поэтому shot('wide') почти совпадает с обычным видом */
  const cB={az:0,el:0,d:1,fov:FOV,sx:0,sy:0,c:[0,0,0]},cS=[0,1,2].map(()=>({az:0,el:0,d:1,fov:FOV,sx:0,sy:0,c:[0,0,0]})),cNow={az:0,el:0,d:1,fov:FOV,sx:0,sy:0,c:[0,0,0]},_fc={d:1,c:[0,0,0]};
  let shA=null,shB=null,shE=1,shDur=0,shEase=true,shW=0,shWG=0,shWT=.8,zmB=1,anc=null,ancKit=null;
  const preset=s=>typeof s==='string'?SHOTS[s]||{}:s||{};
  /* точки, к которым едет камера: кромка фасада нижней двери у середины главной стороны, середина кухни, кромка столешницы */
  function anchor(n){if(!kit)return[cur.b[0],cur.b[1],cur.b[2]];if(ancKit!==kit){ancKit=kit;anc={}}if(anc[n])return anc[n];
    const kb=kbox;let r=[(kb[0]+kb[3])/2,(kb[1]+kb[4])/2,(kb[2]+kb[5])/2];
    if(n==='top')r=[Math.min(kb[3],3.2)*.42,Y_TOP,K.topD];
    else if(n==='edge'){for(const it of items){if(it.m)it.o.position.y=0;else it.o.scale.y=1}for(const d of doors)d.piv.rotation.y=0;kit.updateMatrixWorld(true);
      const v=new T.Vector3(),q=new T.Quaternion(),want=Math.min(1.35,kb[3]*.45);let best=null,bd=1e9;
      for(const d of doors){const m=d.piv.children[0];m.getWorldPosition(v);m.getWorldQuaternion(q);if(Math.abs(v.y-.475)>.12||Math.abs(q.y)>.05)continue;
        const s=Math.abs(v.x-want);if(s<bd){bd=s;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox;best=[v.x+(bb.max.x-bb.min.x)/2-.01,v.y+(bb.max.y-bb.min.y)/2-.05,v.z+K.door/2]}}
      if(best)r=best;applyAppear();applyOpen()}
    return anc[n]=r}
  function resShot(sp,o){o.az=sp.az!==undefined?sp.az:cB.az;o.el=sp.el!==undefined?sp.el:cB.el;o.fov=sp.fov||cB.fov;o.sx=sp.sx!==undefined?sp.sx:cB.sx;o.sy=sp.sy!==undefined?sp.sy:cB.sy;
    const t=sp.target||(sp.at?anchor(sp.at):null);
    if(sp.pos){const c=t||cB.c,dx=sp.pos[0]-c[0],dy=sp.pos[1]-c[1],dz=sp.pos[2]-c[2];o.d=Math.max(.05,Math.hypot(dx,dy,dz));o.el=Math.asin(cl(dy/o.d,-1,1));o.az=Math.atan2(dx,dz);o.c[0]=c[0];o.c[1]=c[1];o.c[2]=c[2];return o}
    if(sp.d!==undefined){o.d=sp.d;const c=t||cB.c;o.c[0]=c[0];o.c[1]=c[1];o.c[2]=c[2]}
    else{fitCam(o.az,o.el,o.fov,_fc);o.d=_fc.d*zmB*(sp.zm||1);const c=t||_fc.c;o.c[0]=c[0];o.c[1]=c[1];o.c[2]=c[2]}
    if(sp.ty!==undefined)o.c[1]=sp.ty;
    if(sp.eyeY!==undefined)o.el=Math.asin(cl((sp.eyeY-o.c[1])/o.d,-.95,.95));
    return o}
  function lerpCam(a,b,t,o){o.az=mix(a.az,b.az,t);o.el=mix(a.el,b.el,t);o.fov=mix(a.fov,b.fov,t);o.sx=mix(a.sx,b.sx,t);o.sy=mix(a.sy,b.sy,t);
    o.d=Math.exp(mix(Math.log(a.d),Math.log(b.d),t));for(let i=0;i<3;i++)o.c[i]=mix(a.c[i],b.c[i],t);return o}
  const cpy=(a,o)=>{o.az=a.az;o.el=a.el;o.fov=a.fov;o.sx=a.sx;o.sy=a.sy;o.d=a.d;o.c[0]=a.c[0];o.c[1]=a.c[1];o.c[2]=a.c[2];return o};
  function place(){const s=sm(cl(cur.ev)),k=1-s;
    cB.az=cur.az+rig.az*k;cB.el=cl(cur.el+rig.el*k,.04,1.45);cB.fov=FOV;cB.sx=rig.sx*k;cB.sy=rig.sy*k;zmB=cur.zm*mix(1,rig.zm,k);
    fitCam(cB.az,cB.el,FOV,cB);cB.d*=zmB*(1+.14*sm(openCur));if(pend)pend.visible=false;
    let P=cB;
    if(shW>0&&shA&&s<1e-3){const e=shDur>0||shEase?sm(shE):shE;resShot(shA,cS[0]);resShot(shB,cS[1]);lerpCam(cS[0],cS[1],e,cS[2]);P=shW<1?lerpCam(cB,cS[2],sm(shW),cS[2]):cS[2]}
    cpy(P,cNow);
    const ox=P.sx,oy=P.sy,ca=Math.cos(P.az),sa=Math.sin(P.az),ce=Math.cos(P.el),se=Math.sin(P.el),[cx,cy,cz]=P.c,d=P.d;
    if(ox!==vo[0]||oy!==vo[1]||cam.aspect!==vo[2]){vo=[ox,oy,cam.aspect];
      if(ox||oy)cam.setViewOffset(cam.aspect,1,-ox*cam.aspect,-oy,cam.aspect,1);else if(cam.view)cam.clearViewOffset()}
    cam.position.set(cx+sa*ce*d,cy+se*d,cz+ca*ce*d);
    const fov=mix(P.fov,EYE_FOV,s);
    if(Math.abs(cam.fov-fov)>1e-3){cam.fov=fov;cam.updateProjectionMatrix()}
    if(s<1e-3){cam.lookAt(cx,cy,cz);return}
    const[ex,ey,ez]=eye.p,cp=Math.cos(cur.pt),lx=ex+Math.sin(cur.yw)*cp*2,ly=ey+Math.sin(cur.pt)*2,lz=ez-Math.cos(cur.yw)*cp*2;
    cam.position.set(mix(cam.position.x,ex,s),mix(cam.position.y,ey,s),mix(cam.position.z,ez,s));
    cam.lookAt(mix(cx,lx,s),mix(cy,ly,s),mix(cz,lz,s))}
  /* shot(кадр|'wide'|'macro'|'eye', t): плавный пролёт за t секунд; shot(null, t) возвращает обычную орбиту.
     blend(a, b, p): кадр между a и b по прогрессу прокрутки p 0..1 (страница зовёт на каждый scroll), ease:false без мягких концов */
  function shot(sp,t=.9){if(dead)return;
    if(sp===null||sp===false){shWG=0;shWT=Math.max(.05,t);kick();return}
    const s=preset(sp);
    if(shW<=1e-3||!shA){shA=shB=s;shE=1;shDur=0;shW=t>0?0:1;shWG=1;shWT=Math.max(.05,t)}
    else{shA=cpy(cNow,{c:[0,0,0]});shA.target=shA.c;shB=s;shE=t>0?0:1;shDur=t>0?t:0;shW=shWG=1} /* с того места, где камера сейчас */
    kick()}
  function blend(a,b,p,ease=true){if(dead)return;shA=preset(a);shB=preset(b);shE=cl(+p||0);shDur=0;shEase=ease;if(shWG<1){shWG=1;shWT=.4}kick()}

  /* cache:true хранит собранные кухни по ключу: смена станции в шоуруме это подмена группы, а не новая сборка (нет рывка на телефоне) */
  const kits=new Map(),kept=[];
  function rebuild(keepT){
    if(kit)scene.remove(kit);
    const hit=useCache&&kits.get(sKey);
    if(hit){kit=hit.kit;doors=hit.doors;slides=hit.slides;items=hit.items;glows=hit.glows;aEnd=hit.aEnd;eye.p=hit.ep.slice();eye.yaw=hit.ey;eye.pt=hit.et;
      kbox=hit.b.slice();goal.b=fbox?fbox.slice():kbox.slice();goal.bx=hit.tb;if(!cur.bx&&hit.tb)cur.bx=hit.tb.slice();lim=hit.lim;kitCS=hit.cs;aoCur=hit.ao;aoApply(aoCur);scene.add(kit);fitLight(lbox||goal.b);if(!keepT)tA=man>=0?man*aEnd:0;applyAppear();applyOpen();applyNight();
      if(vName==='eye'){goal.yw=eye.yaw;goal.pt=eye.pt}return}
    if(!useCache){for(const g of tmp)g.dispose();if(kitCS){kitCS.userData.rt.dispose();kitCS.dispose();FLAT.delete(kitCS);csMats.splice(csMats.indexOf(kitCS),1)}}
    tmp=[];doors=[];slides=[];items=[];glows=[];kitCS=null;vrN=0;
    kit=new T.Group();scene.add(kit);
    const L=cfg.lengths,lay=cfg.layout,runs=[],TL=r=>cfg.talls?cfg.talls.filter(t=>(t.r||0)===r):null;let W,Z,X1,hasTall=false;mz=cfg.mezz;
    if(lay==='corner'){const A=plan(L[0],'own','free',L[0]>3?'e':0,TL(0)),B=plan(L[1],'free','skip',L[0]<=3&&L[1]>3?'s':0,TL(1)),n=A.mods.length,nb=B.mods.length,si=n>1?1:0;
      A.at=[0,0,0];B.at=[0,L[1],Math.PI/2];sinkIn(A,si);
      if(!(nb>1&&hobIn(B,(nb-1)>>1))){let h=n-1;if(A.mods[h].w<.5)h--;if(h>si)hobIn(A,h)}
      runs.push(A,B);W=L[0];Z=L[1]}
    else if(lay==='u'){const Lf=plan(L[0],'free','skip',L[0]>3?'s':0,TL(1)),Bk=plan(L[1],'own','own',0,TL(0)),Rt=plan(L[2],'skip','free',L[0]<=3&&L[2]>3?'e':0,TL(2)),nl=Lf.mods.length,nr=Rt.mods.length;
      Lf.at=[0,L[0],Math.PI/2];Bk.at=[0,0,0];Rt.at=[L[1],0,-Math.PI/2];sinkIn(Bk,(Bk.mods.length-1)>>1);
      if(!(nl>1&&hobIn(Lf,(nl-1)>>1))&&nr>1)hobIn(Rt,nr>>1);
      runs.push(Bk,Lf,Rt);W=L[1];Z=Math.max(L[0],L[2])}
    else{const A=plan(L[0],'wall','free',L[0]>3?'s':0,TL(0)),n=A.mods.length,si=n>3?1:0;A.at=[0,0,0];sinkIn(A,si);
      let h=n>3?n-2:n-1;if(A.mods[h].w<.5)h--;if(h>si)hobIn(A,h);
      runs.push(A);W=L[0];Z=K.topD}
    X1=W;
    /* где стоит человек в виде «встать на кухне» */
    eye.pt=-.26;
    if(lay==='corner'){eye.p=[Math.min(W,3)*.62,EYE_H,Math.min(Z,3)*.62+.35];eye.yaw=-.55}
    else if(lay==='u'){eye.p=[W/2,EYE_H,Z*.78];eye.yaw=0}
    else{eye.p=[W/2,EYE_H,1.8];eye.yaw=0}
    runs.forEach((P,i)=>{if(P.tx>=0)hasTall=true;buildRun(P,i*.15)});
    islD=null;if(lay==='island'){const cx=Math.max(1.2,((runs[0].tx>=0?K.tallW:0)+W)/2);Z=island(cx,.3)+.4;X1=Math.max(W,cx+.95)}
    aoCur=aoPlan(runs,lay,L,islD);aoApply(aoCur);
    room(Math.max(W,X1),Math.max(2.6,Z+1),lay==='u');
    kbox=[0,0,0,Math.max(X1,cfg.fit||0),hasTall||cfg.uppers?Y_MAX+mz:1.5,Z]; /* fit: постоянная ширина кадра, чтобы было видно, как кухня растёт */goal.b=fbox?fbox.slice():kbox.slice();
    lim=azLim||(lay==='u'?[-.35,.35]:lay==='corner'?[-.5,1.3]:[-1.25,1.25]);
    aEnd=items.reduce((m,it)=>Math.max(m,it.d),0)+.55;
    kit.traverse(o=>{if(o.isMesh){if(o.material===mFloor||o.material===mShade)o.layers.set(1);const f=FLAT.has(o.material);o.castShadow=SHADOWS&&!f;o.receiveShadow=SHADOWS&&(!f||o.material===mFloor||o.material===mWall)}});
    settle();kitCS=bakeContact(kbox);goal.bx=tbox;if(!cur.bx&&tbox)cur.bx=tbox.slice();fitLight(lbox||goal.b);
    if(!keepT)tA=man>=0?man*aEnd:0;applyAppear();applyOpen();applyNight();if(vName==='eye'){goal.yw=eye.yaw;goal.pt=eye.pt}
    if(useCache){kits.set(sKey,{kit,doors,slides,items,glows,aEnd,ep:eye.p.slice(),ey:eye.yaw,et:eye.pt,b:kbox.slice(),tb:tbox,lim,cs:kitCS,ao:aoCur});kept.push(...tmp)}}
  /* рамка теней и лампа «Вечера» под размер кухни */
  function fitLight(b){const cx=(b[0]+b[3])/2,cy=b[4]*.4,cz=(b[2]+b[5])/2,r=Math.hypot(b[3]-b[0],b[4]-b[1],b[5]-b[2])/2+.6;
    key.target.position.set(cx,cy,cz);key.position.set(cx+KD[0]*9,cy+KD[1]*9,cz+KD[2]*9);key.target.updateMatrixWorld();
    if(SHADOWS){const c=key.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=Math.max(.5,9-r-.5);c.far=9+r+.5;c.updateProjectionMatrix()}
    rfP.scale.set(b[3]-b[0]+(lbox?0:3),b[5]-b[2]+(lbox?0:3),1);rfP.position.x=(b[0]+b[3])/2;rfP.position.z=(b[2]+b[5])/2;
    const lay=cfg.layout;hero.position.set(cx+.5,2.7,b[5]+2.2);lamp.position.set(lay==='u'?kbox[3]/2:Math.min(kbox[3],3.2)*.5,Y_UP-.12,lay==='u'?1.1:1);
    AOU.uRC.value.set(rfP.position.x,rfP.position.z,rfP.scale.x/2,rfP.scale.y/2);AOU.uFP.value.copy(hero.position);shDirty()}
  /* prewarm: заранее собрать кухни списка по одной за раз, текущая остаётся на месте */
  function prewarm(list){if(!useCache||dead)return;let i=0;
    const step=()=>{if(dead||!kit)return;if(i>=list.length)return;const c=norm(list[i++]),key=skey(c);
      if(!kits.has(key)){const pc=cfg,pk=sKey,pb=goal.b.slice();cfg=c;sKey=key;rebuild(true);cfg=pc;sKey=pk;rebuild(true);goal.b=pb}
      setTimeout(step,60)};
    setTimeout(step,60)}

  /* анимации: появление, двери, материалы */
  let man=-1,tA=0,aEnd=0,openCur=0,openGoal=0,matBusy=false,lastLayout='',nightCur=0,nightGoal=0;
  function applyNight(){const e=sm(nightCur);daylight.value=1-e;pane.color.copy(afternoon).lerp(dusk,e);paper.emissiveIntensity=.24+e*.72;scene.environmentIntensity=mix(ENV,ENV*NIGHT.env,e);
    key.intensity=mix(KEY,KEY*NIGHT.key,e);fill.intensity=mix(FILL,FILL*NIGHT.fill,e);lamp.intensity=NIGHT.lamp*e*(cfg&&cfg.uppers?1:0);hero.intensity=mix(HERO,HERO*NIGHT.hero,e);
    mGlowA.opacity=.13+.24*e;mGlowT.opacity=.45*e;mPool.opacity=.55*e;mSprite.opacity=.95*e;mLedH.opacity=.34*e;mLampH.opacity=.3*e;winL();
    mStrip.color.copy(cStrip[0]).lerp(cStrip[1],e);mBulb.color.copy(cBulb[0]).lerp(cBulb[1],e);for(const o of glows)o.visible=true;
    nightK=mix(1,.15,e);fakeL()}
  /* на слабом уровне верхний студийный свет живёт в шейдере без бликов: свет тот же, а цена почти нулевая */
  let FAKE=!SHADOWS,nightK=1;
  function fakeL(){const h=AOU.uFC.value;if(FAKE)h.set(hero.color.r,hero.color.g,hero.color.b).multiplyScalar(hero.intensity);else h.set(0,0,0)}
  function applyAppear(){for(const it of items){const e=cl((tA-it.d)/.5),q=e-1;it.o.visible=e>0;
    if(it.m)it.o.position.y=(1-sm(e))*.35;else it.o.scale.y=Math.max(.02,1+2.2*q*q*q+1.2*q*q)}
    /* контактная тень проявляется вместе со сборкой */
    const ak=sm(cl(tA/Math.max(.1,aEnd-.25)));if(kitCS)kitCS.opacity=CS_OP*ak;AOU.uAOk.value=ak;akCur=ak;winL();shDirty()}
  /* пятно окна: днём, когда кухня собрана; страница может приглушить win(k) */
  let akCur=0;function winL(){const v=(1-sm(nightCur))*akCur*winK;mWinF.opacity=WIN.floor*v;mWinW.opacity=WIN.wall*v}
  function applyOpen(){const e=sm(openCur);for(const d of doors)d.piv.rotation.y=d.rot*e;for(const s of slides)s.g.position.z=s.z+s.d*e;
    mSeam.opacity=SEAM*(1-e);mUnder.opacity=UNDER*(1-e);AOU.uOpen.value=e;shDirty()}
  const facT={col:new T.Color(),r:.6,c:.001,cr:.3},upT={col:new T.Color(),r:.6,c:.001,cr:.3},topT={col:new T.Color(),r:.5,c:.001,cr:.2},talT={col:new T.Color(),r:.6,c:.001,cr:.3};
  function matGoal(){const f=FIN[cfg.facade.finish],t=TOPK[cfg.top.kind];
    facT.col.set(cfg.facade.color);facT.r=f.r;facT.c=f.c;facT.cr=f.cr;
    topT.col.set(cfg.top.color);topT.r=t.r;topT.c=t.c;
    const u=cfg.upper||cfg.facade,fu=FIN[u.finish];upT.col.set(u.color);upT.r=fu.r;upT.c=fu.c;upT.cr=fu.cr;
    const tl=cfg.tall||cfg.facade,ft=FIN[tl.finish];talT.col.set(tl.color);talT.r=ft.r;talT.c=ft.c;talT.cr=ft.cr;
    const ap=cfg.apron,ak=ap?ap.kind:'plain';mApron.color.set(ap?ap.color:COL.apron);mApron.map=ak==='oak'?tWood:ak==='stone'?tVein:ak==='tile'?tTile:tWhite;mApron.roughness=ak==='oak'?.55:ak==='tile'?.22:.3;
    /* слабый уровень: лак не отдельным слоем, а в самой отделке (блик чуть уже и ярче). Второй проход отражения на фасадах не считается */
    if(FOLD)for(const[o,cr]of[[facT,f.cr],[upT,fu.cr],[topT,.2],[talT,ft.cr]])if(o.c){o.r=mix(o.r,cr,Math.min(1,o.c*.9));o.c=0}
    mFac.map=cfg.facade.finish==='wood'?tWood:tWhite;mUp.map=u.finish==='wood'?tWood:tWhite;mTop.map=cfg.top.kind==='oak'?tWood:cfg.top.kind==='stone'?tVein:cfg.top.kind==='quartz'?tSpeck:tWhite;syncT();matBusy=true}
  /* A2: у матовых отделок второй слой лака выключается совсем (0, а не 0.001): минус целый проход отражения на каждом пикселе фасада.
     Оба варианта шейдера собираются в warm(), поэтому смена отделки не даёт рывка */
  const matStep=(m,t,k)=>{m.color.lerp(t.col,k);m.roughness=mix(m.roughness,t.r,k);let cc=mix(m.clearcoat,t.c,k);if(!t.c&&cc<.002)cc=0;m.clearcoat=cc;m.clearcoatRoughness=mix(m.clearcoatRoughness,t.cr,k);
    return Math.abs(m.color.r-t.col.r)+Math.abs(m.color.g-t.col.g)+Math.abs(m.color.b-t.col.b)+Math.abs(m.roughness-t.r)+Math.abs(m.clearcoat-t.c)>.004};

  let raf=0,dead=false,last=0,ex=null;
  const rfCols=()=>{const k=RF_L*nightK;AOU.uRF.value.set(mFac.color.r,mFac.color.g,mFac.color.b).multiplyScalar(k);AOU.uRP.value.set(mPlinth.color.r,mPlinth.color.g,mPlinth.color.b).multiplyScalar(k);
    AOU.uRT.value.set(mTop.color.r,mTop.color.g,mTop.color.b).multiplyScalar(k*.8);AOU.uRK.value=REFL?0:REFL_K};
  const draw=()=>{if(dead||!kit)return;place();if(ex&&ex.late)ex.late();if(REFL)reflect();rfCols();renderer.render(scene,cam)};
  /* страховка: если телефон не держит ~30 кадров подряд, гаснут зеркальный пол и лишняя плотность пикселей.
     Тени остаются: их выключение пересобрало бы все шейдеры и дало рывок */
  const fps=[];let fpsOff=!SHADOWS,chain=false,fpsN=0;
  const guard=raw=>{if(fpsOff||raw>.3)return;fps.push(raw);if(fps.length>30)fps.shift();if(fps.length<30||++fpsN%10)return;
    const m=fps.slice().sort((a,b)=>a-b)[15];canvas.dataset.fps=Math.round(1/m);
    if(m>.034){fpsOff=true;REFL=false;rfP.visible=false;rfRT.setSize(2,2);canvas.dataset.q='high-off';renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),1.25));if(ex&&ex.degrade)ex.degrade(1);resize()}};
  const tick=now=>{raf=0;if(dead||!kit)return;const raw=(now-last)/1000,dt=Math.min(.05,Math.max(.001,raw));last=now;let busy=false,d=0;if(chain)guard(raw); /* меряем только кадры подряд, а не паузу после прокрутки */
    const kc=1-Math.exp(-dt*9),kb=1-Math.exp(-dt*5);
    for(const p of['az','el','zm','ev','yw','pt']){const df=goal[p]-cur[p];cur[p]+=df*(p==='ev'?kb*.8:kc);d+=Math.abs(df)}
    for(let i=0;i<6;i++){const df=goal.b[i]-cur.b[i];cur.b[i]+=df*kb;d+=Math.abs(df)}
    if(goal.bx&&cur.bx)for(let i=0;i<goal.bx.length;i++){const df=goal.bx[i]-cur.bx[i];cur.bx[i]+=df*kb;d+=Math.abs(df)*.2}
    if(d>.002)busy=true;else{for(const p of['az','el','zm','ev','yw','pt'])cur[p]=goal[p];cur.b=goal.b.slice();if(goal.bx)cur.bx=goal.bx.slice()}
    if(shE<1&&shDur>0){shE=Math.min(1,shE+dt/shDur);busy=true}
    if(shW!==shWG){const st=dt/shWT,df=shWG-shW;shW=Math.abs(df)<=st?shWG:shW+Math.sign(df)*st;if(!shW&&!shWG)shA=shB=null;busy=true}
    if(nightCur!==nightGoal){const st=dt/1.1,df=nightGoal-nightCur;nightCur=Math.abs(df)<=st?nightGoal:cl(nightCur+Math.sign(df)*st);applyNight();busy=true}
    if(man<0&&tA<aEnd){tA+=dt*3.1;applyAppear();busy=true}
    if(openCur!==openGoal){openCur=cl(openCur+Math.sign(openGoal-openCur)*dt/.75);applyOpen();busy=true}
    if(matBusy){const k=1-Math.exp(-dt*7),a=matStep(mFac,facT,k),b=matStep(mTop,topT,k),u2=matStep(mUp,upT,k),t2=cfg.tall?matStep(mFacT,talT,k):false;matBusy=a||b||u2||t2;syncT();busy=true}
    if(ex&&ex.tick&&ex.tick(dt))busy=true;
    draw();chain=busy;if(busy&&!raf)raf=requestAnimationFrame(tick)}; /* Арко: kick() изнутри кадра не даёт второй цикл */
  const kick=()=>{if(!raf&&!dead&&kit){last=performance.now();chain=false;raf=requestAnimationFrame(tick)}};
  const snap=()=>{for(const p of['az','el','zm','ev','yw','pt'])cur[p]=goal[p];cur.b=goal.b.slice();if(goal.bx)cur.bx=goal.bx.slice();shE=1;shW=shWG;if(!shW)shA=shB=null;nightCur=nightGoal;applyNight();tA=man>=0?man*aEnd:aEnd;applyAppear();openCur=openGoal;applyOpen();
    matStep(mFac,facT,1);matStep(mUp,upT,1);matStep(mTop,topT,1);if(cfg.tall)matStep(mFacT,talT,1);syncT();matBusy=false;draw()};

  /* параметры: неполный cfg дополняется текущим */
  const num=(v,d)=>{v=+v;return isFinite(v)?cl(Math.round(v*20)/20,1.2,6):d};
  function norm(c){const p=cfg||{},lay=['straight','corner','u','island'].includes(c.layout)?c.layout:p.layout||'straight',
      L=c.lengths||(lay===p.layout?p.lengths:[])||[],def=lay==='u'?[2.4,3,2.4]:lay==='corner'?[3,2.2]:[3.2],lengths=def.map((d,i)=>num(L[i],d)),
      f={...(p.facade||{}),...(c.facade||{})},t={...(p.top||{}),...(c.top||{})},h=c.handles||p.handles,up=c.upper!==undefined?c.upper:p.upper,
      q=k=>c[k]!==undefined?c[k]:p[k],tl=q('tall'),ap=q('apron');
    if(lay==='u')lengths[1]=Math.max(2.4,lengths[1]);if(lay==='island')lengths[0]=Math.max(1.8,lengths[0]);
    return{layout:lay,lengths,facade:{color:f.color||'#e9e4da',finish:FIN[f.finish]?f.finish:'film'},top:{color:t.color||'#d9d4cb',kind:TOPK[t.kind]?t.kind:'ldsp'},
      handles:['profile','bar','none'].includes(h)?h:'profile',uppers:(c.uppers!==undefined?c.uppers:p.uppers)!==false,
      upper:up&&up.color?{color:up.color,finish:FIN[up.finish]?up.finish:'film'}:null,fit:+(c.fit!==undefined?c.fit:p.fit)||0,
      /* форма под фото (необязательно): колонны, антресоли, вытяжка, ниша с микроволновкой, духовка не под варочной, цвет колонн, фартук */
      talls:Array.isArray(q('talls'))?q('talls'):null,mezz:cl(+q('mezz')||0,0,.6),hood:!!q('hood'),micro:q('micro')!=null&&q('micro')!==false?+q('micro'):-1,hobOven:q('hobOven')!==false,
      tall:tl&&tl.color?{color:tl.color,finish:FIN[tl.finish]?tl.finish:'film'}:null,
      apron:ap&&ap.color?{color:ap.color,kind:['oak','stone','tile','plain'].includes(ap.kind)?ap.kind:'plain'}:null}}
  const skey=c=>JSON.stringify([c.layout,c.lengths,c.handles,c.uppers,c.fit,c.talls,c.mezz,c.hood,c.micro,c.hobOven]);
  function set(c,instant){if(dead)return;const first=!kit;cfg=norm(c||{});matGoal();
    const key=skey(cfg);
    if(key!==sKey){sKey=key;rebuild()}
    if(cfg.layout!==lastLayout){lastLayout=cfg.layout;const v=viewOf(vName);goal.az=v.az;goal.el=v.el;goal.zm=1}
    goal.az=cl(goal.az,lim[0],lim[1]);
    if(first)warm();
    if(first||instant)snap();else kick()}
  /* прогрев: все шейдеры (фасад в веере, свечение «Вечера», зеркальный проход) собираются при монтаже, а не посреди прокрутки */
  function warm(){const hid=[];scene.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}});
    try{place();if(REFL)reflect();renderer.render(scene,cam);
      const cm=LOW?[]:[mFac,mUp,mTop,mFacT],cc=cm.map(m=>m.clearcoat);cm.forEach(m=>m.clearcoat=m.clearcoat>0?0:.001);renderer.render(scene,cam);cm.forEach((m,i)=>m.clearcoat=cc[i])}catch(e){}
    /* замер одного полного кадра, пока секция ещё за экраном: если устройство говорит «сильное», а рисует медленно,
       тени и зеркальный пол гаснут сразу, шейдеры пересоберутся до того, как кухню увидят */
    if(SHADOWS)try{const gl=renderer.getContext(),px=new Uint8Array(4),sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);sync();const t0=performance.now();if(REFL)reflect();renderer.render(scene,cam);sync();
      const ms=performance.now()-t0;canvas.dataset.probe=Math.round(ms);
      if(ms>35){fpsOff=true;key.castShadow=false;renderer.shadowMap.enabled=false;REFL=false;rfP.visible=false;rfRT.setSize(2,2);canvas.dataset.q='high-probe';scene.remove(hero);scene.remove(lamp);FAKE=true;fakeL();AOU.uAODir.value=AO_K.dirLow;FOLD=true;matGoal();
        renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),1.25));if(ex&&ex.degrade)ex.degrade(2);renderer.render(scene,cam)}}catch(e){} /* сразу собрать шейдеры без теней */
    for(const o of hid)o.visible=false;resize()}
  function open(on){openGoal=(on===undefined?openGoal<.5:!!on)?1:0;kick()}
  function detail(close,instant){
    vName='corner';goal.ev=0;goal.az=close?-.33:-.38;goal.el=close?.092:.112;goal.zm=close?.748:1
    if(instant)snap();else kick()
  }
  function view(name,instant){if(!cfg||dead)return;vName=VIEW_ORDER.includes(name)||name==='eye'?name:'corner';
    if(vName==='eye'){goal.ev=1;goal.yw=eye.yaw;goal.pt=eye.pt}
    else{const v=viewOf(vName);goal.ev=0;goal.az=cl(v.az,lim[0],lim[1]);goal.el=v.el;goal.zm=1}
    if(instant)snap();else kick()}
  function night(on){nightGoal=typeof on==='number'?cl(on):(on===undefined?nightGoal<.5:!!on)?1:0;kick()}

  /* жесты: вертикальную прокрутку страницы забирает браузер (touch-action: pan-y), нам достаётся горизонтальный жест и щипок */
  const pts=new Map();let moved=false,downT=0,downX=0,downY=0,lastTap=0,tapX=0,tapY=0,pinch=0,vaz=0,vel=0,lastMv=0,active=false;
  const pd=()=>{const[a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
  const onDown=e=>{if(e.pointerType==='mouse'&&e.button)return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    try{canvas.setPointerCapture(e.pointerId)}catch(_){}
    active=true;canvas.style.cursor='grabbing';
    if(pts.size===1){moved=false;downT=e.timeStamp;downX=e.clientX;downY=e.clientY;vaz=vel=0}else if(pts.size===2){pinch=pd();moved=true}};
  const onMove=e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
    if(pts.size===1){if(!moved&&Math.hypot(e.clientX-downX,e.clientY-downY)<6)return;moved=true;
      const s=2.8/Math.max(200,canvas.clientWidth),dt=Math.max(1,e.timeStamp-lastMv);lastMv=e.timeStamp;
      if(vName==='eye'){goal.yw=cl(goal.yw-dx*s*.8,-2.6,2.6);goal.pt=cl(goal.pt+dy*s*.6,-1,.45);kick();return}
      goal.az=cl(goal.az-dx*s,lim[0],lim[1]);goal.el=cl(goal.el+dy*s*.7,EL[0],EL[1]);
      vaz=mix(vaz,-dx*s/dt,.4);vel=mix(vel,dy*s*.7/dt,.4);kick()}
    else if(pts.size===2){const d=pd();if(pinch>0)goal.zm=cl(goal.zm*pinch/d,ZM[0],ZM[1]);pinch=d;kick()}};
  const onUp=e=>{if(!pts.delete(e.pointerId))return;
    if(pts.size===1){pinch=0;moved=true;return}
    canvas.style.cursor='grab';if(e.type!=='pointerup')return;
    if(!moved&&e.timeStamp-downT<350){ /* двойной тап листает ракурсы */
      if(taps&&e.timeStamp-lastTap<380&&Math.hypot(e.clientX-tapX,e.clientY-tapY)<40){lastTap=0;view(VIEW_ORDER[(VIEW_ORDER.indexOf(vName)+1)%VIEW_ORDER.length])}
      else{lastTap=e.timeStamp;tapX=e.clientX;tapY=e.clientY}}
    else if(moved&&vName!=='eye'&&e.timeStamp-lastMv<80){goal.az=cl(goal.az+vaz*160,lim[0],lim[1]);goal.el=cl(goal.el+vel*160,EL[0],EL[1]);kick()}};
  const onLeave=()=>{active=false};
  /* колесо приближает только после клика по канвасу или с Ctrl, иначе страница не прокрутится */
  const onWheel=e=>{if(wheel==='never'||!(wheel==='always'||active||e.ctrlKey))return;e.preventDefault();
    goal.zm=cl(goal.zm*Math.exp(e.deltaY*(e.deltaMode===1?16:1)*.0012),ZM[0],ZM[1]);kick()};
  canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointermove',onMove);
  canvas.addEventListener('pointerup',onUp);canvas.addEventListener('pointercancel',onUp);
  canvas.addEventListener('pointerleave',onLeave);canvas.addEventListener('wheel',onWheel,{passive:false});

  /* кружок-джойстик на сенсорных экранах: на самом канвасе вертикальный свайп листает страницу, а на кружке палец
     крутит модель во все стороны, в том числе наклоняет вверх и вниз (просьба тестировщика 04.12) */
  if(pad===true||(pad==='auto'&&matchMedia('(pointer: coarse)').matches)){
    if(!document.getElementById('k3pad-css')){const st=document.createElement('style');st.id='k3pad-css';st.textContent=
      '.k3pad{position:absolute;z-index:5;width:56px;height:56px;margin:0;padding:0;border:1px solid rgba(0,0,0,.12);border-radius:50%;background:rgba(255,255,255,.9);color:#2a2a2a;box-shadow:0 4px 14px rgba(0,0,0,.16);touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;display:grid;place-items:center;cursor:grab}'+
      '.k3pad svg{width:34px;height:34px;transition:transform .15s ease;pointer-events:none}.k3pad.on{background:#fff;cursor:grabbing}.k3pad.on svg{transform:scale(.9)}'+
      '.k3pad:before{content:"";position:absolute;inset:-1px;border-radius:50%;border:2px solid currentColor;opacity:0;pointer-events:none}'+
      '.k3pad.hello:before{animation:k3pad 1.4s ease-out 2}@keyframes k3pad{0%{opacity:.5;transform:scale(1)}100%{opacity:0;transform:scale(1.55)}}'+
      '@media (prefers-reduced-motion: reduce){.k3pad.hello:before{animation:none}}';document.head.appendChild(st)}
    padEl=document.createElement('button');padEl.type='button';padEl.className='k3pad';padEl.setAttribute('aria-label','Вращать модель: ведите пальцем по кружку');
    padEl.innerHTML='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 4.5l-3 3M17 4.5l3 3M17 29.5l-3-3M17 29.5l3-3M4.5 17l3-3M4.5 17l3 3M29.5 17l-3-3M29.5 17l-3 3"/><path d="M11.5 14.2 17 11.4l5.5 2.8-5.5 2.8zM11.5 14.2v5.6l5.5 2.8v-5.6M22.5 14.2v5.6L17 22.6"/></svg>';
    let pid=null,px=0,py=0;
    padEl.addEventListener('pointerdown',e=>{pid=e.pointerId;px=e.clientX;py=e.clientY;padEl.classList.add('on');padEl.classList.remove('hello');try{padEl.setPointerCapture(pid)}catch(_){}e.preventDefault()});
    padEl.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;const dx=(e.clientX-px)*1.6,dy=(e.clientY-py)*1.6;px=e.clientX;py=e.clientY;
      const s=2.8/Math.max(200,canvas.clientWidth);
      if(vName==='eye'){goal.yw=cl(goal.yw-dx*s*.8,-2.6,2.6);goal.pt=cl(goal.pt+dy*s*.6,-1,.45)}
      else{goal.az=cl(goal.az-dx*s,lim[0],lim[1]);goal.el=cl(goal.el+dy*s*.7,EL[0],EL[1])}kick()});
    const padUp=e=>{if(e.pointerId!==pid)return;pid=null;padEl.classList.remove('on')};
    padEl.addEventListener('pointerup',padUp);padEl.addEventListener('pointercancel',padUp);
    padEl.addEventListener('click',e=>e.preventDefault());
    const placePad=()=>{const par=canvas.offsetParent;if(!par||!canvas.offsetWidth){padEl.style.display='none';return}
      if(padEl.parentNode!==par)par.appendChild(padEl);padEl.style.display='';
      padEl.style.left=(canvas.offsetLeft+canvas.offsetWidth-56-12)+'px';padEl.style.top=(canvas.offsetTop+canvas.offsetHeight-56-12)+'px'};
    padEl._place=placePad;placePad();
    if('IntersectionObserver' in window){const pio=new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();setTimeout(()=>padEl&&padEl.classList.add('hello'),700)}},{threshold:.6});pio.observe(canvas);padEl._io=pio}}

  function resize(){if(padEl)padEl._place();const w=canvas.clientWidth|0,h=canvas.clientHeight|0;if(!w||!h||dead)return;renderer.setSize(w,h,false);if(REFL)rfSize();cam.aspect=w/h;cam.updateProjectionMatrix();draw()}
  const lost=ev=>{ev.preventDefault();dead=true;cancelAnimationFrame(raf);onFail&&onFail(new Error('webglcontextlost'))};
  canvas.addEventListener('webglcontextlost',lost);
  const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
  /* extra: страница может достроить свой мир вокруг кухни (шоурум ОЛДИ): получает three, сцену и камеру, tick(dt) вызывается каждый кадр */
  /* info: двери, модули и ход сборки, чтобы страница могла вынуть фасад и пустить круги по полу (Прайд) */
  if(extra){try{ex=extra({T,scene,cam,renderer,canvas,kick:()=>kick(),rig,box:()=>cur.b,info:()=>({doors,slides,items,tA,aEnd,kit})})||null}catch(e){ex=null}}
  function replay(){if(!kit||dead)return;man=-1;tA=0;applyAppear();kick()}
  /* appear(t): сборка по прокрутке, 0 разобрана, 1 собрана; appear(-1) возвращает обычную анимацию */
  function appear(t){man=t<0?-1:cl(t);if(man>=0&&kit){tA=man*aEnd;applyAppear()}kick()}
  /* tone: цвет пола и стен на лету (фон секции меняется под цвет RAL) */
  function setTone(t){if(t.wall)mWall.color.set(t.wall);if(t.floor)mFloor.color.set(t.floor);kick()}
  function frame(b,l){fbox=b?b.slice():null;goal.b=fbox?fbox.slice():kbox.slice();if(l)lbox=l.slice();if(kit&&l)fitLight(lbox);kick()}
  /* restage(fn): страница сама задаёт порядок сборки (СтройМебель: день 1 низ, день 2 верх). fn(item) отдаёт новую задержку d */
  function restage(fn){if(!kit||dead)return 0;for(const it of items)it.d=fn(it);aEnd=items.reduce((m,it)=>Math.max(m,it.d),0)+.55;if(man>=0){tA=man*aEnd;applyAppear()}kick();return aEnd}
  /* win(k): яркость пятна от окна 0..1 (1 по умолчанию) */
  function win(k){winK=cl(+k);winL();kick()}
  return{detail,picture(){draw();return canvas.toDataURL("image/webp",.88)},set,open,view,night,frame,resize,replay,appear,restage,prewarm,shot,blend,win,tone:setTone,kick:()=>kick(),
    cam:()=>({...cNow,c:cNow.c.slice(),shots:Object.keys(SHOTS)}),anchor:n=>anchor(n).slice(),
    quality:()=>({low:LOW,shadows:renderer.shadowMap.enabled&&key.castShadow,dpr:renderer.getPixelRatio()}),
    dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();if(padEl){if(padEl._io)padEl._io.disconnect();padEl.remove();padEl=null}
      canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('pointerdown',onDown);canvas.removeEventListener('pointermove',onMove);
      canvas.removeEventListener('pointerup',onUp);canvas.removeEventListener('pointercancel',onUp);canvas.removeEventListener('pointerleave',onLeave);canvas.removeEventListener('wheel',onWheel);
      for(const g of tmp)g.dispose();for(const g of kept)g.dispose();for(const g of shared)g.dispose();for(const m of mats)m.dispose();
      for(const g of rbs.values())g.dispose();for(const m of csMats){m.userData.rt.dispose();m.dispose()}
      for(const o of[csA,csB,csC,quadG,blurM,mixM,bakeS.overrideMaterial,rfRT,rfM,rfP.geometry])o.dispose();
      for(const t of[tWhite,tWood,tVein,tSpeck,tBlob,tGlow,tRad,tAO,tUnder,tFloor,tWin,env])t.dispose();if(tAOL)tAOL.dispose();twigs.dispose();renderer.dispose()}}
}
