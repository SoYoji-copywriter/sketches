;(()=>{
 'use strict'
 const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel))
 const hero=$('.ns-house'),stage=$('.ns-stage'),range=$('.ns-stage input')
 const ends=all('.ns-key button'),lights=all('.ns-clock [data-light]')
 const site=$('.ns-site'),film=$('#install'),play=$('#watch')
 const strip=$('.ns-key'),pair=$('.ns-pair'),label=$('.ns-film-label')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let touched=false
 for(const button of lights)button.addEventListener('click',()=>{
  const bright=button.dataset.light==='day'
  hero.classList.toggle('day',bright)
  lights.forEach(el=>el.setAttribute('aria-pressed',el===button))
 })
 function compare(){
  stage.style.setProperty('--ns-progress',range.value+'%')
  const s=range.value==0?'До монтажа':range.value==100?'С поручнем':range.value+'% с перилами'
  range.setAttribute('aria-valuetext',s)
  label.textContent=s
  ends.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ns===range.value)))
 }
 range.addEventListener('input',compare)
 ends.forEach(b=>b.addEventListener('click',()=>{
  range.value=b.getAttribute('aria-pressed')==='true'?50:b.dataset.ns
  compare()
 }))
 function present(scene){
  if(scene!=='film')film.pause()
  site.dataset.scene=scene
  stage.hidden=strip.hidden=scene!=='compare'
  pair.setAttribute('aria-pressed',String(scene==='compare'))
  if(scene==='compare')compare()
  else update()
 }
 pair.addEventListener('click',()=>{
  touched=true
  if(site.dataset.scene==='compare'){present('film');return}
  range.value='54'
  present('compare')
 })
 function update(){
  if(!stage.hidden)return
  const p=film.currentTime/film.duration||0
  label.textContent=p<.07?'До монтажа':p<.72?'Установка стоек':p<.99?'Монтаж поручня':'После монтажа'
  site.style.setProperty('--ns-watched',String(p))
 }
 play.addEventListener('click',()=>{
  touched=true
  if(site.dataset.scene!=='film'){
   if(!film.ended&&film.currentTime>0)film.currentTime=0
   present('film')
  }
 })
 film.addEventListener('play',()=>{present('film');site.classList.add('ns-running')})
 film.addEventListener('pause',()=>site.classList.remove('ns-running'))
 film.addEventListener('timeupdate',update)
 film.addEventListener('ended',()=>{
  if(site.dataset.scene!=='film')return
  range.value='100'
  present('compare')
 })
 film.addEventListener('error',()=>{
  range.value='54';present('compare');play.hidden=true
 })
 $('#ns-start').addEventListener('click',()=>{
  touched=true
  clearTimeout(timer)
  const start=()=>{if(film.paused)play.click()}
  if(motion.matches)start()
  else timer=setTimeout(start,470)
 })
 let timer
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries[0].intersectionRatio<.7){clearTimeout(timer);return}
   if(!touched&&!motion.matches&&!navigator.connection?.saveData)timer=setTimeout(()=>{
    if(!touched&&!motion.matches&&film.paused)play.click()
   },350)
  },{threshold:[.7]})
  observer.observe($('.ns-rail'))
 }
 const options=all('.ns-list button'),images=all('.ns-macro img')
 const descr=$('.ns-joint figcaption strong'),view=$('.ns-macro'),zoom=$('.ns-macro button')
 const ask=$('#ns-ask'),both=$('#ns-both'),handle=$('.ns-handle')
 const on=b=>b.getAttribute('aria-pressed')==='true'
 const file=$('#ns-file'),box=$('.ns-trim'),pos=$('#ns-position'),mini=$('.ns-trim img')
 const floor=$('#ns-strip'),frag=$('.ns-trim i'),status=$('#ns-status'),remove=$('#ns-reset')
 const helper=status.textContent,canvas=floor.getContext('2d')
 const receipt=$('.fin15 .result-heading h2'),note=$('.fin15 .result-pic small')
 const picture=$('.fin15 .result-pic')
 const album=document.createElement('div')
 album.className='ns-album'
 picture.before(album)
 album.append($('.fin15 .result-heading'),picture)
 const next=document.createElement('a')
 next.href='#order'
 next.className='ns-review'
 next.textContent='Проверить запрос на замер ↓'
 $('.ch15 .survey').append(next)
 const tasks=document.createElement('div')
 tasks.className='ns-tasks'
 tasks.innerHTML='<p>Что обсудить с мастером?</p><button type="button" aria-pressed="false"><img loading="lazy" src="img/twilight.webp" width="1536" height="1024" alt="">Подсветку<i aria-hidden="true">+</i></button><button type="button" aria-pressed="false"><img loading="lazy" src="img/detail.webp" width="1888" height="1416" alt="">Поручень<i aria-hidden="true">+</i></button>'
 $('.fin15 .selected-case').prepend(tasks)
 const requests=all('.ns-tasks button')
 requests.forEach((b,j)=>b.addEventListener('click',()=>[ask,handle][j].click()))
 let tone=0,snapshot=null,source='',stamp='',generation=0,prepared=''
 const demo=$('.ns-glow img')
 function reflect(){
  const item=images[tone],sample=tone?'Тёмный орех':'Светлый дуб'
  const state={'Оттенок ступеней':sample}
  if(on(both))state['К замеру']='Показать оба образца'
  requests.forEach((b,j)=>{
   const chosen=on([ask,handle][j])
   b.setAttribute('aria-pressed',String(chosen))
   b.querySelector('i').textContent=chosen?'✓':'+'
  })
  const questions=[]
  if(on(ask))questions.push('подсветку ступеней и поручня')
  if(on(handle))questions.push('деревянный поручень на тёмных стойках')
  if(questions.length)state['Обсудить']=questions.join(', ')
  if(snapshot)state['Покрытие пола']='Фрагмент фотографии в эскизе'
  window.choice=state
  window.choiceImage=prepared||item.getAttribute('src')
  receipt.textContent=sample
  note.textContent=snapshot&&prepared?'Ступень и ваш пол · визуализация':'Визуализация'
  picture.classList.toggle('ns-personal',!!prepared)
  dispatchEvent(new Event('choice'))
 }
 function paint(){
  const img=snapshot||demo
  if(!img.naturalWidth)return
  const w=img.naturalWidth,h=img.naturalHeight
  const ratio=floor.width/floor.height
  const width=snapshot?Math.min(w,h*ratio):w*.35
  const height=width/ratio
  const fraction=snapshot?Number(pos.value)/100:1
  const left=snapshot?(w-width)*fraction:w*.044,top=(h-height)*fraction
  frag.style.cssText='top:'+top/h*100+'%;left:'+left/w*100+'%;height:'+height/h*100+'%;width:'+width/w*100+'%'
  pos.setAttribute('aria-valuetext',fraction<.34?(width<w?'Левый край':'Сверху'):fraction>.66?(width<w?'Правый край':'Снизу'):'Середина')
  canvas.fillStyle='#f1ede5';canvas.fillRect(0,0,floor.width,floor.height)
  canvas.drawImage(img,left,top,width,height,0,0,floor.width,floor.height)
 }
 function compose(){
  prepared=''
  if(snapshot){
   const image=images[tone]
   if(image.naturalWidth&&image.complete){
    const c=document.createElement('canvas');c.width=1312;c.height=984
    const ctx=c.getContext('2d')
    const ratio=c.width/image.naturalWidth
    const h=690
    ctx.drawImage(image,0,Math.max(0,image.naturalHeight-h/ratio)*.83,image.naturalWidth,h/ratio,0,0,c.width,h)
    ctx.fillStyle='#f1ede5';ctx.fillRect(0,h,c.width,6)
    ctx.drawImage(floor,0,h+6,c.width,c.height-h-6)
    ctx.fillStyle='#181b22d9';ctx.fillRect(29,907,177,53)
    ctx.fillStyle='white';ctx.font='500 27px Manrope,Arial,sans-serif';ctx.fillText('Ваш пол',59,942)
    try{prepared=c.toDataURL('image/jpeg',.94)}
    catch{status.textContent='Чтобы сохранить фото пола в эскиз, откройте сайт через браузер по публичной ссылке.'}
   }
  }
  reflect()
 }
 function setTone(i){
  tone=i
  options.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  images.forEach((img,j)=>img.setAttribute('aria-hidden',String(i!==j)))
  descr.textContent=options[i].textContent.trim()
  view.style.setProperty('--ns-nut',String(i))
  compose()
 }
 options.forEach((b,i)=>b.addEventListener('click',()=>setTone(i)))
 images.forEach((image,i)=>image.addEventListener('load',()=>{if(snapshot&&i===tone)compose()}))
 const added=new Map([[ask,'Подсветка в запросе'],[both,'Оба образца в запросе'],[handle,'Поручень в запросе']])
 for(const btn of [ask,both,handle]){
  const el=btn.querySelector('i,b'),text=btn.querySelector('span'),initial=text.textContent
  btn.setAttribute('aria-label',initial)
  btn.addEventListener('click',()=>{
   btn.setAttribute('aria-pressed',String(!on(btn)))
   el.textContent=on(btn)?'✓':'+'
   text.textContent=on(btn)?added.get(btn):initial
   reflect()
  })
 }
 function reset(){
  ++generation
  if(source)URL.revokeObjectURL(source)
  source='';snapshot=null;box.hidden=true;mini.removeAttribute('src')
  file.value='';pos.value='50'
  $('.ns-upload label span').textContent='Примерить к своему полу'
  $('.ns-floor .ns-tag').textContent='Пример пола';status.textContent=helper
  paint();compose()
 }
 remove.addEventListener('click',()=>{reset();file.focus()})
 file.addEventListener('change',async()=>{
  const f=file.files[0]
  if(!f)return
  reset()
  if(!['image/jpeg','image/webp','image/png'].includes(f.type)||f.size>26*1024*1024){status.textContent='Выберите фото JPG, PNG или WebP до 26 МБ.';return}
  const link=URL.createObjectURL(f),img=new Image(),token=++generation
  img.src=link
  try{
   await img.decode()
   if(generation!==token){URL.revokeObjectURL(link);return}
   snapshot=img;source=link;mini.src=link;box.hidden=false
   $('.ns-upload label span').textContent='Сменить фото пола'
   $('.ns-floor .ns-tag').textContent='Ваш пол'
   status.textContent='В JPG сохранится полоса в рамке. Снимок останется на вашем устройстве.'
   paint();compose()
   if(matchMedia('(max-width:740px)').matches) $('.ns-floor').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
  }catch{URL.revokeObjectURL(link);if(generation===token)status.textContent='Снимок не открылся. Выберите другое фото.'}
 })
 pos.addEventListener('input',paint)
 pos.addEventListener('change',compose)
 demo.addEventListener('load',()=>{if(!snapshot)paint()})
 paint();setTone(0)
 function magnify(x,y){
  const active=view.classList.toggle('ns-zoom'),name=active?'Вернуть общий вид':'Увеличить фрагмент'
  if(active){
   view.style.setProperty('--ns-x',x+'%')
   view.style.setProperty('--ns-y',y+'%')
  }
  zoom.setAttribute('aria-label',name)
  zoom.setAttribute('aria-pressed',String(active))
  zoom.title=name
 }
 zoom.addEventListener('click',()=>magnify(56,60))
 view.addEventListener('click',e=>{
  if(zoom.contains(e.target))return
  const b=view.getBoundingClientRect()
  magnify((e.clientX-b.left)/b.width*100,(e.clientY-b.top)/b.height*100)
 })
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view.classList.contains('ns-zoom'))magnify(50,60)})
})()
