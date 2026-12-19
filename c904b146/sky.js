// One static layer of lights. The whole canvas follows the camera.
export function decorate(){
 const stars=document.querySelector('#stars')
 const paint=()=>{
  const w=stars.clientWidth,h=stars.clientHeight,d=Math.min(devicePixelRatio,2)
  stars.width=w*d;stars.height=h*d
  const c=stars.getContext('2d')
  c.scale(d,d)
  let seed=444
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<w*h/3320;i++){
   const x=rand()*w,y=rand()*h,r=rand()**3*1.25+.32
   c.fillStyle=i%4?'#fff5cd':'#abdfff'
   c.globalAlpha=rand()*.63+.27
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
  }
  for(const [x,y,r] of [[.055,.646,6],[.346,.581,8],[.262,.147,8],[.095,.146,4],[.373,.267,4],[.428,.39,11],[.574,.118,5],[.944,.55,10],[.135,.872,7],[.78,.811,9],[.922,.734,6],[.501,.709,7],[.864,.405,5],[.754,.165,7],[.055,.435,8],[.924,.094,6],[.296,.871,5],[.366,.78,3]]){
   c.save();c.translate(x*w,y*h);c.globalAlpha=.91
   c.fillStyle='#ffebae';c.shadowColor='#ffe6b4';c.shadowBlur=8
   let size=r*(w>800?1:.6)
   c.scale(size*.77,size);c.beginPath();c.moveTo(0,-1)
   for(let i=0;i<4;i++){c.quadraticCurveTo(.04,-.04,1,0);c.rotate(Math.PI/2)}
   c.fill();c.restore()
  }
 }
 for(const [q,clouds] of [
  ['.far',[[-18,38,-8],[6,32,-8],[24,28,-7],[39,24,-5.7],[54,41,-10],[73,22,-4],[85,36,-4.5]]],
  ['.near',[[-21,39,-10],[-1,33,-11.5],[21,24,-8.7],[37,25,-10],[52,28,-11.4],[67,24,-8],[81,36,-10.9]]]
 ]){
  const line=document.querySelector(q)
  clouds.forEach(([l,s,b],i)=>{
    const el=document.createElement('i')
    el.style.cssText='left:'+l+'%;width:'+s+'%;bottom:'+b+'vw;scale:'+(i%2?-1:1)+' 1'
    line.append(el)
  })
 }
 paint()
 new ResizeObserver(paint).observe(stars.parentElement)
}
