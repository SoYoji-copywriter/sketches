;(()=>{
 const $=q=>document.querySelector(q), zones=[...document.querySelectorAll('.nvFlat button')],list=$('#nvList')
 const fields=[['Длина стены'],['Ширина ниши','Высота ниши'],['Ширина ниши','Высота ниши']]
 const unpack=[false,false,false],open=$('#nvOpen'),pic=$('#nvPic')
 const images=['kitchen','hero','guest'],opened=['kitchen','open','access']
 const opts=[...document.querySelectorAll('.utilities .wish')],tabs=[...document.querySelectorAll('.nvAccess button')]
 const notes=[new Set(),new Set(),new Set()]
 let zone=0,bath=1
 list.innerHTML=fields.map((row,i)=>'<div class="nvLine"><div class="nvPiece"><img loading="lazy" alt="" src="img/'+images[i]+'.webp"><span>Визуализация</span>'+row.map((f,j)=>'<div aria-hidden="true" class="nvDim nvAxis'+j+'"><b>'+(j?'Высота':i?'Ширина':'Длина')+'</b></div>').join('')+'</div><label class="nvInclude"><input type="checkbox" checked>'+zones[i].textContent+'</label>'+row.map(f=>'<label class="nvField">'+f+', мм<input inputmode="numeric" maxlength="5" placeholder="мм" autocomplete="off" aria-label="'+zones[i].textContent+', '+f+', мм"></label>').join('')+'<output></output></div>').join('')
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
    input.value=input.value.replace(/[^0-9]/g,'').slice(0,5)
    const n=Number(input.value)
    const bar=row.querySelector('.nvAxis'+j)
    bar.querySelector('b').textContent=n?n+' мм':(i?j?'Высота':'Ширина':'Длина')
    bar.classList.toggle('has',n>0)
    if(!cb.checked)return
    all++;if(!n)missing++;else known++
    parts.push(fields[i][j].toLowerCase()+' '+(n>0?n+' мм':'требует замера'))
   })
   row.querySelector('output').textContent=!cb.checked?'Вне заказа':missing?(missing===inputs.length?'Уточнить на замере':'Уточнить '+(Number(inputs[0].value)?'высоту':'ширину')):'Размеры указаны'
   if(missing===inputs.length&&missing>1)parts.splice(0,parts.length,'нужен замер ширины и высоты')
   if(i&&notes[i].size)parts.push('оставить в доступе '+[...notes[i]].join(', ').toLowerCase())
   if(cb.checked)data[i===0?'Кухня':zones[i].textContent+', шкаф над инсталляцией']=parts.join(', ')
  })
  const num=Object.keys(data).length
  $('#order').dataset.begin=num?'Дмитрий, здравствуйте! Прошу рассчитать мебель для квартиры.':'Дмитрий, здравствуйте! Хочу обсудить мебель для квартиры.'
  $('#nvCount').textContent=['Состав пока не выбран','Одно изделие','Два изделия','Три изделия'][num]+(all?' · Замеры '+known+' из '+all:'')
  $('.fin2 h2').textContent=['Вопрос мастеру','Одно изделие','Два изделия','Вся квартира'][num]
  window.choice=num?data:{'Состав':'Хочу обсудить с мастером'}
  window.choiceImage=pic.getAttribute('src')
  window.nvSelection=zones.flatMap((b,i)=>included(i)?[[b.textContent,'img/'+(unpack[i]?opened:images)[i]+'.webp']]:[])
  syncAccess()
  dispatchEvent(new Event('choice'))
 }
 function show(animate){
  $('#nvFloor').classList.toggle('nvBathView',!!zone)
  $('#nvFloor').dataset.view=zone
  zones.forEach((el,i)=>el.setAttribute('aria-pressed',zone===i))
  open.hidden=!zone;$('#nvKitchen').hidden=!!zone
  open.textContent=unpack[zone]?'Закрыть шкаф':'Открыть шкаф'
  open.setAttribute('aria-pressed',unpack[zone])
  $('#nvCurrent').textContent=zones[zone].textContent
  $('#nvName').textContent=zone?(unpack[zone]?(zone===1?'Доступ к кранам':'Доступ к счётчикам'):(zone===1?'Высокие створки':'С открытой полкой')):'По длине вашей стены'

  const src='img/'+(unpack[zone]?opened:images)[zone]+'.webp'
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
  play.querySelector('span').textContent='Облететь квартиру'
 }
 play.onclick=async()=>{
  if(running){endFlight();return}
  running=true
  play.querySelector('span').textContent='Загружаем вид…'
  if(!film.getAttribute('src'))film.src='img/orbit.mp4'
  try{
   film.currentTime=0
   await film.play()
   if(!running)return
   floor.classList.add('flying','playing')
   play.querySelector('span').textContent='Остановить'
  }catch{endFlight();play.querySelector('span').textContent='Повторить облет'}
 }
 film.onended=endFlight
 film.onerror=endFlight
 back.onclick=()=>{
  endFlight()
  floor.classList.remove('inside')
  art.hidden=true
  zones.forEach(el=>el.setAttribute('aria-pressed','false'))
  ;(beforeVisit?.offsetWidth?beforeVisit:zones[zone]).focus({preventScroll:true})
 }
 floor.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!art.hidden)back.click();else endFlight()}})
 document.querySelectorAll('[data-visit]').forEach((el,i)=>el.onclick=()=>zones[i].click())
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
  options.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  shots[0].src='img/'+images[i+1]+'.webp'
  shots[1].src='img/'+opened[i+1]+'.webp'
  shots[0].alt=i?'Шкаф с открытой полкой':'Шкаф с высокими створками'
  shots[1].alt=i?'Счётчики за короткими дверцами':'Краны за высокими дверцами'
  slider.value=i?65:47;slider.oninput()
  if(innerWidth<=760&&pair.getBoundingClientRect().top<0)pair.scrollIntoView({block:'start'})
 })
 zones.forEach((b,i)=>b.onclick=()=>{
  if(art.hidden)beforeVisit=document.activeElement
  endFlight()
  floor.classList.add('inside')
  art.hidden=false
  zone=i;if(i)bath=i;show(true)
  if(floor.getBoundingClientRect().top<-75)floor.scrollIntoView()
  if(!b.matches(':focus'))back.focus({preventScroll:true})
 })
 open.onclick=()=>{unpack[zone]=!unpack[zone];show(false)}
 tabs.forEach((b,i)=>b.onclick=()=>{bath=i+1;syncAccess()})
 opts.forEach(b=>b.onclick=()=>{
  const val=b.textContent,s=notes[bath]
  if(s.has(val))s.delete(val);else s.add(val)
  report()
 })
 $('.inspection a').onclick=()=>zones[bath].click()
 list.addEventListener('input',report)
 show(false)
 zones.forEach(b=>b.setAttribute('aria-pressed','false'))
})()
