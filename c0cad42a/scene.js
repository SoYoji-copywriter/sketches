;(()=>{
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
   const sizes=inputs.map(field=>Number(field.value)||'…')
   partsBtns[i].querySelector('span').textContent=!cb.checked?'Добавить':missing===inputs.length?'На замере':sizes.join(' × ')+' мм'
   if(i&&notes[i].size)parts.push('оставить в доступе '+[...notes[i]].join(', ').toLowerCase())
   if(cb.checked)data[i===0?'Кухня':zones[i].textContent+', шкаф над инсталляцией']=parts.join(', ')
  })
  const num=Object.keys(data).length
  if(syncFit())data['Примерка · санузел '+dest.value]=(material?'Деревянные дверцы до верха':'Зелёные фасады с полкой')+(localURL?', на моём фото':', на примере')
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
  open.hidden=!zone;$('#nvKitchen').hidden=!!zone
  $('#nvHobTools').hidden=!!zone
  drawer.textContent=unpack[0]?'Задвинуть секцию':'Выдвинуть секцию'
  drawer.setAttribute('aria-pressed',unpack[0])
  want.hidden=!unpack[0]&&!wantPull
  open.textContent=unpack[zone]?'Закрыть шкаф':'Открыть шкаф'
  open.setAttribute('aria-pressed',unpack[zone])
  $('#nvCurrent').textContent=zones[zone].textContent
  $('#nvName').textContent=zone?(unpack[zone]?(zone===1?'Доступ к кранам':'Доступ к счётчикам'):(zone===1?'Высокие створки':'С открытой полкой')):(unpack[0]?'Три полки за одним фасадом':'Посуда под варочной панелью')

  const src=zone===0&&!unpack[0]?'img/hob.webp':'img/'+(unpack[zone]?opened:images)[zone]+'.webp'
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
 document.querySelectorAll('[data-visit]').forEach((el,i)=>el.onclick=()=>zones[i].click())
 const bridge=$('.nvBridge'),movie=$('#nvMovie'),dive=$('#nvDive'),skip=$('#nvSkip')
 let ticket=0,busy=false,pass='ready',drawerFilm=null,auto=false,unlock=0,flight=null
 function stopDrawer(){
  if(!drawerFilm)return
  drawerFilm.pause();drawerFilm.remove();drawerFilm=null
 }
 function cancelMovie(){
  ticket++;busy=false
  clearTimeout(unlock)
  movie.pause()
  if(flight){flight.cancel();flight=null}
  bridge.hidden=true
  dive.removeAttribute('aria-busy')
  floor.classList.remove('inflight')
  for(const node of floor.querySelectorAll('.nvIndex,.nvModel,.nvCompass'))node.inert=false
 }
 function land(){
  cancelMovie()
  stopDrawer()
  zone=0;unpack[0]=false
  floor.classList.add('inside')
  art.hidden=false
  show(false)
  if(!auto)drawer.focus({preventScroll:true})
 }
 function scaleShot(){
  const target=floor.getBoundingClientRect(),origin=$('#nvPlan').getBoundingClientRect()
  const width=Math.max(target.width,target.height*1.6)
  const dx=origin.left+origin.width*.5-target.left-target.width*.5
  const dy=origin.top+origin.height*.5-target.top-target.height*.5
  movie.style.width=width+'px'
  movie.style.height=(width/1.6)+'px'
  movie.style.left=((target.width-width)/2)+'px'
  movie.style.top=((target.height-width/1.6)/2)+'px'
  return 'translate3d('+dx+'px,'+dy+'px,0) scale('+(origin.width/width)+')'
 }
 async function enter(fromScroll){
  endFlight()
  if(busy){land();return}
  beforeVisit=dive;auto=fromScroll;pass=fromScroll?'scroll':'blocked'
  if(!auto&&walk.getBoundingClientRect().top>=-32)walk.classList.remove('guided')
  if(motion.matches||navigator.connection?.saveData){land();return}
  const my=++ticket
  busy=true
  dive.setAttribute('aria-busy','true')
  unlock=setTimeout(()=>{if(my===ticket)land()},4000)
  if(!movie.getAttribute('src'))movie.src='img/enter.mp4'
  try{
   movie.currentTime=0
   await movie.play()
   if(my!==ticket||!busy)return
   clearTimeout(unlock)
   bridge.hidden=false
   floor.classList.add('inflight')
   for(const node of floor.querySelectorAll('.nvIndex,.nvModel,.nvCompass'))node.inert=true
   const source=scaleShot()
   flight=movie.animate([{transform:source,offset:0},{transform:'none',offset:1}],{easing:'cubic-bezier(.42,0,.33,1)',duration:movie.duration*940,fill:'both'})
   if(!auto)skip.focus({preventScroll:true})
   unlock=setTimeout(()=>{if(my===ticket)land()},6500)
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
 drawer.onclick=async()=>{
  stopDrawer()
  unpack[0]=!unpack[0]
  const target=unpack[0]?'extend':'retract'
  const was=pic.src
  show(false)
  if(motion.matches||navigator.connection?.saveData)return
  const v=document.createElement('video');drawerFilm=v
  v.muted=true;v.playsInline=true;v.poster=was;v.setAttribute('aria-hidden','true')
  v.src='img/'+target+'.mp4'
  pic.after(v)
  const stop=()=>{if(v===drawerFilm)stopDrawer()}
  v.onended=()=>pic.decode().then(stop,stop)
  v.onerror=stop
  try{await v.play()}catch{stop()}
 }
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
  options.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  shots[0].src='img/'+images[i+1]+'.webp'
  shots[1].src='img/'+opened[i+1]+'.webp'
  shots[0].alt=i?'Шкаф с открытой полкой':'Шкаф с высокими створками'
  shots[1].alt=i?'Счётчики за короткими дверцами':'Краны за высокими дверцами'
  slider.value=i?65:47;slider.oninput()
  if(innerWidth<=760&&pair.getBoundingClientRect().top<0)pair.scrollIntoView({block:'start'})
 })
 zones.forEach((b,i)=>b.onclick=()=>{
  cancelMovie();stopDrawer();pass='blocked'
  if(art.hidden)beforeVisit=document.activeElement
  if(walk.getBoundingClientRect().top>=-32)walk.classList.remove('guided')
  endFlight()
  floor.classList.add('inside')
  art.hidden=false
  zone=i;if(i)bath=i;show(true)
  if(floor.getBoundingClientRect().top<-75)walk.scrollIntoView()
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
 // Four pin registration. Unit-square homography is shared by the preview and JPG.
 const wall=$('#nvWall'),board=$('#nvBoard'),print=$('#nvPrint'),dest=$('#nvDest')
 const handles=Array.from(board.querySelectorAll('button')),keep=$('#nvKeep'),privacy=$('#nvPrivacy')
 const plates=Array.from(print.querySelectorAll('img'))
 const initial=()=>[[.4406,.06055],[.84375,.06055],[.84375,.57],[.4406,.57]]
 let corners=initial(),material=0,mode='on',drag=null,using=false,localURL='',seq=0,snapshot=0
 const cover=document.createElement('a')
 cover.href='#nvFit';cover.className='nvMini';cover.hidden=true
 cover.innerHTML='<canvas aria-hidden="true"></canvas><span></span>'
 result.after(cover)
 const sheet=cover.querySelector('canvas')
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
 function syncFit(){
  const zoneId=+dest.value,kept=using&&included(zoneId)
  window.nvMockup=kept?{sheet,revision:snapshot,title:'Санузел '+zoneId+' · примерка '+(localURL?'на фото':'на модели')}:null
  keep.setAttribute('aria-pressed',kept)
  keep.firstChild.textContent=kept?'Убрать из эскиза ':'Приложить к эскизу '
  keep.querySelector('span').textContent=kept?'−':'＋'
  cover.hidden=!kept
  if(kept)cover.querySelector('span').textContent=window.nvMockup.title+' · Изменить ↗'
  return kept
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
 dest.onchange=()=>{if(using)rows[+dest.value].querySelector('input').checked=true;apply()}
 keep.onclick=async()=>{
  if(using&&included(+dest.value)){using=false;apply();return}
  try{
   keep.disabled=true
   await Promise.all([wall,plates[material]].map(el=>{el.loading='eager';return el.decode()}))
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
 showPlate()

 list.addEventListener('input',report)
 show(false)
 zones.forEach(b=>b.setAttribute('aria-pressed','false'))
})()
