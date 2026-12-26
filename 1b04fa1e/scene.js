;(()=>{
 const stage=document.querySelector('.ns-stage'),range=stage.querySelector('input')
 const ends=[...document.querySelectorAll('.ns-key button')]
 function compare(){
  stage.style.setProperty('--ns-progress',range.value+'%')
  range.setAttribute('aria-valuetext',range.value==0?'Без перил':range.value==100?'С перилами':range.value+'% с перилами')
  ends.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ns===range.value)))
 }
 range.addEventListener('input',compare)
 ends.forEach(b=>b.addEventListener('click',()=>{
  range.value=b.getAttribute('aria-pressed')==='true'?50:b.dataset.ns
  compare()
 }))
 compare()
 const site=document.querySelector('.ns-site')
 const film=document.getElementById('install'),play=document.getElementById('watch')
 const strip=document.querySelector('.ns-key'),back=document.querySelector('.ns-return')
 const pair=document.querySelector('.ns-pair')
 function present(scene){
  if(scene!=='film')film.pause()
  site.dataset.scene=scene
  stage.hidden=strip.hidden=scene!=='compare'
  back.hidden=scene==='story'
  pair.setAttribute('aria-pressed',String(scene==='compare'))
  if(scene!=='film')play.textContent='Смотреть сборку'
 }
 pair.addEventListener('click',()=>{
  if(site.dataset.scene==='compare'){present('story');return}
  if(film.ended){range.value='65';compare()}
  present('compare')
 })
 back.addEventListener('click',()=>{present('story');play.focus({preventScroll:true})})
 play.addEventListener('click',()=>{
  if(site.dataset.scene!=='film'){
   if(!film.ended&&film.currentTime>0)film.currentTime=0
   present('film')
  }
 })
 film.addEventListener('play',()=>{
  present('film')
  site.classList.add('ns-running')
 })
 film.addEventListener('pause',()=>{
  site.classList.remove('ns-running')
  if(site.dataset.scene!=='film')queueMicrotask(()=>play.textContent='Смотреть сборку')
 })
 film.addEventListener('ended',()=>{
  if(site.dataset.scene!=='film')return
  range.value='100'
  compare()
  present('compare')
 })
 film.addEventListener('timeupdate',()=>site.style.setProperty('--ns-watched',String(film.currentTime/film.duration||0)))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&site.dataset.scene!=='story'){
   present('story')
   play.focus({preventScroll:true})
  }
 })
 const options=[...document.querySelectorAll('.ns-list button')]
 const view=document.querySelector('.ns-macro'),zoom=view.querySelector('button')
 const descr=document.querySelector('.ns-joint strong')
 const images=[...view.querySelectorAll('img')]
 function setTone(i){
  options.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  images.forEach((img,j)=>img.setAttribute('aria-hidden',String(i!==j)))
  descr.textContent=options[i].textContent.trim()
  view.style.setProperty('--ns-nut',String(i))
  window.choice={'Оттенок ступеней':descr.textContent}
  window.choiceImage=images[i].getAttribute('src')
  dispatchEvent(new Event('choice'))
 }
 options.forEach((b,i)=>b.addEventListener('click',()=>setTone(i)))
 setTone(0)
 function magnify(x,y){
  const active=view.classList.toggle('ns-zoom')
  const label=active?'Вернуть общий вид':'Увеличить фрагмент'
  if(active){
   view.style.setProperty('--ns-x',x+'%')
   view.style.setProperty('--ns-y',y+'%')
  }
  zoom.setAttribute('aria-label',label)
  zoom.setAttribute('aria-pressed',String(active))
  zoom.title=label
 }
 zoom.addEventListener('click',()=>magnify(50,60))
 view.addEventListener('click',e=>{
  if(zoom.contains(e.target))return
  const b=view.getBoundingClientRect()
  magnify((e.clientX-b.left)/b.width*100,(e.clientY-b.top)/b.height*100)
 })
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view.classList.contains('ns-zoom'))magnify(50,60)})
})()
