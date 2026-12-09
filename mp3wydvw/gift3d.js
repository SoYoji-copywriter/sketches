/* gift3d: шкаф-подарок у бревенчатой стены. Свой модуль наброска «Тэтим Мебель», движки kitchen3d и three не трогает.
   mount(canvas,{pairs}) -> {set(p), tap(clientX,clientY), resize(), dispose()}
   p 0..1 идёт от прокрутки 1 в 1: лента падает, створки расходятся парами, внутри загорается свет, камера подходит ближе. */
import * as T from './three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>sm(cl((p-a)/(b-a)));

export function mount(canvas,opt={}){
  const pairs=opt.pairs||3,PW=1.0,W=pairs*PW,H=2.52,D=.58,PL=.08,HD=2.02,GAP=.004,Z0=.16,ZF=Z0+D;
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  R.setPixelRatio(Math.min(devicePixelRatio||1,opt.maxDpr||1.6));
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const S=new T.Scene();S.background=new T.Color('#2a1a10');
  const cam=new T.PerspectiveCamera(30,1,.1,60);
  let need=true,dead=false;const kick=()=>{need=true};

  /* ---- материалы ---- */
  const tl=new T.TextureLoader();
  const clones=[];const oak=tl.load('./oak.webp',()=>{clones.forEach(t=>t.needsUpdate=true);kick();req()});oak.wrapS=oak.wrapT=T.RepeatWrapping;oak.colorSpace=T.SRGBColorSpace;oak.anisotropy=4;
  const white=new T.MeshStandardMaterial({color:'#fbf8f1',roughness:.6});
  const inner=new T.MeshStandardMaterial({color:'#f6f2ea',roughness:.8});
  const black=new T.MeshStandardMaterial({color:'#1d1b1a',roughness:.4,metalness:.5});
  const chrome=new T.MeshStandardMaterial({color:'#c9c5bd',roughness:.25,metalness:.9});
  const satin=new T.MeshStandardMaterial({color:'#cf8f3c',roughness:.38,metalness:.12,emissive:'#3a2206',emissiveIntensity:.5});
  const G=new T.BoxGeometry(1,1,1);
  const box=(par,m,w,h,d,x,y,z,sh=true)=>{const o=new T.Mesh(G,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;par.add(o);return o};

  /* ---- сруб: стена из брёвен и дощатый пол ---- */
  const room=new T.Group();S.add(room);
  const LR=.125,LN=30,LG=new T.CylinderGeometry(LR,LR,22,20,1,true);LG.rotateZ(Math.PI/2);
  let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  for(let i=0;i<LN;i++){const t=oak.clone();clones.push(t);t.repeat.set(9,1.1);t.offset.set(rnd(),rnd());t.rotation=0;
    const m=new T.MeshStandardMaterial({map:t,color:new T.Color().setHSL(.085+rnd()*.012,.62,.5+rnd()*.07),roughness:.6});
    const o=new T.Mesh(LG,m);o.position.set(0,LR+i*LR*1.86,0);o.receiveShadow=true;o.castShadow=true;room.add(o)}
  box(room,new T.MeshStandardMaterial({color:'#2a160a',roughness:1}),22,8,.02,0,3.6,-.04,false);
  const ft=oak.clone();clones.push(ft);ft.repeat.set(7,5);ft.rotation=Math.PI/2;
  const floor=new T.Mesh(new T.PlaneGeometry(26,16),new T.MeshStandardMaterial({map:ft,color:'#c9a273',roughness:.55}));
  floor.rotation.x=-Math.PI/2;floor.position.set(0,0,7.6);floor.receiveShadow=true;room.add(floor);

  /* ---- шкаф ---- */
  const wd=new T.Group();wd.position.z=Z0;S.add(wd);
  const x0=-W/2;
  box(wd,white,.02,H,D,x0+.01,H/2,D/2);box(wd,white,.02,H,D,-x0-.01,H/2,D/2);
  box(wd,white,W,.02,D,0,H-.01,D/2);box(wd,white,W,PL,D-.03,0,PL/2,D/2-.015);
  box(wd,inner,W,H,.01,0,H/2,.005,false);
  box(wd,inner,W-.04,.02,D-.03,0,PL+HD+.01,D/2-.01);           /* полка под антресолью */
  box(wd,inner,W-.04,.02,D-.03,0,PL+.01,D/2-.01);
  for(let i=1;i<pairs;i++)box(wd,inner,.02,H-PL,D-.03,x0+i*PW,PL+(H-PL)/2,D/2-.015);
  /* антресоль: глухие верхние фасады */
  const TH=H-PL-HD-.03;
  for(let i=0;i<pairs*2;i++)box(wd,white,PW/2-GAP,TH,.018,x0+PW/4+i*PW/2,PL+HD+.025+TH/2,D+.009);

  /* наполнение по секциям */
  const cloth=['#efe9dd','#c9b18a','#9fc4b8','#6f5a48','#d9d8d3','#b98a55','#2f5a4b','#e8d2b0'];
  const cm=c=>new T.MeshStandardMaterial({color:c,roughness:.92});
  const leds=[],lamps=[];
  const ledM=()=>new T.MeshBasicMaterial({color:'#ffe6b8',transparent:true,opacity:0});
  for(let s=0;s<pairs;s++){const cx=x0+s*PW+PW/2,iw=PW-.04,kind=s%3;
    const lm=ledM();leds.push(lm);
    box(wd,lm,.008,HD-.06,.008,cx-iw/2+.012,PL+HD/2,D-.07,false);box(wd,lm,.008,HD-.06,.008,cx+iw/2-.012,PL+HD/2,D-.07,false);
    const pl=new T.PointLight('#ffd9a0',0,3.4,1.6);pl.position.set(cx,1.45,D-.12);wd.add(pl);lamps.push(pl);
    if(kind===0||kind===2){const ry=kind===0?1.78:1.92;
      box(wd,inner,iw,.02,D-.05,cx,ry+.09,D/2-.02);
      const rod=new T.Mesh(new T.CylinderGeometry(.011,.011,iw,10),chrome);rod.rotation.z=Math.PI/2;rod.position.set(cx,ry,D/2);wd.add(rod);
      const n=kind===0?7:5,span=iw-.2;
      for(let k=0;k<n;k++){const len=kind===0?(.74+rnd()*.3):(.58+rnd()*.16),gx=cx-span/2+span*(k+.5)/n+(rnd()-.5)*.02;
        const g=box(wd,cm(cloth[(k*3+s*2)%cloth.length]),.05+rnd()*.02,len,.4,gx,ry-.05-len/2,D/2);g.rotation.y=(rnd()-.5)*.22;
        box(wd,chrome,.006,.05,.006,gx,ry-.025,D/2,false)}
      if(kind===0){box(wd,inner,iw,.02,D-.05,cx,.52,D/2-.02);
        for(let k=0;k<2;k++)box(wd,cm(k?'#d8b682':'#c9a26b'),.3,.2,.34,cx-.2+k*.4,PL+.02+.1,D/2-.02)}
      else{for(let k=0;k<3;k++){const y=PL+.03+.12+k*.25;box(wd,white,iw-.02,.235,.018,cx,y,D-.06);box(wd,black,.22,.008,.014,cx,y+.07,D-.045,false)}
        box(wd,inner,iw,.02,D-.05,cx,PL+.03+.76,D/2-.02)}
    }else{const ys=[.5,.9,1.3,1.7];
      ys.forEach((y,j)=>{box(wd,inner,iw,.02,D-.05,cx,y,D/2-.02);
        const st=j===3?1:2;for(let q=0;q<st;q++){const n=2+((j+q)%3),bx=cx-.2+q*.42+(j===3?.2:0);
          for(let k=0;k<n;k++)box(wd,cm(cloth[(j*2+q*3+k)%cloth.length]),.3,.038,.34,bx+(rnd()-.5)*.012,y+.03+k*.04,D/2-.03)}});
      box(wd,cm('#d8b682'),.34,.2,.36,cx-.18,PL+.02+.1,D/2-.02);box(wd,cm('#efe9dd'),.3,.16,.34,cx+.22,PL+.02+.08,D/2-.02)}
  }

  /* створки: пары, петли на внешних краях пары */
  const doors=[],hit=[];
  for(let s=0;s<pairs;s++){for(const side of[-1,1]){
    const piv=new T.Group();piv.position.set(x0+s*PW+(side<0?.012:PW-.012),PL+.02+HD/2,D+.001);wd.add(piv);
    const dw=PW/2-.012-GAP/2;
    const d=box(piv,white,dw,HD-.006,.018,-side*dw/2,0,.009);d.userData.pair=s;hit.push(d);
    box(piv,black,.012,1.02,.022,-side*(dw-.03),-.05,.03,false).userData.pair=s;
    doors.push({piv,side,s})}}
  /* свет из щели, пока створки закрыты */
  const seamM=new T.MeshBasicMaterial({color:'#ffdca6',transparent:true,opacity:0});
  for(let s=0;s<pairs;s++)box(wd,seamM,.007,HD-.02,.002,x0+s*PW+PW/2,PL+.02+HD/2,D+.0195,false);

  /* лента с бантом */
  const rib=new T.Group();wd.add(rib);
  const hb=new T.Group();hb.position.set(W/2+.03,1.32,D+.034);rib.add(hb);box(hb,satin,W+.06,.085,.006,-(W+.06)/2,0,0,false);
  const vx=pairs%2?PW/4:0;
  const vb=new T.Group();vb.position.set(vx,0,D+.036);rib.add(vb);box(vb,satin,.085,H+.01,.006,0,(H+.01)/2,0,false);
  const bow=new T.Group();bow.position.set(vx,1.32,D+.06);rib.add(bow);
  for(const k of[-1,1]){const t=new T.Mesh(new T.TorusGeometry(.105,.034,10,28),satin);t.scale.set(1.25,.72,.5);t.position.set(k*.125,.02,0);t.rotation.z=k*.35;t.castShadow=true;bow.add(t);
    const tail=box(bow,satin,.075,.34,.008,k*.09,-.2,-.005);tail.rotation.z=k*.34}
  box(bow,satin,.075,.075,.05,0,0,.01);

  /* свет: вечер в доме */
  const hemi=new T.HemisphereLight('#aab4cf','#5b3d22',.5);S.add(hemi);
  const sun=new T.DirectionalLight('#ffd7a3',.9);sun.position.set(-3.2,4.6,6.5);sun.target.position.set(0,1.1,0);S.add(sun,sun.target);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-4.5;sc.right=4.5;sc.top=4;sc.bottom=-2;sc.near=1;sc.far=18;sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;sun.shadow.radius=5;
  /* пятно тёплого света на полу перед открытым шкафом */
  const pc=document.createElement('canvas');pc.width=pc.height=128;const pg=pc.getContext('2d'),gr=pg.createRadialGradient(64,0,4,64,0,124);
  gr.addColorStop(0,'rgba(255,220,160,1)');gr.addColorStop(.55,'rgba(255,205,140,.35)');gr.addColorStop(1,'rgba(255,200,130,0)');pg.fillStyle=gr;pg.fillRect(0,0,128,128);
  const pool=new T.Mesh(new T.PlaneGeometry(W+2.2,2.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(pc),transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));
  pool.rotation.x=-Math.PI/2;pool.position.set(0,.004,ZF+1.3);S.add(pool);

  /* ---- состояние ---- */
  let P=0;const cur=new Array(pairs).fill(0),man=new Array(pairs).fill(null);let manP=0;
  const order=[...Array(pairs).keys()].sort((a,b)=>Math.abs(a-(pairs-1)/2)-Math.abs(b-(pairs-1)/2));
  const scrollOpen=s=>{const i=order.indexOf(s),a=.2+i*.09;return seg(P,a,a+.26)};
  let asp=1,port=false;
  function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);asp=w/h;port=asp<.9;cam.aspect=asp;
    /* на ПК сцена сдвинута вправо, слева текст; на телефоне шкаф ниже, сверху заголовок */
    if(port)cam.setViewOffset(w,h,0,-h*.035,w,h);else cam.setViewOffset(w,h,-w*(asp>1.5?.13:.06),-h*.03,w,h);
    cam.updateProjectionMatrix();kick()}
  function frame(){
    const tanV=Math.tan(15*Math.PI/180);
    const fitH=(H/2+(port?.9:.42))/tanV,fitW=(W/2+(port?.2:.5))/(tanV*asp),d0=Math.max(fitH,fitW);
    const a=seg(P,0,.62),b=seg(P,.62,.95);
    const yaw=mix(port?.2:.34,.05,a)+b*-.02,dist=mix(d0*1.06,d0*.94,a)*mix(1,port?.92:.9,b),hy=mix(1.62,1.38,a);
    const ty=mix(H/2+.02,port?1.3:1.24,b),tx=0;
    cam.position.set(tx+Math.sin(yaw)*dist,hy,ZF-.3+Math.cos(yaw)*dist);cam.lookAt(tx,ty,ZF-.3);
    /* лента */
    const k=seg(P,.04,.2);hb.scale.x=Math.max(.0001,1-k);vb.scale.y=Math.max(.0001,1-seg(P,.07,.22));
    bow.position.y=1.32-k*k*1.9;bow.rotation.z=k*1.5;bow.position.z=D+.06+k*.5;rib.visible=P<.225&&!cur.some(o=>o>.02);bow.visible=k<.98;
    /* створки и свет */
    let av=0;
    for(const d of doors){const o=cur[d.s];d.piv.rotation.y=(d.side<0?-1:1)*o*1.78}
    for(let s=0;s<pairs;s++){const o=cur[s];av+=o/pairs;const li=sm(cl(o/.55));leds[s].opacity=li;lamps[s].intensity=li*2.6}
    const anyClosed=cur.some(o=>o<.02);
    seamM.opacity=Math.max(seg(P,.1,.2),P>.2?1:0)*(anyClosed?1:.0)*.95;
    pool.material.opacity=av*.5;
    hemi.intensity=mix(.62,.78,av);sun.intensity=mix(1.25,1.45,av);
    S.background.set('#2a1a10');
  }
  let raf=0;
  function loop(){raf=0;if(dead)return;let moving=false;
    for(let s=0;s<pairs;s++){const tg=man[s]==null?scrollOpen(s):man[s];
      if(man[s]==null)cur[s]=tg;else{const dlt=tg-cur[s];if(Math.abs(dlt)>.002){cur[s]+=dlt*.11;moving=true}else cur[s]=tg}}
    if(need||moving){need=false;frame();R.render(S,cam)}
    if(moving)raf=requestAnimationFrame(loop)}
  const req=()=>{if(!raf&&!dead)raf=requestAnimationFrame(loop)};
  const ray=new T.Raycaster(),v2=new T.Vector2();
  resize();frame();R.render(S,cam);
  return{
    set(p){p=cl(p);if(Math.abs(p-manP)>.05&&man.some(m=>m!=null)){for(let s=0;s<pairs;s++){if(man[s]!=null){/* прокрутка снова ведёт створки */man[s]=null}}}
      P=p;need=true;req()},
    tap(x,y){const r=canvas.getBoundingClientRect();v2.set((x-r.left)/r.width*2-1,-((y-r.top)/r.height)*2+1);ray.setFromCamera(v2,cam);
      const h=ray.intersectObjects(hit,false)[0];if(!h)return false;const s=h.object.userData.pair;man[s]=cur[s]>.5?0:1;manP=P;need=true;req();return true},
    kick(){need=true;req()},resize(){resize();req()},
    dispose(){dead=true;cancelAnimationFrame(raf);S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){const m=o.material;if(m.map)m.map.dispose();m.dispose()}});R.dispose()}
  };
}
