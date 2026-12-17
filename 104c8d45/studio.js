import * as T from './three.module.min.js'
const PI=Math.PI,cl=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=(n,a,b)=>{let u=cl((n-a)/(b-a));return u*u*(3-2*u)}
export function studio(canvas){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const S=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.025,104)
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
 const ivory=fabric('#f3e7d2'),leather=fabric('#6b3924',.55)
 function output(cx=.5,cy=.5){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
  const dpr=Math.min(devicePixelRatio||1,1.8,Math.sqrt((canvas.id==='cinema'?1350000:2200000)/(w*h)))
  if(Math.abs(canvas.width-w*dpr)>1||Math.abs(canvas.height-h*dpr)>1){R.setPixelRatio(dpr);R.setSize(w,h,false)}
  cam.aspect=w/h;cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=1-2*cx;cam.projectionMatrix.elements[9]=cy*2-1;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  R.render(S,cam)
 }
 // Morning light across a limewashed wall, metres throughout.
 sky.intensity=1.43;sky.color.set('#fff5ed');sky.groundColor.set('#b89678')
 sun.position.set(4.6,4.2,3.8);sun.intensity=2.36;sun.color.set('#fff1d9')
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-4.3,right:4.3,top:4.4,bottom:-3.6,near:.1,far:16})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00026;sun.shadow.normalBias=.007
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false
 S.background=new T.Color('#d1bea5')
 const porcelain=fabric('#f3eee6'),linen=fabric('#dedcd5'),night=fabric('#161612'),darkwood=timber('#62432e'),clay=fabric('#74402a',.28)
 const wood=timber('#b78257'),whiteOak=timber('#d7af8c'),rub=fabric('#413730'),alum=fabric('#999b94',.32)
 const long=oak.clone();long.center.set(.5,.5);long.rotation=PI/2;long.wrapS=long.wrapT=T.RepeatWrapping;long.repeat.set(.56,2);long.needsUpdate=true
 const grainEdge=new T.MeshStandardMaterial({map:long,color:'#bd8660',roughness:.52})
 let seed=9106;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const plaster=paint(768,768,(c,w,h)=>{
  c.fillStyle='#ded1bf';c.fillRect(0,0,w,h)
  for(let n=0;n<55000;n++){const size=n<1500?rnd()*35:1+rnd()*3;c.fillStyle=n%2?'#ffffff19':'#785a430d';c.fillRect(rnd()*w,rnd()*h,size,size*.8)}
 })
 plaster.wrapS=plaster.wrapT=T.RepeatWrapping;plaster.repeat.set(8,3)
 const backdrop=new T.MeshStandardMaterial({map:plaster})
 const floorMap=paint(1024,1024,(c,w,h)=>{
  for(let i=0;i<8;i++){
   const x=i*128
   c.fillStyle=['#b18862','#bc926f','#b6916e','#b99775','#c6a785'][Math.floor(rnd()*5)];c.fillRect(x,0,128,h)
   c.fillStyle='#795641';c.fillRect(x,0,1.3,h);c.fillRect(x,rnd()*h,128,1)
   for(let j=0;j<320;j++){
    const u=x+rnd()*128,v=rnd()*h
    c.fillStyle=j%3?'#fff5ce18':'#53382221';c.fillRect(u,v-150,rnd()+.2,rnd()*270+15)
   }
  }
 });floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(12,6)
 const floorMat=new T.MeshStandardMaterial({map:floorMap,roughness:.64})
 const wall=obj(S,plane,backdrop,0,3,-.03,20,7)
 const floor=obj(S,plane,floorMat,0,-.002,4,20,10);floor.rotation.x=-PI/2
 box(S,porcelain,19,.085,.023,0,.043,-.014)
 const endWalls=[-1,1].map(s=>{
  const p=group(S)
  box(p,backdrop,6,7,.6,s*3.001,3,.264)
  box(p,porcelain,6,.085,.014,s*3,.0425,.57)
  return p
 })
 const inset=paint(1200,800,(c,w,h)=>{
  c.fillStyle='#d5bea1';c.fillRect(0,0,w,h)
  for(let n=0;n<10000;n++){
   c.fillStyle=n%2?'#ffffff0d':'#79543c0e';c.fillRect(rnd()*w,rnd()*h,4+rnd()*40,.8)
  }
  c.translate(0,0)
  for(let i=0;i<1200;i+=400)for(let j=0;j<800;j+=400){
   c.save();c.translate(i+200,j+200);c.rotate(PI/4)
   for(let k=139;k>1;k-=10){
    c.strokeStyle='#76553569';c.lineWidth=1.25;c.strokeRect(-k,-k,2*k,2*k)
    c.strokeStyle='#fff4d99e';c.lineWidth=1.8;c.strokeRect(-k+2,-k+2,2*k-4,2*k-4)
   }
   c.restore()
  }
 })
 const relief=new T.MeshStandardMaterial({map:inset,roughness:.72,bumpMap:inset,bumpScale:.0016})
 const panel=box(S,relief,1,1.79,.038,0,1.25,.006)
 const tvSet=group(S,0,1.21,.082)
 box(tvSet,night,1.012,.574,.058,0,0,0)
 const reflection=paint(1024,512,(c,w,h)=>{
  const grad=c.createLinearGradient(0,h,w,0)
  ;['#161415','#343333','#17181a','#25262a','#474643'].forEach((a,i)=>grad.addColorStop(i*.25,a))
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  c.filter='blur(8px)';c.transform(1,.17,-.09,1,0,0)
  for(let j=0;j<6;j++){c.fillStyle='#fff3d50c';c.fillRect(601+j*84,-290,75,440)}
  c.fillStyle='#14110f80';c.fillRect(-10,330,640,220)
 })
 obj(tvSet,plane,new T.MeshBasicMaterial({map:reflection}),0,0,.0305,1,.5625)
 const consoleGroup=group(S)
 const ambientContact=group(S)
 const wallContact=obj(ambientContact,plane,weak,0,.62,-.021,1,1)
 const floorContact=shade(ambientContact,1,.95,0,.003,.4,shadow)
 const leftTower=group(consoleGroup)
 box(leftTower,wood,.371,1.94,.446,0,.97,.231)
 box(leftTower,linen,.335,1.869,.021,0,.976,.464)
 const plinth=box(consoleGroup,darkwood,1,.067,.4,0,.0335,.221)
 const back=box(consoleGroup,darkwood,1,.35,.03,0,.23,.015)
 const top=box(consoleGroup,grainEdge,1,.032,.482,0,.415,.243)
 const riser=box(consoleGroup,grainEdge,1,.032,.475,0,.518,.24)
 const fascia=box(consoleGroup,linen,1,.073,.018,0,.467,.459)
 const bottom=box(consoleGroup,grainEdge,1,.027,.475,0,.074,.24)
 const shadowMat=fade(soft,.89)
 const under=shade(consoleGroup,1,1.52,0,.001,.245,shadowMat)
 const backshade=obj(consoleGroup,plane,shadowMat,0,.24,-.028,1,.86)
 function vase(p,x,y,z,h,r,mat,shape=0){
  const profile=shape===0?[[0,0],[.53,0],[.64,.04],[.97,.35],[1,.52],[.93,.64],[.36,.84],[.32,.99],[.33,1],[.24,1],[.255,.87],[0,.8]]:[[0,0],[.38,0],[.49,.08],[.87,.46],[1,.96],[.98,1],[.95,.98],[.81,.49],[.46,.17],[0,.13]]
  const geom=geo('pot'+shape,()=>{
   const curve=new T.CatmullRomCurve3(profile.map(([u,v])=>new T.Vector3(u,v,0)))
   return new T.LatheGeometry(curve.getPoints(74).map(({x,y})=>new T.Vector2(x,y)),64)
  })
  const glaze=mat.clone();glaze.roughness=.215;glaze.userData.ceramic=true
  obj(p,geom,glaze,x,y,z,r,h,r)
  shade(p,r*2.9,r*2.2,x,y+.001,z)
 }
 function books(p,x,y,z,n){
  const q=group(p,x,y,z);q.rotation.y=.18
  shade(q,.49,.35,0,0,0)
  for(let j=0;j<n;j++){
   const a=group(q,0,j*.036,0);a.rotation.y=-j*.12
   const c=[leather,porcelain,bronze][j%3]
   box(a,c,.259,.004,.176,0,.002,0);box(a,c,.259,.004,.176,0,.032,0)
   box(a,c,.259,.028,.007,0,.017,.0845);box(a,ivory,.254,.026,.162,0,.017,-.003)
   for(const p of [-.117,.117])box(a,brass,.0016,.029,.001,p,.017,.0885)
   box(a,brass,.05,.002,.001,-.07,.017,.089)
  }
 }
 const leftCase=group(consoleGroup)
 const crystal=new T.MeshStandardMaterial({color:'#827d70',roughness:.15,metalness:.28,transparent:true,opacity:.18,depthWrite:false})
 const sheen=paint(520,780,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,40)
  ;['#fff2dc06','#fffbef40','#ffffff09','#ffffff05','#fff4e71e'].forEach((s,i)=>g.addColorStop(i/4,s))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.filter='blur(2px)';c.transform(1,.18,0,1,0,-94)
  for(let i=0;i<4;i++){
   c.fillStyle=i===1?'#fff5dc5a':'#ffe6c12d';c.fillRect(109+i*68,70,62,392)
   c.fillStyle='#ffeed229';c.fillRect(109+i*68,473,62,68)
   c.fillStyle='#fff7e33e';c.fillRect(110+i*68,72,3,382)
  }
  c.filter='blur(12px)';c.fillStyle='#24120562';c.fillRect(56,521,355,216)
 })
 sheen.repeat.x=.47;sheen.offset.x=.23
 box(leftCase,darkwood,.45,1.476,.022,0,.738,.015)
 obj(leftCase,plane,ao,0,.738,.027,.445,1.47)
 for(const s of [-1,1]){
  box(leftCase,wood,.025,1.476,.369,s*.212,.738,.194)
  box(leftCase,night,.011,1.473,.014,s*.218,.738,.389)
 }
 for(let j=0;j<=4;j++){
  const y=j*.363
  box(leftCase,j===0||j===4?grainEdge:crystal,.442,.014,.373,0,y+.008,.192)
  box(leftCase,j===0||j===4?night:alum,.438,.005,.006,0,y+.009,.383)
 }
 box(leftCase,crystal,.433,1.45,.004,0,.731,.385)
 const metal=fabric('#9e855d',.29)
 for(const y of [.117,1.35]){
  box(leftCase,metal,.034,.057,.024,-.196,y,.369)
  box(leftCase,night,.021,.043,.039,-.202,y,.352)
 }
 box(leftCase,metal,.0016,1.445,.003,.209,.735,.39)
 obj(leftCase,plane,fade(sheen),0,.734,.391,.428,1.44)
 vase(leftCase,0,1.105,.206,.105,.15,ivory,1)
 books(leftCase,-.022,.742,.21,3)
 vase(leftCase,-.062,.379,.18,.246,.078,clay)
 vase(leftCase,.087,.379,.2,.137,.064,porcelain)
 vase(leftCase,.028,.016,.208,.253,.098,bronze)
 const cupboard=group(consoleGroup)
 box(cupboard,wood,.405,1.45,.456,0,.725,.23)
 box(cupboard,linen,.379,1.401,.023,.002,.735,.468)
 const endBoards=[-1,1].map(()=>box(consoleGroup,wood,.032,.36,.466,0,.243,.237))
 const ornament=group(consoleGroup)
 vase(ornament,0,0,.211,.225,.1,clay)
 const sprig=fabric('#564832'),leaf=fabric('#7b7852')
 for(let j=0;j<10;j++){
  let a=rnd()*6.28,dx=Math.sin(a)*(.12+rnd()*.154),dz=Math.cos(a)*.11,h=.34+rnd()*.24
  pipe(ornament,[[0,.211,.211],[dx*.3,.29,.211+dz*.4],[dx*.7,h-.04,.211+dz],[dx,h,.211+dz]],sprig,.0023)
  for(let z=0;z<6;z++){
   const t=.4+z*.12
   const petal=obj(ornament,geo('leaf',()=>new T.SphereGeometry(1,8,6)),z%3?leaf:ivory,dx*t,.29+(h-.29)*t,.211+dz*t,.031,.008,.012)
   petal.rotation.z=Math.sin(z*12+j)*.85
  }
 }
 const stackBooks=group(consoleGroup)
 books(stackBooks,0,0,.26,2)
 const rail=new T.MeshStandardMaterial({color:'#c6c4bd',metalness:.24,roughness:.28})
 const drawers=Array.from({length:8},(_,j)=>{
  const unit=group(consoleGroup),slip=group(unit)
  box(unit,darkwood,.022,.317,.434,-.487,.243,.231)
  box(slip,whiteOak,.948,.018,.411,0,.137,.243)
  box(slip,wood,.945,.18,.016,0,.222,.044)
  for(let s of [-1,1]){
   box(slip,wood,.022,.197,.409,s*.464,.22,.243)
   box(slip,rail,.012,.038,.403,s*.478,.152,.243)
   box(slip,rub,.014,.005,.386,s*.479,.157,.243)
  }
  const face=obj(slip,pill(.994,.304,.024,.004),linen,0,.242,.467)
  face.userData.j=j
  const contents=group(slip);books(contents,.139,.147,.245,2)
  box(contents,rub,.067,.025,.201,-.16,.16,.245)
  for(let n=0;n<6;n++)box(contents,alum,.043,.004,.01,-.16,.174,.295-n*.021)
  return {unit,slip,contents,face}
 })

 // The niche has its own constant scale. The decor stands just outside it.
 const matImage=document.querySelector('#oakMap')
 function woody(){
  if(!matImage.naturalWidth)return
  const map=new T.Texture(matImage)
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping
  map.anisotropy=6;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  const horiz=map.clone();horiz.center.set(.5,.5);horiz.rotation=PI*.5;horiz.repeat.set(.56,2);horiz.needsUpdate=true
  for(const [m,b,t] of [[wood,map,'#f9ede1'],[darkwood,map,'#a58573'],[whiteOak,map,'#ffe9d0'],[grainEdge,horiz,'#efe2da']]){
   m.map=m.bumpMap=b;m.color.set(t);m.bumpScale=.00155;m.roughness=.54;m.needsUpdate=true
  }
 }
 if(matImage.complete)woody();else matImage.addEventListener('load',woody,{once:true})
 const grove=group(S)
 const stone=new T.MeshStandardMaterial({color:'#827260',roughness:.93,map:grain})
 const pot=geo('planter',()=>new T.LatheGeometry([[0,0],[.138,0],[.152,.012],[.183,.28],[.181,.312],[.172,.321],[.158,.315],[.155,.273],[0,.269]].map(p=>new T.Vector2(...p)),45))
 obj(grove,pot,stone,0,0,0)
 disc(grove,darkwood,.153,.015,0,.285,0)
 shade(grove,1.03,.82,-.055,0,.014);shade(grove,.54,.56,0,.003,0)
 const bark=timber('#684731')
 const stems=[new T.Color('#515737'),new T.Color('#88804d'),new T.Color('#646735'),new T.Color('#aaa16d')]
 const olive=new T.MeshStandardMaterial({roughness:.78,side:T.DoubleSide})
 const treeLeaves=new T.InstancedMesh(new T.SphereGeometry(1,7,5),olive,28*16)
 const bud=new T.Object3D()
 let cursor=0
 grove.add(treeLeaves)
 for(let branch=0;branch<4;branch++){
  const phi=branch*2.39,x=Math.cos(phi)*.143,z=Math.sin(phi)*.116,h=branch===0?1.66:1.04+rnd()*.51
  const path=[[.016*branch-.03,.29,0],[x*.5,.67,z*.36],[x*.65,h*.73,z*.87],[x,h,z]]
  pipe(grove,path,bark,.0075)
  for(let twig=0;twig<7;twig++){
   const k=twig/7,ox=x*(.6+.4*k),oz=z*(.72+.28*k),oy=.68+(h-.68)*k
   const dir=rnd()*PI*2
   const dx=Math.cos(dir)*(.17+rnd()*.155),dz=Math.sin(dir)*.152,dy=.155+rnd()*.24
   pipe(grove,[[ox,oy,oz],[ox+dx*.53,oy+dy*.39,oz+dz*.46],[ox+dx,oy+dy,oz+dz]],bark,.0024)
   for(let j=0;j<16;j++){
    const u=.22+.78*j/16,s=j%2?1:-1
    bud.position.set(ox+dx*u+s*.022,oy+dy*(u*.76+u*u*.24)+.011*Math.cos(j),oz+dz*u+s*.018)
    bud.rotation.set(rnd()*1.52,dir*.68,s*(rnd()*1.55-.48))
    bud.scale.set(.022+rnd()*.038,.002+rnd()*.003,.011+rnd()*.008)
    bud.updateMatrix();treeLeaves.setMatrixAt(cursor,bud.matrix);treeLeaves.setColorAt(cursor++,stems[Math.floor(rnd()*4)])
   }
  }
 }
 const drapes=group(S)
 const wave=new T.PlaneGeometry(3,4,190,20),verts=wave.attributes.position
 for(let j=0;j<verts.count;j++){
  const x=verts.getX(j),y=verts.getY(j)
  verts.setZ(j,.071*Math.sin(x*31+.16*Math.cos(x*13+y))+.013*Math.cos(x*46-y*.8))
 }
 wave.computeVertexNormals()
 const silk=new T.MeshStandardMaterial({map:grain,color:'#f1e2c6',side:T.DoubleSide})
 obj(drapes,wave,silk,1.5,2.01,.703)
 shade(drapes,3.8,.53,1.22,0,.72,weak)


 // Project the same soft stripes across joinery, floor and wall.
 const lit=new Set(),windowLight={value:1}
 S.traverse(mesh=>{
  if(!mesh.isMesh||!mesh.material.isMeshStandardMaterial||mesh.material.transparent)return
  mesh.castShadow=mesh.parent!==drapes&&mesh!==wall&&mesh!==floor&&!endWalls.includes(mesh.parent)
  mesh.receiveShadow=true
  if(lit.has(mesh.material))return
  if(mesh.isInstancedMesh)return
  lit.add(mesh.material)
  mesh.material.onBeforeCompile=shader=>{
   shader.uniforms.windowLight=windowLight
   shader.uniforms.ceramic={value:mesh.material.userData.ceramic?1:0}
   const decl='uniform float windowLight; uniform float ceramic; varying vec3 vHouse;\n'
   shader.vertexShader=decl+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vHouse=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader=decl+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float ix=vHouse.x - vHouse.z*1.21;
    float iy=vHouse.y - vHouse.z*1.105;
    float ray=iy-ix*.54;
    float blinds=smoothstep(-.44,.74,cos(ray*24.4));
    float bars=.68+.32*smoothstep(-.98,-.82,cos((ix+iy*.28)*6.));
    float pool=smoothstep(-1.25,-.67,ray)*(1.-smoothstep(.88,1.35,ray)) * smoothstep(-1.6,-.32,ix);
    float intensity=.64+.18*smoothstep(-2.,1.4,ix)+pool*(.92-.5*blinds)*bars;
    outgoingLight*=mix(vec3(.92),vec3(1.,.972,.942)*intensity,windowLight);
    if(ceramic>.5){
     vec3 rd=reflect(-normalize(vViewPosition),normal);
     float patchX=rd.x-.43;
     float pane=(1.-smoothstep(.21,.29,abs(patchX)))*(1.-smoothstep(.28,.39,abs(rd.y-.15)));
     pane*=smoothstep(.012,.036,abs(patchX))*smoothstep(.005,.031,abs(rd.y-.12));
     float edge=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
     outgoingLight*=.92+.08*sin(vHouse.y*670.);
     outgoingLight+=vec3(.99,.88,.72)*(.32*pane+.095*edge+.022*smoothstep(-.4,.8,rd.x));
    }
    outgoingLight*=.84+.16*smoothstep(0.,.42,max(vHouse.y,vHouse.z-.52));
    #include <opaque_fragment>`)
  }
 })
 const ray=new T.Raycaster()
 render.pick=e=>{
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam)
  return ray.intersectObjects(drawers.filter(d=>d.unit.visible).map(d=>d.face),false)[0]?.object.userData.j??-1
 }
 let last=''
 function render(s){
  const W=s.wall/1000,L=s.run/1000,A=s.vit/1000,B=s.side/1000,N=s.count,run=L-B
  const x=s.left/1000-W/2,step=run/N,screen=s.screen/1000
  windowLight.value=s.neutral?0:1
  sheen.offset.x=s.reel!=null?mix(.49,.045,ease(s.reel,.055,.29)):.23+(s.yaw||0)*.24
  consoleGroup.position.x=x
  endWalls.forEach((g,j)=>{g.position.x=(j-.5)*W;g.visible=false})
  grove.position.set(-W/2-.65,0,.915);drapes.position.x=W/2+.63
  wallContact.position.x=x+L*.5;wallContact.scale.set(L*1.36,2.52,1)
  floorContact.scale.x=L*1.55;floorContact.position.x=x+L*.5
  const extra=A>.60?.37:0
  leftTower.visible=extra>0;leftTower.position.x=.185
  const mid=x+A+s.room/2000
  tvSet.visible=s.fits;tvSet.scale.set(screen,screen,1);tvSet.position.x=mid
  panel.scale.x=Math.min(s.room/1000*.95,Math.max(screen+.54,Math.min(2.58,L*.615)));panel.position.x=mid
  const high=run>.99?Math.min(run*.38,1.72):0
  for(const p of [plinth,back,top,bottom]){p.scale.x=run;p.position.x=run/2}
  for(const p of [riser,fascia]){p.visible=high>0;p.scale.x=run-high;p.position.x=(run+high)/2}
  leftCase.visible=A>0;leftCase.scale.x=(A-extra)/.45||1;leftCase.position.set((A+extra)/2,.431,0)
  cupboard.visible=B>0;cupboard.position.x=L-B/2
  endBoards.forEach((p,j)=>p.position.x=j?run-.016:.016)
  ornament.visible=run-A-screen>1.02||!s.fits;ornament.position.set(run-.30,.534,0)
  stackBooks.visible=high-A>.425;stackBooks.position.set(A+.237,.431,0)
  under.scale.x=L*1.67;under.position.x=L/2;backshade.position.x=L/2;backshade.scale.x=L*1.5
  const seats=run-.065-extra
  drawers.forEach(({unit,slip,contents},j)=>{
   unit.visible=j<N
   if(!unit.visible)return
   unit.position.x=extra+.0325+seats/N*(j+.5);unit.scale.x=seats/N
   slip.position.z=s.slot===j?.362*s.reveal:0
   contents.visible=slip.position.z>.01
  })
  const key=[W,L,x,A,B,N,s.screen,s.slot,s.reveal].join(',')
  if(last!==key){R.shadowMap.needsUpdate=true;last=key}
  if(s.photo){
   // Front elevation in metres, composed later against the visitor's reference line.
   const span=W+.54, H=2.76
   const D=65,rad=.122
   cam.fov=2*Math.atan(H/(2*D))*180/PI
   cam.position.set(0,1.105+D*Math.sin(rad),D*Math.cos(rad));cam.lookAt(0,1.105,0)
   cam.aspect=span/H;cam.updateProjectionMatrix()
   const visible=new Set([consoleGroup,tvSet,panel,ambientContact])
   const hidden=S.children.filter(o=>o.visible&&!o.isLight&&!visible.has(o))
   for(const g of hidden)g.visible=false
   const background=S.background;S.background=null
   R.setPixelRatio(1);R.setSize(1440,Math.round(1440*H/span),false);R.render(S,cam)
   for(const g of hidden)g.visible=true
   S.background=background
   return
  }
  if(s.reel!=null){
   const t=s.reel,portrait=canvas.clientWidth<canvas.clientHeight
   // The glass, the stepped edge and the drawer each have a separate camera move.
   let eye,aim
   if(t<.29){
    const u=ease(t,.05,.295)
    eye=[mix(-1.26,-.96,u),mix(1.34,.82,u),mix(2.46,1.23,u)]
    aim=[mix(-1.26,-1.47,u),mix(1.065,.651,u),.21]
    cam.fov=portrait?57:37
   }else if(t<.47){
    const u=ease(t,.29,.47)
    eye=[mix(-.946,-.656,u),mix(.708,.59,u),mix(.798,.87,u)]
    aim=[mix(-.561,-.316,u),.497,.442]
    cam.fov=portrait?54:33
   }else{
    const u=ease(t,.47,.807),peek=ease(t,.54,.79)
    eye=[mix(-1.49,-.47,u),mix(.82,1.33,u),mix(1.37,1.16,u)]
    aim=[mix(-.67,-.51,u),mix(.39,.21,u),mix(.38,.624,peek)]
    cam.fov=portrait?68:42
   }
   cam.position.set(...eye);cam.lookAt(...aim)
   output(.5,portrait?.437:.468)
   return
  }


  const aspect=s.print?1472/794:canvas.clientWidth/canvas.clientHeight
  const {along,close}=s,tight=along+close,blend=close/Math.max(.0001,tight)
  const aimDrawer=x+extra+seats/N*(.5+Math.max(s.slot,0))
  const height=Math.max(2.83,(W+.48)/aspect*1.11)
  let a=s.yaw-.67*along-.16*close
  const goalX=mix(0,mix(x+A+Math.min(.62,(run-A)*.48),aimDrawer,blend),tight)
  const goalY=mix(.962,mix(.68,.335,blend),tight)
  const goalZ=mix(.26,mix(.292,.50,blend),tight)
  const pitch=mix(.113,mix(.218,.65,blend),tight)
  const z=mix(height,mix(Math.max(1.19,1.95/aspect),Math.max(1.19,(step+.64)/aspect),blend),tight)
  cam.fov=mix(32,39,tight)
  const distance=z/(2*Math.tan(cam.fov*PI/360)),h=Math.cos(pitch)*distance
  const nearEdge=Math.min(goalX+W/2,W/2-goalX)
  if(nearEdge<1.6&&along>.01)a=Math.max(-.91,a)
  if(tight<.05&&W<3.6)a=Math.min(.59,Math.max(-.59,a))
  cam.position.set(goalX+Math.sin(a)*h,goalY+Math.sin(pitch)*distance,goalZ+Math.cos(a)*h)
  cam.lookAt(goalX,goalY,goalZ)
  endWalls.forEach((p,j)=>{p.visible=true})
  if(s.print){
   R.setPixelRatio(1);R.setSize(1472,794,false)
   cam.aspect=aspect;cam.updateProjectionMatrix();R.render(S,cam)
  }else output(.5,.485)
 }
 return render


}
