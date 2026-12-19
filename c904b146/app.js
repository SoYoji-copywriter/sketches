import {train,carriageReady,loadPlanCars} from './railway.js'
import {drawPlan,stagesReady} from './plan.js'
import {sheet} from './paper.js'
import {decorate} from './sky.js'
import {plaque} from './plaque.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const rail=$('#rail'),plan=$('#plan'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const names=[$('#a'),$('#b')],swing=$('#swing')
const put=(q,v)=>$(q).textContent=v
const select=(key,n)=>$$('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',el.dataset[key]==n))
const clamp=x=>Math.max(0,Math.min(1,x))
const sizes=[[160,80],[190,90],[200,90]]
const details=[
 ['Лестница с торца','Поднимаются сбоку. Вдоль нижнего матраса остаётся свободный край, к нему удобно подойти.'],
 ['Канаты до потолка','Верхний ярус обрамляют вертикальные канаты. Сквозь них видно комнату. Обратите внимание на крепления у деревянной кромки.'],
 ['Мягкий угол','Синяя обивка идёт вдоль двух стен. На нижней кровати можно устроиться с книгой, прислонившись к спинке.']
]
let detail=0,stages=false,playing=!reduce.matches,moving=0,last=0,railTime=4.46,burst=0,planShown=false
let planSeen=false,chosen=false,layout=0,size=1,fun=0,prevItem=0,amount=0,fade=1,transition=null
let trainReady=false,trainShown=false,redo=true,cordOn=false,night=true
let hand=null,tilt=0,momentum=0,hasSwung=false,visible=false
let sound
function note(n){
 detail=(n+3)%3;select('detail',detail);wake()
 put('#note',details[detail][0]);put('#observe',details[detail][1]);put('#num',detail+1+' из 3')
 if(!reduce.matches)$('.paper').animate([{opacity:.3,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:280})
}
$$('[data-detail]').forEach(el=>el.onclick=()=>note(+el.dataset.detail))
$('#back').onclick=()=>note(detail-1)
$('#forward').onclick=()=>note(detail+1)
$('#big').onclick=()=>$('#full').showModal()
for(const d of $$('dialog')){
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{
  if(e.target!==d)return
  const r=d.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
 })
}
function evening(v){
 night=v;if(!v)dayTexture();wake();$('.cover').classList.toggle('night',v)
 $('#sunset').setAttribute('aria-pressed',v);$('#sunset').setAttribute('aria-label',v?'Вернуть день':'Включить ночник')
}
$('#sunset').onclick=()=>evening(!night)
function stopLabel(){
 put('#train span',playing?'Остановить поезд':'Запустить поезд')
 $('#train').setAttribute('aria-label',$('#train span').textContent)
 $('#train use').setAttribute('href',playing?'#pause':'#play')
}
function whistle(){
 try{
  sound??=new AudioContext()
  if(sound.state==='suspended')sound.resume()
  let t=sound.currentTime
  for(let off of [0,.28])for(let f of [493.88,622.25]){
   const wave=sound.createOscillator(),gain=sound.createGain()
   const dt=off?.38:.20
   wave.type='sine'
   wave.frequency.setValueAtTime(f*.91,t+off)
   wave.frequency.exponentialRampToValueAtTime(f,t+off+.06)
   wave.frequency.exponentialRampToValueAtTime(f*.96,t+off+dt)
   gain.gain.setValueAtTime(.0001,t+off)
   gain.gain.exponentialRampToValueAtTime(.039,t+off+.042)
   gain.gain.exponentialRampToValueAtTime(.0001,t+off+dt)
   wave.connect(gain);gain.connect(sound.destination)
   wave.start(t+off);wave.stop(t+off+dt+.01)
  }
 }catch{}
}
$('#whistle').onclick=()=>{whistle();if(!reduce.matches){burst=1;playing=true;stopLabel();wake()}}
$('#train').onclick=()=>{playing=!playing;stopLabel();wake()}
function wheels(){
 const cv=$('#rail2'),c=cv.getContext('2d')
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height)
 if(fun||amount<.94)return
 c.setTransform(cv.width,0,0,cv.width,0,0)
 c.globalAlpha=clamp((amount-.94)/.06)*clamp((fade-.76)/.24)
 train(c,railTime,0,1)
}
function renderRail(){
 const c=rail.getContext('2d')
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,rail.width,rail.height)
 c.setTransform(rail.width,0,0,rail.width,0,-rail.width*.5043)
 train(c,railTime,burst)
}
const actions=['игры','чтения','учёбы']
const activities=['Нажмите на макет, чтобы остановить или запустить поезд.','Два мягких кресла и стопка книг между ними.','За общим столом можно рисовать вдвоём.']
let mode=0
const wide=$('#wide'),depth=$('#long'),map=$('#map')
function choices(){
 return {width:+wide.value,depth:+depth.value,bed:sizes[size],layout,fun}
}
function displayPlan(){
 const data=choices()
 const free=data.depth-data.bed[1]*(layout?1:2)
 put('#outX',data.width+' см');put('#outY',data.depth+' см')
 map.setAttribute('aria-label','План детской. '+data.width+' на '+data.depth+' см. От края матраса до '+(layout?'стены':'второго матраса')+' '+free+' см.')
 select('mode',mode)
 map.hidden=!mode;$('.drawing').classList.toggle('measured',mode===1)
 sheet(map,data)
 const copy=$('#copyMap'),pen=copy.getContext('2d')
 pen.clearRect(0,0,copy.width,copy.height);pen.drawImage(map,0,0)
 put('#activity',layout?(mode?'На схеме показана идея. Для мебели ещё нужно снять мерки.':activities[fun]):'Выберите занятие. Кровати встанут в два яруса.')
 put('#clearance',free+' см '+(layout?'от матраса до стены':'между матрасами'))
}
function show(modeIndex){
 mode=modeIndex;displayPlan();wake()
}
for(const input of [wide,depth])input.oninput=()=>{mode=1;chosen=true;info()}
$$('[data-mode]').forEach(el=>el.onclick=()=>show(+el.dataset.mode))
$('#returnPlan').onclick=()=>{
 show(1);chosen=true
 $('.floor').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'})
}
$('#planPNG').onclick=()=>{
 const page=document.createElement('canvas')
 page.width=1230;page.height=1670;sheet(page,choices(),true)
 const a=document.createElement('a')
 a.download='plan-detskoy.png';a.href=page.toDataURL('image/png')
 document.body.append(a);a.click();a.remove()
}
function wishes(){
 const dims=sizes[size].join(' × ')
 const type=layout?'двухъярусную кровать':'две отдельные кровати'
 const add=layout?['железной дороги','уголка для чтения','рабочего стола на двоих'][fun]:'прохода между ними'
 return 'Здравствуйте! Хочу обсудить '+type+' в детскую '+wide.value+' × '+depth.value+' см. Планируем два матраса по '+dims+' см. Хотелось бы оставить место для '+add+'. Что ещё нужно уточнить для предварительного расчёта?'
}
function info(){
 select('stack',layout);select('fun',layout?fun:-1);select('size',size)
 const area=sizes[size][0]*sizes[size][1]/10000
 put('#area', (layout?'+':'')+(area*(layout?1:2)).toFixed(2).replace('.',',')+' м²')
 put('#what',layout?'освобождается под '+['игры','книги','стол'][fun]:'занимают два матраса на полу')
 displayPlan()
 put('#summary',layout?'Два яруса и место для '+actions[fun]:'Две отдельные кровати')
 put('#sub','Комната '+wide.value+' × '+depth.value+' см. Два матраса по '+sizes[size].join(' × ')+' см. '+(layout?['И место для железной дороги.','В уголке два кресла для чтения.','Рядом общий стол для занятий.'][fun]:'Между кроватями нужен проход.'))
 $('.sketch').textContent=layout?'Планировка в два яруса':'Планировка в один ярус'
 $('#lift').innerHTML=(layout?'Поставить рядом':'Поднять кровать')+' <svg style="rotate:'+(layout?90:-90)+'deg"><use href="#arr"/></svg>'
 plan.setAttribute('aria-label',layout?'Кровати в два яруса. '+activities[fun]:'Две кровати у противоположных стен')
 $('.head h2').innerHTML=layout?'Кто <span>наверху?</span>':'Кто <span>где спит?</span>'
 $('.head>p:not(.eyebrow)').textContent=layout?'Впишите имена для таблички на дверь. Они останутся на этом устройстве.':'У Мишки полоски красные, у Зайки синие. Впишите имена для таблички на дверь. Они останутся на этом устройстве.'
 $$('.names label span').forEach((el,i)=>el.firstChild.textContent=layout?['Верхний этаж','Нижний этаж'][i]:['Красное одеяло','Синее одеяло'][i])
 $('.portrait-art').classList.toggle('apart',!layout)
 $('.bright').alt=layout?'Мишка сверху, зайка внизу':'Герои макета на своих кроватях'
}
function flip(target=1,user=true){
 if(user)chosen=true
 layout=target
 transition={from:amount,to:layout,age:0,length:Math.max(.4,Math.abs(amount-layout)*1.22)}
 if(reduce.matches){amount=layout;transition=null}
 info();redo=true;wake()
}
function seePlan(){
 const b=$('.drawing').getBoundingClientRect()
 if(b.top<0||b.bottom>innerHeight*.95)$('.floor').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})
}
function setItem(n){
 mode=0
 if(layout&&n!==fun){prevItem=fun;fade=reduce.matches?1:0}
 fun=n
 if(!layout)flip(1)
 else{chosen=true;info();redo=true;wake()}
 seePlan()
}
$$('[data-stack]').forEach(el=>el.onclick=()=>flip(+el.dataset.stack))
$$('[data-size]').forEach(el=>el.onclick=()=>{size=+el.dataset.size;mode=1;chosen=true;info()})
$$('[data-fun]').forEach(el=>el.onclick=()=>setItem(+el.dataset.fun))
$('#lift').onclick=()=>{mode=0;flip(1-layout);seePlan()}
plan.onclick=()=>{if(layout&&fun===0){playing=!playing;stopLabel();wake()}else flip(1-layout)}
function switchLamp(v){
 cordOn=v
 $('.sleepy').classList.toggle('rest',v)
 $('#light use').setAttribute('href',v?'#sun':'#moon')
 put('#light span',v?'Включить свет':'Включить ночник')
 $('#cord').setAttribute('aria-pressed',v)
 $('#cord').setAttribute('aria-label',v?'Потянуть за шнур, включить свет':'Потянуть за шнур, включить ночник')
 if(!reduce.matches)$('#cord').animate([{translate:'0 0'},{translate:'0 22px',offset:.27},{translate:'0 -6px',offset:.65},{translate:'0 0'}],{duration:460})
}
$('#light').onclick=$('#cord').onclick=()=>switchLamp(!cordOn)
function label(){
 const [first,second]=names.map(n=>n.value.trim()||n.placeholder)
 put('#tagA',first);put('#tagB',second)
 plaque($('#plaque'),$('.names label img'),$$('.names label img')[1],first,second)
 txtStatus('')
}
const txtStatus=message=>put('#status',message)
names.forEach(el=>el.oninput=label)
$('#swap').onclick=()=>{
 const [one,two]=names.map(el=>el.value.trim()||el.placeholder)
 names[0].value=two;names[1].value=one;label()
}
let lastTap=-Infinity
function downloadSign(){
 label()
 let a=document.createElement('a')
 a.href=$('#plaque').toDataURL('image/png');a.download='detskaya.png'
 document.body.append(a);a.click();a.remove()
 txtStatus('Табличка готова к печати')
}
const downloadButton=$('#export')
// A fast horizontal drag may suppress the browser's subsequent emulated click.
downloadButton.onpointerup=e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||!downloadButton.contains(document.elementFromPoint(e.clientX,e.clientY)))return
 lastTap=performance.now();downloadSign()
}
downloadButton.onclick=e=>{
 if(e.detail&&performance.now()-lastTap<750)return
 downloadSign()
}
function rotate(){swing.style.transform='rotate('+tilt+'deg)'}
swing.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 hand={x:e.clientX,angle:tilt,last:e.clientX,time:e.timeStamp}
 swing.setPointerCapture(e.pointerId)
}
swing.onpointermove=e=>{
 if(!hand||!e.isPrimary)return
 tilt=Math.min(14,Math.max(-14,hand.angle+(hand.x-e.clientX)/swing.clientWidth*64))
 momentum=Math.max(-70,Math.min(70,(hand.last-e.clientX)/Math.max(e.timeStamp-hand.time,8)*90))
 hand.last=e.clientX;hand.time=e.timeStamp;rotate()
}
swing.onpointerup=swing.onpointercancel=swing.onlostpointercapture=e=>{
 if(!hand||!e.isPrimary)return
 if(Math.abs(hand.x-e.clientX)<4)momentum=60
 if(reduce.matches){momentum=0;tilt=0;rotate()}
 hand=null;wake()
}
let old=''
const request=$('#request')
function crm(){
 put('#crm','Сайт · Новая заявка · Детская\n'+request.value+'\nЗадача менеджера · Уточнить размеры комнаты и положение окна.')
}
$('#ask').onclick=()=>{
 const v=wishes()
 if(old!==v){old=v;request.value=v}
 crm();put('#copy','Скопировать текст');$('#brief').showModal();$('#brief').scrollTop=0
}
request.oninput=()=>{crm();put('#copy','Скопировать текст')}
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(request.value);put('#copy','Скопировано')}
 catch{request.focus();request.select();put('#copy','Текст выделен для копирования')}
}

const cover=$('.cover'),journey=$('.journey'),stage=$('.theatre'),box=$('#room3d')
const front=[$('.title'),$('header'),$('aside'),$('.base')]
const focus=[
 [-1.025,.71,.88,1.71,-.89,.235],
 [-.018,.646,1.79,1.75,-.31,.105],
 [.10,.766,.815,1.65,-.398,.162]
]
let look=[...focus[0]],light=0,angle=-.597,want=angle,cameraP=0,dirty=true,grab=null,shoot,discardClick=false
let viewW,viewH,small,stageW,stageH,startX,startY,trail
const mix=(a,b,t)=>a+(b-a)*t
const ease=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
function sizing(){
 viewW=cover.clientWidth;viewH=cover.clientHeight
 small=matchMedia('(max-width:780px),(max-aspect-ratio:9/10) and (max-width:1050px)').matches&&!(viewW>viewH&&viewH<=520)
 stageW=box.clientWidth;stageH=box.clientHeight
 startX=stage.offsetLeft;startY=stage.offsetTop
 trail=Math.max(1,journey.offsetHeight-viewH)
 dirty=true;wake()
}
const hideOrbit=()=>{$('#turn').hidden=true;box.classList.remove('live');shoot=null}
let daylightReady=false
function dayTexture(){
 if(!shoot||daylightReady)return
 shoot.day().then(()=>{daylightReady=true;dirty=true;wake()}).catch(hideOrbit)
}
$('#sunset').addEventListener('pointerenter',dayTexture)
function load(){
 if(reduce.matches||shoot)return
 import('./room.js').then(({build})=>build(box)).then(fn=>{
  if(!fn)return
  shoot=fn;dirty=true;if(!night)dayTexture();wake()
  box.querySelector('canvas').addEventListener('webglcontextlost',hideOrbit)
 }).catch(hideOrbit)
}
function drive(dt){
 const reduceMotion=reduce.matches
 const progress=clamp(-journey.getBoundingClientRect().top/trail*1.145)
 function follow(from,to,time){
  if(reduceMotion||Math.abs(to-from)<.00025)return to
  wake();return mix(from,to,1-Math.exp(-dt/time))
 }
 const p=cameraP=reduceMotion?Number(progress>=.5):follow(cameraP,progress,.067)
 light=follow(light,night||!daylightReady?0:1,.135)
 angle=follow(angle,want,grab?.032:.14)
 look=look.map((v,i)=>follow(v,focus[detail][i],.115))
 const center=ease(p,.025,.51),close=ease(p,.465,.95),out=ease(p,.01,.215),show=ease(p,.61,.925)
 const usable=shoot&&!reduceMotion
 if(dirty||drive.old!==p){
  drive.old=p
  for(const [i,item] of front.entries()){
   item.style.opacity=1-out;item.style.visibility=out===1?'hidden':''
   item.style.transform='translate3d('+(i===0?-out*44:0)+'px,'+(i===0?out*28:i===3?out*45:-out*40)+'px,0)'
   item.inert=out>.84
  }
  const main=$('#actual')
  main.inert=show<.47;main.style.opacity=show;main.style.visibility=show>0?'visible':'hidden'
  main.style.transform='translate3d(0,'+((1-show)*5)+'vh,0)'
  $('.far').style.transform='translateY('+p*35+'%)'
  $('.near').style.transform='translateY('+p*51+'%)'
  $('#stars').style.transform='translateY('+(-p*4)+'%)'
  const midX=mix(startX,viewW*.50,center)
  const x=mix(midX,viewW*(small?.793:.277),close),y=mix(mix(startY,viewH*.5,center),viewH*(small?.619:.50),close)
  const enlarge=Math.min(viewW*(small?.925:.72)/stageW,viewH*.893/stageH)
  const size=mix(mix(1,enlarge,center),small?Math.min(viewH*.158/stageH,viewW*.327/stageW):Math.min(viewH*.397/stageH,viewW*.405/stageW),close)
  stage.style.transform='translate3d('+(x-startX)+'px,'+(y-startY)+'px,0) scale('+size+')'
  stage.style.zIndex=small&&p>.58?6:''
  stage.style.setProperty('--border',small&&usable?9*close+'px':'0px')
  $('.pin2').style.transform=small?'translateY('+(-p*28)+'vh)':''
  $('.pin1').style.transform='translateY('+(-p*40)+'vh)'
  $('.luna').style.transform=small?'translateY('+(-p*27)+'vh)':''
  $('.fly').style.opacity=ease(p,.14,.33)*(1-ease(p,.565,.69))
  $('.fly').style.transform='translateY('+((.45-p)*85)+'px)'
  box.style.borderRadius=(small?close*50:0)+'%'
  stage.style.pointerEvents=p>.24?'none':'auto'
  $('#whistle').tabIndex=p>.24?-1:0
  $('#whistle').style.pointerEvents=p>.24?'none':''
  box.style.setProperty('--curve',(ease(p,.12,.47)*8+(small?42*close:0))+'%')
 }
 if(!usable||!(trainShown||p>0&&p<1||dirty))return
 const zoom=ease(p,.14,.56)
 const pose=[0,0,1.16,5.16,angle,.494].map((v,i)=>mix(mix(v,[-.105,.76,1.19,2.95,-.165,.151][i],zoom),look[i],close))
 const [x,y,z,span,yaw,pitch]=pose
 const key=pose.concat([stageW,stageH,light,close>.92?0:railTime]).join(',')
 if(drive.frame===key&&!dirty)return
 drive.frame=key;dirty=false
 try{
  shoot({w:stageW,h:stageH,dpr:Math.min(devicePixelRatio,1.85,1360/stageW),yaw,pitch,span,x,y,z,sun:light,s:railTime,burst})
  box.classList.add('live');$('#turn').hidden=false
 }catch{hideOrbit()}
}
function turn(a){want=Math.max(-1.19,Math.min(.086,a));wake()}
$$('[data-turn]').forEach(btn=>btn.onclick=()=>turn(want+Number(btn.dataset.turn)*.288))
stage.addEventListener('pointerdown',e=>{
 discardClick=false
 if(!e.isPrimary||e.button!==0||!shoot||cameraP>.24)return
 grab={x:e.clientX,from:angle,id:e.pointerId}
})
stage.addEventListener('pointermove',e=>{
 if(grab?.id!==e.pointerId)return
 const dx=e.clientX-grab.x
 if(!discardClick&&Math.abs(dx)<6)return
 stage.setPointerCapture(e.pointerId);discardClick=true
 turn(grab.from+dx/stageW*2.35)
})
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(e.pointerId===grab?.id)grab=null})
stage.addEventListener('click',e=>{if(e.detail&&discardClick){e.stopPropagation();discardClick=false}},true)
$('#turn').hidden=true
decorate();sizing();load()
window.addEventListener('scroll',wake,{passive:true})
new ResizeObserver(sizing).observe(cover)
reduce.addEventListener('change',()=>{if(reduce.matches){box.classList.remove('live');$('#turn').hidden=true}else if(!shoot)load();dirty=true;wake()})

function wake(){if(!moving&&!document.hidden)moving=requestAnimationFrame(tick)}
function tick(t){
 moving=0
 const dt=Math.max(.001,Math.min((t-last)/1000,.072))
 last=t
 if(trainReady&&playing&&((trainShown&&cameraP<.91)||(planShown&&amount>.94&&fun===0))){
  burst=Math.max(0,burst-dt*.72)
  railTime+=dt*(.678+burst*.8)
  if(trainShown&&(!shoot||reduce.matches))renderRail();wake()
 }
 drive(dt)
 if(planShown&&(redo||playing&&amount>.94&&fun===0))wheels()
 if(transition){
  transition.age+=dt
  const k=clamp(transition.age/transition.length)
  amount=transition.from+(transition.to-transition.from)*(k*k*(3-2*k))
  if(k===1)transition=null
  redo=true;wake()
 }
 if(fade<1){fade=clamp(fade+dt/.44);redo=true;wake()}
 if(stages&&redo){drawPlan(plan,amount,fun,fade,prevItem);redo=false}
 if(visible&&!hand&&(Math.abs(tilt)>.026||Math.abs(momentum)>.15)){
  momentum+=(-41*tilt-3.49*momentum)*dt;tilt+=momentum*dt;rotate();wake()
 }
}
const watch=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(e.target===box)trainShown=e.isIntersecting
  if(e.target===plan){planShown=e.isIntersecting;if(planShown)wheels()}
  if(e.target===swing){
   visible=e.isIntersecting
   if(visible&&!hasSwung&&!reduce.matches){tilt=-8;momentum=7;hasSwung=true;rotate()}
  }
  if(e.target===plan&&e.intersectionRatio>.55&&!planSeen){
   planSeen=true
   if(!chosen&&!reduce.matches)setTimeout(()=>{if(!chosen)flip(1,false)},440)
  }
 }
 wake()
},{threshold:[0,.01,.56]})
for(const el of [box,swing,plan])watch.observe(el)
reduce.addEventListener('change',()=>{playing=!reduce.matches;stopLabel();tilt=momentum=0;rotate();wake()})
document.addEventListener('visibilitychange',wake)
carriageReady.then(()=>{trainReady=true;renderRail();wake()}).catch(()=>{$('.railctl').hidden=true;$('#whistle').hidden=true})
const preparePlan=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 preparePlan.disconnect()
 stagesReady().then(()=>{stages=true;redo=true;wake()}).catch(()=>show(1))
 loadPlanCars().then(()=>{redo=true;wake()}).catch(()=>{})
},{rootMargin:'140% 0px'})
preparePlan.observe($('#beds'))
Promise.all([document.fonts.load('680 48px Pencil'),document.fonts.ready,...$$('.names img').map(el=>el.decode())]).then(label).catch(label)
document.fonts.ready.then(displayPlan)
info();stopLabel()
