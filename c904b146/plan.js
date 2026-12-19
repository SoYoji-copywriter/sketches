import {projection,sleepImage} from './railway.js'
let home
export function stagesReady(){
 home=Object.fromEntries(['apart','stack','lower','upper','track','lounge','desk'].map(n=>[n,sleepImage(n)]))
 return Promise.all(Object.values(home).map(img=>img.decode()))
}
const pr=projection(true)
export const objects=['track','lounge','desk']
const clamp=t=>Math.max(0,Math.min(1,t))
function ease(t){t=clamp(t);return t*t*(3-2*t)}
export function drawPlan(canvas,p,item,fade=1,last=null){
 const c=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 if(!home.stack.naturalWidth)return
 c.clearRect(0,0,W,H)
 c.save();c.scale(W,W)
 const layer=(img,a=1,x=0,y=0)=>{
  if(a<.001)return
  c.globalAlpha=clamp(a);c.drawImage(home[img],x,y,1,H/W)
 }
 const floatBed=ease(p/.48),slide=ease((p-.205)/.52)
 const fadeIn=ease((p-.65)/.16)
 const foot=pr(0,.878,1.447)
 const pos=pr(0,-.766+1.644*slide,.141+1.306*floatBed+.083*Math.sin(slide*Math.PI))
 const from=ease(p/.065)
 if(p<.001)layer('apart')
 else{
  layer('lower')
  if(from<1)layer('apart',1-from)
  if(fadeIn<1){
   c.save()
   c.globalAlpha=from*(1-fadeIn)*(.27-.17*floatBed)
   const [x,y]=pr(-.16,-.766+1.644*slide,.055)
   c.translate(x,y);c.rotate(-.227)
   c.fillStyle='#622e0a';c.filter='blur('+Math.round(11+18*floatBed)+'px)'
   c.fillRect(-.2,-.08,.41,.186)
   c.restore()
   layer('upper',from,pos[0]-foot[0],pos[1]-foot[1])
  }
  layer('stack',fadeIn)
  const show=ease((p-.745)/.255)
  function prop(n,k){
   c.save()
   c.shadowColor='rgba(87,41,12,.24)';c.shadowBlur=12;c.shadowOffsetY=9
   layer(objects[n],show*k,0,.056*(1-show*k))
   c.restore()
  }
  if(last!==null&&fade<1)prop(last,1-ease(fade))
  prop(item,ease(fade))
 }
 c.restore()
}
