import {surface,stock} from './paper.js'

const {min,max,sin,cos,PI}=Math
const clip=t=>min(1,max(0,t))
function smooth(t){const u=clip(t);return u*u*(3-2*u)}
const paper=stock(1600,1920,'#941623',12)
// The product and cast shadows remain static while the cord and gift tag move.
export function makeCard(resources,output,tag){
 const bg=surface(1600,1920),ctx=bg.getContext('2d')
 const cord=new Path2D()
 let loop,eye,top,r,drop
 function art(c,img,x,y,w,a,shadow=1,h=w*img.height/img.width){
  c.save();c.translate(x,y);c.rotate(a)
  if(shadow){
   const f=shadow*c.canvas.width/800
   c.shadowColor='#210100a8';c.shadowBlur=15*f;c.shadowOffsetX=11*f;c.shadowOffsetY=18*f
   c.drawImage(img,-w/2,-h/2,w,h)
   c.shadowColor='#1901008f';c.shadowBlur=3*f;c.shadowOffsetX=1*f;c.shadowOffsetY=5*f
  }
  c.drawImage(img,-w/2,-h/2,w,h);c.restore()
 }
 function still(kit,holder){
  const c=ctx
  c.save();c.drawImage(paper,0,0);c.scale(2,2)
  const glow=c.createRadialGradient(220,0,1,360,260,730)
  glow.addColorStop(0,'#ff815333');glow.addColorStop(1,'#42061373')
  c.fillStyle=glow;c.fillRect(0,0,800,960)
  const both=kit===3
  const x=both?250:kit===1?379:338,y=both?363:holder?395:461
  let w=both?422:kit===1?511:420,A=both?-.196:-.238
  if(both)art(c,resources.plank2,585,522,310,.295)
  art(c,kit===2?resources.plank2:resources.plank,x,y,w,A)
  r=w*.298/2.46
  eye=[x+sin(A)*w*.936/2.46,y-cos(A)*w*.936/2.46]
  top=[x+sin(A)*w*1.6/2.46,y-cos(A)*w*1.6/2.46]
  drop=both?[393,594,291]:[461,545,302]
  if(holder)art(c,resources.stand,both?173:244,792,both?214:247,both?.14:.093)
  if(!holder)art(c,resources.sprig,178,780,256,-.71)
  art(c,resources.bouquet,654,132,397,-.532,.78)
  if(holder)art(c,resources.sprig,99,629,194,.57,.91)
  for(const [x,y,a,s] of [[748,746,.6,43],[652,813,1.3,55],[702,808,-1.2,45],[587,862,-.77,40],[56,300,1.8,45],[75,242,.5,55],[708,287,-1,42]])art(c,resources.fruit,x,y,s,a,.54)
  c.restore()
 }
 function twine(c,path,width=7,percent=1,length=440){
  c.save();c.lineCap='round'
  function stroke(col,thick){
   c.lineWidth=thick;c.strokeStyle=col;c.stroke(path)
  }
  if(percent<1)c.setLineDash([max(0,percent*length),2600])
  c.shadowBlur=9;c.shadowColor='#350000b9';c.shadowOffsetX=5;c.shadowOffsetY=7
  stroke('#6b0810',width+1)
  c.shadowColor='transparent';stroke('#b31421',width)
  if(percent>=1){
   c.setLineDash([1.23,3.54]);stroke('#e45038',width*.66)
  }
  c.setLineDash(percent<1?[percent*length,2600]:[]);stroke('#ff867089',width*.22)
  c.restore()
 }
 function paint(t,exporting=false){
  const canvas=exporting?surface(1600,1920):output,c=canvas.getContext('2d')
  if(!eye)return
  const k=smooth((t-.155)/.636),swing=t>.62?sin((t-.62)*24)*.16*(1-smooth((t-.62)/.38)):0
  c.save();c.drawImage(bg,0,0,canvas.width,canvas.height);c.scale(canvas.width/800,canvas.width/800)
  const [x,y]=eye,[u,v]=top
  // The short part of the loop emerges from the far side of the handle.
  const path=new Path2D()
  path.moveTo(x-3,y-r*.926)
  path.bezierCurveTo(x-15,y-r-23,u-32,v-13,u-7,v-2)
  path.bezierCurveTo(u+14,v+16,x-18,y-r-1,x+13,y-r+4)
  twine(c,path,7.6,clip(t/.24),196)
  const [dx,dy,w]=drop,angle=.162+(1-k)*.4+swing
  const px=dx+(1-k)*431,py=dy+(1-k)*545
  const ty=w/840*459
  const ex=px+sin(angle)*ty,ey=py-cos(angle)*ty
  if(t>.13){
   const wire=new Path2D()
   wire.moveTo(x+2,y-r+2)
   wire.bezierCurveTo(x+63,y-r+2,x+45,ey-137,ex-6,ey)
   wire.moveTo(u-4,v)
   wire.bezierCurveTo(u+24,v+24,ex-118,ey-31,ex+5,ey)
   twine(c,wire,7,clip((t-.13)/.46),1500)
  }
  if(k>0){
   // Paper swings about its reinforced eyelet.
   art(c,tag,px,py,w,angle,.69+(1-k)*1.3)
   c.save();c.translate(ex,ey)
   const knot=new Path2D('M0 0 C-11 -7 -28 -29 -22 -42 Q-18 -48 -11 -48 M0 1 Q8 2 4 -14 Q2 -28 -6 -37 M-6 -38Q-22 -63 -53 -59 Q-78 -29 -10 -38 Q23 -66 35 -51 Q50 -29 -7 -38 M-11 -36Q-33 -23 -34 0T-63 25 M-5 -37 Q30 -32 38 -15 T70 -4')
   twine(c,knot,6.1,smooth((t-.52)/.29),660)
   c.restore()
  }
  c.restore()
  if(exporting)return canvas
 }
 return {still,paint}
}
