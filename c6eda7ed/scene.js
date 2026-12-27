;(()=>{
 'use strict'
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const saveData=()=>reduce.matches||navigator.connection?.saveData
 const cm=v=>v+' см'
 // Hold the previous frame until the reverse sequence reaches the matching position.
 // Both sequences are baked from the same camera and geometry. No scroll locking.
 function player(box,files,stills,captions,alts){
  const button=box.querySelector('button'),still=box.querySelector('img')
  const videos=[...box.querySelectorAll('video')]
  let touched=false,open=false,rev=0,timer=0
  function move(next){
   const id=++rev
   touched=true
   clearTimeout(timer)
   const prev=videos.find(el=>el.classList.contains('playing'))
   const video=videos[next?0:1],index=Number(next)
   const mirrored=prev&&isFinite(prev.duration)&&!prev.ended?1-prev.currentTime/prev.duration:0
   videos.forEach(v=>{
    v.onplaying=v.onended=v.onloadedmetadata=v.onerror=null
    v.pause()
   })
   open=next
   box.classList.toggle('is-open',open)
   button.setAttribute('aria-pressed',String(open))
   button.querySelector('b').textContent=captions[index]
   const preload=new Image()
   preload.src='img/'+stills[index]+'.webp'
   function finish(){
    if(rev!==id)return
    clearTimeout(timer)
    video.onplaying=video.onended=video.onloadedmetadata=video.onerror=null
    video.pause()
    still.src=preload.src
    still.alt=alts[index]
    still.decode().catch(()=>{}).then(()=>{
     if(rev===id)videos.forEach(v=>v.classList.remove('playing'))
    })
   }
   if(saveData()||prev===video)return finish()
   function seek(){
    const t=mirrored>0&&mirrored<1?mirrored*video.duration:0
    if(isFinite(t))video.currentTime=t
   }
   video.muted=true
   video.onended=video.onerror=finish
   video.onplaying=()=>{
    if(rev!==id)return
    video.classList.add('playing')
    if(prev)prev.classList.remove('playing')
    clearTimeout(timer)
    timer=setTimeout(finish,4900)
   }
   if(!video.hasAttribute('src')){
    video.onloadedmetadata=seek
    video.src='img/'+files[next?0:1]+'.mp4'
   }else if(video.readyState>0)seek()
   else video.onloadedmetadata=seek
   timer=setTimeout(finish,5000)
   video.play().catch(finish)
  }
  button.addEventListener('click',()=>move(!open))
  reduce.addEventListener('change',()=>{if(reduce.matches&&touched)move(open)})
  return {move,get touched(){return touched}}
 }
 const front=q('#svFront'),doors=player(front,['unfold','fold'],['closed','column0'],
  ['Открыть шкаф','Закрыть шкаф'],
  ['Рифлёные зелёные дверцы шкафа с парой латунных ручек','Открытый шкаф с машинами в колонну, полками, корзиной и гладильной доской'])
 player(q('#svLift'),['pull7','push7'],['rest7','extended7'],
  ['Выдвинуть полку','Задвинуть полку'],
  ['Корзина стоит на выдвижной полке в шкафу','Плетёная корзина для белья выехала вперёд вместе с полкой'])
 addEventListener('scroll',function auto(){
  if(!doors.touched&&scrollY<68)return
  removeEventListener('scroll',auto)
  const r=front.getBoundingClientRect()
  if(!doors.touched&&r.bottom>r.height*.65&&r.top<innerHeight*.9&&!saveData())doors.move(true)
 },{passive:true})
 const width=q('#svSpan'),unit=q('#svUnit'),outside=q('#svOutside'),depth=q('#svDepth')
 const modes=all('[data-sv]'),trays=all('#detail .wish').sort((a,b)=>a.dataset.level-b.dataset.level),drawerCheck=q('#svDrawer'),boardCheck=q('#svBoard')
 const close=q('.cabinet-cut img'),selection=q('.cabinet-cut>div')
 const boardAllowance=19,basketAllowance=30
 const changed=new Set()
 let stack=true,level=1
 function numbers(){
  const span=+width.value,bay=+unit.value,tech=bay*(stack?1:2),rest=span-tech
  const space=+outside.value,reach=+depth.value,gap=space-reach
  return {span,bay,tech,rest,space,reach,gap,board:boardCheck.checked,drawer:drawerCheck.checked}
 }
 function measure(slider,field){
  const error=slider.closest('.sv-measure').querySelector('.sv-error')
  const valid=()=>/^\d+$/.test(field.value)&&+field.value>=+slider.min&&+field.value<=+slider.max
  function sync(){
   const value=slider.value
   field.value=value
   slider.style.setProperty('--pos',(value-slider.min)*100/(slider.max-slider.min)+'%')
   slider.setAttribute('aria-valuetext',cm(value))
  }
  function apply(){
   changed.add(slider)
   error.textContent=''
   sync()
   render()
  }
  slider.oninput=apply
  field.addEventListener('focus',()=>field.select())
  field.addEventListener('input',()=>{
   if(valid()){
    slider.value=field.value
    changed.add(slider)
    slider.style.setProperty('--pos',(slider.value-slider.min)*100/(slider.max-slider.min)+'%')
    slider.setAttribute('aria-valuetext',cm(slider.value))
    error.textContent=''
    render()
   }
  })
  field.onchange=()=>{
   if(valid()){slider.value=field.value;apply()}
   else{
    sync()
    error.textContent='Диапазон эскиза от '+slider.min+' до '+slider.max+' см. Оставили '+slider.value+' см. Другой размер можно указать в пожеланиях.'
   }
  }
  field.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key==='Escape'){
    if(e.key==='Escape')sync()
    field.blur()
   }
  })
  sync()
 }
 measure(width,q('#svCm'));measure(unit,q('#svU'));measure(outside,q('#svLane'));measure(depth,q('#svD'))
 // The elevation keeps horizontal dimensions proportional. Height is illustrative.
 function sheet(canvas){
  const {span,bay,tech,rest,board,drawer}=numbers()
  const c=canvas.getContext('2d')
  const ink='#143e34', mint='#dde5ce', cream='#fff8e4',gold='#ffd26f',sage='#8eae93',red='#9a3618'
  canvas.width=1200;canvas.height=740
  const scale=Math.min(3.72,1000/Math.max(tech,span))
  const left=(1200-Math.max(tech,span)*scale)/2
  const h=515,y=559
  function box(x,z,w,h,color,stroke=ink,weight=4){
   if(w<1||h<1)return
   c.fillStyle=color;c.fillRect(x,z,w,h)
   if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.strokeRect(x,z,w,h)}
  }
  function line(x,z,x2,z2,color=ink,size=3){
   c.lineWidth=size;c.strokeStyle=color;c.beginPath();c.moveTo(x,z);c.lineTo(x2,z2);c.stroke()
  }
  function text(s,x,z,size=39,color=ink){
   c.font='540 '+size+'px Onest, Arial';c.fillStyle=color;c.textAlign='center';c.fillText(s,x,z)
  }
  function disc(x,z,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()
  }
  function machine(x,z){
   const w=bay*scale,mid=x+w/2
   box(x+6,z+3,w-12,203,cream,ink)
   line(x+6,z+43,x+w-6,z+43)
   box(x+18,z+16,46,13,sage,ink,3)
   disc(mid,z+23,12,ink);disc(mid,z+23,7,cream)
   box(x+w-56,z+16,35,13,ink)
   for(const [r,color] of [[67,ink],[62,cream],[54,ink],[46,sage]])disc(mid,z+124,r,color)
   c.beginPath();c.ellipse(mid,z+124,34,34,-1.7,-1.1,.3);c.lineWidth=7;c.strokeStyle=cream;c.stroke()
   box(mid+47,z+109,12,30,ink)
  }
  box(0,0,1200,740,mint,null)
  c.translate(0,52)
  const boardW=board&&rest>=boardAllowance+3?boardAllowance*scale:0
  const x=left+tech*scale,end=left+span*scale,space=end-x-boardW
  const extraY=stack?121:331
  box(left,44,span*scale,h,'#cad9bd',ink,6)
  if(!stack){line(left+bay*scale,44,left+bay*scale,y);line(left,139,x,139);line(left,234,x,234)}
  line(left,extraY+10,x,extraY+10)
  machine(left,350)
  if(stack)machine(left,141)
  else machine(left+bay*scale,350)

  if(rest>0){
   if(boardW){
    const mid=end-boardW/2
    box(end-boardW,44,boardW,h,sage)
    box(mid-15,200,30,341,cream)
    line(mid-13,254,mid+13,503);line(mid+13,254,mid-13,503)
   }
   if(space>0){
    box(x,44,space,h,'#f3dea0')
    const cols=Math.max(1,Math.round(space/scale/52)),w=space/cols
    for(let i=0;i<cols;i++){
     const a=x+i*w
     line(a,44,a,y)
     for(let j=1;j<=4;j++)line(a,44+103*j,a+w,44+103*j)
     if(space>=basketAllowance*scale&&i===0){
      const bz=489-level*103
      const bw=Math.min(w-15,scale*basketAllowance),mid=a+w/2
      for(const delta of [-1,0,1]) {
       const x=mid+delta*bw*.298
       disc(x,bz+1,bw*.155,ink)
       disc(x,bz+1,bw*.122,delta===0?sage:cream)
      }
      box(mid-bw/2,bz,bw,60,cream)
      for(let j=1;j<=3;j++)line(mid-bw/2+3,bz+14*j,mid+bw/2-3,bz+14*j,sage)
      box(mid-17,bz+10,34,11,ink)
      if(drawer)box(a+2,bz+61,w-4,12,gold)
     }
    }
   }
  }else if(rest<0){
   box(end,42,x-end,h+4,'#b72e1c44',red)
   line(end,17,end,592,red,6)
  }
  function dim(a,b,value,color=ink){
   if(b-a<126)return
   line(a,-15,a,25,color,3);line(b,-15,b,25,color,3)
   const mid=(a+b)/2,gap=value>99?77:62
   if((b-a)>gap*2+10){
    line(a,5,mid-gap,5,color,3)
    line(mid+gap,5,b,5,color,3)
   }
   text(cm(value),mid,18,40,color)
  }
  dim(left,x,tech,rest<0?red:ink)
  if(rest>0)dim(x,end,rest)
  line(left,605,end,605)
  for(const a of [left,end])line(a,581,a,629)
  const label=cm(span)
  box((left+end)/2-96,586,192,42,mint,null)
  text(label,(left+end)/2,619,47)
  canvas.setAttribute('aria-label','Эскиз ниши '+label+'. Машины '+(stack?'в колонну':'рядом')+'. '+(rest<0?'Не хватает '+cm(-rest):'Сбоку остаётся '+cm(rest)))
 }
 function overhead(canvas){
  const {space,reach,gap}=numbers()
  const c=canvas.getContext('2d')
  const ink='#143e34',mint='#dde5ce',brass='#ffcd68',alert='#913317'
  const span=934/Math.max(space,reach),left=149,wall=left+space*span,end=left+reach*span
  canvas.width=1200;canvas.height=305
  function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function line(color,x,y,x2,y2,d=4){
   c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=d;c.stroke()
  }
  function text(s,x,y,tone=ink){
   c.fillStyle=tone;c.textAlign='center';c.font='540 39px Onest, Arial';c.fillText(s,x,y)
  }
  fill(mint,0,0,1200,305)
  fill(ink,57,38,92,218)
  fill(brass,left,91,end-left,110)
  line(ink,left,91,end,91);line(ink,left,201,end,201)
  line(ink,end,91,end,201,7)
  const mid=(left+end)/2
  if(gap>0){
   line(ink,end+5,146,wall-5,146,3)
   if(wall-end>180){
    const x=(wall+end)/2
    fill(mint,x-83,95,166,100)
    text(cm(gap),x,160)
   }
  }else if(gap<0)fill('#a33c1db8',wall,91,end-wall,110)
  text(cm(reach),gap<0?(wall+left)/2:mid,160)
  const tone=gap<=0?alert:ink
  line(tone,wall,36,wall,254,8)
  for(let j=0;j<7;j++)line(tone,wall+2,61+j*31,wall+24,39+j*31,3)
  text('Шкаф',114,295)
  text('Стена',wall,295,tone)
  canvas.setAttribute('aria-label','Вид сверху. Перед шкафом '+cm(space)+', выдвижение '+cm(reach)+'. '+(gap<0?'Не хватит '+cm(-gap):'Останется '+cm(gap)))
 }
 window.svoiSheet=canvas=>{
  const drawing=q('#svPlan'),top=q('#svOverhead')
  canvas.width=drawing.width
  canvas.height=drawing.height+(drawerCheck.checked?top.height+10:0)
  const ctx=canvas.getContext('2d')
  ctx.drawImage(drawing,0,0)
  let label=drawing.getAttribute('aria-label')
  if(drawerCheck.checked){
   ctx.fillStyle='#dde5ce';ctx.fillRect(0,drawing.height,canvas.width,10)
   ctx.drawImage(top,0,drawing.height+10)
   label+=' '+top.getAttribute('aria-label')
  }
  canvas.setAttribute('aria-label',label)
 }
 const hints=[
  'У пола можно держать тяжёлое бельё. Чтобы достать корзину, придётся наклоняться.',
  'На средней полке удобно разбирать бельё после сушки. Средства для стирки останутся в нижнем отсеке.',
  'Верхняя полка подходит для запаса чистых полотенец. Поднимать тяжёлую корзину сюда будет сложнее.'
 ]
 const instruction=q('#svHint').textContent
 const mark=slider=>cm(slider.value)+(changed.has(slider)?'':' (пример)')
 const summary=q('#order .result-heading')
 summary.querySelector('h2').textContent='Ваш эскиз'
 q('.fin6 .result-pic small').textContent='Пример интерьера'
 q('.outs a').textContent='Открыть Telegram ↗'
 q('.tailor summary').textContent='Добавить технику, фото и пожелания'
 q('.measure').placeholder='Например, модель и глубина с люком'
 q('.upload summary').textContent='Приложить снимок ниши'
 q('.post-note textarea').placeholder='Где подключение, как открывается дверь в комнату?'
 q('.rethink').insertAdjacentHTML('afterend','<a class="rethink" href="#svSize">↑ Размеры</a><a class="rethink" href="#svTray">↑ Полка</a>')
 summary.insertAdjacentHTML('beforeend','<p id="svExplain"></p><button id="svCompare" type="button"><span></span><span></span></button>')
 q('.outs').insertAdjacentHTML('beforebegin','<p class="sv-next">Сохраните эскиз для замера или приложите его к сообщению мастеру. Сайт ничего не отправляет автоматически.</p>')
 const addIssue=(list,warning)=>{if(warning)list.push(warning)}
 function render(){
  const {span,bay,tech,rest,space,reach,gap,board,drawer}=numbers(), alternative=span-(stack?2:1)*bay
  modes.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.sv==='stack')===stack)))
  const idx=trays.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  level=idx<0?1:idx
  selection.style.setProperty('--shelf',2-level)
  selection.classList.toggle('chosen',idx>=0)
  close.alt='Корзина в шкафу. '+trays[level].textContent
  const src='img/carry7'+level+'.webp'
  if(close.getAttribute('src')!==src)close.src=src
  q('#svHint').textContent=idx<0?instruction:hints[level]
  q('#svPhoto').setAttribute('aria-hidden',String(!stack));q('#svOther').setAttribute('aria-hidden',String(stack))
  q('#svNote').textContent=stack?'Сушильная машина над стиральной освобождает сбоку ещё '+cm(bay)+'. Проверьте, можно ли установить ваши модели в колонну.':'Оба люка на одной высоте. Сверху остаётся место для полотенец и средств для стирки.'
  const label=rest<0?'Не хватает по ширине':'Под хранение сбоку'
  q('#svRoomLabel').textContent=q('#svSide').textContent=label
  q('#svRoom').textContent=q('#svRest').value=cm(Math.abs(rest))
  q('#svExample').textContent=(changed.has(width)?'Ниша ':'Пример для ниши ')+cm(span)+' · техника '+cm(tech)
  q('.sv-rods').style.setProperty('--tech',Math.min(100,tech*100/span)+'%')
  q('.sv-rods').classList.toggle('short',rest<0)
  q('#svAlt').textContent=stack?'рядом':'в колонну'
  q('#svDelta').textContent=alternative<0?'не хватит '+cm(-alternative):cm(alternative)+' сбоку'
  const needed=basketAllowance+(board?boardAllowance:0)
  const warning=rest<0?'В эту нишу машины рядом не помещаются. Попробуйте поставить их в колонну.':rest<needed?'Для бокового хранения по эскизу нужно '+cm(needed)+'. Обсудите другой размер корзины или расположение полок.':''
  q('#svWarn').textContent=warning
  q('#svClearLabel').textContent=gap<0?'Для полного выдвижения не хватит':'Перед выдвинутой полкой останется'
  q('#svFree').value=cm(Math.abs(gap))
  q('#svFree').classList.toggle('short',gap<=0)
  const clearance=gap<0?'Полка упрётся в стену. Уменьшите желаемую глубину или обсудите другой механизм.':gap===0?'При полном выдвижении полка окажется вплотную к стене.':''
  const uncertain=drawer&&rest<needed?'Положение корзины и полки нужно уточнить из-за ширины ниши.':''
  const reminder=!drawer&&(changed.has(outside)||changed.has(depth))?'Чтобы сохранить эти размеры, отметьте выдвижную полку.':''
  q('#svConflict').textContent=clearance||uncertain||reminder
  sheet(q('#svPlan'));overhead(q('#svOverhead'))
  const issues=[]
  addIssue(issues,warning)
  window.choice={'Ниша':mark(width),'На одну машину':mark(unit)+' с зазорами','Техника':'Стиральная и сушильная машины '+(stack?'в колонну':'рядом'),'Под хранение сбоку':rest<0?'Не хватает '+cm(-rest)+' по ширине':cm(rest)+' по эскизу'}
  window.choice['Отсек для доски']=board?'Нужен':'Без отдельного отсека'
  window.choice['Полка для корзины']=drawer?'Выдвижная, глубина '+mark(depth):'Обычная'
  if(drawer){
   window.choice['До стены напротив']=mark(outside)
   window.choice['При полном выдвижении']=gap<0?'Не хватает '+cm(-gap):'Останется '+cm(gap)
   addIssue(issues,clearance)
  }
  if(issues.length)window.choice['Уточнить']=issues.join(' ')
  window.choiceImage='img/fit7-'+level+Number(drawer)+Number(!stack)+Number(board)+'.webp'
  const pic=q('.picked')
  pic.alt='Пример компоновки. Машины '+(stack?'в колонну':'рядом')+', '+(drawer?'полка выдвинута':'полка обычная')+(board?', справа гладильная доска.':', справа открытые полки.')
  summary.querySelector('h2').textContent=(changed.has(width)?'Ниша ':'Пример на ')+span+'\u00a0см'
  q('#svCompare span').textContent=(stack?'Поставить рядом':'Поставить в колонну')+' ↔'
  q('#svCompare span:last-child').textContent=alternative<0?'Не хватит '+cm(-alternative):cm(alternative)+' сбоку'
  q('#svExplain').textContent=issues.length?'Показан пример расстановки. По размерам есть ограничения, которые нужно обсудить с мастером.':([width,unit,...(drawer?[outside,depth]:[])].some(a=>!changed.has(a))?'Размеры с пометкой «пример» нужно уточнить. Укажите модели машин и приложите снимок ниши для расчёта.':'Приложите снимок ниши целиком. Важно, чтобы были видны трубы, розетки и ближайшая дверь.')
  window.dispatchEvent(new Event('choice'))
 }
 modes.forEach(b=>b.onclick=()=>{stack=b.dataset.sv==='stack';render()})
 q('#svCompare').onclick=q('#svFlip').onclick=()=>{stack=!stack;render()}
 drawerCheck.oninput=boardCheck.oninput=render
 q('#detail .wishes').addEventListener('click',render)
 all('.sv-spot').forEach((b,i)=>b.onclick=()=>trays[i].click())
 render()
 document.fonts.ready.then(render)
})()
