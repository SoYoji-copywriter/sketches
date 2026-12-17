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
 let seed=298;const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 const stone=mat('#928a81'),trim=mat('#b9ada1'),carbon=mat('#252533'),wood=mat('#996548')
 const dark=plain('#141e39'),warm=plain('#ffcb7c'),frost=plain('#9bafa9')
 const b=node(scene)
 const windows=[]
 for(let n=0;n<9;n++){
  const lit=n>3
  const t=texture(368,252,(g,w,h)=>{
   const bg=g.createLinearGradient(0,0,0,h)
   bg.addColorStop(0,lit?'#583015':'#182038');bg.addColorStop(.26,lit?'#f59d42':'#34415d');bg.addColorStop(.85,lit?'#ffc472':'#151f32');bg.addColorStop(1,'#0e1221')
   g.fillStyle=bg;g.fillRect(0,0,w,h)
   for(let j=0;j<20;j++){g.fillStyle='rgba(16,18,26,'+random()*.23+')';g.fillRect(Math.floor(random()*w),0,1+random()*16,h)}
   const c=lit?'#421f0e':'#101520'
   g.fillStyle=c;g.fillRect(60,175,250,57);g.fillRect(70,156,98,45);g.fillRect(177,156,119,45)
   g.fillRect(88,230,8,21);g.fillRect(275,230,8,21)
   g.fillRect(17,105,4,125);g.fillRect(8,89,29,25)
   const x=75+random()*146;g.fillRect(x,0,3,68)
   g.fillStyle=lit?'#fff5b4':c;g.beginPath();g.ellipse(x,69,32,14,0,0,2*pi);g.fill()
   if(lit){
    const glow=g.createRadialGradient(x,70,2,x,70,120);glow.addColorStop(0,'#fffadaec');glow.addColorStop(1,'#ffb22700')
    g.fillStyle=glow;g.fillRect(0,0,w,h)
   }
   for(let i=0;i<2;i++){const size=26+random()*65
    for(let j=0;j<size;j++){g.fillStyle='rgba('+(lit?'255,214,155':'21,28,44')+','+(.41+.3*Math.sin(j/2))+')';g.fillRect(i?w-j:j,0,1,h)}
   }
   g.fillStyle='#192137';g.fillRect(261,0,6,h)
  })
  windows.push(plain('#ffffff',{map:t}))
 }
 const corner=[]
 for(let level=-4;level<=2;level++){
  const y=level*1.14,depth=level===2?-.4:0
  box(b,stone,6.25,1.14,3.8,0,y,depth-2)
  box(b,trim,6.56,.128,4.27,0,y-.51,depth-1.94)
  for(let col=-1;col<=1;col++){
   const x=col*2.03,target=level===0&&col===0
   const frame=node(b,x,y,depth)
   box(frame,carbon,1.94,1,.083,0,.026,-.058)
   const win=rect(frame,windows[target?8:Math.floor(random()*7)],1.81,.928,0,.026,-.012)
   if(!target)corner.push({o:win,delay:random()*.16,index:Math.floor(random()*9)})
   box(frame,carbon,.032,.968,.032,-.337,.026,.008)
   box(frame,stone,.113,1,.345,-.996,0,.01)
   if(!target&&((col+level+5)%4===0)){
    for(let j=0;j<9;j++)box(frame,wood,.026,1.002,.154,-.855+j*.062,.024,.098)
   }
   if(level%2===0&&col!==0){
    box(frame,carbon,1.96,.023,.024,0,-.139,.199)
    for(let j=0;j<13;j++)box(frame,carbon,.012,.34,.014,-.93+j*.151,-.294,.199)
   }
   if(!target&&random()<.45)box(frame,warm,1.53,.014,.025,-.03,.492,.014)
  }
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const o=rect(b,windows[Math.floor(random()*6)],1,.854,s*3.13,y,-.92-1.17*j)
    o.rotation.y=s*pi/2
   }
   box(b,stone,.15,1.06,.23,s*3.06,y,depth)
  }
 }
 box(b,trim,6.45,.16,4.2,0,2.85,-2.16);box(b,carbon,2,.314,1.6,-1.45,3.019,-2.17)
 for(let j=0;j<4;j++)box(b,stone,.122,.43,.117,1.1+j*.21,3.08,-1.73)
 const city=texture(2048,512,(c,w,h)=>{
  for(let i=0;i<130;i++){
   const x=random()*w,y=random()*215+115,d=15+random()*72;c.fillStyle=['#121c32','#202840','#0d1526'][i%3];c.fillRect(x,y,d,h)
   for(let l=x+3;l<x+d-6;l+=6)for(let k=y+7;k<h;k+=9){if(random()>.24)continue;c.fillStyle=random()>.34?'#db995b':'#6d87a8';c.fillRect(l,k,2,3)}
  }
 })
 const skyline=rect(scene,plain('#ffffff',{transparent:true,map:city}),80,16,0,-6,-21)
 const birdLight=new T.PointLight('#ffbb66',2,3,2);birdLight.position.set(.13,-.11,.42);scene.add(birdLight)
 const day=new T.Color('#dde8ff'),eve=new T.Color('#5973a8')
 return function render(p,w,h,daylight){
  const m=w<=820,approach=f(p,.09,.63),orbit=f(p,0,.59),dusk=daylight?f(p,0,.21):1
  const d=mix(m?Math.max(14.5,9.25*h/w):Math.max(10.3,9.9*h/w),1.31,approach)
  const angle=mix(-.51,.018,orbit)
  camera.position.set(Math.sin(angle)*d,mix(m?-1.03:-2.16,.045,orbit),Math.cos(angle)*d)
  camera.lookAt(0,0,0)
  sky.color.copy(day).lerp(eve,dusk);sky.intensity=2.15-dusk*1.55
  sun.color.set(daylight?'#f5d2af':'#a7c7ff');sun.intensity=2.2-1.4*dusk
  birdLight.intensity=dusk*1.2
  for(const c of corner)c.o.material=windows[dusk>c.delay+.5?c.index:2]
  draw(w,h,mix(m?.53:.718,.5,approach),mix(m?.621:.49,.5,approach))
 }
}
