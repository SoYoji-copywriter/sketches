/* list3d: «Лист становится шкафом» для наброска «Югра Технологии Мебели».
   Сцена идёт 1 в 1 с прокруткой: страница вызывает setProgress(p), кадр зависит только от p, таймеров нет.
   Лист под светлый дуб (img/wood.webp, кроп с их фото y34) лежит на столе. Технолог рисует карту раскроя
   и поправляет одну линию, пила проходит резы с опилками, на торцы ложится кромка в тон,
   детали поднимаются и собираются в стеллаж с тумбой, как на их фото y34. */
const THREE_URL='./three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const io=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* лист и шкаф в метрах: лист 2800 на 2070, толщина 16 мм, пропил 4 мм; шкаф 800 на 2000, глубина 450 */
const SW=2.8,SD=2.07,TH=.016,KF=.004,CW=.8,CH=2.0,CD=.45,DH=.79,IW=CW-2*TH;
/* время сцены (доли прокрутки) */
const TL={map:[.065,.15],shift:[.152,.19],cut0:.205,gap:.004,spread:[.45,.52],band:[.47,.6],table:[.58,.64],asm:.6,st:.027,adur:.06};

export async function mount(canvas,{onFail,edge='#c4513a',tone='#b39a80',maxDpr=1.75}={}){
  let T,R;
  const nav=navigator,LOW=(nav.deviceMemory&&nav.deviceMemory<=4)||(nav.hardwareConcurrency&&nav.hardwareConcurrency<=4);
  try{T=await import(THREE_URL);R=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  const tex=await new T.TextureLoader().loadAsync(new URL('./img/wood.webp',import.meta.url).href).catch(()=>null);
  R.setPixelRatio(Math.min(devicePixelRatio||1,LOW?1.25:maxDpr));R.setClearColor(0,0);
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.outputColorSpace=T.SRGBColorSpace;
  if(!LOW){R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap}
  canvas.style.touchAction='pan-y';
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60);
  scene.add(new T.HemisphereLight(0xfbf8f3,0xb8ae9f,1.7));
  const key=new T.DirectionalLight(0xfff6ea,2.1);key.position.set(-2.4,6.5,4.2);scene.add(key);scene.add(key.target);
  if(!LOW){key.castShadow=true;const s=key.shadow;s.mapSize.set(1024,1024);s.radius=5;s.bias=-.0006;s.normalBias=.01;
    const c=s.camera;c.left=-4.2;c.right=4.2;c.top=4.2;c.bottom=-4.2;c.near=1;c.far=18}
  const fill=new T.DirectionalLight(0xe4ebf4,.6);fill.position.set(4,2.5,1.5);scene.add(fill);

  /* материалы: декор сверху и снизу детали, торец ДСП, кромка: сначала акцент, потом в тон декора */
  if(tex){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())}
  const mWood=new T.MeshStandardMaterial({color:tex?'#fff8f0':tone,map:tex,roughness:.62}),mCore=new T.MeshStandardMaterial({color:'#cdb796',roughness:.92});
  const tb=tex?tex.clone():null;if(tb){tb.repeat.set(1.35,2.7);tb.needsUpdate=true}
  const mBack=new T.MeshStandardMaterial({color:tex?'#f3ebe2':tone,map:tb,roughness:.7,transparent:true});
  const mOffO=mWood.clone(),mOffC=mCore.clone();mOffO.transparent=mOffC.transparent=true;
  const mTable=new T.MeshStandardMaterial({color:'#d8d3ca',roughness:.95,transparent:true});
  const mSteel=new T.MeshStandardMaterial({color:'#d3d7db',metalness:.55,roughness:.28});
  const mHandle=new T.MeshStandardMaterial({color:'#5d5f62',metalness:.7,roughness:.32});
  const cEdge=new T.Color(edge),cTone=new T.Color(tone);

  /* пол-тень */
  const ground=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShadowMaterial({opacity:.15}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);

  /* раскладка листа: 4 полосы вдоль листа, внутри полос детали; остатки уходят в обрезки */
  const P=[],add=(n,i,j,x0,z0,w,d)=>P.push({n,i,j,x0,z0,w,d});
  add('sideL',0,0,0,0,2,.45);add('top',0,1,2.004,0,IW,.45);add('off',0,2,2.004+IW,0,SW-2.004-IW,.45);
  add('sideR',1,0,0,.454,2,.45);add('bot',1,1,2.004,.454,IW,.45);add('off',1,2,2.004+IW,.454,SW-2.004-IW,.45);
  add('mid',2,0,0,.908,IW,.45);add('sh1',2,1,.772,.908,IW,.45);add('sh2',2,2,1.544,.908,IW,.45);add('off',2,3,2.316,.908,SW-2.316,.45);
  add('doorL',3,0,0,1.362,DH,.398);add('doorR',3,1,.794,1.362,DH,.398);add('off',3,2,1.588,1.362,SW-1.588,.398);
  add('off',4,0,0,1.764,SW,SD-1.764);
  /* резы: сначала вдоль листа, потом поперёк внутри полос; a..b: где идёт рез поперёк */
  const CUTS=[...[.452,.906,1.36,1.762].map(z=>({ax:'z',at:z,a:0,b:SW})),
    {ax:'x',at:2.002,a:0,b:.904},...[.77,1.542,2.314].map(x=>({ax:'x',at:x,a:.908,b:1.358})),...[.792,1.586].map(x=>({ax:'x',at:x,a:1.362,b:1.76}))];
  {let t=TL.cut0;for(const c of CUTS){c.s=t;c.e=t+.008+.0085*(c.b-c.a);t=c.e+TL.gap}}
  const SHIFT=3,SH0=1.62;/* линия, которую поправляет технолог: рез под дверцами, сначала стоял ближе */

  /* UV в координатах листа: волокна идут вдоль листа через все детали */
  function partGeo(p){const g=new T.BoxGeometry(p.w+KF,TH,p.d+KF),pos=g.attributes.position,uv=g.attributes.uv,cx=p.x0+p.w/2,cz=p.z0+p.d/2;
    for(let k=0;k<pos.count;k++){uv.setXY(k,(cz+pos.getZ(k))/.6,(cx+pos.getX(k))/.75)}uv.needsUpdate=true;return g}
  const bandGeo=new T.BoxGeometry(1,TH+.001,.0015);bandGeo.translate(0,0,.00075);bandGeo.translate(.5,0,0);
  const BANDS={sideL:['+z'],sideR:['+z'],top:['+z'],bot:['+z'],mid:['+z'],sh1:['+z'],sh2:['+z'],doorL:['+z','-z','+x','-x'],doorR:['+z','-z','+x','-x']};
  const H=Math.PI/2,qE=(a,b,c)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c));
  const qBasis=(ax,ay,az)=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...ax),new T.Vector3(...ay),new T.Vector3(...az)));
  /* финал и откуда деталь заходит: снизу, сбоку, спереди, сверху, чтобы не проходить сквозь собранное */
  const qD=qBasis([0,1,0],[0,0,1],[1,0,0]),MIDY=DH+.002-TH/2;
  const FIN={
    bot:{p:[0,TH/2,0],q:qE(0,0,0),k:0,a:[0,0,.8]},
    sideL:{p:[-CW/2+TH/2,CH/2,0],q:qE(0,0,H),k:1,a:[-.7,0,0]},
    sideR:{p:[CW/2-TH/2,CH/2,0],q:qE(0,0,H),k:2,a:[.7,0,0]},
    mid:{p:[0,MIDY,0],q:qE(0,0,0),k:3.4,a:[0,0,.8]},
    sh1:{p:[0,1.19,0],q:qE(0,0,0),k:4.4,a:[0,0,.8]},
    sh2:{p:[0,1.59,0],q:qE(0,0,0),k:5.4,a:[0,0,.8]},
    top:{p:[0,CH-TH/2,0],q:qE(0,0,0),k:6.4,a:[0,.7,0],h:.4},
    doorL:{p:[-CW/4-.0005,.002+DH/2,CD/2+TH/2+.001],q:qD,k:7.4,a:[0,0,.7]},
    doorR:{p:[CW/4+.0005,.002+DH/2,CD/2+TH/2+.001],q:qD,k:8.2,a:[0,0,.7]}};
  let nb=0;
  for(const p of P){const off=p.n==='off',m=off?[mOffC,mOffC,mOffO,mOffO,mOffC,mOffC]:[mCore,mCore,mWood,mWood,mCore,mCore];
    p.mesh=new T.Mesh(partGeo(p),m);p.mesh.castShadow=!off;p.mesh.receiveShadow=true;scene.add(p.mesh);
    p.cx=p.x0+p.w/2;p.cz=p.z0+p.d/2;p.bands=[];
    if(!off){p.f=FIN[p.n];p.t0=TL.asm+p.f.k*TL.st;p.mb=new T.MeshStandardMaterial({color:edge,roughness:.5});
      for(const s of BANDS[p.n]){const b=new T.Mesh(bandGeo,p.mb),alongX=s[1]==='z',L=alongX?p.w:p.d;b.castShadow=false;
        if(alongX){b.position.set(-p.w/2,0,(s[0]==='+'?1:-1)*(p.d/2+.001));}
        else{b.rotation.y=-H;b.position.set((s[0]==='+'?1:-1)*(p.w/2+.001),0,-p.d/2)}
        b.userData.L=L;b.userData.sg=alongX?(s[0]==='+'?1:-1):(s[0]==='+'?-1:1);b.scale.set(1e-4,1,1);b.visible=false;p.mesh.add(b);p.bands.push(b)}
      p.bk=nb++}}
  const SP=P.filter(p=>p.n!=='off');
  /* задняя стенка в декоре (не из этого листа): въезжает сзади после боковин */
  const back=new T.Mesh(new T.BoxGeometry(CW-.004,CH-.004,.004),mBack);back.receiveShadow=false;scene.add(back);const BK=TL.asm+2.7*TL.st;
  /* ручки-скобы, как на фото y34 */
  const hc=new T.CatmullRomCurve3([[0,-.07,0],[0,-.055,.024],[0,.055,.024],[0,.07,0]].map(a=>new T.Vector3(...a)),false,'catmullrom',.5);
  const hg=new T.TubeGeometry(hc,24,.0045,6,false),handles=[-1,1].map(s=>{const h=new T.Mesh(hg,mHandle);h.position.set(s*.05,DH-.1,CD/2+TH+.001);h.castShadow=true;h.visible=false;scene.add(h);return h});
  /* стол раскроя */
  const table=new T.Mesh(new T.BoxGeometry(SW+.5,.04,SD+.5),mTable);table.receiveShadow=true;scene.add(table);

  /* карта раскроя пунктиром: рисуется по прокрутке, гаснет под пилой */
  const dashV='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const dashF='uniform float uP,uC,uL,uO;uniform vec3 uK;varying vec2 vU;void main(){if(vU.x>uP||vU.x<uC)discard;if(fract(vU.x*uL/.07)>.58)discard;gl_FragColor=vec4(uK,uO);}';
  const dashG=new T.PlaneGeometry(1,.011);dashG.translate(.5,0,0);
  const DL=CUTS.map((c,k)=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uP:{value:0},uC:{value:0},uL:{value:1},uO:{value:.8},uK:{value:new T.Color('#2b2d30')}},vertexShader:dashV,fragmentShader:dashF});
    const l=new T.Mesh(dashG,m);l.renderOrder=2;l.visible=false;scene.add(l);return l});

  /* пила: свечение реза, светлое пятно у диска, сам диск и опилки */
  const gc=document.createElement('canvas');gc.width=8;gc.height=64;{const g=gc.getContext('2d'),gr=g.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.42,'rgba(255,255,255,.9)');gr.addColorStop(.5,'#fff');gr.addColorStop(.58,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,8,64)}
  const tLine=new T.CanvasTexture(gc);
  const rc=document.createElement('canvas');rc.width=rc.height=64;{const g=rc.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)}
  const tDot=new T.CanvasTexture(rc);
  const line=new T.Mesh(new T.PlaneGeometry(1,.05),new T.MeshBasicMaterial({map:tLine,color:'#ffb067',transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  line.rotation.x=-H;line.renderOrder=3;scene.add(line);
  const glow=new T.Sprite(new T.SpriteMaterial({map:tDot,color:'#ffc888',transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));glow.renderOrder=4;scene.add(glow);
  const blade=new T.Mesh(new T.CylinderGeometry(.11,.11,.003,40),mSteel);scene.add(blade);
  const NPC=50,NP=NPC*CUTS.length,R0=rng(11);
  const pPos=new Float32Array(NP*3),pA=new Float32Array(NP),pD=[];
  for(let k=0;k<NP;k++)pD.push({e:R0(),s:(R0()-.5)*2,u:.35+R0()*.75,b:R0(),l:.08+R0()*.07});
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pPos,3));pg.setAttribute('a',new T.BufferAttribute(pA,1));
  const pm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uS:{value:60},uC:{value:new T.Color('#ecd2ae')}},
    vertexShader:'attribute float a;uniform float uS;varying float vA;void main(){vA=a;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=a>0.?uS/-mv.z:0.;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 uC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);if(r>.5)discard;gl_FragColor=vec4(uC,vA*(1.-r*1.6));}'});
  const pts=new T.Points(pg,pm);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);

  /* раскладка в мире: стол стоит перед местом сборки; на портретном экране лист повёрнут длинной стороной от зрителя */
  let ang=0,TZ=1.6,W=1,Hh=1,state=null,last=-1;
  const V=new T.Vector3(),V2=new T.Vector3(),VA=new T.Vector3(),Q=new T.Quaternion(),QY=new T.Quaternion(),UP=new T.Vector3(0,1,0);
  /* точка листа после открытых пропилов */
  function cutXZ(x,z,q){let ox=0,oz=0;
    for(const c of CUTS){const o=.028*sm((q-c.e)/.014);if(o<=0)continue;
      if(c.ax==='z'){if(z>c.at)oz+=o}else if(x>c.at&&z>=c.a&&z<=c.b)ox+=o}
    return[x+ox,z+oz]}
  function rawXZ(p,q,s){let[x,z]=cutXZ(p.cx,p.cz,q);
    if(p.n==='off'){if(p.i===4)z+=1.1*s;else x+=.9*s}else{x+=p.j*.14*s;z+=p.i*.1*s}return[x,z]}
  /* центр разложенных деталей */
  let SC=[0,0];{let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of SP){const[x,z]=rawXZ(p,1,1);x0=Math.min(x0,x-p.w/2);x1=Math.max(x1,x+p.w/2);z0=Math.min(z0,z-p.d/2);z1=Math.max(z1,z+p.d/2)}
    SC=[(x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2]}
  function flatXZ(p,q){const s=io((q-TL.spread[0])/(TL.spread[1]-TL.spread[0])),[x,z]=rawXZ(p,q,s);return[x-mix(SW/2,SC[0],s),z-mix(SD/2,SC[1],s)]}
  const toW=(x,z,out)=>{const c=Math.cos(ang),s=Math.sin(ang);return out.set(x*c+z*s,0,-x*s+z*c+TZ)};
  /* кадр камеры: подбираем расстояние, чтобы точки влезли в кадр */
  function fit(pts3,tg,az,el,m){const dir=new T.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
    let lo=1,hi=40;for(let it=0;it<22;it++){const d=(lo+hi)/2;cam.position.copy(tg).addScaledVector(dir,d);cam.lookAt(tg);cam.updateMatrixWorld();
      let ok=true;for(const p of pts3){V.copy(p).project(cam);if(Math.abs(V.x)>m||Math.abs(V.y)>m||V.z>1){ok=false;break}}if(ok)hi=d;else lo=d}
    return hi}
  function frames(){cam.clearViewOffset();const port=W/Hh<.95;ang=port?Math.PI/2:0;TZ=port?2.25:1.7;cam.aspect=W/Hh;cam.fov=port?38:28;cam.updateProjectionMatrix();
    key.target.position.set(0,0,TZ*.5);
    const box=(x0,x1,y0,y1,z0,z1)=>{const o=[];for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1])o.push(new T.Vector3(x,y,z));return o};
    const rot=a=>a.map(v=>toW(v.x,v.z,new T.Vector3()).setY(v.y));
    const m=port?.94:.88,tg=new T.Vector3(0,0,TZ);
    const A={tg,az:port?.0:.1,el:port?1.0:.95},Bs={tg,az:port?.08:.2,el:port?.86:.8},C={tg:new T.Vector3(0,CH*.5,0),az:port?-.3:-.34,el:.1};
    A.d=fit(rot(box(-SW/2,SW/2,0,TH,-SD/2,SD/2)),A.tg,A.az,A.el,m);
    Bs.d=fit(rot(box(-SC[2]-.1,SC[2]+.1,0,TH,-SC[3]-.1,SC[3]+.1)),Bs.tg,Bs.az,Bs.el,m);
    C.d=fit(box(-CW/2-.02,CW/2+.02,0,CH,-CD/2,CD/2+.03),C.tg,C.az,C.el,port?.58:.86);C.off=port?.1:0;
    state={A,B:Bs,C};
    pm.uniforms.uS.value=.022*Hh*.5/Math.tan(cam.fov*Math.PI/360)*R.getPixelRatio()}
  const CE=.9;
  function camAt(p){const{A,B,C}=state;let a,b,t;
    if(p<TL.spread[0]){a=A;b=A;t=0}else if(p<TL.asm){a=A;b=B;t=io((p-TL.spread[0])/(TL.asm-TL.spread[0]))}else{a=B;b=C;t=io((p-TL.asm)/(CE-TL.asm))}
    const az=mix(a.az,b.az,t)+(p<.2?-.05*(1-sm(p/.2)):0)+(p>.86?.07*sm((p-.86)/.14):0),el=mix(a.el,b.el,t),d=mix(a.d,b.d,t)*(p<.05?mix(1.06,1,sm(p/.05)):1)*(p>.86?mix(1,.97,sm((p-.86)/.14)):1);
    V2.copy(a.tg).lerp(b.tg,t);
    const off=mix(a.off||0,b.off||0,t);if(off>0)cam.setViewOffset(W,Hh,0,Hh*off,W,Hh);else cam.clearViewOffset();
    cam.position.set(V2.x+Math.sin(az)*Math.cos(el)*d,V2.y+Math.sin(el)*d,V2.z+Math.cos(az)*Math.cos(el)*d);cam.lookAt(V2)}

  /* линия карты раскроя между точками листа (с учётом открытых пропилов) */
  function seg(mesh,ax,at,a,b,p){const e0=ax==='z'?cutXZ(a,at,p):cutXZ(at,a+1e-4,p),e1=ax==='z'?cutXZ(b,at,p):cutXZ(at,b-1e-4,p);
    const x0=e0[0]-SW/2,z0=e0[1]-SD/2,x1=e1[0]-SW/2,z1=e1[1]-SD/2,ln=Math.hypot(x1-x0,z1-z0);
    toW(x0,z0,V);mesh.position.set(V.x,TH+.0015,V.z);mesh.scale.set(Math.max(.001,ln),1,1);mesh.rotation.set(-H,0,(ax==='z'?0:-H)+ang);return ln}

  function draw(p){if(!state)return;p=cl(p);
    QY.setFromAxisAngle(UP,ang);
    /* детали */
    for(const p0 of P){const[fx,fz]=flatXZ(p0,p);toW(fx,fz,V);V.y=TH/2+.0005;
      if(p0.n==='off'){p0.mesh.position.copy(V);p0.mesh.quaternion.copy(QY);continue}
      const f=p0.f,u=cl((p-p0.t0)/TL.adur);
      if(u<=0){p0.mesh.position.copy(V);p0.mesh.quaternion.copy(QY)}
      else{V2.set(...f.p);VA.set(f.p[0]+f.a[0],f.p[1]+f.a[1],f.p[2]+f.a[2]);
        /* сначала вверх и к точке захода, потом прямо на место */
        const s1=io(u/.72),s2=sm((u-.72)/.28);
        if(u<.72){p0.mesh.position.lerpVectors(V,VA,s1);p0.mesh.position.y+=Math.sin(Math.PI*s1)*(f.h||.55)}
        else p0.mesh.position.lerpVectors(VA,V2,s2);
        p0.mesh.quaternion.slerpQuaternions(QY,f.q,sm((s1-.1)/.8))}
      /* кромка: акцент пробегает по торцу и гаснет в тон декора */
      const b0=TL.band[0]+p0.bk*.012,bu=sm((p-b0)/.03),bt=sm((p-b0-.03)/.025);
      p0.mb.color.copy(cEdge).lerp(cTone,bt);
      const bz=mix(8,1,bt),by=mix(1.25,1,bt);p0.bands.forEach((b,i)=>{const v=cl(bu*1.15-i*.05);b.visible=v>0;b.scale.set(Math.max(1e-4,v*b.userData.L),by,bz*b.userData.sg)})}
    const off=1-sm((p-TL.spread[0])/(TL.spread[1]-TL.spread[0]-.02));mOffO.opacity=mOffC.opacity=off;
    for(const p0 of P)if(p0.n==='off')p0.mesh.visible=off>.01;
    /* стол уходит, когда детали поднимаются */
    const tb2=1-sm((p-TL.table[0])/(TL.table[1]-TL.table[0]));mTable.opacity=tb2;table.visible=tb2>.01;
    table.position.set(0,-.0205,TZ);table.quaternion.copy(QY);
    const bu=io((p-BK)/TL.adur);back.visible=bu>0;mBack.opacity=sm(bu*1.6);back.position.set(0,CH/2,mix(-1.3,-CD/2-.003,bu));
    const dEnd=FIN.doorR.k*TL.st+TL.asm+TL.adur;handles.forEach((h,i)=>{const s=sm((p-dEnd-.004*i)/.014);h.visible=s>0;h.scale.setScalar(Math.max(.001,s))});
    /* карта раскроя */
    const mp=cl((p-TL.map[0])/(TL.map[1]-TL.map[0])),sh=sm((p-TL.shift[0])/(TL.shift[1]-TL.shift[0])),zS=mix(SH0,CUTS[SHIFT].at,sh);
    CUTS.forEach((c,k)=>{const l=DL[k],u=l.material.uniforms,dp=cl(mp*1.45-k*.045),cq=cl((p-c.s)/(c.e-c.s));
      l.visible=dp>0&&cq<1;if(!l.visible)return;
      const at=k===SHIFT?zS:c.at,b=c.ax==='x'&&c.a===1.362?zS-.002:c.b,ln=seg(l,c.ax,at,c.a,b,p);
      u.uP.value=dp;u.uC.value=cq;u.uL.value=ln;
      const hot=k===SHIFT?sm((p-TL.shift[0]+.012)/.012)*(1-sm((p-TL.shift[1])/.02)):0;u.uK.value.set('#2b2d30').lerp(cEdge,hot);u.uO.value=.78+.2*hot});
    /* пила */
    let act=null;for(const c of CUTS)if(p>=c.s-.004&&p<=c.e+.02){act=c;break}
    if(act){const q=cl((p-act.s)/(act.e-act.s)),len=act.b-act.a,hd=act.a+len*q,fade=1-sm((p-act.e)/.02);
      const e0=act.ax==='z'?cutXZ(act.a,act.at,p):cutXZ(act.at,act.a+1e-4,p),e1=act.ax==='z'?cutXZ(hd,act.at,p):cutXZ(act.at,Math.max(act.a+1e-4,hd-1e-4),p);
      const cx0=e0[0]-SW/2,cz0=e0[1]-SD/2,cx1=e1[0]-SW/2,cz1=e1[1]-SD/2,ln=Math.hypot(cx1-cx0,cz1-cz0);
      toW((cx0+cx1)/2,(cz0+cz1)/2,V);line.position.set(V.x,TH+.002,V.z);
      line.scale.set(Math.max(.001,ln),1,1);line.rotation.set(-H,0,(act.ax==='z'?0:-H)+ang);line.material.opacity=.95*fade;line.visible=q>0&&fade>0;
      toW(cx1,cz1,V);glow.position.set(V.x,TH+.03,V.z);const gs=.34*(q<1?1:fade);glow.scale.set(gs,gs,1);glow.material.opacity=q<1?1:fade;glow.visible=gs>.01;
      const bIn=sm(q*6)*(q<1?1:fade);blade.visible=bIn>.02;blade.position.set(V.x,TH-.11+.07*bIn,V.z);
      blade.rotation.set(H,0,0);blade.rotateOnWorldAxis(UP,(act.ax==='z'?0:H)+ang);}
    else{line.visible=glow.visible=blade.visible=false}
    /* опилки: возраст считается от того, где сейчас диск */
    let k=0;for(const c of CUTS){const q=(p-c.s)/(c.e-c.s),len=c.b-c.a,dx=c.ax==='z'?1:0,dz=c.ax==='z'?0:1;
      for(let i=0;i<NPC;i++,k++){const d=pD[k],a=(q-d.e)/d.l;
        if(a<=0||a>=1||q<0){pA[k]=0;continue}
        const along=c.a+len*d.e,[bx,bz]=c.ax==='z'?cutXZ(along,c.at,p):cutXZ(c.at,Math.min(c.b-1e-4,Math.max(c.a+1e-4,along)),p);
        const lx=bx-SW/2-dx*a*.22*d.b+dz*d.s*a*.3,lz=bz-SD/2-dz*a*.22*d.b+dx*d.s*a*.3,y=TH+Math.max(.002,d.u*a*.8-1.3*a*a*.5);
        toW(lx,lz,V);pPos[k*3]=V.x;pPos[k*3+1]=y;pPos[k*3+2]=V.z;pA[k]=(1-a)*.95}}
    pg.attributes.position.needsUpdate=true;pg.attributes.a.needsUpdate=true;
    camAt(p);R.render(scene,cam)}

  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;W=w;Hh=h;R.setSize(w,h,false);frames();if(last>=0)draw(last)}
  const ro=new ResizeObserver(()=>resize());ro.observe(canvas);resize();
  /* шейдеры собрать сразу */
  for(const p0 of P)p0.bands.forEach(b=>b.visible=true);DL.forEach(l=>l.visible=true);handles.forEach(h=>h.visible=true);line.visible=glow.visible=blade.visible=true;
  try{R.compile(scene,cam)}catch(e){}
  for(const p0 of P)p0.bands.forEach(b=>b.visible=false);DL.forEach(l=>l.visible=false);handles.forEach(h=>h.visible=false);
  let raf=0;
  return{
    setProgress(p){last=p;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;draw(last)})},
    draw(p){last=p;draw(p)},
    cuts:CUTS.map(c=>[c.s,c.e]),
    parts:SP.map(p=>p.t0+TL.adur).sort((a,b)=>a-b),
    resize,
    dispose(){ro.disconnect();cancelAnimationFrame(raf);scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});
      [mWood,mCore,mBack,mOffO,mOffC,mTable,mSteel,mHandle,pm,line.material,glow.material,...SP.map(p=>p.mb),...DL.map(l=>l.material)].forEach(m=>m.dispose());[tLine,tDot,tex,tb].forEach(t=>t&&t.dispose());R.dispose()}}
}
