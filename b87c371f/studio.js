import * as T from './three.module.min.js'
const PI=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=(n,a,b)=>{let u=cl((n-a)/(b-a));return u*u*(3-2*u)}
export function studio(canvas){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const S=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.025,42)
 const sun=new T.DirectionalLight('#fff0d6',1.72),sky=new T.HemisphereLight('#e6f0ff','#af9687',1.68)
 sun.position.set(-3,4,4);S.add(sun,sky)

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
 const label=paint(256,70,(g,w,h)=>{g.fillStyle='#e3cda9';g.fillRect(0,0,w,h);g.fillStyle='#412d23';g.font='600 25px Georgia';g.textAlign='center';g.fillText('S  /  0 1',128,44)})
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
 const sand=timber('#d7ba94'),bone=fabric('#f4eedf'),steel=new T.MeshStandardMaterial({color:'#adb6b6',roughness:.28,metalness:.27}),ink=fabric('#243339')
 const plate=(p,m,w,h,d,x,y,z,r=.008)=>obj(p,pill(w,h,d,Math.min(w/2,h/2,d/2,r)),m,x,y,z)
 function bay(p,x,w,h,pan,back){
  const g=group(p,x,0,0)
  for(const s of [-1,1])box(g,pan,.022,h,.584,s*(w/2-.011),h/2,-.292)
  box(g,back,w-.042,h-.02,.02,0,h/2,-.578)
  obj(g,plane,ao,0,h/2,-.565,w-.034,h)
  box(g,pan,w-.044,.026,.574,0,h-.013,-.287)
  box(g,pan,w-.044,.026,.574,0,.074,-.287)
  box(g,back,w-.044,.066,.025,0,.033,-.047)
  shade(g,w*1.66,1.48,0,-.002,-.22)
  return g
 }
 function shelf(g,w,y,material=bone){
  box(g,material,w-.045,.024,.551,0,y,-.287)
  obj(g,plane,ao,0,y-.14,-.558,w-.04,.27)
 }
 function output(cx=.5,cy=.5){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
  const dpr=Math.min(devicePixelRatio||1,1.8,Math.sqrt(2350000/(w*h)))
  if(Math.abs(canvas.width-w*dpr)>1||Math.abs(canvas.height-h*dpr)>1){R.setPixelRatio(dpr);R.setSize(w,h,false)}
  cam.aspect=w/h;cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=1-2*cx;cam.projectionMatrix.elements[9]=cy*2-1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  R.render(S,cam)
 }
 const spot=new T.DirectionalLight('#fff8e4',1.22);spot.position.set(3,3,-4);S.add(spot)
 const warm=new T.PointLight('#ffda94',.64,4,2);warm.position.set(-.4,1.58,.65);S.add(warm)

 const chalk=fabric('#ece8da'),fabricBlue=weave('#326095'),wall=fabric('#b4c5ca'),denim=weave('#1c4066'),warmWood=timber('#d7af80'),pale=weave('#fff9ec')
 const floor=group(S)
 const planks=[]
 for(let i=0;i<18;i++){
  const m=timber(['#d0a47c','#e7c095','#d5ae85','#d6b38b','#e5bc97'][i%5])
  planks.push(box(floor,m,.191,.031,1,-1.7+(i+.5)*3.4/18,-.016,0))
 }
 const foundation=box(floor,chalk,3.54,.18,1,0,-.116,0)
 const shadowFloor=shade(floor,5,.9,0,-.23,.12)
 const longwall=box(floor,wall,.09,1,1,-1.745,.5,0)
 const rear=group(S),cabinet=group(rear,0,0,.60)
 box(rear,chalk,3.52,2.52,.087,0,1.26,-.045)
 const tray=group(cabinet,0,.395,0)
 for(let j=0;j<4;j++){
  const x=(j-1.5)*.84,c=bay(cabinet,x,.84,2.4,sand,warmWood)
  if(j===0||j===3){hanging(c,.789);shelf(c,.84,.442);boots(c,0,.096,j===0)}
  else{
   for(let i=0;i<5;i++){
    const y=.098+.421*i
    if(i)shelf(c,.84,y,sand)
    if(i===1){
     const f=group(tray,x,.13,0)
     box(f,inside,.761,.017,.483,0,.03,-.256)
     box(f,chalk,.776,.235,.026,0,.135,-.012)
     box(f,ink,.133,.026,.015,0,.193,.008)
     for(const s of [-1,1])box(f,sand,.018,.13,.461,s*.376,.086,-.264)
     stack(f,0,.047,2,2,1.4)
    }else if(j===1&&i===3)purse(c,.65,y+.021)
    else if(i%2)carton(c,0,y+.018,.568,fabricBlue)
    else{stack(c,-.19,y+.018,4,i,1);stack(c,.19,y+.018,3,2,1)}
   }
   shelf(c,.84,2.2,sand)
  }
 }
 const partition=group(rear)
 for(const s of [-1,1]){
  const face=group(partition,s*1.14,0,0)
  box(face,wall,1.12,2.36,.06,0,1.18,0)
  box(face,warmWood,.044,2.38,.088,-s*.55,1.19,0)
  box(face,chalk,1.1,.08,.026,0,.04,.04)
  if(s<0){
   box(face,board,.72,.89,.036,0,1.38,.042)
   box(face,chalk,.686,.856,.01,0,1.38,.066)
   disc(face,fabricBlue,.21,.012,0,1.5,.077).rotation.x=PI/2
   box(face,front,.53,.176,.027,0,1.202,.078)
  }
 }
 const bed=group(S)
 shade(bed,3.3,3.48,0,.003,0)
 plate(bed,denim,1.67,.31,1.96,0,.186,0,.053)
 plate(bed,pale,1.65,.226,1.927,0,.439,-.013,.064)
 plate(bed,fabricBlue,1.82,.932,.114,0,.481,.943,.055)
 plate(bed,cloth[0],1.718,.23,1.338,0,.534,-.337,.092)
 plate(bed,fabricBlue,1.766,.253,.393,0,.544,-.63,.036)
 for(let i=0;i<8;i++)box(bed,denim,1.733,.003,.008,0,.671,-.754+.035*i)
 for(const s of [-1,1]){
  const p=plate(bed,pale,.734,.22,.446,s*.397,.653,.573,.101)
  p.rotation.z=s*.064;p.rotation.x=-.19
  const side=group(bed,s*1.25,0,.65)
  shade(side,.92,.82,0,.003,.01)
  plate(side,sand,.507,.439,.445,0,.231,0,.02)
  plate(side,chalk,.471,.205,.02,0,.322,-.219)
  disc(side,brass,.086,.02,0,.461,0)
  disc(side,brass,.013,.24,0,.573,0)
  disc(side,pale,.132,.179,0,.731,0)
  disc(side,inside,.113,.002,0,.821,0)
 }
 const sofa=group(S)
 const routeMat=new T.MeshBasicMaterial({color:'#ffad35',transparent:true,opacity:.68,depthWrite:false})
 const route=box(sofa,routeMat,1.63,.01,1,0,.01,0)
 const arrow=box(sofa,ink,.018,.018,1,0,.032,0)
 const lines=[]
 for(const s of [-1,1])lines.push(box(sofa,ink,.233,.014,.025,0,.025,s))
 const art=group(floor,-1.685,1.37,.2)
 box(art,inside,.045,1.13,.91,0,0,0)
 box(art,chalk,.054,1.08,.86,0,0,0)
 disc(art,front,.248,.02,.025,.13,.05).rotation.z=PI/2
 box(art,fabricBlue,.021,.129,.604,.03,-.21,.04)
 const rug=box(floor,weave('#ecdcc9'),2.35,.007,1.95,0,.004,0)
 warm.position.set(-.42,2,1);warm.intensity=.14
 return ({depth,inside,walk,drawer,angle,top})=>{
  const D=depth/100,extra=inside/100,storage=.60+walk*(extra+.06)
  rear.position.z=-D/2
  bed.position.z=D/2-1;partition.position.z=storage-.03
  partition.visible=walk>.003;partition.scale.y=Math.max(.001,walk)
  tray.position.z=.42*drawer
  rug.position.z=bed.position.z
  const sideHeight=2.4-top*2.15
  longwall.scale.set(.09,sideHeight,D);longwall.position.y=sideHeight/2;art.scale.y=Math.max(.001,1-top);art.position.y=sideHeight*.55
  foundation.scale.z=D+.13;shadowFloor.scale.y=1.6*D
  for(const p of planks)p.scale.z=D
  const z0=-D/2+storage+drawer*.42*(1-walk),z1=D/2-2
  sofa.position.z=(z0+z1)/2
  const dist=Math.max(.01,Math.abs(z1-z0))
  route.scale.z=dist;arrow.scale.z=dist;routeMat.color.set(z1<z0?'#d64831':'#ffb039')
  lines.forEach((item,i)=>item.position.z=(i-.5)*dist)
  const phi=(1-top)*angle,elev=mix(.718,PI*.499,top)
  const aspect=canvas.clientWidth/canvas.clientHeight
  const d=mix(Math.max(10.2+(D-4.5)*1.3,(9.1+(D-4.5)*1.02)/aspect),Math.max(D*1.78,6.6/aspect)+1.85,top)
  cam.position.set(d*Math.cos(elev)*Math.sin(phi),.82+d*Math.sin(elev),Math.cos(phi)*Math.cos(elev)*d)
  cam.lookAt(0,mix(.92,.2,top),0)
  output(.5,.51)
 }

}
