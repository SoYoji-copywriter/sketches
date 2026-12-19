import * as T from './three.module.min.js'
const V=T.Vector3,pi=Math.PI,rad=pi/180
function stage(el,day,paint){
 const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,4800),root=new T.Group()
 const sun=new T.DirectionalLight(0xfff1de,day?2.45:2.05),sky=new T.HemisphereLight(0xfffaff,0xe3c4a8,day?1.86:1.55)
 sun.position.set(day?-360:-580,720,420);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-590,right:590,top:540,bottom:-540,near:100,far:1850})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.0002;sun.shadow.normalBias=.65;sun.shadow.camera.updateProjectionMatrix()
 const fill=new T.DirectionalLight(0xfaf5ff,.66);fill.position.set(1,1,1.8)
 scene.add(root,sky,sun,fill)
 const mats=new Map(),geos=new Map(),trash=new Set()
 let frame=0,visible=true,size='',pose
 function tex(width,height,fn){
  const c=document.createElement('canvas');c.width=width;c.height=height
  fn(c.getContext('2d'),width,height)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;trash.add(t);return t
 }
 function mat(color,props={}){
  if(color?.isMaterial)return color
  const key=color+'-'+JSON.stringify({...props,map:props.map?.uuid})
  if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:.72,...props}))
  return mats.get(key)
 }
 function flat(col,map=null,opacity=1){
  const key='f'+col+map?.uuid+'-'+opacity
  if(!mats.has(key))mats.set(key,new T.MeshBasicMaterial({color:col,map,transparent:opacity<1,opacity,depthWrite:opacity===1}))
  return mats.get(key)
 }
 function obj(parent,geo,m,x,y,z,shade=true){
  const item=new T.Mesh(geo,mat(m));item.position.set(x,y,z);parent.add(item)
  item.castShadow=shade&&!item.material.transparent;item.receiveShadow=shade
  return item
 }
 const cube=new T.BoxGeometry(1,1,1)
 function box(parent,m,x,y,z,w,h,d,r=0,shade=true){
  if(Math.min(w,h,d)<=0)return
  let geo=cube
  if(r){
   r=Math.min(w/2,h/2,d/2,r)
   let key=[w,h,d,r].join()
   if(!geos.has(key)){
    const a=new T.BoxGeometry(w,h,d,10,10,10),p=a.attributes.position,ns=a.attributes.normal
    const delta=new V(),l=new V(w/2-r,h/2-r,d/2-r),q=new V(),neg=l.clone().negate()
    for(let i=0;i<p.count;i++){
     q.fromBufferAttribute(p,i);delta.copy(q);q.clamp(neg,l)
     delta.sub(q).normalize();q.addScaledVector(delta,r)
     p.setXYZ(i,q.x,q.y,q.z);ns.setXYZ(i,delta.x,delta.y,delta.z)
    }
    geos.set(key,a)
   }
   geo=geos.get(key)
  }
  const b=obj(parent,geo,m,x,y,z,shade);if(geo===cube)b.scale.set(w,h,d);return b
 }
 function group(parent,x=0,y=0,z=0){
  const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a
 }
 const plane=new T.PlaneGeometry(1,1)
 const fuzz=tex(128,128,c=>{
  for(let i=1;i<=29;i++){
   let p=i*.78
   c.fillStyle='rgba(255,255,255,.056)';c.beginPath()
   c.roundRect(p,p,128-2*p,128-2*p,Math.max(1,23-p));c.fill()
  }
 })
 function shadow(parent,x,y,z,w,d,o=.55,up=false){
  let b=obj(parent,plane,flat(0x26130c,fuzz,o),x,y,z,false)
  b.scale.set(w,d,1);if(!up)b.rotation.x=-pi/2;return b
 }
 function cameraAt(az,tilt,points,margin=1.1){
  pose=[az,tilt,points,margin]
  const angle=az*rad,elv=tilt*rad
  const dir=new V(Math.sin(angle)*Math.cos(elv),Math.sin(elv),Math.cos(angle)*Math.cos(elv))
  camera.position.copy(dir).multiplyScalar(1800);camera.lookAt(0,0,0);camera.updateMatrixWorld()
  const bounds=new T.Box3()
  points.forEach(p=>bounds.expandByPoint(new V(...p).applyMatrix4(camera.matrixWorldInverse)))
  let center=bounds.getCenter(new V()),span=bounds.getSize(new V()),ratio=el.width/el.height
  const hh=Math.max(span.y,span.x/ratio)*.5*margin
  Object.assign(camera,{top:center.y+hh,bottom:center.y-hh,left:center.x-hh*ratio,right:center.x+hh*ratio})
  camera.updateProjectionMatrix()
 }
 function redraw(){
  if(!visible||frame)return
  frame=requestAnimationFrame(()=>{
   frame=0
   if(!visible||!el.clientWidth||!el.clientHeight)return
   const w=el.clientWidth,h=el.clientHeight,dim=w+'x'+h
   if(dim!==size){renderer.setSize(w,h,false);size=dim}
   if(pose)cameraAt(...pose)
   renderer.render(scene,camera)
   paint?.()
  })
 }
 new ResizeObserver(redraw).observe(el)
 new IntersectionObserver(rows=>{visible=rows[0].isIntersecting;if(visible)redraw()},{rootMargin:'320px'}).observe(el)
 return {scene,root,sky,sun,camera,mat,flat,tex,shadow,group,obj,box,cameraAt,redraw,renderer}
}
function corners(x,y,z,w,h,d){let out=[];for(let i of [x,x+w])for(let j of [y,y+h])for(let k of [z,z+d])out.push([i,j,k]);return out}
function textile(c,w,h){
 let seed=127
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=Math.round(200+28*(i%2)+26*rnd()-(j%2)*6);c.fillStyle='rgb('+a+','+a+','+a+')';c.fillRect(i,j,1,1)
 }
}
function timber(c,w,h){
 let seed=151
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 c.fillStyle='#ebccab';c.fillRect(0,0,w,h)
 for(let j=-20;j<h+30;j+=.55){
  c.strokeStyle=rnd()>.48?'rgba(75,41,20,'+(.24*rnd())+')':'rgba(255,245,219,'+(.3*rnd())+')'
  c.lineWidth=.25+rnd()*1.7;c.beginPath()
  for(let x=0;x<w+10;x+=12)c.lineTo(x,j+2*Math.sin(x*.025+j*.02)+Math.sin(x*.06+j*.12)+9*Math.sin(x*.004+j*.013)+rnd())
  c.stroke()
 }
}

export function mount(el,grain,wave){
 const {root,mat,flat,tex,shadow,group,obj,box,cameraAt,redraw,sky,sun,scene,camera,renderer}=stage(el,false)
 const veneer=tex(512,512,timber)
 const panelTexture=tex(768,512,(c,w,h)=>{
  c.drawImage(veneer.image,0,0,w,h)
  if(grain.naturalWidth){
   c.globalAlpha=.78;c.drawImage(grain,795,716,95,355,0,0,w,h)
  }
 })
 const fronts=tex(640,256,(c,w,h)=>{
  c.drawImage(veneer.image,0,0,w,h)
  if(grain.naturalWidth){
   c.globalAlpha=.89;c.drawImage(grain,250,1138,697,63,0,0,w,h)
  }
 })
 const flooring=tex(768,640,(c,w,h)=>{
  c.fillStyle='#967059';c.fillRect(0,0,w,h)
  for(let i=0;i<32;i++)for(let j=-1;j<3;j++){
   let x=398*j+i*127%390,y=20*i
   c.drawImage(veneer.image,x,y,397,19.5)
   c.fillStyle='rgba(114,72,37,'+(Math.sin(i*129+j*83)+1)*.056+')';c.fillRect(x,y,397,20)
  }
 })
 const screenTex=tex(960,540,c=>wave(c,960,540,1.3))
 const darkScreen=tex(640,360,(c,w,h)=>{
  let gradient=c.createLinearGradient(0,0,w,h)
  gradient.addColorStop(0,'#2c2726');gradient.addColorStop(.31,'#151616');gradient.addColorStop(1,'#060607');c.fillStyle=gradient;c.fillRect(0,0,w,h)
  c.transform(1,0,.13,1,0,0)
  for(let x of [35,101]){c.fillStyle='#c0d7df24';c.fillRect(x,0,62,h)}
 })
 const fall=tex(128,128,(c,w,h)=>{
  let f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'#fff');f.addColorStop(.25,'#ffffff87');f.addColorStop(1,'#fff0');c.fillStyle=f;c.fillRect(0,0,w,h)
 })
 const wall=mat(0xe4ddca),side=mat(0x302927),wood=mat(0xb69b87,{map:panelTexture}),oak=mat(0xac927b,{map:fronts}),edging=mat(0x4c352a),brass=mat(0xc39660,{metalness:.4,roughness:.32})
 const LED=flat(0xffe6aa),glow=flat(0xffb556,fall,.62),black=0x100f10
 const shades=[0xd6cdb5,0x855840,0x263031,0x6a6754,0xab9f80,0x69402f]
 const vase=new T.LatheGeometry([[0,0],[4,0],[6,1],[8,6],[8,10],[6,14],[2,18],[2,23],[2.5,23.5],[1.5,23.5],[1.4,22]].map(p=>new T.Vector2(...p)),32)
 const thin=new T.PlaneGeometry(1,1)
 function beam(x,y,z,w,h,top=false){
  const strip=obj(root,thin,glow,x,y,z,false)
  strip.scale.set(w,h,1);if(top)strip.rotation.z=pi
 }
 function pottery(x,y,z,n,c){
  const v=obj(root,vase,mat(c,{roughness:.28}),x,y,z)
  v.scale.set(n*.86,n,n*.86)
 }
 let rot=-21,model,boxPoints,prev
 function angle(t){rot=t;if(!boxPoints)return;cameraAt(rot,Math.abs(rot)*.39+2,boxPoints,1.09);redraw()}
 function update(m){
  model=m
  const key=JSON.stringify(m)
  if(prev===key)return
  prev=key
  root.clear()
  const {n,t,s,r,dir,mode,lit,on}=m
  const p=n-s,centre=(dir===0?1:-1)*s*.5,left=centre-p/2,sx=(dir===0?-1:1)*p*.5,th=t*9/16,top=239
  const frameW=Math.max(n,t+Math.abs(centre)*2)
  const night=lit
  sky.intensity=night?.96:1.75;sun.intensity=night?.78:2.1
  const W=frameW+670
  box(root,wall,0,130,-8,W,500,12,0,false)
  box(root,mat(0xe1bb93,{map:flooring}),0,-3,13,W,6,820)
  box(root,0xe1d6c6,0,5,0,W,10,3)
  const edge=(x,y,z,w,h,d)=>box(root,side,x,y,z,w,h,d)
  const woodH=151
  shadow(root,centre,130,-1.7,p*1.18,woodH*1.22,.55,true)
  box(root,edging,centre,130,3,p,woodH,8)
  box(root,wood,centre,130,7,p,woodH,1.7)
  if(lit){
   beam(centre,220,-1.1,p+4,29,true);beam(centre,48,1,p,12)
   box(root,LED,centre,205,5,p-1,.8,2,0,false);box(root,LED,centre,54,6,p-1,.9,2,0,false)
  }
  shadow(root,centre,.2,27,p*1.6,94,.66)
  box(root,black,centre,4,21,p-5,8,36)
  box(root,edging,centre,26,22,p,42,44)
  box(root,wood,centre,47,22,p,2,45)
  const columns=Math.max(2,Math.min(8,Math.round(p/58)))
  for(let j=0;j<columns;j++)for(let q=0;q<2;q++){
   let x=left+(j+.5)*p/columns
   box(root,oak,x,15.2+20.4*q,44,p/columns-.59,19.7,2.4)
  }
  if(s){
   const x0=sx-s/2,divider=x0+s*.342
   box(root,wood,sx,top/2,1,s,top,4)
   for(let x of [x0+1.4,divider,x0+s-1.4])edge(x,top/2,20,2.8,top,40)
   for(let y of [2,top-1.5])edge(sx,y,20,s,3,40)
   function shelves(l,w,heights,right){
    for(let [j,y] of heights.entries()){
     edge(l+w/2,y,20,w,2.8,40)
     if(lit){
      box(root,LED,l+w/2,y-1.5,12,w-1,.65,1.15,0,false)
      beam(l+w/2,y-11,3.8,w-1,19.5)
     }
     if(w<9)continue
     if(right&&j===2&&w>22){
      for(let q=0;q<3;q++){
       let width=Math.min(w*.8,31)-q*2
       box(root,shades[(q+2)%6],l+w*.51,y+3+q*3,24,width,2.9,17)
       box(root,0xe3c781,l+w*.46,y+3+q*3,32.6,width*.36,.36,.15)
      }
     }else if(mode===0&&(j%3!==1||!right)&&w>11){
      const count=Math.max(1,Math.min(4+j,Math.floor(w/4.5)))
      for(let i=0;i<count;i++){
       let ht=16+(i*3+j*8)%11,x=l+4.1+i*3.1+(j%2?Math.max(0,w-count*3.2-6):0)
       box(root,shades[(i+2*j)%6],x,y+1.5+ht/2,23,2.9,ht,17)
       box(root,brass,x,y+ht-2,31.55,2.35,.49,.18)
       box(root,0xd4c3a9,x,y+ht+1.56,22,2.5,.12,16)
      }
     }else if(j%2||right){
      pottery(l+w*(w>32?.33:.5),y+1.42,24,Math.min(w/18,j%2?.88:1.22),j%2?0xa66940:0xeee2ca)
      if(w>32)pottery(l+w*.71,y+1.42,23,j%2?1.13:.66,j%2?0xe1d1b3:0x515445)
     }
    }
   }
   shelves(x0+1.4,s*.342-1.4,[69,159],false);shelves(divider+1.4,s*.658-2.8,[44,86,127,168,207],true)
  }
  const front=r<0?51:17
  shadow(root,centre+2,127,8.05,t*1.15,th*1.24,.65,true)
  box(root,black,centre,130,front-3,t,th,5)
  box(root,flat(0xffffff,on?screenTex:darkScreen),centre,130,front,t-1.8,th-1.8,.4,0,false)
  box(root,0x393736,centre,130-th/2,front-1,8,.95,2)
  if(r<0)for(let f of [-1,1]){
   const warn=flat(0xf33c11,null,.42)
   box(root,warn,centre+f*(p/2-r/4),130,front+.7,-r/2,th,.35,0,false)
  }
  boxPoints=[...corners(-n/2,0,0,n,top,44),...corners(centre-t/2,130-th/2,front-5,t,th,5)]
  angle(rot)
 }
 function print(g){
  const was=el.hidden
  if(was)el.hidden=false
  renderer.setSize(1080,658,false)
  cameraAt(rot,Math.abs(rot)*.39+2,boxPoints,1.09)
  renderer.render(scene,camera)
  g.drawImage(el,40,1223,1000,608)
  renderer.setSize(el.clientWidth||720,el.clientHeight||490,false)
  if(was)el.hidden=true
  angle(rot)
 }
 return {update,angle,print}
}
