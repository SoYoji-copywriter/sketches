import {places,measures,movingSeat,finishes,woodNames,profiles,clamp} from './model.js'
const ink='#102797',red='#d52d19',paper='#fffdf3'
const font=(size,w=630)=>w+' '+size+'px Golos,Arial'
function page(g,s,W,H,o={}){
 const {pull=s.pull,hero=false,print=false,walk=-1}=o
 const guest=places(s),index=movingSeat(s),boss=guest[index]
 const obstacle=45+s.wall,projection=37+pull,remaining=s.wall-projection
 const extent=hero?184:Math.max(obstacle,45+projection)+119
 const k=Math.min(W/Math.max(s.length+(s.n>4?129:90),hero?225:310),H/(extent+(hero?0:15)))
 const offset=hero?H*.5:(H-extent*k)/2+98*k
 const originX=W/2,sz=print?10:12,marker=hero?0:Math.min(pull,s.wall-37)
 const hash=(x,y,w,h,angle=0)=>{
  g.save();g.translate(x,y);g.rotate(angle);g.beginPath();g.rect(0,0,w,h);g.clip()
  for(let i=-h;i<w;i+=3.8)line(i,h,i+h,0,ink+'72',.43)
  g.restore()
 }
 function box(x,y,w,h,r,fill,stroke=ink,sw=.8){
  g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill()
  if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke()}
 }
 function line(x,y,x1,y1,c=ink,t=.85){g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()}
 function dot(x,y,r,f,stroke=null,w=1){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=f;g.fill()
  if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
 }
 function label(t,x,y,size,c=ink,weight=640){g.font=font(size,weight);g.fillStyle=c;g.textAlign='center';g.fillText(t,x,y)}
 g.save();g.translate(originX,offset);g.scale(k,k);g.lineJoin='round'
 const half=W*.5/k
 if(!hero){
  g.fillStyle=remaining<s.aisle?'#f8dbcb':'#dde6fe';g.fillRect(-half,obstacle-s.aisle,half*2,s.aisle)
  g.setLineDash([2.4,2.1]);line(-half,obstacle-s.aisle,half,obstacle-s.aisle,ink+'8c',.76);g.setLineDash([])
  hash(-half,obstacle,half*2,8)
  line(-half,obstacle,half,obstacle,ink,1.3)
  label('СТЕНА',0,obstacle+19,sz*.86)
 }
 for(const [i,q] of guest.entries()){
  g.save();g.translate(q.x,q.z+(i===index?marker:0));g.rotate(-q.angle)
  const c=hero?finishes[s.color]:i===index?red:'#f5efe5'
  const side=!hero&&i===index?red:ink
  box(-19,-18,42,42,4,ink+'16',null)
  box(-21,-21,42,42,3.8,c,side,1.1)
  box(-18,-16,36,34,4,c,side+'88',.55)
  for(const z of [-18.8,18.8])dot(z,-19,1.55,side,paper,.38)
  box(-21,-21,42,4,1.8,!hero&&i===index?'#ff8b67':side,side,.75)
  if(i===index&&!hero){
    line(0,-12,0,11,paper,1.2)
   for(const a of [-1,1]){line(0,-12,4*a,-8,paper,1.2);line(0,11,4*a,7,paper,1.2)}
  }
  g.restore()
 }
 const l=s.length
 box(-l/2,-45,l,90,s.shape?2:43,hero?'#edb96e':'#ffe6b4',ink,1.2)
 g.save();g.clip()
 for(let j=0;j<26;j++){
  g.beginPath();g.moveTo(-l/2,j*4-49);g.bezierCurveTo(-l*.1,j*4-40+6*Math.cos(j*.7),l*.14,j*4-61+7*Math.cos(j*.71),l/2,j*4-44)
  g.strokeStyle='#ac6b2783';g.lineWidth=.5;g.stroke()
 }
 g.restore()
 for(const q of guest){
  g.save();g.translate(q.px,q.pz);g.rotate(-q.angle)
  box(-16,-9,32,18,1,ink+'17',null)
  dot(1,1,10.6,ink+'20')
  dot(0,0,10.6,paper,ink,.68);dot(0,0,7,paper,ink,.38)
  line(-13,-6,-13,6,ink,.8);line(-14,2,-14,6,ink,.5);line(-12,2,-12,6,ink,.5)
  line(13,-6,13,6,ink,.9)
  line(14,0,14,6,ink,.55)
  g.restore()
 }
 if(!hero){
  const y=-94
  line(-l/2,y,l/2,y,ink,.68)
  for(const x of [-l/2,l/2]){
   line(x,y-4,x,-50,ink+'9f',.54)
   line(x-2,y+2,x+2,y-2,ink,.9)
  }
  box(-37,y-6,74,13,1,paper,null)
  label(l+' × 90 см',0,y+3.4,sz*.93)
 }
 {dot(0,0,12,paper,ink,.7);for(let n=0;n<4;n++)dot(Math.sin(n*1.57)*6,Math.cos(n*1.57)*6,4.35,red)}
 if(walk>=0&&!hero){
  // The animation uses the same user-selected width as the band and collision test.
  const stops=guest.map((q,i)=>({x:q.x,z:q.z+(i===index?pull:0)})).filter(q=>q.z+21>obstacle-s.aisle)
  let end=half-18
  if(stops.length)end=Math.min(...stops.map(q=>q.x))-38
  const pos=-half+15+(end+half-15)*walk
  for(let foot=-half+12;foot<pos-18;foot+=10){
   box(foot,obstacle-s.aisle/2+((Math.floor((foot+half)/10)%2)?4:-6),5,2.5,1.2,ink+'68',null)
  }
  g.save();g.translate(pos,obstacle-s.aisle/2);g.scale(s.aisle/52,s.aisle/52)
  for(const sign of [-1,1]){
   const step=sign*9*Math.sin(pos/8)
   box(-6+step,10*sign-3,13,6,2,paper,ink,.8)
  }
  box(-9,-25,19,50,9,stops.length&&walk===1?red:ink,paper,1)
  dot(1,0,10,'#ffc177',ink,.8);dot(-1,0,8.5,'#392218')
  g.restore()
 }else if(!hero){
  const y=Math.min(45+projection,obstacle),x=boss.x
  const c=remaining<s.aisle?red:ink
  line(x,y,x,obstacle,c,1.25)
  for(const a of [y,obstacle])line(x-4,a,x+4,a,c,1.2)
  const py=remaining>=16?(y+obstacle)/2:obstacle-7
  // Offset the figure beside the measuring line, so it remains readable in a tight kitchen.
  const left=remaining<16?x+26:x+8
  if(remaining<16)line(x,py,left,py,c,1)
  const t=remaining>=0?remaining+' см':'−'+Math.abs(remaining)+' см'
  g.font=font(sz,720)
  const a=g.measureText(t).width
  box(left-2,py-sz*.71,a+6,sz*1.42,1.5,paper,null)
  label(t,left+1+a/2,py+sz*.34,sz,c,720)
 }
 g.restore()
 return {x:originX+boss.x*k,y:offset+(boss.z+marker)*k,k}
}
export function paintPlan(canvas,s,opt={}){
 const g=canvas.getContext('2d')
 g.clearRect(0,0,canvas.width,canvas.height)
 return page(g,s,canvas.width,canvas.height,opt)
}
export function receipt(canvas,s,reference){
 const g=canvas.getContext('2d'),m=measures(s)
 const text=(t,x,y,sz,w=590,c=ink,max=1000)=>{g.fillStyle=c;g.font=font(sz,w);g.fillText(t,x,y,max)}
 const rule=y=>{g.fillStyle=ink;g.fillRect(54,y,1012,2)}
 const spec=(s.shape?'Прямой':'Овальный')+' стол   /   '+s.length+' × 90 см'
 g.fillStyle=paper;g.fillRect(0,0,1120,1360)
 text('BES MAS',51,95,65,880);text('ЯКУТСК   /   ЭСКИЗ',732,92,32,670)
 rule(130)
 text(s.n+' МЕСТ',43,265,146,860)
 text(spec,56,335,43)
 g.save();g.translate(54,365);page(g,s,1012,630,{print:true});g.restore()
 rule(1015)
 const gap=m.gap>=0?m.gap+' см':'не хватает '+(-m.gap)+' см'
 text('Стул задвинут',55,1070,32);text('Выдвинут на '+s.pull+' см',572,1070,32)
 text(s.wall-37+' см',50,1151,78,810)
 text(gap,566,1151,78,810,m.need>0?red:ink,483)
 rule(1187)
 text(profiles[s.back]+'   /   '+woodNames[s.color]+'   /   '+(s.only?'Только стулья':'Стол и стулья'),54,1246,36,700)
 text('До стены '+s.wall+' см. Желаемый проход '+s.aisle+' см. '+(reference?'По фото «'+reference+'».':''),54,1292,30)
 text('Схема условная. Уточните размеры в мастерской.    +7 914 274-43-34',54,1335,27)
 canvas.setAttribute('aria-label',spec+'. '+s.n+' мест. Остаток за спинкой при выдвижении на '+s.pull+' см, осталось '+gap)
}
