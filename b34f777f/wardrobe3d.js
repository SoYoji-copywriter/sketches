/* wardrobe3d: шкаф для наброска «МебельRoom».
   Свет и окружение как у kitchen3d: PMREM-студия, ACES, тёплый ключ и холодная подсветка. Ниша со спотами в потолке,
   углы и пятна под предметами запечены в текстуры (на телефоне живых теней нет, на ПК есть мягкая карта теней).
   1) Сцена «Чертёж становится шкафом»: progress(p) ровно за прокруткой, без таймеров. Линии чертежа рисуются на 2D-холсте overlay
      той же камерой, потом холст WebGL проявляется (материал), потом закрываются двери купе.
   2) 3D-вид конструктора: set(cfg), open(true|false), крутится пальцем или мышкой, pad:'auto' кружок на телефоне.
   Нужен только three.module.min.js рядом. */
const THREE_URL='./three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,seg=(p,a,b)=>cl((p-a)/(b-a));
const TB=.018,PL=.08,MZ=.42;
/* шкала сцены: доли прокрутки */
export const TL={wall:[.02,.13],outline:[.13,.25],div:[.25,.37],fill:[.37,.52],mat:[.54,.70],doors:[.72,.88],quote:.9};
const LABEL={rod:'верхняя одежда',rod2:'платья и рубашки',shelves:'шапки и сумки',drawers:'мелочи и перчатки',shoes:'обувь'};
/* одежда: четыре приглушённых тона */
const CLOTH=['#59626b','#c9bba3','#3e3c3a','#e3dccf'];

export async function mount(canvas,{onFail,overlay=null,scene:isScene=false,pad=false,maxDpr=1.75,font='Montserrat, sans-serif',photo=null}={}){
  let T,renderer;
  try{T=await import(THREE_URL);renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  /* уровни: на телефоне и слабых машинах тени запечены в текстуры, живой карты теней нет */
  const nav=navigator,phone=Math.min(innerWidth,innerHeight)<700,
    LOW=(nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4),RT=!phone&&!LOW;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,LOW?Math.min(maxDpr,1.3):maxDpr));renderer.setClearColor(0,0);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.86;
  if(RT){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false}
  canvas.dataset.q=RT?'high':'baked';
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(isScene?24:30,1,.1,60);
  let dead=false,raf=0;
  const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
  const ctex=(c,srgb)=>{const t=new T.CanvasTexture(c);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;return t};

  /* окружение: светлая студия, как у кухни. Сверху софтбокс, справа тёплый бокс, слева холодная полоса.
     Низкий ряд маленьких ярких квадратов: это потолочные споты, их отражение ложится точками на глянец стекла, как на фото m44 */
  {const envS=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
    const panel=(hex,k,sx,sy,sz,x,y,z,ry=0)=>{const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(k),side:T.DoubleSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);m.rotation.y=ry;envS.add(m)};
    panel('#8f877d',.55,40,40,40,0,0,0);panel('#b5ab9f',.7,40,.1,40,0,-4,0);
    panel('#fff4e6',3.4,12,.1,7,0,12,0);panel('#fff1dd',8,.1,8,3,14,6,10,-.6);
    panel('#e8eef8',9,.1,16,1.3,-9,1,12,.6);panel('#ffe7cc',1.3,16,6,.1,0,3,19);
    for(let i=0;i<5;i++){panel('#fff6e8',26,.34,.34,.1,-1.6+i*.8,1.25,10);panel('#fff6e8',16,.24,.24,.1,-1.1+i*.55,.75,10)}
    const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(envS,.02).texture;pm.dispose();
    envS.traverse(o=>o.material&&o.material.dispose());bx.dispose()}
  scene.environmentIntensity=.7;
  const hemi=new T.HemisphereLight(0xfffaf2,0xd9cfc0,.3);scene.add(hemi);
  /* ключевой тёплый свет спереди справа сверху, холодная подсветка слева: левая стена ниши больше не серая */
  const key=new T.DirectionalLight(0xffe9d2,2.5);scene.add(key);scene.add(key.target);
  if(RT){key.castShadow=true;const s=key.shadow;s.mapSize.set(2048,2048);s.radius=4;s.bias=-.0004;s.normalBias=.01;s.camera.near=.5;s.camera.far=18}
  const fillL=new T.DirectionalLight(0xdbe6f4,.5);fillL.position.set(-3.5,2.2,4);scene.add(fillL);
  /* свет от спотов: падает сверху на двери и стены, к полу слабее */
  const spotL=new T.PointLight(0xfff0de,2.2,0,2);if(!LOW)scene.add(spotL);

  /* материалы */
  const tl=new T.TextureLoader();let oakT=null;
  try{oakT=await tl.loadAsync(new URL('./img/wood.webp',import.meta.url).href);oakT.colorSpace=T.SRGBColorSpace;oakT.wrapS=oakT.wrapT=T.RepeatWrapping;oakT.anisotropy=4}catch(e){oakT=null}
  const S=(o)=>new T.MeshStandardMaterial(o),P=(o)=>new T.MeshPhysicalMaterial(o);
  const M={carc:S({color:'#ece6da',roughness:.7}),edge:S({color:'#f6f2ea',roughness:.36}),inner:S({color:'#e6dfd2',roughness:.85}),
    metal:S({color:'#e4e4e2',metalness:1,roughness:.16}),front:S({color:'#ece6da',roughness:.5}),plinth:S({color:'#cfc7b9',roughness:.8}),
    hanger:S({color:'#c39c6c',roughness:.45}),
    wall:S({color:'#f2f0eb',roughness:.95,transparent:true}),floor:S({color:'#ebe6dd',roughness:.6,transparent:true}),ceil:S({color:'#f6f5f1',roughness:.95,transparent:true}),
    cloth:CLOTH.map(c=>S({color:c,roughness:.92})),shoe:['#2d2a27','#7b5a3f','#e9e4dc','#4a4f57'].map(c=>S({color:c,roughness:.55})),
    box:['#d8cdbb','#bdb19d','#a7ae9f','#e4ddd0'].map(c=>S({color:c,roughness:.85})),case:S({color:'#3b3d40',roughness:.5}),
    hole:new T.MeshBasicMaterial({color:'#4a4038'}),
    spot:new T.MeshBasicMaterial({color:new T.Color('#fffaf0').multiplyScalar(1.6),toneMapped:false}),ring:S({color:'#eeeeec',metalness:.5,roughness:.3})};
  /* корпус: лицевая сторона (+z) светлая кромка 16 мм, остальные стороны цвет корпуса */
  const CM=[M.carc,M.carc,M.carc,M.carc,M.edge,M.carc];
  /* двери: свои копии, прозрачность для появления и «смотреть внутрь». userData.o: собственная прозрачность стекла */
  const D={ldsp:S({color:'#ece6da',roughness:.5}),mirror:S({color:'#ffffff',map:mirT(),metalness:.35,roughness:.05,envMapIntensity:1.6}),
    frost:P({color:'#e3e6e3',roughness:.46,clearcoat:.9,clearcoatRoughness:.1}),white:P({color:'#f4f3ef',roughness:.22,clearcoat:1,clearcoatRoughness:.08}),
    oak:S({color:'#dccfbd',map:oakT,roughness:.6}),black:S({color:'#232323',metalness:.5,roughness:.42}),alu:S({color:'#d6d6d4',metalness:1,roughness:.26}),
    wprof:S({color:'#f3f2ee',roughness:.35}),
    frost2:P({color:'#e3e3cb',roughness:.5,clearcoat:1,clearcoatRoughness:.05}),
    gprof:S({color:'#cbb597',metalness:.75,roughness:.3,envMapIntensity:1.15}),ghi:S({color:'#f3e4c8',metalness:.9,roughness:.12})};
  D.frost.userData.o=.9;D.frost2.userData.o=.94;
  function mirT(){const c=cvs(64,256,(g)=>{const gr=g.createLinearGradient(0,0,64,256);
    gr.addColorStop(0,'#f3f7f8');gr.addColorStop(.42,'#d3dcdf');gr.addColorStop(.5,'#eef3f4');gr.addColorStop(.58,'#d0d9dc');gr.addColorStop(1,'#bcc6ca');g.fillStyle=gr;g.fillRect(0,0,64,256)});return ctex(c,true)}
  const DM=Object.values(D);DM.forEach(m=>{m.transparent=true;m.opacity=m.userData.o||1});
  const geo=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,20),pl=new T.PlaneGeometry(1,1);

  /* запечённые тени: пятно под предметом, виньетка в углах отделения, тень под полкой на задней стенке */
  const tBlob=ctex(cvs(128,128,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'#fff');gr.addColorStop(.5,'#888');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,w)}));
  const tVig=ctex(cvs(128,128,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);
    const band=(x0,y0,x1,y1,a)=>{const gr=g.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,`rgba(255,255,255,${a})`);gr.addColorStop(.4,`rgba(255,255,255,${a*.4})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)};
    band(0,0,w*.22,0,.9);band(w,0,w*.78,0,.9);band(0,0,0,h*.16,1);band(0,h,0,h*.88,.7)}));
  const tUnder=ctex(cvs(8,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#777');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h)}));
  const tGlow=ctex(cvs(64,64,(g,w)=>{const gr=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);gr.addColorStop(0,'rgba(255,246,228,1)');gr.addColorStop(.18,'rgba(255,240,214,.55)');gr.addColorStop(1,'rgba(255,236,206,0)');g.fillStyle=gr;g.fillRect(0,0,w,w)}),true);
  const SH='#3a2f25',shM=(t,op)=>new T.MeshBasicMaterial({color:SH,alphaMap:t,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mVig=shM(tVig,RT?.26:.34),mUnder=shM(tUnder,RT?.2:.3),mBlob=shM(tBlob,.42);
  const mGlow=new T.SpriteMaterial({map:tGlow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,opacity:.6});
  const flat=(par,m,w,h,x,y,z,rx=0)=>{const q=new T.Mesh(pl,m);q.scale.set(w,h,1);q.position.set(x,y,z);q.rotation.x=rx;par.add(q);return q};
  const blob=(par,w,dz,x,y,z)=>flat(par,mBlob,w,dz,x,y+.0015,z,-Math.PI/2);

  /* ниша: пол, боковые стены и потолок. Непрозрачные, углы затемнены текстурой, к зрителю растворяются в странице */
  const room=new T.Group();scene.add(room);
  const floorP=new T.Mesh(pl,M.floor),wallL=new T.Mesh(pl,M.wall),wallR=new T.Mesh(pl,M.wall.clone()),ceil=new T.Mesh(pl,M.ceil);
  floorP.rotation.x=-Math.PI/2;wallL.rotation.y=Math.PI/2;wallR.rotation.y=-Math.PI/2;ceil.rotation.x=Math.PI/2;
  [floorP,wallL,wallR,ceil].forEach(m=>{m.receiveShadow=true;room.add(m)});
  /* текстура плоскости: bands [сторона, ширина в метрах, сила], fade [сторона к зрителю, с какой доли начинается растворение] */
  function roomTex(mat,wm,hm,bands,fade){const N=256;
    const mc=cvs(N,N,g=>{g.fillStyle='#fff';g.fillRect(0,0,N,N);
      for(const[s,r,k]of bands){const L=(s==='l'||s==='r'?r/wm:r/hm)*N;let gr;
        if(s==='l')gr=g.createLinearGradient(0,0,L,0);else if(s==='r')gr=g.createLinearGradient(N,0,N-L,0);else if(s==='t')gr=g.createLinearGradient(0,0,0,L);else gr=g.createLinearGradient(0,N,0,N-L);
        gr.addColorStop(0,`rgba(60,48,36,${k})`);gr.addColorStop(.3,`rgba(60,48,36,${k*.5})`);gr.addColorStop(1,'rgba(60,48,36,0)');g.fillStyle=gr;g.fillRect(0,0,N,N)}});
    const ac=cvs(N,N,g=>{g.fillStyle='#fff';g.fillRect(0,0,N,N);const[s,f]=fade,a=f*N;let gr;
      if(s==='b')gr=g.createLinearGradient(0,a,0,N);else if(s==='t')gr=g.createLinearGradient(0,N-a,0,0);else if(s==='l')gr=g.createLinearGradient(N-a,0,0,0);else gr=g.createLinearGradient(a,0,N,0);
      gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.55,'rgba(0,0,0,.7)');gr.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=gr;g.fillRect(0,0,N,N)});
    if(mat.map)mat.map.dispose();if(mat.alphaMap)mat.alphaMap.dispose();mat.map=ctex(mc,true);mat.alphaMap=ctex(ac);mat.needsUpdate=true}

  /* геометрия наполнения: одежда силуэтом со скруглёнными плечами, сложенные вещи, обувь */
  const gCache=new Map();
  function garmentGeo(len){const k=Math.round(len*20)/20;if(gCache.has(k))return gCache.get(k);
    const s=new T.Shape(),hw=.2,nk=.05,sh=.065,b=hw*.94,r=.035;
    s.moveTo(-nk,0);s.lineTo(nk,0);s.quadraticCurveTo(hw-.03,-.008,hw,-sh);s.lineTo(b,-k+r);s.quadraticCurveTo(b,-k,b-r,-k);s.lineTo(-b+r,-k);s.quadraticCurveTo(-b,-k,-b,-k+r);s.lineTo(-hw,-sh);s.quadraticCurveTo(-hw+.03,-.008,-nk,0);
    const g=new T.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelThickness:.008,bevelSize:.007,bevelSegments:2,curveSegments:5});g.translate(0,0,-.009);gCache.set(k,g);return g}
  const rrect=(s,x,y,w,h,r)=>{s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y)};
  const foldG=(()=>{const s=new T.Shape();rrect(s,-.14,-.025,.28,.05,.022);const g=new T.ExtrudeGeometry(s,{depth:.26,bevelEnabled:true,bevelThickness:.012,bevelSize:.006,bevelSegments:2,curveSegments:4});g.translate(0,0,-.13);return g})();
  const shoeG=(()=>{const s=new T.Shape();s.moveTo(-.12,0);s.lineTo(.12,0);s.quadraticCurveTo(.135,.03,.095,.042);s.lineTo(-.01,.055);s.lineTo(-.05,.082);s.lineTo(-.11,.084);s.quadraticCurveTo(-.13,.05,-.12,0);
    const g=new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelThickness:.012,bevelSize:.008,bevelSegments:2,curveSegments:4});g.translate(0,0,-.025);return g})();

  let cfg=null,grp=null,doors=[],segs=[[],[],[],[]],labels=[],bw=2.4,bh=2.5,bd=.6;
  const put=(par,mat,w,h,d,x,y,z,sh=true)=>{const m=new T.Mesh(geo,mat===M.carc?CM:mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;par.add(m);return m};
  const L=(ph,a,b)=>segs[ph].push([a,b]);
  const rectL=(ph,x0,y0,x1,y1,z)=>{L(ph,[x0,y0,z],[x1,y0,z]);L(ph,[x1,y0,z],[x1,y1,z]);L(ph,[x1,y1,z],[x0,y1,z]);L(ph,[x0,y1,z],[x0,y0,z])};
  /* коробка для хранения: крышка чуть шире, вырез-ручка спереди */
  const sbox=(par,mat,w,h,dz,x,y,z)=>{put(par,mat,w,h-.02,dz,x,y+(h-.02)/2,z);put(par,mat,w+.012,.022,dz+.012,x,y+h-.011,z);
    flat(par,M.hole,Math.min(.08,w*.3),.022,x,y+(h-.02)*.68,z+dz/2+.0012);blob(par,w*1.35,dz*1.25,x,y,z)};

  function fill(kind,x0,sw,y0,y1,i,d){const cx=x0+sw/2,zf=d-.035,par=grp,shelfD=d-.05;
    const shelf=y=>{put(par,M.carc,sw,TB,shelfD,cx,y+TB/2,.006+shelfD/2);L(3,[x0,y+TB,zf],[x0+sw,y+TB,zf]);
      flat(par,mUnder,sw,.15,cx,y-.075,.0075)};
    const stack=(y,seed,wid=.26)=>{const n=2+seed%3,ww=Math.min(wid,sw*.7),bx=x0+sw*(seed%2?.62:.38);let yy=y+TB;
      for(let q=0;q<n;q++){const hh=.045+((seed+q)%3)*.01,m=new T.Mesh(foldG,M.cloth[(seed*3+q)%CLOTH.length]);
        m.scale.set(ww/.292*(1-((seed+q)%2)*.06),hh/.062,1);m.position.set(bx+(((seed*5+q*3)%5)-2)*.004,yy+hh/2,.3);m.castShadow=m.receiveShadow=true;par.add(m);yy+=hh}
      blob(par,ww*1.3,.36,bx,y+TB,.3);rectL(3,bx-ww/2,y+TB,bx+ww/2,yy,.35)};
    const coats=(yR,maxLen,seed)=>{const rod=put(par,M.metal,sw-.01,.024,.024,cx,yR,d*.5,false);rod.geometry=cyl;rod.material=M.metal; /* штанга */
      rod.scale.set(.012,sw-.01,.012);rod.rotation.z=Math.PI/2;
      for(const s of[-1,1]){const hd=new T.Mesh(cyl,M.metal);hd.scale.set(.022,.01,.022);hd.rotation.z=Math.PI/2;hd.position.set(cx+s*(sw/2-.005),yR,d*.5);par.add(hd)}
      L(3,[x0+.01,yR,d*.5],[x0+sw-.01,yR,d*.5]);
      const n=Math.max(2,Math.floor((sw-.06)/.072));
      for(let q=0;q<n;q++){const x=x0+.05+q*((sw-.1)/(n-1)),len=maxLen*(.62+.38*(((seed*7+q*13)%10)/10)),top=yR-.035;
        /* вешалка: крючок на штанге и деревянные плечики */
        const hk=new T.Mesh(cyl,M.metal);hk.scale.set(.0025,.03,.0025);hk.position.set(x,yR-.016,d*.5);par.add(hk);
        put(par,M.hanger,.008,.014,.38,x,top-.004,d*.5,false);
        const m=new T.Mesh(garmentGeo(len),M.cloth[(seed*5+q*3+(q>>1))%CLOTH.length]);m.rotation.order='ZYX';m.rotation.set(0,Math.PI/2,(((seed*3+q*7)%5)-2)*.012);
        m.position.set(x,top-.002,d*.5);m.castShadow=m.receiveShadow=true;par.add(m);
        L(3,[x,yR,d*.5+.22],[x,top,d*.5+.22]);rectL(3,x-.021,top-len,x+.021,top,d*.5+.22)}};
    /* виньетка: углы отделения темнее, как в настоящем шкафу */
    flat(par,mVig,sw,y1-y0,cx,(y0+y1)/2,.0068);
    if(kind==='rod'||kind==='rod2'){
      if(kind==='rod'){const yS=y1-.3;shelf(yS);stack(yS,i+2,.22);coats(yS-.06,Math.min(1.15,yS-.06-y0-.2),i);sbox(par,M.box[(i+1)%4],Math.min(.3,sw*.62),.16,.32,cx,y0,.3)}
      else{const yM=y0+(y1-y0)*.5;coats(y1-.08,Math.min(.8,y1-.08-yM-.12),i+1);shelf(yM);coats(yM-.07,Math.min(.75,yM-.07-y0-.1),i+4)}}
    else if(kind==='shelves'){const n=Math.max(3,Math.round((y1-y0)/.36)),st=(y1-y0)/(n+0);for(let q=1;q<n;q++){const y=y0+q*st-TB/2;shelf(y);if(q%3!==0)stack(y,i*3+q)}
      stack(y0-TB,i+5)}
    else if(kind==='drawers'){const dh=.19;let y=y0;
      for(let q=0;q<3;q++){put(par,M.front,sw-.008,dh-.006,.018,cx,y+dh/2,d-.03);put(par,M.metal,sw*.32,.01,.012,cx,y+dh*.62,d-.015,false);
        rectL(3,x0+.004,y+.003,x0+sw-.004,y+dh-.003,d-.02);L(3,[cx-sw*.16,y+dh*.62,d-.01],[cx+sw*.16,y+dh*.62,d-.01]);y+=dh}
      shelf(y);const rest=y1-y-TB,n=Math.max(1,Math.round(rest/.36));for(let q=1;q<n;q++){const yy=y+TB+q*rest/n;shelf(yy);if(q%2)stack(yy,i+q*2)}stack(y,i+1)}
    else if(kind==='shoes'){const ys=[y0+.1,y0+.38,y0+.66];
      ys.forEach((y,q)=>{const g=new T.Group();g.position.set(cx,y,d*.55);g.rotation.x=.32;par.add(g);
        put(g,M.carc,sw,TB,d*.62,0,0,0);
        const n=Math.max(1,Math.floor((sw-.04)/.2));for(let s=0;s<n;s++){const sx=-sw/2+.03+(s+.5)*((sw-.06)/n),m=M.shoe[(i+s+q)%M.shoe.length];
          for(const o of[-.038,.038]){const sh=new T.Mesh(shoeG,m);sh.rotation.y=-Math.PI/2;sh.position.set(sx+o,TB/2,.0);sh.castShadow=sh.receiveShadow=true;g.add(sh)}
          const fz=d*.55+.15;rectL(3,x0+sw/2+sx-.08,y+.012,x0+sw/2+sx+.08,y+.08,fz)}
        L(3,[x0,y+TB,d-.03],[x0+sw,y+TB,d-.03])});
      const yb=y0+.95;if(y1-yb>.3){shelf(yb);const n=Math.max(1,Math.round((y1-yb)/.34));for(let q=1;q<n;q++)shelf(yb+q*(y1-yb)/n);
        const bwid=Math.min(.32,sw*.8);sbox(par,M.box[i%4],bwid,.13,.3,cx,yb+TB,.28);rectL(3,cx-bwid/2,yb+TB,cx+bwid/2,yb+TB+.12,.35)}}
    labels.push({t:LABEL[kind]||'',a:[cx,y0+(y1-y0)*.45,d],x:cx,sec:i})}

  function build(c){
    if(grp){scene.remove(grp)}
    grp=new T.Group();scene.add(grp);doors=[];segs=[[],[],[],[]];labels=[];
    const w=bw=c.w,h=bh=c.h,d=bd=c.d||.6,n=c.secs.length,mz=c.mz?MZ:0;
    const iy0=PL+TB,iy1=h-TB-(mz?mz+TB:0),ix0=-w/2+TB,sw=(w-2*TB-(n-1)*TB)/n;
    D.ldsp.color.set(c.col||'#ece6da');M.front.color.set(c.col||'#ece6da');M.carc.color.set(c.carc||'#ece6da');
    M.edge.color.copy(M.carc.color).lerp(new T.Color(1,1,1),.22);
    /* ниша под размер: стены и потолок от фасада на 1 м к зрителю, пол на 1,6 м */
    const DW=1.05,FD=1.6;
    floorP.scale.set(w,FD,1);floorP.position.set(0,0,d-.1+FD/2);
    wallL.scale.set(DW,h,1);wallL.position.set(-w/2-.001,h/2,d+DW/2);wallR.scale.set(DW,h,1);wallR.position.set(w/2+.001,h/2,d+DW/2);
    ceil.scale.set(w,DW,1);ceil.position.set(0,h+.001,d+DW/2);
    roomTex(M.floor,w,FD,[['t',.26,.42],['t',.05,.4],['l',.14,.2],['r',.14,.2]],['b',.3]);
    roomTex(wallL.material,DW,h,[['r',.18,.3],['b',.14,.26],['t',.12,.2]],['l',.4]);
    roomTex(wallR.material,DW,h,[['l',.18,.3],['b',.14,.26],['t',.12,.2]],['r',.4]);
    roomTex(M.ceil,w,DW,[['b',.14,.26],['l',.1,.16],['r',.1,.16]],['t',.45]);
    /* споты в потолке, как на фото m44 */
    const ns=Math.max(2,Math.round(w/.6));for(let k=0;k<ns;k++){const x=-w/2+.3+k*(w-.6)/(ns-1),z=d+.32;
      const rg=new T.Mesh(cyl,M.ring);rg.scale.set(.042,.006,.042);rg.position.set(x,h-.002,z);grp.add(rg);
      const sp=new T.Mesh(cyl,M.spot);sp.scale.set(.03,.004,.03);sp.position.set(x,h-.006,z);grp.add(sp);
      const gl=new T.Sprite(mGlow);gl.scale.set(.11,.11,1);gl.position.set(x,h-.03,z);grp.add(gl)}
    spotL.position.set(0,h-.12,d+.45);
    if(RT){const s=key.shadow.camera,e=w/2+.7;s.left=-e;s.right=e;s.top=h*.7+.5;s.bottom=-(h*.7+.5);s.updateProjectionMatrix()}
    key.target.position.set(0,h/2,d/2);key.position.set(2.6,h/2+3.8,d/2+5.2);
    /* стена коридора: линии */
    L(0,[-w/2,0,0],[w/2,0,0]);L(0,[-w/2,h,0],[w/2,h,0]);L(0,[-w/2,0,0],[-w/2,h,0]);L(0,[w/2,0,0],[w/2,h,0]);
    L(0,[-w/2,0,0],[-w/2,0,1.6]);L(0,[w/2,0,0],[w/2,0,1.6]);L(0,[-w/2,h,0],[-w/2,h,1.6]);L(0,[w/2,h,0],[w/2,h,1.6]);
    /* корпус */
    put(grp,M.carc,TB,h,d,-w/2+TB/2,h/2,d/2);put(grp,M.carc,TB,h,d,w/2-TB/2,h/2,d/2);
    put(grp,M.carc,w-2*TB,TB,d,0,h-TB/2,d/2);put(grp,M.carc,w-2*TB,TB,d-.02,0,PL+TB/2,(d-.02)/2);
    put(grp,M.plinth,w-2*TB,PL,.018,0,PL/2,d-.06,false);put(grp,M.inner,w-2*TB,h-2*TB,.006,0,h/2,.003,false);
    rectL(1,-w/2,0,w/2,h,d);L(1,[-w/2,h,d],[-w/2,h,0]);L(1,[w/2,h,d],[w/2,h,0]);L(1,[-w/2+TB,0,d],[-w/2+TB,h,d]);L(1,[w/2-TB,0,d],[w/2-TB,h,d]);
    L(2,[-w/2+TB,PL+TB,d],[w/2-TB,PL+TB,d]);L(2,[-w/2+TB,h-TB,d],[w/2-TB,h-TB,d]);
    if(mz){const y=h-TB-mz-TB;put(grp,M.carc,w-2*TB,TB,d-.02,0,y+TB/2,(d-.02)/2);L(2,[-w/2+TB,y+TB,d],[w/2-TB,y+TB,d]);
      flat(grp,mUnder,w-2*TB,.15,0,y-.075,.0075);flat(grp,mVig,w-2*TB,mz,0,y+TB+mz/2,.0068);
      /* антресоль: коробки с крышками и чемодан */
      const nb=Math.max(2,Math.round(w/.7));for(let q=0;q<nb;q++){const bx=-w/2+TB+(q+.5)*(w-2*TB)/nb,bwid=Math.min(.42,(w-2*TB)/nb*.78),bh2=q%3===1?.3:.24;
        if(q%3===1){put(grp,M.case,bwid,bh2,.36,bx,y+TB+bh2/2,.26);put(grp,M.metal,.12,.016,.02,bx,y+TB+bh2+.008,.26,false);blob(grp,bwid*1.3,.46,bx,y+TB,.26)}
        else sbox(grp,M.box[q%4],bwid,bh2,.38,bx,y+TB,.26);
        rectL(3,bx-bwid/2,y+TB,bx+bwid/2,y+TB+bh2,.45)}
      labels.push({t:'сезонное',a:[0,y+TB+mz*.5,d],x:0,sec:-1,top:true})}
    for(let i=1;i<n;i++){const x=ix0+i*(sw+TB)-TB/2;put(grp,M.carc,TB,iy1-iy0,d-.02,x,(iy0+iy1)/2,(d-.02)/2);L(2,[x-TB/2,iy0,d],[x-TB/2,iy1,d]);L(2,[x+TB/2,iy0,d],[x+TB/2,iy1,d])}
    for(let i=0;i<n;i++)fill(c.secs[i],ix0+i*(sw+TB),sw,iy0,iy1,i,d);
    /* двери */
    const front=c.front||'combo';
    if(c.door==='slide'){const nd=w<=1.8?2:w<=2.7?3:4,span=w-2*TB,dw=span/nd+.02,dh=h-TB-PL-.004;
      put(grp,front==='glassg'?D.gprof:D.alu,w-2*TB,.03,.07,0,h-TB-.015,d+.035,false);
      for(let j=0;j<nd;j++){const g=panel(front,dw,dh);const x=-w/2+TB+dw/2+j*((span-dw)/(nd-1)),z=d+(j%2?.012:.046);
        g.position.set(x,PL+.002+dh/2,z);grp.add(g);doors.push({g,x,z,j,nd,dw,slide:true})}}
    else{const add=(x0,y0,ww,hh,side,j)=>{const piv=new T.Group();piv.position.set(side<0?x0:x0+ww,y0+hh/2,d+.002);grp.add(piv);
        const g=panel(front,ww-.004,hh-.004,true,side);g.position.set(side<0?ww/2:-ww/2,0,.01);piv.add(g);doors.push({g:piv,j,side,slide:false})};
      let j=0;for(let i=0;i<n;i++){const x0=ix0+i*(sw+TB)-(i===0?TB:TB/2),ww=sw+(i===0||i===n-1?1.5:1)*TB,two=ww>.62;
        const y0=PL,hh=(mz?h-TB-mz-TB-PL:h-PL-TB)+TB/2;
        if(two){add(x0,y0,ww/2,hh,-1,j++);add(x0+ww/2,y0,ww/2,hh,1,j++)}else add(x0,y0,ww,hh,i%2?1:-1,j++);
        if(mz){if(two){add(x0,h-TB-mz-TB/2,ww/2,mz+TB*.5,-1,j++);add(x0+ww/2,h-TB-mz-TB/2,ww/2,mz+TB*.5,1,j++)}else add(x0,h-TB-mz-TB/2,ww,mz+TB*.5,-1,j++)}}}
    grp.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial){o.receiveShadow=true}});
    if(RT)renderer.shadowMap.needsUpdate=true;
    segLen();}

  /* фасад двери по типу: зеркало, ЛДСП, стекло в рамке (как на фото m47), матовое стекло в раскладке (m44, финал сцены), комбинированные.
     Двери тени не бросают: стекло и так видно, а внутри шкафа тень от полупрозрачной двери выглядела бы грязью */
  function panel(type,w,h,hinged,side){const g=new T.Group(),t=.02,pr=.022;
    const p=(m,ww,hh,x,y,z=0,d=t)=>{const q=new T.Mesh(geo,m);q.scale.set(ww,hh,d);q.position.set(x,y,z);q.receiveShadow=true;g.add(q);return q};
    if(type==='ldsp'){p(D.ldsp,w,h,0,0);if(hinged)p(D.alu,.012,Math.min(.5,h*.25),side<0?w/2-.05:-w/2+.05,0,.018,.014)}
    else if(type==='mirror'){p(D.mirror,w-.01,h-.01,0,0,0,.008);p(D.alu,pr,h,-w/2+pr/2,0,.004,.03);p(D.alu,pr,h,w/2-pr/2,0,.004,.03);p(D.alu,w,.018,0,h/2-.009,.004,.026);p(D.alu,w,.018,0,-h/2+.009,.004,.026)}
    else if(type==='glass'||type==='glassg'){const G=type==='glassg',fm=G?D.frost2:D.frost,pm=G?D.gprof:D.wprof,rows=G?4:5;p(fm,w-.01,h-.01,0,0,0,.008);const fr=G?.03:.026;
      p(pm,fr,h,-w/2+fr/2,0,.006,.026);p(pm,fr,h,w/2-fr/2,0,.006,.026);if(!G)p(pm,.014,h,0,0,.006,.02);
      /* блик на скруглённом вертикальном профиле */
      if(G){p(D.ghi,.004,h,-w/2+fr*.42,0,.0195,.002);p(D.ghi,.004,h,w/2-fr*.58,0,.0195,.002)}
      for(let k=0;k<=rows;k++){const y=-h/2+k*h/rows;p(pm,w,k%rows?(G?.012:.014):fr,0,Math.max(-h/2+fr/2,Math.min(h/2-fr/2,y)),.006,.022)}}
    else{/* комбинированные: белое стекло, полоса дуба, чёрный профиль */
      const y1=h*.12,y2=-h*.14;p(D.white,w-.01,h/2-y1,0,(h/2+y1)/2,0,.008);p(D.oak,w-.01,y1-y2,0,(y1+y2)/2,0,.012);p(D.white,w-.01,y2+h/2,0,(y2-h/2)/2,0,.008);
      const bp=.02;p(D.black,bp,h,-w/2+bp/2,0,.006,.028);p(D.black,bp,h,w/2-bp/2,0,.006,.028);
      for(const y of[h/2-.009,y1,y2,-h/2+.009])p(D.black,w,.014,0,y,.006,.022)}
    return g}

  /* длины отрезков для «рисования» по порядку */
  let segCum=[[],[],[],[]],segTot=[0,0,0,0];
  function segLen(){for(let k=0;k<4;k++){let s=0;segCum[k]=segs[k].map(([a,b])=>{s+=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);return s});segTot[k]=s}}

  /* камера */
  const st={az:0,el:0,zm:1},goal={az:0,el:0,zm:1};let fin=0,rect=null,W=1,H=1,dpr=1,octx=null;
  if(overlay){octx=overlay.getContext('2d')}
  function frame(r){rect=r?{...r}:null;place();draw()}
  function place(){const fov=cam.fov*Math.PI/180,tn=Math.tan(fov/2);
    let r=rect||{x:W*.06,y:H*.08,w:W*.88,h:H*.84};
    /* финал сцены: шкаф встаёт туда, где он на фото (photo: доли кадра), чтобы растворение шло без скачка */
    if(isScene&&photo&&rect&&fin>0){const bwp=Math.min(r.w,r.h*photo.ar),bhp=bwp/photo.ar,bx=r.x+(r.w-bwp)/2,by=r.y+(r.h-bhp)/2,
        q={x:bx+photo.x0*bwp,y:by+photo.y0*bhp,w:(photo.x1-photo.x0)*bwp,h:(photo.y1-photo.y0)*bhp};
      r={x:mix(r.x,q.x,fin),y:mix(r.y,q.y,fin),w:mix(r.w,q.w,fin),h:mix(r.h,q.h,fin)}}
    const azA=Math.abs(st.az),ew=bw*Math.cos(azA)+bd*Math.sin(azA)*1.6,eh=bh*mix(1.04,1,fin);
    const dist=Math.max(eh/r.h,ew/r.w)*H/(2*tn)*(isScene?mix(1.02,1,fin):1.025)/st.zm+bd;
    const tx=0,ty=bh/2,tz=bd/2;
    cam.position.set(tx+dist*Math.sin(st.az)*Math.cos(st.el),ty+dist*Math.sin(st.el),tz+dist*Math.cos(st.az)*Math.cos(st.el));
    cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();const cx=r.x+r.w/2,cy=r.y+r.h/2;cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix()}
  const V=new T.Vector3();
  const pj=(a)=>{V.set(a[0],a[1],a[2]).project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H]};

  /* рисование линий чертежа */
  function drawLines(pr,alpha,lab){if(!octx)return;const c=octx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);if(alpha<=0)return;
    c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';
    const ink=['#ffffff50','#ff9269','#ffffff','#fff7db'],lw=[1,1.5,1.2,1];
    for(let k=0;k<4;k++){const q=pr[k];if(q<=0)continue;const lim=q*segTot[k];c.strokeStyle=ink[k];c.lineWidth=lw[k];c.setLineDash(k===0?[]:[]);c.beginPath();
      for(let i=0;i<segs[k].length;i++){const s0=i?segCum[k][i-1]:0;if(s0>=lim)break;const[a,b]=segs[k][i],t=Math.min(1,(lim-s0)/(segCum[k][i]-s0||1));
        const A=pj(a),Bp=pj([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);c.moveTo(A[0],A[1]);c.lineTo(Bp[0],Bp[1])}
      c.stroke();
      /* карандаш на кончике линии */
      if(q<1&&q>0){let i=segCum[k].findIndex(s=>s>=lim);if(i<0)i=segs[k].length-1;const s0=i?segCum[k][i-1]:0,[a,b]=segs[k][i],t=cl((lim-s0)/(segCum[k][i]-s0||1));
        const Pp=pj([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);c.fillStyle='#4f7593';c.beginPath();c.arc(Pp[0],Pp[1],3,0,7);c.fill()}}
    /* выноски с подписями отделений */
    if(lab>0){c.globalAlpha=alpha*lab;const bot=pj([0,0,bd])[1],top=pj([0,bh,bd])[1],small=W<700,fs=small?11.5:13.5;
      c.font=`500 ${fs}px ${font}`;c.textAlign='center';c.textBaseline='top';
      const secs=labels.filter(l=>!l.top);
      secs.forEach((l,i)=>{const A=pj(l.a),row=small&&secs.length>3?i%2:0,ly=bot+(small?14:20)+row*(fs+8);
        c.strokeStyle='rgba(79,117,147,.9)';c.lineWidth=1;c.setLineDash([3,3]);c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(A[0],ly-3);c.stroke();c.setLineDash([]);
        c.fillStyle='#4f7593';c.beginPath();c.arc(A[0],A[1],2.6,0,7);c.fill();
        c.fillStyle='#2b2a28';wrapText(c,l.t,A[0],ly,small?92:150,fs+3)});
      labels.filter(l=>l.top).forEach(l=>{const A=pj(l.a),ly=top-(small?22:28);c.strokeStyle='rgba(79,117,147,.9)';c.setLineDash([3,3]);c.beginPath();c.moveTo(A[0],A[1]);c.lineTo(A[0],ly+fs+4);c.stroke();c.setLineDash([]);
        c.fillStyle='#4f7593';c.beginPath();c.arc(A[0],A[1],2.6,0,7);c.fill();c.fillStyle='#2b2a28';c.fillText(l.t,A[0],ly)})}
    c.globalAlpha=1}
  function wrapText(c,t,x,y,mw,lh){const w=t.split(' ');let line='',yy=y;for(const s of w){const tr=line?line+' '+s:s;if(c.measureText(tr).width>mw&&line){c.fillText(line,x,yy);line=s;yy+=lh}else line=tr}c.fillText(line,x,yy)}

  /* двери: положение по сцене или по «внутри» в конструкторе */
  let openGoal=0,openCur=0,doorP=1;
  function applyDoors(){for(const d of doors){
    if(d.slide){let x=d.x,op=1;
      if(isScene){const k=d.nd,stg=cl(doorP*1.25-(k-1-d.j)*.25/Math.max(1,k-1)),e=sm(stg),xs=bw/2-TB-d.dw/2-(k-1-d.j)*.03;x=mix(xs,d.x,e);op=cl(doorP*5)}
      else op=mix(1,.14,openCur);
      d.g.position.x=x;d.g.visible=op>.01}
    else{d.g.rotation.y=d.side*1.75*sm(isScene?1-doorP:openCur)}}
    const op=isScene?cl(doorP*5):mix(1,.14,doors[0]&&doors[0].slide?openCur:0);DM.forEach(m=>{m.opacity=(m.userData.o||1)*op;m.depthWrite=op>.5})}

  function resize(){const w=canvas.clientWidth|0,h=canvas.clientHeight|0;if(!w||!h||dead)return;W=w;H=h;dpr=Math.min(devicePixelRatio||1,maxDpr);
    renderer.setSize(w,h,false);cam.aspect=w/h;if(overlay){overlay.width=Math.round(w*dpr);overlay.height=Math.round(h*dpr)}place();draw()}
  let prog=0,wireframe=false;
  function draw(){if(dead)return;place();
    if(isScene){const p=prog,pr=[seg(p,...TL.wall),seg(p,...TL.outline),seg(p,...TL.div),seg(p,...TL.fill)],m=seg(p,...TL.mat);
      const la=1-sm(seg(p,TL.mat[0]+.02,TL.mat[1]-.02)),lab=seg(p,TL.div[0]+.05,TL.div[1]+.04);
      drawLines(pr,la,lab*la);canvas.style.opacity=sm(m).toFixed(3);
      if(m>0)renderer.render(scene,cam)}
    else if(wireframe)drawLines([1,1,1,1],1,0);else renderer.render(scene,cam)}
  /* сцена: всё от p, без таймеров */
  function progress(p){prog=cl(p);const m=sm(seg(prog,...TL.mat)),dd=seg(prog,...TL.doors),back=seg(prog,TL.doors[0],TL.quote);
    const fr=sm(seg(prog,.88,.97));fin=photo?fr:0;st.az=(mix(0,.42,m)-.22*sm(back))*(1-fr);st.el=mix(mix(.0,.13,m)-.05*sm(back),.04,fr);st.zm=mix(1,1.05,m)*(1-fin)+fin;
    renderer.toneMappingExposure=mix(.86,.8,fin);doorP=dd;applyDoors();draw()}

  /* конструктор: крутится рукой, плавно доезжает */
  let tick=null;
  function loop(){raf=0;if(dead)return;let busy=false;const f=.16;
    for(const k of['az','el','zm']){const dv=goal[k]-st[k];if(Math.abs(dv)>1e-4){st[k]+=dv*f;busy=true}else st[k]=goal[k]}
    const dv=openGoal-openCur;if(Math.abs(dv)>1e-3){openCur+=dv*.14;busy=true}else openCur=openGoal;applyDoors();
    draw();if(busy)raf=requestAnimationFrame(loop)}
  const kick=()=>{if(!raf&&!dead)raf=requestAnimationFrame(loop)};
  let down=null,padEl=null;
  const onDown=e=>{if(isScene)return;down={x:e.clientX,y:e.clientY,az:goal.az,el:goal.el,touch:e.pointerType==='touch'};canvas.style.cursor='grabbing'};
  const onMove=e=>{if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(down.touch&&Math.abs(dy)>Math.abs(dx)*1.2&&Math.abs(dx)<8)return;
    goal.az=cl(down.az-dx*.008,-1.15,1.15);if(!down.touch)goal.el=cl(down.el+dy*.005,-.05,.62);kick()};
  const onUp=()=>{down=null;canvas.style.cursor='grab'};
  if(!isScene){canvas.style.touchAction='pan-y';canvas.style.cursor='grab';canvas.addEventListener('pointerdown',onDown);addEventListener('pointermove',onMove);addEventListener('pointerup',onUp);addEventListener('pointercancel',onUp);
    const usePad=pad===true||(pad==='auto'&&matchMedia('(hover: none)').matches);
    if(usePad){padEl=document.createElement('div');padEl.className='w3pad';padEl.setAttribute('aria-hidden','true');padEl.innerHTML='<i></i>';
      if(!document.getElementById('w3pad-css')){const s=document.createElement('style');s.id='w3pad-css';s.textContent='.w3pad{position:absolute;z-index:4;width:56px;height:56px;border-radius:50%;background:rgba(255,255,255,.78);border:1.5px solid rgba(43,42,40,.55);touch-action:none;box-shadow:0 6px 18px -8px rgba(0,0,0,.35);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.w3pad i{position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#2b2a28;transition:transform .2s ease}.w3pad.act i{transition:none}';document.head.appendChild(s)}
      const par=canvas.parentElement;par.appendChild(padEl);
      const placePad=()=>{padEl.style.left=(canvas.offsetLeft+canvas.offsetWidth-56-12)+'px';padEl.style.top=(canvas.offsetTop+canvas.offsetHeight-56-12)+'px'};placePad();padEl._place=placePad;
      let pd=null;const knob=padEl.firstChild;
      padEl.addEventListener('pointerdown',e=>{e.preventDefault();padEl.setPointerCapture(e.pointerId);pd={x:e.clientX,y:e.clientY,az:goal.az,el:goal.el};padEl.classList.add('act')});
      padEl.addEventListener('pointermove',e=>{if(!pd)return;const dx=cl(e.clientX-pd.x,-40,40),dy=cl(e.clientY-pd.y,-40,40);knob.style.transform=`translate(${dx*.4}px,${dy*.4}px)`;
        goal.az=cl(pd.az-dx*.02,-1.15,1.15);goal.el=cl(pd.el+dy*.012,-.05,.62);kick()});
      const up=()=>{pd=null;padEl.classList.remove('act');knob.style.transform=''};padEl.addEventListener('pointerup',up);padEl.addEventListener('pointercancel',up)}}

  const ro=new ResizeObserver(()=>{resize();if(padEl)padEl._place()});ro.observe(canvas);
  const lost=e=>{e.preventDefault();dead=true;onFail&&onFail(new Error('lost'))};canvas.addEventListener('webglcontextlost',lost);

  function set(c,instant){cfg={...c};build(cfg);if(!isScene&&instant){st.az=goal.az;st.el=goal.el}applyDoors();if(isScene)progress(prog);else kick()}
  function open(b){openGoal=b?1:0;kick()}
  function view(az,el){goal.az=az;goal.el=el;kick()}
  if(!isScene){st.az=goal.az=.5;st.el=goal.el=.16}
  resize();if(isScene)renderer.render(scene,cam);
  return{wire(v){wireframe=v;overlay.hidden=!v;draw()},snapshot(){place();renderer.render(scene,cam);return canvas.toDataURL()},set,progress,frame,open,view,resize,kick,TL,
    dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('pointerdown',onDown);
      removeEventListener('pointermove',onMove);removeEventListener('pointerup',onUp);if(padEl)padEl.remove();
      for(const g of gCache.values())g.dispose();foldG.dispose();shoeG.dispose();for(const x of[tBlob,tVig,tUnder,tGlow,scene.environment])x&&x.dispose();renderer.dispose()}}
}
