import * as T from './three.module.min.js'
const host=document.querySelector('#stage'),canvas=document.querySelector('#home')
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
r.setPixelRatio(Math.min(1.7,devicePixelRatio))
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.OrthographicCamera(-6,6,4,-4,.1,85)
const sky=new T.HemisphereLight(0xfffaf0,0x948679,1.67),sun=new T.DirectionalLight(0xfff1de,2.38)
sun.position.set(3.1,10,5.6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-6,top:6,near:.1,far:29})
sun.shadow.normalBias=.009;sun.shadow.bias=-.00022;sun.shadow.radius=3
scene.add(sky,sun)
const tex=await new T.TextureLoader().loadAsync('img/oak.webp');tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
function mat(c,map=null){return new T.MeshStandardMaterial({color:c,map,roughness:.72})}
const floorMap=tex.clone();floorMap.center.set(.5,.5);floorMap.rotation=Math.PI/2;floorMap.repeat.set(.33,1);floorMap.needsUpdate=true
const oak=mat(0xc49365,tex),tone=mat(0xe6d7bd),wood=mat(0xac805b,tex),wall=mat(0xfff9ea),plank=mat(0xddc09e,floorMap),ivory=mat(0xf4eee2),ink=mat(0x192331),blue=mat(0x364c63),brass=mat(0xba823f),bronze=mat(0x674529),steel=mat(0xb3bbc2),shade=mat(0x55585a),green=mat(0x44593b),clay=mat(0xa85932),linen=mat(0xb1b5b4),velvet=mat(0x889891),glass=mat(0xa6c0cd),honey=mat(0xffb951)
const glow=new T.MeshBasicMaterial({color:0xffebae}),bulb=new T.MeshBasicMaterial({color:0xfff1cf})
const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,32),round=new T.SphereGeometry(1,20,14)
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function mesh(g,geo,m,x,y,z,w,h,d){
 const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;g.add(o);return o
}
const box=(g,m,x,y,z,w,h,d)=>mesh(g,cube,m,x,y,z,w,h,d)
const cyl=(g,m,x,y,z,rad,h)=>mesh(g,cylinder,m,x,y,z,rad,h,rad)
const ball=(g,m,x,y,z,w,h,d)=>mesh(g,round,m,x,y,z,w,h,d)
function ring(g,m,x,y,z,rad,tube,arc=Math.PI*2){
 return mesh(g,new T.TorusGeometry(rad,tube,9,32,arc),m,x,y,z,1,1,1)
}
function plant(g,x,y,z,k){
 const pot=group(g,x,y,z);pot.scale.setScalar(k)
 cyl(pot,ivory,0,.13,0,.14,.26);cyl(pot,bronze,0,.26,0,.127,.006)
 for(let i=0;i<13;i++){
 const a=i*2.39,b=group(pot,0,.26,0);b.rotation.y=a;b.rotation.z=.2+(i%5)*.24
 ball(b,i%3?green:velvet,0,.22+i%4*.04,0,.062,.28+i%4*.04,.028)
 }
}
function books(g,x,y,z){
 for(let i=0;i<5;i++){
 const h=.21+i%3*.045
 box(g,[ivory,blue,clay,linen,ivory][i],x+.061*i,y+h/2,z,.058,h,.165)
 box(g,brass,x+.061*i,y+h*.68,z+.085,.05,.01,.004)
 }}
const root=group(scene),rooms=[],furniture=[],lights=[],slabs=[]
const W=[2.92,4.4,3.24],X=[-3.66,0,3.82],Z=[-1.42,-2.14,-1.7],D=[3.03,4.28,3.45]
function base(i){
 const g=group(root,X[i],0,Z[i]);rooms.push(g)
 const w=W[i],d=D[i]
 box(g,ivory,0,-.17,d/2,w,.27,d)
 box(g,bronze,0,-.04,d/2,w-.015,.035,d-.015)
 for(let j=0;j<14;j++){
  const p=box(g,plank,0,-.015,d*(j+.5)/14,w-.01,.033,d/14-.008);p.receiveShadow=true
 }
 box(g,wall,0,1.36,-.045,w,2.72,.13)
 box(g,whiteCap,0,2.73,-.05,w+.012,.045,.15)
 box(g,ivory,0,.06,.025,w,.12,.04)
 const depth=i===0?d:i===1?1.52:1.04
 box(g,wall,-w/2+.065,1.36,depth/2,.13,2.72,depth)
 box(g,whiteCap,-w/2+.065,2.73,depth/2,.14,.045,depth)
 if(i===2)box(g,wall,w/2-.035,1.36,.41,.09,2.72,.85)
 const lamp=new T.PointLight(0xffbd73,0,4,.9);lamp.position.set(.03,1.79,1.25);lights.push(lamp);g.add(lamp)
 const f=group(g,0,0,.045);furniture.push(f)
 const overlay=box(g,new T.MeshBasicMaterial({color:0x172b46,transparent:true,opacity:.08}),0,.01,d/2,w,.006,d);overlay.castShadow=false;slabs.push(overlay)
 return f
}
const whiteCap=mat(0xf2eee6)
const hall=base(0),kit=base(1),closet=base(2)
function pulls(g,x,y,z,h=.46){box(g,brass,x,y,z,.022,h,.04)}
// Entry bench, inset mirror and floating console
box(hall,oak,-.93,1.25,.32,.72,2.48,.61)
box(hall,tone,-.93,1.26,.643,.7,2.43,.04);pulls(hall,-.65,1.14,.68,.8)
for(let i=0;i<17;i++)box(hall,wood,-.52+i*.054,1.27,.05,.039,2.46,.06)
box(hall,oak,-.07,.23,.33,.98,.44,.62)
box(hall,blue,-.07,.48,.34,.96,.095,.59)
box(hall,tone,-.07,.26,.655,.93,.29,.03)
for(let i=0;i<3;i++){cyl(hall,ink,-.35+.3*i,1.76,.135,.04,.055).rotation.x=Math.PI/2}
box(hall,oak,.88,.84,.285,1,.19,.52)
box(hall,wood,.88,.95,.28,1.04,.045,.56)
const mir=cyl(hall,glass,.88,1.68,.083,.446,.033);mir.rotation.x=Math.PI/2
ring(hall,brass,.88,1.68,.109,.452,.024)
for(const [x,h] of [[.765,.56],[.834,.42]])box(hall,ivory,x,1.74,.106,.022,h,.005).rotation.z=-.49

plant(hall,1.21,.98,.22,.52)
const key=group(hall,.72,.984,.41)
ring(key,brass,0,0,0,.061,.012).rotation.x=Math.PI/2
box(key,brass,.114,0,0,.14,.023,.034);box(key,brass,.165,0,.033,.026,.023,.046)
box(key,blue,-.09,.01,0,.11,.025,.089)
box(hall,linen,.03,.015,1.83,1.48,.023,1.04)
for(let i=0;i<5;i++)box(hall,ivory,.03,.03,1.44+.18*i,1.46,.008,.022)
plant(hall,-.98,0,2.33,1.53)
// Kitchen elevation
box(kit,shade,.03,.442,.34,4.08,.82,.63)
box(kit,wood,-1.715,1.26,.345,.69,2.5,.69)
for(let j=0;j<2;j++)box(kit,oak,-1.715,j?.475:1.73,.707,.675,j?.87:1.55,.04)
pulls(kit,-1.46,1.26,.75,.49)
const drawer=group(kit,-.126,.64,.65)
box(drawer,wood,0,0,-.26,.75,.21,.53);box(drawer,ivory,0,.11,-.26,.66,.01,.4)
for(let k=0;k<4;k++)box(drawer,bronze,-.24+k*.16,.135,-.26,.012,.06,.4)
box(drawer,oak,0,0,.045,.8,.265,.045)
for(let j=0;j<4;j++){
 const x=-.964+j*.838
 if(j===2){
 box(kit,ink,x,.475,.688,.824,.665,.06);box(kit,shade,x,.445,.721,.69,.36,.01)
 box(kit,steel,x,.688,.74,.58,.03,.044)
 for(let h of [-.25,.25])cyl(kit,steel,x+h,.757,.727,.033,.023).rotation.x=Math.PI/2
 }else if(j===1)box(kit,oak,x,.305,.692,.805,.38,.04)
 else box(kit,oak,x,.474,.687,.82,.72,.05)
}
box(kit,ivory,.35,.892,.36,3.47,.085,.777)
box(kit,wall,.36,1.247,.044,3.45,.63,.03)
box(kit,ink,.717,.94,.33,.71,.022,.49)
for(const x of [.55,.88])for(const z of [.21,.44])ring(kit,shade,x,.953,z,.09,.007).rotation.x=Math.PI/2
box(kit,steel,-.76,.938,.356,.65,.02,.4);box(kit,ink,-.76,.953,.356,.594,.016,.354)
cyl(kit,steel,-.92,1.08,.133,.021,.28)
ring(kit,steel,-.793,1.218,.133,.129,.019,Math.PI)
cyl(kit,steel,-.665,1.18,.133,.022,.09)
for(let j=0;j<5;j++){
 const x=-1.03+j*.692
 if(j===4){
 box(kit,oak,x,2.005,.046,.68,.927,.045)
 for(let h of [1.556,1.99,2.46])box(kit,oak,x,h,.218,.68,.036,.407)
 books(kit,x-.27,2.02,.18);plant(kit,x,1.577,.207,.47)
 }else box(kit,tone,x,2.028,.24,.68,.96,.48)
}
box(kit,glow,.37,1.546,.433,3.42,.02,.02)
plant(kit,1.69,.936,.25,.7)
for(let i=0;i<2;i++)cyl(kit,i?blue:wood,-.21+i*.16,1.047,.18,.07,.217)
const table=group(kit,.16,0,2.57)
cyl(table,wood,0,.41,0,.189,.82);cyl(table,bronze,0,.047,0,.39,.066)
cyl(table,oak,0,.828,0,.836,.077)
for(let i=0;i<4;i++){
 const b=group(table);b.rotation.y=.27+Math.PI*.5*i
 for(let x of [-.177,.177])for(let z of [.87,1.23])cyl(b,bronze,x,.233,z,.023,.459)
 box(b,velvet,0,.48,1.042,.49,.089,.51)
 box(b,velvet,0,.706,1.281,.48,.464,.08)
 cyl(b,ivory,0,.88,.585,.132,.02)
}
cyl(table,ivory,0,.898,0,.18,.06)
for(let i=0;i<4;i++)ball(table,honey,.09*Math.cos(i*1.6),.968,.09*Math.sin(i*1.6),.07,.07,.07)
cyl(table,ink,0,2.36,0,.011,.79)
mesh(table,new T.CylinderGeometry(.136,.38,.245,36),brass,0,1.94,0,1,1,1)
cyl(table,bulb,0,1.818,0,.366,.014)
// Built-in wardrobe and a reading seat
box(closet,wood,.016,1.284,.346,2.88,2.53,.653)
box(closet,bronze,.02,1.29,.681,2.76,2.345,.03)
for(let j=0;j<3;j++){
 const x=-.93+j*.942
 for(let h of [.178,2.016,2.43])box(closet,oak,x,h,.7,.925,.038,.182)
 if(j===0)box(closet,tone,x,1.284,.784,.923,2.48,.056)
 else if(j===1){
 cyl(closet,steel,x,1.875,.719,.018,.88).rotation.z=Math.PI/2
 for(let i=0;i<6;i++){
 const h=group(closet,x-.355+i*.141,1.785,.739)
 const col=[ivory,blue,linen,clay,ivory,velvet][i]
 box(h,col,0,-.47,.01,.108,.83-i%3*.07,.134)
 ring(h,brass,0,.05,0,.048,.009,Math.PI)
 }
 for(let y of [.36,.7])box(closet,oak,x,y,.748,.901,.302,.117)
 }else for(let k=0;k<4;k++){
 const h=.61+k*.423;box(closet,oak,x,h,.709,.902,.045,.185)
 for(let i=0;i<3;i++)box(closet,[linen,ivory,velvet][i],x,h+.07+i*.077,.742,.585,.069,.101)
 }}
const slider=group(closet,.01,0,.845)
box(slider,tone,0,1.278,0,.94,2.48,.062);pulls(slider,-.394,1.251,.048,.83)
for(let i=0;i<14;i++)box(slider,oak,-.414+i*.063,1.88,.047,.03,.98,.032)
box(closet,glow,.43,2.389,.796,1.8,.021,.023)
cyl(closet,linen,.1,.016,2.025,1.14,.034)
cyl(closet,bronze,.68,.12,2.08,.347,.15)
cyl(closet,blue,.68,.326,2.08,.38,.41);cyl(closet,velvet,.68,.54,2.08,.38,.044)
plant(closet,-1.01,0,1.54,1.6)
const plate=document.createElement('canvas');plate.width=plate.height=192
const ctx=plate.getContext('2d'),fade=ctx.createRadialGradient(96,96,0,96,96,96)
fade.addColorStop(0,'rgba(39,23,11,.46)');fade.addColorStop(.52,'rgba(39,23,11,.20)');fade.addColorStop(1,'rgba(39,23,11,0)')
ctx.fillStyle=fade;ctx.fillRect(0,0,192,192)
const ao=new T.MeshBasicMaterial({map:new T.CanvasTexture(plate),transparent:true,depthWrite:false})
function shadowUnder(g,x,y,z,w,d){
 const o=new T.Mesh(new T.PlaneGeometry(w,d),ao);g.add(o);o.rotation.x=-Math.PI/2;o.position.set(x,y,z)
}
shadowUnder(table,0,.011,0,1.92,1.92)
shadowUnder(closet,.68,.038,2.08,1.45,1.38)
shadowUnder(closet,-1.01,.012,1.54,1.13,1.13)
shadowUnder(hall,-.98,.012,2.33,1.1,1.1)
for(const [k,g] of furniture.entries())shadowUnder(g,0,.013,.52,W[k]*1.3,1.68)
const shadow=new T.Mesh(new T.PlaneGeometry(42,36),new T.ShadowMaterial({opacity:.109}))
shadow.rotation.x=-Math.PI/2;shadow.position.y=-.34;shadow.receiveShadow=true;scene.add(shadow)
const ease=t=>t*t*(3-2*t)
const tint=[[0xc49365,0xe6d7bd],[0x67422d,0xc0ad95],[0xaab3ac,0xe8e5d8]]
const stops=[[0,.94,0,.48,.68,1],[-3.66,1.14,-.27,.23,.3,.43],[0,1.11,-.03,.31,.41,.595],[3.82,1.2,-.25,-.28,.29,.472],[0,.94,0,.48,.68,1]]
let w,h
function render({t,night,finish,chosen,sizes,spin,open,building}){
 if(w!==host.clientWidth||h!==host.clientHeight){w=host.clientWidth;h=host.clientHeight;r.setSize(w,h,false)}
 const n=Math.min(3,Math.floor(t)),p=ease(t-n)
 const [x,y,z,az,el,scale]=stops[n].map((v,j)=>v+(stops[n+1][j]-v)*p)
 const a=az+spin,d=18
 camera.position.set(x+d*Math.sin(a)*Math.cos(el),y+d*Math.sin(el),z+d*Math.cos(a)*Math.cos(el))
 camera.lookAt(x,y,z)
 const span=Math.max(t>0&&t<4&&innerWidth<851?10.3:11.98,8.48*w/h)*scale
 camera.left=-span/2;camera.right=span/2;camera.top=span*h/w/2;camera.bottom=-camera.top
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 oak.color.setHex(tint[finish][0]);tone.color.setHex(tint[finish][1])
 sky.intensity=night?.64:1.68;sun.intensity=night?.32:2.6
 for(let i=0;i<3;i++){
 const g=rooms[i],dist=Math.abs(t-i-1)
 const amount=1-ease(Math.max(0,Math.min(1,(dist-.05)/.7)))
 const hide=(1-amount)*Math.max(0,Math.min(1,t,4-t))
 g.position.x=X[i]+(i+1<t?-1:1)*hide*4
 g.position.y=-hide*1.5
 g.visible=hide<.997
 furniture[i].visible=!building||chosen[i]
 furniture[i].scale.x=building?.45+.55*sizes[i]/[260,420,320][i]:1
 lights[i].intensity=night&&(!building||chosen[i])?3.7:0
 slabs[i].visible=building&&!chosen[i]
 const q=new T.Vector3(g.position.x,2.79,Z[i]+.65).project(camera)
 const dot=document.querySelectorAll('.pin')[i]
 dot.style.left=((q.x+1)*50)+'%';dot.style.top=((1-q.y)*50)+'%'
 }
 const k=Math.min(1,Math.max(0,(t-.63)*3))
 key.position.y=.99+.66*(1-k)**2+.08*Math.abs(Math.sin(k*3*Math.PI))*(1-k)
 key.rotation.y=.65+k*.73
 drawer.position.z=.65+.426*(open?1:0)
 slider.position.x=.01-.913*(open?1:0)
 r.render(scene,camera)
}
window.drawHouse=render;window.renderHouse();host.classList.add('ready')
