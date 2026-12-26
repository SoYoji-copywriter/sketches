;(()=>{
 const toggle=document.querySelector('.re-power'),room=document.querySelector('.re-dusk')
 toggle.addEventListener('click',()=>{
  const dark=room.classList.toggle('re-dark')
  toggle.setAttribute('aria-checked',String(!dark))
  toggle.querySelector('span').textContent=dark?'Включить свет':'Выключить свет'
 })
 const panel=document.querySelector('.re-show')
 const zones=[...panel.querySelectorAll('.re-keys button')]
 const off=panel.querySelector('#re-off')
 const label=panel.querySelector('#re-legend')
 const view=panel.querySelector('.re-front')
 const names=['слева','в центре','справа']
 const section=['левую','среднюю','правую']
 const nameOf=m=>'img/light'+m+'.webp'
 let mask=2,last=2,shown=2,current=panel.querySelector('#re-current'),ticket=0
 function display(){
  const url=nameOf(mask),rev=++ticket,nextMask=mask
  if(shown===mask)return
  const next=new Image()
  next.src=url
  next.alt='Открытый шкаф. '+label.textContent
  next.decode().then(()=>{
   if(rev!==ticket)return
   const prev=current
   shown=nextMask
   current=next
   prev.after(next)
   const done=()=>prev.remove()
   if(matchMedia('(prefers-reduced-motion:reduce)').matches||!next.animate)done()
   else next.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'}).finished.then(done,done)
  }).catch(()=>{if(rev===ticket)label.textContent='Не удалось обновить вид. Выбор сохранён.'})
 }
 function reflect(){
  zones.forEach((b,i)=>b.setAttribute('aria-pressed',String(!!(mask&(1<<i)))))
  const on=names.filter((_,i)=>mask&(1<<i))
  document.querySelectorAll('.re-lines path[data-zone]').forEach((el,j)=>el.classList.toggle('re-burning',!!(mask&(1<<j))))
  label.textContent=mask===7?'Свет во всех секциях':mask?'Подсветка '+on.join(' и '):'Свет с потолка'
  off.setAttribute('aria-pressed',String(!mask))
  off.querySelector('span').textContent=mask?'Только потолочный свет':'Вернуть подсветку'
  const note=mask===7?'Подсветить все секции':mask?'Подсветить '+section.filter((_,i)=>mask&(1<<i)).join(' и ')+(on.length===1?' секцию':' секции'):'Только потолочный свет, без встроенной подсветки'
  window.choice={'Гардеробная':note}
  window.choiceImage=nameOf(mask)
  dispatchEvent(new Event('choice'))
  display()
 }
 zones.forEach((b,i)=>b.addEventListener('click',()=>{
  if(mask)last=mask
  mask^=1<<i
  reflect()
 }))
 off.addEventListener('click',()=>{
  if(mask){last=mask;mask=0}else mask=last
  reflect()
 })
 const logo=document.querySelector('.re-lines')
 logo.lastElementChild.remove()
 for(let n=0;n<3;n++){
  const bar=document.createElementNS('http://www.w3.org/2000/svg','path')
  bar.dataset.zone=n
  bar.setAttribute('d','M'+(6+24*n)+' 6 h12')
  logo.append(bar)
 }
 reflect()
 if('IntersectionObserver' in window&&!navigator.connection?.saveData){
  const io=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)return
   io.disconnect()
   for(const i of [0,3,6,7,1,4,5]){
    const p=new Image()
    p.fetchPriority='low'
    p.src=nameOf(i)
   }
  },{rootMargin:'180px'})
  io.observe(view)
 }
})()
