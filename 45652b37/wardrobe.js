import * as T from './three.module.min.js'
const PI=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=(n,a,b)=>{let u=cl((n-a)/(b-a));return u*u*(3-2*u)}
export function studio(canvas,notify){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const S=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.025,42)
 const sun=new T.DirectionalLight('#fff0d6',1.72),sky=new T.HemisphereLight('#e6f0ff','#af9687',1.68)
 sun.position.set(-3,4,4);S.add(sun,sky)
 const loader=new T.TextureLoader()
 // Rift-cut walnut with open grain, small pores and low contrast colour variation.
 const oak=paint(768,768,(c,w,h)=>{
  let seed=217;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  let img=c.createImageData(w,h),px=img.data
  let row=Array.from({length:900},()=>rnd()*18)
  for(let y=0,d=0;y<h;y++)for(let x=0;x<w;x++){
   const k=x+32+Math.sin(y*.007+x*.008)*5+Math.cos(y*.004-x*.009)*4+Math.sin(.02*y+.03*x)*.45
   const l=211+Math.cos(k*.057)*4+Math.sin(k*.013)*7+Math.sin(k*.156)*3+Math.sin(k*.48)*3+row[Math.floor(k)]+(rnd()-.5)*8
   px[d++]=l;px[d++]=l-4;px[d++]=l-9;px[d++]=255
  }
  c.putImageData(img,0,0)
 })
 oak.colorSpace=T.SRGBColorSpace;oak.anisotropy=4
 const fabric=(color,roughness=.9)=>new T.MeshStandardMaterial({color,roughness})
 const brass=new T.MeshStandardMaterial({color:'#e4b780',metalness:.34,roughness:.27})
 const bronze=fabric('#765035',.47),black=fabric('#241911'),edge=fabric('#c2946c')
 const timber=(h)=>new T.MeshStandardMaterial({map:oak,color:h,roughness:.75})
 const inside=timber('#a16c46'),front=timber('#bb865a'),board=timber('#68412c')
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),cylinder=new T.CylinderGeometry(1,1,1,32)
 const group=(par,x=0,y=0,z=0)=>{const a=new T.Group();a.position.set(x,y,z);par.add(a);return a}
 function obj(par,g,m,x,y,z,w=1,h=1,d=1){
  const a=new T.Mesh(g,m);par.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a
 }
 const box=(p,m,w,h,d,x,y,z)=>obj(p,cube,m,x,y,z,w,h,d)
 const disc=(p,m,r,h,x,y,z)=>obj(p,cylinder,m,x,y,z,r,h,r)
 function paint(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
 }
 const soft=paint(256,256,(c,w,h)=>{
  const g=c.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#1c0b04ff');g.addColorStop(.55,'#1c0b0485');g.addColorStop(1,'#1c0b0400')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const fade=(map,opacity=1)=>new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false})
 const shadow=fade(soft,.83),weak=fade(soft,.43)
 const shade=(par,w,d,x,y,z,m=shadow)=>{const a=obj(par,plane,m,x,y+.001,z,w,d);a.rotation.x=-PI/2;return a}
 const grain=paint(512,512,(c,w,h)=>{
  c.fillStyle='#dedbd4';c.fillRect(0,0,w,h)
  let s=1421;const rng=()=>{s=s*16807%2147483647;return s/2147483647}
  for(let n=0;n<34000;n++){
   c.fillStyle=n%2?'#ffffff26':'#4c35222b';c.fillRect(rng()*w,rng()*h,1,1+rng()*6)
  }
  for(let i=0;i<512;i+=2){c.fillStyle='#3419000b';c.fillRect(0,i,w,1)}
 })
 const weave=h=>new T.MeshStandardMaterial({map:grain,color:h})
 const shellMaterials=['#dfc3a2','#99613e','#59534c'].map(h=>new T.MeshStandardMaterial({map:grain,color:h,transparent:true}))
 const glow=paint(128,128,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#ffb960cb');g.addColorStop(.2,'#ffad4b52');g.addColorStop(1,'#ff9b4500')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const pool=fade(glow,.76),strip=new T.MeshBasicMaterial({color:'#ffe5a0'})
 const lining=paint(256,256,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,w,0)
  ;['#160803bf','#1e070433','#1e070410','#1e070433','#160803bf'].forEach((a,i)=>g.addColorStop([0,.12,.49,.88,1][i],a))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#160600cf');g.addColorStop(.27,'#16060022');g.addColorStop(.86,'#16060000');g.addColorStop(1,'#160600af')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const ao=fade(lining)
 const cache=new Map()
 function geo(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
 function pill(w,h,d,r){
  return geo([w,h,d,r].join(),()=>{
   const g=new T.BoxGeometry(w,h,d,8,7,8),p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const v=new T.Vector3().fromBufferAttribute(p,i),limit=new T.Vector3(w/2-r,h/2-r,d/2-r)
    const b=v.clone().clamp(limit.clone().negate(),limit)
    v.sub(b).normalize().multiplyScalar(r).add(b);p.setXYZ(i,v.x,v.y,v.z)
   }
   g.computeVertexNormals();return g
  })
 }
 function pipe(par,points,m,r=.006){
  const key=JSON.stringify(points)+r
  return obj(par,geo(key,()=>new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),26,r,7,false)),m,0,0,0)
 }
 // Cloth lofts with folds, shoulder seams and separate sleeves.
 function loft(type){
  return geo(type,()=>{
   const sleeve=type==='sleeve',shoe=type==='shoe',n=32,h=22,verts=[],uv=[],faces=[]
   for(let j=0;j<=h;j++)for(let k=0;k<=n;k++){
    const t=j/h,th=2*PI*k/n,cs=Math.cos(th),sn=Math.sin(th)
    if(shoe){
     const taper=.76+.24*Math.sin(t*PI),top=.059+.082*(1-ease(t,.27,.68))
     verts.push(.085*taper*cs,.02+top*(1+sn)/2+.012*t*t,(t-.5)*.3)
    }else{
     const fold=.004*Math.sin(6*th+4*t)+.002*Math.cos(11*th-3*t)
     const vx=sleeve?.029-.012*t:.033+.006*t,vz=sleeve?.074-.016*t:.192+.017*t
     const f=sleeve?.84+.16*ease(t,0,.1):.34+.66*ease(t,0,.16)
     const y=-t*(sleeve?.67:.91)+t*t*(.011*Math.sin(th*3)+.008*sn)
     verts.push((vx+fold)*cs*f+.014*Math.sin(6*t),y,(vz+fold)*sn*f)
    }
    uv.push(k/n,t)
    if(k<n&&j<h){let a=j*(n+1)+k,b=a+n+1;faces.push(a,a+1,b,b,a+1,b+1)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
   return g
  })
 }
 const cloth=['#fcf1d8','#d2baa0','#ebe3d6','#bb9670','#696657','#4e403a','#99775f','#fff7e5'].map(weave)
 cloth.forEach(m=>{m.side=T.DoubleSide})
 const ivory=fabric('#f3e7d2'),leather=fabric('#6b3924',.55),suede=fabric('#bd8861')
 const lamp=new T.PointLight('#ffcf89',1.35,2.4,1.4);lamp.position.set(0,2.15,.42);S.add(lamp)
 function hanging(par,w){
  const pole=disc(par,brass,.014,w,0,2.065,-.313);pole.rotation.z=PI/2
  const n=Math.min(12,Math.max(1,Math.floor((w-.03)/.119)))
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*Math.min(.141,(w-.1)/n),p=group(par,x,2.065,-.313)
   p.rotation.y=.20+.096*Math.cos(3*i)
   pipe(p,[[0,-.071,0],[0,-.035,.004],[0,.002,.023],[0,.019,0],[0,.007,-.021],[0,-.009,-.018]],brass,.0025)
   pipe(p,[[0,-.169,-.213],[0,-.098,-.095],[0,-.072,0],[0,-.098,.095],[0,-.169,.213]],front,.011)
   const m=cloth[[0,2,1,7,3,6,4,5][i%8]],h=[.91,.85,.86,.92,1.05,1.12,1.15,1.06][i%8]
   obj(p,loft('shirt'),m,0,-.085,0,1,h,1)
   const a=obj(p,loft('sleeve'),m,-.019,-.183,.166,1,h,1)
   a.rotation.z=-.018
   const cuff=group(p,-.029,-.183-.638*h,.189);cuff.visible=i%3!==1
   obj(cuff,pill(.052,.073,.106,.017),m,0,0,0)
   disc(cuff,bronze,.005,.006,0,0,.053).rotation.x=PI/2
   a.rotation.x=-.028+.045*Math.sin(i)
   const b=obj(p,loft('sleeve'),m,-.01,-.19,-.165,1,h,1);b.rotation.x=-.04
   obj(p,pill(.056,.05,.148,.019),m,0,-.095,.003).rotation.z=.15
  }
 }
 const label=paint(256,70,(g,w,h)=>{g.fillStyle='#e3cda9';g.fillRect(0,0,w,h);g.fillStyle='#412d23';g.font='600 25px Georgia';g.textAlign='center';g.fillText('Ш А Н Д О Р',128,44)})
 const badge=new T.MeshBasicMaterial({map:label})
 function carton(par,x,y,w,m){
  const g=group(par,x,y,-.294)
  shade(g,w*1.42,.58,0,0,0)
  obj(g,pill(w,.206,.41,.012),m,0,.103,0)
  box(g,bronze,w+.002,.005,.414,0,.182,0)
  obj(g,pill(w+.008,.035,.42,.005),m,0,.202,0)
  box(g,bronze,.127,.044,.009,0,.095,.206);obj(g,plane,badge,0,.095,.211,.116,.032)
 }
 function stack(par,x,y,count,idx,scale){
  const p=group(par,x,y,-.263);p.scale.x=scale
  for(let i=0;i<count;i++){
   const o=group(p,.009*Math.sin(i*9),i*.065,0);o.rotation.y=.04*Math.cos(i)
   shade(o,.48,.54,0,0,0,weak)
   obj(o,pill(.341,.065,.37,.03),cloth[(i+idx)%8],0,.0325,0)
   obj(o,pill(.312,.032,.016,.006),cloth[(i+idx)%8],0,.032,.18)
  }
 }
 function boots(par,x,y,t){
  for(const s of [-1,1]){
   const g=group(par,x+s*.09,y,-.24);g.rotation.y=.16*s+.07;shade(g,.21,.45,0,0,0)
   obj(g,pill(.154,.035,.308,.017),t?ivory:black,0,.0175,0)
   obj(g,loft('shoe'),cloth[t?0:5],0,0,0)
   obj(g,pill(.123,.08,.085,.025),cloth[t?0:5],0,.068,.11)
   obj(g,pill(.129,.133,.036,.015),cloth[t?0:5],0,.078,-.134)
   for(let i=0;i<4;i++)box(g,t?cloth[1]:bronze,.093,.009,.01,0,.1+i*.008,.06-i*.016)
  }
 }
 function purse(b,a,y){
  const q=group(b,0,y,-.273),scale=Math.min(1,a*2.1);q.scale.setScalar(scale)
  q.rotation.y=-.23
  shade(q,.62,.37,0,0,0)
  obj(q,pill(.4,.226,.155,.026),leather,0,.113,0)
  obj(q,pill(.37,.118,.016,.008),suede,0,.168,.08)
  for(const z of [-.045,.055])pipe(q,[[-.106,.215,z],[-.086,.303,z],[0,.338,z],[.086,.303,z],[.106,.215,z]],leather,.012)
  for(const x of [-.105,.105])box(q,brass,.036,.023,.022,x,.22,.059)
  box(q,brass,.067,.027,.014,0,.11,.092)
  box(q,bronze,.031,.011,.014,0,.11,.1)
 }
 const dial=paint(256,256,(c,w,h)=>{
  c.fillStyle='#17322f';c.fillRect(0,0,w,h);c.translate(128,128)
  c.fillStyle='#e9cd8b'
  for(let i=0;i<60;i++){c.fillRect(-2,-113,i%5?2:5,i%5?5:18);c.rotate(PI/30)}
  c.font='13px Georgia';c.textAlign='center';c.fillText('SHANDOR',0,-44)
  c.rotate(1.05);c.fillRect(-3,-90,6,105);c.rotate(-2);c.fillRect(-4,-67,8,82)
 })
 const face=new T.MeshBasicMaterial({map:dial})
 const dark=fabric('#493024')
 function valet(g,w){
  const p=group(g,0,0,0);p.scale.x=Math.min(1,w/.67)
  const base=.042
  box(p,dark,w/p.scale.x-.055,.014,.438,0,base,-.267)
  for(const x of [-.125,.12])box(p,front,.011,.083,.43,x,.08,-.27)
  const watch=group(p,-.005,.051,-.25);watch.rotation.y=-.12
  obj(watch,pill(.046,.009,.269,.004),leather,0,.004,0)
  for(let i=0;i<5;i++)disc(watch,black,.003,.001,0,.009,.082+i*.011)
  disc(watch,brass,.053,.025,0,.018,0);disc(watch,black,.047,.003,0,.032,0)
  obj(watch,geo('dial',()=>new T.CircleGeometry(.045,48)),face,0,.034,0).rotation.x=-PI/2
  box(watch,brass,.012,.013,.019,.054,.018,0)
  shade(p,.17,.34,0,.049,-.25)
  shade(p,.26,.26,.22,.049,-.245)
  const belt=group(p,.22,.05,-.245)
  for(let i=0;i<7;i++){
   const r=.076-i*.007
   obj(belt,geo('belt'+i,()=>new T.CylinderGeometry(r,r,.061,44,1,true)),leather,0,.031,0)
   obj(belt,geo('rim'+i,()=>new T.RingGeometry(r-.005,r,48)),suede,0,.062,0).rotation.x=-PI/2
  }
  for(let i of [-1,1]){
   box(belt,brass,.074,.006,.007,0,.063,.078+i*.024)
   box(belt,brass,.007,.006,.048,i*.037,.063,.078)
  }
  for(let i=0;i<3;i++){const o=disc(p,cloth[5-i],.042,.157,-.213,.049+base,-.165-i*.095);o.rotation.z=PI/2}
 }
 const trayMat=weave('#b39b7c'),sideLight=new T.PointLight('#ffd18c',.48,2,1.3)
 S.add(sideLight)
 const leafPic=loader.load('./img/salon.webp',notify)
 leafPic.colorSpace=T.SRGBColorSpace
 leafPic.repeat.set(163/630,248/420);leafPic.offset.set(246/630,126/420)
 const mirror=new T.MeshBasicMaterial({map:leafPic})
 const heroPanel=group(S)
 const rim=box(heroPanel,bronze,1,2.5,.034,0,1.25,-.016)
 obj(heroPanel,plane,mirror,0,1.25,.002,1,2.5)
 const foot=group(S)
 const ghost=shade(foot,5,2.3,0,-.011,-.21)
 const elevationCamera=new T.OrthographicCamera(-1,1,1,-1,.01,30)
 let root,doors=[],drawers=[],W=3,key='',cw,ch
 const H=2.5
 function construct(width,parts){
  const k=width+'|'+parts.join()
  if(k===key)return
  key=k
  if(root)S.remove(root)
  root=group(S);W=width
  const n=parts.length,w=W/n
  doors=[];drawers=[]
  // A cutaway with a continuous carcass. Very wide bays share a vertical divider.
  box(root,board,W,H,.022,0,H/2,-.655)
  box(root,black,W-.008,.073,.53,0,.0365,-.35)
  box(root,inside,W,.033,.632,0,.084,-.333)
  box(root,inside,W,.033,.632,0,2.483,-.333)
  for(let i=0;i<=n;i++)box(root,inside,.029,2.37,.626,i*(W-.029)/n-(W-.029)*.5,1.283,-.33)
  function bay(kind,center,ww,i){
   const b=group(root,center,0,0),a=ww-.035
   const addShelf=y=>{
    box(b,inside,a+.01,.026,.594,0,y-.013,-.349)
    box(b,edge,a+.01,.023,.005,0,y-.011,-.05)
    if(y>1.3)box(b,strip,a-.02,.004,.012,0,y-.03,-.104)
   }
   function space(bottom,top){
    obj(b,plane,ao,0,(bottom+top)/2,-.64,a+.009,top-bottom)
    obj(b,plane,pool,0,(bottom+top)/2,-.635,a,top-bottom)
   }
   for(let side of [-1,1]){
    box(b,strip,.009,2.34,.009,side*(a/2-.003),1.284,-.064)
    const gl=obj(b,plane,pool,side*(a/2-.051),1.284,-.063,2.33,.102)
    gl.rotation.z=-side*PI/2
   }
   const small=a<.55
   if(kind===1){
    addShelf(2.2);space(2.2,2.46)
    carton(b,0,2.2,Math.min(.71,a*.83),trayMat)
    space(.825,2.175);addShelf(.825);hanging(b,a)
    obj(b,plane,weak,0,1.48,-.591,a*1.12,1.52)
    for(let d=0;d<3;d++){
     const y=.101+d*.233,drawer=group(b,0,y,0)
     box(drawer,front,a-.012,.216,.026,0,.108,-.056)
     box(drawer,edge,a-.014,.004,.026,0,.216,-.056)
     for(const side of [-1,1])box(drawer,inside,.018,.148,.49,side*(a/2-.018),.087,-.314)
     box(drawer,inside,a-.031,.021,.49,0,.017,-.31)
     box(drawer,inside,a-.031,.136,.021,0,.08,-.551)
     const grip=Math.min(.19,a*.37)
     box(drawer,black,grip,.014,.025,0,.17,-.034)
     box(drawer,brass,grip,.007,.006,0,.175,-.019)
     if(d===2){valet(drawer,a);drawers.push({drawer,i})}
    }
   }else{
    const levels=kind===2?[.101,.475,.777,1.079,1.381,1.683,2.09,2.462]:[.101,.55,.95,1.335,1.72,2.104,2.462]
    for(let j=0;j<levels.length-1;j++){
     let y=levels[j]
     if(j)addShelf(y)
     space(y,levels[j+1]-.025)
     if(kind===2&&j===5){purse(b,a,y)}
     else if(j===0||j===levels.length-2||(!kind&&j===3)){
      const cnt=a>.8&&j===0?2:1
      for(let u=0;u<cnt;u++)carton(b,(u-(cnt-1)*.5)*a*.466,y,a*(cnt>1?.415:.72),j===3?cloth[5]:trayMat)
     }else if(kind===2){
      const cnt=a>.77&&j!==3?2:1
      const rack=group(b);rack.scale.x=Math.min(1,a/.4);for(let u=0;u<cnt;u++)boots(rack,(u-(cnt-1)*.5)*a*.46,y,(u+j)%2)
     }else{
      const cnt=a>.77?2:1
      for(let u=0;u<cnt;u++)stack(b,(u-(cnt-1)*.5)*a*.448,y,2+(j+u)%3,(j*4+u)%7,small?a*2:1)
     }
    }
   }
  }
  parts.forEach((v,i)=>{
   const center=(i+.5-n/2)*(W-.029)/n,span=(W-.029)/n
   const count=Math.ceil(span/1.26)
   for(let u=0;u<count;u++){
    if(u)box(root,inside,.026,2.37,.617,center+(u-count/2)*span/count,1.283,-.33)
    bay(v,center+(u+.5-count/2)*span/count,span/count,i)
   }
  })
  for(let i=0;i<n;i++){
   const leaf=group(root,(i+.5-n/2)*w,0,.026+(i%2)*.034)
   box(leaf,shellMaterials[0],w-.004,2.485,.028,0,1.25,0)
   doors.push(leaf)
  }
  ghost.scale.x=W+1.25
 }
 let activeStyle=-1
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h||w===cw&&h===ch)return
  cw=w;ch=h
  R.setPixelRatio(Math.min(1.7,devicePixelRatio||1,Math.sqrt(2350000/(cw*ch))))
  R.setSize(cw,ch,false)
 }
 const defaults=[0,1,2],pivot=new T.Vector3(),eye=new T.Vector3()
 function render(s){
  resize()
  if(!cw||!ch)return
  const p=s.progress,design=p>=.76,mobile=cw<=840
  const parts=design?s.parts:defaults
  construct(design?s.width/100:3,parts)
  const open=ease(p,.018,.272),enter=ease(p,.16,.42),focus=ease(p,.38,.59)-ease(p,.695,.825),leave=ease(p,.735,.978)
  const slide=ease(p,.49,.617)-ease(p,.682,.759)
  const inspect=design?s.inspect:0,turn=design?s.turn:0
  const night=design?s.night:0
  const show=design?s.shut:0,style=design?s.style:0
  sun.intensity=1.72-night*1.26
  sky.intensity=1.17-night*.79
  lamp.intensity=(1.15+night*.54)*(.46+.54*open)*(1-show)
  sideLight.position.set(-.28,.97,.18+slide*.5);sideLight.intensity=(.31+1.05*focus+.64*inspect)*(1-show)
  pool.opacity=.61+.34*night
  
  heroPanel.visible=p<.385;mirror.transparent=true;mirror.opacity=1-ease(p,.23,.38)
  rim.visible=p<.255;heroPanel.position.x=open*1.012
  heroPanel.position.z=.087
  if(activeStyle!==style||design){
   activeStyle=style
   for(const d of doors)d.children[0].material=shellMaterials[style]
  }
  const opaque=(1-ease(p,.271,.405))*(1-leave)+show
  shellMaterials[style].opacity=opaque
  for(let i=0;i<doors.length;i++){
   const el=doors[i]
   el.visible=opaque>.001&&(i!==1||design)
   el.position.x=(i+.5-doors.length/2)*(W/doors.length)+(i%2?1:-1)*.15*(1-opaque)
  }
  for(const {drawer,i} of drawers)drawer.position.z=.42*(design?(s.chosen===i?inspect:0):slide)
  foot.visible=design
  // Project the front opening to the panel seams in the bedroom plate.
  const scale=s.zoom,px=s.px,py=s.py
  const f=1/Math.tan(cam.fov*PI/360)
  const dist=ch*.5*f/(248*scale/2.5)+.087
  const spot=mobile?.5:.644,tx=mix(px/cw,spot,enter),ty=mix(py/ch,mobile?.578:.5,enter)
  const finalX=mobile?.5:.326,finalY=mobile?.236:.451
  const fit=Math.max(2.69*f/(mobile?.766:1.473),(W+.43)*f/(mobile?1.77:1.115)/(cw/ch))+Math.abs(turn-.32)*W*.19
  const zoomIn=mobile?2.56:2.63
  const bearing=mix(-.27,turn-.32,leave)+.60*focus
  let d=mix(dist,zoomIn,enter)
  d=mix(d,mobile?1.98:1.18,focus)
  d=mix(d,fit,leave)
  const place=(s.chosen+.5-parts.length*.5)*W/parts.length
  const ratio=design?inspect*leave:0
  d=mix(d,Math.max(1.65,1.19*f/(mobile?.77:1.51),Math.min(1.3,W/parts.length)*f/(mobile?1.65:1.04)/(cw/ch)),ratio)
  const ang=mix(bearing*enter,.42,ratio)
  const elevation=mix(enter*.038+1.01*focus,.115+.847*ratio,leave)
  pivot.set(ratio*place,mix(1.25+.23*enter*(1-leave),.708,focus)-.49*ratio,mix(.087,-.196,enter)+focus*.42+ratio*.28)
  eye.set(Math.sin(ang)*Math.cos(elevation),Math.sin(elevation),Math.cos(ang)*Math.cos(elevation)).multiplyScalar(d).add(pivot)
  cam.position.copy(eye);cam.lookAt(pivot)
  const dx=mix(tx,finalX,leave),dy=mix(ty,finalY,leave)
  cam.aspect=cw/ch;cam.updateProjectionMatrix()
  const e=cam.projectionMatrix.elements
  e[0]*=mix(163*2.5/248,1,enter)
  e[8]=1-dx*2;e[9]=dy*2-1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  R.render(S,cam)
 }
 // Shoot the user's wall front-on. The scene and the visible angle are restored immediately.
 function elevation(target){
  if(!root)return
  const savedLight=lamp.intensity;lamp.intensity=1.48
  const camera=elevationCamera
  camera.left=-W/2;camera.right=W/2;camera.top=H/2;camera.bottom=-H/2
  camera.position.set(0,H/2,4);camera.lookAt(0,H/2,0);camera.updateProjectionMatrix()
  const z=drawers.map(({drawer})=>drawer.position.z)
  const showing=doors.map(o=>o.visible)
  doors.forEach(o=>o.visible=false)
  drawers.forEach(({drawer})=>drawer.position.z=0);foot.visible=false
  R.render(S,camera)
  target.width=Math.round(Math.min(1350,Math.max(canvas.width,canvas.height))*Math.min(1,W/H))
  target.height=Math.round(target.width*H/W)
  target.getContext('2d').drawImage(canvas,0,0,target.width,target.height)
  drawers.forEach(({drawer},i)=>drawer.position.z=z[i]);foot.visible=true;lamp.intensity=savedLight
  doors.forEach((o,i)=>o.visible=showing[i])
  R.render(S,cam)
 }
 return {render,resize,elevation}
}
