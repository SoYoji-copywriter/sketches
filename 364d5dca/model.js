// All dimensions used by the controls and the drawing are centimetres.
export const finishes=['#e5361c','#dea668','#fffcdf','#653c2a']
export const woodNames=['Красный','Сосна','Слоновая кость','Тёмная морилка']
export const profiles=['Крест','Классика','Вертикали','Горизонтали','Точёные стойки']
export const config={n:6,shape:0,length:180,color:0,back:0,pull:20,wall:120,aisle:55,only:false,ref:-1}
export function measures(s){
 const side=s.n===8?3:2,ends=s.n>4?2:0
 const span=(s.length-ends*22)/side, min=55*side+ends*22
 const recommended=Math.max(130,Math.ceil(min/5)*5)
 const extension=37+s.pull,gap=s.wall-extension,need=s.aisle-gap
 const chairPrice=s.back===0?8500:7000
 return {side,ends,span,recommended,extension,gap,need,chairPrice,sum:s.n*chairPrice+(s.only?0:40000)}
}
// dx and dz point away from the tabletop. The same layout drives 3D, the
// moving plan, and both diagrams that are downloaded.
export function places(s){
 const {side,ends}=measures(s),out=[]
 const add=(x,z,dx,dz,px,pz)=>out.push({x,z,dx,dz,px,pz,angle:Math.atan2(-dx,-dz)})
 const stride=side===3?Math.max(.291*s.length,42.5):s.length*(ends?.394:.47)
 for(const dir of [1,-1])for(let i=0;i<side;i++){
  const x=stride*(i-(side-1)/2)
  // Keep cutlery inside the curved corners even on a short oval.
  const plateX=s.shape?x*.94:clamp(x*.94,-s.length*.242,s.length*.242)
  add(x,dir*61,0,dir,plateX,dir*26.2)
 }
 if(ends)for(const dir of [1,-1])add(dir*(s.length/2+16),0,dir,0,dir*(s.length/2-18),0)
 return out
}
export const movingSeat=s=>measures(s).side===2?0:1
export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(n,hi))
export function ease(x,a=0,b=1){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
