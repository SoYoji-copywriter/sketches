/* wardrobe3d: шкаф для наброска «МебельRoom».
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
const CLOTH=['#3f4b5c','#8a6f58','#cdbda5','#5b6152','#2f3034','#9c8f80','#d9d1c4','#6e7c87','#b7a58c','#4d4641'];

export async function mount(canvas,{onFail,overlay=null,scene:isScene=false,pad=false,maxDpr=1.75,font='Montserrat, sans-serif'}={}){
  let T,renderer;
  try{T=await import(THREE_URL);renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  const phone=Math.min(innerWidth,innerHeight)<700;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,maxDpr));renderer.setClearColor(0,0);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(isScene?24:30,1,.1,60);
  let dead=false,raf=0;

  /* окружение: светлая студия, чтобы зеркало и глянец что-то отражали */
  {const envS=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
    const panel=(hex,k,sx,sy,sz,x,y,z)=>{const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(k),side:T.DoubleSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);envS.add(m)};
    panel('#b9b0a3',.9,30,30,30,0,0,0);panel('#d8cfc2',.9,30,.1,30,0,-3,0);
    panel('#fff6ea',3.2,10,.1,6,0,9,3);panel('#fff1de',6,.1,7,4,9,4,7);panel('#e8eef6',5,.1,7,3,-9,3,7);panel('#f6efe4',2.2,14,5,.1,0,2,13);
    const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(envS,.04).texture;pm.dispose();
    envS.traverse(o=>o.material&&o.material.dispose());bx.dispose()}
  scene.environmentIntensity=.75;
  const hemi=new T.HemisphereLight(0xfffaf2,0xd2c6b4,.42);scene.add(hemi);
  const key=new T.DirectionalLight(0xfff0dc,1.85);key.position.set(-2.6,4.6,5.2);key.castShadow=true;
  {const s=key.shadow;s.mapSize.set(phone?1024:2048,phone?1024:2048);s.radius=5;s.bias=-.0004;s.normalBias=.012;const c=s.camera;c.left=-3.4;c.right=3.4;c.top=3.4;c.bottom=-1;c.near=1;c.far=16}
  scene.add(key);scene.add(key.target);key.target.position.set(0,1.2,.3);
  const fillL=new T.DirectionalLight(0xe4ecf6,.35);fillL.position.set(3,2,4);scene.add(fillL);

  /* материалы */
  const tl=new T.TextureLoader();let oakT=null;
  try{oakT=await tl.loadAsync(new URL('./img/wood.webp',import.meta.url).href);oakT.colorSpace=T.SRGBColorSpace;oakT.wrapS=oakT.wrapT=T.RepeatWrapping;oakT.anisotropy=4}catch(e){oakT=null}
  const S=(o)=>new T.MeshStandardMaterial(o),P=(o)=>new T.MeshPhysicalMaterial(o);
  const M={carc:S({color:'#ece6da',roughness:.72}),inner:S({color:'#d9cfbf',roughness:.86}),edge:S({color:'#d8d0c2',roughness:.8}),
    metal:S({color:'#dcdcda',metalness:1,roughness:.2}),front:S({color:'#ece6da',roughness:.55}),plinth:S({color:'#c9c1b3',roughness:.8}),
    wall:S({color:'#f3f4f4',roughness:.95}),floor:S({color:'#e2e5e7',roughness:.55}),
    cloth:CLOTH.map(c=>S({color:c,roughness:.92})),shoe:['#2d2a27','#7b5a3f','#e9e4dc','#4a4f57'].map(c=>S({color:c,roughness:.6})),
    box:['#cbb89b','#e6ddcf','#9fa79a','#b9a389'].map(c=>S({color:c,roughness:.85}))};
  /* двери: свои копии, прозрачность для появления и «смотреть внутрь» */
  const D={ldsp:S({color:'#ece6da',roughness:.55}),mirror:S({color:'#ffffff',map:mirT(),metalness:.25,roughness:.08,envMapIntensity:1.2}),
    frost:P({color:'#d7dbdb',roughness:.42,clearcoat:.5,clearcoatRoughness:.25}),white:P({color:'#f4f3ef',roughness:.22,clearcoat:1,clearcoatRoughness:.08}),
    oak:S({color:'#dccfbd',map:oakT,roughness:.6}),black:S({color:'#232323',metalness:.5,roughness:.42}),alu:S({color:'#d4d4d2',metalness:1,roughness:.28}),
    wprof:S({color:'#f1f0ec',roughness:.4}),frost2:P({color:'#e9e5da',roughness:.5,clearcoat:.4,clearcoatRoughness:.3}),gprof:S({color:'#cdb995',metalness:.55,roughness:.34})};
  function mirT(){const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,64,256);
    gr.addColorStop(0,'#f3f7f8');gr.addColorStop(.42,'#d3dcdf');gr.addColorStop(.5,'#eef3f4');gr.addColorStop(.58,'#d0d9dc');gr.addColorStop(1,'#bcc6ca');g.fillStyle=gr;g.fillRect(0,0,64,256);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
  const DM=Object.values(D);DM.forEach(m=>{m.transparent=true;m.opacity=1});
  const geo=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,16);

  /* комната: задняя стена, пол, боковые стены (односторонние, снаружи не видны) */
  const room=new T.Group();scene.add(room);
  const wallM=M.wall,floorM=M.floor;
  const wallB=new T.Mesh(new T.PlaneGeometry(1,1),wallM),floorP=new T.Mesh(new T.PlaneGeometry(1,1),floorM),
    wallL=new T.Mesh(new T.PlaneGeometry(1,1),wallM),wallR=new T.Mesh(new T.PlaneGeometry(1,1),wallM);
  floorP.rotation.x=-Math.PI/2;wallL.rotation.y=Math.PI/2;wallR.rotation.y=-Math.PI/2;
  [wallB,floorP,wallL,wallR].forEach(m=>{m.receiveShadow=true;room.add(m)});

  let cfg=null,grp=null,doors=[],segs=[[],[],[],[]],labels=[],bw=2.4,bh=2.5,bd=.6;
  const put=(par,mat,w,h,d,x,y,z,sh=true)=>{const m=new T.Mesh(geo,mat);m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;par.add(m);return m};
  const L=(ph,a,b)=>segs[ph].push([a,b]);
  const rectL=(ph,x0,y0,x1,y1,z)=>{L(ph,[x0,y0,z],[x1,y0,z]);L(ph,[x1,y0,z],[x1,y1,z]);L(ph,[x1,y1,z],[x0,y1,z]);L(ph,[x0,y1,z],[x0,y0,z])};

  function fill(kind,x0,sw,y0,y1,i,d){const cx=x0+sw/2,zf=d-.035,par=grp,shelfD=d-.05;
    const shelf=y=>{put(par,M.carc,sw,TB,shelfD,cx,y+TB/2,.006+shelfD/2);L(3,[x0,y+TB,zf],[x0+sw,y+TB,zf])};
    const stack=(y,seed,wid=.26)=>{const n=2+seed%3,bx=x0+sw*(seed%2?.62:.38);let yy=y+TB;
      for(let q=0;q<n;q++){const hh=.045+((seed+q)%3)*.01;put(par,M.cloth[(seed*3+q)%CLOTH.length],Math.min(wid,sw*.7),hh,.3,bx,yy+hh/2,.2,false);yy+=hh}
      rectL(3,bx-Math.min(wid,sw*.7)/2,y+TB,bx+Math.min(wid,sw*.7)/2,yy,.35)};
    const coats=(yR,maxLen,seed)=>{put(par,M.metal,sw-.01,.024,.024,cx,yR,d*.5,false).geometry=cyl; /* штанга */
      const r=par.children[par.children.length-1];r.scale.set(.012,sw-.01,.012);r.rotation.z=Math.PI/2;
      L(3,[x0+.01,yR,d*.5],[x0+sw-.01,yR,d*.5]);
      const n=Math.max(2,Math.floor((sw-.06)/.072));
      for(let q=0;q<n;q++){const x=x0+.05+q*((sw-.1)/(n-1)),len=maxLen*(.62+.38*(((seed*7+q*13)%10)/10)),top=yR-.035;
        put(par,M.cloth[(seed+q*3)%CLOTH.length],.042,len,.44,x,top-len/2,d*.5,true);
        L(3,[x,yR,d*.5+.22],[x,top,d*.5+.22]);rectL(3,x-.021,top-len,x+.021,top,d*.5+.22)}};
    if(kind==='rod'||kind==='rod2'){
      if(kind==='rod'){const yS=y1-.3;shelf(yS);stack(yS,i+2,.22);coats(yS-.06,Math.min(1.15,yS-.06-y0-.2),i)}
      else{const yM=y0+(y1-y0)*.5;coats(y1-.08,Math.min(.8,y1-.08-yM-.12),i+1);shelf(yM);coats(yM-.07,Math.min(.75,yM-.07-y0-.1),i+4)}}
    else if(kind==='shelves'){const n=Math.max(3,Math.round((y1-y0)/.36)),st=(y1-y0)/(n+0);for(let q=1;q<n;q++){const y=y0+q*st-TB/2;shelf(y);if(q%3!==0)stack(y,i*3+q)}
      stack(y0-TB,i+5)}
    else if(kind==='drawers'){const dh=.19;let y=y0;
      for(let q=0;q<3;q++){put(par,M.front,sw-.008,dh-.006,.018,cx,y+dh/2,d-.03);put(par,M.metal,sw*.32,.012,.014,cx,y+dh*.62,d-.014,false);
        rectL(3,x0+.004,y+.003,x0+sw-.004,y+dh-.003,d-.02);L(3,[cx-sw*.16,y+dh*.62,d-.01],[cx+sw*.16,y+dh*.62,d-.01]);y+=dh}
      shelf(y);const rest=y1-y-TB,n=Math.max(1,Math.round(rest/.36));for(let q=1;q<n;q++){const yy=y+TB+q*rest/n;shelf(yy);if(q%2)stack(yy,i+q*2)}stack(y,i+1)}
    else if(kind==='shoes'){const ys=[y0+.1,y0+.38,y0+.66];
      ys.forEach((y,q)=>{const g=new T.Group();g.position.set(cx,y,d*.55);g.rotation.x=.32;par.add(g);
        put(g,M.carc,sw,TB,d*.62,0,0,0);
        const n=Math.max(1,Math.floor((sw-.04)/.2));for(let s=0;s<n;s++){const sx=-sw/2+.03+(s+.5)*((sw-.06)/n),m=M.shoe[(i+s+q)%M.shoe.length];
          put(g,m,.075,.07,.24,sx-.04,TB/2+.035,.02);put(g,m,.075,.07,.24,sx+.04,TB/2+.035,.02);
          const fz=d*.55+.15;rectL(3,x0+sw/2+sx-.08,y+.012,x0+sw/2+sx+.08,y+.08,fz)}
        L(3,[x0,y+TB,d-.03],[x0+sw,y+TB,d-.03])});
      const yb=y0+.95;if(y1-yb>.3){shelf(yb);const n=Math.max(1,Math.round((y1-yb)/.34));for(let q=1;q<n;q++)shelf(yb+q*(y1-yb)/n);
        const bwid=Math.min(.32,sw*.8);put(par,M.box[i%4],bwid,.12,.3,cx,yb+TB+.06,.2);rectL(3,cx-bwid/2,yb+TB,cx+bwid/2,yb+TB+.12,.35)}}
    labels.push({t:LABEL[kind]||'',a:[cx,y0+(y1-y0)*.45,d],x:cx,sec:i})}

  function build(c){
    if(grp){scene.remove(grp);grp.traverse(o=>{})}
    grp=new T.Group();scene.add(grp);doors=[];segs=[[],[],[],[]];labels=[];
    const w=bw=c.w,h=bh=c.h,d=bd=.6,n=c.secs.length,mz=c.mz?MZ:0;
    const iy0=PL+TB,iy1=h-TB-(mz?mz+TB:0),ix0=-w/2+TB,sw=(w-2*TB-(n-1)*TB)/n;
    D.ldsp.color.set(c.col||'#ece6da');M.front.color.set(c.col||'#ece6da');M.carc.color.set(c.carc||'#ece6da');
    /* комната под размер */
    const RW=w,RD=2.4,RH=h;wallB.scale.set(RW+.02,RH,1);wallB.position.set(0,RH/2,-.001);
    floorP.scale.set(RW,RD,1);floorP.position.set(0,0,RD/2);
    wallL.scale.set(RD,RH,1);wallL.position.set(-RW/2,RH/2,RD/2);wallR.scale.set(RD,RH,1);wallR.position.set(RW/2,RH/2,RD/2);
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
      /* антресоль: коробки и чемодан */
      const nb=Math.max(2,Math.round(w/.7));for(let q=0;q<nb;q++){const bx=-w/2+TB+(q+.5)*(w-2*TB)/nb,bwid=Math.min(.42,(w-2*TB)/nb*.78),bh2=q%3===1?.3:.24;
        put(grp,q%3===1?M.cloth[4]:M.box[q%4],bwid,bh2,.4,bx,y+TB+bh2/2,.25);rectL(3,bx-bwid/2,y+TB,bx+bwid/2,y+TB+bh2,.45)}
      labels.push({t:'сезонное',a:[0,y+TB+mz*.5,d],x:0,sec:-1,top:true})}
    for(let i=1;i<n;i++){const x=ix0+i*(sw+TB)-TB/2;put(grp,M.carc,TB,iy1-iy0,d-.02,x,(iy0+iy1)/2,(d-.02)/2);L(2,[x-TB/2,iy0,d],[x-TB/2,iy1,d]);L(2,[x+TB/2,iy0,d],[x+TB/2,iy1,d])}
    for(let i=0;i<n;i++)fill(c.secs[i],ix0+i*(sw+TB),sw,iy0,iy1,i,d);
    /* двери */
    const front=c.front||'combo';
    if(c.door==='slide'){const nd=w<=1.8?2:w<=2.7?3:4,span=w-2*TB,dw=span/nd+.02,dh=h-TB-PL-.004;
      put(grp,D.alu,w-2*TB,.03,.07,0,h-TB-.015,d+.035,false);
      for(let j=0;j<nd;j++){const g=panel(front,dw,dh);const x=-w/2+TB+dw/2+j*((span-dw)/(nd-1)),z=d+(j%2?.012:.046);
        g.position.set(x,PL+.002+dh/2,z);grp.add(g);doors.push({g,x,z,j,nd,dw,slide:true})}}
    else{const add=(x0,y0,ww,hh,side,j)=>{const piv=new T.Group();piv.position.set(side<0?x0:x0+ww,y0+hh/2,d+.002);grp.add(piv);
        const g=panel(front,ww-.004,hh-.004,true,side);g.position.set(side<0?ww/2:-ww/2,0,.01);piv.add(g);doors.push({g:piv,j,side,slide:false})};
      let j=0;for(let i=0;i<n;i++){const x0=ix0+i*(sw+TB)-(i===0?TB:TB/2),ww=sw+(i===0||i===n-1?1.5:1)*TB,two=ww>.62;
        const y0=PL,hh=(mz?h-TB-mz-TB-PL:h-PL-TB)+TB/2;
        if(two){add(x0,y0,ww/2,hh,-1,j++);add(x0+ww/2,y0,ww/2,hh,1,j++)}else add(x0,y0,ww,hh,i%2?1:-1,j++);
        if(mz){if(two){add(x0,h-TB-mz-TB/2,ww/2,mz+TB*.5,-1,j++);add(x0+ww/2,h-TB-mz-TB/2,ww/2,mz+TB*.5,1,j++)}else add(x0,h-TB-mz-TB/2,ww,mz+TB*.5,-1,j++)}}}
    grp.traverse(o=>{if(o.isMesh){o.receiveShadow=true}});
    segLen();}

  /* фасад двери по типу: зеркало, ЛДСП, стекло в рамке (как на фото m47), матовое стекло в раскладке (m44, финал сцены), комбинированные */
  function panel(type,w,h,hinged,side){const g=new T.Group(),t=.02,pr=.022;
    const p=(m,ww,hh,x,y,z=0,d=t)=>{const q=new T.Mesh(geo,m);q.scale.set(ww,hh,d);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;g.add(q);return q};
    if(type==='ldsp'){p(D.ldsp,w,h,0,0);if(hinged)p(D.alu,.012,Math.min(.5,h*.25),side<0?w/2-.05:-w/2+.05,0,.018,.014)}
    else if(type==='mirror'){p(D.mirror,w-.01,h-.01,0,0,0,.008);p(D.alu,pr,h,-w/2+pr/2,0,.004,.03);p(D.alu,pr,h,w/2-pr/2,0,.004,.03);p(D.alu,w,.018,0,h/2-.009,.004,.026);p(D.alu,w,.018,0,-h/2+.009,.004,.026)}
    else if(type==='glass'||type==='glassg'){const G=type==='glassg',fm=G?D.frost2:D.frost,pm=G?D.gprof:D.wprof,rows=G?4:5;p(fm,w-.01,h-.01,0,0,0,.008);const fr=G?.022:.026;
      p(pm,fr,h,-w/2+fr/2,0,.006,.026);p(pm,fr,h,w/2-fr/2,0,.006,.026);if(!G)p(pm,.014,h,0,0,.006,.02);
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
  const st={az:0,el:0,zm:1},goal={az:0,el:0,zm:1};let rect=null,W=1,H=1,dpr=1,octx=null;
  if(overlay){octx=overlay.getContext('2d')}
  function frame(r){rect=r?{...r}:null;place();draw()}
  function place(){const fov=cam.fov*Math.PI/180,tn=Math.tan(fov/2);
    const r=rect||{x:W*.06,y:H*.08,w:W*.88,h:H*.84};
    const azA=Math.abs(st.az),ew=bw*Math.cos(azA)+bd*Math.sin(azA)*1.6,eh=bh*1.04;
    const dist=Math.max(eh/r.h,ew/r.w)*H/(2*tn)*(isScene?1.02:1.16)/st.zm+bd;
    const tx=0,ty=bh/2,tz=bd/2;
    cam.position.set(tx+dist*Math.sin(st.az)*Math.cos(st.el),ty+dist*Math.sin(st.el),tz+dist*Math.cos(st.az)*Math.cos(st.el));
    cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();const cx=r.x+r.w/2,cy=r.y+r.h/2;cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);cam.updateProjectionMatrix()}
  const V=new T.Vector3();
  const pj=(a)=>{V.set(a[0],a[1],a[2]).project(cam);return[(V.x+1)/2*W,(1-V.y)/2*H]};

  /* рисование линий чертежа */
  function drawLines(pr,alpha,lab){if(!octx)return;const c=octx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);if(alpha<=0)return;
    c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';
    const ink=['rgba(60,56,50,.55)','rgba(38,36,33,.92)','rgba(38,36,33,.85)','rgba(52,48,43,.72)'],lw=[1,1.5,1.2,1];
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
    const op=isScene?cl(doorP*5):mix(1,.14,doors[0]&&doors[0].slide?openCur:0);DM.forEach(m=>{m.opacity=op;m.depthWrite=op>.5})}

  function resize(){const w=canvas.clientWidth|0,h=canvas.clientHeight|0;if(!w||!h||dead)return;W=w;H=h;dpr=Math.min(devicePixelRatio||1,maxDpr);
    renderer.setSize(w,h,false);cam.aspect=w/h;if(overlay){overlay.width=Math.round(w*dpr);overlay.height=Math.round(h*dpr)}place();draw()}
  let prog=0;
  function draw(){if(dead)return;place();
    if(isScene){const p=prog,pr=[seg(p,...TL.wall),seg(p,...TL.outline),seg(p,...TL.div),seg(p,...TL.fill)],m=seg(p,...TL.mat);
      const la=1-sm(seg(p,TL.mat[0]+.02,TL.mat[1]-.02)),lab=seg(p,TL.div[0]+.05,TL.div[1]+.04);
      drawLines(pr,la,lab*la);canvas.style.opacity=sm(m).toFixed(3);
      if(m>0)renderer.render(scene,cam)}
    else renderer.render(scene,cam)}
  /* сцена: всё от p, без таймеров */
  function progress(p){prog=cl(p);const m=sm(seg(prog,...TL.mat)),dd=seg(prog,...TL.doors),back=seg(prog,TL.doors[0],TL.quote);
    const fr=sm(seg(prog,.88,.97));st.az=(mix(0,.42,m)-.22*sm(back))*(1-fr);st.el=(mix(.0,.13,m)-.05*sm(back))*(1-.75*fr);st.zm=mix(1,1.05,m);doorP=dd;applyDoors();draw()}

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
  return{set,progress,frame,open,view,resize,kick,TL,
    dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();canvas.removeEventListener('webglcontextlost',lost);canvas.removeEventListener('pointerdown',onDown);
      removeEventListener('pointermove',onMove);removeEventListener('pointerup',onUp);if(padEl)padEl.remove();renderer.dispose()}}
}
