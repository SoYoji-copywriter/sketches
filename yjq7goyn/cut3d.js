/* Ремстрой: шкаф на распил поверх движка kitchen3d.
   Кухня движка скрыта: от него свет, студийное окружение, тени и камера (blend).
   Здесь: шкаф 1400×2100×500 из 16 деталей. По прокрутке он разлетается, на деталях появляются номера-наклейки
   и подсвечивается кромка, детали ложатся плашмя на два листа ЛДСП 2800×2070 и лист ДВПО по карте раскроя
   (наклейка прижимается, когда деталь легла), потом шкаф собирается обратно и открывает двери.
   Детали и раскрой считают те же правила, что и калькулятор на странице (cabParts, pack). Размеры в мм, сцена в метрах. */
import {mount as kMount} from './kitchen3d.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,eo=x=>1-Math.pow(1-x,3);
const seg=(p,a,b)=>cl((p-a)/(b-a));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c};

/* доли прокрутки сцены: страница берёт те же числа для подписей */
export const PH={split:[.05,.24],lay:[.3,.56],asm:[.66,.88],open:[.91,.98]};
export const SHEET={l:2800,w:2070,trim:10,kerf:4},DVPO={l:2745,w:1700};
export const DEMO={W:1400,H:2100,D:500,sh:6,dn:2,back:true};

/* ---------- детали шкафа: те же правила, что у калькулятора ---------- */
const TT=16,PL=80;
export function cabParts(c){const{W,H,D,sh,dn,back}=c,iw=W-2*TT,ps=[];
  const P=(n,l,w,e,k='ldsp',t=TT)=>ps.push({n,l,w,e,k,t});
  P('Боковина',H,D,1);P('Боковина',H,D,1);P('Крыша',iw,D,1);P('Дно',iw,D,1);
  P('Цоколь',iw,PL,0);P('Цоколь задний',iw,PL,0);
  const div=W>1000,sw=div?(iw-TT)/2:iw;
  if(div)P('Стойка',H-PL-2*TT,D-20,1);
  for(let i=0;i<sh;i++)P('Полка',Math.round(sw-2),D-20,1);
  const dh=H-PL-4,dw=Math.round((W-4-2*(dn-1))/dn);
  for(let i=0;i<dn;i++)P('Дверь',dh,dw,4);
  if(back)P('Задняя стенка',H-PL-4,W-4,0,'dvpo',3.2);
  return ps}
/* раскрой: двухэтапная гильотина. Полосы поперёк листа, в полосе столбики, в столбике детали одна над другой */
export function pack(list,S=SHEET){const L=S.l-2*S.trim,Hh=S.w-2*S.trim,k=S.kerf,sheets=[];
  const its=list.map((p,i)=>{let l=Math.max(p.l,p.w),w=Math.min(p.l,p.w),rot=false;if(l>L){[l,w]=[w,l];rot=true}return{i,l,w,rot}}).sort((a,b)=>b.w-a.w||b.l-a.l);
  for(const it of its){let best=null;
    for(const s of sheets)for(const r of s.rows){
      for(const c of r.cols)if(c.len>=it.l&&r.h-c.used-k>=it.w){const sc=(r.h-c.used-k-it.w)+(c.len-it.l)*.2;if(!best||sc<best.sc)best={sc,s,r,c}}
      if(r.x+it.l<=L&&it.w<=r.h){const sc=r.h-it.w+1;if(!best||sc<best.sc)best={sc,s,r,c:null}}}
    if(best){const{s,r,c}=best;if(c){it.x=c.x;it.y=r.y+c.used+k;c.used+=k+it.w}else{it.x=r.x;it.y=r.y;r.cols.push({x:r.x,len:it.l,used:it.w});r.x+=it.l+k}it.s=sheets.indexOf(s);continue}
    let s=sheets.find(s=>s.y+it.w<=Hh);if(!s){s={rows:[],y:0};sheets.push(s)}
    const r={y:s.y,h:it.w,x:0,cols:[{x:0,len:it.l,used:it.w}]};s.rows.push(r);s.y+=it.w+k;it.x=0;it.y=r.y;r.x=it.l+k;it.s=sheets.indexOf(s)}
  const area=list.reduce((a,p)=>a+p.l*p.w,0);its.sort((a,b)=>a.i-b.i);
  return{n:sheets.length,its,waste:sheets.length?1-area/(sheets.length*S.l*S.w):0}}

export async function mount(canvas,{onFail,maxDpr=1.6,quality='auto',color='#ebe3cb',accent='#c4501d'}={}){
  let W=null,onFrame=null;
  const K=await kMount(canvas,{onFail,maxDpr,quality,room:false,floor:false,taps:false,wheel:'never',keyDir:[.42,.78,.5],azLim:[-1.4,1.4],
    fitPortrait:false,window:false,halos:false,extra:a=>{W=world(a);return W}});
  if(!K||!W)return null;
  W.K=K;K.frame([-1.6,0,-1.6,1.6,2.6,1.8],[-3.2,0,-3.3,3.2,2.7,3.3]);
  K.set({layout:'straight',lengths:[1.2],facade:{color:'#e9e6df',finish:'film'},top:{color:'#c49a66',kind:'oak'},handles:'none',uppers:false},true);
  K.view('front',true);W.hideKit();await W.ready;W.warm();

  function world({T,scene,cam,renderer,canvas,kick,info}){
  const SH=()=>renderer.shadowMap.enabled,shDirty=()=>{if(SH())renderer.shadowMap.needsUpdate=true};
  const tmpG=[],texs=[],mats=[];
  const tex=(c,srgb=true,wrap=true)=>{const t=new T.CanvasTexture(c);if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;texs.push(t);return t};

  /* ---------- текстуры ---------- */
  /* торец без кромки: опилки ДСП */
  const tChip=tex(cv(256,256,(g,w,h)=>{g.fillStyle='#bfa57f';g.fillRect(0,0,w,h);const r=rng(7);
    for(let i=0;i<2600;i++){const v=r();g.fillStyle=v<.5?`rgba(120,90,55,${.25+r()*.35})`:`rgba(235,215,180,${.25+r()*.35})`;g.fillRect(r()*w,r()*h,1+r()*2.6,1+r()*1.6)}}));
  /* лист ЛДСП под деталями: тонкая штриховка, как обрезки на карте раскроя */
  const tHatch=tex(cv(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(60,50,35,.2)';g.lineWidth=3;
    for(let i=-2;i<4;i++){g.beginPath();g.moveTo(i*w/2,h);g.lineTo(i*w/2+h,0);g.stroke()}}));
  /* ДВПО: белая сторона с лёгкой фактурой */
  const tFib=tex(cv(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const r=rng(3);for(let i=0;i<900;i++){g.fillStyle=`rgba(120,100,80,${r()*.06})`;g.fillRect(r()*w,r()*h,2,1)}}));
  /* тень под приподнятой наклейкой */
  const tBlob=tex(cv(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}),false,false);
  /* наклейки: атлас 4×4, номер чертёжным моноширинным */
  const LC=4,LW=256,LH=150;
  const atlasC=document.createElement('canvas');atlasC.width=LW*LC;atlasC.height=LH*LC;
  const drawAtlas=()=>{const g=atlasC.getContext('2d');g.clearRect(0,0,atlasC.width,atlasC.height);
    for(let n=1;n<=16;n++){const x=((n-1)%LC)*LW,y=((n-1)/LC|0)*LH,p=8,r=10;
      g.save();g.translate(x,y);g.beginPath();g.roundRect(p,p,LW-2*p,LH-2*p,r);g.fillStyle='#fbfaf6';g.fill();
      g.lineWidth=2;g.strokeStyle='rgba(40,38,34,.22)';g.stroke();g.clip();
      g.fillStyle=accent;g.fillRect(p,p,22,LH-2*p);
      g.fillStyle='#24252a';g.font='600 96px "Martian Mono", ui-monospace, monospace';g.textBaseline='middle';g.textAlign='left';
      g.fillText(String(n).padStart(2,'0'),p+34,LH/2+5);
      /* штрихи как на настоящей наклейке */
      const r2=rng(n*13);let bx=LW-p-40;for(let i=0;i<8;i++){const bw=1+(r2()*4|0);g.fillRect(bx,p+26,bw,LH-2*p-52);bx+=bw+2+(r2()*3|0)}
      g.restore()}};
  drawAtlas();const tLab=tex(atlasC,true,false);
  const fontReady=(document.fonts&&document.fonts.load?Promise.race([document.fonts.load('600 84px "Martian Mono"'),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).then(()=>{drawAtlas();tLab.needsUpdate=true}).catch(()=>{});
  const ready=fontReady;

  /* ---------- материалы ---------- */
  const S=(c,r,o={})=>{const m=new T.MeshStandardMaterial({color:c,roughness:r,...o});mats.push(m);return m};
  const mFace=S(color,.58),mChip=S('#ffffff',.92,{map:tChip}),mEdgeT=S(color,.5);
  const mBackF=S('#f1eee7',.7,{map:tFib}),mBackB=S('#8a6a4a',.95);
  const mSheet=S(color,.62,{map:tHatch,transparent:true,opacity:0}),mSheetE=S('#ffffff',.92,{map:tChip,transparent:true,opacity:0});
  const mDvS=S('#e9e4da',.75,{map:tHatch,transparent:true,opacity:0}),mDvE=S('#8a6a4a',.95,{transparent:true,opacity:0});
  const mHandle=S('#2b2c2f',.35,{metalness:.7});
  const mEdge=S(accent,.42,{emissive:accent,emissiveIntensity:.45,transparent:true,opacity:0});
  const mLab=new T.MeshStandardMaterial({map:tLab,roughness:.6,transparent:true,opacity:0,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});mats.push(mLab);
  const mLabSh=new T.MeshBasicMaterial({color:'#2a2418',alphaMap:tBlob,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});mats.push(mLabSh);
  const mCatch=new T.ShadowMaterial({opacity:.16,depthWrite:false});mats.push(mCatch);
  const FADE=[mSheet,mSheetE,mDvS,mDvE];

  /* ---------- геометрия ---------- */
  const root=new T.Group();scene.add(root);
  const catcher=new T.Mesh(new T.PlaneGeometry(16,16),mCatch);catcher.rotation.x=-Math.PI/2;catcher.position.y=.0005;catcher.receiveShadow=true;root.add(catcher);tmpG.push(catcher.geometry);
  /* брусок с UV в метрах: опилки на торцах не растягиваются */
  function board(L,t,Wd,face=mFace,edge=mChip,back=null){const g=new T.BoxGeometry(L,t,Wd);const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));let u,v;
      if(ax>.5){u=p.getZ(i);v=p.getY(i)}else if(ay>.5){u=p.getX(i);v=p.getZ(i)}else{u=p.getX(i);v=p.getY(i)}uv.setXY(i,u*2.2,v*2.2)}
    tmpG.push(g);return new T.Mesh(g,[edge,edge,face,back||face,edge,edge])}
  const gBox=new T.BoxGeometry(1,1,1),gPl=new T.PlaneGeometry(1,1);gPl.rotateX(-Math.PI/2);tmpG.push(gBox,gPl);
  const basis=(X,Z)=>{const x=new T.Vector3(...X),z=new T.Vector3(...Z),y=new T.Vector3().crossVectors(z,x);return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
  const qE=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'));

  /* ---------- шкаф ---------- */
  const C=DEMO,m=v=>v/1000,Wm=m(C.W),Hm=m(C.H),Dm=m(C.D),Tm=m(TT),PLm=m(PL),iw=Wm-2*Tm,sw=(iw-Tm)/2;
  const list=cabParts(C),ldsp=list.filter(p=>p.k==='ldsp'),PK=pack(ldsp);
  const Xv=[1,0,0],Yv=[0,1,0],Zv=[0,0,1],Xn=[-1,0,0],Zn=[0,0,-1],Yn=[0,-1,0];
  /* где деталь стоит в собранном шкафу: центр, оси (X вдоль длины, Z вдоль ширины), кромка по сторонам [+z,-z,+x,-x], разлёт */
  const sy=[1,2,3].map(k=>PLm+Tm+(Hm-PLm-2*Tm)*k/4);
  const POSE=[
    {c:[-Wm/2+Tm/2,Hm/2,0],X:Yv,Z:Zv,e:[1,0,0,0],ex:[-.62,.04,.16],er:[0,.75,0]},
    {c:[Wm/2-Tm/2,Hm/2,0],X:Yv,Z:Zn,e:[0,1,0,0],ex:[.62,.04,.16],er:[0,-.35,0]},
    {c:[0,Hm-Tm/2,0],X:Xv,Z:Zv,e:[1,0,0,0],ex:[0,.42,.12],er:[.55,0,0]},
    {c:[0,PLm+Tm/2,0],X:Xv,Z:Zv,e:[1,0,0,0],ex:[0,.1,.82],er:[.5,0,0]},
    {c:[0,PLm/2,Dm/2-.02-Tm/2],X:Xv,Z:Yn,e:[0,0,0,0],ex:[0,0,1.22],er:[0,0,0]},
    {c:[0,PLm/2,-Dm/2+.05+Tm/2],X:Xv,Z:Yn,e:[0,0,0,0],ex:[0,.02,-.5],er:[0,0,0]},
    {c:[0,PLm+Tm+(Hm-PLm-2*Tm)/2,-.01],X:Yv,Z:Zv,e:[1,0,0,0],ex:[0,.14,.3],er:[0,1,0]},
    ...[0,1,2].map(k=>({c:[-Tm/2-sw/2,sy[k]+Tm/2,-.01],X:Xv,Z:Zv,e:[1,0,0,0],ex:[-.2,-.06+k*.05,.55+k*.1],er:[.55,.12,0]})),
    ...[0,1,2].map(k=>({c:[Tm/2+sw/2,sy[k]+Tm/2,-.01],X:Xv,Z:Zv,e:[1,0,0,0],ex:[.2,-.06+k*.05,.55+k*.1],er:[.55,-.12,0]})),
    {c:[-Wm/2+.002+m(list[13].w)/2,PLm+.002+m(list[13].l)/2,Dm/2+Tm/2+.001],X:Yv,Z:Xv,e:[1,1,1,1],ex:[-.82,.02,1.05],er:[0,.55,0],door:-1},
    {c:[Wm/2-.002-m(list[14].w)/2,PLm+.002+m(list[14].l)/2,Dm/2+Tm/2+.001],X:Yv,Z:Xv,e:[1,1,1,1],ex:[.82,.02,1.05],er:[0,-.55,0],door:1},
    {c:[0,PLm+.002+m(list[15].l)/2,-Dm/2-.0016],X:Yv,Z:Xv,e:[0,0,0,0],ex:[0,.06,-.62],er:[0,0,0]}];

  /* ---------- раскладка листов: в ряд на широком экране, столбиком на телефоне ---------- */
  const SL=m(SHEET.l),SWd=m(SHEET.w),DL=m(DVPO.l),DW=m(DVPO.w),G=.12;
  function sheetsAt(port){const n=PK.n,out=[];
    if(port){const H=n*SWd+G*n+DW;let z=-H/2;for(let s=0;s<n;s++){out.push([0,z+SWd/2]);z+=SWd+G}out.push([0,z+DW/2]);return{sh:out,b:[-SL/2,0,-H/2,SL/2,.04,H/2]}}
    const Wt=n*SL+G*(n-1),H=SWd+G+DW;let x=-Wt/2;for(let s=0;s<n;s++){out.push([x+SL/2,-H/2+SWd/2]);x+=SL+G}out.push([0,-H/2+SWd+G+DW/2]);
    return{sh:out,b:[-Wt/2,0,-H/2,Wt/2,.04,H/2]}}

  const sheets=[];
  for(let s=0;s<PK.n;s++){const b=board(SL,Tm,SWd,mSheet,mSheetE);b.position.y=Tm/2;root.add(b);b.receiveShadow=true;sheets.push(b)}
  {const b=board(DL,.0032,DW,mDvS,mDvE);b.position.y=.0016;root.add(b);b.receiveShadow=true;sheets.push(b)}
  tHatch.repeat.set(3,3);

  /* ---------- детали ---------- */
  const R=rng(11),parts=[],v3=new T.Vector3();
  list.forEach((p,i)=>{const P=POSE[i],dv=p.k==='dvpo',L=m(Math.max(p.l,p.w)),Wd=m(Math.min(p.l,p.w)),t=m(p.t);
    const g=new T.Group();root.add(g);
    const b=dv?board(L,t,Wd,mBackF,mBackB,mBackB):board(L,t,Wd);b.castShadow=b.receiveShadow=true;g.add(b);
    /* кромка: полоса на торце и тонкая лента по краю лицевой стороны (её видно сверху на листе) */
    const strips=[];if(!dv){const e=P.e,bw=.012,th=t*1.06;
      const add=(sx,sy2,sz,x,y,z,mt)=>{const o=new T.Mesh(gBox,mt);o.scale.set(sx,sy2,sz);o.position.set(x,y,z);g.add(o);strips.push(o)};
      if(e[0]){add(L,th,.0014,0,0,Wd/2+.0007,mEdge);add(L,.0006,bw,0,t/2+.0003,Wd/2-bw/2,mEdge)}
      if(e[1]){add(L,th,.0014,0,0,-Wd/2-.0007,mEdge);add(L,.0006,bw,0,t/2+.0003,-Wd/2+bw/2,mEdge)}
      if(e[2]){add(.0014,th,Wd,L/2+.0007,0,0,mEdge);add(bw,.0006,Wd,L/2-bw/2,t/2+.0003,0,mEdge)}
      if(e[3]){add(.0014,th,Wd,-L/2-.0007,0,0,mEdge);add(bw,.0006,Wd,-L/2+bw/2,t/2+.0003,0,mEdge)}}
    /* наклейка с номером: на лицевой стороне, ближе к одному концу */
    const lh=Math.min(.2,Wd*.75),lw=lh*LW/LH,lg=new T.PlaneGeometry(lw,lh);lg.rotateX(-Math.PI/2);
    {const uv=lg.attributes.uv,cx=(i%LC)/LC,cy=1-((i/LC|0)+1)/LC;for(let k=0;k<uv.count;k++)uv.setXY(k,cx+uv.getX(k)/LC,cy+uv.getY(k)/LC)}tmpG.push(lg);
    const lab=new T.Group(),lm=new T.Mesh(lg,mLab),ls=new T.Mesh(gPl,mLabSh);ls.scale.set(lw*1.25,1,lh*1.5);ls.position.y=.0004;
    lab.add(ls,lm);ls.userData={};const lx=L>.9?-L/2+Math.min(.34,L*.2)+lw/2:0;lab.position.set(lx,t/2+.0005,0);g.add(lab);
    /* ручка: только у собранного шкафа */
    let hd=null;if(P.door){hd=new T.Mesh(gBox,mHandle);hd.scale.set(.18,.022,.014);hd.position.set(-.06,t/2+.011,(P.door<0?1:-1)*(Wd/2-.05));hd.castShadow=true;g.add(hd)}
    const qa=basis(P.X,P.Z),qe=qE(...P.er).multiply(qa);
    parts.push({i,g,b,strips,lab,lm,ls,hd,L,Wd,t,dv,
      pA:new T.Vector3(...P.c),qA:qa,pE:new T.Vector3(...P.c).add(new T.Vector3(...P.ex)),qE:qe,
      pF:new T.Vector3(),qF:new T.Quaternion(),door:P.door||0,lw0:lw,lh0:lh,pressed:false,pt:1,lift:1,sq:0})});

  /* куда ложится каждая деталь: из раскроя, ДВПО на свой лист */
  let layPort=null,layB=null;
  function layout(port){if(layPort===port)return;layPort=port;const A=sheetsAt(port);layB=A.b;
    A.sh.forEach(([x,z],k)=>sheets[k].position.set(x,sheets[k].position.y,z));
    for(const q of parts){if(q.dv){const s=A.sh[A.sh.length-1];q.pF.set(s[0]-DL/2+.01+q.L/2,.0032+q.t/2,s[1]-DW/2+.01+q.Wd/2);q.qF.identity();continue}
      const it=PK.its.find(o=>list.indexOf(ldsp[o.i])===q.i),s=A.sh[it.s],tr=m(SHEET.trim);
      q.pF.set(s[0]-SL/2+tr+m(it.x)+m(it.l)/2,Tm+q.t/2,s[1]-SWd/2+tr+m(it.y)+m(it.w)/2);
      q.qF.setFromAxisAngle(new T.Vector3(0,1,0),it.rot?Math.PI/2:0)}
    KS=null;shDirty()}

  /* порядок: разлёт с дверей, раскладка по листам, сборка как в инструкции */
  const N=parts.length,rank=(arr)=>{const r=new Array(N);arr.forEach((v,k)=>r[v]=k);return r};
  const oSplit=rank([13,14,15,0,1,2,4,5,3,6,7,10,8,11,9,12]);
  const lOrder=parts.map(q=>q.i).sort((a,b)=>{const A=PK.its.find(o=>list.indexOf(ldsp[o.i])===a),B=PK.its.find(o=>list.indexOf(ldsp[o.i])===b);
    if(!A)return 1;if(!B)return-1;return A.s-B.s||A.y-B.y||A.x-B.x});
  const oLay=rank(lOrder),oAsm=rank([3,4,5,0,1,2,6,7,8,9,10,11,12,15,13,14]);
  const stag=(v,r,span=.5)=>{const d=r/(N-1)*span;return cl((v-d)/(1-span))};

  /* ---------- состояние ---------- */
  const tg={split:0,lay:0,asm:0,open:0},cu={...tg};
  const P0=new T.Vector3(),P1=new T.Vector3(),Q0=new T.Quaternion(),yAx=new T.Vector3(0,1,0),qTmp=new T.Quaternion();
  let edgeK=0,labK=0;
  function apply(){
    const sK=sm(seg(cu.lay,0,.16))*(1-sm(seg(cu.asm,.5,.95)));
    for(const mt of FADE){mt.opacity=sK;mt.transparent=sK<.999;mt.depthWrite=sK>.5}for(const s of sheets)s.visible=sK>.005;
    edgeK=Math.max(sm(seg(cu.split,.3,.9)),cu.lay>0?1:0)*(1-sm(seg(cu.asm,.55,.95)));mEdge.opacity=edgeK;
    labK=sm(seg(cu.split,.28,.8))*(1-sm(seg(cu.asm,.72,1)));mLab.opacity=labK;
    const op=sm(cu.open);
    for(const q of parts){const g=q.g;
      if(cu.asm>0){const t=sm(stag(cu.asm,oAsm[q.i],.55));P0.lerpVectors(q.pF,q.pA,t);P0.y+=Math.sin(Math.PI*t)*.42;Q0.slerpQuaternions(q.qF,q.qA,sm(cl(t*1.25-.1)))}
      else if(cu.lay>0){const t=sm(stag(cu.lay,oLay[q.i],.6));P0.lerpVectors(q.pE,q.pF,t);P0.y+=Math.sin(Math.PI*t)*.32;Q0.slerpQuaternions(q.qE,q.qF,sm(cl(t*1.2)));q.lt=t}
      else{const t=eo(stag(cu.split,oSplit[q.i],.45));P0.lerpVectors(q.pA,q.pE,t);Q0.slerpQuaternions(q.qA,q.qE,t)}
      if(cu.lay<=0)q.lt=0;else if(cu.asm>0)q.lt=1;
      /* двери в конце открываются на петлях */
      if(q.door&&op>0&&cu.asm>=.999){const a=q.door*op*1.25,hx=q.door*Wm/2,hz=Dm/2+Tm;qTmp.setFromAxisAngle(yAx,a);
        P1.set(P0.x-hx,0,P0.z-hz).applyAxisAngle(yAx,a);P0.x=hx+P1.x;P0.z=hz+P1.z;Q0.premultiply(qTmp)}
      g.position.copy(P0);g.quaternion.copy(Q0);
      for(const s of q.strips)s.visible=edgeK>.01;
      q.lab.visible=labK>.01;
      /* наклейка: висит над деталью, пока та в воздухе; прижимается, когда деталь легла на лист */
      const lift=q.lift,sq=q.sq;q.lm.position.y=.016*lift;q.lm.rotation.x=.16*lift;q.lm.rotation.z=-.05*lift;
      const s=1+.07*sq;q.lm.scale.set(s,1,s);q.ls.visible=lift>.05;q.ls.scale.set(q.lw0*(1+lift*.15),1,q.lh0*(1+lift*.2));
      if(q.hd){const hk=1-sm(seg(cu.split,0,.25))*(1-sm(seg(cu.asm,.9,1)));q.hd.visible=hk>.02;q.hd.scale.set(.18*hk,.022,.014)}}
    mLabSh.opacity=.1*labK;shDirty()}

  /* ---------- камера ---------- */
  const fitD=(b,az,el,fov,fw,fh)=>{const c=[(b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2],asp=cam.aspect||1,tv=Math.tan(fov*Math.PI/360),th=tv*asp;
    const ca=Math.cos(az),sa=Math.sin(az),ce=Math.cos(el),se=Math.sin(el),rX=ca,rZ=-sa,uX=-sa*se,uY=ce,uZ=-ca*se,fX=sa*ce,fY=se,fZ=ca*ce;let d=.3;
    for(let i=0;i<8;i++){const x=(i&1?b[3]:b[0])-c[0],y=(i&2?b[4]:b[1])-c[1],z=(i&4?b[5]:b[2])-c[2],rr=x*rX+z*rZ,uu=x*uX+y*uY+z*uZ,ff=x*fX+y*fY+z*fZ;
      d=Math.max(d,ff+Math.abs(rr)/(th*fw),ff+Math.abs(uu)/(tv*fh))}return{target:c,d,az,el,fov,sx:0,sy:0}};
  let KS=null,ksAsp=0,pNow=0;
  function keys(){const port=cam.aspect<.9;layout(port);const F=port?34:30;
    const o=(b,az,el,fw,fh,sx=0,sy=0,f=F)=>({...fitD(b,az,el,f,fw,fh),sx,sy});
    const cab=[-.72,0,-.28,.72,2.12,.3],exp=[-1.5,0,-.75,1.5,2.56,1.6];
    const ox=port?0:.17;
    const CA=o(cab,.52,.16,port?.84:.5,port?.56:.74,ox,port?-.05:0);
    const CB=o(cab,.7,.2,port?.84:.5,port?.56:.74,ox,port?-.05:0);
    const EX=o(exp,.42,.3,port?.98:.62,port?.62:.8,ox,port?-.04:0);
    const EY=o(exp,.22,.38,port?.98:.62,port?.62:.8,ox,port?-.04:0);
    const LA=o(layB,0,1.2,port?.98:.7,port?.74:.8,port?0:.1,port?-.03:0);
    const LB=o(layB,.06,1.1,port?.96:.68,port?.72:.78,port?0:.1,port?-.03:0);
    const AS=o(cab,-.42,.18,port?.84:.5,port?.56:.74,ox,port?-.05:0);
    const EN=o([-.72,0,-.28,.72,2.12,1.0],-.3,.14,port?.9:.52,port?.58:.76,ox,port?-.05:0);
    return[[0,CA],[PH.split[0],CA],[PH.split[1],EX],[PH.lay[0],EY],[PH.lay[0]+.13,LA],[PH.asm[0],LB],[PH.asm[1],AS],[PH.open[0],AS],[PH.open[1],EN],[1,EN]]}
  function camAt(p){if(!W.K)return;if(!KS||ksAsp!==cam.aspect){ksAsp=cam.aspect;KS=keys()}
    let i=0;while(i<KS.length-2&&p>=KS[i+1][0])i++;const a=KS[i],b=KS[i+1];W.K.blend(a[1],b[1],seg(p,a[0],b[0]))}
  layout(cam.aspect<.9);

  return{K:null,ready,
    hideKit(){try{const k=info().kit;if(k)k.visible=false}catch(e){}shDirty()},
    tick(dt){let busy=false;const k=1-Math.exp(-dt*6.5);
      for(const p of['split','lay','asm','open']){const d=tg[p]-cu[p];if(Math.abs(d)>.0005){cu[p]+=d*k;busy=true}else cu[p]=tg[p]}
      for(const q of parts){const want=q.lt>=.985;
        if(want&&!q.pressed){q.pressed=true;q.pt=0}else if(!want&&q.pressed&&q.lt<.9){q.pressed=false}
        if(q.pressed){if(q.pt<1){q.pt=Math.min(1,q.pt+dt/.42);busy=true}const e=q.pt,a=cl(e/.38);q.lift=1-eo(a);q.sq=e<.38?sm(a):1-eo(cl((e-.38)/.62))}
        else{const d=1-q.lift;if(d>.002){q.lift+=d*k;busy=true}else q.lift=1;if(q.sq>.002){q.sq*=1-k;busy=true}else q.sq=0}}
      apply();return busy},
    late(){camAt(pNow);if(onFrame)onFrame(pNow)},
    degrade(){},
    warm(){const keep={...cu};Object.assign(cu,{split:1,lay:.5,asm:0,open:0});apply();const hid=[];root.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}});
      try{renderer.compile(scene,cam)}catch(e){}for(const o of hid)o.visible=false;Object.assign(cu,keep);apply();kick()},
    prog(p){pNow=p;tg.split=seg(p,...PH.split);tg.lay=seg(p,...PH.lay);tg.asm=seg(p,...PH.asm);tg.open=seg(p,...PH.open);kick()},
    snap(){Object.assign(cu,tg);apply();for(const q of parts){if(q.lt>=.985){q.pressed=true;q.pt=1;q.lift=0;q.sq=0}else{q.pressed=false;q.lift=1;q.sq=0}}apply();kick()},
    stats:{parts:list.length,sheets:PK.n,waste:PK.waste},
    dispose(){for(const g of tmpG)g.dispose();for(const m of mats)m.dispose();for(const t of texs)t.dispose();scene.remove(root)}}
  }
  return{
    prog:p=>W.prog(p),snap:()=>W.snap(),stats:W.stats,
    onFrame:f=>{onFrame=f},
    resize:()=>K.resize(),kick:()=>K.kick(),
    quality:()=>({...K.quality(),q:canvas.dataset.q}),
    dispose(){W.dispose();K.dispose()}}
}
