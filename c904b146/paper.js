// All room geometry here is in cm. The two beds are shown as mattress footprints.
const ink='#1c2a52',cream='#fffaf0',rust='#c84629',koi='#cb4730',sea='#2f5194'
export function sheet(canvas,{width:w,depth:h,bed:[l,d],layout,fun},save=false){
 const c=canvas.getContext('2d')
 c.save();c.clearRect(0,0,canvas.width,canvas.height)
 const line=(x,y,x2,y2,t=1,f=ink)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=f;c.lineWidth=t;c.stroke()
 }
 function rect(x,y,a,b,r,f,stroke,t=1){
  c.beginPath();c.roundRect(x,y,a,b,r)
  if(f){c.fillStyle=f;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=t;c.stroke()}
 }
 function label(s,x,y,t,f=ink,align='center',face='Golos',weight=580){
  c.font=weight+' '+t+'px '+face+',Arial,sans-serif'
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=f;c.fillText(s,x,y)
 }
 function disc(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 c.lineCap='round';c.lineJoin='round'
 if(save){
  rect(0,0,1230,1670,0,'#fbf5e6')
  label('СтройМебель   /   Якутск',65,72,29,ink,'left')
  label('ДЕТСКАЯ ДЛЯ ДВОИХ',1160,72,26,ink,'right')
  label(layout?'Два яруса':'Две кровати',59,167,84,ink,'left','Golos',730)
  label('Матрасы   '+l+' × '+d+' см',1160,173,35,ink,'right')
  line(65,248,1160,248,2,ink)
  c.translate(0,255)
 }
 const scale=Math.min(952/w,876/h),x=649-w*scale/2,y=604-h*scale/2
 function arrow(m,caption){
  c.save()
  line(0,0,m,0,3)
  for(const z of [0,m]){
   line(z,-14,z,33,3)
   line(z-9,11,z+9,-11,4)
  }
  label(caption,m/2,-40,40)
  c.restore()
 }
 c.save();c.translate(x,y-48);arrow(w*scale,w+' см');c.restore()
 c.save();c.translate(x-48,y+h*scale);c.rotate(-Math.PI/2);arrow(h*scale,h+' см');c.restore()
 c.save()
 c.translate(x,y);c.scale(scale,scale)
 c.shadowColor='#443e472e';c.shadowBlur=35;c.shadowOffsetY=16
 rect(0,0,w,h,2,'#fffaed')
 c.shadowColor='#0000'
 for(let i=20;i<w;i+=20)line(i,0,i,h,.44,'#e1d7be')
 for(let j=20;j<h;j+=20)line(0,j,w,j,.44,'#e1d7be')
 rect(-2,-2,w+4,h+4,3,null,ink,4.2)
 const free=h-d*(layout?1:2)
 // Unobstructed strip between the two mattress edges (or from bed to wall).
 rect(1,d,w-2,free,0,'#a3cfb954')
 const mx=l+(w-l)*.48,my=d+free/2
 const txt=free+' см'
 line(mx,d+3,mx,d+free-3,1.3,ink)
 for(let [b,v] of [[d+2,1],[d+free-2,-1]]){
  line(mx,b,mx-3.5,b+6*v,1.3);line(mx,b,mx+3.5,b+6*v,1.3)
 }
 const tagSize=Math.min(18,Math.max(14.5,35/scale))
 const xp=Math.min(mx,w-2.08*tagSize-2)
 rect(xp-2.04*tagSize,my-tagSize*.86,tagSize*4.08,tagSize*1.72,7,ink)
 label(txt,xp,my,tagSize,cream)
 function bed(py,col){
  c.save();c.translate(0,py)
  c.shadowColor='#463b272b';c.shadowBlur=13;c.shadowOffsetY=8
  rect(1,1,l-2,d-2,7,'#f1dfbf',ink,1.4)
  c.shadowColor='#0000'
  rect(4,4,l-8,d-8,5,cream,'#b39870',.84)
  c.save();c.translate(l-26,d/2);c.rotate(-.05)
  rect(-16,-d*.322,32,d*.644,7,'#f8ebd3','#bc946e',1)
  rect(-13,-d*.322+3,26,d*.644-6,5,cream)
  c.restore()
  c.save()
  rect(3,3,l-49,d-6,6,col);c.clip()
  for(let i=8;i<l;i+=12)line(i,1,i-1,d-1,4.1,'#fff6d8cf')
  rect(l-61,1,16,d-2,6,'#ffe9c9',ink,.8)
  rect(l-62,3,3,d-6,1,'#18243742')
  c.restore()
  for(let j=0;j<(layout?2:1);j++){
   const sy=layout?d/2-13+j*26:d/2,sz=Math.min(27,56/scale)
   rect((l-55)/2-2.17*sz,sy-.61*sz,4.34*sz,1.22*sz,5,layout&&j?sea:col)
   label(l+' × '+d,(l-55)/2,sy,.765*sz,cream)
  }
  c.restore()
 }
 bed(0,layout?koi:sea)
 if(!layout)bed(h-d,koi)
 // Softly sketched suggestion for the chosen use, with no dimensions assigned.
 if(layout){
  c.save();c.translate(l*.49,my)
  const k=Math.min(1.46,free/126,l/148);c.scale(k,k)
  if(fun===0){
   c.rotate(-.19)
   function loop(a,b,t,f){
    c.beginPath();c.ellipse(0,0,a,b,0,0,Math.PI*2);c.lineWidth=t;c.strokeStyle=f;c.stroke()
   }
   for(let i=0;i<38;i++){
    const a=2*Math.PI*i/38
    line(49*Math.cos(a),30*Math.sin(a),63*Math.cos(a),43*Math.sin(a),3.7,'#c18646')
   }
   loop(51,32,1.9,ink);loop(61,41,1.9,ink)
   rect(-2,-46,25,18,3,rust,ink,1.1);rect(0,-44,11,14,2,'#ffc844')
   rect(-26,-44,19,15,2,sea,ink,1);disc(-17,-36,5,'#ffce51')
  }else if(fun===1){
   for(const v of [-1,1]){
    c.save();c.translate(v*34,0);c.rotate(-v*.49)
    rect(-29,-25,58,50,18,v===1?sea:rust,ink,1)
    rect(-20,-14,40,36,9,v===1?'#8eb0cc':'#f59063')
    rect(-23,-24,46,16,8,v===1?'#577aa7':'#ce6844')
    c.restore()
   }
   rect(-10,22,22,15,2,cream,ink,1);line(0,24,0,36,1)
  }else{
   rect(-68,-34,136,49,3,'#ecb971',ink,1.3)
   for(const v of [-1,1]){
    rect(33*v-16,9,32,29,6,v===1?sea:rust,ink,1)
    rect(33*v-15,33,30,7,3,'#ffc959',ink,1)
    rect(33*v-14,-22,28,21,2,cream,ink,.8)
    line(33*v,-21,33*v,-2,.7)
    disc(53*v,-24,4,ink)
   }
  }
  c.restore()
 }
 c.restore()
 if(save){
  line(65,1144,1160,1144,2,ink)
  label(layout?['Уголок для игры','Уголок для чтения','Место для учёбы'][fun]:'Между кроватями',65,1216,45,ink,'left')
  label('Полоса пола   '+w+' × '+free+' см',1160,1216,35,ink,'right')
  label('Схема по краям матрасов. Размеры каркаса, лестницы, проходы,',65,1304,31,ink,'left')
  label('двери и окна мастер уточнит на замере.',65,1350,31,ink,'left')
 }
 c.restore()
}
