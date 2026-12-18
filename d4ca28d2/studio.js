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

// Coat lengths are measured in metres from the hanger hook.
function cloth(p,material,levels,ripple){
 const points=[],index=[],n=38
 levels.forEach(([y,x,w,d],i)=>{
  for(let j=0;j<=n;j++){
   const a=j/n*Math.PI*2,f=1+ripple*Math.sin(10*a+i*.27)
   points.push(x+w*f*Math.cos(a),y,d*f*Math.sin(a))
   if(i&&j){const q=i*(n+1)+j;index.push(q-n-2,q-n-1,q,q-n-2,q,q-1)}
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(index);geo.computeVertexNormals()
 return mesh(p,geo,material)
}
const dark='#342722',metal='#ad9679'
function coat(p,c,x,y,z,rot=0){
 const g=group(p,x,y,z);g.rotation.y=rot
 const h=fabric(c)
 path(g,metal,.006,[[-.033,0,0],[-.025,.024,0],[.008,.032,0],[.032,.006,0],[.01,-.032,0],[0,-.066,0]])
 path(g,'#966035',.013,[[-.209,-.15,0],[-.16,-.122,0],[0,-.069,0],[.16,-.122,0],[.209,-.15,0]])
 cloth(g,h,[[-.07,0,.063,.045],[-.1,0,.126,.06],[-.144,0,.202,.064],[-.2,0,.198,.071],[-.38,0,.161,.075],[-.57,0,.176,.075]],.031)
 for(let j of [-1,1]){
  cloth(g,h,[[-.134,j*.168,.018,.02],[-.165,j*.188,.046,.054],[-.25,j*.201,.052,.059],[-.484,j*.202,.046,.06],[-.59,j*.21,.046,.054],[-.63,j*.21,.048,.052]],.04)
  const lapel=box(g,h,.058,.206,.014,.049*j,-.193,.076);lapel.rotation.z=-.49*j
  const collar=box(g,h,.09,.062,.032,j*.071,-.104,.052);collar.rotation.z=-.54*j
 }
 box(g,h,.023,.274,.009,.013,-.434,.078)
 for(let i=0;i<3;i++)rod(g,dark,.009,.008,.014,-.333-i*.088,.088).rotation.x=1.57
 const skirt=group(g,0,-.566,0)
 cloth(skirt,h,[[0,0,.176,.075],[-.2,0,.19,.075],[-.6,0,.205,.083],[-1,0,.214,.087]],.041)
 box(skirt,h,.012,1,.008,.014,-.5,.086)
 return height=>{skirt.scale.y=Math.max(.04,height-.566)}
}
export function studio(canvas){
 const {root,scene,render,camera}=model(canvas,-.25,1.99);floor(scene)
 const wood=fabric('#a57854',true),ash=mat('#c4c5c0'),interior=fabric('#987050',true)
 const frame='#cfc8ba',black='#282527',brass='#cdab70',iron='#615348'
 // Four tall fronts, top storage and a real recessed bench on the right.
 box(root,wood,2.16,2.58,.04,-.26,1.29,-.29)
 box(root,interior,.54,2.58,.04,1.075,1.29,-.29)
 for(let x of [-1.34,-.26,.82,1.34])box(root,wood,.025,2.58,.606,x,1.29,0)
 for(let y of [.07,2.09,2.575])box(root,wood,2.69,.035,.61,0,y,0)
 box(root,iron,2.66,.08,.54,0,.04,-.016)
 const lights=new T.MeshBasicMaterial({color:0xffe6a4})
 for(let x of [-.8,.28,1.08]){
  box(root,lights,x===1.08?.49:1.03,.012,.018,x,2.065,.234)
  const led=new T.PointLight(0xffbc69,.36,1.64,1.6);led.position.set(x,1.99,.23);root.add(led)
 }
 const hinges=[],loft=[]
 for(let i=0;i<4;i++){
  const sign=i%2?-1:1,x=-1.34+i*.54
  const hatch=group(root,x+.27,2.584,.315);loft.push(hatch)
  box(hatch,ash,.534,.474,.033,0,-.237,0)
  const hinge=group(root,x+(sign===1?0:.54),.055,.33);hinges.push(hinge)
  box(hinge,ash,.534,2.026,.03,sign*.27,1.013,0)
  if(i===1||i===3)box(hinge,black,.016,.92,.035,sign*.509,.933,.025)
  for(const yy of [.17,.98,1.87])box(hinge,metal,.045,.054,.014,.031*sign,yy,-.019)
 }
 for(let x of [-.8,.28])rod(root,iron,.016,1.055,x,1.958,.014).rotation.z=1.57
 for(let y of [.18,.406])box(root,wood,.502,.029,.55,1.08,y,0)
 box(root,'#826046',.48,.055,.51,1.08,.445,.012)
 for(let i=0;i<3;i++)rod(root,brass,.019,.064,.925+i*.15,1.71,-.25).rotation.x=1.57
 const extend=coat(root,'#b44b18',-.78,1.958,.04,.06)
 for(let [x,c] of [[-1.11,'#3b4548'],[-1.02,'#83796f'],[-.54,'#ded1bc'],[-.443,'#824222']])coat(root,c,x,1.958,-.015,-1.34)(1.32)
 const short=group(root)
 for(const x of [-.045,.12,.28,.44,.60])coat(short,['#5a614e','#b9ac9c','#4f575e','#e8d8c6','#b09475','#5e2e23'][Math.round((x+.05)*7.8)]||'#938f80',x,1.958,.048,-1.38)(.77)
 const lower=group(short)
 rod(lower,iron,.016,1.055,.28,0,.014).rotation.z=1.57
 for(let x of [-.06,.08,.208,.36,.48])coat(lower,x>.24?'#736051':'#484c59',x,0,.025,-1.38)(.715)
 const upper=short.children.slice(0,-1),bottom=lower.children.slice(1)
 const shoes=group(root)
 const racks=[group(shoes),group(shoes)]
 for(const [i,y] of [.0875,.1945].entries())for(let x of [.966,1.186]){
  const shoe=group(racks[i],x,y,.015)
  const leather=i?'#713e28':'#ded1be'
  for(let [c,dy,depth,height,z] of [['#39251c',.013,.16,.013,0],[leather,.045,.155,.037,0],[leather,.075,.088,.058,-.064],[dark,.124,.046,.012,-.093]]){
   const o=mesh(shoe,new T.SphereGeometry(1,18,12),c,0,dy,z)
   o.scale.set(dy>.11?.045:.073,height,depth)
  }
  for(let j=0;j<3;j++)box(shoe,'#c7ac85',.087,.008,.01,0,.108-j*.011,-.004+j*.016)
 }
 const boxes=group(root)
 for(let j=0;j<3;j++){
  const f=group(boxes,-.809,.098+j*.167,0)
  box(f,'#ad987a',.67,.147,.45,0,.075,0);box(f,'#cbb693',.684,.027,.462,0,.143,0)
  box(f,iron,.128,.045,.009,0,.073,.226)
 }
 let raf=0,progress=0,goal=0,last
 function animateLoft(){
  const t=performance.now(),dt=Math.min(.05,(t-last)/1000);last=t
  progress+=Math.sign(goal-progress)*Math.min(Math.abs(goal-progress),1.6*dt)
  const p=progress*progress*(3-2*progress)
  loft[0].rotation.x=loft[1].rotation.x=-1.52*p
  boxes.position.y=p>.5?2.108:.0
  boxes.scale.y=p>.5?.73:1
  boxes.children.forEach((g,i)=>g.position.y=(p>.5?0:.098)+i*.167)
  drawScene()
  raf=progress!==goal?requestAnimationFrame(animateLoft):0
 }
 let drawScene=()=>{}
 return ({open,len,jackets,pairs,pack,angle})=>{
  // Stop the inner doors just short of the adjoining partition.
  hinges.forEach((g,i)=>g.rotation.y=(i%2?1:-1)*open*(i===0?1.56:1.486))
  extend(len*.01);short.visible=jackets>0;lower.visible=jackets>5;lower.position.y=1.018
  upper.forEach((g,i)=>g.visible=i<Math.min(5,jackets));bottom.forEach((g,i)=>g.visible=i<jackets-5)
  racks[0].visible=pairs>0;racks[1].visible=pairs>1;boxes.visible=pack
  drawScene=()=>{
   render(3.1,3.54,[0,1.26,.23],-.29*(1-open)+angle,.16-.09*open)
   const marker=canvas.parentElement.querySelector('.ruler i')
   const place=new T.Vector3(-.78,1.958-len*.01,.13).project(camera)
   marker.style.top=(canvas.offsetTop+(1-place.y)*canvas.clientHeight/2-marker.parentElement.offsetTop)+'px'
  }
  goal=pack&&len>130?1:0
  if(progress!==goal&&!raf){
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)progress=goal
   last=performance.now();animateLoft()
  }else drawScene()
 }
}
