export function weave(out,hex,k){
 const c=out.getContext('2d'),w=out.width,h=out.height,im=c.createImageData(w,h),b=im.data
 const rgb=hex.match(/[a-f0-9]{2}/gi).map(h=>parseInt(h,16))
 let seed=1277343
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5
 const {floor,sin,cos,pow,exp,PI,tanh}=Math
 const size=out.id==='largeGrain'?2.63:1
 const knots=Array.from({length:289},()=>rand())
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const t=(i+j*.315)/w,s=(j-i*.315)/h
  const p=t+.03*cos(7*s)+.018*sin(13*s+t*4)+.04*sin(8*t)
  const v=(s+.021*sin(t*12)+.016*sin(s*9))*h/(6*size)
  const u=(t+.0024*cos(19*s)+.005*sin(4*s))*w/(6*size)
  const strip=cos(p*12-.5)+.4*sin(19*p+2)+.32*sin(p*6-s*1.6)+.19*cos(p*27)
  const brightness=.926+.21*strip+.13*cos(s*5-t*2)-.08*s
  let grain=0
  if(k===0){
   grain=.17*rand()+.06*sin(2*PI*u*2.7)+.035*sin(2*PI*v*2)+.08*tanh(1.7*strip)+knots[(floor(v*2)+291)%289]*.06
  }else if(k===1){
   const x=u+rand()*.19,y=v+rand()*.18
   const high=(floor(x)+floor(y))&1
   const a=high?x:y,b=high?y:x
   grain=.11*rand()-.129*cos(PI*2*a)+.043*sin(PI*5*a)-.056*cos(PI*b)+.064*knots[(floor(a)+291)%289]
  }else{
   const a=u*.68+rand()*.26+.16*cos(v*3),z=v*.72+rand()*.29+.12*sin(2*u)
   const distance=Math.hypot(a-floor(a)-.5,z-floor(z)-.47)
   grain=.16*rand()-.18*sin(distance*11)+.13*knots[(floor(a)*13+floor(z)+2890)%289]+.043*sin(16*u)
  }
  let lum=brightness+grain+rand()*.06
  const off=(p-.802)*w/size
  lum+=.165*exp(-((off+5)**2)/14)-.36*exp(-(off*off)/5)
  if(off>5&&off<7.5&&Math.abs(v%2)<1.38)lum+=.19
  const idx=4*(w*j+i)
  for(let n=0;n<3;n++)b[idx+n]=rgb[n]*lum
  b[idx+3]=255
 }
 c.putImageData(im,0,0)
}
