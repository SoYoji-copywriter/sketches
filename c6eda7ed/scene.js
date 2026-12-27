;(()=>{
 'use strict'
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const see=q('#svSee'), front=q('#svFront'), poster=q('#svPoster'), film=q('#svCinema')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let touched=false,open=false,generation=0,timeout
 function showDoors(next){
  const n=++generation
  touched=true
  clearTimeout(timeout)
  // Reversing while the leaves are moving starts at the same hinge angle.
  const playing=film.classList.contains('playing')
  const t=playing&&isFinite(film.duration)?Math.max(0,film.duration-film.currentTime):0
  open=next
  front.classList.toggle('is-open',open)
  see.setAttribute('aria-pressed',String(open))
  see.querySelector('b').textContent=open?'Закрыть шкаф':'Открыть шкаф'
  const src=open?'img/column0.webp':'img/closed.webp'
  const preload=new Image()
  preload.src=src
  function still(){
   if(generation!==n)return
   clearTimeout(timeout)
   film.onended=film.onplaying=film.onloadedmetadata=film.onerror=null
   film.pause()
   poster.src=src
   poster.alt=open?'Открытый шкаф с машинами в колонну, полками, корзиной и гладильной доской':'Рифлёные зелёные дверцы шкафа с парой латунных ручек'
   poster.decode().catch(()=>{}).then(()=>{if(n===generation)film.classList.remove('playing')})
  }
  if(reduce.matches||navigator.connection?.saveData)return still()
  film.muted=true
  film.onended=film.onerror=still
  film.onloadedmetadata=()=>{if(t>0&&t<film.duration)film.currentTime=t}
  film.onplaying=()=>{
   if(n!==generation)return
   film.classList.add('playing')
   clearTimeout(timeout)
   timeout=setTimeout(still,4300)
  }
  timeout=setTimeout(still,4900)
  film.src=open?'img/unfold.mp4':'img/fold.mp4'
  film.play().catch(still)
 }
 see.onclick=()=>showDoors(!open)
 addEventListener('scroll',function auto(){
  if(!touched&&scrollY<70)return
  removeEventListener('scroll',auto)
  const r=front.getBoundingClientRect()
  if(!touched&&r.bottom>r.height*.65&&r.top<innerHeight*.9&&!reduce.matches)showDoors(true)
 },{passive:true})
 q('.fin6 .result-pic small').textContent='Пример интерьера'
 const width=q('#svSpan'),unit=q('#svUnit'),modes=all('[data-sv]'),trays=all('#detail .wish')
 const close=q('.cabinet-cut img'),copy=q('.laundry-head'),selection=q('.cabinet-cut>div')
 let stack=true,level=0
 // Placeholder widths only, used to lay out the preview and flag tight combinations.
 const boardAllowance=19,basketAllowance=30
 const cm=v=>v+' см'
 function numbers(){
  const span=+width.value, bay=+unit.value, tech=bay*(stack?1:2),rest=span-tech
  const [board,drawer]=all('.sv-picks input').map(a=>a.checked)
  return {span,bay,tech,rest,board,drawer}
 }
 // All measurements along the horizontal axis derive from the two input widths.
 function sheet(canvas){
  const {span,bay,tech,rest,board,drawer}=numbers()
  const c=canvas.getContext('2d')
  const ink='#143e34', mint='#dde5ce', cream='#fff8e4',gold='#ffd26f',sage='#8eae93',red='#9a3618'
  canvas.width=1200;canvas.height=740
  const scale=Math.min(3.43,925/Math.max(tech,span))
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
  if(drawer)box(left+7,332,tech*scale-14,15,gold)
  if(rest>0){
   if(boardW){
    const mid=end-boardW/2
    box(end-boardW,44,boardW,h,sage)
    box(mid-15,200,30,341,cream)
    line(mid-13,254,mid+13,503);line(mid+13,254,mid-13,503)
   }
   if(space>0){
    box(x,44,space,h,'#f3dea0')
    const cols=Math.max(1,Math.floor(space/scale/47)),w=space/cols
    for(let i=0;i<cols;i++){
     const a=x+i*w
     line(a,44,a,y)
     for(let j=1;j<=4;j++)line(a,44+103*j,a+w,44+103*j)
     if(space>=basketAllowance*scale&&i===0){
      const bz=484-level*103
      box(a+13,bz,w-26,65,cream)
      for(let j=1;j<=3;j++)line(a+17,bz+16*j,a+w-17,bz+16*j,sage)
      box(a+w/2-19,bz+10,38,12,ink)
     }
    }
   }
  }else if(rest<0){
   box(end,42,x-end,h+4,'#b72e1c44',red)
   line(end,17,end,592,red,6)
  }
  function dim(a,b,value,color=ink){
   if(b-a<113)return
   line(a,-15,a,25,color,3);line(b,-15,b,25,color,3)
   const mid=(a+b)/2,gap=value>99?64:53
   if((b-a)>gap*2+10){
    line(a,5,mid-gap,5,color,3)
    line(mid+gap,5,b,5,color,3)
   }
   text(cm(value),mid,18,33,color)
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
 window.svoiSheet=canvas=>{
  const drawing=q('#svPlan')
  canvas.width=drawing.width;canvas.height=drawing.height
  canvas.getContext('2d').drawImage(drawing,0,0)
  canvas.setAttribute('aria-label',drawing.getAttribute('aria-label'))
 }
 const src=name=>'img/'+name+level+'.webp'
 function swap(image,file){if(image.getAttribute('src')!==file)image.src=file}
 function render(){
  const {span,bay,rest,board}=numbers(), alternative=span-(stack?2:1)*bay
  const wishes=all('.sv-picks input:checked').map(i=>i.value)
  modes.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.sv==='stack')===stack)))
  level=Math.max(0,trays.findIndex(b=>b.getAttribute('aria-pressed')==='true'))
  selection.style.setProperty('--shelf',2-level)
  selection.classList.toggle('chosen',trays.some(b=>b.getAttribute('aria-pressed')==='true'))
  close.alt='Корзина в шкафу. '+trays[level].textContent
  swap(close,src('basket'))

  q('#svPhoto').setAttribute('aria-hidden',String(!stack));q('#svOther').setAttribute('aria-hidden',String(stack))
  q('#svNote').textContent=stack?'Сушильная машина над стиральной освобождает сбоку ещё '+cm(bay)+'. Проверьте, можно ли установить ваши модели в колонну.':'Оба люка на одной высоте. Сверху остаётся место для полок, а чтобы достать бельё, не придётся тянуться вверх.'
  q('#svCm').value=cm(span);q('#svU').value=cm(bay)
  for(const el of [width,unit]){
   el.style.setProperty('--pos',(el.value-el.min)*100/(el.max-el.min)+'%')
   el.setAttribute('aria-valuetext',cm(el.value))
  }
  q('#svRest').value=cm(Math.abs(rest))
  q('#svSide').textContent=rest<0?'Не хватает по ширине':'Под хранение сбоку'
  q('#svAlt').textContent=stack?'рядом':'в колонну'
  q('#svDelta').textContent=alternative<0?'не хватит '+cm(-alternative):cm(alternative)+' сбоку'
  const warning=rest<0?'В эту нишу машины рядом не помещаются. Обсудите установку в колонну.':rest<basketAllowance+(board?boardAllowance:0)?'Проверьте, поместится ли корзина сбоку. Её можно перенести наверх.':''
  q('#svWarn').textContent=warning
  sheet(q('#svPlan'))
  window.choice={'Ниша':cm(span),'На одну машину':cm(bay)+' с зазорами','Техника':'Стиральная и сушильная машины '+(stack?'в колонну':'рядом'),'Под хранение сбоку':rest<0?'Не хватает '+cm(-rest)+' по ширине':cm(rest)+' по эскизу'}
  if(wishes.length)window.choice['Предусмотреть']=wishes.join(', ').toLowerCase()
  if(warning)window.choice['Уточнить']=warning
  window.choiceImage=src(stack?'column':'beside')
  window.dispatchEvent(new Event('choice'))
 }
 modes.forEach(b=>b.onclick=()=>{stack=b.dataset.sv==='stack';render()})
 q('#svFlip').onclick=()=>{stack=!stack;render()}
 all('.sv input').forEach(el=>el.addEventListener('input',render))
 copy.querySelector('h2').innerHTML='Куда поставить<br>корзину?'
 const hints=['Оставьте низ для тяжёлого белья. Доставать корзину придётся с наклоном.','Здесь удобно разбирать бельё после сушки. Бутылки можно убрать на отдельную полку.','Сверху удобно держать запас чистых полотенец. Поднимать тяжёлую корзину будет сложнее.']
 copy.querySelector('p').textContent='Примерьте три высоты. Посмотрите, куда при этом переместятся полотенца и средства для стирки.'
 copy.insertAdjacentHTML('beforeend','<a class="sv-start" href="#order">Посмотреть мой эскиз <span>↓</span></a>')
 q('#detail .wishes').addEventListener('click',()=>{
  render()
  copy.querySelector('p').textContent=selection.classList.contains('chosen')?hints[level]:'Выберите удобную высоту корзины, чтобы добавить её в эскиз.'
 })
 for(let i=0;i<3;i++){
  const b=document.createElement('button')
  b.type='button';b.className='sv-spot';b.style.setProperty('--i',2-i)
  b.setAttribute('aria-label','Поставить корзину. '+trays[i].textContent)
  b.onclick=()=>trays[i].click()
  selection.append(b)
 }
 render()
 document.fonts.ready.then(render)
})()
