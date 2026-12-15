import * as T from './three.module.min.js'
const mount=document.querySelector('#island'),scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,1,-1,.1,30)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
const group=new T.Group();scene.add(group)
const make=(geometry,material,x,y,z,parent=group)=>{
 const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj
}
const box=(x,y,z,w,h,d,m,parent)=>make(new T.BoxGeometry(w,h,d),m,x,y,z,parent)
const cyl=(x,y,z,r,h,m,parent)=>make(new T.CylinderGeometry(r,r,h,40),m,x,y,z,parent)
const mat=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const env=canvas(1024,512,(c,w,h)=>{
 c.fillStyle='#322a22';c.fillRect(0,0,w,h)
 for(const [x,y,a,b,color] of [[0,0,1024,175,'#c7c0b9'],[0,360,1024,155,'#615043'],[30,115,180,210,'white'],[235,115,80,210,'white'],[480,60,75,260,'#ddd4b8'],[680,110,220,210,'#fffaf1'],[736,100,10,230,'#494741'],[805,100,8,230,'#494741']]){
 c.fillStyle=color;c.fillRect(x,y,a,b)}
});env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=.64
const wood=mat(0x935d3d),edge=mat(0x67432a),black=mat(0x211c19),inside=mat(0xb3895e),brass=mat(0xc4935a,.23,.88),chrome=mat(0xdcc8ab,.12,.95),sink=mat(0x35312e,.3,.45),stone=mat(0xf0e9d8,.33)
const grain=await new T.TextureLoader().loadAsync('img/oak.webp')
grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=4
wood.map=grain;inside.map=grain
let seed=17
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const marble=canvas(1024,512,(c,w,h)=>{
 c.fillStyle='#fffef9';c.fillRect(0,0,w,h)
 for(let j=0;j<90;j++){const x=rand()*1800-500
 c.beginPath();c.moveTo(x,0);let dx=0
 for(let y=0;y<=h;y+=5){dx+=rand()*14-7;c.lineTo(x+y*.78+dx,y)}
 c.strokeStyle='rgba(113,92,69,'+(rand()*.18)+')';c.lineWidth=rand()*2.2;c.stroke()}
})
stone.map=marble
box(0,.086,0,2.38,.16,.91,black)
box(0,.55,-.03,2.53,.81,1,black)
const drawer=new T.Group();group.add(drawer)
for(let i=0;i<3;i++){
 const x=(i-1)*.84
 if(i===2){
  box(x,.547,.495,.83,.803,.062,wood)
  for(let j=0;j<24;j++)box(x-.398+j*.0346,.547,.535,.022,.801,.032,wood)
 }else{
 for(let k=0;k<3;k++){
  const y=.28+k*.27,parent=(i===1&&k===2)?drawer:group
  box(x,y,.505,.83,.255,.07,wood,parent)
  box(x,y+.077,.555,.33,.011,.033,brass,parent)
  box(x,y+.085,.539,.34,.012,.008,edge,parent)
 }}
}
for(const s of [-1,1]){
 box(1.286*s,.55,-.005,.047,.815,1.076,wood)
 for(let i=0;i<32;i++)box(1.311*s,.55,-.519+i*.033,.028,.815,.021,wood)
}
box(0,.712,.09,.78,.031,.75,inside,drawer)
for(const x of [-1.22,-1.05,-.86,-.68,-.46])box(x+.84,.8,.095,.017,.155,.75,inside,drawer)
box(0,.8,-.275,.78,.15,.018,inside,drawer)
for(let i=0;i<4;i++){
 let x=-.305+i*.191
 for(let j=0;j<2;j++){
 const m=j?chrome:brass
 box(x+j*.024,.75+j*.014,.157,.028,.013,.32,m,drawer)
 const spoon=make(new T.SphereGeometry(.052,20,12),m,x+j*.024,.75+j*.014,-.056,drawer);spoon.scale.set(1,.24,1.7)
 }}
// Sink opening and surround
box(.285,.995,-.013,2.13,.084,1.166,stone)
box(-1.2375,.995,-.013,.225,.084,1.166,stone)
box(-.6725,.995,-.465,.905,.084,.262,stone)
box(-.6725,.995,.459,.905,.084,.222,stone)
box(-.6725,.949,.007,.93,.01,.694,sink)
box(-.6725,.956,.007,.84,.06,.61,black)
for(const z of [-.333,.347])box(-.6725,.994,z,.915,.085,.014,sink)
for(const x of [-1.125,-.22])box(x,.994,.007,.014,.085,.69,sink)
const bend=new T.CurvePath(),v=(y,z)=>new T.Vector3(-.72,y,z)
bend.add(new T.LineCurve3(v(1.03,-.456),v(1.421,-.456)))
bend.add(new T.CubicBezierCurve3(v(1.421,-.456),v(1.75,-.456),v(1.75,-.038),v(1.421,-.038)))
make(new T.TubeGeometry(bend,64,.021,18),chrome,0,0,0)
cyl(-.72,1.136,-.456,.038,.2,brass);cyl(-.72,1.395,-.038,.029,.085,chrome)
cyl(-.648,1.181,-.456,.011,.148,chrome)
box(-.68,1.122,-.456,.08,.019,.02,chrome)
// Turned ceramics and fruit
function lathe(x,z,points,m){
 return make(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),52),m,x,1.036,z)
}
const pottery=mat(0x48342a),cream=mat(0xffefd7)
lathe(.85,-.26,[[.001,0],[.112,0],[.153,.14],[.145,.23],[.067,.31],[.05,.41],[.039,.41],[.04,.30]],pottery)
for(let j=0;j<5;j++){
 const x=.85+rand()*.53-.25,y=1.67+rand()*.34,z=-.26+rand()*.32-.16
 const branch=new T.QuadraticBezierCurve3(new T.Vector3(.85,1.34,-.26),new T.Vector3(.84,1.58,-.26),new T.Vector3(x,y,z))
 make(new T.TubeGeometry(branch,10,.003,6),edge,0,0,0)
 for(let i=0;i<9;i++){
 const pos=branch.getPoint(.31+i*.086),ang=i*2.39
 const leaf=make(new T.SphereGeometry(1,10,6),mat(i%2?0x61714a:0x39462c),pos.x+.047*Math.cos(ang),pos.y+.038,pos.z+.047*Math.sin(ang))
 leaf.scale.set(.026,.085,.008);leaf.rotation.order='YXZ';leaf.rotation.y=1.57-ang;leaf.rotation.x=.96
 }}
lathe(.39,.202,[[.001,.001],[.09,0],[.18,.047],[.236,.134],[.224,.134],[.169,.059],[.001,.009]],cream)
for(let j=0;j<4;j++)make(new T.SphereGeometry(.078,24,16),mat(j%2?0xb28129:0xc6a544),.39+Math.cos(j*2.1)*.087,j===3?1.235:1.159,.202+Math.sin(j*2.1)*.087)
const light=new T.DirectionalLight(0xfff3df,2.2);light.position.set(-4,7,3);scene.add(light,new T.HemisphereLight(0xfff4e3,0x806854,1.05))
const shade=canvas(256,256,(c,w,h)=>{
 const gr=c.createRadialGradient(128,128,0,128,128,126);gr.addColorStop(0,'#1c0c06bb');gr.addColorStop(.64,'#21160b50');gr.addColorStop(1,'#21160b00');c.fillStyle=gr;c.fillRect(0,0,w,h)
})
function shadow(x,y,z,w,d,opacity){
 const s=make(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,opacity,depthWrite:false}),x,y,z);s.rotation.x=-Math.PI/2
}
shadow(.1,-.04,0,3.7,1.77,.65);shadow(.85,1.039,-.26,.55,.49,.8);shadow(.39,1.039,.202,.64,.59,.65)
const frame=()=>{
 const {angle,open,lift,color}=window.islandState
 group.rotation.y=angle
 drawer.position.z=open*.69
 wood.color.set(color)
 camera.position.set(0,1.03+lift,7);camera.lookAt(0,.83,0)
 renderer.render(scene,camera)
}
function resize(){
 const w=mount.clientWidth,h=mount.clientHeight
 const span=Math.max(3.55,2.48*w/h);camera.left=-span/2;camera.right=span/2;camera.top=span*h/w/2;camera.bottom=-camera.top
 camera.updateProjectionMatrix();renderer.setSize(w,h);frame()
}
mount.append(renderer.domElement);resize();mount.classList.add('rendered');window.paintIsland=frame;new ResizeObserver(resize).observe(mount)