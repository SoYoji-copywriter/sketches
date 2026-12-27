;(()=>{
 window.nvTour7=true
 const $=q=>document.querySelector(q), zones=[...document.querySelectorAll('.nvFlat button')],list=$('#nvList')
 const fields=[['Длина стены'],['Ширина ниши','Высота ниши'],['Ширина ниши','Высота ниши']]
 const unpack=[false,false,false],open=$('#nvOpen'),pic=$('#nvPic')
 const images=['dining','hero','guest'],opened=['pullout','open','access']
 const opts=[...document.querySelectorAll('.utilities .wish')],tabs=[...document.querySelectorAll('.nvAccess button')]
 const notes=[new Set(),new Set(),new Set()]
 let zone=0,bath=1,wantPull=false
 const drawer=$('#nvDrawer'),want=$('#nvWant'),walk=$('#nvWalk')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const result=document.createElement('div')
 result.className='nvRebuild'
 result.innerHTML='<div class="nvParts" aria-hidden="true">'+zones.map((b,i)=>'<img loading="lazy" src="img/room'+i+'.webp" width="1792" height="1120" alt="">').join('')+'</div><div class="nvPartsList" role="group" aria-label="Что включить в расчёт">'+zones.map((b,i)=>'<button data-part="'+i+'"><strong>'+b.textContent+'</strong><span></span></button>').join('')+'</div><small>Показана компоновка. Ваши размеры подписаны в миллиметрах.</small>'
 $('.selected-case').prepend(result)
 const minis=[...result.querySelectorAll('img')],partsBtns=[...result.querySelectorAll('button')]
 partsBtns.forEach((b,i)=>b.onclick=()=>{
  const cb=rows[i].querySelector('input');cb.checked=!cb.checked;report()
 })
 const watch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){result.classList.add('complete');watch.disconnect()}
 },{threshold:.18}):null
 if(watch&&!motion.matches){result.classList.add('assembling');watch.observe(result)}

 list.innerHTML=fields.map((row,i)=>'<div class="nvLine"><div class="nvPiece"><img loading="lazy" alt="" src="img/'+images[i]+'.webp"><span>Визуализация</span>'+row.map((f,j)=>'<div aria-hidden="true" class="nvDim nvAxis'+j+'"><b>'+(j?'Высота':i?'Ширина':'Длина')+'</b></div>').join('')+'</div><label class="nvInclude"><input type="checkbox" checked>'+zones[i].textContent+'</label>'+row.map(f=>'<label class="nvField">'+f+', мм<input inputmode="decimal" maxlength="14" placeholder="мм" autocomplete="off" aria-label="'+zones[i].textContent+', '+f+', мм"><small class="nvHelp" role="status"></small></label>').join('')+'<output></output></div>').join('')
 const rows=[...list.children], included=i=>rows[i].querySelector('input').checked
 function syncAccess(){
  const any=included(1)||included(2)
  if(!included(bath))bath=included(1)?1:2
  $('.ch2').classList.toggle('nvSolo',!any)
  $('.utilities h2').textContent=any?'За дверцами':'Стена кухни'
  $('.nvGuide').textContent=any?'Отметьте, к чему нужен доступ в каждом санузле. Переключайтесь между комнатами, чтобы сравнить примеры.':'Снимите стену целиком. Покажите, где расположены трубы, розетки и вентиляция.'
  $('.nvAccess').hidden=!any
  $('.utilities .wishes').hidden=!any
  $('.inspection a').hidden=!any
  const view='img/'+(any?(bath===1?'detail':'meters'):'kitchen')+'.webp'
  if($('.inspection img').getAttribute('src')!==view)$('.inspection img').src=view
  $('.utilities .helper').textContent=any?'На фото ниши захватите обе боковые стены. Добавьте по одному снимку на каждое изделие.':'Вся длина стены должна попасть в кадр.'
  $('.ch2').hidden=!any&&!included(0)
  $('.inspection img').alt=any?(bath===1?'Трубы с кранами за створками первого шкафа':'Счётчики во втором шкафу'):'Визуализация кухни'
  $('.inspection figcaption').textContent=any?'Визуализация · '+(bath===1?'краны':'счётчики'):'Визуализация'
  tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',j+1===bath);b.disabled=!included(j+1)})
  opts.forEach(b=>b.setAttribute('aria-pressed',notes[bath].has(b.textContent)))
  $('.nvTotal a').firstChild.textContent=any?'Проверить доступ к трубам':included(0)?'Добавить фото кухни':'Обсудить с Дмитрием'
  $('.nvTotal a').href=any||included(0)?'#detail':'#order'
 }
 function report(){
  const data={}
  let known=0,all=0
  rows.forEach((row,i)=>{
   const cb=row.querySelector('input'), inputs=[...row.querySelectorAll('input[inputmode]')],parts=[]
   let missing=0
   inputs.forEach((input,j)=>{
    input.disabled=!cb.checked
    const n=validate(input)
    const bar=row.querySelector('.nvAxis'+j)
    bar.querySelector('b').textContent=n?n+' мм':(i?j?'Высота':'Ширина':'Длина')
    bar.classList.toggle('has',n>0)
    if(!cb.checked)return
    all++;if(!n)missing++;else known++
    parts.push(fields[i][j].toLowerCase()+' '+(n>0?n+' мм':'требует замера'))
   })
   row.classList.toggle('nvOmit',!cb.checked)
   const status=row.querySelector('output')
   status.textContent=!cb.checked?'Добавить +':missing?(missing===inputs.length?'Уточнить на замере':'Уточнить '+(toMM(inputs[0].value)?'высоту':'ширину')):'Размеры указаны'
   if(missing===inputs.length&&missing>1)parts.splice(0,parts.length,'нужен замер ширины и высоты')
   if(!i&&wantPull)parts.push('выдвижная секция для посуды')
   if(!i){
    want.setAttribute('aria-pressed',cb.checked&&wantPull)
    want.textContent=cb.checked&&wantPull?'В расчёте ✓':'Включить в расчёт'
    const display=wantPull?'img/pullout.webp':'img/dining.webp'
    const sceneImg=row.querySelector('.nvPiece img')
    if(sceneImg.getAttribute('src')!==display)sceneImg.src=display
    if(wantPull&&cb.checked)row.querySelector('output').textContent+=' · Выдвижная секция'
   }
   minis[i].classList.toggle('omitted',!cb.checked)
   partsBtns[i].setAttribute('aria-pressed',cb.checked)
   const sizes=inputs.map(field=>toMM(field.value)||'…')
   partsBtns[i].querySelector('span').textContent=!cb.checked?'Добавить':missing===inputs.length?'На замере':sizes.join(' × ')+' мм'
   if(i&&notes[i].size)parts.push('оставить в доступе '+[...notes[i]].join(', ').toLowerCase())
   if(cb.checked)data[i===0?'Кухня':zones[i].textContent+', шкаф над инсталляцией']=parts.join(', ')
  })
  const num=Object.keys(data).length
  updateSlots(data)
  $('#nvAll').disabled=num===3
  $('#order').dataset.begin=num?'Дмитрий, здравствуйте! Прошу рассчитать мебель для квартиры.':'Дмитрий, здравствуйте! Хочу обсудить мебель для квартиры.'
  $('#nvCount').textContent=['Состав пока не выбран','Одно изделие','Два изделия','Три изделия'][num]+(all?' · Замеры '+known+' из '+all:'')
  $('.fin2 h2').textContent=['Вопрос мастеру','Одно изделие','Два изделия','Вся квартира'][num]
  window.choice=num?data:{'Состав':'Хочу обсудить с мастером'}
  window.choiceImage=pic.getAttribute('src')
  window.nvSelection=zones.flatMap((b,i)=>included(i)?[[b.textContent,'img/'+((i?unpack[i]:wantPull)?opened:images)[i]+'.webp']]:[])
  syncAccess()
  dispatchEvent(new Event('choice'))
 }
 function show(animate){
  $('#nvFloor').classList.toggle('nvBathView',!!zone)
  $('#nvFloor').dataset.view=zone
  zones.forEach((el,i)=>el.setAttribute('aria-pressed',zone===i))
  open.hidden=!zone
  $('#nvOne').textContent=zone?'Только этот шкаф':'Только кухню'
  $('#nvFitFromRoom').hidden=!zone
  $('#nvHobTools').hidden=!!zone
  drawer.textContent=unpack[0]?'Задвинуть секцию':'Выдвинуть секцию'
  drawer.setAttribute('aria-pressed',unpack[0])
  want.hidden=!unpack[0]&&!wantPull
  open.textContent=unpack[zone]?'Закрыть шкаф':'Открыть шкаф'
  open.setAttribute('aria-pressed',unpack[zone])
  $('#nvCurrent').textContent=zones[zone].textContent
  $('#nvName').textContent=zone?(unpack[zone]?(zone===1?'Краны можно перекрыть, не разбирая полки.':'Показания счётчиков видно сразу, полотенца остаются на месте.'):(zone===1?'За высокими створками спрятаны краны и полка для хранения.':'Здесь полку оставили открытой. За дверцами находятся счётчики.')):(unpack[0]?'Три полки выезжают вместе. Видно даже посуду у задней стенки.':'Под варочной панелью прячется секция для посуды.')

  const src='img/tour'+zone+'-'+Number(unpack[zone])+'.webp'
  pic.alt=$('#nvCurrent').textContent+'. '+$('#nvName').textContent
  if(pic.getAttribute('src')!==src){
   pic.src=src
   if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pic.decode().then(()=>pic.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'})).catch(()=>{})
  }
  report()
 }
 const floor=$('#nvFloor'),art=$('.nvArt'),play=$('#nvPlay'),film=$('#nvOrbit'),back=$('#nvReturn')
 let running=false, beforeVisit=null
 function endFlight(){
  running=false
  film.pause()
  floor.classList.remove('flying','playing')
  play.querySelector('span').textContent='Облёт'
 }
 play.onclick=async()=>{
  cancelMovie();if(running){endFlight();return}
  running=true
  play.querySelector('span').textContent='Загружаем вид…'
  if(!film.getAttribute('src'))film.src='img/spin.mp4'
  try{
   film.currentTime=0
   await film.play()
   if(!running)return
   floor.classList.add('flying','playing')
   play.querySelector('span').textContent='Остановить'
  }catch{endFlight();play.querySelector('span').textContent='Повторить'}
 }
 film.onended=endFlight
 film.onerror=endFlight
 back.onclick=()=>{
  cancelMovie();stopDrawer()
  pass='blocked'
  endFlight()
  if(walk.getBoundingClientRect().top>-32){setupTrack();pass='ready'}
  floor.classList.remove('inside')
  art.hidden=true
  zones.forEach(el=>el.setAttribute('aria-pressed','false'))
  ;(beforeVisit?.offsetWidth?beforeVisit:zones[zone]).focus({preventScroll:true})
 }
 floor.addEventListener('keydown',e=>{if(e.key==='Escape'){if(busy){cancelMovie();return}if(!art.hidden)back.click();else endFlight()}})
 document.querySelectorAll('[data-visit]').forEach((el,i)=>el.onclick=()=>enter(false,i,el))
 const bridge=$('.nvBridge'),movie=$('#nvMovie'),dive=$('#nvDive'),skip=$('#nvSkip')
 let ticket=0,busy=false,pass='ready',drawerFilm=null,auto=false,unlock=0,flight=null
 function stopDrawer(){
  if(!drawerFilm)return
  drawerFilm.pause();drawerFilm.remove();drawerFilm=null
 }
 // All entry points share a single camera and the same room identifier.
 let entry=0,frameId=0,manual=false,loading=null
 function stopClock(){
  if(frameId)movie.cancelVideoFrameCallback?.(frameId)
  frameId=0
  if(flight)cancelAnimationFrame(flight)
  flight=null
 }
 function cancelMovie(){
  ticket++;busy=false
  clearTimeout(unlock);stopClock()
  movie.pause();bridge.hidden=true
  dive.removeAttribute('aria-busy')
  floor.classList.remove('inflight')
  if(loading)loading.removeAttribute('aria-busy')
  loading=null
  for(const node of floor.querySelectorAll('.nvIndex,.nvModel,.nvCompass'))node.inert=false
 }
 function land(){
  cancelMovie();stopDrawer()
  zone=entry
  if(zone)pickBath(zone)
  floor.classList.add('inside');art.hidden=false
  show(false)
  if(!auto)(zone?open:drawer).focus({preventScroll:true})
 }
 function synchronize(){
  stopClock()
  const wrap=bridge.getBoundingClientRect(),origin=$('#nvPlan').getBoundingClientRect()
  const box=$('#nvLanding').getBoundingClientRect(),end=Math.max(box.width,box.height*1.6)
  const dx=origin.left+origin.width*.5-box.left-box.width*.5
  const dy=origin.top+origin.height*.5-box.top-box.height*.5
  const scale=origin.width/end
  movie.style.width=end+'px'
  movie.style.height=end/1.6+'px'
  movie.style.left=(box.left+box.width/2-end/2-wrap.left)+'px'
  movie.style.top=(box.top+box.height/2-end/3.2-wrap.top)+'px'
  const deck=movie.parentElement
  function pose(t){
   const f=Math.min(1,Math.max(0,t/(movie.duration||2)))
   const u=Math.min(1,f*1.04),v=1-u*u*(3-2*u)
   movie.style.transform='translate3d('+dx*v+'px,'+dy*v+'px,0) scale('+(1+(scale-1)*v)+')'
   const mask=Math.max(0,Math.min(1,(f-.35)/.55)),m=mask*mask*(3-2*mask)
   deck.style.clipPath='inset('+[(box.top-wrap.top)*m,(wrap.right-box.right)*m,(wrap.bottom-box.bottom)*m,(box.left-wrap.left)*m].join('px ')+'px)'
  }
  pose(movie.currentTime)
  const tick=(now,data)=>{
   if(!busy)return
   pose(data?.mediaTime??movie.currentTime)
   if(movie.requestVideoFrameCallback)frameId=movie.requestVideoFrameCallback(tick)
   else flight=requestAnimationFrame(tick)
  }
  tick()
 }
 async function enter(fromScroll,i=0,source=dive){
  endFlight()
  if(busy){if(entry===i){land();return}cancelMovie()}
  beforeVisit=source;entry=i;auto=fromScroll;pass=fromScroll?'scroll':'blocked'
  if(!auto&&walk.getBoundingClientRect().top>=-32)walk.classList.remove('guided')
  if(!art.hidden||motion.matches||navigator.connection?.saveData||unpack[i]){land();return}
  const my=++ticket
  busy=true;loading=source;loading.setAttribute('aria-busy','true')
  const src=i?'img/visit'+i+'.mp4':'img/enter.mp4'
  skip.textContent=i?'Сразу к шкафу ↗':'К кухне сразу ↗'
  unlock=setTimeout(()=>{if(my===ticket)land()},3900)
  if(movie.getAttribute('src')!==src)movie.src=src
  try{
   movie.currentTime=0
   await movie.play()
   if(my!==ticket||!busy)return
   clearTimeout(unlock)
   bridge.hidden=false
   floor.classList.add('inflight')
   for(const node of floor.querySelectorAll('.nvIndex,.nvModel,.nvCompass'))node.inert=true
   synchronize()
   if(!auto)skip.focus({preventScroll:true})
   unlock=setTimeout(()=>{if(my===ticket)land()},6700)
  }catch{if(my===ticket)land()}
 }
 skip.onclick=land
 dive.onclick=()=>enter(false)
 movie.onended=()=>{if(busy)land()}
 movie.onerror=()=>{if(busy)land()}
 want.onclick=()=>{
  wantPull=!(included(0)&&wantPull)
  if(wantPull)rows[0].querySelector('input').checked=true
  report()
 }
 async function demonstrate(){
  const was=pic.currentSrc||pic.src
  const interrupted=!!drawerFilm
  stopDrawer()
  const chosen=zone
  unpack[zone]=!unpack[zone]
  const target='room'+zone+(unpack[zone]?'out':'in')
  show(false)
  if(interrupted||motion.matches||navigator.connection?.saveData)return
  const v=document.createElement('video');drawerFilm=v
  v.muted=true;v.playsInline=true;v.poster=was;v.setAttribute('aria-hidden','true')
  v.src='img/'+target+'.mp4'
  pic.after(v)
  const stop=()=>{if(v===drawerFilm)stopDrawer()}
  v.onended=()=>pic.decode().then(stop,stop)
  v.onerror=stop
  try{await v.play()}catch{stop()}
 }
 drawer.onclick=open.onclick=demonstrate


 function setupTrack(){
  if(busy)land()
  const playable=!motion.matches&&!navigator.connection?.saveData
  walk.classList.toggle('guided',playable&&floor.offsetHeight<=innerHeight+85)
 }
 function track(){
  if(!walk.classList.contains('guided'))return
  const off=-walk.getBoundingClientRect().top
  const space=walk.offsetHeight-floor.offsetHeight
  if(off<1){
   if(pass==='scroll'){
    if(busy)cancelMovie()
    if(!art.hidden&&zone===0){
     floor.classList.remove('inside');art.hidden=true
     zones.forEach(el=>el.setAttribute('aria-pressed','false'))
    }
   }
   if(!busy&&art.hidden)pass='ready'
   return
  }
  if(off>space+innerHeight*.65){
   if(auto&&busy)cancelMovie()
   if(pass==='ready')pass='blocked'
   return
  }
  if(pass==='ready'&&art.hidden&&!running&&!busy&&off>32&&off<space)enter(true)
 }
 let scheduled=false
 document.addEventListener('scroll',()=>{
  if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;track()})}
 },{passive:true})
 let lastWidth=innerWidth
 window.addEventListener('resize',()=>{if(lastWidth!==innerWidth){lastWidth=innerWidth;setupTrack()}})
 floor.querySelectorAll('a[href^="#"]').forEach(el=>el.addEventListener('click',()=>{pass='blocked';cancelMovie()}))
 motion.addEventListener('change',()=>{stopDrawer();endFlight();setupTrack()})
 document.fonts.ready.then(setupTrack)


 const slider=$('.nvCompare input'),pair=$('.nvCompare'),shots=pair.querySelectorAll('img')
 slider.oninput=()=>{
  pair.style.setProperty('--split',slider.value+'%')
  slider.setAttribute('aria-valuetext','Внутри на '+slider.value+'%')
  const labels=pair.querySelectorAll('span')
  labels[0].hidden=+slider.value<30
  labels[1].hidden=+slider.value>69
 }
 slider.oninput()
 const options=[...document.querySelectorAll('[data-compare]')]
 options.forEach((btn,i)=>btn.onclick=()=>{
  pickBath(i+1);report()
  if(innerWidth<=760&&pair.getBoundingClientRect().top<0)pair.scrollIntoView({block:'start'})
 })
 zones.forEach((b,i)=>b.onclick=()=>{
  if(floor.getBoundingClientRect().top<-75)walk.scrollIntoView()
  enter(false,i,b)
 })
 tabs.forEach((b,i)=>b.onclick=()=>{pickBath(i+1);report()})
 opts.forEach(b=>b.onclick=()=>{
  const val=b.textContent,s=notes[bath]
  if(s.has(val))s.delete(val);else s.add(val)
  report()
 })
 $('.inspection a').onclick=()=>{zone=bath;unpack[zone]=true;enter(false,bath,zones[bath])}
 // Four pin registration. Unit-square homography is shared by the preview and JPG.
 const wall=$('#nvWall'),board=$('#nvBoard'),print=$('#nvPrint'),dest=$('#nvDest')
 const handles=Array.from(board.querySelectorAll('button')),keep=$('#nvKeep'),privacy=$('#nvPrivacy')
 const plates=Array.from(print.querySelectorAll('img'))
 const initial=()=>[[.4406,.06055],[.84375,.06055],[.84375,.57],[.4406,.57]]
 let corners=initial(),material=1,mode='on',drag=null,using=false,localURL='',seq=0,snapshot=0
 const cover=document.createElement('a')
 cover.href='#nvFit';cover.className='nvMini';cover.hidden=true
 cover.innerHTML='<canvas aria-hidden="true"></canvas><span></span>'
 result.after(cover)
 // Each room owns its image, facade, registration points and export canvas.
 const slots=[null,1,2].map(n=>n&&({
  sheet:document.createElement('canvas'),corners:initial(),image:'',selected:false,plate:n===1?1:0,ratio:1
 }))
 let sheet=slots[1].sheet
 const sampleNames=['Зелёные фасады с полкой','Деревянные дверцы до верха']
 const by=el=>el.querySelector('input[type=checkbox]')
 function activeSlot(){return slots[+dest.value]}
 function stash(){
  const item=slots[visibleSlot]
  Object.assign(item,{corners:corners.map(p=>p.slice()),image:localURL,selected:using,plate:material,ratio:wall.style.aspectRatio?+wall.style.aspectRatio:1})
 }
 let visibleSlot=1
 function pickBath(i){
  if(!i)return
  const destination=+i
  if(visibleSlot!==destination){
   stash();visibleSlot=destination;seq++;drag=null
   const item=slots[destination]
   sheet=item.sheet;localURL=item.image;material=item.plate
   using=item.selected;corners=item.corners.map(p=>p.slice())
   wall.src=localURL||'img/wall6.webp'
   wall.alt=localURL?'Санузел '+i+' на вашем снимке':'Стена со счётчиками до установки шкафа'
   wall.style.aspectRatio=String(item.ratio)
   board.style.width=localURL?'min(100%,'+(item.ratio*64)+'svh)':''
   $('#nvClear').hidden=!localURL
   privacy.textContent=localURL?'Примерка на вашем снимке. Масштаб приблизительный. Фото остаётся на устройстве.':'Визуализация. Фото обрабатывается в этом окне, без загрузки на сервер.'
   mode='on';showPlate()
  }
  dest.value=String(i)
  bath=+i
  document.querySelectorAll('[data-niche]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.niche===visibleSlot))
  updateCompare(i)
  syncFit()
 }
 function updateCompare(i){
  const at=i-1
  options.forEach((b,j)=>b.setAttribute('aria-pressed',at===j))
  for(const [j,key] of [images[i],opened[i]].entries()){
   const src='img/'+key+'.webp'
   if(shots[j].getAttribute('src')!==src)shots[j].src=src
  }
  shots[0].alt=at?'Шкаф с открытой полкой':'Шкаф с высокими створками'
  shots[1].alt=at?'Счётчики за короткими дверцами':'Краны за высокими дверцами'
  slider.value=at?65:47;slider.oninput()
 }
 function updateSlots(data){
  stash()
  const photos=[]
  for(const i of [1,2]){
   const item=slots[i],has=!!(item.selected&&included(i))
   const toggle=document.querySelector('[data-niche="'+i+'"]')
   toggle.querySelector('span').textContent=has?'✓':item.image?'•':''
   if(has){
    const title='Санузел '+i+' · примерка'
    data['Примерка · санузел '+i]=sampleNames[item.plate]+(item.image?', на моём фото':', на примере')
    photos.push({sheet:item.sheet,title,zone:i})
   }
  }
  const link=cover.querySelector('span')
  cover.hidden=!photos.length
  if(photos.length){
   const old=cover.querySelectorAll('canvas')
   for(const el of old)el.remove()
   for(const p of photos){
    p.sheet.setAttribute('aria-label',p.title)
    cover.insertBefore(p.sheet,link)
   }
   link.textContent=photos.length===2?'Обе примерки · Изменить ↗':photos[0].title+' · Изменить ↗'
   cover.onclick=()=>pickBath(photos[0].zone)
  }
  window.nvMockup=photos.length?{...photos[0],photos,revision:snapshot}:null
  syncFit()
 }
 function syncFit(){
  const kept=using&&included(visibleSlot)
  keep.setAttribute('aria-pressed',kept)
  keep.firstChild.textContent=kept?'Убрать из эскиза ':'Приложить к эскизу '
  keep.querySelector('span').textContent=kept?'−':'＋'
  $('#nvChosen').textContent=kept?'Санузел '+visibleSlot+' · в эскизе':using?'Санузел '+visibleSlot+' исключён из заказа':'Санузел '+visibleSlot
  return kept
 }
 function addOrOnly(i,only){
  if(only)for(const [j,r] of rows.entries())by(r).checked=i===j
  else by(rows[i]).checked=true
  if(i)pickBath(i)
  if(i===0&&unpack[0])wantPull=true
  report()
 }
 $('#nvOne').onclick=()=>addOrOnly(zone,true)
 $('#nvKitchen').onclick=()=>addOrOnly(zone,false)
 $('#nvFitFromRoom').onclick=()=>pickBath(zone)
 $('#nvAll').onclick=()=>{rows.forEach(r=>by(r).checked=true);report()}
 document.querySelectorAll('[data-niche]').forEach(b=>b.onclick=()=>{pickBath(+b.dataset.niche);report()})
 // Reject malformed signs, units and decimals without silently dropping characters.
 function toMM(raw){
  const match=raw.trim().toLowerCase().replace(',','.').match(/^(\d{1,5}(?:\.\d{1,3})?)\s*(мм|см|м)?$/)
  if(!match)return null
  const unit=match[2]||'мм'
  if(unit==='мм'&&match[1].includes('.'))return null
  const value=Number(match[1])*({м:1000,см:10,мм:1}[unit])
  const mm=Math.round(value)
  return mm>=1&&mm<=99999&&Math.abs(mm-value)<1e-6?mm:null
 }
 function validate(field){
  const input=field.value.trim(),mm=toMM(input)
  const error=Boolean(input&&!mm&&!field.disabled)
  field.setAttribute('aria-invalid',error)
  const help=field.parentElement.querySelector('.nvHelp')
  help.textContent=error?'Укажите целые мм, например 900':mm&&input!==String(mm)?'В расчёте '+mm+' мм':''
  return mm
 }
 function setFocus(el){if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:'center'})}
 function anyErrors(){
  const field=list.querySelector('input[aria-invalid="true"]:enabled')
  if(field){setFocus(field);return true}
  return false
 }
 for(const target of ['.copy-request','.download','.nvTotal a','.outs a']){
  const b=document.querySelector(target)
  if(b)b.addEventListener('click',e=>{if(anyErrors()){e.preventDefault();e.stopImmediatePropagation()}},true)
 }


 function homography(){
  const [[a,b],[c,d],[e,f],[g,h]]=corners
  const dx=c-e,ex=g-e,dy=d-f,ey=h-f,px=a-c+e-g,py=b-d+f-h,det=dx*ey-ex*dy
  const G=(px*ey-ex*py)/det,H=(dx*py-px*dy)/det
  return [c-a+G*c,g-a+H*g,a,d-b+G*d,h-b+H*h,b,G,H]
 }
 function frame(){
  const w=board.clientWidth,h=board.clientHeight
  if(!w||!h)return
  const [a,b,c,d,e,f,g,hg]=homography()
  print.style.transform='matrix3d('+[a,d*h/w,0,g/w,b*w/h,e,0,hg/h,0,0,1,0,c*w,f*h,0,1].join(',')+')'
  handles.forEach((b,i)=>{
   const p=i===4?corners.reduce((acc,p)=>[acc[0]+p[0]/4,acc[1]+p[1]/4],[0,0]):corners[i]
   b.style.left=p[0]*100+'%';b.style.top=p[1]*100+'%'
  })
 }
 function showPlate(){
  board.classList.toggle('noPiece',mode==='off')
  plates.forEach((p,i)=>p.classList.toggle('shown',i===(mode==='inside'?2:material)))
  handles.forEach(el=>el.disabled=mode==='off')
  document.querySelectorAll('[data-face]').forEach(b=>b.setAttribute('aria-pressed',mode===b.dataset.face))
  document.querySelectorAll('#nvFit [data-finish]').forEach(b=>b.setAttribute('aria-pressed',material===+b.dataset.finish))
  frame()
 }
 function redrawSheet(){
  if(!using||!wall.naturalWidth||!plates[material].naturalWidth)return
  const s=Math.min(1,1480/Math.max(wall.naturalWidth,wall.naturalHeight))
  const W=sheet.width=Math.max(1,Math.round(wall.naturalWidth*s)),H=sheet.height=Math.max(1,Math.round(wall.naturalHeight*s))
  const ctx=sheet.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(wall,0,0,W,H)
  const map=document.createElement('canvas'),sw=map.width=plates[material].naturalWidth,sh=map.height=plates[material].naturalHeight
  const brush=map.getContext('2d');brush.drawImage(plates[material],0,0)
  const src=brush.getImageData(0,0,sw,sh).data,pixels=ctx.getImageData(0,0,W,H),out=pixels.data
  const [a,b,c,d,e,f,g,h]=homography()
  const X=corners.map(v=>v[0]*W),Y=corners.map(v=>v[1]*H)
  for(let j=Math.floor(Math.min(...Y));j<Math.ceil(Math.max(...Y));j++){
   const y=(j+.5)/H,A=d-y*g,B=e-y*h
   for(let i=Math.floor(Math.min(...X));i<Math.ceil(Math.max(...X));i++){
    const x=(i+.5)/W,C=a-x*g,D=b-x*h,k=C*B-D*A
    const u=((x-c)*B-(y-f)*D)/k,v=((y-f)*C-(x-c)*A)/k
    if(u>=0&&u<1&&v>=0&&v<1){
     const idx=(Math.floor(v*sh)*sw+Math.floor(u*sw))*4,pos=(j*W+i)*4
     out[pos]=src[idx];out[pos+1]=src[idx+1];out[pos+2]=src[idx+2];out[pos+3]=255
    }
   }
  }
  ctx.putImageData(pixels,0,0);snapshot++
 }
 function apply(){
  if(using){
   if(plates[material].naturalWidth)redrawSheet()
   else plates[material].decode().then(()=>{if(using){redrawSheet();report()}}).catch(()=>{using=false;report()})
  }
  report()
 }
 function adjust(index,dx,dy,from){
  const next=from.map(([x,y],j)=>index===4||index===j?[x+dx,y+dy]:[x,y])
  if(!next.every(([x,y])=>x>.022&&x<.978&&y>.022&&y<.978))return
  const valid=next.every(([x,y],j)=>{
   const [u,v]=next[(j+1)%4],[l,r]=next[(j+2)%4]
   return (u-x)*(r-v)-(v-y)*(l-u)>.015&&Math.hypot(u-x,v-y)>.128
  })
  if(!valid)return
  corners=next;frame()
 }
 handles.forEach((button,j)=>{
  button.onpointerdown=e=>{
   if(drag||e.button!==0)return
   button.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,from:corners}
  }
  button.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   adjust(j,(e.clientX-drag.x)/board.clientWidth,(e.clientY-drag.y)/board.clientHeight,drag.from)
  }
  button.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;apply()}}
  button.onkeydown=e=>{
   const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
   if(!vector)return
   e.preventDefault();const step=e.shiftKey ? .025 : .005
   adjust(j,vector[0]*step,vector[1]*step,corners);apply()
  }
 })
 document.querySelectorAll('[data-face]').forEach(b=>b.onclick=()=>{mode=b.dataset.face;showPlate()})
 document.querySelectorAll('#nvFit [data-finish]').forEach(b=>b.onclick=()=>{
  mode='on';material=+b.dataset.finish;showPlate();apply()
 })
 dest.onchange=()=>{pickBath(+dest.value);report()}
 keep.onclick=async()=>{
  if(using&&included(+dest.value)){using=false;apply();return}
  try{
   keep.disabled=true;const wanted=visibleSlot,serial=seq
   await Promise.all([wall,plates[material]].map(el=>{el.loading='eager';return el.decode()}))
   if(wanted!==visibleSlot||serial!==seq)return
   rows[+dest.value].querySelector('input').checked=true
   using=true;mode='on';showPlate();apply()
  }catch{using=false;report();privacy.textContent='Не удалось подготовить примерку. Попробуйте ещё раз.'}
  finally{keep.disabled=false}
 }
 $('#nvReset').onclick=()=>{
  const ratio=localURL?+wall.style.aspectRatio:1
  const dx=Math.min(.325,.22/ratio),dy=dx*ratio*1.304/1.032
  corners=localURL?[[.5-dx,.46-dy],[.5+dx,.46-dy],[.5+dx,.46+dy],[.5-dx,.46+dy]]:initial()
  mode='on';showPlate();apply()
 }
 function clearWall(){
  seq++;using=false;$('#nvLocal').value=''
  if(localURL)URL.revokeObjectURL(localURL)
  localURL='';wall.src='img/wall6.webp';wall.style.aspectRatio='1'
  wall.alt='Стена со счётчиками до установки шкафа';board.style.width=''
  sheet.width=sheet.height=1;$('#nvClear').hidden=true
  privacy.textContent='Визуализация. Фото обрабатывается в этом окне, без загрузки на сервер.'
  $('#nvReset').click()
 }
 $('#nvClear').onclick=clearWall
 $('#nvLocal').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  e.target.value=''
  if(!/^image\/(jpeg|webp|png)$/.test(file.type)||file.size>26*1024*1024){privacy.textContent='Выберите JPG, PNG или WebP до 26 МБ.';return}
  const link=URL.createObjectURL(file),preview=new Image(),id=++seq
  try{
   preview.src=link
   await preview.decode()
   if(seq!==id){URL.revokeObjectURL(link);return}
   const ratio=preview.naturalWidth/preview.naturalHeight
   if(ratio>2.65||ratio<.37){
    URL.revokeObjectURL(link)
    privacy.textContent='Для примерки выберите обычный снимок стены без панорамы.'
    return
   }
   if(localURL)URL.revokeObjectURL(localURL)
   localURL=link;using=false;wall.src=link;wall.alt='Ваша стена'
   wall.style.aspectRatio=String(ratio);board.style.width='min(100%,'+(ratio*64)+'svh)'
   $('#nvClear').hidden=false
   privacy.textContent='Примерка на вашем фото. Оценка пропорций условная. Снимок остаётся на устройстве.'
   $('#nvReset').click()
  }catch{URL.revokeObjectURL(link);if(seq===id)privacy.textContent='Не удалось прочитать файл. Выберите другой снимок.'}
 }
 wall.addEventListener('load',frame)
 new ResizeObserver(frame).observe(board)
 pickBath(1);showPlate()

 rows.forEach(r=>r.querySelector('output').onclick=()=>{if(!by(r).checked)by(r).click()})
 list.addEventListener('input',report)
 show(false)
 zones.forEach(b=>b.setAttribute('aria-pressed','false'))
})()
