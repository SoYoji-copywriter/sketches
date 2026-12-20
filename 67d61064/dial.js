'use strict'
// 55 mm orthographic frame, calibrated to the cameras in model/stage.py.
const tau=Math.PI*2, sin=Math.sin,cos=Math.cos,pi=Math.PI
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=(t,a=0,b=1)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const two=n=>String(n).padStart(2,'0')
function disc(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function projection(t,spin=false,z=1.5){
 const v=spin?t*pi:t*.37,k=spin?0:t*.50,l=spin?0:t*.465
 const h=z+(spin?1.7:0)
 const a=cos(v)*cos(l)+sin(l)*sin(v)*sin(k),b=cos(v)*sin(l)-cos(l)*sin(v)*sin(k)
 const p=sin(l)*cos(k),q=-cos(l)*cos(k)
 return [a,b,-p,-q,h*(-cos(l)*sin(v)+sin(l)*cos(v)*sin(k)),h*(-sin(l)*sin(v)-cos(l)*cos(v)*sin(k))]
}
function needles(c,t,spin,hours,night=0,light=0,race=0,sweep=false){
 if(spin&&t>.49)return
 c.save()
 c.transform(...projection(t,spin,1.4))
 c.lineJoin='round'
 const luminous='#98ffe1'
 if(night>.002){
  c.save();c.globalAlpha*=night
  for(let i=0;i<24;i++){
   c.save();c.rotate(i*pi/12);c.translate(0,-16.5)
   c.fillStyle='#92cebf';c.textAlign='center';c.textBaseline='middle'
   if(i===0){c.beginPath();c.moveTo(-.99,-.78);c.lineTo(.99,-.78);c.lineTo(0,.82);c.fill()}
   else if(i%2===0){
    if(i>6&&i<18)c.rotate(pi)
    c.scale(.01,.01);c.font='510 158px Golos,Arial';c.fillText(two(i),0,1)
   }else c.fillRect(-.055,-.43,.11,.86)
   c.restore()
  }
  for(let i=0;i<12;i++){
   for(const v of i?[0]:[-.044,.044]){
    c.save();c.rotate(i*pi/6+v)
    const w=i===0?.655:i%3===0?1.11:.8
    c.fillStyle=luminous;c.shadowColor=luminous;c.shadowBlur=6
    c.beginPath();c.roundRect(-w/2,-13.795,w,2.77,.08);c.fill();c.restore()
   }
  }
  c.restore()
 }
 // An optical reflection over the crystal and beneath the hands.
 c.save();c.globalAlpha*=1-night
 const wash=c.createLinearGradient(-18,-16,13,16)
 ;[[0,.24],[.14,.11],[.37,.04],[.408,.08],[.43,.04],[.68,0],[1,.08]].forEach(([k,n])=>wash.addColorStop(k,'rgba(189,220,255,'+n+')'))
 disc(c,0,0,18.05,wash);c.restore()
 const poly=(arr,col)=>{
  c.beginPath()
  arr.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
  c.fillStyle=col;c.fill()
 }
 const steel=c.createLinearGradient(-.85,0,.71,0)
 ;['#797e87','#eff3f7','#aeb6bf','#6f7781','#ffffff'].forEach((v,i)=>steel.addColorStop(i/4,v))
 const [first,second,sec]=hours
 const a=first/60
 // Two separate tracks keep the rates legible during the time-lapse.
 if(race){
  c.save()
  for(const [turns,r,ink] of [[second/1440,14.55,'#ff6926'],[first/720,9.52,'#d7f4ff']]){
   const end=turns*tau-pi/2
   c.strokeStyle=ink;c.lineWidth=.21
   for(let j=0;j<39;j++){
    c.globalAlpha=race*.78*(1-j/39)
    c.beginPath();c.arc(0,0,r,end-(j+1)*.039,end-j*.039+.002);c.stroke()
   }
  }
  c.restore()
 }
 for(const pass of [0,1]){
  const shade=!pass
  c.save()
  if(shade){c.translate(.19,.44);c.globalAlpha*=.68;c.shadowBlur=3;c.shadowColor='black'}
  const dark=shade?'#040810':steel
  c.save();c.rotate(second/1440*tau)
  const orange=shade?'#050302':night>.5?'#ff8b45':'#ff5215'
  if(night>.5&&pass){c.shadowColor='#ff6a30';c.shadowBlur=10}
  poly([[-.17,.54],[-.17,-12.15],[-1.09,-11.98],[0,-15.58],[1.09,-11.98],[.17,-12.15],[.17,.54]],orange)
  if(pass)poly([[-.52,-12.46],[0,-14.35],[.52,-12.46]],'#ffba85')
  c.restore()
  for(const [angle,r,w] of [[a*pi/6,9.88,.816],[a*tau,13.97,.56]]){
   c.save();c.rotate(angle)
   if(r>12)c.globalAlpha*=1-.76*race
   poly([[-w*.77,.63],[-w,-r+.97],[0,-r],[w,-r+.97],[w*.77,.63]],dark)
   if(pass){
    poly([[0,.47],[0,-r+.1],[w*.92,-r+.99],[w*.68,.48]],'#333b47')
    if(night>.5){c.shadowColor=luminous;c.shadowBlur=9}
    poly([[-w*.554,-2.14],[-w*.666,-r+1.12],[0,-r+.55],[w*.666,-r+1.12],[w*.554,-2.14]],night>.48?luminous:'#fbfaf0')
   }
   c.restore()
  }
  if(!sweep){
   c.rotate(sec*pi/30);c.globalAlpha*=1-.93*race
   c.fillStyle=shade?'#000':'#e9edf0';c.fillRect(-.055,-14.58,.11,18.3);c.fillRect(-.15,2.62,.3,1.1)
  }
  c.restore()
 }
 disc(c,0,0,.95,'#13161e');disc(c,0,0,.83,steel);disc(c,0,0,.535,'#434951');disc(c,0,0,.37,'#bbc3c9');disc(c,0,0,.26,'#242527')
 if(light&&night<.95){
  c.save();c.globalAlpha=light.strength*(1-night);c.rotate(.42)
  const x=light.x*26,glint=c.createLinearGradient(x-9,0,x+9,0)
  ;[0,.045,.22,.07,.03,0].forEach((a,i)=>glint.addColorStop([0,.31,.456,.483,.68,1][i],'rgba(208,233,255,'+a+')'))
  disc(c,0,0,17.94,glint);c.restore()
 }
 c.restore()
}
function engraved(c,v,names,signature,round,cut=1){
 if(v<.53)return
 c.save()
 const angle=v*pi
 c.translate(4.4*sin(angle),0);c.scale(-cos(angle),1)
 c.fillStyle='#252830';c.textAlign='center';c.textBaseline='middle'
 c.globalAlpha=ease(v,.53,.76)*.92
 function label(s,y,fs,w,weight=550){
  c.save();c.scale(.01,.01);c.font=weight+' '+(fs*100)+'px Golos, Arial'
  c.fillStyle='#fff9';c.fillText(s,0,y*100+5,w*100)
  c.fillStyle='#202329';c.fillText(s,0,y*100,w*100)
  c.restore()
 }
 const x=mix(-11,11,cut)
 c.save()
 if(cut<1){c.beginPath();c.rect(-12,-11,x+12,22);c.clip()}
 const custom=signature.trim()
 for(let n=0;n<2;n++){
  const name=names[n].toUpperCase()
  if(round){
   const a=Math.min(.243,2.04/name.length)
   Array.from(name).forEach((l,i)=>{
    const t=(i-(name.length-1)/2)*a
    c.save();c.rotate(n?-t:t);label(l,n?6.14:-6.04,Math.min(1.69,a*6.86),a*6.43);c.restore()
   })
  }else label(name,(n?1:-1)*(custom?4.85:2.61),1.88,17.4)
 }
 if(custom)label(custom,0,2.62,19,540)
 else{
  c.strokeStyle='#36393e';c.lineWidth=.065;c.beginPath();c.moveTo(-2.51,0);c.lineTo(2.51,0);c.stroke()
  disc(c,0,0,.455,'#a4a8aa');disc(c,0,0,.256,'#38383a')
 }
 c.restore()
 if(cut<1){
  c.save()
  const hot=ease(cut,0,.12)*(1-ease(cut,.81,1))
  c.globalAlpha=hot;c.globalCompositeOperation='lighter'
  const shine=c.createRadialGradient(x,0,0,x,0,4)
  shine.addColorStop(0,'#ffba51df');shine.addColorStop(.32,'#ff551720');shine.addColorStop(1,'#ff6c0500')
  c.translate(x,0);c.scale(.48,2.38)
  disc(c,0,0,4,shine)
  c.scale(1/.48,1/2.38)
  const blade=c.createLinearGradient(0,-8,0,8)
  ;['#ffbb6c00','#ff7625bd','#fff6da','#ff7625bd','#ffbb6c00'].forEach((s,i)=>blade.addColorStop(i/4,s))
  c.fillStyle=blade;c.fillRect(-.032,-8,.064,16)
  const arc=Math.sqrt(Math.max(0,6.12**2-x*x))
  for(const y of round?[-arc,arc]:custom?[-4.85,4.85]:[-2.61,2.61]){
   if(round&&(arc<2.8||Math.abs(x)>5))continue
   c.shadowColor='#ff6420';c.shadowBlur=15
   disc(c,0,y,.145,'#ffeaa9')
  }
  if(custom)disc(c,0,0,.17,'#fffffc')
  c.restore()
 }
 c.restore()
}
function overlay(el,v,spin,params){
 const c=el.getContext('2d')
 c.clearRect(0,0,el.width,el.height);c.save();c.translate(el.width/2,el.height/2)
 const u=el.width/55;c.scale(u,u)
 if(spin&&v>.5)engraved(c,v,params.names,params.signature,params.round,params.cut)
 else needles(c,v,spin,params.times,spin?0:params.dark,params.light,params.race,params.sweep)
 c.restore()
}
function printCard(cv,front,back,params){
 const c=cv.getContext('2d'),n=cv.width
 c.save();c.scale(n/1500,n/1500)
 const grad=c.createLinearGradient(380,0,1120,1390)
 ;['#171b21','#08090c','#282c33'].forEach((v,i)=>grad.addColorStop(i*.5,v))
 c.fillStyle=grad;c.fillRect(0,0,1500,1500)
 const txt=(s,x,y,sz,w,col,align='left',font='Golos')=>{
   c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.font='520 '+sz+'px '+font+', Arial';c.fillText(s,x,y,w)
 }
 c.strokeStyle='#868c9955';c.lineWidth=1.5
 for(const i of [261,1141]){c.beginPath();c.moveTo(64,i);c.lineTo(1436,i);c.stroke()}
 txt('ORBIT GMT',68,139,116,900,'#f3f5f8','left','Orbit')
 txt('O R Y N',1432,139,48,400,'#fff','right')
 c.save();c.beginPath();c.rect(0,264,1500,874);c.clip()
 for(const reverse of [true,false]){
  c.save()
  const z=reverse?762:843
  c.translate(reverse?1138:370,704)
  c.rotate(reverse?.064:-.165)
  c.drawImage(reverse?back:front,-z*.5,-z*.6175,z,z*1.235)
  c.scale(z/55,z/55)
  if(reverse)engraved(c,1,params.names,params.signature,params.round)
  else needles(c,1,false,params.times)
  c.restore()
 }
 c.restore()
 for(const i of [0,1]){
  const x=i?1433:65,align=i?'right':'left'
  txt(params.names[i],x,1236,56,601,'#c7cace',align)
  txt(params.clock[i],x,1372,130,495,i?'#ff6a37':'#f4f4f4',align,'Orbit')
  txt(params.date[i],i?1091:411,1390,42,302,'#b4bbc5',align)
 }
 c.restore()
}
