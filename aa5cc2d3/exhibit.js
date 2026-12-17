import * as T from './three.module.min.js'
const pi=Math.PI,u=t=>Math.max(0,Math.min(1,t)),f=(x,a,b)=>{let v=u((x-a)/(b-a));return v*v*(3-2*v)},mix=(a,b,t)=>a+(b-a)*t
function setup(canvas){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.025,250)
 const cube=new T.BoxGeometry(),flat=new T.PlaneGeometry()
 const node=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 function item(p,g,m,x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
 }
 const box=(p,m,w,h,d,x,y,z)=>item(p,cube,m,x,y,z,w,h,d)
 const rect=(p,m,w,h,x,y,z)=>item(p,flat,m,x,y,z,w,h)
 const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.72,...opts})
 const plain=(color,opts={})=>new T.MeshBasicMaterial({color,...opts})
 function texture(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const shadow=plain(0xffffff,{transparent:true,opacity:.63,depthWrite:false,map:texture(256,256,(c,w,h)=>{
  const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#1e140d');g.addColorStop(.45,'#1e140d8c');g.addColorStop(1,'#1e140d00');c.fillStyle=g;c.fillRect(0,0,w,h)
 })})
 const sun=new T.DirectionalLight('#fff0d9',2.24),sky=new T.HemisphereLight('#fff8eb','#ad9a81',1.64)
 sun.position.set(-4,6,3);scene.add(sun,sky)
 let width,height
 function draw(w,h,cx=.5,cy=.5){
  if(w!==width||h!==height){
   width=w;height=h;r.setPixelRatio(Math.min(1.7,devicePixelRatio||1,Math.sqrt(2350000/(w*h))));r.setSize(w,h,false)
  }
  camera.aspect=w/h;camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]=1-2*cx;camera.projectionMatrix.elements[9]=cy*2-1;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  r.render(scene,camera)
 }
 return {node,item,box,rect,mat,plain,texture,shadow,sun,sky,draw,scene,camera}
}

export function mount(canvas){
 const {node,item,box,rect,mat,plain,texture,shadow,sun,sky,draw,scene,camera}=setup(canvas)
 const model=node(scene),hardware=mat('#a29a8e',{metalness:.37,roughness:.34}),dark=mat('#3f332b')
 const ivory=mat('#f1ead7'),wall=mat('#b8a790'),charcoal=mat('#20211f')
 const birch=texture(512,512,(g,w,h)=>{
  g.fillStyle='#efe5d2';g.fillRect(0,0,w,h)
  for(let n=0;n<680;n++){
   const x=Math.random()*w;g.strokeStyle='rgba(100,77,44,'+Math.random()*.057+')';g.lineWidth=.25+Math.random()*1.8
   g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x-3,175,x+3,395,x-2,h);g.stroke()
  }
 })
 const veneer=mat('#fbf8f2',{map:birch}),edge=mat('#d7c6a9')
 const H=2.44,W=1.08,D=.485
 const back=box(model,wall,W-.035,H-.08,.018,0,H/2+.03,-D/2)
 const ao=plain('#ffffff',{transparent:true,depthWrite:false,map:texture(256,128,(c,w,h)=>{
  for(let k=0;k<2;k++){
   let g=c.createLinearGradient(0,0,k?w:0,k?0:h);g.addColorStop(0,k?'#34240b77':'#2113009c');g.addColorStop(.38,'#4e291200');g.addColorStop(.86,'#44291410');g.addColorStop(1,'#29180672');c.fillStyle=g;c.fillRect(0,0,w,h)
  }
 })})
 const screw=new T.CylinderGeometry(.009,.009,.014,14),panels=[],shelves=[],pivots=[]
 const floor=rect(model,shadow,2.4,1.3,0,-.008,.01);floor.rotation.x=-pi/2
 for(let sign of [-1,1]){
  const panel=node(model,sign*(W/2-.012),0,0);panels.push({sign,panel})
  box(panel,veneer,.024,H,D,0,H/2,0);box(panel,edge,.024,H,.004,0,H/2,D/2)
  for(let y=.26;y<1.98;y+=.18)for(let z of [-.161,.161]){
   item(panel,screw,hardware,-sign*.009,y,z).rotation.z=pi/2
  }
  const pivot=node(panel,sign*.007,.08,D/2+.018);pivots.push({pivot,sign})
  const cx=-sign*(W/4-.005)
  box(pivot,veneer,W/2-.007,1.836,.022,cx,.922,0)
  box(pivot,charcoal,.012,.874,.036,-sign*.512,.63,.03)
  for(let y of [.13,.89,1.72]){
   box(pivot,hardware,.084,.043,.018,-sign*.059,y,-.021)
   box(pivot,dark,.027,.014,.021,-sign*.022,y,-.028)
  }
  box(panel,veneer,W/2-.008,.49,.024,-sign*(W/4-.011),2.19,D/2+.019)
 }
 const offsets=[.072,.26,.45,.64,.83,1.02,1.21,1.42,1.66,1.928,2.426]
 offsets.forEach((y,i)=>{
  const o=node(model,0,y,0);shelves.push(o)
  box(o,ivory,W-.049,.024,D-.022,0,0,.002)
  box(o,edge,W-.049,.022,.003,0,0,D/2-.008)
  if(i<10){const h=offsets[i+1]-y;rect(o,ao,W-.05,h,0,h/2,-D/2+.012)}
 })
 const toe=box(model,dark,W-.052,.061,D-.08,0,.03,0)
 const scale=texture(96,1536,(g,w,h)=>{
  g.fillStyle='#e2aa3e';g.fillRect(0,0,w,h);g.fillStyle='#32281c'
  g.font='bold 30px monospace';g.textAlign='right'
  for(let i=0;i<244;i++){
   const y=h-i*h/244;g.fillRect(0,y,i%10===0?36:i%5===0?25:13,2)
   if(i%20===0)g.fillText(i+'',91,y+11)
  }
 })
 const tape=rect(model,plain('#ffffff',{map:scale,side:T.DoubleSide}),.123,H,-.812,H/2,.27)
 sky.intensity=1.32;sun.position.set(-5,7,3);sun.intensity=2.12
 return (p,w,h)=>{
  const mob=w<841,frame=f(p,0,.28),set=f(p,.2,.56),door=f(p,.5,.75),open=f(p,.716,.888)
  for(const {panel,sign} of panels)panel.position.x=sign*(W/2-.012+(1-frame)*.295)
  pivots.forEach(({pivot,sign},n)=>{
   pivot.rotation.y=sign*(1.64*(1-door)+1.81*open)
   pivot.position.z=D/2+.018+(1-door)*.28
   pivot.visible=p>.47
   pivot.scale.y=f(p,.47,.59)
  })
  shelves.forEach((o,i)=>{
   const q=f(p,.134+i*.018,.346+i*.021)
   o.position.z=(1-q)*(.57+.14*(i%2));o.visible=i===0||i>8||p>.13+i*.016
   if(o.visible&&i>0&&i<9)o.scale.x=.08+.92*f(p,.13+i*.016,.208+i*.016)
   if(o.children[2])o.children[2].visible=q>.987
  })
  tape.visible=p<.41;tape.position.x=-.997-.33*f(p,.22,.41)
  tape.scale.y=1-f(p,.25,.41);tape.position.y=H/2*tape.scale.y
  const phi=mix(.56,-.54,f(p,0,.635))+.57*open,theta=mix(.237,.034,door)
  const d=Math.max(2.84/(mob?.306:.567),3.7/(w/h))
  camera.position.set(d*Math.sin(phi),1.25+d*Math.sin(theta),d*Math.cos(phi))
  camera.lookAt(0,1.22,.11)
  draw(w,h,mob?.52:.677,mob?.53:.475)
 }
}
