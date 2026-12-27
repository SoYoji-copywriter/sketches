;(()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
 let way=1,side=0
 const captions=[['Почти по прямой. Оставьте место у короткой стены для ступеней.','Дорожка огибает левый угол. Оставьте место для крыльца за поворотом.','Чтобы дойти до двери, нужно обойти баню. Сравните с боковым входом.'],['Дорожка поворачивает к длинной стене. Оставьте место для двух ступеней.','Ступени чуть левее. Дорожка подходит прямо к длинной стене.','Сбоку путь короче. Проверьте место для ступеней.']]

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

 // Coordinates are sampled from the Blender path used to place the stones.
 const routes={
  "00": "M123 878 122 862 122 838 122 813 122 789 121 764 121 748 120 724 120 700 119 676 119 653 119 630 118 607 118 585 118 564 118 536 118 516 119 491 119 473 121 450 123 424 126 402 131 379 139 359 150 346",
  "01": "M500 878 499 850 498 823 495 793 490 761 482 733 470 705 454 680 435 658 411 638 382 621 357 610 324 598 298 590 266 579 239 566 215 550 191 529 172 506 157 481 145 453 137 426 133 394 137 365 150 346",
  "02": "M877 878 868 839 846 802 818 774 783 749 749 729 704 708 664 692 630 680 588 666 544 653 501 641 467 632 425 621 378 610 335 600 298 590 257 575 223 556 188 526 163 492 146 457 135 416 135 374 150 346",
  "10": "M123 868 123 852 126 829 129 815 134 796 144 774 153 759 166 741 181 726 198 713 215 702 234 692 253 683 267 676 286 668 310 659 328 650 345 641 361 631 379 617 390 603 402 583 408 564 411 543 412 531",
  "11": "M500 868 500 860 499 844 499 829 498 815 496 796 495 785 493 768 490 754 486 737 481 722 476 710 469 696 460 683 451 670 443 659 435 646 427 631 422 617 418 603 415 588 413 569 412 554 412 543 412 531",
  "12": "M877 868 875 844 869 822 858 796 843 774 829 759 808 741 783 726 757 713 736 704 706 694 683 687 660 680 629 672 606 666 583 661 554 652 532 646 506 637 482 626 455 610 438 596 422 574 413 548 412 531"
}
 const wayName=['Слева','Прямо','Справа']
 const yard=$('#ivYard'), lengthInput=$('#ivL'), slider=$('#ivRange'), guide=$('#ivGuide')
 const yardBox=$('.ivSurvey')
 let len=null, prevRoute=''
 function inputLength(){
  const raw=lengthInput.value.trim().replace(',','.')
  const n=Number(raw), ok=/^\d+(?:\.\d{0,2})?$/.test(raw)&&n>0
  len=ok?n:null
  lengthInput.setAttribute('aria-invalid',!!raw&&!ok)
  let msg='Потяните ползунок или укажите свою длину. На плане увидите, сколько места останется по торцам.'
  if(raw&&!ok)msg='Введите длину в метрах, например 6,5. Пока размер не добавлен в запрос.'
  if(len){
   msg=len<5?'Бане длиной 5 м не хватает '+number(5-len)+' м. Обсудите другой разворот.':
    len===5?'Длина ровно по корпусу. Запаса по торцам нет.':
     'Останется '+number(len-5)+' м на оба торца. '+(side?'Сбоку нужно учесть ступени.':'Вычтите крыльцо и отступы.')
  }
  $('#ivFree').textContent=msg
  $('#ivFree').classList.toggle('warn',!!raw&&(!ok||len<=5))
  slider.value=len||5
  slider.style.setProperty('--ivFill',((+slider.value-3)/7)*100+'%')
  slider.setAttribute('aria-valuetext',len?number(len)+' м':'Размер не задан')
  $('#ivClear').hidden=!raw
  const dx=Math.min((len||5)/10.2,.96)*500
  const off=len&&len>9.79
  guide.style.setProperty('--ivWidth',dx/5+'%')
  guide.querySelector('span').textContent=len?(off?'Длина '+number(len)+' м ↔':'Место '+number(len)+' м'):'Корпус 5 м'
  yardBox.classList.toggle('ivSmall',len!==null&&len<5)
  yardBox.classList.toggle('ivWide',!!off)
  $('.ivGuideLines').toggleAttribute('hidden',!len)
  $('#ivFixed').hidden=!len
  $('#ivRulers').setAttribute('d','M'+(500-dx)+' 106V460M'+(500+dx)+' 106V460')
  if(off)$('#ivFree').textContent+=' Границы за пределами кадра.'
 }
 function drawRoute(){
  const id=''+side+way
  if(prevRoute===id)return
  prevRoute=id
  yard.alt='Вид сверху. Крыльцо '+(side?'сбоку':'в торце')+', дорожка '+wayName[way].toLowerCase()+'.'
  yardBox.classList.toggle('ivOtherDoor',!!side)
  const src='img/garden-'+id+'.webp'
  if(yard.getAttribute('src')!==src){
   yardBox.classList.add('ivLoading')
   yard.src=src
  }
  $('#ivRoute').setAttribute('d',routes[id])
  if(yard.complete&&!yard.naturalWidth)yard.onerror()
 }
 yard.onload=()=>{
  yardBox.classList.remove('ivLoading','ivMissing')
  if(!motion.matches){
   const lane=$('#ivRoute')
   const n=lane.getTotalLength()
   lane.getAnimations().forEach(x=>x.cancel())
   lane.animate([{strokeDasharray:n+' '+n,strokeDashoffset:n,opacity:.8},{strokeDasharray:n+' '+n,strokeDashoffset:0,opacity:.85,offset:.7},{strokeDasharray:n+' '+n,strokeDashoffset:0,opacity:0}],{duration:1060,easing:'ease-in-out'})
  }
  if(savedPlan)window.ivSheet(savedPlan)
 }
 yard.onerror=()=>{
  yardBox.classList.remove('ivLoading')
  yardBox.classList.add('ivMissing')
  if(savedPlan)drawSheet(savedPlan)
 }
 function drawSheet(plan){
  savedPlan=plan
  plan.width=1200
  plan.height=544
  plan.setAttribute('aria-label','Разрез бани и подход к ступеням. Дорожка '+wayName[way].toLowerCase())
  const ctx=plan.getContext('2d')
  ctx.fillStyle='#15382e';ctx.fillRect(0,0,1200,544)
  ctx.strokeStyle='#ffedbe14';ctx.lineWidth=1;ctx.beginPath()
  for(let i=0;i<1200;i+=38){ctx.moveTo(i,0);ctx.lineTo(i,544);ctx.moveTo(0,i);ctx.lineTo(1200,i)}
  ctx.stroke()
  ctx.save();ctx.scale(.64,.64)
  if(yard.complete&&yard.naturalWidth)ctx.drawImage(yard,0,0,1000,850)
  else{
   ctx.fillStyle='#986e4e';ctx.fillRect(255,176,490,212)
   ctx.fillStyle='#334037';ctx.fillRect(264,181,475,190)
   ctx.fillStyle='#edb680';ctx.fillRect(side?348:171,side?388:256,side?132:84,side?75:124)
  }
  ctx.strokeStyle='#773f19';ctx.lineWidth=6;ctx.setLineDash([12,16]);ctx.lineCap='round'
  ctx.stroke(new Path2D(routes[''+side+way]))
  ctx.setLineDash([])
  const x=[125,501,876][way]
  ctx.fillStyle='#ffc371';ctx.beginPath();ctx.arc(x,767,17,0,Math.PI*2);ctx.fill()
  ctx.strokeStyle='#6b3b19';ctx.lineWidth=6;ctx.stroke()
  ctx.fillStyle='rgba(8,24,16,.68)';ctx.fillRect(0,0,1000,146)
  const dx=Math.min((len||5)/10.2,.96)*500
  ctx.strokeStyle=len&&len<5?'#ff8b67':'#ffce87'
  ctx.lineWidth=5
  if(len>9.79)ctx.setLineDash([17,11])
  ctx.beginPath();ctx.moveTo(500-dx,117);ctx.lineTo(500+dx,117)
  for(const x of [500-dx,500+dx]){ctx.moveTo(x,99);ctx.lineTo(x,132)}
  ctx.stroke()
  ctx.font='500 60px Onest, sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff5dc'
  ctx.fillText(len?'Площадка '+number(len)+' м'+(len>9.79?' · за кадром':''):'Корпус 5 м',500,76,924)
  ctx.restore()
  if(inside.complete&&inside.naturalWidth)ctx.drawImage(inside,654,3,534,384)
  ctx.textAlign='center'
  function caption(txt,y,sz,col){
   ctx.fillStyle=col;ctx.font='500 '+sz+'px Onest, sans-serif';ctx.fillText(txt,918,y,509)
  }
  caption(side?'Боковой вход':'Вход с торца',418,50,'#fff4d8')
  caption(len?(len<5?'Не хватает ':'Остаток ')+number(Math.abs(len-5))+' м':'Дорожка '+wayName[way].toLowerCase(),481,40,'#ffcb86')
  if(len)caption('вдоль бани, без крыльца',521,28,'#fff4d8')
 }
 window.ivSheet=drawSheet
 inside.onload=()=>{if(savedPlan)drawSheet(savedPlan)}
 document.fonts.ready.then(()=>{if(savedPlan)drawSheet(savedPlan)})
 function paint(){
  const photo=side?'img/side-art.webp':'img/story.webp'
  $('#grove').classList.toggle('ivSide',!!side)
  $('#grove>img:first-child').setAttribute('aria-hidden',!!side)
  $('#grove .ivOther').setAttribute('aria-hidden',!side)
  const src='img/pine-'+(side?2:0)+'.webp'
  if(ext.getAttribute('src')!==src){
   film.src=side?'img/pine-side.mp4':'img/pine-lift.mp4'
   ext.src=src;ext.alt=side?'Макет с боковым входом':'Макет с входом в торце'
   inside.src='img/pine-'+(side?3:1)+'.webp'
  }
  describe()
  inputLength()
  drawRoute()
  for(const key of ['way','end'])all('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===(key==='way'?way:side)))
  $('#ivHint').textContent=captions[side][way]
  window.choice={'Баня':'Квадро, 5 м','Вход':side?'Сбоку':'С торца, уточнить возможность','Дорожка':wayName[way]}
  if(len)window.choice['Длина площадки']=number(len)+' м'+(len<5?', нужен другой разворот':'')
  if(question.some(Boolean))window.choice['Прошу уточнить']=asks.filter((_,i)=>question[i]).join(' и ')
  window.ivPhoto?.annotate()
  window.choiceImage=photo;window.choiceMirror=!!side
  dispatchEvent(new Event('choice'))
 }
 lengthInput.oninput=paint
 slider.oninput=()=>{lengthInput.value=number(+slider.value);paint()}
 $('#ivClear').onclick=()=>{lengthInput.value='';slider.focus();paint()}
 all('[data-way]').forEach(b=>b.onclick=()=>{way=+b.dataset.way;paint()})
 all('[data-end]').forEach(b=>b.onclick=()=>{
  if(side===+b.dataset.end)return
  side=+b.dataset.end
  if(toured||b.closest('#ivVisit')){showRoof(roof==='closed'?'closed':'open');toured=true}
  paint()
 })


 // A single, fixed-camera film of the door. The surface around it is the user's selection.
 const view=$('.ivViewport'), swing=$('#ivSwing'), door=$('#ivDoor')
 const base=$('#ivBase'), opened=$('#ivOpened')
 let floor=1, phase='shut', ticket=0, alarm=0, visited=false
 const covers=['терраса','дорожка','газон']
 const hints=[
  'На какой высоте будет настил относительно порога?',
  'Как совместить дорожку с нижней ступенью?',
  'Какое основание предусмотреть под ступенями на газоне?'
 ]
 function stop(at){
  phase=at
  ticket++
  clearTimeout(alarm)
  swing.pause()
  view.dataset.phase=at
  door.textContent=at==='shut'?'Открыть дверь':'Закрыть дверь'
  door.setAttribute('aria-expanded',at==='open')
 }
 function openDoor(){
  visited=true
  if(motion.matches||saveData){stop('open');return}
  phase='loading'
  const id=++ticket
  const reveal=()=>{if(id===ticket)stop('open')}
  alarm=setTimeout(reveal,5800)
  swing.onended=reveal
  swing.onerror=reveal
  door.textContent='Сразу открыть'
  if(swing.readyState)swing.currentTime=0
  swing.play().then(()=>{if(id===ticket){phase='play';view.dataset.phase='play'}}).catch(reveal)
 }
 door.onclick=()=>{
  if(phase==='shut')openDoor()
  else if(phase==='open')stop('shut')
  else stop('open')
 }
 motion.addEventListener('change',()=>stop('open'))
 if('IntersectionObserver' in window&&!motion.matches&&!saveData){
  const porchObserver=new IntersectionObserver(entries=>{
   if(!entries.some(e=>e.intersectionRatio>=.45))return
   porchObserver.disconnect()
   if(!visited)openDoor()
  },{threshold:.45})
  porchObserver.observe(view)
 }
 function ground(){
  const index=all('.track-choice .wish').findIndex(el=>el.getAttribute('aria-pressed')==='true')
  const surface=index<0?1:index
  if(surface!==floor){
   floor=surface
   base.src='img/deck-'+floor+'0.webp'
   opened.src='img/deck-'+floor+'1.webp'
   base.alt='Две деревянные ступени перед баней, у ступеней '+covers[floor]
  }
  $('#ivQuestionLabel').textContent=index<0?'Что уточнить':'Вопрос добавлен в запрос'
  $('#ivFloorNote').textContent=index<0?'Выберите покрытие, чтобы уточнить у мастера, как сделать переход к крыльцу.':hints[index]
  const finish='Пришлите, пожалуйста, точный план, размеры крыльца и стоимость с доставкой. Сколько места оставить для двери?'
  $('#order').dataset.finish=index<0?finish:finish+' '+hints[index]
  dispatchEvent(new Event('choice'))
 }
 $('.track-choice').addEventListener('click',ground)
 $('.result-heading h2').textContent='Эскиз для мастера'
 ground()
 paint()
})()
