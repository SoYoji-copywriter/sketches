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

 const root=group(S)
 const map=paint(768,1024,(ctx,w,h)=>{
  const grad=ctx.createLinearGradient(0,0,w,0)
  ;['#bcb3a4','#ede6d9','#c9beb0','#eee4d9','#c8bcaa'].forEach((v,i)=>grad.addColorStop(i/4,v))
  ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
  for(let x=-90;x<w+90;x+=.77){
   ctx.lineWidth=.25+Math.random()*1.8;ctx.strokeStyle=Math.random()>.4?'rgba(26,12,4,'+(Math.random()*.32)+')':'#fff6ee55'
   ctx.beginPath()
   for(let y=0;y<=h;y+=5){
    const knot=(ox,oy)=>{let dx=x-ox,dy=y-oy;return Math.sign(dx)*Math.exp(-((dx/63)**2+(dy/112)**2))*31}
    const px=x+Math.sin(y*.007+x*.005)*7+Math.sin(x*.021-y*.004)*4+knot(245,256)+knot(520,742)
    ctx.lineTo(px+Math.random(),y)
   }
   ctx.stroke()
  }
  for(const [x,y] of [[245,256],[520,742]]){
   for(let i=1;i<34;i++){
    ctx.strokeStyle=i%3?'#3a2b1d6b':'#fff3d4a3';ctx.beginPath();ctx.ellipse(x,y,i*.57,i*1.6,-.02,0,PI*2);ctx.stroke()
   }
  }
 })
 const veneer=new T.MeshStandardMaterial({color:'#3a3937',map,roughness:.5,bumpMap:map,bumpScale:.0018})
 // Three furniture studies, built to the width of the selected face.
 if(canvas.id==='elevation'){
  S.remove(lamp,spot,warm)
  const taupe=fabric('#d9c8b1'),plaster=fabric('#e3d8c8'),matt=fabric('#27231f')
  const wall=box(S,plaster,28,15,.04,0,6,-.65)
  const floor=box(S,taupe,28,.04,20,0,-.021,3)
  const veneered=group(S)
  const core=box(veneered,veneer,1,1,1,0,0,0)
  const foot=box(veneered,matt,1,.079,.34,0,.0395,-.26)
  const floorShadow=shade(S,1,1.52,0,.001,-.15)
  const halo=obj(S,plane,weak,0,1,-.619,1,1)
  const dividers=Array.from({length:10},(_,i)=>{
   const p=group(veneered)
   const face=veneer.clone(),sample=map.clone()
   sample.repeat.set(.69,.78);sample.offset.set((i*.19)%.31,(i*.089)%.22)
   sample.needsUpdate=true;face.map=face.bumpMap=sample
   const slab=obj(p,pill(.99,1,.035,.005),face,0,0,.014)
   const pull=box(p,brass,.012,.41,.026,0,-.082,.041)
   const cut=box(p,black,1,.012,.015,0,0,.035)
   return {p,slab,pull,cut}
  })
  const tv=group(S,0,1.21,-.54)
  box(tv,matt,1.017,.58,.048,0,0,0)
  const film=paint(512,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,h)
   ;['#1b1919','#373638','#232223','#494848'].forEach((a,i)=>g.addColorStop(i/3,a))
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.transform(1,-.12,.06,1,0,0)
   c.fillStyle='#ffedd209';for(let j=0;j<4;j++)c.fillRect(40+43*j,10,37,190)
  })
  obj(tv,plane,new T.MeshBasicMaterial({map:film}),0,0,.025,1,.562)
  const lampBase=group(S)
  const lightShade=fabric('#fbe7c4')
  disc(lampBase,matt,.101,.022,0,.011,0)
  disc(lampBase,brass,.01,.306,0,.16,0)
  obj(lampBase,new T.CylinderGeometry(.13,.21,.21,40),lightShade,0,.393,0)
  shade(lampBase,.51,.36,0,0,0)
  const bisqueBook=fabric('#c29d6e'),reads=group(S)
  for(let n=0;n<3;n++){
   const p=group(reads,0,n*.036,0);p.rotation.y=.13*n
   box(p,[matt,bisqueBook,leather][n],.236,.034,.188,0,.017,0)
   box(p,ivory,.23,.023,.185,0,.016,-.004)
   box(p,brass,.068,.002,.003,.05,.02,.094)
  }

  shade(reads,.45,.32,0,0,0)
  S.traverse(mesh=>{
   if(mesh.isMesh&&!mesh.material.transparent){
    mesh.receiveShadow=true;mesh.castShadow=mesh!==floor&&mesh!==wall
   }
  })
  sun.position.set(-4.2,5,4);sun.intensity=2.14;sky.intensity=1.77
  Object.assign(sun.shadow.camera,{left:-3.2,right:3.2,top:4,bottom:-2,near:.1,far:16})
  sun.shadow.camera.updateProjectionMatrix();sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.0002;sun.shadow.normalBias=.007
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
  return ({size,mode,tone,spin=0,printing=false})=>{
   const w=size/100,h=[2.32,.56,.45][mode],d=[.60,.43,.42][mode]
   const n=Math.max(1,Math.round(w/(mode===0?.55:.72)))
   const sw=w/n
   veneer.color.set('#3b3937').lerp(new T.Color('#d7a977'),tone)
   wall.position.z=-d-.056
   core.scale.set(w,h-.077,d);core.position.set(0,h/2+.039,-d/2-.012)
   foot.scale.set(w*.959,.079,d*.78)
   floorShadow.scale.x=w*1.6;halo.position.set(.13,h*.48,-d-.03);halo.scale.set(1.71*w,1.65*h,1)
   dividers.forEach(({p,slab,pull,cut},j)=>{
    p.visible=j<n;slab.material.color.copy(veneer.color)
    p.position.x=(j-(n-1)/2)*sw;p.position.y=h/2+.041
    slab.scale.set((sw-.007)/.99,h-.091,1)
    pull.visible=mode===0;pull.position.x=(sw/2-.042)*(j%2?-1:1)
    cut.visible=mode===1;cut.scale.x=sw
   })
   const tw=Math.min(1.47,w*.914)
   tv.visible=mode===2;tv.scale.set(tw,tw,1);tv.position.set(0,h+.28+tw*.28,-d+.036)
   lampBase.visible=mode===1;lampBase.position.set(w/2-.273,h,-.21)
   reads.visible=mode===2||mode===1&&w>.88;reads.position.set(-w/2+.224,h,-.187)
   const a=.43+spin,aspect=printing?1030/814:canvas.clientWidth/canvas.clientHeight
   const H=mode===0?h:mode===1?1.06:h+.32+tw*.56
   const distance=Math.max(1.85*(H+.5),1.85*(w+.62)/aspect)+.27
   const elev=mode===0?.113:.21
   cam.position.set(Math.sin(a)*distance,H*.51+Math.sin(elev)*distance,Math.cos(a)*distance-.22)
   cam.lookAt(0,H*.5,-.225)
   if(printing){
    R.setPixelRatio(1);R.setSize(1030,814,false);cam.aspect=aspect;cam.updateProjectionMatrix();R.render(S,cam)
   }else output(.5,.485)
  }
 }


 const bisque=fabric('#d3bc94'),paper=weave('#f8ebd3')
 const g=bay(root,-.197,1.66,2.38,veneer,sand)
 const open=bay(root,.826,.386,2.38,veneer,veneer)
 const doors=[]
 for(let i=0;i<3;i++){
  const sign=i===0?-1:1
  const p=group(g,(i-1)*.551+sign*.273,.066,.023);doors.push({p,sign})
  plate(p,veneer,.547,2.315,.034,-sign*.273,1.153,0,.0034)
  box(p,brass,.012,.34,.027,-sign*.514,.93,.025)
 }
 const coats=group(g,-.284,0,0);hanging(coats,1.057)
 box(g,sand,.02,2.26,.55,.258,1.225,-.273)
 for(let j=0;j<5;j++){
  const y=.089+.455*j
  if(j)box(g,sand,.551,.024,.552,.544,y,-.273)
  if(j===3)carton(g,.543,y+.013,.41,cloth[1]);else stack(g,.535,y+.02,4,3+j%2,1.12)
 }
 for(let i=0;i<5;i++){
  const y=.09+.459*i;if(i)shelf(open,.385,y,veneer)
  let a=y+.012
  if(i===2||i===4){
   const b=group(open,0,a,-.197)
   for(let j=0;j<4;j++){
    const thick=.052+j*.019;disc(b,paper,thick,.078,0,.039+j*.064,0)
   }
   disc(b,paper,.043,.113,0,.304,0);shade(b,.33,.4,0,0,0)
  }else if(i===3){
   for(let j=0;j<5;j++){
    const h=.208+j*.035;box(open,[bisque,paper,board,ink,sand][j],.04,h,.19,.12-j*.042,a+h/2,-.17)
    if(j===2)box(open,brass,.04,.008,.01,.12-j*.042,a+.18,-.074)
   }
  }else if(i===1){stack(open,0,a,3,2,.81)}
  else carton(open,0,a,.265,bisque)
 }
 const wall=fabric('#dfd8cc')
 box(S,wall,22,.05,30,0,-.026,0)
 box(S,wall,22,12,.02,0,5,-2.14)
 shade(S,5.1,2.3,.14,.002,-.19)
 const light=new T.DirectionalLight('#fff8e6',1.45);S.add(light)
 warm.intensity=.048
 return ({turn,tone,show})=>{
  veneer.color.set('#393836').lerp(new T.Color('#dba872'),tone)
  light.position.set(-5+tone*6,2.8,2.6)
  doors.forEach(({p,sign},n)=>p.rotation.y=sign*show*(n===1?.93:1.43))
  const az=turn*PI/180,dist=Math.max(4.94,4.32*canvas.clientHeight/canvas.clientWidth)
  cam.position.set(Math.sin(az)*dist,1.65+show*.6,Math.cos(az)*dist-.172);cam.lookAt(0,1.185,-.17)
  output(.5,.488)
 }

}
