const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(v,l=0,r=1)=>Math.min(r,Math.max(l,v)),lerp=(a,b,t)=>a+(b-a)*t
const cm=v=>Number((Math.floor(v*10+1e-6)/10).toFixed(1)).toLocaleString('ru-RU')+' см'
const title=['Один','Двое','Трое','Четверо']
const cNames=['клубком','во всю длину','без кота']
const projects=[
 ['Морская волна','s-cat','Прямой диван с широкими подушками'],
 ['Мандарин','s-orange','Оранжевый диван со стяжкой'],
 ['Горчица','s-mustard','Горчичный диван с кантом'],
 ['Индиго','s-blue','Синий диван с угловой секцией'],
 ['Пудра','h-pink','Пудровый диван на фоне цветочных обоев'],
 ['Сливки','s-milk','Светлый диван с тремя подушками']
]
const storeKey='tochka.seance.1'
const S={people:2,cat:1,left:false,between:0,width:235,space:285,color:0,night:true}
try{
 const data=JSON.parse(localStorage.getItem(storeKey))
 for(const [k,min,max] of [['people',1,4],['cat',0,2],['between',0,3],['width',165,340],['space',145,440],['color',0,5]])if(Number.isInteger(data?.[k]))S[k]=clamp(data[k],min,max)
 for(const key of ['night','left'])if(typeof data?.[key]==='boolean')S[key]=data[key]
}catch{}
let mode=0,loadError=false
function calculate(s){
 const pet=[40,70,0][s.cat],each=(s.width-36-pet)/s.people
 const gap=s.space-s.width,need=36+pet+55*s.people,short=need-s.width
 const fit=short>0?'До 55 см на человека не хватает '+cm(short)+' по ширине.':'Каждому достанется по '+cm(each)+'.'
 const wall=gap<0?'Диван шире места на '+cm(-gap)+'.':gap>0?'По бокам останется по '+cm(gap/2)+', если поставить по центру.':'Ровно по ширине, без зазора.'
 const warning=[gap<0?wall:gap===0?'У стены нет запаса по ширине.':'',short>0?'На одного всего '+cm(each)+'. Для посадки по 55 см нужно ещё '+cm(short)+'.':''].filter(Boolean).join(' ')
 return {pet,each,gap,need,short,fit,wall,warning}
}
function party(){return title[S.people-1]+(S.cat===2?'':' и кот')}
const member=()=>$('#family').value.trim()
const label=()=>member()||party()
function sentence(){
 const {pet,gap,each,warning}=calculate(S)
 return 'Здравствуйте! Хочу обсудить прямой диван на заказ в Красноярске.'+
  (member()?' Пометка для эскиза «'+member()+'».':'')+
  ' Свободная ширина у стены '+cm(S.space)+', диван '+cm(S.width)+'. Зрителей '+S.people+'.'+
  (pet?' Для кота '+kittySpot()+' оставили '+cm(pet)+' ('+cNames[S.cat]+').':'')+
  ' В эскизе подлокотники по 18 см, на человека выходит '+cm(each)+'.'+
  ' Цвет по фото «'+projects[S.color][0]+'». '+(warning?warning+' Подскажите, как лучше изменить размеры?':'Подскажите, какой каркас и ткань подойдут? Сколько будет стоить такой диван?')
}
const imgs={}
const src=k=>'img/'+k+'.webp'
function preload(n){
 const im=new Image()
 imgs[n]=im;im.src=src(n)
 return im.decode().catch(()=>{loadError=true})
}
const assets=Promise.all(['long','curl','pillow','seat0','seat1','seat2','seat3',...projects.map((_,i)=>'body'+i)].map(preload))
const stage=$('#theatre'),canvas=$('#model'),final=$('#final'),places=$('#zones')
let ready=false
// The drag stops are the gaps between viewers. Keep the end point
// relative to the group so that adding a viewer does not move an end cat.
let drag=null,hit=null
function seatIndex(s){
 return s.left?0:s.between>0&&s.between<s.people?s.between:s.people
}
function kittySpot(){
 const i=seatIndex(S)
 return !i?'слева':i===S.people?'справа':S.people===2?'посередине':'после места '+i
}
function locationOf(e){
 const b=canvas.getBoundingClientRect()
 return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
}
function overPet(x,y){
 return ready&&hit&&mode===0&&S.cat!==2&&Math.abs(hit.cx-x)<=hit.half&&Math.abs(hit.cy-y)<.172
}
canvas.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!overPet(...locationOf(e)))return
 e.preventDefault();cancelAnimationFrame(animation)
 canvas.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,switched:false,from:seatIndex(S),slot:seatIndex(S)}
 canvas.style.cursor='grabbing'
})
canvas.addEventListener('pointermove',e=>{
 if(!drag){canvas.style.cursor=overPet(...locationOf(e))?'grab':'';return}
 if(e.pointerId!==drag.id)return
 const distance=e.clientX-drag.x
 if(!drag.switched&&Math.abs(distance)<4)return
 drag.switched=true
 drag.slot=clamp(drag.from+distance/(hit.stride*canvas.getBoundingClientRect().width),0,S.people)
 paint(canvas,S,false)
})
function endDrag(e){
 if(!drag||e.pointerId!==drag.id)return
 const was=drag
 drag=null
 canvas.style.cursor=''
 if(e.type==='pointercancel'||e.type==='lostpointercapture'||mode!==0){paint(canvas,S,mode===1);return}
 const k=was.switched?Math.round(was.slot):(was.from+1)%(S.people+1)
 const before={...S,sourceSlot:was.slot,settle:was.switched}
 S.left=k===0
 S.between=k>0&&k<S.people?k:0
 update(before)
}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,endDrag)


function paint(c,s,room=false,motion=null){
 if(!ready)return
 const g=c.getContext('2d'),W=c.width,H=c.height,{each,pet}=calculate(s)
 g.clearRect(0,0,W,H)
 g.save()
 const bound=Math.max(s.width,room?s.space:0)
 const scale=Math.min(W/(bound+35),H/159)
 const start=(W/scale-s.width)/2
 const y=H/scale*.47-70
 g.scale(scale,scale)
 g.translate(start,y)
 g.imageSmoothingQuality='high'
 // Orthographic model. Keep the 18 cm arms and wooden feet at constant scale.
 function fabricTex(index){
  const img=imgs['body'+index]
  if(!img?.naturalWidth)return
  const side=32,sw=Math.round(img.width*side/260),h=img.height
  g.drawImage(img,0,0,sw,h,-13,0,side+.13,140.4)
  g.drawImage(img,sw,0,img.width-2*sw,h,side-13-.15,0,s.width-2*side+26+.3,140.4)
  g.drawImage(img,img.width-sw,0,sw,h,s.width+13-side-.1,0,side+.1,140.4)
 }
 if(motion&&motion.color!==s.color){
  fabricTex(motion.color)
  g.save();g.beginPath();g.rect(-14,0,(s.width+28)*motion.t,141);g.clip();fabricTex(s.color);g.restore()
 }else fabricTex(s.color)
 const moving=c===canvas&&drag?.switched
 const t=motion?.t??1,srcSlot=motion?.sourceSlot??seatIndex(motion||s)
 const target=seatIndex(s)
 const slot=moving?drag.slot:motion&&motion.people===s.people?lerp(srcSlot,target,t):target
 function shadow(x,y,r){
  g.save();g.translate(x,y);g.scale(r,5)
  const gradient=g.createRadialGradient(0,0,0,0,0,1)
  gradient.addColorStop(0,'rgba(24,7,5,.65)');gradient.addColorStop(1,'rgba(24,7,5,0)')
  g.fillStyle=gradient;g.fillRect(-1,-1,2,2);g.restore()
 }
 for(let i=0;i<s.people;i++){
  const x=18+each*(i+.5)+pet*clamp(1+i-slot)
  const img=imgs[i%2?'seat'+((s.color===2?2:i)%4):i===0?'pillow':'seat0']
  const unit=Math.min(1,each/44)
  const raise=motion&&i>=motion.people?22*(1-t):0
  shadow(x,81,Math.min(25,each*.57))
  g.save()
  g.translate(x,82-raise)
  if(raise)g.globalAlpha=t
  g.rotate((i%2?.09:-.07)*unit)
  if(img?.naturalWidth)g.drawImage(img,-30*unit,-48*unit,60*unit,56.4*unit)
  g.restore()
 }
 if(pet){
  const kitty=imgs[s.cat?'long':'curl']
  const x=18+pet/2+each*slot
  const lift=reduce?0:moving?20:motion?.settle?(1-t)*20:motion&&(motion.cat!==s.cat||srcSlot!==target)?Math.sin(t*Math.PI)*29:0
  if(c===canvas)hit={cx:(start+x)*scale/W,cy:(y+68)*scale/H,half:Math.max(.065,pet*.54*scale/W),stride:each*scale/W}
  const size=s.cat?91:82
  shadow(x,87,pet*.59)
  g.save();g.translate(x,88-lift);g.scale(s.left?-1:1,1)
  if(kitty?.naturalWidth)g.drawImage(kitty,-size*.49,-size*.538,size,size*.61)
  g.restore()
 }
 g.restore()
 if(c===canvas){
  const u=scale/W*100
  places.style.left=(start+18)*u+'%';places.style.width=(s.width-36)*u+'%'
  const guide=$('#wallGuide');guide.style.left=(100-s.space*u)/2+'%';guide.style.width=s.space*u+'%'
 }
}
let animation=0
function drawChange(prev){
 cancelAnimationFrame(animation)
 const instant=!prev||reduce||prev.width!==S.width||prev.space!==S.space||!ready
 if(instant){paint(canvas,S,mode===1);return}
 const start=performance.now()
 const run=time=>{
  const v=clamp((time-start)/410)
  paint(canvas,S,mode===1,{...prev,t:v*v*(3-2*v)})
  if(v<1)animation=requestAnimationFrame(run)
 }
 animation=requestAnimationFrame(run)
}
function pushChoice(selector,i){
 all(selector+' button').forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))
}
function updateGuide(){
 const {each,pet,wall}=calculate(S)
 const widths=Array(S.people).fill(each)
 if(pet)widths.splice(seatIndex(S),0,pet)
 places.replaceChildren()
 const visibleWidth=canvas.clientWidth||350
 widths.forEach((v,k)=>{
  const b=document.createElement('b')
  const cat=pet&&k===seatIndex(S)
  const px=v/(S.width+34)*visibleWidth
  b.style.width=v/(S.width-36)*100+'%'
  b.textContent=px<30?'':cat&&px>80?'Кот '+cm(v):px>69?cm(v):cm(v).replace(' см','')
  places.append(b)
 })
 $('#wallGuide').hidden=mode!==1
 places.hidden=mode!==0
 $('#gesture').hidden=mode!==0||!pet
 $('#wallGuide').replaceChildren(document.createElement('i'),document.createElement('i'),document.createTextNode('Стена '+cm(S.space)))
 $('#legend').textContent=mode===0?'Диван '+cm(S.width)+' · '+cm(each)+' на человека':mode===1?'Диван '+cm(S.width)+' · '+(S.space<S.width?'не помещается':'помещается по ширине'):projects[S.color][0]+' · '+(mode===3&&S.night?'вечером':'днём')
 stage.classList.toggle('room',mode===1||mode===3)
 stage.classList.toggle('night',mode===3&&S.night)
 stage.classList.toggle('fabric',mode===2)
 $('#work').classList.toggle('afterdark',mode===3&&S.night)
 canvas.setAttribute('aria-label','Эскиз. '+party()+'. По '+cm(each)+' на человека. '+wall)
}
function ticket(){
 const {gap,each,pet,warning}=calculate(S)
 $('#titleSeat').textContent=member()?party():pet?'Кот '+kittySpot():'Весь диван ваш'
 $('#personal').textContent=label()
 $('#personal').classList.toggle('personalized',!!member())
 $('#ticketline').replaceChildren()
 for(const str of [projects[S.color][0],pet?'Кот '+cNames[S.cat]:'Без кота']){
  const span=document.createElement('span');span.textContent=str;$('#ticketline').append(span)
 }
 const dl=$('#spec');dl.replaceChildren()
 for(const [key,value] of [['Ширина',cm(S.width)],['У стены',cm(S.space)],['На зрителя',cm(each)],[gap>=0?'Остаток':'Не хватает',cm(Math.abs(gap))]]){
  const row=document.createElement('div')
  for(const [tag,text] of [['dt',key],['dd',value]]){
   const el=document.createElement(tag);el.textContent=text;row.append(el)
  }
  dl.append(row)
 }
 $('#conflict').textContent=warning
 paint(final,S)
}
function update(before){
 for(const [name,out] of [['width','measure'],['space','wallSize']]){
  const el=$('#'+name);el.value=S[name]
  el.style.setProperty('--v',(el.value-el.min)/(el.max-el.min)*100+'%')
  el.setAttribute('aria-valuetext',cm(S[name]))
  $('#'+out).textContent=cm(S[name])
 }
 $('#number').textContent=S.people;$('#less').disabled=S.people===1;$('#more').disabled=S.people===4
 pushChoice('#poses',S.cat);pushChoice('#samples',S.color);pushChoice('#lamps',+S.night)
 $('#swap').disabled=S.cat===2;$('#swap').textContent=S.cat===2?'Все места зрителям':'Пересадить кота '+(S.left?'направо':'налево')
 const {short,gap,wall,fit,warning,each}=calculate(S)
 $('#fit').textContent=fit;$('#fit').classList.toggle('issue',short>0)
 $('#balance').textContent=wall+(short>0?' '+fit:'')
 $('#balance').classList.toggle('issue',short>0||gap<0)
 const allowed=clamp(S.space-10,165,340)
 $('#adjust').textContent=S.space<165?'Минимум для эскиза 165 см':S.width===allowed?'Ширина подобрана':'Поставить '+cm(allowed)
 $('#adjust').disabled=S.space<165||S.width===allowed
 const [name,file,alt]=projects[S.color]
 const prints=all('.fan img')
 if(prints[1].getAttribute('src')!==src(file)){
  prints[0].src=prints[1].src
  prints[1].src=src(file)
  if(!reduce&&mode===2)prints[1].animate([{transform:'translateX(56%) rotate(18deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.15,.83,.3,1)'})
 }
 const ref=$('#reference img')
 if(ref.getAttribute('src')!==src(file))ref.src=src(file)
 ref.alt=alt;$('#reference span').textContent=name+' · фото работы ↗'
 $('#reply').textContent=warning||'По ширине диван помещается. На каждого зрителя приходится '+cm(each)+'. Подтвердите глубину и высоту сиденья в салоне.'
 updateGuide()
 drawChange(before);ticket()
 try{localStorage.setItem(storeKey,JSON.stringify(S))}catch{}
}
function choose(next){
 const before={...S}
 Object.assign(S,next)
 if(S.between>=S.people)S.between=0
 update(before)
}
function bindGroup(key,select){
 all(key+' button').forEach((b,i)=>b.onclick=()=>select(i))
}
for(const [i,[name]] of projects.entries()){
 const b=document.createElement('button')
 b.style.backgroundImage='url('+src('body'+i)+')';b.style.backgroundSize='370%';b.style.backgroundPosition='31% 29%'
 b.setAttribute('aria-label',name);b.title=name;$('#samples').append(b)
}
bindGroup('#samples',color=>choose({color}))
bindGroup('#poses',cat=>choose({cat}))
bindGroup('#lamps',i=>choose({night:!!i}))
$('#more').onclick=()=>choose({people:Math.min(4,S.people+1)})
$('#less').onclick=()=>choose({people:Math.max(1,S.people-1)})
$('#swap').onclick=()=>choose({left:!S.left,between:0})
$('#adjust').onclick=()=>choose({width:clamp(S.space-10,165,340)})
for(const key of ['width','space'])$('#'+key).oninput=e=>choose({[key]:Number(e.target.value)})
$('#family').oninput=ticket
function large(url,alt){
 const im=$('#enlarge img')
 im.src=url;im.alt=alt;$('#enlarge p').textContent=alt;$('#enlarge').showModal()
}
$('#reference').onclick=()=>large($('#reference img').src,$('#reference img').alt+' · Точка мебели')
$('#bigger').onclick=()=>large(canvas.toDataURL(),party()+' · '+projects[S.color][0]+' · '+cm(S.width)+' · эскиз при дневном свете')
$('#bigger').disabled=$('#save').disabled=true
update()
assets.then(()=>{
 ready=true
 $('#save').disabled=$('#bigger').disabled=false
 update()
 if(loadError)$('#legend').textContent='Не все детали загрузились. Обновите страницу.'
})
async function savePoster(){
 await document.fonts.ready
 const image=document.createElement('canvas');image.width=1460;image.height=1780
 const g=image.getContext('2d')
 function block(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function type(str,x,y,size,weight=550,color='#112f2d',max=1190,align='left'){
  g.textAlign=align;g.fillStyle=color;g.font=weight+' '+size+'px Golos';g.fillText(str,x,y,max)
 }
 const {each,pet,gap,warning}=calculate(S)
 block(0,0,1460,1780,'#ff522d')
 block(66,66,1328,1648,'#fff5da')
 type('Точка мебели',126,173,56,860);type('Домашний киносеанс',1331,167,34,550,undefined,610,'right')
 type(label(),730,343,member()?108:154,860,undefined,1180,'center')
 g.drawImage(final,89,355,1282,531)
 type(member()?party():'Диван на заказ',125,944,52,800)
 type(projects[S.color][0],1331,944,46,560,undefined,495,'right')
 for(let x=70;x<1380;x+=36)block(x,1002,19,3,'#153e39')
 for(const x of [66,1394]){g.beginPath();g.arc(x,1004,34,0,Math.PI*2);g.fillStyle='#ff522d';g.fill()}
 const list=[['Диван',cm(S.width)],['Зрителей',String(S.people)],['На зрителя',cm(each)],['У стены',cm(S.space)],[gap>=0?'Остаток':'Не хватает',cm(Math.abs(gap))],['Для кота',pet?cm(pet)+' '+kittySpot():'Без кота']]
 list.forEach(([k,v],i)=>{
  const x=126+(i%3)*410,y=1094+Math.floor(i/3)*163
  type(k,x,y,32);type(v,x,y+65,53,740,undefined,382)
 })
 type('Эскиз · подлокотники по 18 см'+(pet?' · кот '+cNames[S.cat]:''),126,1432,37)
 type(warning||'Точную посадку и оттенок ткани проверьте в салоне.',126,1498,31,680,warning?'#a4270e':'#143935')
 type('Красноярск, Шахтёров, 65 · «Континент», 1 этаж',126,1594,36)
 type('+7 963 191-77-04     vk.ru/toch_mebeli',126,1655,37,700)
 image.toBlob(blob=>{
  if(!blob){large(image.toDataURL(),'Сохраните билет как изображение');return}
  const link=document.createElement('a')
  link.download='Точка мебели · Мой диван.jpg';link.href=URL.createObjectURL(blob)
  document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  $('#save').textContent='Скачать ещё раз'
 },'image/jpeg',.95)
}
$('#save').onclick=savePoster
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
})
const message=$('#write textarea')
all('.ask').forEach(el=>el.onclick=()=>{
 $('#helper').close()
 message.value=sentence()
 $('#copy').textContent='Скопировать текст'
 $('#write').showModal();$('#write').scrollTop=0
})
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(message.value);$('#copy').textContent='Текст скопирован'}
 catch{message.select();$('#copy').textContent=document.execCommand('copy')?'Текст скопирован':'Текст выделен для копирования'}
}
const chat=$('.talk')
chat.onclick=()=>$('#helper').showModal()
for(const [hash,prompt] of [['places','Изменить ширину или рассадку'],['wall','Проверить место у стены'],['color','Подобрать обивку']]){
 const a=document.createElement('a')
 a.textContent=prompt;a.className='under';a.href='#'+hash;a.onclick=()=>$('#helper').close()
 $('#tips').append(a)
}
for(const [i,title] of ['Заявка','Замер','Расчёт','Договор','Монтаж'].entries()){
 const div=document.createElement('div')
 div.textContent=title
 const p=document.createElement('p');p.textContent=['Диван · ВК','Шкаф · Телефон','Прихожая · Чат','Кровать · Сайт','Диван · Салон'][i]
 div.append(p);$('#pipeline').append(div)
}
function record(text){
 const p=document.createElement('p');p.textContent=text+'\nЗадача · перезвонить'
 $('#pipeline div').insertBefore(p,$('#pipeline p'))
 $('dialog[open]').close()
 $('#board').showModal();$('#pipeline').scrollLeft=0
}
function validPhone(input){
 input.setCustomValidity(/^[0-9+() -]+$/.test(input.value)&&/^[78]?\d{10}$/.test(input.value.replace(/\D/g,''))?'':'Введите 10 цифр или 11 с семёркой или восьмёркой')
 input.oninput=()=>input.setCustomValidity('')
 return input.reportValidity()
}
$('#example').onsubmit=e=>{
 e.preventDefault()
 const [name,phone]=e.target.elements
 if(validPhone(phone))record(name.value+' · Сайт\n'+phone.value+'\n'+message.value)
}
const questions=['Что вам нужно?','Какие у вас размеры?','Примерный бюджет?','Когда нужна мебель?','Когда удобно принять замерщика?','Как вас зовут?','Телефон для примера?']
let replies=[]
function question(){
 $('#chat p').textContent=questions[replies.length]
 $('#chat input').type=replies.length===6?'tel':'text'
 $('#chat button').textContent=replies.length===6?'Показать заявку':'Дальше'
}
question()
$('#chat').onsubmit=e=>{
 e.preventDefault()
 const input=$('#chat input')
 if(!input.value.trim()||replies.length===6&&!validPhone(input))return
 replies.push(input.value.trim());input.value=''
 if(replies.length===7){
  record(replies[5]+' · Чат\n'+replies[6]+'\n'+replies.slice(0,5).join(', ')+'\n'+sentence())
  replies=[]
 }else input.focus()
 question()
}
const shots=all('.still')
let which=0
function photo(i,zoom=false){
 which=i
 $('#strips').classList.toggle('nextStrip',i===1)
 shots.forEach((s,k)=>{s.inert=k!==i;s.classList.toggle('revealed',zoom&&k===i)})
 $('#credit').textContent=['Прямой диван','Угловой диван'][i]
 $('#look').textContent=zoom?'Весь диван':i?'Где кот?':'Рассмотреть кота'
 $('#other').innerHTML=i?'<span>←</span> Первое фото':'Следующее фото <span>→</span>'
}
photo(0)
$('#other').onclick=()=>photo(1-which)
$('#look').onclick=()=>photo(which,!shots[which].classList.contains('revealed'))
shots.forEach(s=>s.onclick=$('#look').onclick)
let firstX
$('#strips').onpointerdown=e=>{firstX=e.clientX}
$('#strips').onpointerup=e=>{if(Math.abs(e.clientX-firstX)>50)photo(e.clientX<firstX?1:0)}
$('#strips').style.touchAction='pan-y'
const hero=$('#poster'),actor=$('.actor'),sway=$('.sway')
let awake=0,tailLoaded=false,tailFrame=0,active=false
function flick(time){
 tailFrame=0
 if(!active||!tailLoaded||document.hidden||reduce)return
 const x=(time-awake)*.001
 const amount=x<1.6?.46*Math.cos(x*7)*Math.sin(x*Math.PI/1.6):0
 const f=clamp(Math.round(14+11*Math.sin(time*.00192)+amount*25),0,28)
 const position=(f%5)*25+'% '+Math.floor(f/5)*20+'%'
 if(sway.style.backgroundPosition!==position)sway.style.backgroundPosition=position
 tailFrame=requestAnimationFrame(flick)
}
function startTail(){if(!tailFrame&&active&&tailLoaded&&!reduce)tailFrame=requestAnimationFrame(flick)}
new IntersectionObserver(entries=>{active=entries[0].isIntersecting;startTail()}).observe(hero)
document.addEventListener('visibilitychange',startTail)
if(!reduce){
 const tail=new Image();tail.src=src('tail')
 tail.decode().then(()=>{sway.style.backgroundImage='url('+src('tail')+')';tailLoaded=true;startTail()}).catch(()=>{})
}
$('#purr').onclick=()=>{
 awake=performance.now()
 const m=$('#purr i')
 m.getAnimations().forEach(x=>x.cancel())
 m.animate(reduce?[{opacity:1},{opacity:1}]:[{opacity:0,transform:'translateY(25%)'},{opacity:1,transform:'translateY(-13%)',offset:.2},{opacity:1,offset:.77},{opacity:0,transform:'translateY(-92%)'}],{duration:1380})
}
$('.stars').style.boxShadow=Array.from({length:94},(_,i)=>(i*31.74%65)+'vw '+(i*41.09%71)+'vh '+(i%4)+'px '+(i%3?'#fff9':'#ffe4a8')).join(',')
const sections=all('.steps section')
const mobile=matchMedia('(max-width:900px) and (min-height:521px)')
const obstacles=all('main button,main a,main input,main textarea,summary,footer a,#legend,#pass article,.steps label,#balance,.steps p,#conflict,.sketch,#model')
let frame=0
function position(){
 frame=0
 const height=innerHeight
 const pin=stage.getBoundingClientRect(),line=mobile.matches?pin.height+(height-pin.height)*.37:height*.5
 let current=0
 sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)current=i})
 const r=hero.getBoundingClientRect()
 const t=clamp(-r.top/r.height)
 const right=chat.getBoundingClientRect()
 const avoid=obstacles.some(el=>{
  const box=el.getBoundingClientRect()
  return box.height&&box.right>right.left-6&&box.bottom>right.top-5&&box.top<right.bottom+5
 })
 chat.classList.toggle('away',avoid||r.bottom>height*.7)
 if(!reduce&&r.bottom>-height*.2){
  actor.style.transform='translate3d(0,'+t*12+'%,0) scale('+(1+t*.39)+')'
  $('#name').style.transform='translateY('+t*23+'%)'
 }
 if(mode!==current){mode=current;updateGuide();drawChange()}
}
function queue(){if(!frame)frame=requestAnimationFrame(position)}
addEventListener('scroll',queue,{passive:true})
addEventListener('resize',()=>{updateGuide();queue()})
document.fonts.ready.then(queue)
queue()

if(!reduce){
 const ticketObserver=new IntersectionObserver(events=>{
  if(!events[0].isIntersecting)return
  ticketObserver.disconnect()
  $('.ticket').animate([{transform:'translateY(17%) rotate(8deg)',opacity:.15},{transform:'translateY(-1.7%) rotate(-1deg)',opacity:1,offset:.77},{transform:'none'}],{duration:830,easing:'cubic-bezier(.14,.72,.24,1)'})
 },{threshold:.12})
 ticketObserver.observe($('.ticket'))
}
