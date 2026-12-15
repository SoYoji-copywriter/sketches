// sofa3d.js: мягкий диван «Мебель-сити» из модулей (three r169 рядом файлом).
// mount(canvas,{onFail,maxDpr,drag,story,onFrame,cfg}) -> {setProgress(p), set(cfg), unfold(bool), box(bool), resize, dispose, info()}
// cfg = {shape:'straight'|'corner'|'u', length(мм), depth(мм), arm:'soft'|'shelf'|'table', color:'#hex', accent?, pillows:n, pouf:bool, side:'left'|'right'}
// story = {from:2300, colorFrom:'#hex'}: setProgress ведёт сюжет: сборка, растяжка рулеткой, ткань волной, короб, еврокнижка.
const THREE_URL='./three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t,Q=Math.PI/2;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const US=1.7; // плотность фактуры: повторов на метр
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
function cv(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return c}
function grid(hh,r,k,m){const g=[];for(let j=0;j<=k;j++)g.push(-hh+r-r*Math.cos(j/k*Q));for(let j=1;j<m;j++)g.push(-hh+r+(2*hh-2*r)*j/m);for(let j=k;j>=0;j--)g.push(hh-r+r*Math.cos(j/k*Q));return g}

/* скруглённый «мягкий» брусок: радиус кромки, надутые грани, вмятина, стёжка квадратами, пуговица */
function softDef(w,h,d,o){const hx=w/2,hy=h/2,hz=d/2;
  const gxs=[],gzs=[],gys=[];
  if(o.gx>1)for(let i=1;i<o.gx;i++)gxs.push(-hx+w*i/o.gx);
  if(o.gz>1)for(let i=1;i<o.gz;i++)gzs.push(-hz+d*i/o.gz);
  if(o.gy>1)for(let i=1;i<o.gy;i++)gys.push(-hy+h*i/o.gy);
  const gw=o.gw||.013,gd=o.gd||0;
  const cell=(t,c)=>{const f=t/c-Math.floor(t/c);return Math.max(0,Math.sin(Math.PI*f))};
  const ln=(v,arr)=>{let s=0;for(const a of arr){const t=(v-a)/gw;s+=Math.exp(-t*t)}return s};
  return(v,n)=>{const u=v.x/hx,s=v.y/hy,w2=v.z/hz,bu=Math.max(0,1-u*u),bs=Math.max(0,1-s*s),bw=Math.max(0,1-w2*w2);
    const pf=(o.puff||0)*(n.x*n.x*bs*bw+n.y*n.y*bu*bw+n.z*n.z*bu*bs);
    const wt=sm(cl((n.y-.25)/.65)),wf=sm(cl((n.z-.25)/.65));
    let dx=0,dy=0,dz=0;
    if(o.dent)dy-=o.dent*Math.exp(-(u*u/.4+w2*w2/.5))*wt;
    if(gd){const g=Math.min(1.25,ln(v.x,gxs)+ln(v.z,gzs));dy-=gd*g*wt;
      if(o.front){const gf=Math.min(1.25,ln(v.x,gxs)+ln(v.y,gys));dz-=gd*.8*gf*wf}}
    if(o.cp){const cx=cell(v.x+hx,w/(o.gx||1)),cz=cell(v.z+hz,d/(o.gz||1)),cy=cell(v.y+hy,h/(o.gy||1));
      dy+=o.cp*Math.pow(cx*cz,.55)*wt;if(o.front)dz+=o.cp*.7*Math.pow(cx*cy,.55)*wf}
    if(o.dim){const t=(u*u+(s-(o.dimY||0))**2)/.035;dz-=o.dim*Math.exp(-t)*wf;
      if(o.dimTop)dy-=o.dim*Math.exp(-(u*u+w2*w2)/.035)*wt}
    v.x+=n.x*pf+dx;v.y+=n.y*pf+dy;v.z+=n.z*pf+dz;return v}}

function rbox(T,w,h,d,o={}){
  const r=Math.max(.004,Math.min(o.r??.04,w/2*.96,h/2*.96,d/2*.96)),k=o.k??4,seg=o.seg??.045;
  const mx=Math.max(2,Math.round(w/seg)),my=Math.max(1,Math.round(h/seg)),mz=Math.max(2,Math.round(d/seg));
  const sx=2*k+mx,sy=2*k+my,sz=2*k+mz,g=new T.BoxGeometry(1,1,1,sx,sy,sz);
  const hx=w/2,hy=h/2,hz=d/2,GX=grid(hx,r,k,mx),GY=grid(hy,r,k,my),GZ=grid(hz,r,k,mz);
  const P=g.attributes.position,N=g.attributes.normal,UV=g.attributes.uv,def=(o.puff||o.dent||o.gd||o.dim)?softDef(w,h,d,o):null;
  const nn=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),t1=new T.Vector3(),t2=new T.Vector3(),q=new T.Vector3(),up=new T.Vector3();
  for(let i=0;i<P.count;i++){
    const x=GX[Math.round((P.getX(i)+.5)*sx)],y=GY[Math.round((P.getY(i)+.5)*sy)],z=GZ[Math.round((P.getZ(i)+.5)*sz)];
    const ix=cl(x,-hx+r,hx-r),iy=cl(y,-hy+r,hy-r),iz=cl(z,-hz+r,hz-r);
    nn.set(x-ix,y-iy,z-iz);const L=nn.length();if(L<1e-9)nn.set(N.getX(i),N.getY(i),N.getZ(i));else nn.multiplyScalar(1/L);
    a.set(ix,iy,iz).addScaledVector(nn,r);
    if(def){up.set(Math.abs(nn.y)<.9?0:1,Math.abs(nn.y)<.9?1:0,0);t1.crossVectors(nn,up).normalize();t2.crossVectors(nn,t1);
      b.copy(a).addScaledVector(t1,.002);c.copy(a).addScaledVector(t2,.002);def(a,nn);def(b,nn);def(c,nn);
      b.sub(a);c.sub(a);q.crossVectors(b,c).normalize();if(q.dot(nn)<0)q.negate();N.setXYZ(i,q.x,q.y,q.z)}
    else N.setXYZ(i,nn.x,nn.y,nn.z);
    P.setXYZ(i,a.x,a.y,a.z);
    const ax=Math.abs(nn.x),ay=Math.abs(nn.y),az=Math.abs(nn.z);
    if(ay>=ax&&ay>=az)UV.setXY(i,a.x*US,a.z*US);else if(az>=ax)UV.setXY(i,a.x*US,a.y*US);else UV.setXY(i,a.z*US,a.y*US)}
  g.computeBoundingSphere();g.computeBoundingBox();return g}

/* кант по кромке верхней (y) или передней (z) грани того же бруска */
function pipeGeo(T,w,h,d,o,face){
  const r=Math.max(.004,Math.min(o.r??.04,w/2*.96,h/2*.96,d/2*.96)),def=(o.puff||o.dent||o.gd||o.dim)?softDef(w,h,d,o):null;
  const A=face==='z'?[w/2-r,h/2-r]:[w/2-r,d/2-r],pts=[],s45=Math.SQRT1_2,step=.016;
  const corner=[[1,1],[-1,1],[-1,-1],[1,-1]],v=new (T.Vector3)(),n=new T.Vector3();
  const push=(a,b,ca,cb)=>{if(face==='z'){v.set(a+r*s45*ca,b+r*s45*cb,d/2-r+r*s45);n.set(s45*ca,s45*cb,s45)}else{v.set(a+r*s45*ca,h/2-r+r*s45,b+r*s45*cb);n.set(s45*ca,s45,s45*cb)}
    n.normalize();if(def)def(v,n);pts.push(v.clone())};
  for(let ci=0;ci<4;ci++){const[sa,sb]=corner[ci],a0=Math.atan2(sb,sa);
    for(let j=0;j<=5;j++){const an=a0-Q/2+j/5*Q;push(sa*A[0],sb*A[1],Math.cos(an),Math.sin(an))}
    const[na,nb]=corner[(ci+1)%4],e0=[sa*A[0],sb*A[1]],e1=[na*A[0],nb*A[1]],len=Math.hypot(e1[0]-e0[0],e1[1]-e0[1]),m=Math.max(1,Math.round(len/step));
    const an=a0+Q/2,ca=Math.round(Math.cos(an)),cb=Math.round(Math.sin(an));
    for(let j=1;j<m;j++)push(mix(e0[0],e1[0],j/m),mix(e0[1],e1[1],j/m),ca,cb)}
  const curve=new T.CatmullRomCurve3(pts,true,'centripetal');
  return new T.TubeGeometry(curve,pts.length*2,o.pr||.0055,6,true)}

function pillowGeo(T,w,h,t,ex=.5){const g=new T.BoxGeometry(w,h,t,20,20,1),P=g.attributes.position,UV=g.attributes.uv;
  for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i),z=P.getZ(i);const u=x/(w/2),v=y/(h/2);
    const bu=Math.pow(Math.max(0,1-u*u),ex),bv=Math.pow(Math.max(0,1-v*v),ex);
    z=Math.sign(z||1)*(.01+(t/2-.01)*bu*bv)*(1+.04*Math.sin(u*5+v*3));
    x*=1-.08*(1-v*v)*Math.abs(u);y*=1-.08*(1-u*u)*Math.abs(v);P.setXYZ(i,x,y,z);UV.setXY(i,x*US,y*US)}
  g.computeVertexNormals();return g}

/* одеяло: плоский мягкий брусок с лёгкой волной (ox: сдвиг по x, чтобы отворот лёг в ту же волну) */
function blanketGeo(T,w,h,d,ox=0){const g=rbox(T,w,h,d,{r:Math.min(.022,h/2*.9),puff:.008,seg:.035}),P=g.attributes.position,N=g.attributes.normal;
  const f=(x,z)=>.014*Math.sin((x+ox)*6.3+z*2.1)+.008*Math.sin(z*8.1-(x+ox)*3.3)+.004*Math.sin((x+ox)*15+z*11);
  const e=.002;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),fx=(f(x+e,z)-f(x-e,z))/(2*e),fz=(f(x,z+e)-f(x,z-e))/(2*e);
    P.setY(i,P.getY(i)+f(x,z));const nx=N.getX(i),ny=N.getY(i),nz=N.getZ(i),a=nx-fx*ny,c=nz-fz*ny,L=Math.hypot(a,ny,c)||1;N.setXYZ(i,a/L,ny/L,c/L)}
  g.computeBoundingSphere();return g}

export async function mount(canvas,{onFail,maxDpr,drag=false,story=null,onFrame=null,cfg:cfg0=null,pad=null}={}){
  let T,renderer;
  try{T=await import(THREE_URL);renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})}
  catch(e){onFail&&onFail(e);return null}
  const coarse=matchMedia('(pointer:coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,maxDpr||(coarse?1.5:1.75)));renderer.setClearColor(0,0);
  renderer.toneMapping=T.NeutralToneMapping;renderer.toneMappingExposure=.96;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const R=rng(11),scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.2,60),root=new T.Group();scene.add(root);

  /* студия: мягкие боксы-панели в окружении */
  const envS=new T.Scene(),bx=new T.BoxGeometry(1,1,1);
  const panel=(r,g,b,sx,sy,sz,x,y,z)=>{const m=new T.Mesh(bx,new T.MeshBasicMaterial({color:new T.Color(r,g,b),side:T.DoubleSide}));m.scale.set(sx,sy,sz);m.position.set(x,y,z);envS.add(m)};
  panel(.62,.6,.57,24,24,24,0,0,0);panel(4.2,4.1,3.9,9,.1,7,0,7,0);panel(5.5,5.2,4.8,.1,5,6,-7,3,2);panel(2.2,2.3,2.5,.1,5,5,7,3,-2);panel(3,2.9,2.7,7,4,.1,0,3,8);panel(.9,.85,.8,30,.1,30,0,-2,0);
  const pm=new T.PMREMGenerator(renderer),env=pm.fromScene(envS,.04).texture;pm.dispose();envS.traverse(o=>o.material&&o.material.dispose());bx.dispose();
  scene.environment=env;scene.environmentIntensity=.5;
  const key=new T.DirectionalLight(0xfff3e6,2.1);key.position.set(-2.6,5.2,3.6);scene.add(key,key.target);
  key.castShadow=true;{const s=key.shadow,c=s.camera;s.mapSize.set(coarse?1024:2048,coarse?1024:2048);s.radius=6;s.bias=-.0005;s.normalBias=.025;c.near=1;c.far=14;c.left=-3.4;c.right=3.4;c.top=3;c.bottom=-3;c.updateProjectionMatrix()}
  scene.add(new T.HemisphereLight(0xffffff,0xd8d0c4,.55));
  const rim=new T.DirectionalLight(0xe6eeff,.7);rim.position.set(3.5,3,-4);scene.add(rim);

  /* фактура ткани: мягкие разводы велюра плюс мелкое зерно, бесшовно */
  const tFab=(()=>{const c=cv(512,512,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);
      for(let i=0;i<200;i++){const x=R()*w,y=R()*h,r=18+R()*60,dk=R()<.55,a=.008+R()*.02,sy=.45+R()*.5,rot=R()*3;
        for(const ox of[-w,0,w])for(const oy of[-h,0,h]){g.save();g.translate(x+ox,y+oy);g.rotate(rot);g.scale(1,sy);
          const gr=g.createRadialGradient(0,0,0,0,0,r);gr.addColorStop(0,dk?`rgba(0,0,0,${a})`:`rgba(255,255,255,${a*1.6})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()}}
      const id=g.getImageData(0,0,w,h),d=id.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,n=(R()-.5)*12+((x+y)%3===0?-4:0)+((x-y)%4===0?-3:0);d[i]=cl(d[i]+n,0,255);d[i+1]=cl(d[i+1]+n,0,255);d[i+2]=cl(d[i+2]+n,0,255)}g.putImageData(id,0,0)});
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();
  const tBlob=(()=>{const c=cv(128,128,(g,w,h)=>{const id=g.createImageData(w,h),d=id.data;
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){const px=Math.abs(x+.5-w/2)/(w/2),py=Math.abs(y+.5-h/2)/(h/2),qx=Math.max(px-.62,0),qy=Math.max(py-.62,0),sd=Math.hypot(qx,qy)+Math.min(Math.max(px-.62,py-.62),0);
        const v=Math.round(255*(1-sm(cl((sd+.02)/.36)))),i=(y*w+x)*4;d[i]=d[i+1]=d[i+2]=v;d[i+3]=255}g.putImageData(id,0,0)});return new T.CanvasTexture(c)})();
  const tTape=(()=>{const c=cv(512,32,(g,w,h)=>{g.fillStyle='#f3c623';g.fillRect(0,0,w,h);g.fillStyle='#1d1d1b';
      for(let i=0;i<50;i++){const x=i/50*w,L=i%10===0?h*.62:i%5===0?h*.42:h*.26;g.fillRect(x,0,1.6,L)}
      g.fillStyle='#c8261c';g.fillRect(0,h*.86,w,h*.14)});const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t})();

  /* материалы; ткань с «волной»: цвет перетекает слева направо по координате дивана */
  let splitRatio=.6;const U={edge:{value:0},a:{value:new T.Color('#b9bbbb')},b:{value:new T.Color('#b9bbbb')},w:{value:-99},inv:{value:new T.Matrix4()}};
  const wave=(m,mul,tag)=>{m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,{uEdge:U.edge,uA:U.a,uB:U.b,uW:U.w,uInv:U.inv,uMul:{value:mul}});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 uInv;varying vec3 vSP;')
        .replace('#include <project_vertex>','#include <project_vertex>\nvSP=(uInv*modelMatrix*vec4(transformed,1.0)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uEdge;uniform vec3 uA;uniform vec3 uB;uniform float uW;uniform float uMul;varying vec3 vSP;')
        .replace('vec4 diffuseColor = vec4( diffuse, opacity );',`float wt=1.-smoothstep(uEdge-1.,uEdge+1.,gl_FragCoord.x);float crest=0.;
vec4 diffuseColor=vec4(mix(uA,uB,wt)*uMul*(1.+.18*crest),opacity);`)};
    m.customProgramCacheKey=()=>'mswave'+tag;return m};
  const fabP={color:'#ffffff',map:tFab,bumpMap:tFab,bumpScale:.9,roughness:.9,sheen:1,sheenRoughness:.5,sheenColor:new T.Color('#7d7d7d')};
  const M={
    fab:wave(new T.MeshPhysicalMaterial(fabP),1,'f'),
    pip:wave(new T.MeshPhysicalMaterial({...fabP,bumpMap:null,roughness:.75,sheen:.6}),.74,'p'),
    acc:new T.MeshPhysicalMaterial({...fabP,color:'#e9e3d8'}),
    lam:new T.MeshStandardMaterial({color:'#ecebe7',roughness:.38,envMapIntensity:.8}),
    dark:new T.MeshStandardMaterial({color:'#2e2e2f',roughness:.55}),
    inner:new T.MeshStandardMaterial({color:'#dccbab',roughness:.72}),
    linen:new T.MeshPhysicalMaterial({color:'#f3efe8',map:tFab,roughness:.95,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#ffffff')}),
    linen2:new T.MeshPhysicalMaterial({color:'#cfd9da',map:tFab,roughness:.95,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color('#ffffff')}),
    tape:new T.MeshStandardMaterial({map:tTape,roughness:.4,metalness:.1}),
    tcase:new T.MeshStandardMaterial({color:'#f2c21e',roughness:.32}),
    tblk:new T.MeshStandardMaterial({color:'#232323',roughness:.45}),
    steel:new T.MeshStandardMaterial({color:'#c9c9c9',roughness:.25,metalness:.9}),
    pil:new T.MeshPhysicalMaterial({color:'#cbc6bd',bumpMap:tFab,bumpScale:.25,roughness:.86,sheen:.2,sheenRoughness:.55,sheenColor:new T.Color('#ffffff')}),
    blank:new T.MeshPhysicalMaterial({color:'#c9b99f',bumpMap:tFab,bumpScale:.35,roughness:.93,sheen:.25,sheenRoughness:.5,sheenColor:new T.Color('#fffaf2')}),
    fur:new T.MeshPhysicalMaterial({color:'#121112',roughness:.62,bumpMap:tFab,bumpScale:.35,sheen:1,sheenRoughness:.42,sheenColor:new T.Color('#5c5853'),envMapIntensity:.9}),
    eye:new T.MeshStandardMaterial({color:'#c6b53a',emissive:'#2e2a08',roughness:.18}),
    blob:new T.MeshBasicMaterial({color:0x2a2420,alphaMap:tBlob,transparent:true,depthWrite:false,opacity:.5,toneMapped:false})};

  /* кэш геометрий по размерам */
  let gc=new Map(),used=new Set();
  const G=(key,fn)=>{used.add(key);let g=gc.get(key);if(!g){g=fn();gc.set(key,g)}return g};
  const k3=(...a)=>a.map(x=>typeof x==='number'?x.toFixed(3):JSON.stringify(x)).join('|');
  const RB=(w,h,d,o)=>G('rb'+k3(w,h,d,o),()=>rbox(T,w,h,d,o));
  const PP=(w,h,d,o,f)=>G('pp'+f+k3(w,h,d,o),()=>pipeGeo(T,w,h,d,o,f));
  const mesh=(g,m,cast=true)=>{const x=new T.Mesh(g,m);x.castShadow=cast;x.receiveShadow=true;return x};
  const blob=(w,d)=>{const m=new T.Mesh(G('blob',()=>new T.PlaneGeometry(1,1)),M.blob.clone());m.rotation.x=-Q;m.scale.set(w*1.32+.3,d*1.32+.3,1);m.position.y=.002;m.renderOrder=-1;return m};

  /* кот: тело из трёх эллипсоидов, голова с мордой, ушами и глазами, четыре лапы, хвост цепочкой.
     позы: 0 прыжок, 1 стоит, 2 спит клубком; set(t) смешивает соседние */
  function makeCat(){const S=G('sph',()=>new T.SphereGeometry(1,28,18)),cg=new T.Group(),body=new T.Group();cg.add(body);
    const sp=()=>{const m=mesh(S,M.fur);body.add(m);return m};
    const torso=mesh(G('ctor',()=>new T.CapsuleGeometry(1,1.4,10,24).rotateZ(Q)),M.fur);body.add(torso);const hip=sp(),chest=sp(),head=new T.Group();body.add(head);
    const hm=(g,m,cast=true)=>{const x=mesh(g,m,cast);head.add(x);return x};
    hm(S,M.fur).scale.set(.072,.064,.07);
    const mz=hm(S,M.fur);mz.scale.set(.036,.029,.04);mz.position.set(.05,-.02,0);
    const eyes=[];
    for(const s of[-1,1]){const e=hm(G('ear',()=>new T.ConeGeometry(.03,.062,4,1)),M.fur);e.scale.set(.55,1,1);e.position.set(-.008,.058,s*.04);e.rotation.set(s*.3,0,-.1);
      const ey=hm(S,M.eye,false);ey.scale.set(.011,.013,.009);ey.position.set(.062,.014,s*.03);eyes.push(ey)}
    const legs=[0,1,2,3].map(()=>{const m=mesh(G('leg',()=>new T.CapsuleGeometry(.025,.075,4,10)),M.fur);body.add(m);return m});
    const TN=18,tail=[...Array(TN)].map((_,i)=>{const m=sp();m.scale.setScalar(.023-.0095*i/(TN-1));return m});
    const v=(x,y,z)=>[x,y,z];
    // [pos, scale, rot] для torso, hip, chest; head [pos, rot]; legs [pos, rotZ, s]; хвост функцией
    const P=[
      {torso:[v(-.01,.2,0),v(.128,.08,.076)],hip:[v(-.13,.2,0),v(.08,.074,.07)],chest:[v(.1,.205,0),v(.08,.076,.07)],head:[v(.24,.262,0),v(0,0,-.12)],
       legs:[[v(.17,.155,.042),v(0,0,1.05),1],[v(.17,.155,-.042),v(0,0,1.05),1],[v(-.19,.155,.046),v(0,0,-1.05),1],[v(-.19,.155,-.046),v(0,0,-1.05),1]],
       tail:i=>{const t=i/(TN-1);return v(-.24-.3*t,.2+.06*t*t,0)}},
      {torso:[v(-.01,.175,0),v(.118,.09,.084)],hip:[v(-.11,.178,0),v(.085,.086,.078)],chest:[v(.08,.18,0),v(.085,.086,.078)],head:[v(.185,.265,0),v(0,0,.05)],
       legs:[[v(.1,.07,.043),v(0,0,0),1],[v(.1,.07,-.043),v(0,0,0),1],[v(-.12,.07,.047),v(0,0,0),1],[v(-.12,.07,-.047),v(0,0,0),1]],
       tail:i=>{const t=i/(TN-1);return v(-.19-.1*Math.sin(t*1.7)+.06*t*t*t,.19+.2*t,0)}},
      {torso:[v(0,.076,0),v(.104,.076,.14)],hip:[v(-.06,.082,-.02),v(.12,.082,.115)],chest:[v(.05,.072,.02),v(.1,.072,.1)],head:[v(.12,.083,.118),v(.25,-1.05,-.12)],
       legs:[[v(.15,.024,.08),v(0,-.55,Q),.8],[v(.08,.03,.02),v(0,0,0),.01],[v(-.05,.03,0),v(0,0,0),.01],[v(-.05,.03,0),v(0,0,0),.01]],
       tail:i=>{const t=i/(TN-1),th=3.05-1.95*t;return v(.198*Math.cos(th),.036-.012*t,.178*Math.sin(th))}}];
    const L3=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t));
    const put=(m,p,s,r)=>{m.position.set(...p);if(s)m.scale.set(...s);if(r)m.rotation.set(...r)};
    function set(t,eyeOpen=1){const i=Math.min(1,Math.floor(t)),f=t-i,A=P[i],Bp=P[i+1];
      for(const[n,m]of[['torso',torso],['hip',hip],['chest',chest]])put(m,L3(A[n][0],Bp[n][0],f),L3(A[n][1],Bp[n][1],f));
      put(head,L3(A.head[0],Bp.head[0],f),null,L3(A.head[1],Bp.head[1],f));
      legs.forEach((m,k)=>{const a=A.legs[k],b=Bp.legs[k],s=mix(a[2],b[2],f);put(m,L3(a[0],b[0],f),[s,s,s],L3(a[1],b[1],f));m.visible=s>.05});
      tail.forEach((m,k)=>m.position.set(...L3(A.tail(k),Bp.tail(k),f)));
      eyes.forEach(e=>{e.scale.y=.013*Math.max(.04,eyeOpen);e.visible=eyeOpen>.06})}
    set(1);return{g:cg,body,set}}

  /* части с анимацией сборки: обёртка с началом в низу-центре детали */
  let parts=[];
  const part=(parent,obj,x,y,z,o={})=>{const w=new T.Group();w.add(obj);w.position.set(x,y,z);if(o.ry)w.rotation.y=o.ry;if(o.rx)w.rotation.x=o.rx;if(o.rz)w.rotation.z=o.rz;parent.add(w);
    parts.push({o:w,b:{x,y,z,rx:o.rx||0,ry:o.ry||0,rz:o.rz||0},t0:o.t0||0,d:o.d||.2,h:o.h??1.1,sq:o.sq??.08,kind:o.kind||'drop',sx:o.sx||0,srx:o.srx||0,srz:o.srz||0,rm:o.rm||0,keepX:!!o.keepX});return w};
  const piece=(g,m,y0,extra)=>{const gr=new T.Group(),me=mesh(g,m);me.position.y=y0;gr.add(me);if(extra)extra.forEach(e=>gr.add(e));return gr};

  const C={shape:'straight',length:2680,depth:1170,arm:'shelf',color:'#b9bbbb',accent:null,pillows:2,pouf:false,side:'right'};
  if(cfg0)Object.assign(C,cfg0);
  let B=null; // текущая сборка
  const st={asm:story?0:1,len:C.length/1000,box:0,unf:0,rmv:0,tapeA:0,unfT:0,boxT:0,rise:0,landB:0,landP:0,jump:0,curl:0,pb:0};
  const tw={}; // твины: имя -> {a,b,t0,ms}
  const YB=.26,SH=.2,TB=.2,F=.6,ARMW={soft:.2,shelf:.34,table:.24},CHW=.95,ARMH=.648;

  function build(){
    if(B){root.remove(B.g)}
    parts=[];used=new Set();
    const L=C.length/1000,D=C.depth/1000,aw=ARMW[C.arm]||.3;
    const chL=C.shape==='u'||(C.shape==='corner'&&C.side==='left'),chR=C.shape==='u'||(C.shape==='corner'&&C.side!=='left');
    const chD=Math.max(D+.5,1.6);
    const wl=aw+(chL?CHW:0),wr=aw+(chR?CHW:0),span=Math.max(.8,L-wl-wr);
    const nS=Math.max(1,Math.round(span/.72)),sw=span/nS,z0=-D/2+TB,sd=D/2-z0;
    const g=new T.Group();root.add(g);
    /* середина: каркас, короб, спинка-книжка, сиденья, подушки */
    const mid=new T.Group();g.add(mid);
    const midBlob=blob(span+.02,D);mid.add(midBlob);
    const base=new T.Group();
    base.add(at(mesh(RB(span-.02,.05,D-.12,{r:.01}),M.dark),0,.025,0));
    const backLow=mesh(RB(span,YB-.04,TB,{r:.035}),M.fab);backLow.position.set(0,(YB+.04)/2,-D/2+TB/2);base.add(backLow);
    // короб: дно и стенки из ЛДСП, внутри бельё
    const bd=sd-.11,bz=z0+bd/2;
    base.add(at(mesh(RB(span-.04,.016,bd,{r:.004}),M.inner),0,.07,bz));
    for(const sx of[-1,1])base.add(at(mesh(RB(.018,.18,bd,{r:.004}),M.inner),sx*(span/2-.03),.16,bz));
    base.add(at(mesh(RB(span-.04,.18,.018,{r:.004}),M.inner),0,.16,z0+.01));
    base.add(at(mesh(RB(span-.04,.18,.018,{r:.004}),M.inner),0,.16,z0+bd-.01));
    const lin=[[-.27,.5,.4,M.linen,.11],[.26,.46,.36,M.linen2,.1],[.02,.42,.32,M.linen,.17]];
    if(!story)lin.forEach(([x,w,d,m,y],i)=>{if(Math.abs(x)+w/2>span/2-.05)return;const o=mesh(RB(w,.06,d,{r:.028,puff:.008}),m);o.position.set(x*Math.min(1,span/1.6),y,z0+.06+d/2+(i===2?.03:0));o.rotation.y=(i-1)*.06;base.add(o)});
    part(mid,base,0,0,0,{t0:0,d:.22,h:1.3,sq:.03});
    // спинка-книжка: шарнир по нижней передней кромке
    const piv=new T.Group();piv.position.set(0,YB,z0);mid.add(piv);
    const bo={r:.06,puff:.02,gd:.006,gy:3,gx:1,front:true};const backUp=piece(RB(span,F,TB,bo),M.fab,0);backUp.children[0].position.set(0,F/2,-TB/2);
    const bpipe=mesh(PP(span,F,TB,bo,'y'),M.pip);bpipe.position.set(0,F/2,-TB/2);backUp.add(bpipe);
    part(piv,backUp,0,0,0,{t0:.1,d:.2,h:1.2,sq:.03});
    // сиденья: едут вперёд при раскладке
    const seat=new T.Group();mid.add(seat);
    const so={r:.07,puff:.012,dent:.01,gd:.007,cp:.018,gx:Math.max(2,Math.round(sw/.23)),gz:3,gy:2,front:true,k:4,seg:.022};
    const skirt=mesh(RB(span,YB-.05,.1,{r:.03,puff:.004}),M.fab);skirt.position.set(0,(YB+.05)/2,D/2-.05);
    const board=mesh(RB(span-.02,.03,sd-.04,{r:.01}),M.fab);board.position.set(0,YB-.015,z0+sd/2);
    const seatBase=new T.Group();seatBase.add(skirt,board);part(seat,seatBase,0,0,0,{t0:.04,d:.2,h:1.2,sq:.03});
    const seatBlob=blob(span,F);seatBlob.position.z=D/2-F/2;seatBlob.material.opacity=0;seat.add(seatBlob);
    for(let i=0;i<nS;i++){const x=-span/2+sw*(i+.5),cw=sw-.012,cd=sd-.015;
      const p=piece(RB(cw,SH,cd,so),M.fab,SH/2,[at(mesh(PP(cw,SH,cd,so,'y'),M.pip),0,SH/2,0)]);
      part(seat,p,x,YB,z0+cd/2+.008,{t0:.22+i*.06,d:.2,h:1.5,sq:.12,srz:(i%2?.25:-.25)})}
    // подушки спинки
    const nP=Math.max(2,Math.round(span/.6)),pw=span/nP-.02,po={r:.09,puff:.035,dim:.018,dimY:.1,seg:.03};
    for(let i=0;i<nP;i++){const x=-span/2+(span/nP)*(i+.5);
      const p=piece(RB(pw,.5,.22,po),M.fab,.25,[at(mesh(PP(pw,.5,.22,po,'z'),M.pip),0,.25,0)]);
      part(mid,p,x,YB+SH-.03,z0+.19,{t0:.48+i*.05,d:.2,h:1.3,sq:.14,rx:-.2,srx:.5,srz:(i%2?.3:-.3),rm:1})}
    // декоративные подушки
    const n=Math.max(0,Math.min(6,C.pillows|0));
    for(let i=0;i<n;i++){const x=n===1?span*.3:-span*.42+span*.84*(i/(n-1));
      const p=piece(G('pil',()=>pillowGeo(T,.42,.42,.17)),M.acc,.21);
      part(mid,p,x,YB+SH-.02,z0+.33,{t0:.66+i*.04,d:.18,h:1.4,sq:.18,rx:-.32,rz:(R()-.5)*.16,ry:(R()-.5)*.25,srx:.8,srz:(i%2?.9:-.9),rm:1,keepX:true})}
    /* края: подлокотник и, если есть, оттоманка */
    const ends=[];
    for(const sideR of[false,true]){const ch=sideR?chR:chL,eg=new T.Group();if(!sideR)eg.scale.x=-1;g.add(eg);
      const dep=ch?chD:D,zf=-D/2+dep; // передний край
      if(ch){const cx=-aw-CHW/2;
        const cb=new T.Group();cb.add(at(mesh(RB(CHW-.02,.05,dep-.12,{r:.01}),M.dark),0,.025,(-D/2+zf)/2));
        cb.add(at(mesh(RB(CHW,YB-.04,dep-TB,{r:.035,puff:.004}),M.fab),0,(YB+.04)/2,z0+(dep-TB)/2));
        cb.add(at(mesh(RB(CHW,YB-.04+F,TB,{r:.05,puff:.01}),M.fab),0,(YB+.04+F)/2,-D/2+TB/2));
        cb.add(at(blob(CHW,dep),0,.002,(-D/2+zf)/2));
        part(eg,cb,cx,0,0,{t0:.02,d:.22,h:1.3,sq:.03});
        const co={...so,gx:4,gz:Math.max(3,Math.round((dep-TB)/.24))},cw=CHW-.012,cd=dep-TB-.015;
        const cp=piece(RB(cw,SH,cd,co),M.fab,SH/2,[at(mesh(PP(cw,SH,cd,co,'y'),M.pip),0,SH/2,0)]);
        part(eg,cp,cx,YB,z0+cd/2+.008,{t0:.3,d:.2,h:1.5,sq:.12,srz:.2});
        const pp=piece(RB(CHW-.04,.5,.22,po),M.fab,.25,[at(mesh(PP(CHW-.04,.5,.22,po,'z'),M.pip),0,.25,0)]);
        part(eg,pp,cx,YB+SH-.03,z0+.19,{t0:.6,d:.2,h:1.3,sq:.14,rx:-.2,srx:.5,srz:.3})}
      // подлокотник
      const ag=new T.Group(),zc=(-D/2+zf)/2,ah=.62;
      ag.add(at(mesh(RB(aw-.02,.05,dep-.06,{r:.01}),M.dark),-aw/2,.025,zc));
      if(C.arm==='soft'){ag.add(at(mesh(RB(aw,ah-.04,dep,{r:.085,puff:.02,seg:.03}),M.fab),-aw/2,(ah+.04)/2,zc));
        ag.add(at(mesh(PP(aw,ah-.04,dep,{r:.085,puff:.02},'y'),M.pip),-aw/2,(ah+.04)/2,zc))}
      else if(C.arm==='shelf'){const iw=.1,ow=aw-iw,H=ah-.04,y0=.04;
        ag.add(at(mesh(RB(iw,H,dep,{r:.035,puff:.008}),M.fab),-aw+iw/2,y0+H/2,zc));
        ag.add(at(mesh(RB(ow,.17,dep,{r:.03,puff:.004}),M.fab),-ow/2,y0+.085,zc));
        ag.add(at(mesh(RB(ow,.08,dep,{r:.03}),M.fab),-ow/2,y0+H-.04,zc));
        for(const zz of[-D/2+.05,zf-.05])ag.add(at(mesh(RB(ow,H,.1,{r:.03,puff:.004}),M.fab),-ow/2,y0+H/2,zz));
        if(dep>1.25)ag.add(at(mesh(RB(ow,H,.08,{r:.03}),M.fab),-ow/2,y0+H/2,zc));
        ag.add(at(mesh(RB(ow-.03,.014,dep-.2,{r:.005}),M.lam),-ow/2-.01,y0+.177,zc));
        ag.add(at(mesh(RB(aw+.02,.028,dep+.02,{r:.008}),M.lam),-aw/2+.005,ah+.014,zc))}
      else{ag.add(at(mesh(RB(aw,ah-.04,dep,{r:.07,puff:.015,seg:.03}),M.fab),-aw/2,(ah+.04)/2,zc));
        const tw2=.52,td=.62,tz=zf-td/2-.02;
        ag.add(at(mesh(RB(tw2,.028,td,{r:.01}),M.lam),-aw+.02+tw2/2,ah+.03,tz));
        ag.add(at(mesh(RB(.028,ah+.03,td,{r:.01}),M.lam),-aw+.02+tw2-.014,(ah+.03)/2,tz))}
      ag.add(at(blob(aw+(C.arm==='table'?.3:0),dep),-aw/2+(C.arm==='table'?.15:0),.002,zc));
      part(eg,ag,0,0,0,{t0:.8+(sideR?.05:0),d:.18,h:.7,sq:.03,kind:'slide',sx:.75});
      ends.push({g:eg,sideR})}
    /* пуф */
    let pouf=null;
    if(C.pouf){const pg=new T.Group(),po2={r:.07,puff:.02,dent:.008,gd:.006,cp:.016,gx:2,gz:2,gy:1,front:true,seg:.025};
      pg.add(at(mesh(RB(.5,.05,.5,{r:.01}),M.dark),0,.025,0));
      pg.add(at(mesh(RB(.56,.37,.56,po2),M.fab),0,.05+.185,0));
      pg.add(at(mesh(PP(.56,.37,.56,po2,'y'),M.pip),0,.05+.185,0));
      pg.add(blob(.56,.56));pouf=part(g,pg,0,0,0,{t0:.9,d:.12,h:1.2,sq:.1,srz:.3})}
    /* рулетка */
    let tape=null;
    if(story){const tg=new T.Group();g.add(tg);
      const blade=mesh(G('blade',()=>new T.PlaneGeometry(1,.026)),M.tape,false);blade.rotation.x=-Q;blade.position.y=.004;tg.add(blade);
      const cs=new T.Group();cs.add(at(mesh(RB(.1,.1,.045,{r:.025}),M.tcase),0,.05,0));
      cs.add(at(mesh(RB(.07,.07,.05,{r:.02}),M.tblk),0,.05,0));cs.rotation.x=-Q;cs.position.set(0,.024,-.03);tg.add(cs);
      const hook=mesh(RB(.012,.03,.03,{r:.003}),M.steel);hook.position.set(0,.015,0);tg.add(hook);
      tape={g:tg,blade,cs,hook}}
    /* постель из короба и кот (только в сюжете) */
    let bed=null,cat=null;
    if(story){const bw=span-.82,bdp=F+sd-.36;
      const bl=new T.Group(),blM=mesh(G('blk'+k3(bw,bdp),()=>blanketGeo(T,bw,.05,bdp)),M.blank);bl.add(blM);
      const fold=mesh(G('blf'+k3(bdp),()=>blanketGeo(T,.3,.026,bdp-.004,-bw/2+.15)),M.blank);fold.position.set(-bw/2+.15,.034,0);bl.add(fold);
      g.add(bl);
      const pils=[0,1].map(i=>{const pg=new T.Group(),m=mesh(G('bpil',()=>pillowGeo(T,.66,.46,.22,.95)),M.pil);m.rotation.set(-Q,0,Q);pg.add(m);g.add(pg);return pg});
      bed={bl,pils,bw,bdp,lin:[[.02,.42,.32,.17],[-.27,.5,.4,.11],[.26,.46,.36,.1]]};
      cat=makeCat();g.add(cat.g)}
    gc.forEach((v,k)=>{if(!used.has(k)){v.dispose();gc.delete(k)}});
    B={g,mid,midBlob,seat,seatBlob,piv,ends,pouf,tape,bed,cat,L,D,aw,wl,wr,span,z0,sd,chD,chL,chR,extR:(C.arm==='table'?.3:0)};
    updShadowCam()}
  function updShadowCam(){const s=key.shadow.camera,e=Math.max(2.2,C.length/2000+1.2);s.left=-e;s.right=e;s.top=e;s.bottom=-e;s.updateProjectionMatrix()}

  /* применить состояние */
  const O3=new T.Object3D();
  function applyParts(){const k=(st.len-B.wl-B.wr)/B.span;
    for(const P of parts){const o=P.o,b=P.b,f=cl((st.asm-P.t0)/P.d);
      if(f<=0){o.visible=false;continue}
      const fall=f<.72?1-(f/.72)**2:0,u=cl((f-.72)/.28),sq=Math.sin(u*Math.PI)*(1-u*.4);
      let dy=P.h*fall,dx=0,s=1;
      if(P.kind==='slide'){dx=P.sx*(1-sm(cl(f/.8)));dy=P.h*(1-sm(cl(f/.7)))}
      if(P.rm){const r=sm(st.rmv);dy-=r*.18;s*=1-r}
      o.visible=s>.01;
      o.position.set(b.x+dx,b.y+dy,b.z+(P.rm?st.rmv*.25:0));
      o.rotation.set(b.rx+P.srx*fall,b.ry,b.rz+P.srz*fall);
      const sxz=1+P.sq*.45*sq;o.scale.set(sxz*s*(P.keepX?1/k:1),(1-P.sq*sq)*s,sxz*s)}}
  function apply(){if(!B)return;
    const L=st.len,k=(L-B.wl-B.wr)/B.span;
    B.mid.scale.x=k;B.mid.position.x=(-L/2+B.wl+L/2-B.wr)/2;
    B.ends.forEach(e=>e.g.position.x=e.sideR?L/2:-L/2);
    applyParts();
    const out=Math.max(st.box,st.unf);B.seat.position.z=F*sm(out);B.seatBlob.material.opacity=.5*sm(out);
    B.piv.rotation.x=Q*sm(st.unf);
    if(B.pouf)B.pouf.position.x=L/2+B.extR+.48,B.pouf.position.z=(B.chR?-B.D/2+B.chD:B.D/2)+(B.chR?.45:-.2);
    if(B.tape){const t=B.tape,a=st.tapeA,z=B.D/2+.13;t.g.visible=a>.01;t.g.position.set(0,0,z);
      const len=L*a;t.blade.scale.x=Math.max(.001,len);t.blade.position.x=L/2-len/2;M.tape.map.repeat.set(len/.5,1);M.tape.map.offset.x=-len/.5;
      t.cs.position.x=L/2+.05;t.hook.position.x=L/2-len;t.hook.visible=a>.05;t.cs.scale.setScalar(sm(cl(a*4)))}
    if(B.bed)applyBed(L,k);
    if(B.cat)applyCat(L);
    B.g.updateMatrixWorld(true)}
  const bump=u=>u<=0||u>=1?0:Math.sin(u*Math.PI)*(1-u*.45);
  function applyBed(L,k){const b=B.bed,mx=B.mid.position.x,hw=(L-B.wl-B.wr)/2,z0=B.z0,zF=z0+F+B.sd,zc=(z0+zF)/2,top=YB+SH+.024;
    const show=st.box>.02;b.bl.visible=show;b.pils.forEach(p=>p.visible=show);if(!show)return;
    // в коробе: на месте сложенного белья; над коробом: висят; на кровати: одеяло у ног, подушки у изголовья (слева)
    const items=[{o:b.bl,lin:b.lin[0],hov:[mx-.05,1.02,z0+.34],fin:[mx+hw-.2-b.bw/2,top+.03,zc+.02],rise:cl(st.rise*1.25),land:st.landB},
      {o:b.pils[0],lin:b.lin[1],hov:[mx-.42,.9,z0+.26],fin:[mx-hw+.3,top+.1,zc-.37],rise:cl(st.rise*1.25-.12),land:cl(st.landP*1.3,0,1.3)},
      {o:b.pils[1],lin:b.lin[2],hov:[mx+.36,.92,z0+.3],fin:[mx-hw+.3,top+.1,zc+.37],rise:cl(st.rise*1.25-.25),land:cl(st.landP*1.3-.3,0,1.3)}];
    items.forEach((it,i)=>{const o=it.o,[lx,lw,ld,ly]=it.lin,box=[mx+lx*k,ly+.02,z0+.06+ld/2+(i===0?.03:0)];
      const r=sm(it.rise),l=Math.min(1,it.land),ls=sm(l);
      let x=mix(box[0],it.hov[0],r),y=mix(box[1],it.hov[1],1-(1-it.rise)**3),z=mix(box[2],it.hov[2],r);
      y+=.025*Math.sin(st.rise*5+i*2)*r*(1-ls);
      x=mix(x,it.fin[0],ls);z=mix(z,it.fin[2],ls);y=mix(y,it.fin[1],l<1?1-(1-l)*(1-l)*(1+l*.4):1)+.1*Math.sin(Math.PI*l)*(1-l);
      o.position.set(x,y,z);
      const tilt=(1-ls)*r;o.rotation.set(.18*tilt*(i?1:-1),(i===0?.0:i===1?.06:-.05)*ls+.3*tilt*(i-1),.12*tilt);
      const q=bump((it.land-1)/.3);
      if(i===0){const ux=sm(cl((l-.35)/.4)),uz=sm(cl((l-.6)/.4)),sx=mix(lw/b.bw,1,ux),sz=mix(ld/b.bdp,1,uz);
        o.scale.set(sx,mix(1.7,1,Math.max(ux,uz))*(1-.15*bump((l-.88)/.12)),sz)}
      else{const f=sm(cl(it.rise*1.4)),sx=1+.1*q,sy=mix(.42,1,f)*(1-.28*q);o.scale.set(sx,sy,mix(.6,1,f)*(1+.08*q))}})}
  const cv3=new T.Vector3();
  function applyCat(L){const c=B.cat,J=st.jump;c.g.visible=J>0;if(!J)return;
    const land=[L/2-B.aw/2+.01,ARMH,.02];
    // старт за правым краем кадра: идём от места посадки вправо-вперёд, пока точка не уйдёт за край
    let s=1;for(;s<4.5;s+=.25){cv3.set(land[0]+s*.86,0,land[2]+s*.5).applyMatrix4(root.matrixWorld).project(cam);if(cv3.x>1.12||cv3.y<-1.15)break}
    const st0=[land[0]+s*.86,0,land[2]+s*.5],hA=.28+.1*s,j=Math.min(1,J);
    const yawJ=Math.atan2(-(land[2]-st0[2]),land[0]-st0[0]),yawF=-Q+2*Math.PI;
    let x=mix(st0[0],land[0],j),y=mix(st0[1],land[1],j)+4*hA*j*(1-j),z=mix(st0[2],land[2],j);
    const vy=(land[1]-st0[1])+4*hA*(1-2*j),hz=Math.hypot(land[0]-st0[0],land[2]-st0[2]);
    const lp=j<1?Math.pow(Math.sin(Math.PI*j),.6):0,cu=st.curl;
    c.g.position.set(x,y,z);
    c.g.rotation.y=mix(yawJ,yawF,sm(cl(cu/.75)));
    c.body.rotation.z=j<1?cl(Math.atan2(vy,hz)*.55,-.6,.6):0;
    const q=bump(cl((J-1)/.3)),sq=.88;
    c.g.scale.set(sq*(1+.13*q),sq*(1-.24*q),sq*(1+.13*q));
    const pose=cu>0?1+sm(cl((cu-.28)/.6)):1-lp;
    c.set(pose,1-sm(cl((cu-.78)/.2)))}

  /* камера: подгон под рамку */
  let az=story?.55:.5,azD=0,el=.42;const camS={x:0,y:.4,z:0,d:6,pb:0,init:false},camT={x:0,y:.4,z:0,d:6,pb:0};
  const corners=[],V=new T.Vector3();
  function framing(){if(!B)return;const L=story?B.L:st.len,D=B.D,ext=story?F*Math.max(st.box,st.unf)+.16*cl(st.tapeA*8):F*Math.max(st.unfT,st.boxT);
    const xa=-L/2-(B.chL?0:0)-.05,xb=L/2+(B.pouf?B.extR+.8:B.extR)+.05,za=-D/2-.05,zb=Math.max(D/2+ext,(B.chL||B.chR)?-D/2+B.chD:0,B.pouf?D/2+.1:0)+.05;
    const yT=story?mix(.95,.74,st.unf):.95;corners.length=0;for(const x of[xa,xb])for(const y of[0,yT])for(const z of[za,zb])corners.push(new T.Vector3(x,y,z));
    root.updateMatrixWorld(true);const ctr=new T.Vector3((xa+xb)/2,.38,(za+zb)/2).applyMatrix4(root.matrixWorld);
    const port=cam.aspect<1,e=el+(port?.09:0),a=az+azD,margin=port?1.01:.965,pb=pad?cl(+pad()||0,0,.45):0,ky=(port?(pb>0?1.06:1.22):1.12)/(1-pb);
    if(cam.view&&cam.view.enabled){cam.clearViewOffset()}
    let d=6;for(let it=0;it<4;it++){cam.position.set(ctr.x+Math.sin(a)*Math.cos(e)*d,ctr.y+Math.sin(e)*d,ctr.z+Math.cos(a)*Math.cos(e)*d);cam.lookAt(ctr);cam.updateMatrixWorld();
      let m=0;for(const c of corners){V.copy(c).applyMatrix4(root.matrixWorld).project(cam);m=Math.max(m,Math.abs(V.x),Math.abs(V.y)*ky)}d*=m/margin}
    camT.x=ctr.x;camT.y=ctr.y;camT.z=ctr.z;camT.d=d;camT.e=e;camT.a=a;camT.pb=pb;if(!camS.init){Object.assign(camS,camT);camS.init=true}}
  function placeCam(dt){const k=dt>0?1-Math.exp(-dt/140):1;let live=false;
    for(const n of['x','y','z','d','e','a','pb']){const df=camT[n]-camS[n];if(Math.abs(df)>1e-4){camS[n]+=df*k;live=true}else camS[n]=camT[n]}
    cam.position.set(camS.x+Math.sin(camS.a)*Math.cos(camS.e)*camS.d,camS.y+Math.sin(camS.e)*camS.d,camS.z+Math.cos(camS.a)*Math.cos(camS.e)*camS.d);cam.lookAt(camS.x,camS.y,camS.z);
    const w=canvas.clientWidth|0,h=canvas.clientHeight|0;if(camS.pb>.002&&w&&h)cam.setViewOffset(w,h,0,camS.pb*h/2,w,h);else if(cam.view&&cam.view.enabled)cam.clearViewOffset();return live}

  /* сюжет прокрутки */
  let prog=0;
  // доли прокрутки: сборка 0-.23, размер .23-.34, ткань .35-.46, короб .48-.55, бельё вверх .57-.63,
  // раскладка .61-.69, постель ложится .69-.79, кот .80-.93
  function storyState(p){const S=story;st.asm=cl(.2+p*4.05);
    const s=sm(cl((p-.231)/.102));st.len=mix(S.from/1000,C.length/1000,s);
    st.tapeA=p<.224?sm(cl((p-.19)/.034))*.06:p<.34?mix(.06,1,s):1-sm(cl((p-.381)/.034));
    const w=cl((p-.354)/.109);U.a.value.set(S.colorFrom);U.b.value.set(C.color);const x0=-B.L/2-.4,x1=B.L/2+.4;U.w.value=w<=0?-99:mix(x0,x1,sm(w));if(w>=1)U.w.value=99;
    st.wave=w>0&&w<1?Math.sin(Math.PI*w):0;
    st.rmv=sm(cl((p-.476)/.041));st.box=sm(cl((p-.49)/.054));
    st.rise=cl((p-.57)/.055);st.unf=sm(cl((p-.615)/.075));
    st.landB=cl((p-.69)/.055);st.landP=cl((p-.725)/.06);
    st.jump=cl((p-.80)/.05,0,1.3);st.curl=cl((p-.865)/.065);
    az=mix(.62,.4,sm(cl(p/.408)))-.1*st.unf;el=.42+.2*st.box+.04*st.unf}

  /* цикл: рисуем только когда видно и что-то меняется */
  let raf=0,dead=false,vis=true,dirty=true,last=0,ptw=null,waveT=null,asmT=null;
  const tick=t=>{raf=0;if(dead)return;const dt=last?Math.min(64,t-last):16;last=t;let more=false;
    if(story){if(ptw){const k=cl((t-ptw.t0)/ptw.ms);prog=mix(ptw.a,ptw.b,1-(1-k)**3);if(k>=1)ptw=null;else more=true}storyState(prog)}
    else{
      if(asmT){const k=cl((t-asmT)/1900);st.asm=k;if(k<1)more=true;else asmT=null}
      for(const n of['box','unf']){const T2=tw[n];if(T2){const k=cl((t-T2.t0)/T2.ms);st[n]=mix(T2.a,T2.b,sm(k));if(k>=1)delete tw[n];else more=true}}
      st.rmv=Math.max(st.box,st.unf);el=.42+.2*st.box+.04*st.unf;
      if(waveT){const k=cl((t-waveT.t0)/waveT.ms);U.w.value=mix(waveT.x0,waveT.x1,sm(k));if(k>=1){U.a.value.copy(U.b.value);U.w.value=-99;waveT=null}else more=true}}
    apply();framing();if(placeCam(dt))more=true;
    root.updateMatrixWorld(true);U.inv.value.copy(root.matrixWorld).invert();
    renderer.render(scene,cam);dirty=false;
    if(onFrame)onFrame(info());
    if(more)req();else last=0};
  const req=()=>{dirty=true;if(!raf&&!dead&&vis)raf=requestAnimationFrame(tick)};
  function prj(x,y,z){V.set(x,y,z).applyMatrix4(root.matrixWorld).project(cam);const w=canvas.clientWidth,h=canvas.clientHeight;return[(V.x+1)/2*w,(1-V.y)/2*h]}
  function info(){if(!B)return{};const mx=B.mid.position.x,zb=B.z0+(F+B.sd)/2;
    return{len:Math.round(st.len*1000),sleep:[1600,Math.round((st.len-B.wl-B.wr)*1000)],
      tape:[...prj(0,.02,B.D/2+.13),st.tapeA],box:[...prj(mx,.25,B.z0+F*.45),st.box*(1-st.unf)*(1-cl(st.rise*6))],bed:[...prj(mx,.48,zb),st.unf],
      front:prj(mx,.05,B.z0+F+B.sd+.02),cat:B.cat&&B.cat.g.visible?prj(B.cat.g.position.x,B.cat.g.position.y+.1,B.cat.g.position.z):null,wave:[...prj(cl(U.w.value,-B.L/2,B.L/2),.33,B.D/2+.03),st.wave||0],
      sofa:prj(mx,.95,0)}}

  /* вращение пальцем */
  if(drag){canvas.style.touchAction='pan-y';let p0=null;
    canvas.addEventListener('pointerdown',e=>{p0={x:e.clientX,y:e.clientY,a:azD,on:false,id:e.pointerId}});
    canvas.addEventListener('pointermove',e=>{if(!p0||e.pointerId!==p0.id)return;const dx=e.clientX-p0.x;
      if(!p0.on){if(Math.abs(dx)<6)return;if(Math.abs(e.clientY-p0.y)>Math.abs(dx)){p0=null;return}p0.on=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}}
      azD=cl(p0.a+dx*.008,-1.3,1.1);req()});
    const up=()=>{p0=null};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up)}

  function resize(){const w=canvas.clientWidth|0,h=canvas.clientHeight|0;if(!w||!h||dead)return;renderer.setSize(w,h,false);U.edge.value=canvas.width*splitRatio;cam.aspect=w/h;cam.updateProjectionMatrix();camS.init=false;req()}
  const lost=ev=>{ev.preventDefault();dead=true;cancelAnimationFrame(raf);onFail&&onFail(new Error('webglcontextlost'))};
  canvas.addEventListener('webglcontextlost',lost);
  const ro=new ResizeObserver(resize);ro.observe(canvas);
  const io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&dirty)req()},{rootMargin:'10% 0px'});io.observe(canvas);
  U.a.value.set(story?story.colorFrom:C.color);U.b.value.set(C.color);
  if(C.accent)M.acc.color.set(C.accent);
  build();resize();
  try{renderer.compile(scene,cam)}catch(e){}
  if(!story&&cfg0&&cfg0.assemble){st.asm=0;asmT=performance.now()+250}
  req();
  return{
    setProgress(p){p=cl(+p||0);if(!story)return;
      if(Math.abs(p-(ptw?ptw.b:prog))>.12)ptw={a:prog,b:p,t0:performance.now(),ms:650};else if(ptw)ptw.b=p;else prog=p;req()},
    set(cfg){const old={...C};Object.assign(C,cfg||{});
      const struct=['shape','length','depth','arm','pillows','pouf','side'].some(k=>C[k]!==old[k]);
      if(C.accent&&C.accent!==old.accent)M.acc.color.set(C.accent);
      if(struct){build();if(!story)st.len=C.length/1000}
      if(C.color!==old.color&&!story){const now=performance.now();if(waveT){U.a.value.copy(U.b.value)}
        U.b.value.set(C.color);const x0=-C.length/2000-.5,x1=C.length/2000+.5;waveT={t0:now,ms:950,x0,x1};U.w.value=x0}
      req()},
    seam(fraction,color,old='#b8ac9f'){
      splitRatio=fraction;U.edge.value=canvas.width*fraction;U.a.value.set(old);U.b.value.set(color);req()
    },
    pose(flat,opened){
      delete tw.box;delete tw.unf;st.unf=st.unfT=flat?1:0;st.box=st.boxT=opened?1:0;st.rmv=Math.max(st.unf,st.box);camS.init=false;req()
    },
    inspect(k){az=.46-.48*k;req()},
    assemble(){st.asm=0;asmT=performance.now();req()},
    unfold(on){st.unfT=on?1:0;tw.unf={a:st.unf,b:on?1:0,t0:performance.now(),ms:1100};if(!on&&!st.boxT)tw.box={a:st.box,b:0,t0:performance.now(),ms:900};req()},
    box(on){st.boxT=on?1:0;tw.box={a:st.box,b:on?1:0,t0:performance.now(),ms:900};if(on&&st.unfT){st.unfT=0;tw.unf={a:st.unf,b:0,t0:performance.now(),ms:900}}req()},
    jump(p){ptw=null;prog=cl(+p||0);if(story)storyState(prog);asmT=null;req()},
    info,resize,
    dispose(){dead=true;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();canvas.removeEventListener('webglcontextlost',lost);
      gc.forEach(g=>g.dispose());scene.traverse(o=>{if(o.material&&o.material!==M.blob)o.material.dispose()});Object.values(M).forEach(m=>m.dispose());
      [tFab,tBlob,tTape].forEach(t=>t.dispose());env.dispose();renderer.dispose()}
  }}
