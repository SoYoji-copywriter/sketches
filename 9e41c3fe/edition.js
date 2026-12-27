/* A decision sheet stays on the visitor's device. No form submission or analytics. */
;(()=>{
'use strict'
const $=(s,root=document)=>root.querySelector(s), all=(s,root=document)=>Array.from(root.querySelectorAll(s))
const main=$('#order'), mode=Number(document.body.dataset.edition)
const info=main.dataset,pic=$('.picked',main),frame=pic.parentElement,items=$('.lineitems',main)
const receipt=$('.check-text',main),raw=$('textarea',receipt),note=$('.post-note textarea',main)
const wishes=$('#detail .wishes'),uploads=all('.attach'),fields=all('.measure'),live=$('.live',main)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const btn=$('.download',main),clipboard=$('.copy-request',main)
const intro=info.begin.startsWith('Хочу')||info.begin.startsWith('Прошу')||info.begin.startsWith('Нужен')?'Здравствуйте! ':''
const color=key=>getComputedStyle(document.documentElement).getPropertyValue('--'+key).trim()
const ink=color('ink'),paper=color('paper')
let generated='',lastText='',dual='',pin=null,updatedRevision=0
const put=(element,text)=>{if(element.textContent!==text)element.textContent=text}
function message(text){live.textContent=text}
function forget(){
 if(generated)URL.revokeObjectURL(generated)
 generated=''
 live.replaceChildren()
}
function visibleFiles(){return uploads.filter(x=>!x.hidden&&$('input',x).files?.length&&x.dataset.ready==='yes')}
function values(){
 const fromScene={...window.choice,...refinements}
 const opts=all('button[aria-pressed=true]',wishes).map(b=>b.textContent.trim())
 if(mode!==2&&opts.length)fromScene[wishes.dataset.label]=opts.join(', ')
 for(const field of fields)if(field.value.trim()){
  let unit=field.dataset.unit&&/^\d+(?:[.,]\d+)?$/.test(field.value.trim())?' '+field.dataset.unit:''
  fromScene[field.dataset.key]=field.value.trim()+unit
 }
 if(note.value.trim())fromScene['Пожелания']=note.value.trim()
 if(visibleFiles().length)fromScene['Фото для обсуждения']=visibleFiles().map(x=>$('.filelabel',x).textContent.toLowerCase()).join(', ')
 return Object.entries(fromScene).filter(([a,b])=>!!a&&String(b).trim()).map(([a,b])=>[a,String(b)])
}
function text(){
 const data=values()
 const lines=[intro+info.begin,...data.map(([key,value])=>key+': '+value),info.finish]
 return lines.join('\n')
}
function resetFile(row){
 const img=$('img',row)
 if(img.src.startsWith('blob:'))URL.revokeObjectURL(img.src)
 img.hidden=true;img.removeAttribute('src');$('button',row).hidden=true
 $('input',row).value='';delete row.dataset.ready
}
function refresh(){
 const c=window.choice||{}
 const chosen=window.choiceImage||'img/hero.webp'
 const kitchen=mode===3&&c['Решение']==='Спроектировать заново'
 if(mode===2){
  uploads.forEach((row,i)=>{
   const key=['Кухня','Санузел 1','Санузел 2'][i]
   row.hidden=!Object.keys(c).some(k=>k.startsWith(key))
  })
  $('.upload').hidden=uploads.every(row=>row.hidden)
 }
 if(mode===3){
  const first=$('.filelabel',uploads[0])
  const label=kitchen?'План помещения':'Кухня целиком'
  if(first.textContent!==label){resetFile(uploads[0]);put(first,label);$('input',uploads[0]).setAttribute('aria-label',label)}
  uploads[1].hidden=kitchen
  const wishButtons=all('button',wishes)
  const names=kitchen?['Встроенная техника','Рабочая поверхность','Хранение']:['Только фасады','Новые петли','Ручки']
  wishButtons.forEach((b,j)=>{if(b.textContent!==names[j]){put(b,names[j]);b.setAttribute('aria-pressed','false')}})
  put($('.follow-head h2'),kitchen?'План помещения':'Дверца с изнанки')
  put($('#variable-note'),kitchen?'На плане нужны длина и высота стен. Отметьте окно и дверной проём. Если уже выбрали технику, укажите её ширину в пожеланиях.':'На общем снимке виден весь ряд. Второй кадр нужен крупнее, чтобы мастер увидел крепление и торец корпуса. Только после осмотра станет ясно, что получится оставить.')
 }
 if(mode===6)put($('[data-metric]'),c['Под хранение сбоку']?.split(' по')[0]||'')
 if(mode===8){
  const pt=$('#kvPin')?.getAttribute('transform')?.match(/[\d.]+/g)
  pin=c['Метка на эскизе']&&pt?[+pt[0]/800,+pt[1]/600]:null
  let marker=$('.rec-pin',frame)
  if(!marker){marker=document.createElement('span');marker.className='rec-pin';marker.textContent='+';marker.ariaHidden='true';frame.append(marker)}
  marker.hidden=!pin
  if(pin){marker.style.left=pin[0]*100+'%';marker.style.top=pin[1]*100+'%'}
 }
 if(mode===5)put($('.space-left'),c['Просвет между мебелью']||'')
 if(mode===2||mode===13){
  const strip=$('.room-strip')
  const rooms=mode===13?window.gallery:window.nvSelection
  const stamp=JSON.stringify(rooms)
  if(strip.dataset.stamp!==stamp){
   strip.dataset.stamp=stamp;strip.replaceChildren()
   for(const [label,source] of rooms){
    const it=document.createElement('figure'),el=new Image(),txt=document.createElement('figcaption')
    el.alt='';el.loading='lazy';el.src=source;txt.textContent=label
    if(mode===2){el.alt=label;el.loading='eager'}
    it.append(el,txt);strip.append(it)
   }
  }
 }
 if(mode===9){
  const line=$('.sample-list')
  const graphite=c['Сочетания'].includes('Графит'),milk=c['Сочетания'].includes('Слоновая')
  line.replaceChildren()
  for(const [label,shade] of [...(graphite?[['Графит','#424749'],['Дуб','#bd966e'],['Камень','#e5dfd1']]:[]),...(milk?[['Слоновая кость','#f1e7cf'],['Песок','#cfae88']]:[])]){
   const el=document.createElement('span');el.textContent=label;el.style.setProperty('--sw',shade)
   line.append(el)
  }
 }
 const preview=mode===14?(visibleFiles()[0]?.querySelector('img')?.src||'img/story.webp'):chosen
 if(mode===14){pic.classList.toggle('user-photo',preview.startsWith('blob:'));put($('small',frame),preview.startsWith('blob:')?'Ваше фото и визуализация':'Визуализация')}
 dual=''
 if(mode===9&&c['Сочетания']?.includes(' / '))dual=c['Освещение на эскизе']==='Вечер'?'img/othernight.webp':'img/other.webp'
 if(mode===13&&window.gallery?.length>1)dual=window.gallery[1][1]
 if(mode===14){
  dual=chosen
  frame.style.setProperty('--chip',chosen.includes('olive')?'#31493c':'#debd90')
 }
 const front=mode===9&&dual?(dual.includes('night')?'img/night.webp':'img/hero.webp'):preview
 const flip=!!window.choiceMirror||(mode===4&&c['Вход']==='Справа')
 const url=mode===2?(window.nvSelection?.[0]?.[1]||'img/story.webp'):front
 pic.classList.toggle('flip',!!flip)
 if(pic.getAttribute('src')!==url)pic.src=url
 pic.classList.toggle('dual',!!dual)
 let second=$('.second',frame)
 if(dual&&!second){
  second=new Image();second.className='second';second.alt=mode===14?'Шкаф в выбранной отделке':'Второе сочетание фасада и столешницы';second.loading='lazy'
  pic.after(second)
 }
 if(!dual)second?.remove()
 else if(second.getAttribute('src')!==dual)second.src=dual
 afterChoice(c,kitchen)
 const messageText=text()
 const stamp=[messageText,url,dual,flip,window.nvMockup?.revision,window.fxCompare?.revision,window.ivPhoto?.revision,...(pin||[]),...(mark||[])].join('|')
 if(stamp!==lastText){lastText=stamp;updatedRevision++;forget()}
 raw.value=messageText
 items.replaceChildren()
 for(const [k,v] of values()){
  if(['Пожелания','Фото для обсуждения'].includes(k))continue
  const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=k;dd.textContent=v
  row.append(dt,dd);items.append(row)
 }
 if(mode===13){
  const phases=all('dd',items)
  phases.forEach(el=>{el.textContent=el.textContent.replace(/\. (?=[А-ЯЁ])/g,'\n')})
 }
 drawExtra(c)
}
function number(v){return parseFloat(String(v).replace(',','.'))||0}
const plan=document.createElement('canvas')
plan.className='mini-map';plan.width=1200
plan.height=mode===1?334:mode===7?442:mode===5?426:240
if([1,5,6,7,10].includes(mode)){plan.setAttribute('role','img');plan.setAttribute('aria-label','Эскиз по выбранным параметрам');frame.append(plan)}
function drawExtra(c){
 if(!plan.isConnected)return
 if(mode===1&&typeof window.ivSheet==='function'){window.ivSheet(plan);return}
 if(mode===6&&window.svoiSheet){window.svoiSheet(plan);return}
 if(mode===7&&typeof window.miyaSheet==='function'){window.miyaSheet(plan);return}
 const ctx=plan.getContext('2d')
 const h=plan.height
 const box=(x,y,w,d,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,d)}
 const type=(s,x,y,clr=ink,sz=31)=>{ctx.fillStyle=clr;ctx.font='540 '+sz+'px '+getComputedStyle(document.body).fontFamily;ctx.textAlign='center';ctx.fillText(s,x,y,530)}
 box(0,0,1200,h,paper);box(0,0,1200,h,ink+'0b')
 if(mode===1){
  const side=c['Вход']==='Сбоку', start=({Слева:139,Прямо:600,Справа:1061})[c['Дорожка']]||600
  box(295,36,610,137,ink)
  for(let i=1;i<19;i++)box(295+i*32,42,1,122,paper+'59')
  box(447,59,306,86,ink);type('Квадро  ·  5 м',600,112,paper,34)
  const x=side?600:249,y=side?211:112
  if(side)box(555,163,90,34,'#bd8e56');else box(259,68,42,79,'#bd8e56')
  ctx.beginPath();ctx.moveTo(start,327);ctx.lineTo(start,258);ctx.lineTo(x,258);ctx.lineTo(x,y)
  ctx.strokeStyle='#ac5525';ctx.lineWidth=7;ctx.setLineDash([14,11]);ctx.stroke();ctx.setLineDash([])
  ctx.beginPath();ctx.arc(x,y,10,0,Math.PI*2);ctx.fillStyle='#ac5525';ctx.fill()
 }else if(mode===5){
  const width=number(c['Между стенами']),gap=number(c['Просвет между мебелью']),bed=number(c['Кровать с обивкой'])
  const scale=1060/Math.max(1,width)
  const end=70+(40+bed)*scale,door=end+gap*scale
  box(70,49,1060,295,'#dfcdb9');box(70+40*scale,57,bed*scale,282,'#68724a')
  box(door,49,1130-door,295,'#875d43')
  ctx.beginPath();ctx.moveTo(door,79);ctx.arc(door,79,50*scale,Math.PI*.5,Math.PI);ctx.closePath()
  ctx.fillStyle=gap<50?'#bc33127c':'#f3eddeaa';ctx.fill()
  ctx.lineWidth=4;ctx.strokeStyle=ink;ctx.stroke()
  type('Кровать',70+(40+bed/2)*scale,216,paper)
  type('Шкаф',(1130+door)/2,216,paper,27)
  type('Просвет '+c['Просвет между мебелью'],600,395)
 }else if(mode===7){
  const ps=Object.entries(c).filter(([k])=>k.startsWith('Остров'))
  const dims=c['Кухня']?.match(/\d+/g)||[360,320]
  ps.forEach(([k,v],i)=>{
   const [a,d]=v.match(/\d+/g);const s=Math.min(470/dims[0],268/dims[1]);const mid=ps.length===1?600:300+i*600
   box(mid-dims[0]*s/2,24,dims[0]*s,dims[1]*s,'#ead5b4')
   box(mid-dims[0]*s/2,24,dims[0]*s,60*s,ink)
   box(mid-a*s/2,24+(+dims[1]+60-d)*s/2,a*s,d*s,'#b0562d')
   const sy=24+(+dims[1]+60+ +d)*s/2,sz=+$('#pull').value
   const gap=(+dims[1]-60-d)/2-sz
   for(const side of [-1,1]){
    const x=mid+side*Math.min(35,a*.25)*s
    box(x-1,sy,2,sz*s,ink)
    ctx.beginPath();ctx.arc(x,sy+sz*s-Math.min(sz,19)*s,Math.min(sz,19)*s,0,Math.PI*2);ctx.fillStyle=gap<0?'#ab3020':ink;ctx.fill()
   }
   type(k+'  ·  '+a+' × '+d+' см',mid,362)
   type(gap<0?'Не хватает '+plain(-gap)+' см':'За спинкой '+plain(gap)+' см',mid,408,ink,28)
  })
 }else{
  const labels=['Предбанник','Моечная','Парная']
  let off=28
  if(window.choiceMirror)labels.reverse()
  for(const [j,l] of labels.entries()){
   const len=number(c[l])*1144/6
   box(off,28,len-4,178,l==='Парная'?'#84471e':l==='Моечная'?'#657357':'#dbbe88')
   type(l,off+len/2,102,l==='Предбанник'?ink:paper,28)
   type(c[l],off+len/2,157,l==='Предбанник'?ink:paper,34);off+=len
  }
 }
}
if(mode!==2)all('.wish').forEach(b=>b.addEventListener('click',()=>{
 const on=b.getAttribute('aria-pressed')!=='true'
 if(wishes.dataset.one==='1')all('button',wishes).forEach(o=>o.setAttribute('aria-pressed','false'))
 b.setAttribute('aria-pressed',String(on));refresh()
}))
main.addEventListener('input',e=>{if(e.target.type!=='file'&&!e.target.readOnly)refresh()})
uploads.forEach(row=>{
 const el=$('input',row),preview=$('img',row)
 el.addEventListener('change',async()=>{
  const file=el.files[0]
  forget();updatedRevision++
  if(preview.src.startsWith('blob:'))URL.revokeObjectURL(preview.src)
  delete row.dataset.ready
  if(!file){resetFile(row);refresh();return}
  if(!file.type.startsWith('image/')||file.type==='image/svg+xml'||file.size>26*1024*1024){
   resetFile(row);refresh();message('Выберите фото JPG, PNG или WebP до 26 МБ.');return
  }
  const link=URL.createObjectURL(file)
  preview.src=link
  try{
   await preview.decode()
   if(preview.src!==link)return
   row.dataset.ready='yes';preview.hidden=false;$('button',row).hidden=false
   refresh()
  }catch{if(preview.src===link){resetFile(row);refresh();message('Не удалось открыть фото. Попробуйте JPG или PNG.')}}
 })
 $('button',row).addEventListener('click',()=>{resetFile(row);refresh();el.focus()})
})
clipboard.addEventListener('click',async()=>{
 refresh()
 const payload=raw.value
 try{
  await navigator.clipboard.writeText(payload)
  message('Текст скопирован. Его можно вставить в переписку.')
 }catch{
  receipt.open=true;raw.focus();raw.select()
  message('Текст выделен. Скопируйте его и вставьте в переписку.')
 }
})
// The last step of each prototype feeds the same text and downloadable proof.
const chapter=$('#detail')
let refinements={},mark=null,detected='',photoKey='',drawing=0
let swatches=[null,null],sampling=0
const plain=n=>Number(n.toFixed(1)).toLocaleString('ru-RU')
const indexOfWish=()=>all('.wish',chapter).findIndex(b=>b.getAttribute('aria-pressed')==='true')
function afterChoice(c,kitchen){
 const idx=indexOfWish()
 chapter.dataset.pick=idx
 const add={}
 if(mode===1){
  const area=$('.yard-base')
  area.style.fill=idx===2?'#92ac78':idx===1?'#cea87b':'url(#pathWood)'
 }
 if(mode===3)chapter.classList.toggle('renew',kitchen)
 if(mode===4){
  const side=idx===-1?1:idx
  $('#rig-line').setAttribute('d',['M1 299H217Q310 299 310 224V212','M310 445V212','M618 299H403Q310 299 310 224V212'][side])
  $('#truck').setAttribute('transform',['translate(108 299) rotate(90)','translate(310 358)','translate(515 299) rotate(-90)'][side])
  $('#truck-door').setAttribute('transform',c['Вход']==='Справа'?'translate(187 0)':'translate(0 0)')
 }
 if(mode===5){
  const n=+$('#protrusion').value,g=number(c['Просвет между мебелью']),rem=g-50-n
  put($('#space-real'),rem<0?'−'+plain(-rem)+' см':plain(rem)+' см')
  put($('#space-note'),rem<0?'Не хватит до полного открытия':rem===0?'Створка встанет вплотную':'Останется за открытой створкой')
  put($('#protrusion-out'),n+' см')
  $('.tape-track span').style.width=n*4+'%'
  if(n>0){add['Выступ у кровати']=n+' см';add['После открывания с учётом выступа']=rem<0?'не хватает '+(-rem)+' см':rem+' см'}
 }
 if(mode===6){
  const level=idx<0?0:idx
  $('#basket').style.transform='translateY('+(-132*level)+'px)'
 }
 if(mode===7){
  const back=+$('#pull').value,goal=+$('#miTarget').value
  put($('#miWant'),goal+' см')
  add['Желаемый проход за спинкой']=goal+' см'
  add['От столешницы до спинки']=back+' см'
  const fits=[]
  put($('#pull-out'),back+' см')
  const box=$('#path-compare')
  const depth=+(c['Кухня']||'410 × 380').match(/\d+/g)[1]
  box.replaceChildren()
  for(const [label,detail] of Object.entries(c)){
   if(!/^Остров [12]$/.test(label))continue
   const island=+(detail.match(/\d+/g)||[0,80])[1]
   const aisle=(depth-60-island)/2
   const gap=aisle-back
   const line=document.createElement('div')
   const text=gap>=0?plain(gap)+' см':'Не хватает '+plain(-gap)+' см'
   if(gap>=goal)fits.push(label)
   line.innerHTML='<span>'+label+'</span><strong>'+text+'</strong><b><i></i></b><small>'+(gap>=goal?'По вашему размеру':'До цели ещё '+plain(goal-gap)+' см')+'</small>'
   line.style.setProperty('--taken',Math.min(100,back/Math.max(1,aisle)*100)+'%')
   if(gap<0)line.classList.add('clash')
   box.append(line)
   add[label+' · за спинкой']=text
  }
  const cap=depth-60-2*(back+goal)
  put($('#miFit'),(fits.length===2?'Оба варианта подходят. ':fits.length?fits[0]+' подходит. ':'Места меньше, чем вы хотели. ')+(cap<60?'При заданном проходе даже для острова глубиной 60 см мало места.':'Если оставить остров по центру, его предельная глубина по этой схеме '+plain(cap)+' см.'))
 }
 if(mode===8){
  for(const [j,l] of ['А','Б'].entries()){
   const value=fields[j].value.trim()
   put(j===0?$('#a-dim'):$('#b-dim'),value&&/^\d{1,4}([.,]\d)?$/.test(value)?value+' см':l)
  }
  $('.caliper svg').classList.toggle('wall-back',idx===0)
 }
 if(mode===10)put($('#steam-len'),c['Парная']||'')
 if(mode===12){
  const active=idx===-1?(c['Фасад']==='Гладкий'?0:1):idx
  $('#flatpath').style.fill=active===1?'transparent':'url(#lines)'
  $('#framepath').style.fill=active===0?'transparent':'url(#lines)'
 }
 if(mode===13){
  const selected=(window.gallery||[]).map(r=>r[1])
  for(const f of all('[data-room]',chapter))f.classList.toggle('distant',!!selected.length&&!selected.includes('img/'+f.dataset.room+'.webp'))
 }
 if(mode===14||mode===15){
  const source=visibleFiles()[0]?.querySelector('img')?.src||''
  if(photoKey!==(source||'story')){
   photoKey=source||'story';mark=null;detected=''
   if(mode===14){sampling=0;swatches=[null,null];loadSample(source);renderSwatches()}
   if(mode===15){
    const row=$('.mark-upload');row.hidden=!source
    if(source)$('img',row).src=source
    else $('img',row).removeAttribute('src')
    $('i',row).hidden=true;put($('output',row),'')
   }
  }
  if(mode===14){
   swatches.forEach((sw,j)=>{
    if(sw)add[(source?'Оттенок с фото':'Оттенок с примера')+' · '+(j?'верхние дверцы':'фасад')]=sw.hex
   })
   if(source)add['Сравнить с кухней']='См. приложенный снимок'
  }
  if(mode===15){
   if(source&&mark){
    const side=mark[0]<.33?'слева':mark[0]>.66?'справа':'по центру'
    const level=mark[1]<.33?'вверху':mark[1]>.66?'внизу':'посередине'
    add['Метка на фото']=side+', '+level
    put($('.mark-upload output'),'Точка для обсуждения '+add['Метка на фото'])
   }
  }
 }
 refinements=add
}
// Pick actual pixels from clusters on a regular grid, retaining their position in the source.
function readPalette(canvas){
 const {width:w,height:h}=canvas,pixels=canvas.getContext('2d').getImageData(0,0,w,h).data
 const bins=new Map(),bar=$('#fxTones')
 const code=rgb=>'#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase()
 for(let y=0;y<h;y+=Math.ceil(h/72))for(let x=0;x<w;x+=Math.ceil(w/96)){
  const offset=(y*w+x)*4
  if(pixels[offset+3]<220)continue
  const rgb=Array.from(pixels.subarray(offset,offset+3))
  const key=rgb.map(v=>v>>4).join('/')
  const item=bins.get(key)||{count:0,rgb,center:Infinity}
  const dist=Math.hypot(x/w-.5,y/h-.5)
  if(dist<item.center)Object.assign(item,{rgb,center:dist,point:[x/Math.max(1,w-1),y/Math.max(1,h-1)]})
  item.count++;bins.set(key,item)
 }
 const sorted=[...bins.values()].sort((a,b)=>b.count-a.count).slice(0,144),picks=[]
 for(const limit of [73,46,24])for(const opt of sorted){
  if(picks.length>=6)break
  if(!picks.some(p=>Math.hypot(...p.rgb.map((v,i)=>v-opt.rgb[i]))<limit))picks.push(opt)
 }
 bar.replaceChildren()
 for(const p of picks.sort((a,b)=>a.rgb[1]-b.rgb[1])){
  const button=document.createElement('button'),value=code(p.rgb)
  button.type='button';button.title=value;button.style.setProperty('--sw',value)
  button.setAttribute('aria-label','Взять оттенок '+value)
  button.setAttribute('aria-pressed','false')
  button.onclick=()=>setPoint(...p.point)
  bar.append(button)
 }
 bar.hidden=!picks.length
}


function loadSample(source){
 window.fxForgetImage?.()
 $('#fxTones').replaceChildren()

 const canvas=$('#sampleglass'),id=++drawing
 canvas.parentElement.disabled=true
 const img=new Image()
 put($('#sourcelabel'),source?'Ваш снимок':'Визуализация кухни')
 put($('#colour-name'),'Выберите точку')
 $('.colour-reading span').style.background='transparent'
 $('.finder i').hidden=true
 img.onload=()=>{
  if(id!==drawing)return
  const factor=Math.min(1,1200/Math.max(img.naturalWidth,img.naturalHeight))
  canvas.width=Math.round(img.naturalWidth*factor)||1;canvas.height=Math.round(img.naturalHeight*factor)||1
  canvas.getContext('2d',{willReadFrequently:true}).drawImage(img,0,0,canvas.width,canvas.height)
  canvas.parentElement.style.aspectRatio=canvas.width+'/'+canvas.height
  canvas.parentElement.style.width='min(100%,'+(canvas.width/canvas.height*70)+'vh)'
  canvas.parentElement.disabled=false
  readPalette(canvas)
  setPoint(source ? .5 : .18,.5,false);renderSwatches()
 }
 img.onerror=()=>put($('#colour-name'),'Выберите другое фото')
 img.src=source||'img/story.webp'
}
function setPoint(x,y,save=true){
 const limit=f=>Math.max(0,Math.min(1,f))
 mark=[limit(x),limit(y)]
 const marker=$('.finder i',chapter)
 marker.style.left=mark[0]*100+'%';marker.style.top=mark[1]*100+'%';marker.hidden=false
 if(mode===14){
  const c=$('#sampleglass')
  try{
   const x=Math.round((c.width-1)*mark[0]),y=Math.round((c.height-1)*mark[1])
   const px=c.getContext('2d').getImageData(x,y,1,1).data
   const hex='#'+[px[0],px[1],px[2]].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
   detected=save?hex:''
   if(save){swatches[sampling]={hex,point:mark.slice()};renderSwatches()}
   put($('#colour-name'),save?hex:'Коснитесь нужного цвета')
   $('.colour-reading span').style.background=hex
  }catch{put($('#colour-name'),'Загрузите фото с устройства')}
 }
 if(save){updatedRevision++;forget();refresh()}
}
function renderSwatches(){
 for(const chip of all('#fxTones button'))chip.setAttribute('aria-pressed',String(swatches[sampling]?.hex===chip.title))
 const slots=all('.fx-samples button[aria-pressed]')
 slots.forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',i===sampling)
  $('i',btn).style.background=swatches[i]?.hex||''
 })
 $('#fxRemove').hidden=!swatches.some(Boolean)
 const other=swatches[1-sampling],dot=$('.finder .prior')
 dot.hidden=!other
 if(other){dot.style.left=other.point[0]*100+'%';dot.style.top=other.point[1]*100+'%';dot.style.background=other.hex}
 const stamp=$('.swatch-stamp')
 stamp.hidden=!swatches.some(Boolean)
 stamp.replaceChildren()
 swatches.forEach((sw,j)=>{
  if(!sw)return
  const tile=document.createElement('span')
  tile.style.backgroundColor=sw.hex
  tile.setAttribute('aria-label',(j?'Верхние дверцы ':'Фасад ')+sw.hex)
  stamp.append(tile)
 })
 window.fxSwatches?.(swatches.map(s=>s?.hex||''),sampling)
}
if(mode===14){
 const copyTones=arr=>arr.map(x=>x&&{hex:x.hex,point:x.point.slice()})
 window.fxPaletteState=()=>copyTones(swatches)
 window.fxRestoreSamples=values=>{
  swatches=copyTones(values)
  all('.fx-samples button[aria-pressed]')[sampling].click()
  updatedRevision++;forget();refresh()
 }
 all('.fx-samples button[aria-pressed]').forEach((btn,i)=>btn.onclick=()=>{
  sampling=i;renderSwatches()
  const sw=swatches[i]
  mark=sw?.point||null
  if(sw)setPoint(...mark,false)
  else $('.finder i').hidden=true
  put($('#colour-name'),sw?.hex||'Коснитесь нужного цвета')
  $('.colour-reading span').style.background=sw?.hex||'transparent'
 })
 $('#fxRemove').onclick=()=>{
  swatches=[null,null];mark=null;detected=''
  $('.fx-samples button').click();refresh()
 }
}
if(mode===14||mode===15){
 const target=$('.finder',chapter)
 if(mode===15)$('#ns-unmark')?.addEventListener('click',()=>{
  mark=null;$('.finder i',chapter).hidden=true;put($('.mark-upload output'),'');refresh()
 })
 target.onclick=e=>{
  const r=target.getBoundingClientRect()
  if(e.detail===0)setPoint(...(mark||[.5,.5]))
  else setPoint((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 target.onkeydown=e=>{
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
  if(!dir)return
  e.preventDefault();const step=e.shiftKey ? .1 : .02
  setPoint((mark?.[0]??.5)+dir[0]*step,(mark?.[1]??.5)+dir[1]*step)
 }
}
if(mode===11){
 const dim=$('#dimmer')
 const change=()=>$('.exposure').style.setProperty('--divide',dim.value+'%')
 dim.addEventListener('input',change);change()
}
chapter.addEventListener('input',e=>{if(e.target.type!=='file'&&e.target.id!=='dimmer')refresh()})

if(mode===1||mode===4){
 if('IntersectionObserver' in window){
  const entered=new IntersectionObserver(entries=>{
   chapter.classList.toggle('seen',entries[0].isIntersecting)
  },{threshold:.18})
  entered.observe(chapter)
 }else chapter.classList.add('seen')
}
window.addEventListener('choice',refresh)
document.fonts.ready.then(refresh)
refresh()

async function makeSheet(){
 const rev=updatedRevision
 const photos=visibleFiles().map(row=>[$('.filelabel',row).textContent,$('img',row)])
 if(mode===1&&window.ivPhoto?.marked&&photos.length)photos[0][1]=window.ivPhoto.canvas
 const art=mode===2?all('.room-strip img'):[pic,$('.second',frame)].filter(Boolean)
 if(mode===2&&window.nvMockup){
  for(const image of window.nvMockup.photos)photos.push([image.title,image.sheet])
 }
 const custom=mode===14&&visibleFiles().length>0
 if(custom){art[0]=$('img',visibleFiles()[0]);photos.length=0}
 if(mode===14&&window.fxCompare?.first){
  const {first,day,night}=window.fxCompare
  photos.push(['А · день',first.day],['Б · день',day],['А · вечер',first.night],['Б · вечер',night])
 }else if(mode===14&&window.fxCompare)photos.push(['Дневной свет',window.fxCompare.day],['Вечерний свет',window.fxCompare.night])
 await Promise.all([document.fonts.ready,...art.map(el=>{el.loading='eager';return el.decode()})])
 if(rev!==updatedRevision)return null
 const canvas=document.createElement('canvas'), ctx=canvas.getContext('2d')
 const face=getComputedStyle(document.body).fontFamily
 const font=(size,w=500)=>{ctx.font=w+' '+size+'px '+face}
 const lines=(value,width)=>{
  let stack=[]
  for(const para of value.split('\n')){
   let cur=''
   for(const word of para.split(/\s+/)){
    if(cur&&ctx.measureText(cur+' '+word).width>width){stack.push(cur);cur=''}
    if(cur)cur+=' '
    for(const ch of word){
     if(ctx.measureText(cur+ch).width>width){stack.push(cur);cur=''}
     cur+=ch
    }
   }
   if(cur)stack.push(cur)
  }
  return stack
 }
 const left=64,W=1440,X=W-left*2,ph=mode===2?(art.length===0?0:art.length===3?450:art.length===2?504:682):dual?488:mode===7?674:984
 const mapH=plan.isConnected?Math.round(plan.height*X/plan.width):0
 const rows=values().map(([key,v])=>{
  font(29,540);const terms=lines(key,385)
  font(34,590);const parts=lines(v,875)
  return [terms,parts,Math.max(terms.length,parts.length)*48+46]
 })
 const start=205+ph+mapH+42
 canvas.width=W;canvas.height=start+rows.reduce((s,r)=>s+r[2],0)+Math.ceil(photos.length/3)*506+103
 const fill=(tone,x,y,w,h)=>{ctx.fillStyle=tone;ctx.fillRect(x,y,w,h)}
 const label=(s,x,y,sz,width,weight=590,tone='#24231e')=>{
  font(sz,weight);ctx.fillStyle=tone;ctx.fillText(s,x,y,width)
 }
 const show=(el,x,y,w,h,mirror=false,fit=false)=>{
  const a=el.naturalWidth||el.width,d=el.naturalHeight||el.height
  const factor=fit?Math.min(w/a,h/d):Math.max(w/a,h/d)
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
  ctx.translate(x+w/2,y+h/2)
  if(mirror)ctx.scale(-1,1)
  ctx.drawImage(el,-a*factor/2,-d*factor/2,a*factor,d*factor);ctx.restore()
 }
 fill('#fbf9f4',0,0,W,canvas.height)
 fill(ink,0,0,W,205)
 label(info.name,left,103,67,874,660,paper)
 label(info.city,left+918,102,36,394,590,paper)
 label($('.result-heading h2').textContent.trim(),left,162,36,X,490,paper)
 if(mode===2){
  const cell=(X+12)/Math.max(1,art.length)
  art.forEach((el,j)=>{
   const x=left+j*cell
   show(el,x,205,cell-12,ph-72)
   fill(ink,x,205+ph-72,cell-12,72)
   label(window.nvSelection[j][0],x+20,205+ph-24,33,cell-62,560,paper)
  })
 }else art.forEach((el,j)=>show(el,left+j*662,205,dual?650:X,ph,j===0&&el.classList.contains('flip'),mode===14&&j===0))
 if(mode===14)swatches.forEach((sw,j)=>{
  if(!sw)return
  const el=art[0],scale=Math.min(650/el.naturalWidth,ph/el.naturalHeight)
  const px=left+325+(sw.point[0]-.5)*scale*el.naturalWidth,py=205+ph*.5+(sw.point[1]-.5)*scale*el.naturalHeight
  if(px>=left&&px<=left+650&&py>=205&&py<=205+ph){
   ctx.beginPath();if(j)ctx.rect(px-12,py-12,24,24);else ctx.arc(px,py,14,0,Math.PI*2)
   ctx.strokeStyle='#24231e';ctx.lineWidth=7;ctx.stroke()
   ctx.strokeStyle='#ffffff';ctx.lineWidth=4;ctx.stroke()
  }
  const y=243+j*197
  fill('#fff',648,y,144,180);fill(sw.hex,655,y+7,130,124)
  label(j?'Верх':'Фасад',667,y+163,26,111)
 })
 if(pin){
  ctx.beginPath();ctx.arc(left+pin[0]*X,205+pin[1]*ph,22,0,Math.PI*2)
  ctx.fillStyle='#ed4f22';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.stroke()
 }
 if(mapH)ctx.drawImage(plan,left,205+ph,X,mapH)
 let y=start
 for(const [keys,parts,h] of rows){
  fill('#c9c4b8',left,y,X,2)
  keys.forEach((part,j)=>label(part,left,y+53+j*48,29,395,540,'#615e51'))
  parts.forEach((part,j)=>label(part,left+437,y+53+j*48,34,875))
  y+=h
 }
 if(photos.length){
  const cols=mode===14&&photos.length===4?2:Math.min(3,photos.length)
  const cell=(X+22)/cols
  photos.forEach(([key,el],j)=>{
   const x=left+cell*(j%cols)
   const top=y+506*Math.floor(j/cols)
   label(key,x,top+44,27,cell-28)
   show(el,x,top+75,cell-22,394,false,true)
   if(mode===15&&mark){
    const scale=Math.min((cell-22)/el.naturalWidth,394/el.naturalHeight)
    const mx=x+(cell-22)*.5+(mark[0]-.5)*scale*el.naturalWidth
    const my=y+272+(mark[1]-.5)*scale*el.naturalHeight
    ctx.beginPath();ctx.arc(mx,my,10,0,Math.PI*2);ctx.fillStyle='#be3f19';ctx.fill()
    ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke()
   }
  })
  y+=Math.ceil(photos.length/3)*506
 }
 fill('#c9c4b8',left,y,X,2)
 label(custom?'Ваш снимок и визуализация шкафа  /  Оттенки нужно сверить с образцами':'Эскиз для обсуждения  /  Визуализация',left,y+61,28,X,500,'#615e51')
 return new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.93))
}
btn.addEventListener('click',async()=>{
 if(mode===14){
  try{await window.fxPrepareSheet?.()}catch{message('Не удалось подготовить цвет. Попробуйте выбрать его ещё раз.');return}
 }
 refresh()
 const rev=updatedRevision
 btn.disabled=true
 try{
  if(!generated){
   const blob=await makeSheet()
   if(rev!==updatedRevision){message('Параметры изменились. Сохраните эскиз ещё раз.');return}
   if(!blob)throw Error()
   generated=URL.createObjectURL(blob)
  }
  const link=document.createElement('a')
  link.download=info.name+' - эскиз.jpg';link.href=generated
  link.textContent='Скачать ещё раз'
  const view=document.createElement('a');view.textContent='Открыть эскиз'
  view.href=generated;view.target='_blank';view.rel='noopener'
  message('Эскиз готов. ');live.append(view,link);link.click()
 }catch{message('Не удалось собрать эскиз. Можно скопировать текст ниже.')}
 finally{btn.disabled=false}
})
if(mode===15){
 const film=$('#install'),toggle=$('#watch')
 toggle.onclick=async()=>{
  if(!film.paused){film.pause();return}
  try{if(film.ended)film.currentTime=0;await film.play()}catch{toggle.textContent='Повторить загрузку';film.controls=true}
 }
 film.onplay=()=>put(toggle,'Пауза')
 film.onpause=()=>put(toggle,'Продолжить')
 film.onended=()=>put(toggle,'Повторить сборку')
}
if(mode===2&&!window.nvTour7){
 const door=$('#nvOpen'),image=$('#nvPic')
 const shortcut=$('a[href="#nvBath"]',document.querySelector('#detail'))
 shortcut?.addEventListener('click',()=>{
  if(door.hidden)$('[data-zone="1"]').click()
  if(door.getAttribute('aria-pressed')!=='true')door.click()
 })
 let active=null
 function stop(){
  if(!active)return
  const v=active;active=null
  v.pause();v.remove()
 }
 for(const zone of all('.nvFlat button'))zone.addEventListener('click',stop,true)
 door.addEventListener('click',()=>{
  if(active){stop();return}
  if(reduce.matches||navigator.connection?.saveData)return
  const v=document.createElement('video');active=v
  v.muted=true;v.playsInline=true;v.poster=image.src;v.setAttribute('aria-hidden','true')
  v.src='img/'+($('#nvFloor').dataset.view==='2'?'guest-':'')+(door.getAttribute('aria-pressed')==='true'?'close.mp4':'open.mp4')
  v.style.transform=image.style.transform
  image.after(v)
  const done=()=>{if(active===v)stop()}
  v.addEventListener('ended',()=>image.decode().then(done,done))
  v.addEventListener('error',done)
  v.play().catch(done)
 },true)
 reduce.addEventListener('change',stop)
}
})()

/* A photograph stays in the existing local upload.  The marked copy goes to the JPG only. */
;(()=>{
 const $=q=>document.querySelector(q)
 const row=$('.attach'), source=$('.attach img')
 // Keep the text available before opening the conversation, including in the keyboard order.
 const summary=document.createElement('div')
 summary.className='ivSummary'
 $('.result-heading').before(summary)
 summary.append($('.result-heading'),$('.photo-bundle'))
 $('.tailor').after($('.upload'))
 $('.tailor>summary').textContent='Адрес доставки и пожелания'
 $('.send-line').after($('.outs'))
 $('.copy-request').textContent='Скопировать запрос'
 $('.outs a').textContent='Перейти в WhatsApp ↗'
 $('.download').firstChild.textContent='Сохранить эскиз JPG '
 $('.check-text>summary').textContent='Проверить текст запроса'
 const status=$('.live')
 new MutationObserver(()=>{
  const copied=status.textContent.startsWith('Текст скопирован')
  $('.copy-request').textContent=copied?'Запрос скопирован ✓':'Скопировать запрос'
  $('.send-line').classList.toggle('ivCopied',copied)
 }).observe(status,{childList:true})

 const panel=document.createElement('div')
 panel.className='ivMarkUp'
 panel.hidden=true
 panel.innerHTML=`
 <p id="ivMarkPrompt" aria-live="polite"></p>
 <div class="ivMarkControls" role="group" aria-label="Какую точку поставить на участке">
  <button type="button" data-spot="0">1. Вход</button>
  <button type="button" data-spot="1">2. Направление</button>
 </div>
 <button type="button" class="ivPhotoBoard" aria-label="Разметить загруженный снимок" aria-describedby="ivMarkPrompt ivKeys">
  <canvas aria-hidden="true"></canvas>
  <span class="ivAim" aria-hidden="true"></span>
 </button>
 <div class="ivMarkEnd">
  <small>Без масштаба</small><button type="button" id="ivForget">Убрать отметки</button>
 </div>
 <small id="ivKeys">Стрелки двигают точку. Enter фиксирует её.</small>`
 row.after(panel)
 const board=$('.ivPhotoBoard'),target=$('.ivAim'),canvas=$('.ivPhotoBoard canvas')
 const actionBtns=Array.from(panel.querySelectorAll('[data-spot]'))
 const ctx=canvas.getContext('2d')
 const model=window.ivPhoto={marked:false,revision:0,canvas}
 const prompt=$('#ivMarkPrompt'),clear=$('#ivForget')
 let sourceUrl='',points=[],active=0,aim=[.32,.56]
 const clamp=x=>Math.min(.997,Math.max(.003,x))
 function draw(){
  const w=canvas.width,h=canvas.height
  const k=Math.min(w,h)
  ctx.drawImage(source,0,0,w,h)
  if(!points.length)return
  const [x,y]=points[0].map((v,i)=>v*(i?h:w))
  const R=.037*k
  if(points[1]){
   const [u,v]=points[1].map((n,i)=>n*(i?h:w))
   const t=Math.atan2(v-y,u-x)
   ctx.save()
   ctx.lineCap='round';ctx.lineJoin='round'
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
   for(const a of [-.54,.54]){
    ctx.moveTo(u,v);ctx.lineTo(u-R*2.7*Math.cos(t+a),v-R*2.7*Math.sin(t+a))
   }
   ctx.lineWidth=R*.99;ctx.strokeStyle='#10231c';ctx.stroke()
   ctx.lineWidth=R*.55;ctx.strokeStyle='#fff5de';ctx.stroke()
   ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(x,y,R*1.12,0,Math.PI*2);ctx.fillStyle='#ffcb74';ctx.fill()
  ctx.strokeStyle='#10291d';ctx.lineWidth=R*.37;ctx.stroke()
  ctx.fillStyle='#10291d';ctx.beginPath();ctx.arc(x,y,R*.36,0,Math.PI*2);ctx.fill()
  const top=(y>R*4.86&&(!points[1]||points[1][1]*h>y))||y>h-R*4.86
  const cx=Math.max(R*3.48,Math.min(w-R*3.48,x))
  const cy=y+(top?-1:1)*R*3.01
  ctx.fillStyle='#0c271ef2';ctx.fillRect(cx-R*3.25,cy-R*1.16,R*6.5,R*2.32)
  ctx.fillStyle='#fff4d8';ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='600 '+(R*1.53)+'px Onest, sans-serif';ctx.fillText('Вход',cx,cy,R*5.72)
 }
 function focusPoint(){
  target.style.left=(100*aim[0])+'%'
  target.style.top=(100*aim[1])+'%'
  target.hidden=!!points[active]
 }
 function show(message){
  prompt.textContent=message||(!points.length?'Отметьте на снимке место входа в баню.':points.length===1?'Теперь укажите, куда пойдёт длинная стена.':'Выберите точку и нажмите на фото, чтобы её переместить.')
  clear.hidden=!points.length
  actionBtns.forEach((b,i)=>{
   b.disabled=i>points.length
   b.setAttribute('aria-pressed',active===i)
  })
  board.setAttribute('aria-label',active?'Указать направление длинной стены':'Отметить место входа в баню')
  focusPoint()
 }
 function publish(){
  model.marked=!!points.length
  model.revision++
  model.annotate()
  dispatchEvent(new Event('choice'))
 }
 function sync(){
  const current=row.dataset.ready==='yes'&&source.complete&&source.naturalWidth?source.currentSrc||source.src:''
  if(sourceUrl===current)return
  sourceUrl=current
  points=[];active=0;aim=[.32,.56]
  panel.hidden=!current
  if(current){
   const ratio=Math.min(1,1820/Math.max(source.naturalWidth,source.naturalHeight))
   canvas.width=Math.max(1,Math.round(source.naturalWidth*ratio))
   canvas.height=Math.max(1,Math.round(source.naturalHeight*ratio))
   draw()
   show()
  }else{
   canvas.width=1
   canvas.height=1
  }
  publish()
 }
 const observe=new MutationObserver(sync)
 observe.observe(row,{attributes:true,attributeFilter:['data-ready']})
 const sendNote=$('.send-line small')
 const initialNote=sendNote.textContent
 model.annotate=()=>{
  if(!window.choice)return
  if(points.length)window.choice['На снимке']=points.length===1?'Место входа в баню':'Вход и направление длинной стены, без масштаба'
  else delete window.choice['На снимке']
  sendNote.textContent=sourceUrl?'Вставьте текст в WhatsApp и приложите сохранённый JPG.':initialNote
 }
 function mark(x,y,advance=true){
  if(panel.hidden||!sourceUrl)return
  const point=[clamp(x),clamp(y)]
  if(points[1-active]){
   const other=points[1-active]
   const dx=(point[0]-other[0])*canvas.width,dy=(point[1]-other[1])*canvas.height
   if(Math.hypot(dx,dy)<Math.min(canvas.width,canvas.height)*.13){
    show('Поставьте точки чуть дальше друг от друга.')
    return
   }
  }
  points[active]=point
  aim=point
  if(advance&&active===0&&!points[1]){
   active=1
   aim=[point[0]>.55?point[0]-.33:point[0]+.33,point[1]]
  }
  draw()
  show()
  publish()
 }
 board.addEventListener('click',e=>{
  if(e.detail===0){mark(...aim);return}
  const rect=canvas.getBoundingClientRect()
  mark((e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height)
 })
 board.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
  if(!delta)return
  e.preventDefault()
  const next=aim.map((v,i)=>clamp(v+delta[i]*(e.shiftKey ? .05 : .01)))
  if(points[active])mark(...next,false)
  else{aim=next;focusPoint()}
 })
 actionBtns.forEach((b,i)=>b.onclick=()=>{
  active=i
  aim=points[i]||(points[0]?[points[0][0]>.55?points[0][0]-.33:points[0][0]+.33,points[0][1]]:[.32,.56])
  show(i?'Укажите направление длинной стены.':'Отметьте место входа.')
  board.focus({preventScroll:true})
 })
 clear.onclick=()=>{
  points=[];active=0;aim=[.32,.56]
  draw();show();publish()
  board.focus({preventScroll:true})
 }
 $('.upload>summary').textContent='Отметить вход на фото участка'
 // Do not export the drawing until its two illustrations match the selected configuration.
 const download=$('.download')
 let busy=false
 download.addEventListener('click',event=>{
  const waiting=[$('#ivYard'),$('#ivInt')].filter(el=>!el.complete)
  if(!waiting.length||busy)return
  event.preventDefault()
  event.stopImmediatePropagation()
  busy=true
  download.disabled=true
  for(const image of waiting)image.loading='eager'
  Promise.race([
   Promise.allSettled(waiting.map(el=>el.decode())),
   new Promise(resolve=>setTimeout(resolve,4200))
  ]).then(()=>{
   download.disabled=false
   download.click()
   busy=false
  })
 },true)
 sync()
})()
