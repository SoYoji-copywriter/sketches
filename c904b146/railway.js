// The camera and track match model/play.py in metres. Advance in units
// of arc length so the engine keeps its speed through the tight turns.
const {sin,cos,hypot,PI}=Math,turn=2*PI
const loop=Array.from({length:1025},(_,i)=>{
 const t=i/1024*turn
 return {x:-.129+1.178*cos(t),y:-.539+.56*sin(t),a:Math.atan2(.56*cos(t),-1.178*sin(t))}
})
loop[0].s=0
for(let i=1;i<loop.length;i++){
 const a=loop[i-1],b=loop[i];b.s=a.s+hypot(a.x-b.x,a.y-b.y)
}
const total=loop.at(-1).s
export function point(s){
 s=(s%total+total)%total
 let l=0,h=1024
 while(l+1<h){let j=(l+h)>>1;if(loop[j].s>s)h=j;else l=j}
 const a=loop[l],b=loop[h],k=(s-a.s)/(b.s-a.s)
 return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,a:a.a+Math.atan2(sin(b.a-a.a),cos(b.a-a.a))*k}
}
export const sleepImage=src=>{
 const im=new Image()
 im.src='img/'+src+'.webp'
 return im
}
const engine=sleepImage('loco'),car=sleepImage('duck')
export const carriageReady=Promise.all([engine.decode(),car.decode()])
let second=[]
export function loadPlanCars(){
 second=[sleepImage('loco2'),sleepImage('duck2')]
 return Promise.all(second.map(x=>x.decode()))
}
let loaded=false
carriageReady.then(()=>{loaded=true}).catch(()=>{})
export function projection(forPlan){
 let zoom=forPlan?5.05:5.16,pitch=forPlan?1.003:.494,yaw=forPlan?-.268:-.597,z0=forPlan?.562:1.16
 return (x,y,z)=>[.5+(cos(yaw)*x+sin(yaw)*y)/zoom,(forPlan?.926:.921)*.5+(sin(pitch)*(sin(yaw)*x-cos(yaw)*y)-cos(pitch)*(z-z0))/zoom]
}
const projects=[projection(false),projection(true)]
export function train(c,time,burst=0,mode=0){
 const project=projects[mode]
 const res=mode?120:144
 if(mode&&(!second.length||second.some(el=>!el.complete||!el.naturalWidth)))return
 if(!loaded)return
 const size=.64/(mode?5.05:5.16)
 const alpha=c.globalAlpha
 const cars=[point(time),point(time-.399)]
 const local=(car,x,z)=>project(car.x+x*cos(car.a),car.y+x*sin(car.a),z)
 for(let car of cars){
  let [u,v]=local(car,0,.098)
  c.beginPath();c.ellipse(u,v,.042,mode?.025:.018,Math.atan2(-(mode?.84:.474)*sin(car.a+(mode?.268:.597)),cos(car.a+(mode?.268:.597))),0,turn)
  c.fillStyle='#45220c52';c.fill()
 }
 c.strokeStyle='#7d4330';c.lineWidth=.0043;c.beginPath();c.moveTo(...local(cars[0],-.124,.187))
 c.lineTo(...local(cars[1],.132,.187));c.stroke()
 for(const j of [0,1].sort((a,b)=>local(cars[a],0,0)[1]-local(cars[b],0,0)[1])){
  const carPose=cars[j]
  const [u,v]=local(carPose,0,.304)
  const frame=(Math.round(carPose.a/turn*96)+96)%96
  c.drawImage(mode?second[j]:(j?car:engine),(frame%12)*res,Math.floor(frame/12)*res,res,res,u-size/2,v-size/2,size,size)
 }
 for(let n=0;n<6;n++){
  let t=(time*1.82+n/6)%1
  const p=point(time-.175*t),[u,v]=local(p,.095,.483+.222*t+.18*burst*t)
  c.beginPath();c.arc(u-.014*t*t,v,(.0038+.009*t)*(1+burst*.6),0,turn)
  c.fillStyle='rgba(255,253,232,'+((1-t)*.94)+')';c.fill()
 }
 c.globalAlpha=alpha
}
