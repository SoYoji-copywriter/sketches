import {config as s,woodNames,profiles,measures,clamp,ease} from './model.js'
import {paintPlan,receipt} from './drawing.js'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const el=(tag,txt)=>{const a=document.createElement(tag);a.textContent=txt;return a}
const press=(b,on)=>b.setAttribute('aria-pressed',String(on))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
const money=()=>rub(measures(s).sum)
const works=[
 ['104','Сосна на белом','На кухне с белыми фасадами оставили открытым рисунок дерева. У стола и стульев одинаковые белые ножки.',1,2,1],
 ['041','Белый овал','Овальный стол в деревянном доме. Посмотрите, как белая спинка с крестом читается на фоне стен из бруса.',0,2,0],
 ['072','Спинки крестом','В цеху на Кальвица. Плотная верхняя планка и две тонкие диагонали видны на каждом стуле.',null,2,0],
 ['152','Тёмное дерево','За длинным столом стоят стулья с поперечными планками. По торцам оставили место для кресел.',1,3,3],
 ['135','Овал у окна','Небольшой стол с закруглёнными краями. Обратите внимание на основание и деревянные стулья.',0,1,1],
 ['076','Доски с ручкой','Скруглённые края и канавка вдоль борта. Если хотите такую доску к столу, добавим её в пожелания.',null,null,null]
]
let image=0
const chosen=()=>works[s.ref]?.[1]||''
const refLine=()=>chosen()?(s.ref===5?'Прошу также уточнить цену доски с фото «':'За ориентир беру работу «')+chosen()+'».':''
function gallery(n){
 image=(n+works.length)%works.length
 const [file,title,p]=works[image]
 $('#mainShot').src='img/w'+file+'.webp';$('#mainShot').alt=title
 $('#preview').src='img/w'+works[(image+1)%works.length][0]+'.webp'
 $('#workTitle').textContent=title;$('#workNote').textContent=p
 $('#page').textContent='0'+(image+1)+' / 06'
 $('#inspire').textContent=s.ref===image?'Выбрано · убрать из запроса':image===5?'Добавить к запросу ↗':'Взять за основу ↗'
 if(!reduced.matches)$('#mainShot').animate([{opacity:.5},{opacity:1}],{duration:280})
}
$('#prev').onclick=()=>gallery(image-1)
$('#next').onclick=$('#nextShot').onclick=()=>gallery(image+1)
$('#enlarge').onclick=()=>{
 $('#zoom img').src=$('#mainShot').src;$('#zoom img').alt=$('#mainShot').alt;$('#zoom p').textContent=works[image][1]
 $('#zoom').showModal()
}
$('#inspire').onclick=()=>{
 if(image===s.ref){s.ref=-1;gallery(image);sync();return}
 s.ref=image
 const [,,,shape,color,back]=works[image]
 if(shape!=null)s.shape=shape
 if(color!=null)s.color=color
 if(back!=null)s.back=back
 gallery(image);if(close)detail(false);sync();go(image===5?'finish':'table')
}
function go(id){document.getElementById(id).scrollIntoView({behavior:reduced.matches?'instant':'smooth'})}

const cv=$('#model'),sketch=$('#sketch'),table=$('#table')
let close=false,draw,raf=0,inside=false,failed=false,manual=false,az=-.51,pitch=.54,goal=null,drag=null,tween=0
function flat(){
 failed=true;close=false;$('#pager').hidden=true;draw=null;cv.hidden=true;sketch.hidden=false
 $('.sceneTools').hidden=true;$('#hint').textContent='План сервировки'
 sketch.width=1300;sketch.height=900;paintPlan(sketch,s,{hero:true})
}
function frame(now){
 raf=0
 if(!inside)return
 if(goal){
  const u=reduced.matches?1:ease(now-tween,0,640)
  az=goal.a+(goal.az-goal.a)*u;pitch=goal.p+(goal.pitch-goal.p)*u
  if(u===1)goal=null
 }
 if(draw){
  const more=draw(s,az,pitch,now,!reduced.matches,close)
  if(more||goal)tick()
 }
}
function tick(){if(!raf)raf=requestAnimationFrame(frame)}
function aim(a,p){
 manual=true;tween=performance.now()
 goal={a:az,p:pitch,az:a,pitch:p};tick();$('#topview').textContent=p>1.5?'В объёме':'Вид сверху'
}
$('#topview').onclick=()=>pitch>1.5?aim(-.51,.54):aim(0,Math.PI/2-.0001)
$('#rotate').onclick=()=>aim(az+Math.PI*.48,close?.24:.6)
function detail(on){
 if(on&&failed)return
 close=on
 $('#topview').hidden=on
 $('#detail').textContent=on?'Вернуться к столу':'Стул крупно'
 press($('#detail'),on)
 $('#pager').hidden=!on
 $('#hint').textContent=on?'Выберите спинку':'Потяните, чтобы повернуть'
 if(on){goManual();az=-.51;pitch=.25}
 else{az=-.51;pitch=.63;manual=false;goal=null;camera()}
 sync()
}
$('#detail').onclick=()=>detail(!close)
$('#before').onclick=()=>{s.back=(s.back+4)%5;sync()}
$('#after').onclick=()=>{s.back=(s.back+1)%5;sync()}
cv.onpointerdown=e=>{
 cv.setPointerCapture(e.pointerId)
 drag={x:e.clientX,az};goManual()
}
function goManual(){manual=true;goal=null;$('#topview').textContent='Вид сверху'}
cv.onpointermove=e=>{
 if(drag&&cv.hasPointerCapture(e.pointerId)){
  az=drag.az+3.8*(drag.x-e.clientX)/cv.clientWidth
  if(pitch>1.35)pitch=1.1
  tick()
 }
}
cv.onlostpointercapture=()=>drag=null
function camera(){
 if(!manual&&!reduced.matches){
  const r=table.getBoundingClientRect()
  const t=ease((innerHeight*.70-r.top)/Math.max(innerHeight*.95,r.height*.84))
  az=-.91+.74*t;pitch=.38+.44*t
 }
 if(inside)tick()
}
new IntersectionObserver(es=>{
 inside=es[0].isIntersecting
 if(inside)camera()
},{rootMargin:'140px'}).observe(table)
new ResizeObserver(camera).observe(table)
addEventListener('scroll',()=>{if(inside&&!manual)camera()},{passive:true})
cv.addEventListener('webglcontextlost',flat)
if(cv.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})){
 import('./studio.js').then(m=>{draw=m.makeStudio(cv,tick);tick()}).catch(flat)
}else flat()

const plan=$('#plan'),card=$('#card')
let center,hold=null,testFrame,walk=-1
function planView(){
 center=paintPlan(plan,s,{walk})
}
function cancelWalk(){cancelAnimationFrame(testFrame);walk=-1;$('#walk').firstChild.nodeValue='Проверить проход '}
plan.onpointerdown=e=>{
 const b=plan.getBoundingClientRect(),x=(e.clientX-b.left)*plan.width/b.width,y=(e.clientY-b.top)*plan.height/b.height
 if(Math.hypot(center.x-x,center.y-y)>32*center.k)return
 plan.setPointerCapture(e.pointerId)
 hold={y:e.clientY,k:plan.height/b.height/center.k,pull:s.pull}
}
plan.onpointermove=e=>{
 if(!hold||!plan.hasPointerCapture(e.pointerId))return
 s.pull=clamp(Math.round(hold.pull+(e.clientY-hold.y)*hold.k),0,45)
 sync()
}
plan.onlostpointercapture=()=>hold=null
$('#walk').onclick=()=>{
 cancelWalk()
 const start=performance.now(),m=measures(s)
 const duration=m.need>0?940:1900
 const move=t=>{
  walk=reduced.matches?1:ease(t-start,0,duration)
  planView()
  if(walk<1)testFrame=requestAnimationFrame(move)
  else{
   $('#walk').firstChild.nodeValue='Проверить ещё раз ';$('#readout').textContent=m.need>0?'проход узкий':'можно пройти'
   $('#report').textContent=m.need>0?'За стулом не пройти. До выбранной ширины не хватает '+m.need+' см.':'Проход свободен. '+(m.need===0?'Ширина ровно '+s.aisle+' см.':'Остаётся ещё '+(-m.need)+' см.')
  }
 }
 testFrame=requestAnimationFrame(move)
}
$('#push').onclick=()=>{s.pull=0;sync()}
$('#stand').onclick=()=>{s.pull=40;sync()}
$('#fix').onclick=()=>{s.wall=clamp(Math.ceil((37+s.pull+s.aisle)/5)*5,50,180);sync();$('#walk').click()}
$('#wider').onclick=()=>{customLength=true;s.length=measures(s).recommended;sync()}
$('#only').onchange=e=>{s.only=e.target.checked;sync()}
const sets={guests:['n',[4,6,8]],shape:['shape',[0,1]],paint:['color',[0,1,2,3]],aisle:['aisle',[45,55,65]]}
for(const [id,[key,opts]] of Object.entries(sets)){
 all('#'+id+' button').forEach((b,j)=>b.onclick=()=>{s[key]=opts[j];if(close&&['n','shape'].includes(key))detail(false);else sync()})
}
let customLength=false
for(const id of ['length','wall','pull'])$('#'+id).oninput=e=>{if(id==='length'){customLength=true;if(close)detail(false)}s[id]=Number(e.target.value);sync()}
$('#back').onchange=e=>{s.back=e.target.selectedIndex;sync()}
all('[data-guests]').forEach(a=>a.onclick=()=>{
 s.n=+a.dataset.guests;if(!customLength)s.length=({4:150,6:180,8:210})[s.n]
 if(close)detail(false);manual=false;goal=null;$('#topview').textContent='Вид сверху';sync()
})
function sizeLine(){
 const m=measures(s)
 return 'От края стола до стены '+s.wall+' см. При выдвижении стула на '+s.pull+' см '+(m.gap<0?'стул выходит за стену на '+(-m.gap)+' см.':'за спинкой остаётся '+m.gap+' см.')+' Хочу оставить '+s.aisle+' см.'
}
const type=()=>s.shape?'прямой':'овальный'
function message(){
 return ['Здравствуйте! '+(s.only?'Хочу заказать стулья. У меня есть ':'Хочу заказать ')+type()+' стол '+s.length+' × 90 см'+(s.only?'.':' и стулья.'),
 'Стульев '+s.n+'. Спинка «'+profiles[s.back]+'», цвет «'+woodNames[s.color]+'».',
 sizeLine(),refLine(),$('#extra').value.trim(),'Поможете проверить размеры и рассчитать стоимость?'].filter(Boolean).join('\n')
}
function prepare(){
 $('#text').value=message();$('#copy').textContent='Скопировать запрос'
}
function sync(){
 const m=measures(s)
 cancelWalk()
 for(const [id,[key,opts]] of Object.entries(sets))all('#'+id+' button').forEach((b,j)=>press(b,opts[j]===s[key]))
 for(const id of ['length','wall','pull']){
  const input=$('#'+id)
  input.value=s[id];$('#'+id+'Value').value=s[id]+' см'
  input.style.setProperty('--pos',(input.value-input.min)*100/(input.max-input.min)+'%')
 }
 $('#party').textContent=close?profiles[s.back]:({4:'На четверых',6:'На шестерых',8:'На восьмерых'})[s.n]
 $('#back').selectedIndex=s.back
 $('#colorName').textContent=woodNames[s.color]
 $('#capacity').textContent='По длинной стороне около '+Math.floor(m.span)+' см на человека. '+(m.span<55?'В этом эскизе заложено 55 см.':'Ширина стола 90 см.')
 $('#wider').hidden=m.span>=55
 $('#wider').textContent='Попробовать '+m.recommended+' см'
 $('#gap').textContent=(m.gap<0?'−':'')+Math.abs(m.gap)+' см'
 $('#readout').textContent=m.gap<0?'не хватает до стены':'за спинкой'
 $('.read').classList.toggle('tight',m.need>0)
 $('#report').textContent=m.need>0?'До выбранной ширины не хватает '+m.need+' см.':'Для прохода в '+s.aisle+' см места хватает.'
 $('#fix').hidden=m.need<=0
 $('#fix').textContent='Примерить расстояние '+Math.ceil((m.extension+s.aisle)/5)*5+' см'
 plan.setAttribute('aria-label',sizeLine())
 planView()
 cropDrag()
 $('#chosen').textContent=s.n+' мест, '+type()+' стол '+s.length+' × 90 см'
 $('#seatDetail').textContent='Спинка «'+profiles[s.back]+'», цвет «'+woodNames[s.color]+'». '+(m.need>0?'Для прохода не хватает '+m.need+' см.':'За стулом '+m.gap+' см.')
 $('#chosenWork').hidden=s.ref<0;$('#chosenWork').textContent=refLine()
 $('#cost').textContent=money()
 $('#addition').textContent=(s.only?'':'Стол 40 000 ₽ + ')+s.n+' × '+rub(m.chairPrice)+' за стул. Для ориентира взята цена модели «'+['Сайдам','Классик','Вертикал','Горизонтал','Ингольф'][s.back]+'».'
 receipt(card,s,chosen())
 prepare()
 if(failed)paintPlan(sketch,s,{hero:true})
 tick()
}
// Only a small area around the chair intercepts vertical swipes on mobile.
function cropDrag(){
 const b=plan.getBoundingClientRect()
 const btn=$('#grip')
 if(!btn||!b.width)return
 btn.style.left=center.x*100/plan.width+'%'
 btn.style.top=(plan.offsetTop+center.y*b.height/plan.height)+'px'
}
const grip=el('button','')
grip.id='grip';grip.setAttribute('aria-label','Переместить стул по вертикали')
$('.board').prepend(grip)
grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);hold={y:e.clientY,k:plan.height/plan.clientHeight/center.k,pull:s.pull}}
grip.onpointermove=e=>{if(hold&&grip.hasPointerCapture(e.pointerId)){s.pull=clamp(Math.round(hold.pull+(e.clientY-hold.y)*hold.k),0,45);sync()}}
grip.onlostpointercapture=()=>hold=null
grip.onkeydown=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();s.pull=clamp(s.pull+(e.key==='ArrowDown'?1:-1),0,45);sync()}}
new ResizeObserver(cropDrag).observe(plan)
$('#save').onclick=()=>{
 const link=el('a','');link.href=card.toDataURL('image/png');link.download='Bes Mas · '+s.n+' мест.png';link.click()
}
for(const dialog of all('dialog')){
 dialog.querySelector('.x').onclick=()=>dialog.close()
 dialog.addEventListener('click',e=>{if(e.target===dialog&&e.clientX!==0&&(()=>{const b=dialog.getBoundingClientRect();return e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom})())dialog.close()})
}
$('#order').onclick=()=>{prepare();$('#request').showModal();$('#request').scrollTop=0}
$('#extra').oninput=prepare
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText($('#text').value);ok=true}catch{$('#text').select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Текст скопирован ✓':'Выделите текст, чтобы скопировать'
}
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Готово'].forEach((stage,i)=>{
 const col=el('div',stage)
 col.append(el('p',['Анна · Стол на четверых','Михаил · Стулья','Юлия · Стол на террасу','Софья · Банкетка','Максим · Полка'][i]))
 board.append(col)
})
$('#demo').onclick=()=>$('#crm').showModal()
function record(title){
 const c=board.firstElementChild
 c.insertBefore(el('p',title+'\n'+message()+'\nЗадача · перезвонить'),c.querySelector('p'))
 $('dialog[open]').close();$('#crm').showModal();$('#crm').scrollTop=board.scrollLeft=0
}
function valid(b){
 b.setCustomValidity(/^[+0-9() -]+$/.test(b.value)&&/^[78]?\d{10}$/.test(b.value.replace(/\D/g,''))?'':'Укажите 10 цифр или 11 с семёркой или восьмёркой')
 b.oninput=()=>b.setCustomValidity('')
 return b.reportValidity()
}
$('#example').onsubmit=e=>{
 e.preventDefault();const f=e.target.elements
 if(valid(f.phone))record(f.person.value+' · Сайт · '+f.phone.value)
}
let answers=[]
const qs=['Что хотите сделать или отремонтировать?','Какие размеры известны?','Когда хотите получить заказ?','Как вас зовут?','Какой телефон указать для примера?']
function ask(){
 $('#question').textContent=qs[answers.length];$('#answer').type=answers.length===4?'tel':'text'
 $('#answer').value='';$('#answer').focus();$('#answer').setCustomValidity('')
 $('#talk button').textContent=answers.length===4?'Добавить в демо':'Дальше'
}
$('#help').onclick=()=>{$('#bot').showModal();ask()}
$('#talk').onsubmit=e=>{
 e.preventDefault();const a=$('#answer')
 if(!a.value.trim()||answers.length===4&&!valid(a))return
 $('#thread').append(el('p',a.value));answers.push(a.value.trim());$('#thread').scrollTop=1e5
 if(answers.length<5)return ask()
 record(answers[3]+' · Чат · '+answers[4]+'\n'+answers.slice(0,3).join(', '))
 answers=[];$('#thread').replaceChildren()
}
gallery(0);sync();camera()
document.fonts.ready.then(()=>{planView();receipt(card,s,chosen())})

const triggers=all('main a,main button,main input,main select,main small,main label,main .read,main p,main .price,main h2,main .number,main .rule,footer a,footer button,footer p')
let pending=false
function chat(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  const b=$('#help').getBoundingClientRect()
  $('#help').classList.toggle('away',triggers.some(btn=>{
   const r=btn.getBoundingClientRect()
   return r.width&&r.height&&r.right>b.left-4&&r.x<b.right+5&&r.bottom>b.top-4&&r.top<b.bottom+4
  }))
 })
}
addEventListener('scroll',chat,{passive:true});addEventListener('resize',chat);chat()
