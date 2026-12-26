;(()=>{
 const walk=document.querySelector('.fx-walk')
 const buttons=[...walk.querySelectorAll('.fx-pick button')]
 const stage=walk.querySelector('.fx-change')
 const src=['img/closet.webp','img/olive.webp']
 const wood=['Светлое дерево','Оливковый, подобрать к кухонным фасадам']
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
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
  walk.classList.toggle('fx-olive',i===1)
  walk.querySelector('.fx-choice').textContent='В эскизе '+(i?'олива':'дерево')
  window.choice={...window.choice,'Кухня':'Светлое дерево и оливковые фасады','Шкаф в прихожей':wood[i]}
  window.choiceImage=src[i]
  dispatchEvent(new Event('choice'))
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{choose(i);slideTo(i===0?100:0)}))
 both.addEventListener('click',()=>slideTo(32))
 slider.addEventListener('pointerdown',()=>cancelAnimationFrame(frame))
 slider.addEventListener('input',()=>{cancelAnimationFrame(frame);reveal(slider.valueAsNumber)})
 choose(0)
 reveal(32)

 const cover=walk.querySelector('.fx-cover'),door=walk.querySelector('.fx-primary'),next=walk.querySelector('.fx-open')
 function setView(show){
  cover.classList.toggle('fx-wide',show)
  const copy=walk.querySelector('.fx-title')
  copy.querySelector('h1').innerHTML=show?'Из кухни<br>в прихожую':'Шкаф в тон<br>кухне'
  copy.querySelector('p').textContent=show?'А если повторить только дерево? Сравните два шкафа в одной прихожей.':'Делаем мебель на заказ в Чебоксарах. Подберём фасады и ручки к вашей кухне.'
  if(!reduced.matches&&copy.animate)copy.animate([{opacity:.55},{opacity:1}],{duration:500,easing:'ease-out'})
  door.querySelector('span').textContent=show?'Примерить фасады':'Открыть двери'
  next.querySelector('span').textContent=show?'К фасадам':'К примерке'
  next.href=show?'#top':'#studio'
 }
 walk.querySelector('.fx-doorway').onclick=()=>setView(!cover.classList.contains('fx-wide'))
 next.onclick=e=>{
  if(cover.classList.contains('fx-wide')){e.preventDefault();setView(false)}
 }
 door.onclick=()=>{
  if(cover.classList.contains('fx-wide')){
   const studio=document.getElementById('studio')
   studio.tabIndex=-1
   studio.focus({preventScroll:true})
   location.hash='studio'
   studio.scrollIntoView()
   return
  }
  setView(true)
 }
 cover.addEventListener('keydown',e=>{if(e.key==='Escape')setView(false)})
 const materials=[...walk.querySelectorAll('.fx-parts button')]
 const pins=[...walk.querySelectorAll('.fx-anchors button')]
 const wishes=[...document.querySelectorAll('#detail .wish')]
 const lens=walk.querySelector('.fx-lens')
 const active=b=>b?.getAttribute('aria-pressed')==='true'
 const mirror=i=>{
  const on=active(wishes[i])
  for(const item of [materials[i],pins[i]])item.setAttribute('aria-pressed',String(on))
 }
 function inspect(index){
  if(!wishes[index])return
  wishes[index].click()
 }
 function updateLens(index){
  mirror(index)
  const i=active(wishes[index])?index:wishes.findIndex(active)
  lens.hidden=i<0
  if(i<0)return
  const p=pins[i]
  for(const axis of ['x','y'])lens.style.setProperty('--l'+axis,p.style.getPropertyValue('--'+axis))
  if(!reduced.matches&&lens.animate)lens.animate([{transform:'scale(.83)',opacity:.18},{transform:'scale(1)',opacity:1}],{duration:280,easing:'cubic-bezier(.12,.7,.21,1)'})
 }
 wishes.forEach((wish,i)=>{
  if(!materials[i])return
  materials[i].onclick=pins[i].onclick=()=>inspect(i)
  new MutationObserver(()=>updateLens(i)).observe(wish,{attributes:true,attributeFilter:['aria-pressed']})
  mirror(i)
 })
 const extra=walk.querySelector('.fx-request')
 extra.onclick=()=>{
  const next=!active(extra)
  extra.setAttribute('aria-pressed',String(next))
  extra.textContent=next?'Выкрасы в запросе':'Попросить выкрасы'
  if(next)window.choice['На замере']='Хочу сравнить выкрасы в двух комнатах'
  else delete window.choice['На замере']
  dispatchEvent(new Event('choice'))
 }
})()
