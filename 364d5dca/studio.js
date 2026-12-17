import * as T from './three.module.min.js'
import {chair,wbox,woodUV,mesh} from './wood.js'
import {places,finishes,ease} from './model.js'

const pi=Math.PI
const group=p=>{const g=new T.Group();p.add(g);return g}
function paint(n,fn){
 const c=document.createElement('canvas');c.width=c.height=n
 fn(c.getContext('2d'),n)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 return tex
}
const stone=(color,roughness=.54)=>new T.MeshStandardMaterial({color,roughness})
function turned(points){
 return new T.LatheGeometry(points.map(([a,b])=>new T.Vector2(a,b)),48)
}
function topGeo(L,shape){
 if(shape)return wbox(L,.054,.9,.012,'x',13)
 const profile=new T.Shape()
 const signed=t=>Math.sign(t)*Math.pow(Math.abs(t),.82)
 for(let j=0;j<=96;j++){
  const t=2*pi*j/96
  const x=signed(Math.cos(t))*(L/2-.009),y=signed(Math.sin(t))*.441
  if(j===0)profile.moveTo(x,y);else profile.lineTo(x,y)
 }
 const g=new T.ExtrudeGeometry(profile,{depth:.036,bevelSegments:4,bevelSize:.009,bevelThickness:.009})
 g.rotateX(-pi/2);g.translate(0,-.018,0);woodUV(g,'x',13)
 return g
}
export function makeStudio(canvas,redraw){
 const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 R.setClearColor(0,0);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.05,30)
 const sun=new T.DirectionalLight('#fff1dd',3.03)
 sun.position.set(-3.2,5.1,2.1);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-2.3,right:2.3,top:2.2,bottom:-2.2,near:.1,far:16})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1536,1536)
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.002
 const fill=new T.HemisphereLight('#fffaf7','#c6b7b0',.98)
 const rim=new T.DirectionalLight('#eceeff',.61);rim.position.set(1,2,-4)
 scene.add(sun,fill,rim)
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-pi/2)
 const floor=mesh(scene,plane,new T.ShadowMaterial({opacity:.34,color:'#2a1726'}))
 floor.scale.set(15,1,15);floor.receiveShadow=true
 const shadow=paint(160,(g,n)=>{
  const grad=g.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
  grad.addColorStop(0,'#2d160cf2');grad.addColorStop(.35,'#40200577');grad.addColorStop(1,'#29140a00')
  g.fillStyle=grad;g.fillRect(0,0,n,n)
 })
 function shade(p,w,d,x,z,o,height=.001){
  const m=new T.MeshBasicMaterial({map:shadow,opacity:o,transparent:true,depthWrite:false})
  const q=mesh(p,plane,m,x,height,z);q.scale.set(w,1,d)
  return q
 }
 const lumber=new T.TextureLoader().load('./pine.webp',redraw)
 lumber.wrapS=lumber.wrapT=T.MirroredRepeatWrapping;lumber.colorSpace=T.SRGBColorSpace
 lumber.anisotropy=6;lumber.repeat.set(.44,.232)
 const wood=new T.MeshStandardMaterial({color:'#fff0df',map:lumber,roughness:.48,bumpMap:lumber,bumpScale:.0009})
 const stain=stone('#f2210d',.32)
 // Give every finish a coherent floor bounce and a grazing reflection of the softbox.
 for(const m of [stain,wood]){
  m.onBeforeCompile=shader=>{
   const decl='varying vec3 vTimber;\n'
   shader.vertexShader=decl+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vTimber=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader=decl+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float height=vTimber.y;
    float bounce=.53+.47*smoothstep(-.02,.16,height);
    float under=(1.-smoothstep(.41,.6,abs(vTimber.z)))*(1.-smoothstep(.52,.92,abs(vTimber.x)));
    bounce*=1.-under*.27*(1.-smoothstep(.55,.74,height));
    float sweep=smoothstep(-.9,1.3,vTimber.x+vTimber.z*.65);
    outgoingLight*=bounce*(1.025-.2*sweep);
    vec3 ray=reflect(-normalize(vViewPosition),normal);
    float gloss=(1.-smoothstep(.27,.47,abs(ray.x+.38)))*(1.-smoothstep(.36,.44,abs(ray.y-.42)));
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    outgoingLight+=vec3(1.,.945,.84)*(.07*gloss+.104*fresnel)*smoothstep(.22,.88,height);
    #include <opaque_fragment>`)
  }
 }
 const mat=stone('#fff8e9',.27)
 const steel=new T.MeshStandardMaterial({color:'#e4e0d9',metalness:.36,roughness:.27})
 const table=group(scene),surface=mesh(table,topGeo(1.8,0),wood,0,.733,0)
 const floorBlur=shade(table,2.9,1.58,0,0,.23)
 const lower=group(table)
 const legGeo=new T.CylinderGeometry(.047,.031,1,36)
 const tableLegs=[]
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const frame=group(lower)
  const leg=mesh(frame,legGeo,wood,0,.354,0)
  shade(frame,.29,.26,sx*.044,sz*.024,.77)
  leg.rotation.z=sx*.12;leg.rotation.x=-sz*.068;leg.scale.y=.718
  tableLegs.push({frame,sx,sz})
 }
 const apron=[-1,1].flatMap(d=>[
  mesh(lower,wbox(1,.069,.032,.006),wood,0,.68,d*.248),
  mesh(lower,wbox(.036,.069,.51,.006,'z'),wood,0,.68,0)])
 const footed=turned([[0,0],[.059,0],[.06,.006],[.046,.048],[.11,.065],[.146,.089],[.15,.095],[.149,.099],[.142,.1],[.105,.082],[.04,.069],[0,.068]])
 const bowl=mesh(table,footed,mat,0,.76,0)
 shade(table,.265,.265,0,0,.53,.761)
 const apple=turned([[0,.008],[.013,.002],[.022,.003],[.034,.019],[.039,.044],[.035,.059],[.028,.067],[.018,.069],[.008,.065],[0,.056]])
 const stem=new T.CylinderGeometry(.0015,.002,.021,6)
 const rind=stone('#c5190c',.23),stalk=stone('#5e351d')
 for(let j=0;j<6;j++){
  const t=j*2*pi/5,r=j===5?0:.07
  const fruit=mesh(bowl,apple,rind,r*Math.cos(t),j===5?.114:.073,r*Math.sin(t))
  fruit.rotation.z=Math.sin(t)*.18
  mesh(fruit,stem,stalk,0,.07,0).rotation.z=.15
 }
 const dishes=turned([[0,.002],[.069,.002],[.077,.003],[.102,.017],[.109,.021],[.11,.024],[.108,.026],[.099,.024],[.076,.012],[.07,.01],[0,.009]])
 const low=turned([[0,0],[.048,0],[.066,.012],[.081,.031],[.082,.036],[.08,.038],[.077,.036],[.061,.019],[.045,.007],[0,.007]])
 const settings=[]
 for(let i=0;i<8;i++){
  const g=group(scene)
  const dish=mesh(g,dishes,mat);mesh(dish,low,mat,0,.012,0)
  mesh(g,wbox(.008,.003,.149,.0015),steel,.139,.003,0)
  mesh(g,wbox(.014,.003,.064,.0014),steel,.136,.004,.042)
  shade(g,.265,.255,0,0,.48,-.0002)
  const napkin=mesh(g,wbox(.052,.006,.173,.003),stone('#192a99'),-.137,.003,0)
  mesh(napkin,wbox(.007,.005,.14,.002),steel,0,.005,-.01)
  for(let n=-1;n<=1;n++)mesh(napkin,wbox(.0025,.004,.03,.001),steel,n*.005,.005,.069)
  settings.push(g)
 }
 const shadows=Array.from({length:8},()=>{
  const g=group(scene);shade(g,.81,.81,0,0,.3)
  for(const x of [-.189,.189])for(const z of [-.189,.189])shade(g,.148,.148,x,z,.74)
  return g
 })
 function cast(g){g.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.castShadow=m.receiveShadow=true})}
 cast(table);settings.forEach(cast)
 let chairs=[],model=-1,finish=-1,oldLength=180,oldShape=0,dirty=true,lastShadow=''

 let current=[],from=[],key='',start=0,appearing=false
 const project=new T.Vector3()
 const profiles=['sajdam','klassik','vertikal','gorizontal','ingolf']
 const rack=profiles.map((model,j)=>{
  const c=chair(scene,{model,mat:stain,seed:j+3})
  cast(c);c.visible=false
  return c
 })
 const contact=group(scene)
 shade(contact,.92,.78,0,0,.33)
 for(const x of [-.189,.189])for(const z of [-.189,.189])shade(contact,.184,.174,x,z,.87)
 contact.visible=false
 let focus=-1,changed=0
 return function draw(s,yaw,pitch,now,animate,close){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return false
  const L=s.length/100,aspect=w/h
  const dpr=Math.min(devicePixelRatio,2,Math.sqrt(1500000/w/h))
  if(Math.abs(canvas.width-w*dpr)>1||Math.abs(canvas.height-h*dpr)>1){
   R.setPixelRatio(dpr);R.setSize(w,h,false)
  }
  if(s.color!==finish){
   finish=s.color;stain.color.set(finish===1?'#ffdab0':finishes[finish])
   stain.map=[1,3].includes(finish)?lumber:null
   stain.roughness=finish===0?.29:.46;stain.needsUpdate=true
  }
  table.visible=!close
  contact.visible=close
  if(close){
   if(focus!==s.back){focus=s.back;changed=now}
   const t=animate?ease(now-changed,0,420):1
   for(const g of [...chairs,...settings,...shadows])g.visible=false
   for(let j=0;j<rack.length;j++){
    const c=rack[j]
    c.visible=j===focus
    c.rotation.y=(1-t)*.65
   }
   camera.position.set(Math.sin(yaw)*6,.46+Math.sin(pitch)*6,Math.cos(yaw)*6)
   camera.lookAt(0,.465,0)
   const H=Math.max(.624,.62/aspect)
   camera.left=-H*aspect;camera.right=H*aspect;camera.top=H;camera.bottom=-H
   camera.updateProjectionMatrix()
   lastShadow='';R.shadowMap.needsUpdate=true
   R.render(scene,camera)
   return t<1
  }
  if(focus!==-1){rack[focus].visible=false;focus=-1}
  if(model!==s.back){
   model=s.back
   for(const c of chairs)scene.remove(c)
   chairs=settings.map(()=>{const q=chair(scene,{model:profiles[model],mat:stain,seed:3});cast(q);return q})
   dirty=true
  }
  if(oldLength!==s.length||s.shape!==oldShape||dirty){
   if(oldShape===0)surface.geometry.dispose()
   surface.geometry=topGeo(L,s.shape)
   const dx=L/2-(s.shape?.145:.254),dz=s.shape?.327:.247
   for(const {frame,sx,sz} of tableLegs)frame.position.set(dx*sx,0,dz*sz)
   apron.forEach((g,i)=>{
    const dir=i<2?-1:1
    if(i%2){g.position.x=dir*(dx-.036);g.scale.z=dz/.255}
    else{g.scale.x=dx*2-.072;g.position.z=dir*(dz-.02)}
   })
   floorBlur.scale.x=L*1.6;oldShape=s.shape;oldLength=s.length
   dirty=true
  }
  const pts=places(s)
  if(key!==s.n){
   from=current.slice();start=now;key=s.n;appearing=animate
  }
  const elapsed=now-start
  const t=appearing&&animate?ease(elapsed,0,700):1
  if(t===1)appearing=false
  current=pts.map((q,i)=>{
   const prev=from[i],match=prev&&q.dz===prev.dz&&q.dx===prev.dx
   const k=!match?ease(t,.035*(i%4),.84):t
   const x=(q.x+(1-k)*(match?prev.x-q.x:q.dx*64))*.01
   const z=(q.z+(1-k)*(match?prev.z-q.z:q.dz*64))*.01
   const turn=q.angle+(match?0:(1-k)*.14)
   for(const obj of [chairs[i],shadows[i]]){
    obj.visible=k>.005;obj.position.set(x,0,z);obj.rotation.y=turn
    const scale=match?1:ease(k,0,.42)
    obj.scale.set(scale,scale,scale)
   }
   const dish=settings[i],f=match?1:ease(t,.21+.026*i,.94)
   dish.visible=f>.01
   dish.position.set((match?prev.px*(1-k)+q.px*k:q.px)/100,.761+(1-f)*.175,(match?prev.pz*(1-k)+q.pz*k:q.pz)/100)
   dish.rotation.y=q.angle;dish.scale.setScalar(f)
   return q
  })
  for(let i=pts.length;i<8;i++)chairs[i].visible=settings[i].visible=shadows[i].visible=false
  const shadowKey=[s.n,s.length,s.shape,model,t].join()
  if(dirty||lastShadow!==shadowKey){R.shadowMap.needsUpdate=true;dirty=false;lastShadow=shadowKey}
  const a=Math.cos(pitch)*7
  camera.position.set(Math.sin(yaw)*a,.46+Math.sin(pitch)*7,Math.cos(yaw)*a)
  camera.up.set(0,1,0);camera.lookAt(0,.46,0);camera.updateMatrixWorld()
  // Fit the actual occupied seats. A rotated rectangular bounding box leaves too much empty space.
  let mx=0,my=0
  function include(x,y,z){
   project.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
   mx=Math.max(mx,Math.abs(project.x));my=Math.max(my,Math.abs(project.y))
  }
  for(const q of pts)for(const u of [-.21,.21])for(const v of [-.21,.21]){
   include(q.x/100+u,0,q.z/100+v)
   include(q.x/100+u,.93,q.z/100+v)
  }
  for(const x of [-L/2,L/2])for(const z of [-.45,.45])include(x,.76,z)
  const H=Math.max(my*1.19,mx/aspect*1.114)
  camera.left=-H*aspect;camera.right=H*aspect;camera.top=H*.98;camera.bottom=-H*1.02
  camera.updateProjectionMatrix()
  R.render(scene,camera)
  return t<1
 }
}
