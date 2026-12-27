;(()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
 const trees=[[2,50,1.8],[72,52,1.16],[31,111,.65],[130,-9,1.6],[424,-17,1.28],[495,55,1.46],[551,112,1],[507,150,.64],[545,197,.8],[13,404,.65],[0,356,.65],[550,341,1.02],[546,401,.69],[416,442,.58],[142,514,1.16],[360,552,1.65]]
 $('#pineTrees').innerHTML=trees.map(([x,y,k],i)=>'<use href="#tree" transform="translate('+x+' '+y+') rotate('+(i%3*27)+') scale('+k+')"/>').join('')
 let way=1,side=0
 const trails=[['M68 460L68 270Q68 232 103 232H142','M280 460V382Q280 356 247 356H140Q78 356 78 298V267Q78 232 110 232H142','M490 460V406Q490 360 426 360H136Q78 360 78 303V267Q78 232 110 232H142'],['M68 460V407Q68 366 116 366H186Q232 366 232 319V276','M280 460V390Q280 361 255 357Q232 353 232 322V276','M490 460V414Q490 366 435 366H286Q232 366 232 320V276']]
 const captions=[['До двери почти по прямой. Оставьте место у короткой стены для ступеней.','Путь огибает левый угол. Проверьте, хватит ли места за поворотом для крыльца.','Чтобы дойти до двери, нужно обойти баню. Сравните с боковым входом.'],['Дорожка поворачивает к длинной стене. Оставьте место для двух ступеней.','Ступени чуть левее дорожки. Можно пройти к ним без обхода вокруг бани.','Вход ближе к началу дорожки, чем в варианте с торца. Проверьте место для ступеней.']]

 const visit=$('#ivVisit'), film=$('#ivFilm'),ext=$('#ivExt'),inside=$('#ivInt')
 const motion=matchMedia('(prefers-reduced-motion: reduce)'), saveData=navigator.connection?.saveData
 const ask=$('#ivAsk'), asks=['длину скамьи','размеры полков'], question=[false,false]
 const rooms=[
  ['Вход с торца оставляет длинную стену свободной для скамьи. Уточните, сколько места будет для отдыха.',
   'С боковой дверью скамью можно поставить у противоположной стены. Уточните её длину.'],
  ['Хотите париться лёжа? Запросите длину и ширину верхнего полка до выбора планировки.']
 ]
 let roof='closed', seq=0, room=0, toured=false, timer=0, savedPlan
 function showRoof(state){
  roof=state
  visit.dataset.roof=state
  $('.ivPins').hidden=state!=='open'
  $('.ivLift').textContent=({closed:'Снять крышу',open:'Вернуть крышу',ready:'Сразу к плану',playing:'Сразу к плану'})[state]
  $('#ivReplay').hidden=state!=='open'||motion.matches||!!saveData
  if(state==='open'||state==='closed'){seq++;clearTimeout(timer);film.pause()}
 }
 function lift(){
  toured=true
  if(motion.matches||saveData){showRoof('open');return}
  showRoof('ready')
  const ticket=++seq
  const stop=()=>{if(ticket===seq)showRoof('open')}
  timer=setTimeout(stop,6500)
  film.onended=stop
  film.onerror=stop
  if(film.readyState>0)film.currentTime=0
  film.play().then(()=>{if(ticket===seq)showRoof('playing')}).catch(stop)
 }
 $('.ivLift').onclick=()=>roof==='closed'?lift():showRoof(roof==='open'?'closed':'open')
 $('#ivReplay').onclick=lift
 motion.onchange=()=>showRoof('open')
 if('IntersectionObserver' in window&&!motion.matches&&!saveData){
  const entering=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.isIntersecting&&e.intersectionRatio>=.38))return
   entering.disconnect()
   if(!toured)lift()
  },{threshold:.38})
  entering.observe($('.ivLens'))
 }else showRoof('open')
 function describe(){
  $('#ivRoom').textContent=rooms[room][room===1?0:side]
  for(const key of ['room','pin'])all('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===room))
  ask.textContent=(question[room]?'✓ Запросим ':'+ Уточнить ')+asks[room]
  ask.setAttribute('aria-pressed',question[room])
 }
 all('[data-room],[data-pin]').forEach(el=>el.onclick=()=>{
  room=Number(el.dataset.room??el.dataset.pin)
  toured=true
  showRoof('open')
  describe()
 })
 ask.onclick=()=>{question[room]=!question[room];describe();paint()}
 const number=n=>Number(n.toFixed(2)).toLocaleString('ru-RU')
 function length(){
  const raw=$('#ivL').value.trim().replace(',','.')
  const len=Number(raw), ok=/^\d+(?:\.\d{0,2})?$/.test(raw)&&len>0
  $('#ivL').setAttribute('aria-invalid',!!raw&&!ok)
  let msg='Укажите длину площадки вдоль бани. Посчитаем, сколько места останется по торцам.'
  if(raw&&!ok)msg='Введите длину в метрах, например 6,5.'
  if(ok){
   msg=len<5?'Бане длиной 5 м не хватает '+number(5-len)+' м. Обсудите другой разворот.':
    len===5?'Длина ровно по корпусу. Запаса по торцам нет.':
     'По двум торцам останется '+number(len-5)+' м в сумме. '+(side?'Сбоку отдельно проверьте место для ступеней.':'Из этого запаса нужно вычесть крыльцо и отступы.')
  }
  $('#ivFree').textContent=msg
  $('#ivFree').classList.toggle('warn',!!raw&&(!ok||len<=5))
  return ok?len:null
 }
 let len=null
 const wayName=['Слева','Прямо','Справа']
 window.ivSheet=plan=>{
  savedPlan=plan
  plan.width=1200
  plan.height=518
  plan.setAttribute('aria-label','Разрез бани и подход к ступеням. Дорожка '+wayName[way].toLowerCase())
  const ctx=plan.getContext('2d')
  ctx.fillStyle='#15382e';ctx.fillRect(0,0,1200,518)
  ctx.strokeStyle='#ffedbe14';ctx.lineWidth=1;ctx.beginPath()
  for(let i=0;i<1200;i+=38){ctx.moveTo(i,0);ctx.lineTo(i,518);ctx.moveTo(0,i);ctx.lineTo(1200,i)}
  ctx.stroke()
  const x=[42,361,683][way],endX=side?295:50
  ctx.lineWidth=9;ctx.strokeStyle='#ffc371';ctx.lineCap='round'
  ctx.beginPath();ctx.moveTo(x,475)
  ctx.bezierCurveTo(x,420,endX,480,endX,side?335:260)
  ctx.lineTo(side?endX:130,side?262:260);ctx.stroke()
  ctx.fillStyle='#fff4d8';ctx.beginPath();ctx.arc(x,474,13,0,Math.PI*2);ctx.fill()
  if(inside.complete&&inside.naturalWidth)ctx.drawImage(inside,60,14,633,455)
  function write(txt,y,size=35,ink='#fff6df'){
   ctx.fillStyle=ink;ctx.font='500 '+size+'px Onest, sans-serif';ctx.fillText(txt,710,y,467)
  }
  write('ЭСКИЗ   /   5 М',89,29,'#e1ba7d')
  write(side?'Боковой вход':'Вход с торца',167,54)
  write('Дорожка '+wayName[way].toLowerCase(),225,36)
  ctx.strokeStyle='#fff6df56';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(710,274);ctx.lineTo(1156,274);ctx.stroke()
  if(len){
   write('Площадка '+number(len)+' м',347,37)
   write((len<5?'Не хватает ':'Остаток ')+number(Math.abs(len-5))+' м',399,36,'#ffcb86')
   write('По длине, без крыльца',450,27)
  }else{
   write('Уточнить по плану',346,35)
   write('вылет ступеней',398,35,'#ffcb86')
   write('и ход двери',446,35,'#ffcb86')
  }
 }
 inside.onload=()=>{if(savedPlan)window.ivSheet(savedPlan)}
 document.fonts.ready.then(()=>{if(savedPlan)window.ivSheet(savedPlan)})
 function paint(animate=false){
  const photo=side?'img/side-art.webp':'img/story.webp'
  const img=$('.porch-photo img')
  if(img.getAttribute('src')!==photo){img.src=photo;img.alt=side?'Боковой вход':'Торцевой вход'}
  $('#grove').classList.toggle('ivSide',!!side)
  $('.porch-photo').classList.toggle('ivSide',!!side)
  const src='img/pine-'+(side?2:0)+'.webp'
  if(ext.getAttribute('src')!==src){
   film.src=side?"img/pine-side.mp4":"img/pine-lift.mp4"
   ext.src=src;ext.alt=side?'Макет с боковым входом':'Макет с входом в торце'
   inside.src='img/pine-'+(side?3:1)+'.webp'
  }
  describe()
  len=length()
  for(const key of ['way','end'])all('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===(key==='way'?way:side)))
  $('#ivDoor').setAttribute('transform',side?'translate(213 305)':'translate(113 213) rotate(90)')
  $('#ivGhost').setAttribute('d',trails[1-side][way])
  $('#trail').setAttribute('d',trails[side][way]);$('#steps').setAttribute('d',trails[side][way])
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const lane=$('#trail'),l=lane.getTotalLength()
   lane.getAnimations().forEach(x=>x.cancel())
   lane.animate([{strokeDasharray:l+' '+l,strokeDashoffset:l},{strokeDasharray:l+' '+l,strokeDashoffset:0}],{duration:640,easing:'ease-in-out'})
   $('#steps').animate([{opacity:0,strokeDashoffset:60},{opacity:0,offset:.46},{opacity:1,strokeDashoffset:0}],{duration:820,easing:'ease-out'})
  }
  $('#ivHint').textContent=captions[side][way]
  window.choice={'Баня':'Квадро, 5 м','Вход':side?'Сбоку':'С торца, уточнить возможность','Дорожка':['Слева','Прямо','Справа'][way]}
  if(len)window.choice['Длина площадки']=number(len)+' м'+(len<5?', нужен другой разворот':'')
  if(question.some(Boolean))window.choice['Прошу уточнить']=asks.filter((_,i)=>question[i]).join(' и ')
  window.choiceImage=photo;window.choiceMirror=!!side
  dispatchEvent(new Event('choice'))
 }
 $('#ivL').oninput=()=>paint()
 all('[data-way]').forEach(b=>b.onclick=()=>{way=+b.dataset.way;paint(true)})
 all('[data-end]').forEach(b=>b.onclick=()=>{
  if(side===+b.dataset.end)return
  side=+b.dataset.end
  if(toured||b.closest('#ivVisit')){showRoof(roof==='closed'?'closed':'open');toured=true}
  paint(true)
 })
 const yard=$('.threshold')
 const patterns=[
  ['терраса',95,16,'M0 1H95M22 1V16','На какой высоте будет настил относительно порога?'],
  ['дорожка',78,44,'M0 1H78M0 23H78M13 1V23M52 23V45','Как совместить дорожку с нижней ступенью?'],
  ['газон',37,35,'M0 8L4 13L7 5M19 23L23 29L27 24M34 12L37 10','Какое основание предусмотреть под ступенями на газоне?']
 ]
 const floorNote=document.createElement('p')
 floorNote.className='ivFloorNote'
 floorNote.setAttribute('aria-live','polite')
 yard.append(floorNote)
 function ground(){
  const index=all('.track-choice .wish').findIndex(el=>el.getAttribute('aria-pressed')==='true')
  const [type,w,h,path,hint]=patterns[index<0?0:index]
  const pattern=$('#pathWood')
  pattern.setAttribute('width',w)
  pattern.setAttribute('height',h)
  pattern.querySelector('path').setAttribute('d',path)
  floorNote.textContent=index<0?'':hint
  $('.threshold small').textContent=index<0?'Ход двери на условной схеме':'Перед крыльцом '+type+' · Эскиз'
  const finish='Пришлите, пожалуйста, точный план, размеры крыльца и стоимость с доставкой. Сколько места оставить для двери?'
  $('#order').dataset.finish=index<0?finish:finish+' '+hint
  dispatchEvent(new Event('choice'))
 }
 $('.track-choice').addEventListener('click',ground)
 $('.result-heading h2').textContent='Ваш план участка'
 ground()
 paint()
})()
