import {train,carriageReady} from './railway.js'
import {drawPlan,stagesReady} from './plan.js'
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
let trainReady=false,trainShown=false,redo=true,cordOn=false,night=false
let hand=null,tilt=0,momentum=0,hasSwung=false,visible=false
let sound
function note(n){
 detail=(n+3)%3;select('detail',detail)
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
 night=v;$('.cover').classList.toggle('night',v)
 $('#sunset').setAttribute('aria-pressed',v);$('#sunset').setAttribute('aria-label',v?'Вернуть день':'Включить ночник')
}
$('#sunset').onclick=()=>evening(!night)
function stopLabel(){
 put('#train span',playing?'Остановить поезд':'Запустить поезд')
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
function wishes(){
 const dims=sizes[size].join(' × ')
 const type=layout?'двухъярусную кровать':'две отдельные кровати'
 const add=layout?['железной дороги','уголка для чтения','рабочего стола на двоих'][fun]:'прохода между ними'
 return 'Здравствуйте! Хочу обсудить '+type+' в детскую. Планируем два матраса по '+dims+' см. Хотелось бы оставить место для '+add+'. Какие размеры комнаты нужны для предварительного расчёта?'
}
function info(){
 select('stack',layout);select('fun',layout?fun:-1);select('size',size)
 const area=sizes[size][0]*sizes[size][1]/10000
 put('#area', (layout?'+':'')+(area*(layout?1:2)).toFixed(2).replace('.',',')+' м²')
 put('#what',layout?'остаётся для '+actions[fun]:'занимают два матраса на полу')
 put('#activity',layout?activities[fun]:'Выберите занятие. Кровати встанут в два яруса.')
 put('#summary',layout?'Два яруса и место для '+actions[fun]:'Две отдельные кровати')
 put('#sub','Два матраса по '+sizes[size].join(' × ')+' см. '+(layout?['И место для железной дороги.','В уголке два кресла для чтения.','Рядом общий стол для занятий.'][fun]:'Между кроватями нужен проход.'))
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
 const b=plan.getBoundingClientRect()
 if(b.top<0||b.bottom>innerHeight*.95)plan.scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'})
}
function setItem(n){
 if(layout&&n!==fun){prevItem=fun;fade=reduce.matches?1:0}
 fun=n
 if(!layout)flip(1)
 else{chosen=true;info();redo=true;wake()}
 seePlan()
}
$$('[data-stack]').forEach(el=>el.onclick=()=>flip(+el.dataset.stack))
$$('[data-size]').forEach(el=>el.onclick=()=>{size=+el.dataset.size;info()})
$$('[data-fun]').forEach(el=>el.onclick=()=>setItem(+el.dataset.fun))
$('#lift').onclick=()=>{flip(1-layout);seePlan()}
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
function wake(){if(!moving&&!document.hidden)moving=requestAnimationFrame(tick)}
function tick(t){
 moving=0
 const dt=Math.max(.001,Math.min((t-last)/1000,.04))
 last=t
 if(trainReady&&playing&&(trainShown||(planShown&&amount>.94&&fun===0))){
  burst=Math.max(0,burst-dt*.72)
  railTime+=dt*(.678+burst*.8)
  if(trainShown)renderRail();wake()
 }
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
  if(e.target===rail)trainShown=e.isIntersecting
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
for(const el of [rail,swing,plan])watch.observe(el)
reduce.addEventListener('change',()=>{playing=!reduce.matches;stopLabel();tilt=momentum=0;rotate();wake()})
document.addEventListener('visibilitychange',wake)
carriageReady.then(()=>{trainReady=true;renderRail();wake()}).catch(()=>{$('.railctl').hidden=true;$('#whistle').hidden=true})
stagesReady.then(()=>{stages=true;redo=true;wake()}).catch(()=>{plan.style.background='center / contain no-repeat url(img/stack.webp)'})
Promise.all([document.fonts.load('680 48px Pencil'),document.fonts.ready,...$$('.names img').map(el=>el.decode())]).then(label).catch(label)
info();stopLabel()
