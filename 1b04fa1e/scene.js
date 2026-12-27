;(()=>{
 'use strict'
 const $=sel=>document.querySelector(sel), all=sel=>Array.from(document.querySelectorAll(sel))
 const hero=$('.ns-house'),stage=$('.ns-stage'),range=$('.ns-stage input')
 const ends=all('.ns-key [data-ns]'),lights=all('.ns-clock [data-light]')
 const site=$('.ns-site'),film=$('#install'),play=$('#watch')
 const pair=$('.ns-pair'),label=$('.ns-film-label'),mid=$('.ns-mid'),blade=$('.ns-blade')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let touched=false,timer,frameRequest
 for(const button of lights)button.addEventListener('click',()=>{
  const bright=button.dataset.light==='day'
  hero.classList.toggle('day',bright)
  lights.forEach(el=>el.setAttribute('aria-pressed',el===button))
 })
 function selected(phase){
  ends.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ns===phase)))
  pair.setAttribute('aria-pressed',String(phase==='split'))
 }
 function compare(phase=range.value){
  site.dataset.scene='compare'
  if(!film.paused)film.pause()
  stage.hidden=false
  const steps=phase==='steps'
  range.hidden=blade.hidden=steps
  mid.hidden=!steps
  if(!steps)range.value=phase
  stage.style.setProperty('--ns-progress',range.value+'%')
  const k=steps||phase==='0'||phase==='100'?phase:'split'
  selected(k)
  const title={'0':'Проём',steps:'Без перил','100':'После сборки',split:'До и после'}
  label.textContent=title[k]
  range.setAttribute('aria-valuetext',k==='split'?'Лестница открыта на '+range.value+'%':title[k])
  if(!film.ended)play.textContent='Смотреть сборку'
 }
 compare()
 range.addEventListener('input',()=>{touched=true;compare()})
 ends.forEach(b=>b.addEventListener('click',()=>{
  touched=true
  compare(b.getAttribute('aria-pressed')==='true'?'50':b.dataset.ns)
 }))
 pair.addEventListener('click',()=>{touched=true;compare('50')})
 function update(){
  if(!stage.hidden)return
  const t=film.currentTime
  const text=t<.18?'Проём':t<.96?'Основание':t<2.39?'Ступени':t<4.05?'Стойки':t<4.97?'Поручень':'После сборки'
  if(label.textContent!==text)label.textContent=text
  site.style.setProperty('--ns-watched',String(t/film.duration||0))
 }
 function track(){
  update()
  if(!film.paused&&!film.ended)frameRequest=requestAnimationFrame(track)
 }
 function showFilm(){
  stage.hidden=true
  site.dataset.scene='film'
  selected('')
  update()
 }
 play.addEventListener('click',()=>{
  touched=true
  if(!stage.hidden){
   if(!film.ended&&film.currentTime>0)film.currentTime=0
   showFilm()
  }
 })
 film.addEventListener('play',()=>{
  showFilm()
  cancelAnimationFrame(frameRequest)
  site.classList.add('ns-running')
  track()
 })
 film.addEventListener('pause',()=>{
  cancelAnimationFrame(frameRequest)
  site.classList.remove('ns-running')
  if(!stage.hidden&&!film.ended)requestAnimationFrame(()=>{
   if(!stage.hidden&&!film.ended)play.textContent='Смотреть сборку'
  })
 })
 film.addEventListener('ended',()=>{if(stage.hidden)compare('100')})
 film.addEventListener('error',()=>{
  compare('50');play.hidden=true
  $('.ns-copy>p').textContent='Сдвиньте линию и сравните комнату до и после монтажа. Три фотографии под кадром покажут этапы сборки.'
 })
 $('#ns-start').addEventListener('click',()=>{
  touched=true
  clearTimeout(timer)
  const start=()=>{if(!play.hidden&&film.paused)play.click()}
  if(motion.matches)start()
  else setTimeout(start,470)
 })
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   if(entries[0].intersectionRatio<.65){clearTimeout(timer);return}
   if(!touched&&!motion.matches&&!navigator.connection?.saveData)timer=setTimeout(()=>{
    if(!touched&&!motion.matches&&film.paused&&!play.hidden)play.click()
   },420)
  },{threshold:[.65]})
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
 const shotLink=document.createElement('a')
 shotLink.href='#detail'
 shotLink.hidden=true
 shotLink.className='ns-shot-link'
 shotLink.innerHTML='<span><img alt="Фото проёма для замера"><i aria-hidden="true" hidden></i></span><strong>Ваш проём</strong><small>Изменить отметку ↑</small>'
 $('.fin15 .selected-case').append(shotLink)
 $('.fin15 .send-line small').textContent='Вставьте текст в WhatsApp. Сохранённый JPG приложите к сообщению вручную.'
 const tasks=document.createElement('div')
 tasks.className='ns-tasks'
 tasks.innerHTML='<p>Что обсудить с мастером?</p><button type="button" aria-pressed="false"><img loading="lazy" src="img/twilight.webp" width="1536" height="1024" alt="">Подсветку<i aria-hidden="true">+</i></button><button type="button" aria-pressed="false"><img loading="lazy" src="img/detail.webp" width="1888" height="1416" alt="">Поручень<i aria-hidden="true">+</i></button>'
 $('.fin15 .selected-case').prepend(tasks)
 const requests=all('.ns-tasks button')
 requests.forEach((b,j)=>b.addEventListener('click',()=>[ask,handle][j].click()))
 let tone=0,snapshot=null,source='',generation=0,prepared='',angle='room'
 const viewpoints=all('.ns-view button')
 const query=$('#ns-query'),dot=$('.finder i'),marker=$('.mark-upload')
 const question=$('.ns-question'),opening=$('.ch15 .attach'),prompt=$('#ns-opening-note')
 const privacy=prompt.textContent
 let condition='',point=0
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
  if(snapshot&&prepared)state['Покрытие пола']='Фрагмент фотографии в эскизе'
  if(condition)state['Сейчас на месте']=condition==='built'?'Ступени уже есть':'Пустой проём'
  if(query.value.trim()&&!marker.hidden&&!dot.hidden)state['Вопрос по метке']=query.value.trim()
  window.choice=state
  window.choiceImage=prepared||item.getAttribute('src')
  receipt.textContent=sample
  note.textContent='Визуализация'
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
   const full=images[tone],edge=images[tone+2]
   if(full.naturalWidth&&full.complete&&edge.naturalWidth&&edge.complete){
    const c=document.createElement('canvas');c.width=1312;c.height=984
    const ctx=c.getContext('2d')
    ctx.fillStyle='#f1ede5';ctx.fillRect(0,0,c.width,c.height)
    ctx.drawImage(full,0,0,920,690)
    const w=384*edge.naturalHeight/690
    ctx.drawImage(edge,(edge.naturalWidth-w)*.67,0,w,edge.naturalHeight,928,0,384,690)
    ctx.drawImage(floor,0,698,c.width,286)
    ctx.fillStyle='#181b22d9';ctx.fillRect(29,907,177,53)
    ctx.fillStyle='white';ctx.font='500 27px Manrope,Arial,sans-serif';ctx.fillText('Ваш пол',59,942)
    try{prepared=c.toDataURL('image/jpeg',.94)}
    catch{status.textContent='Чтобы сохранить фото пола в эскиз, откройте сайт через браузер по публичной ссылке.'}
   }
  }
  reflect()
 }
 function showAngle(next){
  if(angle!==next&&view.classList.contains('ns-zoom'))magnify(50,60)
  angle=next
  viewpoints.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===angle)))
  images.forEach((img,j)=>{
   const current=img.dataset.shot===angle&&j%2===tone
   img.toggleAttribute('data-current',current)
   img.setAttribute('aria-hidden',String(!current))
  })
 }
 viewpoints.forEach(b=>b.addEventListener('click',()=>showAngle(b.dataset.view)))
 function setTone(i){
  tone=i
  options.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
  showAngle(angle)
  descr.textContent=options[i].textContent.trim()
  compose()
 }
 options.forEach((b,i)=>b.addEventListener('click',()=>setTone(i)))
 images.forEach((image,i)=>image.addEventListener('load',()=>{if(snapshot&&i%2===tone)compose()}))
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
  $('.ns-upload label span').textContent='Добавить фото пола'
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
   images.forEach(img=>img.loading='eager')
   showAngle('edge')
   paint();compose()
   if(matchMedia('(max-width:740px)').matches) $('.ns-floor').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
  }catch{URL.revokeObjectURL(link);if(generation===token)status.textContent='Снимок не открылся. Выберите другое фото.'}
 })
 pos.addEventListener('input',paint)
 pos.addEventListener('change',compose)
 demo.addEventListener('load',()=>{if(!snapshot)paint()})
 const shot=$('.finder img'),replica=$('.ns-shot-link img'),copyMark=$('.ns-shot-link i')
 const guidance=all('.ns-jots button'),notes=all('.ns-guide-line>span')
 const context=all('.ns-condition button'),shots=all('.ns-window>img'),hint=$('#ns-survey-tip')
 const frameHelp=hint.textContent
 function explain(){
  if(!marker.hidden)hint.textContent='Поставьте метку на своём снимке и добавьте вопрос. Он попадёт в сообщение мастеру вместе с описанием места.'
  else hint.textContent=condition==='built'?'Покажите нижние ступени крупно. Мастеру важно увидеть стык с полом, край ступени и ограждение.':frameHelp
 }
 function guide(i){
  point=i
  guidance.forEach((el,j)=>{
   el.setAttribute('aria-pressed',String(i===j))
   el.setAttribute('aria-label',(j+1)+'. '+notes[j+(condition==='built'?3:0)].querySelector('strong').textContent)
  })
  notes.forEach((note,j)=>note.hidden=j!==point+(condition==='built'?3:0))
 }
 context.forEach((button,j)=>button.addEventListener('click',()=>{
  condition=button.dataset.condition
  const built=condition==='built'
  $('.ns-guide').classList.toggle('has-steps',built)
  explain()
  context.forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',String(i===j))
   shots[i].setAttribute('aria-hidden',String(i!==j))
  })
  $('.attach .filelabel').textContent=built?'Ступени у пола':'Проём во всю высоту'
  guide(0)
  reflect()
 }))
 guidance.forEach((el,i)=>el.addEventListener('click',()=>guide(i)))
 $('.ns-guide-line button').addEventListener('click',()=>guide((point+1)%guidance.length))
 function showDot(){
  const hasMark=!marker.hidden&&!dot.hidden
  question.hidden=$('#ns-unmark').hidden=copyMark.hidden=!hasMark
  if(hasMark){
   copyMark.style.left=dot.style.left
   copyMark.style.top=dot.style.top
  }else if(query.value){
   query.value=''
   reflect()
  }
 }
 new MutationObserver(showDot).observe(dot,{attributes:true,attributeFilter:['hidden','style']})
 $('#ns-unmark').addEventListener('click',()=>$('.finder').focus({preventScroll:true}))
 query.addEventListener('input',reflect)
 function showShot(){
  const hasSource=!marker.hidden&&shot.hasAttribute('src')
  explain()
  shotLink.hidden=!hasSource
  $('.ns-guide').hidden=hasSource
  $('.ns-upload-open').textContent=hasSource?'Заменить фото':'Добавить фото проёма'
  if(hasSource){
   replica.src=shot.src
   prompt.textContent='Фото проёма останется в браузере и войдёт в ваш JPG.'
  }else{
   replica.removeAttribute('src')
   if(!opening.querySelector('input').files.length)prompt.textContent=privacy
  }
  showDot()
 }
 new MutationObserver(showShot).observe(shot,{attributes:true,attributeFilter:['src']})
 opening.querySelector('input').addEventListener('change',()=>{
  const input=opening.querySelector('input')
  if(!input.files.length)return
  prompt.textContent='Открываем снимок…'
  // The common file handler reports invalid files near the result. Mirror that next to the file field.
  const failed=new MutationObserver(()=>{
   const message=$('.fin15 .live').textContent
   if(message&&input.files.length===0&&!opening.dataset.ready)prompt.textContent=message
   if(message||opening.dataset.ready)failed.disconnect()
  })
  failed.observe($('.fin15 .live'),{childList:true})
  failed.observe(opening,{attributes:true,attributeFilter:['data-ready']})
 })
 shot.addEventListener('load',()=>{
  $('.finder').style.width='min(100%,'+(shot.naturalWidth/shot.naturalHeight*60)+'vh)'
  if(matchMedia('(max-width:910px)').matches)marker.scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})
 })
 showShot()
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
