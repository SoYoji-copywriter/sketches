import * as T from './three.module.min.js'
const cube=new T.BoxGeometry(1,1,1)
function model(canvas,yaw,ambient=1.62){
 const ren=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 ren.setPixelRatio(Math.min(1.65,devicePixelRatio))
 ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.05,30)
 const key=new T.DirectionalLight(0xfff0d9,2.38)
 key.position.set(-3.1,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024)
 Object.assign(key.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.5,far:16});key.shadow.normalBias=.003;key.shadow.bias=-.00022
 const rim=new T.DirectionalLight(0xd4e7ff,1.08);rim.position.set(3,3,-2)
 scene.add(key,rim,new T.HemisphereLight(0xfff5e4,0xb5b7c5,ambient))
 const root=group(scene)
 function render(height,width,target,angle=yaw,elev=.15){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(canvas.width!==Math.floor(w*ren.getPixelRatio())||canvas.height!==Math.floor(h*ren.getPixelRatio()))ren.setSize(w,h,false)
  const hh=Math.max(height,width*h/w)*.5
  camera.top=hh;camera.bottom=-hh;camera.right=hh*w/h;camera.left=-camera.right
  camera.position.set(target[0]+Math.sin(angle)*9,target[1]+elev*9,target[2]+Math.cos(angle)*9)
  camera.lookAt(...target);camera.updateProjectionMatrix();ren.render(scene,camera)
 }
 return {root,scene,render,camera}
}
const materials=new Map()
function mat(c){
 if(c?.isMaterial)return c
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.72,side:T.DoubleSide}))
 return materials.get(c)
}
function attach(parent,m,x,y,z){parent.add(m);m.position.set(x,y,z);return m}
function group(p,x=0,y=0,z=0){return attach(p,new T.Group(),x,y,z)}
function mesh(p,g,c,x=0,y=0,z=0){
 const o=attach(p,new T.Mesh(g,mat(c)),x,y,z)
 o.castShadow=o.receiveShadow=true
 return o
}
function box(p,c,w,h,d,x,y,z){const o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
function rod(p,c,r,len,x,y,z){return mesh(p,new T.CylinderGeometry(r,r,len,16),c,x,y,z)}
function path(p,c,r,pts){
 const line=new T.CatmullRomCurve3(pts.map(t=>new T.Vector3(...t)))
 return mesh(p,new T.TubeGeometry(line,18,r,7,false),c)
}
function fabric(col,grain=false){
 const el=document.createElement('canvas');el.width=el.height=256
 const g=el.getContext('2d');g.fillStyle=col;g.fillRect(0,0,256,256)
 for(let i=0;i<13000;i++){
  g.fillStyle=Math.random()<.5?'#ffffff1d':'#22110022'
  g.fillRect(Math.random()*256,Math.random()*256,1,grain?Math.random()*68:1.75)
 }
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.84})
}
function floor(scene){
 const p=mesh(scene,new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.32}),0,-.006,0)
 p.rotation.x=-Math.PI/2;p.castShadow=false
}

function setKitchen(root,width,side,offset,first){
 const cabinet=group(root,offset,0,0)
 const base=first?'#a2d4eb':'#ee5649',cream=first?'#faf8ed':'#d7c6aa',handle=first?'#322920':'#9d7442',work=first?'#ba9475':'#e6d5bd',black='#282527'
 const counter=group(cabinet),wall=group(cabinet),bottom=group(cabinet)
 const x0=-width/2,z0=-side/2
 const dx=width/2
 function edge(p,material,depth,height,y,margin=0){
  box(p,material,width,height,depth,x0+width/2,y,z0+margin+depth/2)
  box(p,material,depth,height,side-depth-margin,dx-margin-depth/2,y,z0+margin+depth+(side-depth-margin)/2)
 }
 edge(bottom,'#c7beb2',.025,2.315,1.158)
 edge(bottom,base,.594,.14,.07)
 edge(bottom,'#755f50',.56,.711,.498)
 edge(counter,work,.62,.045,.882)
 edge(wall,'#786859',.3,.807,1.91)
 edge(wall,'#ffe4a8',.315,.026,1.492)
 // Flat fronts with a shadow gap and framed panels on the two runs.
 function run(p,len,isUpper,isReturn){
  const n=Math.max(2,Math.round(len/.52)),step=len/n
  const cy=isUpper?1.91:.498,h=isUpper?.798:.706
  for(let i=0;i<n;i++){
   const x=(i+.5)*step,z=isUpper?.312:.578
   const oven=!isReturn&&!isUpper&&i===Math.floor(n/2)
   const glass=isUpper&&((isReturn&&i===0)||(!isReturn&&i===0))
   box(p,oven?black:cream,step-.012,h,.033,x,cy,z)
   if(oven){
    box(p,'#494741',step*.83,.416,.025,x,.454,z+.02)
    box(p,'#c7c7c7',step*.74,.024,.059,x,.71,z+.034)
    box(counter,black,step*.94,.012,.47,x0+x,.91,z0+.32)
    continue
   }
   if(glass){
    box(p,'#574436',step*.8,h-.1,.022,x,cy,z+.012)
    for(let j of [-.2,.2])box(p,cream,step*.82,.018,.024,x,cy+j,z+.024)
    box(p,cream,.018,h-.07,.023,x,cy,z+.024)
   }else if(!isUpper||first){
    for(let j of [-1,1]){
     box(p,cream,step-.05,.024,.02,x,cy+j*(h/2-.037),z+.025)
     box(p,cream,.024,h-.087,.02,x+j*(step/2-.032),cy,z+.025)
    }
   }else{
    for(let t=1;t<11;t++)box(p,cream,.012,h-.005,.018,x-step/2+t*step/11,cy,z+.024)
   }
   box(p,handle,.13,.017,.041,x,cy+(isUpper?-.27:.26),z+.038)
  }
 }
 for(const [p,up] of [[bottom,false],[wall,true]]){
  const across=group(p,x0,0,z0),back=group(p,dx,0,z0+(up?.326:.6))
  back.rotation.y=-Math.PI/2
  run(across,width,up,false)
  run(back,side-(up?.326:.6),up,true)
 }
 box(counter,'#b3a590',.45,.016,.48,dx-.312,.916,z0+1.06)
 box(counter,'#645a4e',.38,.017,.411,dx-.312,.923,z0+1.06)
 path(counter,handle,.023,[[dx-.11,.91,z0+1.3],[dx-.11,1.22,z0+1.3],[dx-.136,1.31,z0+1.3],[dx-.264,1.31,z0+1.3],[dx-.29,1.25,z0+1.3]])
 cabinet.rotation.y=.52
 return {cabinet,counter,wall}
}
export function studio(canvas){
 const {root,render}=model(canvas,0,2.1)
 const left=setKitchen(root,1.85,2.153,-2.61,true),right=setKitchen(root,4.1,2.06,1.52,false)
 return (sep,join)=>{
  const mobile=canvas.clientWidth<590
  const elev=(mobile?.58:.56)+join*3
  for(const [i,k] of [left,right].entries()){
   k.counter.position.y=sep*.38;k.wall.position.y=sep*.9
   k.cabinet.rotation.y=.52*(1-join)
   k.cabinet.position.x=mobile?0:(i===0?-2.61:1.52)
   k.cabinet.position.z=mobile?(i===0?-2.25:1.75):0
   k.cabinet.position.y=mobile?(i===0?1.81:-1.81):0
  }
  render((mobile?9.52:4.89)+sep*.92,mobile?5.1:8.46,[0,1.08+sep*.41,0],0,elev)
 }
}
