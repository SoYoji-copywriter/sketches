;(()=>{
 const walk=document.querySelector('.fx-walk')
 const buttons=[...walk.querySelectorAll('.fx-pick button')]
 const fan=walk.querySelector('.fx-fan')
 const stage=walk.querySelector('.fx-change')
 const src=['img/closet.webp','img/olive.webp']
 const wood=['Светлое дерево','Оливковый, подобрать к кухонным фасадам']
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const hook=walk.querySelector('.fx-hook')
 const slot=walk.querySelector('.fx-slot')
 const slider=stage.querySelector('.fx-slide')
 const both=walk.querySelector('.fx-both')
 let position=32,frame=0
 function reveal(value){
  position=value
  both.disabled=value===32
  both.textContent=both.disabled?'Две отделки':'Сравнить оба'
  stage.style.setProperty('--divide',value+'%')
  slider.value=Math.round(value)
  slider.setAttribute('aria-valuetext',value===0?'Только оливковый фасад':value===100?'Только светлое дерево':'Светлое дерево слева '+slider.value+'%, олива справа '+(100-slider.value)+'%')
 }
 function slideTo(value){
  cancelAnimationFrame(frame)
  if(reduced.matches||position===value){reveal(value);return}
  const from=position,time=performance.now()
  function tick(now){
   const t=Math.min(1,Math.max(0,(now-time)/450))
   reveal(t===1?value:from+(value-from)*(1-(1-t)**3))
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 function choose(i){
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  fan.classList.toggle('fx-dark',i===1)
  walk.classList.toggle('fx-olive',i===1)
  walk.querySelector('.fx-choice').textContent='В эскизе '+(i?'олива':'дерево')
  window.choice={'Кухня':'Светлое дерево и оливковые фасады','Шкаф в прихожей':wood[i]}
  window.choiceImage=src[i]
  dispatchEvent(new Event('choice'))
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{choose(i);slideTo(i===0?100:0)}))
 both.addEventListener('click',()=>slideTo(32))
 slider.addEventListener('pointerdown',()=>cancelAnimationFrame(frame))
 slider.addEventListener('input',()=>{cancelAnimationFrame(frame);reveal(slider.valueAsNumber)})
 choose(0)
 reveal(32)
 // A cut piece of ash, drawn at the same scale on the moving swatch and the two selectors.
 let tex='<svg xmlns="http://www.w3.org/2000/svg" width="180" height="290" viewBox="0 0 180 290">'
 for(let i=0;i<122;i++){
  const x=i*1.52-3,d=4*Math.sin(i/23)
  tex+='<path d="M'+x+' -1q'+d+' 74 '+(d+Math.sin(i/6)*3)+' 105t'+3*Math.cos(.3*i)+' 107t'+d+' 86" stroke="'+(i%4?'#693910':'#fff1c8')+'" opacity="'+(.045+.085*Math.cos(i*.79)**2)+'" stroke-width="'+(.75+.34*Math.sin(i))+'" fill="none"/>'
 }
 walk.style.setProperty('--fx-pattern','url("data:image/svg+xml,'+encodeURIComponent(tex+'</svg>')+'")')
 // Set endpoints on layout changes only. The sample travels by the gutter, away from the copy.
 let x0,y0,x1,y1,top,mobile,raf=0
 function size(){
  const base=walk.getBoundingClientRect(),h=hook.getBoundingClientRect(),s=slot.getBoundingClientRect()
  x0=h.left-base.left;y0=h.top-base.top
  x1=s.left-base.left;y1=s.top-base.top
  top=scrollY+base.top;mobile=innerWidth<=760
  move()
 }
 function paint(){
  raf=0
  const clip=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>x*x*(3-2*x)
  let t=clip((scrollY-top+Math.min(innerHeight*.54,y0)-y0)/(y1-y0))
  if(mobile)t=clip((scrollY-top)/Math.max(1,y1-.57*innerHeight))
  if(reduced.matches)t=t<=.5?0:1
  const ease=smooth(t)
  let x=x0+(x1-x0)*ease
  let y=y0+(y1-y0)*t
  let scale=1-.4*t
  if(!mobile){
   const transit=smooth(clip((t-.21)/.57))
   const gutter=innerWidth*.963
   x=x0+(gutter-x0)*smooth(clip(t/.31))+(x1-gutter)*transit
   y=y0+(y1-y0)*t
   scale-=.44*Math.sin(t*Math.PI)
  }
  if(mobile){
   // Let the two samples duck behind the paper edge while the text crosses the viewport.
   const out=smooth(clip(t/.19)),back=smooth(clip((t-.8)/.2))
   const edge=innerWidth+70
   x=x0+(edge-x0)*out+(x1-edge)*back
   y=y0+(y1-y0)*smooth(clip((t-.12)/.77))
   scale=1-.62*out+.39*back
  }
  fan.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+scale+') rotate('+(-12+22*ease)+'deg)'
  fan.style.visibility='visible'
 }
 function move(){if(!raf)raf=requestAnimationFrame(paint)}
 size()
 if(window.ResizeObserver)new ResizeObserver(size).observe(walk)
 document.fonts.ready.then(size)
 addEventListener('resize',size,{passive:true})
 addEventListener('scroll',move,{passive:true})
 addEventListener('pageshow',size)
 reduced.addEventListener('change',move)
})()
