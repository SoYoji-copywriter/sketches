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
 $('#timeLabel').textContent=live?'Часы идут в реальном времени':'Пример · сдвиньте шкалу'
 $('#now').setAttribute('aria-pressed',live)
 range.setAttribute('aria-valuetext',params.names[0]+' '+a.time+', '+params.names[1]+' '+b.time)
 $('#pairing').textContent=params.names.join('  /  ')
 $$('.switch button').forEach((n,i)=>n.setAttribute('aria-pressed',+params.round===i))
 $('#short').hidden=true;$('#status').textContent=''
 paintScale()
}
function paintScale(){
 const e=$('#tape'),c=e.getContext('2d')
 const r=e.getBoundingClientRect(),width=e.width=Math.max(500,Math.round(r.width*2)),height=e.height=Math.max(84,Math.round(r.height*2))
 c.clearRect(0,0,width,height);const x0=width/2
 const dx=width/(r.width>450?12:8)
 const originMinutes=local(cities[0],moment).num
 const shift=originMinutes%60
 c.textAlign='center';c.font='480 '+Math.min(31,height*.231)+'px Golos,Arial'
 for(let i=-42;i<=42;i++){
  const x=x0+(i/6-shift/60)*dx
  const major=i%6===0
  c.fillStyle=major?'#c5ccd3':'#63676c'
  c.fillRect(x-1,height*.11,major?2.45:1.75,height*(major?.402:.191))
  if(major){const h=local(cities[0],moment+(i*10-shift)*minutes).time.slice(0,2);c.fillText(h,x,height*.91)}
 }
 c.fillStyle='#ff632e';c.fillRect(x0-2,0,4,height*.584)
 c.beginPath();c.moveTo(x0-8,0);c.lineTo(x0,12);c.lineTo(x0+8,0);c.fill()
}
let manualRange=false
function changed(){
 timeFeatures();needs=true;proofDirty=true;wake()
}
function setTime(v){
 range.value=v;live=false;demo=false
 moment=origin+Number(range.value)*minutes;changed()
}
range.oninput=()=>setTime(range.value)
range.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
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
$('#now').onclick=()=>{live=true;demo=false;moment=origin=Date.now();range.value=0;changed()}
$('#swap').onclick=()=>{cities.reverse();changed()}
$('.lume').onclick=function(){
 dark=!dark
 this.setAttribute('aria-pressed',dark)
 this.querySelector('span').textContent=dark?'При свете':'В темноте'
 needs=true;wake()
}
setInterval(()=>{
 if(document.hidden)return
 if(!live){
  if(demo&&u<.01&&!reduced.matches){origin+=1000;moment=origin;changed()}
  return
 }
 moment=origin=Date.now();needs=true
 if(params.clock[0]!==local(cities[0],moment).time)timeFeatures()
 params.times=cities.map(i=>local(i,moment).num+new Date(moment).getUTCSeconds()/60).concat([new Date(moment).getUTCSeconds()])
 proofDirty=true;wake()
},1000)
personal.oninput=changed
$$('[data-face]').forEach((el,i)=>el.onclick=()=>{params.round=!!i;changed()})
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
   places.close();changed()
  }
  list.append(el)
 })
 if(!list.children.length)list.textContent='Города нет в списке. Попробуйте соседний город в том же часовом поясе.'
 list.scrollTop=0
}
search.oninput=options
search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}}
$$('[data-zone]').forEach(el=>el.onclick=()=>{
 editing=+el.dataset.zone;$('#zoneName').textContent=editing?'Второй город':'Первый город'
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
const seq=(flip,j)=>(flip?'z':'f')+two(j)
let nextBatch=0
async function pageOfAngles(flip,page){
 const file='img/'+(flip?'z':'f')+page+'.bin'
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch(file,{cache:attempt?'reload':'default'})
   if(!response.ok)throw Error('Missing frames')
   const data=await response.arrayBuffer(),view=new DataView(data)
   let p=0
   while(p<data.byteLength){
    const key=seq(flip,view.getUint8(p)),size=view.getUint32(p+1,true)
    p+=5
    if(!size||p+size>data.byteLength)throw Error('Truncated sequence')
    if(!images.has(key)){
     const img=new Image()
     img.src=URL.createObjectURL(new Blob([new Uint8Array(data,p,size)],{type:'image/webp'}))
     await img.decode()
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
 for(let page=0;page<(flip?5:4);page++){
  if(slow())return
  await pageOfAngles(flip,page)
  if((flip?v:u)>.01&&(flip?v:u)<.99){needs=true;wake()}
 }
}
const travel=$('.travel'),frame=$('.frame'),reverse=$('.reverse'),forge=$('.forge'),part=$('.setup'),engrave=$('.inscribe'),head=$('.intro'),reveal=$('.reveal')
let raf=0,prevTime=0,needs=true,proofDirty=true,painted=false,measured=false
let u=0,v=0,W,H,topHeight,lowerHeight,below,wide,hRange,rRange,requestedFocus=''
const face=$('#mainModel'),rear=$('#metal'),wrist=$('#wrist'),plate=$('#case')
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
function measure(){
 W=frame.clientWidth;H=frame.clientHeight;wide=!mobile.matches
 hRange=travel.offsetHeight-H;rRange=reverse.offsetHeight-forge.offsetHeight
 topHeight=head.clientHeight;lowerHeight=forge.offsetHeight
 below=part.offsetHeight
 measured=true;needs=true;paintScale();wake()
}
function place(el,x,y,size){
 el.style.left=x+'px';el.style.top=y+'px';el.style.width=Math.round(size)+'px'
}
function fade(el,alpha,offset=0){
 el.style.opacity=alpha;el.style.visibility=alpha>.002?'visible':'hidden'
 el.inert=alpha<.71
 el.style.translate='0 '+offset+'px'
}
function pose(img,t,flip){
 const count=flip?56:48
 const target=clamp(Math.round(t*count),0,count)
 for(let d=0;d<=count;d++){
  for(const n of [target+d,target-d]){
   if(n<0||n>count)continue
   const key=n===0?(flip?'front':'first'):n===count?(flip?'back':'front'):seq(flip,n)
   const image=images.get(key)
   if(!image)continue
   if(img.src!==image.src)img.src=image.src
   return flip?n/count:1-n/count
  }
 }
 return flip?0:1
}
function animateFace(t){
 const introOpacity=1-ease(t,.063,.364),revealOpacity=ease(t,.58,.917)
 fade(head,introOpacity,-38*(1-introOpacity));fade(part,revealOpacity,(1-revealOpacity)*36)
 const stage=ease(t,.01,.98),intensity=brew*stage
 frame.style.setProperty('--arc',1-stage)
 frame.style.setProperty('--night',intensity)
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
 place(face,left,top,w)
 overlay($('#hands'),pose(wrist,t,false),false,{...params,dark:intensity})
}
function animateRear(t){
 const alpha=ease(t,.6,.98),a=1-ease(t,.02,.37)
 fade(reveal,a,(a-1)*23);fade(engrave,alpha,(1-alpha)*24)
 const stage=ease(t,.01,.97)
 if(wide)place(rear,W*mix(.691,.278,stage),lowerHeight*.5,Math.min(W*mix(.613,.56,stage),lowerHeight*1.076))
 else {
  const available=lowerHeight-engrave.offsetHeight
  const width=mix(Math.min(W*1.078,lowerHeight*.731),Math.min(1.031*W,available*1.11),stage)
  place(rear,W*mix(.481,.524,stage),mix(lowerHeight*.62,available*.49,stage),width)
  rear.style.setProperty('--tail',mix(.99,Math.min(.994,.49+available*.49/(width*1.235)),stage)*100+'%')
 }
 overlay($('#glyph'),pose(plate,t,true),true,params)
}
async function proof(){
 const [first,back]=await Promise.all([load('first'),load('back')])
 if(!first||!back)return false
 printCard($('#card'),first,back,params);painted=true;proofDirty=false
 return true
}
function loop(ms){
 raf=0
 if(!measured)return
 const dt=clamp((ms-prevTime)/1000,.001,.079);prevTime=ms
 const step=(x,to,t=.077)=>{
  if(slow()||Math.abs(x-to)<.0008)return to
  wake();return mix(x,to,1-Math.exp(-dt/t))
 }
 const y=-travel.getBoundingClientRect().top,y2=-reverse.getBoundingClientRect().top
 if(!nextBatch&&y2> -innerHeight*2.35&&!slow()){nextBatch=1;queue(true)}
 const t=clamp(y/Math.max(1,hRange)),q=clamp(y2/Math.max(1,rRange))
 const nu=step(u,slow()?Number(t>.48):t),nv=step(v,slow()?Number(q>.48):q,.098)
 if(nu>.015)demo=false
 const b=step(brew,dark?1:0,.14)
 if(needs||nu!==u||brew!==b) {u=nu;brew=b;animateFace(u)}
 if(needs||nv!==v){v=nv;animateRear(v)}
 if(proofDirty&&$('#sketch').getBoundingClientRect().top<innerHeight*1.7)proof()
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
