// Texture space runs left to right with the long grain. The pencil, the
// perspective view and both exports sample the same normalized stations.
export const N=200
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(n,hi))
export const mix=(a,b,t)=>a+(b-a)*t
export const curve=(i=0)=>Array.from({length:N+1},(_,x)=>{
  let t=x/N
  return [.48+.148*Math.sin(6.6*t+.15)-.035*Math.sin(t*12),
    .55+.109*Math.cos(11*t+.8)-.032*Math.sin(19*t),
    .614-.27*t+.047*Math.sin(5.5*t-.2)][i]
})
export const inks=[
  ['Лазурь',[0,8,19],[2,40,78],[7,128,165],[76,226,217]],
  ['Малахит',[2,21,24],[4,91,88],[40,185,158],[161,246,199]],
  ['Янтарь',[47,13,5],[168,61,7],[242,157,31],[255,229,135]],
  ['Графит',[11,13,17],[61,64,69],[157,159,153],[238,216,183]]
]
export const design={line:curve(),tint:0,span:25,width:90,length:200}
export function paper(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas
}
export function sample(line,u){
 const a=clamp(u)*N
 return mix(line[Math.floor(a)],line[Math.min(Math.ceil(a),N)],a%1)
}
export function soften(points){
 let p=points.slice()
 for(let n=0;n<3;n++)p=p.map((_,i)=>{
   let sum=0
   for(let j=-8;j<=8;j++) sum+=p[clamp(i+j,0,N)]
   return clamp(sum/17,.225,.775)
 })
 return p
}
const load=async file=>{const img=new Image();img.src='./img/'+file+'.webp';await img.decode();return img}
const W=2000,H=1000
export const surface=paper(W,H)
const g=surface.getContext('2d',{alpha:false})
const base=paper(W,H).getContext('2d')
let states=[]
function noise(a) {
 const h=x=>(Math.sin(x*531.142)*103039.29%1)
 let t=Math.floor(a),i=a-t
 return mix(h(t),h(t+1),i*i*(3-2*i))
}
function rough(x) {
 return noise(x*7)*.036+noise(x*17)*.025+noise(x*30)*.014+noise(x*76)*.008+
     noise(x*181)*.005+noise(x*298)*.003+noise(x*604)*.002+noise(x*1400)*.0015
}
export async function prepare(){
 const [wood,mica]=await Promise.all([load('elm'),load('current')])
 base.drawImage(wood,0,0,W,H)
 base.fillStyle='#2e10021b'
 base.fillRect(0,0,W,H)
 let shade=base.createLinearGradient(0,0,W,H)
 for(const [x,c] of [[0,'#1c0b0788'],[.32,'#270e0a34'],[.77,'#eb902300'],[1,'#3613026e']])shade.addColorStop(x,c)
 base.fillStyle=shade;base.fillRect(0,0,W,H)
 let texture=paper(W,460).getContext('2d',{willReadFrequently:true})
 texture.drawImage(mica,0,0,W,460)
 let data=texture.getImageData(0,0,W,460).data
 for(let x=0;x<W;x++){
   let t=x/W
   let d=(.5+.25*Math.sin(t*17)+.25*Math.sin(t*11+1))
   let a=rough(t+.35), b=rough(t+1.777)
   states.push([a,b,d])
 }
 const pigment=Array.from({length:W*460},(_,i)=>data[4*i])
 for(const ink of inks){
   const palette=Array.from({length:256},(_,i)=>{
     const p=i/255*2.995,k=Math.floor(p)
     return ink[k+1].map((c,j)=>mix(c,ink[k+2][j],p-k))
   })
   let src=paper(W,460).getContext('2d')
   const current=src.createImageData(W,460), pixels=current.data
   for(let i=0;i<pigment.length;i++){
     let x=i%W, y=(i-x)/W, edge=Math.min(y,459-y)/460
     let grain=pigment[i]/255
     let f=.092+.48*grain+.165*states[x][2]+.083*Math.cos(x*.004+y*.012)+.018*Math.sin(.073*y+grain*5)
     f=f+.46*Math.exp(-edge*25)+.12*Math.exp(-edge*9)-.29*Math.exp(-edge*134)
     let color=palette[clamp(Math.round(f*255),0,255)]
     pixels[4*i]=color[0];pixels[4*i+1]=color[1];pixels[4*i+2]=color[2];pixels[4*i+3]=255
   }
   src.putImageData(current,0,0)
   ink.texture=src.canvas
 }
 paint()
}
export function banks(t,line=design.line){
 const center=sample(line,t)
 const [a,b]=states[clamp(Math.floor(t*W),0,W-1)]
 const gap=design.span*.005
 return [clamp(center-gap+a,.035,center-.028),clamp(center+gap+b,center+.028,.965)]
}
export function paint(){
 g.drawImage(base.canvas,0,0)
 const ink=inks[design.tint].texture
 // Variable warp keeps pigment threads running along the river, including bends.
 const path=new Path2D(),far=[]
 for(let x=0;x<W;x++){
   let [a,b]=banks(x/W)
   a*=H;b*=H
   g.drawImage(ink,x,0,1,460,x,Math.floor(a),1,Math.ceil(b-a)+1)
   path.lineTo(x,a);far.push(b)
 }
 path.lineTo(W+15,far[W-1])
 for(let x=W-1;x>=0;x--)path.lineTo(x,far[x])
 path.lineTo(-15,far[0]);path.closePath()
 for(const [stroke,size] of [['#f7bb5745',14],['#56230d9c',8],['#1a0b04bd',4],['#ffcd79a6',1.25]]){
  g.lineJoin='round';g.lineWidth=size;g.strokeStyle=stroke;g.stroke(path)
 }
 g.save();g.clip(path)
 g.strokeStyle='#04121e73';g.lineWidth=7;g.stroke(path)
 for(let i=0;i<2700;i++){
   let x=Math.abs(noise(i*7.7))*W,y=Math.abs(noise(i*22.4))*H
   g.fillStyle=i%3?'#fbffd764':'#feaa447d'
   let size=Math.abs(noise(i*11.3))*2.8
   g.fillRect(x,y,size,size*.8)
 }
 g.restore()
}
