/* Туймаада: стол-река в 3D. Слэб, смола, чёрный металл. Кадр считается от прокрутки (set(p)), рендер только по вызову. */
import * as T from './three.module.min.js?v=3';

const L=2.4,W=.98,TH=.056,H=.75;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ss=(a,b,v)=>{const t=cl((v-a)/(b-a));return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
/* русло: середина и полуширина по длине стола */
const cz=x=>.085*Math.sin(x*2.1+.6)+.04*Math.sin(x*5.3+1.2);
const hw=x=>.115+.05*Math.sin(x*3.4+2)+.022*Math.sin(x*8.1+.4);
const wig=(x,f)=>.010*Math.sin(x*23+f)+.006*Math.sin(x*41+f*2.3)+.004*Math.sin(x*77+f);
const bankA=x=>cz(x)-hw(x)+wig(x,1.1);   /* берег со стороны -z */
const bankB=x=>cz(x)+hw(x)+wig(x,4.2);   /* берег со стороны +z */

function slabGeo(side){
  const s=new T.Shape(),N=150,r=.07,x0=-L/2,x1=L/2,ze=side*W/2;
  /* внешний край со скруглёнными углами, внутренний край живой */
  const bank=side<0?bankA:bankB;
  s.moveTo(x0,bank(x0));
  for(let i=1;i<=N;i++){const x=x0+(x1-x0)*i/N;s.lineTo(x,bank(x))}
  s.lineTo(x1,ze-side*r);s.quadraticCurveTo(x1,ze,x1-r,ze);
  s.lineTo(x0+r,ze);s.quadraticCurveTo(x0,ze,x0,ze-side*r);
  s.closePath();
  const g=new T.ExtrudeGeometry(s,{depth:TH-.012,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:3,curveSegments:8});
  g.rotateX(Math.PI/2);g.translate(0,-.006,0);
  /* uv по столешнице: одна доска на обе половины */
  const p=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+L/2)/L,(p.getZ(i)+W/2)/W*.92+.04+(p.getY(i))*1.5);
  return g;
}
function resinGeo(){
  const N=160,M=8,pos=[],col=[],nor=[],idx=[];
  const navy=new T.Color('#041a36'),blue=new T.Color('#084a8c'),teal=new T.Color('#12c4b8'),c=new T.Color();
  const add=(y,ny)=>{const base=pos.length/3;
    for(let i=0;i<=N;i++){const x=-L/2+.004+(L-.008)*i/N,a=bankA(x)-.012,b=bankB(x)+.012;
      for(let j=0;j<=M;j++){const t=j/M,s=Math.abs(2*t-1);pos.push(x,y,mix(a,b,t));nor.push(0,ny,0);
        c.copy(navy).lerp(blue,ss(.25,.72,s)).lerp(teal,ss(.7,.93,s));col.push(c.r,c.g,c.b)}}
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=base+i*(M+1)+j,b=a+1,d=a+M+1,e=d+1;
      if(ny>0)idx.push(a,b,d,b,e,d);else idx.push(a,d,b,b,d,e)}};
  add(-.0012,1);add(-TH+.002,-1);
  /* торцы */
  for(const [i,nx] of [[0,-1],[N,1]]){const base=pos.length/3;const x=-L/2+.004+(L-.008)*i/N,a=bankA(x)-.012,b=bankB(x)+.012;
    for(let j=0;j<=M;j++){const t=j/M,s=Math.abs(2*t-1);c.copy(navy).lerp(blue,ss(.25,.72,s)).lerp(teal,ss(.7,.93,s));
      for(const y of [-.0012,-TH+.002]){pos.push(x,y,mix(a,b,t));nor.push(nx,0,0);col.push(c.r,c.g,c.b)}}
    for(let j=0;j<M;j++){const a2=base+j*2,b2=a2+1,d2=a2+2,e2=a2+3;if(nx>0)idx.push(a2,d2,b2,b2,d2,e2);else idx.push(a2,b2,d2,b2,e2,d2)}}
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g;
}
function envTex(r){
  /* своя студия: светлые стены и три мягких окна, от них блики на лаке и смоле */
  const sc=new T.Scene();
  const room=new T.Mesh(new T.BoxGeometry(12,7,12),new T.MeshBasicMaterial({color:new T.Color(.2,.21,.22),side:T.BackSide}));room.position.y=2.6;sc.add(room);
  const floor=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshBasicMaterial({color:new T.Color(.16,.15,.14)}));floor.rotation.x=-Math.PI/2;floor.position.y=-.85;sc.add(floor);
  const pan=(w,h,x,y,z,ry,rx,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k*.97),side:T.DoubleSide}));m.position.set(x,y,z);m.rotation.set(rx,ry,0);sc.add(m)};
  pan(5.5,1.6,0,5.9,-1.2,0,Math.PI/2,9);      /* верхний софтбокс */
  pan(1.5,3.2,-5.9,2.6,-1.5,Math.PI/2,0,1.6);   /* окно слева */
  pan(1.5,3.2,-5.9,2.6,1.2,Math.PI/2,0,1.6);
  pan(2.6,2.6,5.9,2.8,2.4,-Math.PI/2,0,1.6);  /* окно справа, слабее */
  pan(3.5,1.2,1.5,4.6,5.9,Math.PI,0,1.4);
  const pm=new T.PMREMGenerator(r);const t=pm.fromScene(sc,.035).texture;pm.dispose();
  sc.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});return t;
}
function blobTex(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
  const g=x.createRadialGradient(128,128,8,128,128,128);g.addColorStop(0,'rgba(20,26,30,.62)');g.addColorStop(.45,'rgba(20,26,30,.3)');g.addColorStop(1,'rgba(20,26,30,0)');
  x.fillStyle=g;x.fillRect(0,0,256,256);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}

/* опорные позы: p, азимут и наклон камеры (град), дистанция, цель (x,y,z); L для экрана шире, P для телефона */
const KEYS_L=[
 [0,   34,63,5.1, 0,.78,0],
 [.11, 34,63,5.1, 0,.78,0],
 [.27,  8,24,4.6, 0,.74,-.42],
 [.36, 40,40,3.6,-.55,.74,0],
 [.58,118,52,3.3, .45,.74,0],
 [.70, 62,80,5.1, 0,.42,0],
 [.84, 40,76,5.2, 0,.42,0],
 [1,  -28,64,5.6, 0,.48,0]];
const KEYS_P=[
 [0,   72,54,7.5, 0,.34,0],
 [.11, 72,54,7.5, 0,.34,0],
 [.27, 88,20,6.6, .5,.74,0],
 [.36, 86,44,4.6,-.15,.5,0],
 [.58, 92,54,4.2, .7,.45,0],
 [.70, 70,80,7.2, 0,.05,0],
 [.84, 60,76,7.2, 0,.05,0],
 [1,  106,58,6.8, 0,.1,0]];

export function mount(canvas,opt={}){
  let r;try{r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
  if(!r.getContext())return null;
  r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NeutralToneMapping||T.ACESFilmicToneMapping;r.toneMappingExposure=1.0;r.setClearColor(0,0);
  const scene=new T.Scene();scene.environment=envTex(r);
  const cam=new T.PerspectiveCamera(26,1,.1,60);
  const sun=new T.DirectionalLight(0xfff1dc,2.1);sun.position.set(-3,5,2.5);scene.add(sun);
  scene.add(new T.HemisphereLight(0xffffff,0xc9c2b6,1.15));

  const tex=new T.TextureLoader().load(opt.wood||'img/slab.webp?v=4',()=>{api.ready=true;draw()});
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());
  const wood=new T.MeshPhysicalMaterial({map:tex,roughness:.45,clearcoat:.5,clearcoatRoughness:.1,envMapIntensity:.7});
  const bark=new T.MeshStandardMaterial({color:0x5a3113,roughness:.7,envMapIntensity:.6});
  const top=new T.Group();scene.add(top);
  const halves=[-1,1].map(s=>{const m=new T.Mesh(slabGeo(s),[wood,bark]);top.add(m);return m});
  const uni={uPour:{value:9}};
  const resinM=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.12,clearcoat:.5,clearcoatRoughness:.05,envMapIntensity:.5,specularIntensity:.6,side:T.DoubleSide});
  resinM.onBeforeCompile=s=>{s.uniforms.uPour=uni.uPour;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;uniform float uPour;')
      .replace('#include <color_fragment>','#include <color_fragment>\nfloat fr=vP.x+.03*sin(vP.z*31.)+.014*sin(vP.z*83.+1.);if(fr>uPour)discard;float mn=smoothstep(.09,0.,uPour-fr);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.93,.9),mn*.75);')};
  const resin=new T.Mesh(resinGeo(),resinM);top.add(resin);

  /* основание: две рамы из чёрной полосы и царга */
  const metal=new T.MeshStandardMaterial({color:0x16171a,roughness:.5,metalness:.55,envMapIntensity:.9});
  const frame=new T.Group();scene.add(frame);
  const hl=H-TH,b=.05,fz=.72;
  const box=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),metal);m.position.set(x,y,z);frame.add(m)};
  for(const x of [-.82,.82]){box(b*1.6,b*.5,fz,x,hl-b*.25,0);box(b*1.6,b*.5,fz,x,b*.25,0);box(b*1.6,hl,b*.5,x,hl/2,-fz/2+b*.25);box(b*1.6,hl,b*.5,x,hl/2,fz/2-b*.25)}
  box(1.64,b*.5,b*1.2,0,hl-b*.75,0);

  /* тень на полу и круги от касания */
  const blob=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false}));
  blob.rotation.x=-Math.PI/2;blob.position.y=.002;scene.add(blob);
  const rings=[0,1,2].map(()=>{const m=new T.Mesh(new T.RingGeometry(.985,1,96),new T.MeshBasicMaterial({color:0x0b6f6b,transparent:true,depthWrite:false,side:T.DoubleSide}));
    m.rotation.x=-Math.PI/2;m.position.y=.003;scene.add(m);return m});

  let p=0,w=0,h=0,port=false,tx=0,ty=0;
  const v=new T.Vector3();
  function pose(keys,q){let i=0;while(i<keys.length-2&&q>keys[i+1][0])i++;const a=keys[i],c=keys[i+1],t=ss(a[0],c[0],q);return a.map((x,k)=>mix(x,c[k],t))}
  function draw(){
    if(!w)return;
    const k=pose(port?KEYS_P:KEYS_L,p);
    const hv=1-ss(.02,.1,p);const az=(k[1]+tx*5*hv)*Math.PI/180,pol=(k[2]+ty*2.5*hv)*Math.PI/180;
    /* на очень широких экранах стол чуть ближе, на узких дальше */
    const asp=w/h,fit=port?cl(.62/asp,.9,1.5):cl(1.75/asp,.82,1.25);
    const d=k[3]*fit;
    cam.position.set(k[4]+d*Math.sin(pol)*Math.sin(az),k[5]+d*Math.cos(pol),k[6]+d*Math.sin(pol)*Math.cos(az));
    cam.lookAt(v.set(k[4],k[5],k[6]));
    /* смола: уходит .09 до .2, идёт .36 до .6 */
    const drain=ss(.09,.2,p),pour=cl((p-.36)/(.6-.36));
    uni.uPour.value=p<.3?mix(L/2+.2,-L/2-.15,drain):mix(-L/2-.15,L/2+.2,pour);
    /* металл: уезжает вбок .1 до .22, возвращается .66 до .78 */
    const out=p<.5?ss(.1,.22,p):1-ss(.66,.78,p);
    frame.position.x=out*out*5.2*(p<.5?1:-1);frame.visible=out<.995;
    /* столешница приподнята, опускается на раму .79 до .86 */
    const up=p<.5?ss(.1,.24,p):1-ss(.79,.86,p);
    top.position.y=H+up*.2;
    const split=ss(.14,.27,p)*(1-ss(.3,.36,p))*.05;
    halves[0].position.z=-split;halves[1].position.z=split;
    blob.scale.set(L*1.55,W*2.2,1);blob.material.opacity=mix(.95,.5,up);
    /* круги: от касания до конца */
    const tq=cl((p-.86)/.12);
    rings.forEach((m,i)=>{const q=cl(tq*1.25-i*.14);m.visible=q>0&&q<1;m.scale.set((.9+q*.95)*L*.62,(.9+q*.95)*W*.9,1);m.material.opacity=(1-q)*.5*ss(0,.12,q)});
    r.render(scene,cam);
  }
  const api={ready:false,
    set(q){q=cl(q);if(Math.abs(q-p)<1e-5)return;p=q;draw()},
    resize(){const cw=canvas.clientWidth,ch=canvas.clientHeight;if(!cw||!ch)return;if(cw===w&&ch===h)return;w=cw;h=ch;port=w/h<.8;
      r.setPixelRatio(Math.min(devicePixelRatio||1,port?2:1.75));r.setSize(w,h,false);cam.aspect=w/h;cam.fov=port?30:26;cam.updateProjectionMatrix();draw()},
    tilt(x,y){tx=x;ty=y;if(p<.1)draw()},
    draw};
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();opt.onLost&&opt.onLost()});
  api.resize();return api;
}
