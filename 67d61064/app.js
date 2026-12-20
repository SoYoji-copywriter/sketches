'use strict'
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q))
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:880px),(max-aspect-ratio:1/1)')
const slow=()=>reduced.matches||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')
const catalog=[
 ['Москва','Europe/Moscow'],['Токио','Asia/Tokyo'],['Омск','Asia/Omsk'],['Санкт-Петербург','Europe/Moscow'],['Лондон','Europe/London'],['Нью-Йорк','America/New_York'],['Дубай','Asia/Dubai'],['Париж','Europe/Paris'],['Красноярск','Asia/Krasnoyarsk'],['Якутск','Asia/Yakutsk'],
 ['Владивосток','Asia/Vladivostok'],['Иркутск','Asia/Irkutsk'],['Барнаул','Asia/Barnaul'],['Екатеринбург','Asia/Yekaterinburg'],['Казань','Europe/Moscow'],['Калининград','Europe/Kaliningrad'],['Краснодар','Europe/Moscow'],['Магадан','Asia/Magadan'],['Мурманск','Europe/Moscow'],['Новосибирск','Asia/Novosibirsk'],['Пермь','Asia/Yekaterinburg'],['Ростов-на-Дону','Europe/Moscow'],['Самара','Europe/Samara'],['Сочи','Europe/Moscow'],['Сургут','Asia/Yekaterinburg'],['Томск','Asia/Tomsk'],['Тюмень','Asia/Yekaterinburg'],['Уфа','Asia/Yekaterinburg'],['Хабаровск','Asia/Vladivostok'],['Челябинск','Asia/Yekaterinburg'],['Чита','Asia/Chita'],
 ['Астана','Asia/Almaty'],['Алматы','Asia/Almaty'],['Амстердам','Europe/Amsterdam'],['Баку','Asia/Baku'],['Бангкок','Asia/Bangkok'],['Барселона','Europe/Madrid'],['Берлин','Europe/Berlin'],['Буэнос-Айрес','America/Argentina/Buenos_Aires'],['Вена','Europe/Vienna'],['Гонконг','Asia/Hong_Kong'],['Дели','Asia/Kolkata'],['Денпасар','Asia/Makassar'],['Женева','Europe/Zurich'],['Ереван','Asia/Yerevan'],['Каир','Africa/Cairo'],['Кейптаун','Africa/Johannesburg'],['Лиссабон','Europe/Lisbon'],['Лос-Анджелес','America/Los_Angeles'],['Мадрид','Europe/Madrid'],['Минск','Europe/Minsk'],['Милан','Europe/Rome'],['Пекин','Asia/Shanghai'],['Рим','Europe/Rome'],['Сан-Франциско','America/Los_Angeles'],['Сеул','Asia/Seoul'],['Сидней','Australia/Sydney'],['Сингапур','Asia/Singapore'],['Стамбул','Europe/Istanbul'],['Ташкент','Asia/Tashkent'],['Тбилиси','Asia/Tbilisi'],['Торонто','America/Toronto'],['Шанхай','Asia/Shanghai'],['Чикаго','America/Chicago']
]
const fmt=catalog.map(([,timeZone])=>new Intl.DateTimeFormat('en-GB',{timeZone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'}))
const months='янв фев мар апр мая июн июл авг сен окт ноя дек'.split(' ')
const minutes=60000
function local(id,t){
 const part={}
 for(const {type,value} of fmt[id].formatToParts(t))part[type]=value
 const {day,month,year,hour,minute}=part
 const absolute=Date.UTC(+year,month-1,+day,+hour,+minute)
 return {day:+day+' '+months[month-1],num:+hour*60+(+minute),time:hour+':'+minute,stamp:absolute}
}
const qs=new URLSearchParams(location.hash.slice(1)),check=(k,d)=>catalog[+qs.get(k)]&&qs.get(k)?+qs.get(k):d
let cities=[check('a',0),check('b',1)],editing=0,live=false,dark=false,brew=0
if(cities[0]===cities[1])cities[1]=cities[0]===1?0:1
const personal=$('#personal'),range=$('#hour'),params={round:qs.get('r')==='1',signature:''}
personal.value=(qs.get('s')||'').slice(0,16)
let origin=Date.now()
origin+=((609-local(0,origin).num+1440)%1440)*minutes
origin=Math.floor(origin/minutes)*minutes+32000
const stamp=+qs.get('utc')
if(stamp>0&&stamp<4102444800000)origin=stamp
let moment=origin,demo=!stamp
const exampleOffset=origin-performance.now()

function timeFeatures(){
 const ct=cities.map(i=>local(i,moment)),[a,b]=ct
 params.names=cities.map(i=>catalog[i][0])
 params.times=ct.map(t=>t.num+new Date(moment).getUTCSeconds()/60).concat([new Date(moment).getUTCSeconds()])
 params.clock=ct.map(t=>t.time);params.date=ct.map(t=>t.day)
 params.signature=personal.value.trim()
 $$('.reveal h2 span').forEach((el,i)=>{
  el.textContent=params.names[i]
  el.style.fontSize=Math.min(1,6.42/Math.max(1,params.names[i].length))+'em'
 })
 $('#count').textContent=personal.value.length+' / 16'
 $$('.zone').forEach((el,i)=>{
  const name=params.names[i]
  el.querySelector('b').textContent=name
  el.querySelector('strong').textContent=ct[i].time
  const difference=Math.round((b.stamp-b.num*minutes-a.stamp+a.num*minutes)/86400000)
  const day=difference===1?'Завтра':difference===-1?'Вчера':difference?Math.abs(difference)+' дн. '+(difference>0?'вперёд':'назад'):''
  el.querySelector('small').textContent=i&&day?day+', '+ct[i].day:ct[i].day+(i?' · GMT':' · Местное')
  el.querySelector('small').classList.toggle('another',i===1&&!!day)
  el.querySelector('b').classList.toggle('long',name.length>10)
  el.setAttribute('aria-label',(i?'Второй город, ':'Первый город, ')+name+', '+ct[i].time+', '+ct[i].day+'. Изменить')
  $$('.labels button')[i].textContent=name
 })
 const delta=(b.stamp-a.stamp)/minutes,h=Math.floor(Math.abs(delta)/60),m=Math.abs(delta)%60
 const offset=(h?h+' ч':'')+(m?' '+m+' мин':'')
 $('#diff').textContent=(delta?(delta<0?'Второй город отстаёт на ':'Второй город впереди на ')+offset+'. ':'В этих городах время совпадает. ')+(m?'Минуты второго города смотрите в цифрах.':'Оранжевая стрелка показывает его время на внешней шкале.')
 $('#timeLabel').textContent=day?'Оборот GMT':live?'Местное время':'Сдвиньте шкалу'
 $('#now').setAttribute('aria-pressed',live)
 range.setAttribute('aria-valuetext',params.names[0]+' '+a.time+', '+params.names[1]+' '+b.time)
 if(day)$('#diff').textContent='Следите за часовой стрелкой. За два её оборота оранжевая стрелка GMT проходит один круг.'
 $('#pairing').textContent=params.names.join('  /  ')
 $$('.switch button').forEach((n,i)=>n.setAttribute('aria-pressed',+params.round===i))
 $('#short').hidden=true;$('#status').textContent=''
 paintScale()
}
let tapeBox,hourKey='',ticks=[]
function paintScale(){
 const e=$('#tape'),c=e.getContext('2d')
 const r=tapeBox||(tapeBox=e.getBoundingClientRect()),width=Math.max(500,Math.round(r.width*2)),height=Math.max(84,Math.round(r.height*2))
 if(e.width!==width)e.width=width
 if(e.height!==height)e.height=height
 c.clearRect(0,0,width,height);const x0=width/2
 const dx=width/(r.width>450?12:8)
 const originMinutes=local(cities[0],moment).num
 const shift=originMinutes%60
 const hour=Math.floor(moment/minutes)-shift
 const key=cities[0]+'/'+hour
 if(key!==hourKey){
  hourKey=key
  ticks=Array.from({length:15},(_,j)=>local(cities[0],(hour+(j-7)*60)*minutes).time.slice(0,2))
 }
 c.textAlign='center';c.font='480 '+Math.min(31,height*.231)+'px Golos,Arial'
 for(let i=-42;i<=42;i++){
  const x=x0+(i/6-shift/60)*dx
  const major=i%6===0
  c.fillStyle=major?'#c5ccd3':'#63676c'
  c.fillRect(x-1,height*.11,major?2.45:1.75,height*(major?.402:.191))
  if(major)c.fillText(ticks[7+i/6],x,height*.91)
 }
 c.fillStyle='#ff632e';c.fillRect(x0-2,0,4,height*.584)
 c.beginPath();c.moveTo(x0-8,0);c.lineTo(x0,12);c.lineTo(x0+8,0);c.fill()
}
let manualRange=false
function changed(){
 timeFeatures();needs=true;proofDirty=true;wake()
}
function setTime(v){
 finishDay();turn=null
 range.value=v;live=false;demo=false
 moment=origin+Number(range.value)*minutes;changed()
}
range.oninput=()=>setTime(range.value)
range.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 finishDay();turn=null
 manualRange={x:e.clientX,from:+range.value}
 range.setPointerCapture(e.pointerId)
 e.preventDefault();range.focus({preventScroll:true})
}
range.onpointermove=e=>{
 if(!manualRange||!e.isPrimary)return
 const dx=e.clientX-manualRange.x,r=range.clientWidth
 if(Math.abs(dx)>2)manualRange.moved=true
 if(manualRange.moved)setTime(Math.round(manualRange.from-dx*(r>450?720:480)/r))
}
range.onpointerup=e=>{
 if(manualRange&&!manualRange.moved){
  const r=range.getBoundingClientRect()
  setTime(Math.round(manualRange.from+((e.clientX-r.left)/r.width-.5)*(r.width>450?720:480)))
 }
 manualRange=false
}
range.onpointercancel=range.onlostpointercapture=()=>manualRange=false
$('#now').onclick=()=>{finishDay();live=true;demo=false;moment=origin=Date.now();range.value=0;transfer()}
$('#swap').onclick=()=>{finishDay();cities.reverse();transfer()}
$('.lume').onclick=function(){
 finishDay();dark=!dark
 this.setAttribute('aria-pressed',dark)
 this.querySelector('span').textContent=dark?'При свете':'В темноте'
 needs=true;wake()
}
setInterval(()=>{
 if(document.hidden||day)return
 if(!live){
  if(demo&&u<.01&&!reduced.matches){moment=origin=Math.round(exampleOffset+performance.now());changed()}
  return
 }
 moment=origin=Date.now();needs=true
 if(params.clock[0]!==local(cities[0],moment).time)timeFeatures()
 params.times=cities.map(i=>local(i,moment).num+new Date(moment).getUTCSeconds()/60).concat([new Date(moment).getUTCSeconds()])
 proofDirty=true;wake()
},1000)
personal.oninput=()=>{changed();cut=1;laser(320)}
$$('[data-face]').forEach((el,i)=>el.onclick=()=>{params.round=!!i;changed();laser()})
const list=$('#list'),search=$('#search'),places=$('#places')
function options(){
 const term=search.value.toLowerCase().trim()
 list.replaceChildren()
 catalog.forEach(([name],i)=>{
  if(!name.toLowerCase().includes(term))return
  const el=document.createElement('button')
  el.innerHTML='<span>'+name+'</span><span>'+local(i,moment).time+'</span>'
  el.setAttribute('aria-pressed',cities[editing]===i)
  el.onclick=()=>{
   if(i===cities[1-editing])cities.reverse()
   else cities[editing]=i
   places.close();transfer();if(v>.88)laser()
  }
  list.append(el)
 })
 if(!list.children.length)list.textContent='Города нет в списке. Попробуйте соседний город в том же часовом поясе.'
 list.scrollTop=0
}
search.oninput=options
search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}}
$$('[data-zone]').forEach(el=>el.onclick=()=>{
 finishDay();editing=+el.dataset.zone;$('#zoneName').textContent=editing?'Второй город':'Первый город'
 search.value='';options();places.showModal();search.focus()
})
$('.burger').onclick=()=>$('#menu').showModal()
$$('#menu a').forEach(a=>a.onclick=()=>$('#menu').close())
$$('dialog').forEach(el=>{
 el.querySelector('.close').onclick=()=>el.close()
 el.addEventListener('click',e=>{const r=el.getBoundingClientRect();if(e.target===el&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))el.close()})
})
const captions=[
 [$('#capTitle').textContent,$('#capText').textContent],
 ['Полночь наверху','Треугольник отмечает начало суток. Шесть утра справа, полдень внизу, шесть вечера слева. Так легко отличить утро от вечера.'],
 ['Цветовой ориентир','На торце заводной головки точка того же оттенка, что и у второй часовой стрелки. Она видна, даже когда циферблат повёрнут боком.']
]
let shot=0
function showPhoto(n){
 shot=(n+3)%3
 $$('.still img').forEach((img,i)=>{img.hidden=i!==shot;if(!img.hidden)img.loading='eager'})
 $$('[data-shot]').forEach((el,i)=>el.setAttribute('aria-pressed',shot===i))
 $('#capTitle').textContent=captions[shot][0];$('#capText').textContent=captions[shot][1]
}
$$('[data-shot]').forEach((el,i)=>el.onclick=()=>showPhoto(i))
$('#prev').onclick=()=>showPhoto(shot-1);$('#next').onclick=()=>showPhoto(shot+1)
let startX
$('.still').onpointerdown=e=>{startX=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}
$('.still').onpointerup=e=>{if(Math.abs(e.clientX-startX)>41)showPhoto(shot+Math.sign(startX-e.clientX))}

// Progressive download. The two end poses remain usable without either sequence.
const images=new Map(),jobs=new Map()
function load(key){
 if(!jobs.has(key)){
  const image=new Image()
  image.src='img/'+key+'.webp'
  jobs.set(key,image.decode().then(()=>{images.set(key,image);return image}).catch(()=>{jobs.delete(key);return null}))
 }
 return jobs.get(key)
}
// The original poses are complete by themselves. A second pass fills the
// intervals with actual half-angle renders, including reflections and shadows.
const prefix=flip=>flip==='layers'?'e':flip?'z':'f'
const seq=(flip,j)=>prefix(flip)+two(j)
const fineEnabled=()=>!slow()&&navigator.connection?.effectiveType!=='3g'
let nextBatch=0
async function pageOfAngles(flip,page,extra=false){
 const marker=extra?'i':''
 const file='img/'+marker+prefix(flip)+page+'.bin'
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch(file,{cache:attempt?'reload':'default'})
   if(!response.ok)throw Error('Missing frames')
   const data=await response.arrayBuffer(),view=new DataView(data)
   let p=0
   while(p<data.byteLength){
    if(slow())return
    const key=marker+seq(flip,view.getUint8(p)),size=view.getUint32(p+1,true)
    p+=5
    if(!size||p+size>data.byteLength)throw Error('Truncated sequence')
    if(!images.has(key)){
     const img=new Image()
     const url=URL.createObjectURL(new Blob([new Uint8Array(data,p,size)],{type:'image/webp'}))
     img.src=url
     try{await img.decode()}finally{URL.revokeObjectURL(url)}
     images.set(key,img)
    }
    p+=size
   }
   return
  }catch{
   if(attempt===0)await new Promise(r=>setTimeout(r,540))
  }
 }
}
async function queue(flip){
 const total=flip==='layers'?6:flip?5:4
 for(const extra of [false,true]){
  for(let page=0;page<total;){
   if(slow()||extra&&!fineEnabled())return
   // First show a coarse complete pass, then load two packets at a time.
   const group=[pageOfAngles(flip,page++,extra)]
   if(page>1&&page<total)group.push(pageOfAngles(flip,page++,extra))
   await Promise.all(group)
   if(flip==='layers')wake()
   else if((flip?v:u)>.001&&(flip?v:u)<.999){needs=true;wake()}
  }
 }
}
function nearest(flip,t,count){
 const center=clamp(Math.round(t*count*2),0,count*2)
 for(let d=0;d<=count*2;d++){
  for(const k of [center+d,center-d]){
   if(k<0||k>count*2)continue
   const key=k%2?'i'+seq(flip,k>>1):
    flip==='layers'?seq(flip,k/2):
    k===0?(flip?'front':'first'):
    k===count*2?(flip?'back':'front'):seq(flip,k/2)
   const image=images.get(key)
   if(image)return {image,position:k/2}
  }
 }
}
const travel=$('.travel'),frame=$('.frame'),reverse=$('.reverse'),forge=$('.forge'),part=$('.setup'),engrave=$('.inscribe'),head=$('.intro'),reveal=$('.reveal')
let raf=0,prevTime=0,needs=true,proofDirty=true,painted=false,measured=false
let u=0,v=0,W,H,topHeight,lowerHeight,below,wide,hRange,rRange,modelWidth,availableRear,requestedFocus=''
const face=$('#mainModel'),rear=$('#metal'),wrist=$('#wrist'),plate=$('#case')
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
function measure(){
 W=frame.clientWidth;H=frame.clientHeight;wide=!mobile.matches
 hRange=travel.offsetHeight-H;rRange=reverse.offsetHeight-forge.offsetHeight
 topHeight=head.clientHeight;lowerHeight=forge.offsetHeight
 below=part.offsetHeight;availableRear=lowerHeight-engrave.offsetHeight
 modelWidth=Math.round(wide?Math.min(.683*W,H*1.164):Math.min(W*1.116,topHeight*.564))
 for(const el of [face,rear]){
  el.style.width=modelWidth+'px';el.style.left='0';el.style.top='0'
 }
 const scale=Math.min(2,window.devicePixelRatio||1)
 const layerWidth=Math.min(1080,Math.ceil(Math.min(bench.clientWidth,bench.offsetHeight/1.518)*scale))
 const cv=layerSurface.canvas
 if(layerWidth>0&&cv.width!==layerWidth){
  cv.width=layerWidth;cv.height=Math.round(layerWidth*1.518);layerDrawn=-1
 }
 tapeBox=null
 measured=true;needs=true;paintScale();wake()
}
function place(el,x,y,size){
 el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) scale('+(size/modelWidth)+')'
}
function fade(el,alpha,offset=0){
 el.style.opacity=alpha;el.style.visibility=alpha>.002?'visible':'hidden'
 el.inert=alpha<.71
 el.style.translate='0 '+offset+'px'
}
const bodies=new Map()
function track(img){
 const cv=document.createElement('canvas')
 cv.className='bodyPaint'
 cv.hidden=true
 cv.setAttribute('aria-hidden','true')
 img.after(cv)
 bodies.set(img,{cv,c:cv.getContext('2d'),image:null})
}
track(wrist);track(plate)
function pose(img,t,flip){
 const count=flip?56:48
 const frame=nearest(flip,t,count)
 if(!frame)return flip?0:1
 const {image,position}=frame
 const data=bodies.get(img)
 if(data.image!==image){
  const {cv,c}=data
  // Only key angles need high-resolution image elements. Intermediate
  // images are drawn in the same frame as the projected hands.
  const key=position===0||position===count
  if(key){
   if(img.src!==image.src)img.src=image.src
  }else{
   if(cv.width!==image.naturalWidth||cv.height!==image.naturalHeight){
    cv.width=image.naturalWidth;cv.height=image.naturalHeight
   }
   c.globalCompositeOperation='copy'
   c.drawImage(image,0,0)
  }
  cv.hidden=key
  img.style.visibility=key?'':'hidden'
  data.image=image
 }
 return flip?position/count:1-position/count
}
// The continuous second hand uses the same orthographic projection as
// the dial, but rotates independently while the camera is at rest.
const seconds=$('#sweep')
function displaySeconds(angle,active){
 if(!active){seconds.hidden=true;return}
 const [a,b,c,d,x,y]=projection(angle,false,1.4)
 seconds.style.transform='translate('+x*100/55+'%,'+(y*100/55-50)+'%) matrix('+[a,b,c,d,0,0].join(',')+')'
 if(seconds.hidden){
  const at=live?Date.now():exampleOffset+performance.now()
  seconds.firstElementChild.style.animationDelay=-(at%60000)+'ms'
  seconds.hidden=false
 }
}
function animateFace(t){
 const introOpacity=1-ease(t,.063,.364),revealOpacity=ease(t,.58,.917)
 fade(head,introOpacity,-38*(1-introOpacity));fade(part,revealOpacity,(1-revealOpacity)*36)
 const stage=ease(t,.01,.98),intensity=brew*stage
 $('.arc').style.opacity=1-stage
 $('.sky').style.opacity=1-intensity*.9
 const brightness='brightness('+(.91-intensity*.775)+') contrast(1.13) saturate(.78)'
 wrist.style.filter=brightness
 bodies.get(wrist).cv.style.filter=brightness
 let left,top,w
 if(wide){
  left=W*(mix(.678,.724,stage)-.208*sin(pi*stage)**2);top=H*mix(.505,.501,stage)
  w=mix(Math.min(.683*W,H*1.164),Math.min(.552*W,H*1.03),stage)+.112*W*sin(pi*stage)**2
 }else{
  const open=H-below
  w=mix(Math.min(W*1.116,topHeight*.564),Math.min(W*1.072,open*1.092),stage)
  left=W*mix(.494,.48,stage);top=mix(.469*topHeight,open*.48,stage)+topHeight*.091*sin(pi*stage)**2
  if(innerHeight<490&&W>innerHeight*1.4){left=mix(.711*W,left,stage);top=mix(.515*innerHeight,top,stage);w=mix(Math.min(.581*W,.964*innerHeight),w,stage)}
 }
 if(!wide&&innerHeight<=530&&innerWidth>=568&&W>innerHeight*1.35){
  left=mix(.72*W,.754*W,stage);top=H*.49;w=Math.min(.52*W,H)
 }
 place(face,left,top,w*(faceState.zoom||1))
 const angle=pose(wrist,t,false)
 displaySeconds(angle,faceState.sweep)
 overlay($('#hands'),angle,false,{...params,...faceState,dark:intensity})
}
function animateRear(t){
 const alpha=ease(t,.6,.98),a=1-ease(t,.02,.37)
 fade(reveal,a,(a-1)*23);fade(engrave,alpha,(1-alpha)*24)
 const stage=ease(t,.01,.97)
 if(wide)place(rear,W*mix(.691,.278,stage),lowerHeight*.5,Math.min(W*mix(.613,.56,stage),lowerHeight*1.076))
 else {
  const available=availableRear
  const width=mix(Math.min(W*1.078,lowerHeight*.731),Math.min(1.031*W,available*1.11),stage)
  place(rear,W*mix(.481,.524,stage),mix(lowerHeight*.62,available*.49,stage),width)
  rear.style.setProperty('--tail',mix(.99,Math.min(.994,.49+available*.49/(width*1.235)),stage)*100+'%')
 }
 overlay($('#glyph'),pose(plate,t,true),true,{...params,cut})
}
async function proof(){
 const [first,back]=await Promise.all([load('first'),load('back')])
 if(!first||!back)return false
 printCard($('#card'),first,back,params);painted=true;proofDirty=false
 return true
}
// Movements use the same rAF time as the camera. The export only sees the chosen values.
let introStart=location.hash? -2000:null,day=null,turn=null,seal=null,cut=1
let lightX=0,lightAim=0,lightPower=0,lightGoal=0
let faceState={},dayTint=0
const dayButton=$('#dayRun')
function resetDayButton(){
 dayButton.classList.remove('playing')
 dayButton.setAttribute('aria-pressed','false')
 dayButton.querySelector('span').textContent=reduced.matches?'Сдвинуть на 6 ч':'Сутки за 8 с'
}
resetDayButton()
function finishDay(){
 if(!day)return
 const old=day;day=null
 origin=old.origin;moment=old.moment;live=old.live;range.value=old.value
 if(live){moment=origin=Date.now();range.value=0}
 resetDayButton();changed()
}
function runDay(){
 if(day){finishDay();return}
 turn=null
 if(reduced.matches){
  live=false;demo=false;moment=origin=moment+360*minutes;range.value=0;changed();return
 }
 day={origin,moment,live,value:range.value,start:null}
 demo=false;live=false
 origin=moment+720*minutes
 range.value=-720
 dayButton.setAttribute('aria-pressed','true');dayButton.classList.add('playing')
 dayButton.querySelector('span').textContent='Вернуть время'
 changed()
}
dayButton.onclick=runDay
function hourDrive(ms,y){
 if(!day)return
 if(reduced.matches||y<hRange-.44*H||y>hRange+.5*H){finishDay();return}
 if(day.start===null)day.start=ms
 const phase=clamp((ms-day.start)/8000)
 if(phase===1){finishDay();return}
 const progress=glide(phase,.046)*1440
 const tick=Math.floor(progress)
 if(day.tick!==tick){
  day.tick=tick;moment=day.moment+tick*minutes
  range.value=tick-720
  const ct=cities.map(i=>local(i,moment))
  if(!day.dates||day.dates.some((d,i)=>d!==ct[i].day)){
   day.dates=ct.map(t=>t.day);timeFeatures()
  }else{
   params.clock=ct.map(t=>t.time)
   params.times=ct.map(t=>t.num+params.times[2]/60).concat(params.times[2])
   $$('.zone strong').forEach((el,i)=>el.textContent=ct[i].time)
   paintScale()
  }
 }
 day.frac=progress-tick
 const hr=(params.times[0]+day.frac)/60
 dayTint=1-ease(hr,5,7)+ease(hr,18,20)
 wake()
}
function transfer(){
 const old=faceState.times||params.times
 changed()
 if(slow()||u<.55)return
 const deltas=old.map((n,i)=>{
  const turn=[720,1440,60][i]
  return ((n-params.times[i]+turn/2)%turn+turn)%turn-turn/2
 })
 turn={deltas,start:null}
}
frame.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||slow()||u>.35)return
 lightAim=clamp((e.clientX/W-.68)*3.3,-1,1);lightGoal=.52;wake()
},{passive:true})
frame.addEventListener('pointerleave',()=>{lightGoal=0;wake()})
function clockMotion(ms,t,step){
 if(introStart===null&&(images.has('first')||wrist.complete))introStart=ms
 if(slow()||t>.012||day)introStart=-2000
 const p=introStart===null?0:clamp((ms-introStart)/1370)
 let times=params.times,light=null,race=0,draw=faceState.zoom!==1||!!faceState.race||!!faceState.light&&!lightPower
 if(day){
  const q=(ms-day.start)/8000
  race=ease(q,0,.03)*(1-ease(q,.96,1))
  times=times.map((m,i)=>i===2?m:m+day.frac)
  draw=true
 }else if(turn){
  if(turn.start===null)turn.start=ms
  const k=slow()?1:ease((ms-turn.start)/435)
  times=times.map((m,i)=>m+(1-k)*turn.deltas[i])
  if(k===1)turn=null
  else wake()
  draw=true
 }
 if(p<1){
  if(demo)times=[times[0],times[1],(exampleOffset+ms)%60000/1000]
  times=times.map((m,i)=>[m%720*ease(p,0,.78),m*ease(p,.11,1),m*ease(p,.064,.74)][i])
  light={strength:1,x:1-2*ease(p,.1,1)}
  if(introStart!==null)wake()
  draw=true
 }
 const power=step(lightPower,slow()||t>.4?0:lightGoal,.145)
 const lx=step(lightX,lightAim,.185)
 if(power!==lightPower||lx!==lightX)draw=true
 lightPower=power;lightX=lx
 if(power&&p===1)light={x:lx,strength:power}
 const sweep=!slow()&&p===1&&!day&&!turn&&(demo||live)
 if(sweep!==faceState.sweep)draw=true
 faceState={times,light,race,sweep,zoom:.915+.085*ease(p,0,.93)}
 return draw
}
function laser(wait=0){
 if(slow())return
 seal={start:null,wait};wake()
}
function backMotion(ms,next,visible){
 if(next<.82||!visible||slow()){
  seal=null;cut=next<.82&&!slow()?0:1;return false
 }
 if(v<.82&&next>=.82)laser(105)
 if(!seal)return false
 if(seal.start===null)seal.start=ms+seal.wait
 if(ms>=seal.start)cut=ease((ms-seal.start)/926)
 if(cut===1&&ms>=seal.start)seal=null
 else wake()
 return true
}
reduced.addEventListener('change',()=>{finishDay();resetDayButton()})

// Scroll, chapter stops, range control and playback share a single position.
const assembly=$('#assembly'),bench=$('.bench'),lift=$('#lift'),takeApart=$('#takeApart')
const layerSurface=$('#layers').getContext('2d')
const labels=[
 [$('#partTitle').textContent,$('#partText').textContent],
 ['Два времени','Белые стрелки показывают местное время. Под ними идёт оранжевая стрелка второго города.'],
 ['Кольцо GMT','За сутки белая часовая стрелка делает два оборота. Оранжевая проходит один круг по шкале из 24 часов.']
]
let layerPos=0,layerAnim=null,layerDrawn=-1,stageNo=-1,keysJob,allJob
let override=null
function loadLayers(){
 if(!keysJob)keysJob=Promise.all([0,64,32].map(n=>load('e'+two(n)).then(()=>wake())))
 if(!slow()&&!allJob)allJob=keysJob.then(()=>queue('layers'))
 return allJob||keysJob
}
function layerDisplay(){
 const view=nearest('layers',layerPos,64)
 if(!view)return
 const {image:img,position:n}=view
 if(!img||n===layerDrawn)return
 layerDrawn=n
 const cv=layerSurface.canvas
 layerSurface.globalCompositeOperation='copy'
 layerSurface.drawImage(img,0,0,cv.width,cv.height)
 $('.cutaway').style.setProperty('--a',ease(n,55,64))
 const i=n<21?0:n<49?1:2
 if(stageNo!==i){
  stageNo=i
  $('#partTitle').textContent=labels[i][0];$('#partText').textContent=labels[i][1]
  $('#partNo').textContent='0'+(i+1)+' / 03'
  $$('[data-stop]').forEach((el,k)=>el.setAttribute('aria-pressed',k===i))
 }
}
function arm(newPosition){
 // While pinned, move along the actual scroll track. Releasing control
 // leaves the page at the matching frame in both directions.
 const box=assembly.getBoundingClientRect()
 const span=box.height-bench.offsetHeight
 if(span>1&&!reduced.matches&&box.top<=3&&box.top>=-span-3){
  scrollTo({top:Math.round(scrollY+box.top+span*.9*newPosition),behavior:'instant'})
  if(layerAnim)layerAnim.y=scrollY
 }
 speeds.layers=0
 override={y:scrollY,pos:newPosition}
 layerPos=newPosition;wake()
}
function playTo(to){
 loadLayers()
 if(slow()){arm(to);return}
 layerAnim={from:layerPos,to,start:null,duration:Math.max(465,2800*Math.abs(to-layerPos)),y:scrollY}
 wake()
}
let lastMeter=-1
function setLiftStep(){lift.step=slow()?32:.5}
setLiftStep()
reduced.addEventListener('change',setLiftStep)
lift.oninput=()=>{
 layerAnim=null
 const val=Number(lift.value)/64
 arm(slow()?Math.round(val*2)/2:val)
}
$$('[data-stop]').forEach(el=>el.onclick=()=>playTo(+el.dataset.stop/64))
takeApart.onclick=()=>{
 if(layerAnim){layerAnim=null;arm(layerPos);return}
 playTo(layerPos>=.963?0:1)
}
// Most separation easing is already in the 3D camera path. Only round
// the first and last part of the manual pass so fine steps remain visible.
function glide(x,r=.09){
 if(x<r)return x*x/(2*r*(1-r))
 if(x>1-r)return 1-(1-x)*(1-x)/(2*r*(1-r))
 return (x-r*.5)/(1-r)
}
function assemblyMotion(ms,dt){
 const {top,height}=assembly.getBoundingClientRect()
 const span=height-bench.offsetHeight
 if(top<innerHeight*1.72&&top+height> -innerHeight)loadLayers()
 if(top>innerHeight||top+height<0){layerAnim=override=null;return}
 if(layerAnim&&(slow()||Math.abs(scrollY-layerAnim.y)>3))layerAnim=null
 if(override&&Math.abs(scrollY-override.y)>3)override=null
 if(layerAnim){
  if(layerAnim.start===null){
   if(!images.has('e08')){
    layerAnim.wait??=ms
    if(ms-layerAnim.wait<400){layerDisplay();wake();return}
   }
   layerAnim.start=ms
  }
  const p=clamp((ms-layerAnim.start)/layerAnim.duration)
  arm(mix(layerAnim.from,layerAnim.to,glide(p)))
  if(p===1)layerAnim=null
 }else if(override)layerPos=override.pos
 else if(!reduced.matches){
  const t=clamp(-top/Math.max(span*.90,1))
  layerPos=follow('layers',layerPos,slow()?Math.round(t*2)/2:t,dt,.066)
 }
 const k=Math.round(layerPos*128)/2
 if(Number(lift.value)!==k)lift.value=k
 if(lastMeter!==k){
  lastMeter=k
  lift.style.setProperty('--pos',k*100/64+'%')
  lift.setAttribute('aria-valuetext','Часы разобраны на '+Math.round(layerPos*100)+'%')
 }
 const label=layerAnim?'Пауза':layerPos>=.963?'Собрать часы':'Разобрать часы'
 if(takeApart.lastElementChild.textContent!==label){
  takeApart.lastElementChild.textContent=label
  takeApart.classList.toggle('playing',!!layerAnim)
 }
 layerDisplay()
}
// A critically damped response starts each wheel notch without a jump.
const speeds={face:0,rear:0,layers:0}
function follow(channel,x,to,dt,seconds){
 if(slow()||Math.abs(x-to)<.00019){speeds[channel]=0;return to}
 const d=x-to,w=1/seconds
 const speed=d*speeds[channel]>0?0:speeds[channel]
 const k=(speed+w*d)*dt,decay=Math.exp(-w*dt)
 const delta=(d+k)*decay
 if(d*delta<=0){speeds[channel]=0;return to}
 speeds[channel]=(speed-w*k)*decay
 wake()
 return to+delta
}
function loop(ms){
 raf=0
 if(!measured)return
 const elapsed=ms-prevTime;prevTime=ms
 const dt=elapsed>90?1/60:clamp(elapsed/1000,.001,.042)
 const step=(x,to,t=.077)=>{
  if(slow()||Math.abs(x-to)<.0008)return to
  wake();return mix(x,to,1-Math.exp(-dt/t))
 }
 const y=-travel.getBoundingClientRect().top,y2=-reverse.getBoundingClientRect().top
 if(!nextBatch&&y2> -innerHeight*2.35&&!slow()){nextBatch=1;queue(true)}
 const t=clamp(y/Math.max(1,hRange)),q=clamp(y2/Math.max(1,rRange))
 const nu=follow('face',u,slow()?Number(t>.48):t,dt,.052)
 const nv=follow('rear',v,slow()?Number(q>.48):q,dt,.061)
 if(demo&&nu>.015){
  demo=false
  if(!slow()){
   moment=origin=Math.round(exampleOffset+ms)
   timeFeatures()
   params.times[2]=(moment%60000)/1000
  }
 }
 hourDrive(ms,y)
 const drawing=clockMotion(ms,t,step)
 const etching=backMotion(ms,nv,y2<rRange+lowerHeight)
 assemblyMotion(ms,dt)
 const b=step(brew,day?dayTint:dark?1:0,.14)
 if(needs||drawing||nu!==u||brew!==b) {u=nu;brew=b;animateFace(u)}
 if(needs||etching||nv!==v){v=nv;animateRear(v)}
 if(proofDirty&&y2>rRange+lowerHeight-innerHeight*1.7)proof()
 if(requestedFocus&&Math.abs($(requestedFocus).getBoundingClientRect().top)<3){
  const pt=requestedFocus==='#cities'?part:engrave
  if(!pt.inert){requestedFocus='';pt.querySelector('button').focus({preventScroll:true})}
 }
 needs=false
}
$$('a[href="#cities"],a[href="#engrave"]').forEach(el=>el.addEventListener('click',e=>{
 requestedFocus=e.detail===0?el.getAttribute('href'):''
 wake()
}))
document.addEventListener('visibilitychange',wake)
window.addEventListener('scroll',wake,{passive:true})
window.addEventListener('resize',measure)
new ResizeObserver(measure).observe(part)
new ResizeObserver(measure).observe(engrave)
reduced.addEventListener('change',()=>{needs=true;wake()})
$('#save').onclick=async function(){
 this.disabled=true
 try{
  if(!await proof())throw Error('preview')
  const a=document.createElement('a');a.download='ORYN-Orbit-GMT.jpg'
  a.href=$('#card').toDataURL('image/jpeg',.955);document.body.appendChild(a);a.click();a.remove()
  $('#status').textContent='Эскиз подготовлен в формате JPEG.'
 }catch{$('#status').textContent='Не удалось подготовить файл. Проверьте соединение и попробуйте ещё раз.'}
 finally{this.disabled=false}
}
$('#link').onclick=async()=>{
 const hash=new URLSearchParams({a:cities[0],b:cities[1],s:params.signature,r:+params.round,utc:moment})
 const url=location.origin+location.pathname+'#'+hash
 try{await navigator.clipboard.writeText(url);$('#status').textContent='Ссылка скопирована. В ней сохранены города, время и гравировка.'}
 catch{const input=$('#short');input.value=url;input.hidden=false;input.focus();input.select();$('#status').textContent='Скопируйте выделенную ссылку.'}
}
measure();changed()
if(qs.has('a')&&qs.has('b'))requestAnimationFrame(()=>$('#sketch').scrollIntoView({behavior:'instant'}))
Promise.all([load('first'),load('front'),document.fonts.ready]).then(()=>{
 measure();changed()
 if(!slow())queue(false)
})
load('back').then(()=>{needs=true;wake()})

window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#a='))location.reload()})
