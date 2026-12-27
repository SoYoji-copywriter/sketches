;(()=>{
 const walk=document.querySelector('.fx-walk')
 const buttons=[...walk.querySelectorAll('.fx-pick button')]
 const stage=walk.querySelector('.fx-change')
 const src=['img/closet.webp','img/olive.webp']
 const wood=['Светлое дерево','Оливковый, подобрать к кухонным фасадам']
 const reduced=matchMedia('(prefers-reduced-motion:reduce)')
 const slider=stage.querySelector('.fx-slide')
 const both=walk.querySelector('.fx-both')
 let position=32,frame=0
 function reveal(value){
  position=value
  both.disabled=value===32
  both.textContent=both.disabled?'Две отделки':'Сравнить оба'
  stage.style.setProperty('--divide',value+'%')
  slider.value=Math.round(value)
  slider.setAttribute('aria-valuetext',value===0?'Только оливковый фасад':value===100?'Только светлое дерево':'Светлое дерево слева '+slider.value+'%, олива справа '+(100-slider.value)+'%')
 }
 function slideTo(value){
  cancelAnimationFrame(frame)
  if(reduced.matches||position===value){reveal(value);return}
  const from=position,time=performance.now()
  function tick(now){
   const t=Math.min(1,Math.max(0,(now-time)/450))
   reveal(t===1?value:from+(value-from)*(1-(1-t)**3))
   if(t<1)frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
 }
 let base=0
 function choose(i){
  base=i
  if(!document.getElementById('fxRemove').hidden)document.getElementById('fxRemove').click()
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  walk.classList.toggle('fx-olive',i===1)
  walk.querySelector('.fx-choice').textContent='В эскизе '+(i?'олива':'дерево')
  window.choice={...window.choice,'Кухня':'Светлое дерево и оливковые фасады','Шкаф в прихожей':wood[i]}
  window.choiceImage=src[i]
  if(window.fxBase)window.fxBase()
  dispatchEvent(new Event('choice'))
 }
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{choose(i);slideTo(i===0?100:0)}))
 both.addEventListener('click',()=>slideTo(32))
 slider.addEventListener('pointerdown',()=>cancelAnimationFrame(frame))
 slider.addEventListener('input',()=>{cancelAnimationFrame(frame);reveal(slider.valueAsNumber)})
 choose(0)
 reveal(32)

 const cover=walk.querySelector('.fx-cover'),door=walk.querySelector('.fx-primary'),next=walk.querySelector('.fx-open')
 function setCaption(show){
  cover.classList.toggle('fx-wide',show)
  const copy=walk.querySelector('.fx-title')
  copy.querySelector('h1').innerHTML=show?'Из кухни<br>в прихожую':'Шкаф в тон<br>кухне'
  copy.querySelector('p').textContent=show?'А если повторить только дерево? Сравните два шкафа в одной прихожей.':'Делаем мебель на заказ в Чебоксарах. Подберём фасады и ручки к вашей кухне.'
  if(!reduced.matches&&copy.animate)copy.animate([{opacity:.55},{opacity:1}],{duration:500,easing:'ease-out'})
  door.querySelector('span').textContent=show?'Примерить фасады':'Открыть двери'
  next.querySelector('span').textContent=show?'К фасадам':'К примерке'
  next.href=show?'#top':'#studio'
 }
 // The browser keeps native scroll. Only the stage sticks during the short reveal.
 const threshold=cover.parentElement
 const stageWide=matchMedia('(min-height:640px) and (min-aspect-ratio:1/3)')
 const fronts=[...cover.querySelectorAll('.fx-front')]
 const setting=cover.querySelector('.fx-setting')
 const clamp=v=>Math.max(0,Math.min(1,v))
 const ease=v=>v*v*(3-2*v)
 let distance=0,top=0,manual=false,queued=0,step=0,progress=0
 function paint(v){
  progress=v
  const part=ease(clamp(v*1.35))
  const swing=87*part
  fronts[0].style.transform='rotateY('+(-swing)+'deg)'
  fronts[1].style.transform='rotateY('+swing+'deg)'
  const glide=ease(clamp((v-.13)/.87))
  setting.style.transform='scale('+(1.01+.13*glide)+')'
  if((v>.49)!==cover.classList.contains('fx-wide'))setCaption(v>.49)
 }
 function arrange(){
  const allowed=!reduced.matches&&stageWide.matches&&cover.offsetHeight<=innerHeight+1
  threshold.classList.toggle('fx-scroll',allowed)
  distance=allowed?threshold.offsetHeight-cover.offsetHeight:0
  top=threshold.getBoundingClientRect().top+scrollY
  if(!manual)paint(distance?clamp((scrollY-top)/distance):progress>.49?1:0)
 }
 function sync(){
  queued=0
  if(!distance)return
  const current=clamp((scrollY-top)/distance)
  if(manual){
   if(current===0&&scrollY<=top&&progress<.01&&!step)manual=false
   if(current===1){cancelAnimationFrame(step);step=0;manual=false;paint(1)}
   return
  }
  if(Math.abs(progress-current)>.0001)paint(current)
 }
 function setView(show){
  manual=true
  cancelAnimationFrame(step);step=0
  const start=performance.now(),from=progress,to=show?1:0
  const duration=1280*Math.abs(to-from)
  if(reduced.matches||duration<12){paint(to);return}
  function animate(now){
   const t=clamp((now-start)/duration)
   paint(from+(to-from)*t)
   step=t===1?0:requestAnimationFrame(animate)
  }
  step=requestAnimationFrame(animate)
 }
 addEventListener('scroll',()=>{if(!queued)queued=requestAnimationFrame(sync)},{passive:true})
 addEventListener('resize',arrange)
 if(reduced.addEventListener)reduced.addEventListener('change',arrange)
 document.fonts.ready.then(arrange)
 arrange()
 walk.querySelector('.fx-doorway').onclick=()=>setView(!cover.classList.contains('fx-wide'))
 next.onclick=e=>{
  if(cover.classList.contains('fx-wide')){e.preventDefault();setView(false)}
 }
 door.onclick=()=>{
  if(cover.classList.contains('fx-wide')){
   const studio=document.getElementById('studio')
   studio.tabIndex=-1
   studio.focus({preventScroll:true})
   location.hash='studio'
   studio.scrollIntoView()
   return
  }
  setView(true)
 }
 cover.addEventListener('keydown',e=>{if(e.key==='Escape')setView(false)})
 const materials=[...walk.querySelectorAll('.fx-parts button')]
 const pins=[...walk.querySelectorAll('.fx-anchors button')]
 const wishes=[...document.querySelectorAll('#detail .wish')]
 const lens=walk.querySelector('.fx-lens')
 const active=b=>b?.getAttribute('aria-pressed')==='true'
 const mirror=i=>{
  const on=active(wishes[i])
  for(const item of [materials[i],pins[i]])item.setAttribute('aria-pressed',String(on))
 }
 function inspect(index){
  if(!wishes[index])return
  wishes[index].click()
 }
 function updateLens(index){
  mirror(index)
  const i=active(wishes[index])?index:wishes.findIndex(active)
  lens.hidden=i<0
  if(i<0)return
  const p=pins[i]
  for(const axis of ['x','y'])lens.style.setProperty('--l'+axis,p.style.getPropertyValue('--'+axis))
  if(!reduced.matches&&lens.animate)lens.animate([{transform:'scale(.83)',opacity:.18},{transform:'scale(1)',opacity:1}],{duration:280,easing:'cubic-bezier(.12,.7,.21,1)'})
 }
 wishes.forEach((wish,i)=>{
  if(!materials[i])return
  materials[i].onclick=pins[i].onclick=()=>inspect(i)
  new MutationObserver(()=>updateLens(i)).observe(wish,{attributes:true,attributeFilter:['aria-pressed']})
  mirror(i)
 })
 const extra=walk.querySelector('.fx-request')
 extra.onclick=()=>{
  const next=!active(extra)
  extra.setAttribute('aria-pressed',String(next))
  extra.textContent=next?'Выкрасы в запросе':'Попросить выкрасы'
  if(next)window.choice['На замере']='Хочу сравнить выкрасы в двух комнатах'
  else delete window.choice['На замере']
  dispatchEvent(new Event('choice'))
 }

 // A pair of renders with an identical camera supplies the actual falloff on each door.
 // Coordinates below are in the native 1888 × 1416 render space.
 const detail=document.querySelector('#detail')
 const order=document.querySelector('#order')
 const match=detail.querySelector('.match')
 match.append(document.getElementById('fx-dye-kit').content.cloneNode(true))
 order.append(document.getElementById('fx-slip').content.cloneNode(true))
 const fan=[...order.querySelectorAll('.fx-fan i')]
 const proof=detail.querySelector('.fx-proof')
 const canvas=proof.querySelector('canvas'),original=proof.querySelector('img')
 const ctx=canvas.getContext('2d',{alpha:false})
 const handles=[...detail.querySelectorAll('.fx-hardware button')]
 const zoom=detail.querySelector('.fx-zoom')
 const samples=[...detail.querySelectorAll('.fx-samples button[aria-pressed]')]
 const source=detail.querySelector('.eyedrop')
 detail.querySelector('h2').innerHTML='Возьмите цвет <i>с фото</i>'
 detail.querySelector('.match-copy>p').textContent='Выберите цвет на снимке или на полоске под ним. Нажмите «Верх», чтобы подобрать второй оттенок для антресоли.'
 detail.querySelector('.upload summary').textContent='Взять за основу свою кухню'
 detail.querySelector('.filelabel').textContent='Выбрать снимок кухни'
 order.querySelector('.result-heading h2').textContent='Ваша пара'
 order.querySelector('.rethink').textContent='↑ Сравнить фасады'
 const ux=detail.querySelector('.upload')
 ux.open=true
 ux.querySelector('summary').hidden=true
 ux.querySelector('.attachments small').textContent='Фото останется на устройстве и войдёт в эскиз.'
 detail.querySelector('.colour-reading small').textContent='Цвет для обсуждения'
 const repeat=detail.querySelector('.wishes')
 const options=document.createElement('details')
 options.className='fx-repeat'
 options.innerHTML='<summary>Что повторить с кухни</summary>'
 match.append(options)
 repeat.before(options)
 options.append(repeat)
 options.open=true
 ux.querySelector('input').setAttribute('aria-label','Выберите снимок кухни для примерки')
 samples[1].lastChild.textContent='Верх'
 source.setAttribute('aria-label','Образец для выбора цвета')
 const palette=document.createElement('div')
 palette.id='fxTones';palette.setAttribute('role','group');palette.setAttribute('aria-label','Оттенки с фотографии')
 source.after(palette)
 const glass=document.getElementById('sampleglass')
 new MutationObserver(()=>{
  window.choice['Кухня']=ux.querySelector('.attach[data-ready]')?'Моя кухня на фото':'Светлое дерево и оливковые фасады'
  dispatchEvent(new Event('choice'))
 }).observe(ux.querySelector('.attach'),{attributes:true,attributeFilter:['data-ready']})
 new MutationObserver(()=>source.style.setProperty('--photo-ratio',glass.width/glass.height)).observe(glass,{attributes:true,attributeFilter:['width','height']})
 const rect={x:0,y:0,w:1325,h:1364}
 const path=xy=>{
  const p=new Path2D()
  p.moveTo(xy[0],xy[1])
  for(let i=2;i<xy.length;i+=2)p.lineTo(xy[i],xy[i+1])
  p.closePath()
  return p
 }
 const face=path([0,265.5,1324.8,367.1,1324.8,1042,1322.5,1046,1322.5,1206.5,0,1362])
 const above=path([0,0,312,0,1323.7,131,1323.7,362.2,0,260.5])
 const grip=new Path2D()
 for(const quad of [
  [239.7,708.4,249.1,708.5,250,968.7,240,969],
  [300.6,708.3,309.7,708.5,310.6,966.1,301.3,966.4],
  [830.8,707.2,843,707.6,843.1,938.5,831,939],
  [878.3,707.1,891.1,707.3,891.4,936.2,878.7,936.8],
  [1304.1,706.2,1320.7,706.9,1320.4,914.8,1303.8,914.5]
 ])grip.addPath(path(quad))
 const full=stage.querySelectorAll('img')
 const woodImage=full[1],greenImage=full[0]
 let model=null
 async function prepare(){
  for(const image of full)image.loading='eager'
  await Promise.all([...full].map(image=>image.decode()))
  const buffer=document.createElement('canvas')
  buffer.width=rect.w;buffer.height=rect.h
  const g=buffer.getContext('2d',{willReadFrequently:true})
  const read=image=>{
   g.drawImage(image,0,0)
   return g.getImageData(0,0,rect.w,rect.h).data
  }
  const dark=read(greenImage),light=read(woodImage)
  const surface=new Uint8Array(rect.w*rect.h)
  const film=g.createImageData(rect.w,rect.h)
  for(let i=0,p=0;i<surface.length;i++,p+=4){
   const D=(dark[p]+dark[p+1]*2+dark[p+2])*.25
   const L=(light[p]+light[p+1]*2+light[p+2])*.25
   const up=i<rect.w*369&&((i/rect.w)|0)<263+(i%rect.w)*.077
   surface[i]=Math.min(255,Math.round(up?L*.73:D*.56+L*.604))
   film.data[p+3]=255
  }
  return {surface,film,g,buffer}
 }
 const tint=(hex,mask,start,end,data)=>{
  const {surface,film,g,buffer}=data
  const rgb=hex.match(/[a-f0-9]{2}/ig).map(v=>parseInt(v,16))
  const table=new Uint8ClampedArray(256*4)
  for(let j=0;j<256;j++){
   const a=j/145,shine=Math.max(0,j-148)*.42
   for(let c=0;c<3;c++){
    const component=(rgb[c]*.94+6)*[1.035,1,.955][c]
    table[j*4+c]=component*Math.pow(a,1.26)+shine
   }
   table[j*4+3]=255
  }
  const map=new Uint32Array(table.buffer),pixels=new Uint32Array(film.data.buffer)
  for(let i=start*rect.w;i<end*rect.w;i++)pixels[i]=map[surface[i]]
  g.putImageData(film,0,0,0,start,rect.w,end-start)
  ctx.save();ctx.clip(mask);ctx.drawImage(buffer,0,0);ctx.restore()
 }
 // Retain the five original bevels and contact shadows, even in the close-up.
 function render(data){
  const backdrop=base?greenImage:woodImage
  ctx.drawImage(backdrop,0,0)
  if(tones[0])tint(tones[0],face,262,rect.h,data)
  if(tones[1])tint(tones[1],above,0,366,data)
  ctx.save();ctx.clip(grip)
  ctx.drawImage(tones[0]?woodImage:backdrop,0,0)
  if(graphite){
   ctx.globalCompositeOperation='multiply'
   ctx.fillStyle='#3873ce';ctx.fillRect(237,703,1088,270)
   ctx.globalCompositeOperation='screen'
   ctx.fillStyle='#0c1015';ctx.fillRect(237,703,1088,270)
  }
  ctx.restore()
 }
 let tones=['',''],graphite=false,request=0,painted='',file='',pending=Promise.resolve()
 function setFile(url){
  if(file===url)return
  const old=file
  file=url
  window.choiceImage=url
  dispatchEvent(new Event('choice'))
  if(old.startsWith('blob:'))URL.revokeObjectURL(old)
 }
 function update(){
  queueMicrotask(relight)
  const rev=++request
  const any=tones.some(Boolean)
  const custom=any||graphite
  const fallback=src[base]
  const key=JSON.stringify([base,tones,graphite])
  const choice=window.choice
  choice['Кухня']=ux.querySelector('.attach[data-ready]')?'Моя кухня на фото':'Светлое дерево и оливковые фасады'
  choice['Шкаф в прихожей']=tones[0]?'Фасады в цвет с образца':wood[base]
  choice['Верхние дверцы']=tones[1]?'Второй оттенок с образца':'Светлое дерево'
  choice['Ручки']=graphite?'Графит':'Латунь'
  original.src=fallback
  fan[0].style.background=tones[0]||''
  fan[0].classList.toggle('is-olive',Boolean(base))
  fan[1].style.background=tones[1]||''
  fan[2].classList.toggle('is-dark',graphite)
  const what=any?'В эскизе цвета со снимка. Выбор фасада сбросит палитру.':'В эскизе '+(base?'олива':'дерево')
  walk.querySelector('.fx-choice').textContent=what
  handles.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===+graphite)))
  proof.setAttribute('aria-busy',String(custom))
  if(!custom){
   painted=key
   canvas.hidden=true;original.hidden=false
   setFile(fallback)
   window.choiceImage=fallback
   dispatchEvent(new Event('choice'))
   pending=Promise.resolve()
   return
  }
  if(key===painted&&file.startsWith('blob:')){
   window.choiceImage=file
   proof.setAttribute('aria-busy','false')
   dispatchEvent(new Event('choice'))
   return
  }
  model??=prepare()
  pending=model.then(data=>{
   if(rev!==request)return
   render(data)
   original.hidden=true;canvas.hidden=false
   proof.setAttribute('aria-busy','false')
   return new Promise(resolve=>{
    canvas.toBlob(blob=>{
     if(rev===request&&blob){
      painted=key
      setFile(URL.createObjectURL(blob))
     }
     resolve()
    },'image/jpeg',.965)
   })
  }).catch(()=>{
   if(rev!==request)return
   proof.setAttribute('aria-busy','false')
   detail.querySelector('.fx-preview figcaption').textContent='Не удалось обновить вид. Образцы сохранятся в эскизе.'
  })
 }
 window.fxSwatches=(values,selected)=>{
  if(values[0]===tones[0]&&values[1]===tones[1])return
  tones=values.slice()
  update()
 }
 window.fxBase=update
 // Relight the current design against the same geometry rendered under warm lamps.
 const studio=document.getElementById('fxLight')
 order.before(studio)
 const gotoLight=detail.querySelector('.fx-paint-note a')
 gotoLight.href='#fxLight';gotoLight.firstChild.nodeValue='Проверить при разном свете '
 const [day,night]=studio.querySelectorAll('canvas')
 const lighting=studio.querySelector('.fx-stage')
 const dim=studio.querySelector('#fxDim'),sun=studio.querySelector('#fxDay'),moon=studio.querySelector('#fxEvening')
 const pair=studio.querySelector('#fxPair'),macro=studio.querySelector('#fxMacro')
 const warmImages=[new Image(),new Image()]
 const layers=[day,night].map(el=>el.getContext('2d',{alpha:false,willReadFrequently:true}))
 let lightsOn=false,relit='',nightWait=Promise.resolve(),fade=0,printing=false,lightVersion=0,revision=0
 function mix(value){
  lighting.style.setProperty('--dusk',value/100)
  dim.value=Math.round(value)
  dim.setAttribute('aria-valuetext',value===0?'День':value===100?'Вечер':'Вечерний свет '+Math.round(value)+'%')
  sun.setAttribute('aria-pressed',String(value===0))
  moon.setAttribute('aria-pressed',String(value===100))
 }
 function shift(target){
  cancelAnimationFrame(fade)
  const from=+dim.value,start=performance.now()
  if(reduced.matches){mix(target);return}
  function step(now){
   const t=Math.max(0,Math.min(1,(now-start)/1050))
   mix(from+(target-from)*t*t*(3-2*t))
   if(t<1)fade=requestAnimationFrame(step)
  }
  fade=requestAnimationFrame(step)
 }
 sun.onclick=()=>shift(0);moon.onclick=()=>shift(100)
 dim.oninput=()=>{cancelAnimationFrame(fade);mix(+dim.value)}
 macro.onclick=()=>{
  const value=lighting.classList.toggle('closer')
  macro.setAttribute('aria-pressed',String(value))
  macro.textContent=value?'Весь шкаф −':'Рассмотреть ручки ＋'
 }
 const vs=studio.querySelector('#fxVs'),tools=studio.querySelector('#fxKeep')
 const split=studio.querySelector('#fxSplit'),sheetA=studio.querySelector('#fxFrozen')
 const intro=studio.querySelector('.fx-control p'),initial=intro.textContent
 const textVariant=()=>[tones[0]||(base?'олива':'дерево'),tones[1]||'дерево',graphite?'графит':'латунь'].join(' / ')
 let frozen=null
 function divide(){
  lighting.style.setProperty('--split',split.value+'%')
  split.setAttribute('aria-valuetext','Вариант А слева '+split.value+'%, Б справа '+(100-split.value)+'%')
 }
 split.oninput=divide
 function endCompare(revert){
  const first=frozen
  if(!first)return
  frozen=null;revision++;sheetA.replaceChildren()
  studio.classList.remove('split')
  tools.hidden=split.hidden=true;vs.hidden=false
  delete window.choice['Сравнить отделки']
  intro.textContent=initial
  if(revert){
   graphite=first.graphite
   choose(first.base);slideTo(base?0:100)
   window.fxRestoreSamples(first.values)
  }
  printPair()
 }
 function snapshot(original){
  const copy=document.createElement('canvas')
  copy.width=original.width;copy.height=original.height
  copy.getContext('2d',{alpha:false}).drawImage(original,0,0)
  return copy
 }
 vs.onclick=()=>{
  if(frozen||vs.disabled)return
  const values=window.fxPaletteState()
  frozen={base,graphite,values,day:snapshot(day),night:snapshot(night),description:textVariant()}
  sheetA.append(frozen.day,frozen.night)
  studio.classList.add('split')
  tools.hidden=split.hidden=false;vs.hidden=true;split.value=46;divide()
  intro.textContent='Слева ваш вариант А, справа Б. Двигайте разделитель или поменяйте оттенки у Б. Свет меняется сразу у обоих.'
  revision++
  if(tones[0]!==tones[1])window.fxRestoreSamples([values[1],values[0]])
  else if(tones[0]){graphite=!graphite;update()}
  else{choose(1-base);slideTo(base?0:100)}
  printPair()
  if(innerWidth<=850)lighting.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
  split.focus({preventScroll:true})
 }
 tools.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{endCompare(!i);vs.focus({preventScroll:true})})
 window.fxForgetImage=()=>endCompare(false)
 function printPair(){
  const both=!!frozen
  window.fxCompare=printing?{day,night,revision,first:frozen}:null
  if(both)window.choice['Сравнить отделки']='Фасад / верх / ручки. А · '+frozen.description+'. Б · '+textVariant()+'.'
  if(printing)window.choice['Проверить цвет']=both?'Сравним оба варианта днём и вечером, как на четырёх видах в эскизе.':'Хочу сравнить выкрасы днём и вечером, как на двух видах шкафа в эскизе.'
  else delete window.choice['Проверить цвет']
  pair.setAttribute('aria-pressed',String(printing))
  pair.textContent=both?(printing?'Убрать четыре вида из эскиза −':'Добавить четыре вида ＋'):(printing?'Убрать два вида из эскиза −':'Добавить оба вида в эскиз ＋')
  dispatchEvent(new Event('choice'))
 }

 pair.onclick=()=>{printing=!printing;printPair()}
 function relight(){
  if(!lightsOn)return
  const serial=++lightVersion,alt=base,wooden=alt?greenImage:woodImage
  const after=warmImages[alt]
  const key=JSON.stringify([base,tones,graphite])
  if(!after.src)after.src=src[alt].replace('.webp','6.webp')
  vs.disabled=pair.disabled=true
  nightWait=Promise.all([pending,wooden.decode(),after.decode()]).then(()=>{
   if(serial!==lightVersion)return
   if(relit!==key){
    const W=day.width,H=day.height
    const [a,b]=layers
    a.drawImage(wooden,0,0,W,H)
    b.drawImage(after,0,0,W,H)
    if(!canvas.hidden){
     const x=rect.w,y=rect.h
     const ref=a.getImageData(0,0,x,y).data
     a.drawImage(canvas,0,0,W,H)
     const color=a.getImageData(0,0,x,y).data,lit=b.getImageData(0,0,x,y),map=lit.data
     for(let j=0;j<color.length;j+=4){
      if(color[j]===ref[j]&&color[j+1]===ref[j+1]&&color[j+2]===ref[j+2])continue
      for(let k=j;k<j+3;k++)map[k]=Math.max(0,(color[k]+10)*Math.min(1.43,(map[k]+10)/(ref[k]+10))-10)
     }
     b.putImageData(lit,0,0)
    }
    relit=key;revision++;lighting.classList.add('ready')
   }
   vs.disabled=pair.disabled=false
   if(printing||frozen)printPair()
  }).catch(()=>{
   if(serial!==lightVersion)return
   if(printing){printing=false;printPair()}
   pair.textContent='Не удалось загрузить вечерний вид'
   moon.disabled=dim.disabled=true
  })
 }
 new IntersectionObserver(([entry],observer)=>{
  if(entry.isIntersecting){
   lightsOn=true;relight();observer.disconnect()
  }
 },{rootMargin:'840px 0px'}).observe(studio)
 window.fxPrepareSheet=()=>Promise.all([pending,nightWait])


 handles.forEach((btn,i)=>btn.onclick=()=>{graphite=!!i;update()})
 zoom.onclick=()=>{
  const closer=!active(zoom)
  zoom.setAttribute('aria-pressed',String(closer))
  zoom.setAttribute('aria-label',closer?'Вернуться к общему виду шкафа':'Рассмотреть ручки крупно')
  zoom.querySelector('span').textContent=closer?'Целиком':'Ближе'
  proof.classList.toggle('is-close',closer)
 }
 update()
})()
