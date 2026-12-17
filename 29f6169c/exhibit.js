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
 const {node,box,rect,item,plain,mat,texture,shadow,sun,sky,draw,scene,camera}=setup(canvas)
 const fan=node(scene),pieces=[],finish=['#565550','#aca99f','#c29868','#82b2a1'],names=['Базальт','Берлин','Дуб Вотан','Силк Нефрит']
 const chrome=mat('#d9b786',{metalness:.26,roughness:.27}),core=mat('#c4aa7e'),dark=mat('#392922')
 const pivot=new T.CylinderGeometry(1,1,1,40)
 const label=(index)=>texture(420,820,(c,w,h)=>{
  c.fillStyle=finish[index];c.fillRect(0,0,w,h)
  const wood=index===2
  if(wood){
   let i=0
   for(let x=-70;x<510;x+=.84){
    c.lineWidth=.5+Math.random()*1.7;c.strokeStyle=Math.random()>.4?'#5e3b1a2e':'#ffe3bd3e';c.beginPath()
    for(let y=0;y<830;y+=8){
     const u=x+Math.sin(x*.012+y*.006)*8+Math.sin(y*.016)*1.14+Math.cos(.019*x)*Math.sin(y*.004)*15
     c.lineTo(u,y)
    }c.stroke()
   }
  }
  for(let i=0;i<50000;i++){c.fillStyle=i%2?'#ffffff19':'#4a2a2119';c.fillRect(Math.random()*w,Math.random()*h,1.3,1.3)}
  const g=c.createLinearGradient(0,0,410,820)
  g.addColorStop(0,'#ffffff3c');g.addColorStop(.46,'#fffae600');g.addColorStop(1,'#291c144d');c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle=index?'#263b30':'#fff4d8';c.font='500 23px Arial';c.fillText('Р У С Л А Н    /    0'+(index+1),31,54)
  c.fillRect(32,77,356,1.5)
  c.font='600 44px Arial';c.fillText(names[index],29,143)
  c.font='500 22px Arial';c.fillText(['Корпус','Фасады · МДФ','Столешница','Фасады · МДФ'][index],31,188)
  c.fillStyle='#fffee687';c.fillRect(0,0,3,h);c.fillRect(0,0,w,3)
 })
 for(let i=0;i<4;i++){
  const p=node(fan,0,0,(i-1.5)*.069);pieces.push(p)
  const tint=mat(finish[i]),face=mat('#ffffff',{map:label(i)})
  box(p,tint,1.04,2.035,.059,0,.756,0);box(p,core,1.043,2.028,.028,0,.756,0)
  rect(p,face,1.038,2.033,0,.756,.0305)
  const oc=rect(p,shadow,1.42,2.33,0,.77,-.032)
  oc.renderOrder=2
 }
 for(const [z,r,d,m] of [[0,.047,.31,chrome],[.154,.113,.034,dark],[.173,.093,.027,chrome],[.192,.048,.026,chrome],[-.157,.081,.038,chrome]]){
  item(fan,pivot,m,0,0,z,r,d,r).rotation.x=pi/2
 }
 box(fan,dark,.061,.008,.003,0,0,.207)
 const base=rect(scene,shadow,3.8,.54,0,-1.23,-.81)
 sky.intensity=2.06;sun.intensity=1.48
 const az=new T.DirectionalLight('#cee7f7',1.46);az.position.set(6,1,-1);scene.add(az)
 return (p,w,h,choice)=>{
  const m=w<=850,t=f(p,0,.43),s=f(p,.37,.77),end=f(p,.72,.95)
  const angle=mix(.18,1.19,t)-s*1.13
  fan.rotation.set(-.26+.2*s,angle,.26-.25*t+end*(choice?-.383:.83))
  fan.position.y=-.856+.24*s
  for(let i=0;i<4;i++){
   const j=choice&&i%2===1?4-i:i
   pieces[i].rotation.z=mix((1.5-j)*.147,(1.5-i)*.767,t)
   pieces[i].position.z=(j-1.5)*(.069+.1*Math.sin(t*pi))
  }
  base.position.x=.12-.18*end;base.position.y=-1.24-.29*s
  base.scale.x=3+2*t
  const d1=m?Math.max(8.42,2.62*h/w):5.92
  const d2=m?Math.max(8.34,6.42*h/w):Math.max(6.6,10.8*h/w)
  const distance=mix(d1,d2,t)-Math.sin(t*pi)*1.29
  camera.position.set(0,.15,distance);camera.lookAt(0,0,0)
  draw(w,h,mix(.5,m?.5:.668,s),mix(m?.385:.474,m?.32:.49,s))
 }
}
