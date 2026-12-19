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

export function mount(el,onMove){
 const {root,mat,flat,tex,shadow,group,obj,box,cameraAt,redraw,camera}=stage(el,true)
 const wood=tex(512,256,timber),weave=tex(192,192,textile)
 const oak=mat(0xc9a886,{map:wood}),navy=mat(0x546781,{map:weave}),cocoa=mat(0xbfaa90,{map:weave}),sand=mat(0xe4cfb1,{map:weave})
 const upholstery=[navy,mat(0xdac6af,{map:weave})]
 const black=0x241e1a,buttons=new T.SphereGeometry(1,8,6)
 const house=group(root),glow=group(root),beds=[group(root),group(root)],cab=group(root)
 function pillow(group,x,y,z,w,h,color,rz){
  let g=box(group,color,x,y,z,w,h,15,7)
  g.rotation.x=-.26;g.rotation.z=rz
 }
 beds.forEach((g,model)=>{
  let w=model?205:335,d=model?95:180,col=upholstery[model]
  g.traverse(o=>o.userData.drag=0)
  function block(x,W,D,n){
   for(const a of [-1,1])for(const b of [-1,1])box(g,black,x+a*(W/2-9),4,b*(D/2-10)+(D-d)/2,11,8,10,1)
   box(g,model?cocoa:sand,x,20,(D-d)/2,W-.6,28,D-1,4)
   shadow(g,x,.45,(D-d)/2,1.42*W,1.35*D,.62)
   for(let j=0;j<n;j++){
    const span=W/n,xx=x+(j-(n-1)/2)*span
    box(g,col,xx,40,(D-d)/2+12,span-.85,17,D-25,8)
    const b=box(g,col,xx,65-model*6,17-d/2,span-.8,model?41:56,25,9)
    b.rotation.x=-.14
    if(!model){
     for(let q=0;q<2;q++){
      const dz=q?8:0,dx=xx+span*(q?.2:-.2)
      const knot=obj(g,buttons,0x29354a,dx,48.3,D*.5-d*.5+dz-3)
      knot.scale.set(1.3,.65,1.3)
      const deep=obj(g,buttons,0x273342,dx,66,29.3-d/2);deep.scale.set(1.6,1.6,1)
     }
    }
   }
  }
  if(!model){
   block(-128.5,78,180,1);block(-6,167,94,2);block(122.5,90,153,1)
   box(g,navy,-158,51,-8,17,26,155,8)
   box(g,navy,155,66,-16,23,53,129,9)
   pillow(g,-121,65,-42,47,38,sand,.12);pillow(g,-105,60,-27,34,26,navy,-.18)
   pillow(g,82,63,-44,44,36,sand,-.15);pillow(g,117,64,-33,34,34,cocoa,.16)
  }else{
   block(0,205,95,1);box(g,cocoa,-95,54,1,13,39,92,6);box(g,cocoa,95,54,1,13,39,92,6)
   pillow(g,-56,60,1,44,31,cocoa,.17)
  }
 })
 box(cab,0x392c22,0,110,-2,170,220,54,1.6)
 for(let j=0;j<2;j++){
  const x=j*84.2-42.1
  box(cab,0x171719,x,110,26,84.2,215,3)
  for(let n=0;n<5;n++)box(cab,oak,x,(n+.5)*42.5+4,27.8,81.1,36.6,1.4,.48)
 }
 shadow(cab,0,.4,5,220,103,.65)

 const plank=tex(768,768,(c,w,h)=>{
  c.fillStyle='#be9874';c.fillRect(0,0,w,h)
  for(let i=0;i<36;i++)for(let j=-1;j<5;j++){
   let x=197*j+i*67%192,y=21.4*i
   c.drawImage(wood.image,x,y,196,20.8)
   c.fillStyle='rgba(114,72,37,'+(Math.sin(i*129+j*83)+1)*.059+')';c.fillRect(x,y,196,21)
  }
 })
 const paintMat=mat(0xe4ded3),sky=flat(0xe1f2ff),trim=0xf5ebd8
 const green=tex(256,96,(c,w,h)=>{
  c.fillStyle='#cbef70';c.fillRect(0,0,w,h);c.lineWidth=7;c.strokeStyle='#c0df57'
  for(let i=-100;i<280;i+=24){c.beginPath();c.moveTo(i,0);c.lineTo(i+96,h);c.stroke()}
 })
 function build(w,d){
  house.clear();let ceiling=237,x=-w/2,z=-d/2
  box(house,0xb38a5f,0,-9,0,w+13,14,d+13,0,false)
  box(house,mat(0xfff5e4,{map:plank}),0,-1.2,0,w,2.4,d,0,true)
  box(house,paintMat,0,ceiling/2,z-4,w+15,ceiling,8,0,false)
  box(house,trim,0,6,z+1,w,12,2,0,false)
  for(let dir of [-1,1]){
   const x0=dir*w*.344,fw=Math.min(65,w*.18)
   box(house,0x614738,x0,150,z+1.6,fw,84,3,0,false)
   box(house,0xfffcf4,x0,150,z+3.3,fw-3,81,1,0,false)
   box(house,dir>0?0xc0ad8e:0x9aaca1,x0,150,z+4,fw*.75,64,.6,0,false)
   box(house,dir>0?0xb65f32:0x384f64,x0,139,z+4.4,fw*.72,33,.6,0,false)
  }
  box(house,paintMat,x-4,ceiling/2,0,8,ceiling,d,0,false)
  box(house,trim,x,6,0,4,12,d,0,false)
  let length=d*.61
  box(house,sky,x+1,136,0,4,151,length,0,false)
  for(let pos of [-.5,0,.5])box(house,trim,x+5,136,pos*length,8,160,6,0,false)
  for(let yy of [59,177,214])box(house,trim,x+6,yy,0,yy===59?16:6,5,length+10,0,false)
  for(let zz of [-1,1]){
   let zc=zz*(length/2+7)
   for(let j=-2;j<3;j++)box(house,j%2?0xb3b4a1:0xcac9b6,x+10+(j%2)*2,116,zc+4*j,7,217,5,0,false)
  }


  box(house,0xf2e5ce,0,1.4,d/2,w,3,2,0,false)
  box(house,0xf2e5ce,w/2,1.4,0,2,3,d,0,false)
 }
 cab.traverse(o=>{if(o.isMesh&&o.material.isMeshStandardMaterial){
   const full=o.material,fade=o.material.clone()
   fade.transparent=true;fade.opacity=.18;fade.depthWrite=false
   o.userData.full=full;o.userData.fade=fade
 }})
 const warning=flat(0xea5135,null,.8),arrow=flat(0x244136)
 let prev='',data,rotation=26,near=false
 function cameraPose(){
  const {w,d,a}=data
  cameraAt(rotation,near?66:42,[...corners(-w/2,-13,-d/2,w,8,d),...corners(-w/2-8,0,-d/2-8,w+16,237,8),...corners(-w/2-8,0,-d/2,8,237,d),...corners(-w/2,0,-d/2,Math.max(a,w),95,d)],1.08)
 }
 function update(m){
  data=m
  const {w,d,a,b,h,x,y,xx,yy,apart,g,overlap,i,flip}=m
  near=!!h&&!flip
  if(prev!==w+','+d){build(w,d);prev=w+','+d}
  beds.forEach((obj,j)=>{obj.visible=j===i;obj.position.set(x+a/2-w/2,0,y+b/2-d/2);obj.rotation.y=flip?pi:0})
  cab.traverse(o=>{if(o.userData.full){o.material=near?o.userData.fade:o.userData.full;o.castShadow=!near}})
  cab.visible=!!h;cab.position.set(xx+85-w/2,0,yy+29-d/2);cab.rotation.y=flip?0:pi
  glow.clear()
  if(!apart&&g>0){
   const z=(flip?h:b)+g/2-d/2
   box(glow,flat(0xffffff,green),0,.53,z,w-1,.16,g,0,false)
   if(g>26){
    const len=Math.max(10,g-12),x0=0
    box(glow,arrow,x0,.95,z,1.35,.2,len,0,false)
    for(let i of [-1,1])for(let n of [-1,1])box(glow,arrow,x0+3*i,1,z+n*(len/2-3),1.5,.4,10,0,false).rotation.y=-i*n*pi/4
   }
  }
  if(!i){
    const zz=(flip?y:y+b)-d/2
    for(let j=0;j<a;j+=10)box(glow,g<0?warning:arrow,x+j+2.5-w/2,1.15,zz,5,.35,1.4,0,false)
    for(let zz1=0;zz1<b;zz1+=10)box(glow,arrow,x+(flip?0:a)-w/2,1.15,zz1+2.5+y-d/2,1.3,.35,5,0,false)
  }
  if(g<0&&!apart)box(glow,warning,Math.max(x,xx)-w/2+overlap/2,48,Math.max(y,yy)-d/2-g/2,overlap,96,-g,0,false)
  if(a>w)box(glow,warning,w/2+(a-w)/2,53,y+b/2-d/2,a-w,106,b,0,false)
  cameraPose();redraw()
 }
 const ray=new T.Raycaster(),floor=new T.Plane(new V(0,1,0),0)
 function point(e){
  const r=el.getBoundingClientRect()
  ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera)
  return ray.ray.intersectPlane(floor,new V()).x
 }
 let drag=null
 el.onpointerdown=e=>{
  if(!data)return
  let x=point(e),arr=[beds[data.i],...(data.h?[cab]:[])]
  const hit=ray.intersectObjects(arr,true).find(r=>(!r.object.material.transparent||r.object.userData.full))
  if(!hit)return
  let root=hit.object;while(root.parent!==cab&&root.parent!==arr[0]&&root.parent)root=root.parent
  const i=root.parent===cab?1:0
  drag={i,dx:x-data.items[i][0]};el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{if(!drag)return
  let remaining=data.w-data.items[drag.i][2]
  if(remaining>0)onMove(drag.i,(point(e)-drag.dx)/remaining)
 }
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=()=>drag=null
 return {update,angle:t=>{rotation=t;cameraPose();redraw()}}
}
