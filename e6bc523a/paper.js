export const pigment=['#ab1626','#204b36','#282123']
const TAU=Math.PI*2
export function surface(w,h){
 const cv=document.createElement('canvas')
 cv.width=w;cv.height=h;return cv
}
function line(c,s,ink,width=4,area=false){
 c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.fillStyle=c.strokeStyle=ink
 const p=new Path2D(s)
 if(area)c.fill(p)
 else c.stroke(p)
}
function circle(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
export function stock(w,h,color,alpha){
 const cv=surface(w,h),c=cv.getContext('2d')
 c.fillStyle=color;c.fillRect(0,0,w,h)
 const paper=c.getImageData(0,0,w,h)
 let seed=7193
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<paper.data.length;i+=4){
  const v=(rand()-.5+rand()-.5)*alpha
  for(let n=0;n<3;n++)paper.data[i+n]+=v
 }
 c.putImageData(paper,0,0)
 c.globalAlpha=.096
 for(let i=0;i<.009*w*h;i++){
  const x=rand()*w,y=rand()*h
  c.strokeStyle=rand()<.7?'#66300c':'#fff';c.lineWidth=rand()+.32;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*11-5,y+rand()*5-3);c.stroke()
 }
 return cv
}
const base=stock(840,1134,'#ffefcc',19)
function blank(){
 const cv=surface(840,1134),c=cv.getContext('2d')
 const cut=new Path2D('M0 166 L161 0 H679 L840 166 V1110 Q840 1134 816 1134 H24 Q0 1134 0 1110Z')
 c.save();c.clip(cut);c.drawImage(base,0,0)
 const r=c.createLinearGradient(0,0,780,1140)
 r.addColorStop(0,'#fff9de44');r.addColorStop(.64,'#ffd77d05');r.addColorStop(1,'#c4854a1f')
 c.fillStyle=r;c.fillRect(0,0,840,1134)
 line(c,'M31 179 174 31H665L809 179V1103H31Z','#bb643d',2.45)
 circle(c,420,108,57,'#ca9454');circle(c,420,108,51,'#dfaf67');circle(c,420,108,31,'#633318')
 c.globalCompositeOperation='destination-out';circle(c,420,108,27,'black');c.restore()
 return cv
}
const empty=blank()
export function sketch(c,art,color){
 const pen=(s,w=5,f=color)=>line(c,s,f,w)
 const fill=(s,f=color)=>line(c,s,f,1,true)
 c.save()
 if(art===0){
  // Lingonberry, in two inks.
  const pine=color===pigment[1]?'#962022':'#34533a'
  pen('M99 143 Q118 90 207 67 M199 68 Q172 106 133 122 M200 70 Q202 64 216 55',3.3,pine)
  for(const [x,y,a,l] of [[169,76,-2.36,1.26],[172,77,-1.34,.9],[126,105,-2.89,1.03],[122,113,2.85,.61],[191,72,-.34,.66]]){
   c.save();c.translate(x,y);c.rotate(a);c.scale(l,l)
   fill('M0 0C18-27 53-18 72-3 49 18 21 24 0 0',pine)
   pen('M6-1Q31-4 60-3',1.65,'#efddab')
   for(let j=0;j<4;j++)pen('M'+(13+9*j)+'-2l14 -7',1.1,'#efddab')
   c.restore()
  }
  for(const [x,y,r] of [[146,94,20],[184,94,18],[170,123,24],[129,128,16],[205,118,15]]){
   circle(c,x,y,r+1.5,'#ffedc7');circle(c,x,y,r,color)
   pen('M'+(x-r*.6)+' '+(y-r*.34)+' q2 -5 7 -5',2.4,'#fce5b5')
   pen('M'+(x+2)+' '+(y+6)+' l4 -5 3 6 4 -2',1.94,'#520d1e')
  }
 }else if(art===1){
  fill('M145 141C118 121 32 75 73 36Q104 10 140 58C166-5 232 18 216 67Q204 102 145 141')
  pen('M87 52Q100 36 117 54',5,'#ffe8bf')
  pen('M217 30 233 16M229 52l19-5M55 114l-17 11M69 127l-8 12M125 14l5 13',4)
  pen('M115 145L159 134 156 143',3)
 }else if(art===2){
  circle(c,169,63,38,color)
  const green=color===pigment[1]?'#93222a':'#34533a'
  fill('M31 128 94 48 140 105 165 82 182 91 206 57 249 127Z','#ffedc8')
  pen('M30 126 95 48 140 103 165 80 183 94 211 54 252 126M71 80l25-9 13 8 7-3M191 85l21-13 22 17',5,green)
  pen('M40 130Q89 116 140 130T249 130M71 147H203',4,green)
  for(let j=0;j<6;j++)pen('M'+(68+j*7)+' 115l18 -25 M'+(179+j*7)+' 115l13 -16',2.6,green)
 }
 c.restore()
}
const paperText='#4d2114'
function printLine(c,text,y,px,w=717,col=paperText){
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font='640 '+px+'px Ink'
 const size=Math.min(px,w*px/Math.max(1,c.measureText(text).width))
 c.font='640 '+size+'px Ink';c.fillText(text,420,y,w)
}
export function redraw(tag,opts,reveal=1){
 const {stamp,ink,name,words,paint}=opts,c=tag.getContext('2d')
 c.clearRect(0,0,840,1134);c.drawImage(empty,0,0)
 if(stamp!==3){
  c.save()
  if(reveal<1){
   c.beginPath();c.rect(0,0,840,reveal*431+218);c.clip()
  }
  c.translate(55,179);c.scale(2.61,2.61);sketch(c,stamp,pigment[ink]);c.restore()
 }else c.drawImage(paint,0,200)
 printLine(c,name,749,158,708,pigment[ink])
 const text=words.trim().replace(/\s+/g,' ')
 const len=Array.from(text).length
 if(len<20)printLine(c,text,926,84)
 else{
  const parts=Array.from(text),mid=Math.floor(len/2)
  let split=-1
  for(let n=0;n<mid*.64;n++){
   if(parts[mid+n]===' '){split=mid+n;break}
   if(parts[mid-n]===' '){split=mid-n;break}
  }
  if(split<0)split=mid
  const lines=[parts.slice(0,split).join(''),parts.slice(split).join('').trim()]
  c.font='640 85px Ink'
  const px=Math.min(85,85*710/Math.max(...lines.map(s=>c.measureText(s).width)))
  printLine(c,lines[0],925-px*.51,px)
  printLine(c,lines[1],925+px*.53,px)
 }
}
export function trace(cv,lines){
 const c=cv.getContext('2d')
 c.clearRect(0,0,cv.width,cv.height);c.lineJoin=c.lineCap='round'
 for(const {color,dots} of lines){
  const [x,y]=dots[0]
  circle(c,x,y,5.1,color)
  c.beginPath();c.moveTo(x,y)
  for(let j=1;j<dots.length;j++){
   const [u,v]=dots[j-1],[a,b]=dots[j];c.quadraticCurveTo(u,v,(u+a)/2,(v+b)/2)
  }
  c.lineTo(...dots.at(-1));c.lineWidth=10.2;c.strokeStyle=color;c.stroke()
 }
}
export function printable(tag){
 const page=surface(1240,1754),c=page.getContext('2d')
 c.fillStyle='white';c.fillRect(0,0,page.width,page.height)
 c.save();c.shadowColor='#9b7853';c.shadowBlur=2;c.drawImage(tag,200,234);c.restore()
 c.beginPath();c.arc(620,342,26,0,TAU);c.strokeStyle='#754124';c.lineWidth=2;c.stroke()
 c.fillStyle=paperText;c.font='520 31px Golos';c.textAlign='center'
 c.fillText('Вырежьте по контуру и сделайте отверстие для шнурка.',620,1560)
 return page
}
