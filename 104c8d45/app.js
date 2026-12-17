const brand='Антураж · Красноярск',tel='+7 908 212-93-80',kind='a'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function stage(selector,paint){
 const host=$(selector),pin=host.firstElementChild
 let frame=0,last=-1
 const update=()=>{frame=0;let r=host.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-pin.offsetHeight));if(p!==last){last=p;paint(p,pin.clientWidth,pin.clientHeight)}}
 const tick=()=>{if(!frame)frame=requestAnimationFrame(update)},reset=()=>{last=-1;tick()}
 new ResizeObserver(reset).observe(pin);addEventListener('scroll',tick,{passive:true});addEventListener('resize',reset);reset()
 return {reset,seek(p){scrollTo({top:host.getBoundingClientRect().top+scrollY+(host.offsetHeight-pin.offsetHeight)*p,behavior:reduced?'instant':'smooth'})}}
}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
}
function scene(selector,render,fail){
 const cv=$(selector)
 let studio
 const redraw=()=>{if(studio)render(studio)}
 function fallback(){studio=null;document.body.classList.add('still');fail?.()}
 cv.addEventListener('webglcontextlost',fallback)
 if(cv.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'}))import('./studio.js?v=2').then(m=>{studio=m.studio(cv);redraw()}).catch(fallback)
 else queueMicrotask(fallback)
 new ResizeObserver(redraw).observe(cv)
 return redraw
}
function refresh(){
 all('input[type=range][data-unit]').forEach(r=>$('#'+r.id+'Out').value=r.value+r.dataset.unit)
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
$('#note').oninput=refresh
all('dialog').forEach(d=>{$('.x',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>d.getBoundingClientRect().left&&e.clientX<d.getBoundingClientRect().right&&e.clientY>d.getBoundingClientRect().top&&e.clientY<d.getBoundingClientRect().bottom))d.close()})})
all('.view').forEach(b=>b.onclick=()=>{let img=$('img',b);$('#zoom img').src=img.src;$('#zoom img').alt=img.alt;$('#zoom p').textContent=img.alt;$('#zoom').showModal()})
all('.inquire').forEach(b=>b.onclick=()=>{refresh();$('#request').showModal();$('#request').scrollTop=0})
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText($('#text').value);ok=true}catch{$('#text').select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Текст скопирован ✓':'Выделите и скопируйте текст'
}
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((t,i)=>{
 const col=make('div',t);col.append(make('p',['Анна · Сайт\nКухня, 3 м','Сергей · ВК\nШкаф, 2 м','Лена · Чат\nТумба под ТВ','Иван · WhatsApp\nСпальня','Вера · Сайт\nШкаф в детскую'][i]));board.append(col)
})
function validate(x){
 const ok=/^[+()0-9 -]+$/.test(x.value)&&/^[78]?\d{10}$/.test(x.value.replace(/\D/g,''))
 x.setCustomValidity(ok?'':'Введите 10 цифр или 11 с семёркой или восьмёркой');x.oninput=()=>x.setCustomValidity('')
 return x.reportValidity()
}
function record(details){
 const c=board.firstElementChild;c.insertBefore(make('p',details+'\n'+$('#text').value+'\nЗадача · перезвонить'),$('p',c))
 $('dialog[open]').close();$('#crm').showModal();board.scrollLeft=0
}
$('#example').onsubmit=e=>{e.preventDefault();const f=e.target.elements;if(validate(f.phone))record(f.person.value+' · Сайт\n'+f.phone.value)}
let answers=[]
const qs=['Что хотите заказать?','Какие у вас размеры?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобен замер?','Как вас зовут?','Какой телефон указать для примера?']
const input=$('#answer')
function ask(){
 $('#question').textContent=qs[answers.length];$('#talk button').textContent=answers.length===6?'Посмотреть в демо':'Дальше'
 input.type=answers.length===6?'tel':'text';input.value='';input.setCustomValidity('');input.focus()
}
$('#chat').onclick=()=>{$('#bot').showModal();ask()}
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!input.value.trim()||answers.length===6&&!validate(input))return
 $('#thread').append(make('p',qs[answers.length]+'\n'+input.value));$('#thread').scrollTop=1e5;answers.push(input.value.trim())
 if(answers.length<7)return ask()
 record(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]);answers=[];$('#thread').replaceChildren()
}
const obstacles=all('main button,main a,main input,main p,main h2,main label,main small,main figcaption,footer a,header a')
let queued=false
function chatPos(){if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false;const r=$('#chat').getBoundingClientRect()
 $('#chat').classList.toggle('away',obstacles.some(el=>{if(el.closest('[inert]'))return false;let b=el.getBoundingClientRect();return b.right>r.left-3&&b.left<r.right&&b.bottom>r.top-4&&b.top<r.bottom+4}))
})}
addEventListener('scroll',chatPos,{passive:true});addEventListener('resize',chatPos);chatPos()
function fit(g,im,x,y,w,h,contain=false){
 const a=im.naturalWidth||im.width,b=im.naturalHeight||im.height
 if(!a||!b)return
 const k=(contain?Math.min:Math.max)(w/a,h/b)
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(im,x+(w-k*a)/2,y+(h-k*b)/2,k*a,k*b);g.restore()
}
function txt(g,text,x,y,size,color,max=1420){g.fillStyle=color;g.font='600 '+size+'px M';g.fillText(text,x,y,max)}
$('#save').onclick=async()=>{
 const cv=make('canvas');cv.width=1600;cv.height=1320
 const g=cv.getContext('2d')
 await Promise.all(all('main img:not([loading=lazy])').map(i=>i.decode().catch(()=>{})))
 await poster(g)
 const a=make('a');a.download=brand+'.jpg';a.href=cv.toDataURL('image/jpeg',.94);a.click()
}



// The play button and the scrollbar address the same 15-second sequence.
const host=$('#span'),cinema=$('#cinema'),pin=$('.pin'),filmUI=$('.filmUI')
let renderTour,preparing=0,lastPosition=-1,rolling=false,autoFrame=0,direct=false
const cover=$('.hero'),cuts=all('.cuts img'),playButton=$('#playing')
const stopMotion=()=>{rolling=false;cancelAnimationFrame(autoFrame);transportIcon()}
function transportIcon(){
 playButton.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="'+(rolling?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 4v16l14-8z')+'"/></svg>'
 playButton.setAttribute('aria-label',rolling?'Поставить на паузу':'Воспроизвести')
}
function prepare(){
 if(preparing)return
 preparing=1
 import('./studio.js?v=2').then(m=>{
  if(document.body.classList.contains('still'))return
  renderTour=m.studio(cinema)
  paintTour(Math.max(0,lastPosition),true)
 }).catch(()=>{renderTour=null;paintTour(Math.max(0,lastPosition),true)})
}
cinema.addEventListener('webglcontextlost',()=>{renderTour=null;paintTour(Math.max(0,lastPosition),true)})
function paintTour(p,force=false){
 if(lastPosition===p&&!force)return
 lastPosition=p
 if(p>0&&p<.88)prepare()
 const rp=reduced&&!rolling&&!direct?Math.round(p*5)/5:p
 const intro=1-ease(p,.005,.075)
 alpha($('.title'),intro);alpha($('.legend'),intro);alpha(filmUI,1-intro)
 const last=ease(rp,.879,.94),real=ease(rp,.756,.81)
 const moving=ease(rp,.055,.14)
 const at=rp<.29?0:rp<.47?1:rp<.757?2:rp<.895?3:4
 const show=renderTour?moving:0
 if(show>0&&real<1)renderTour({wall:4300,run:4300,left:0,vit:820,side:405,room:3075,count:4,screen:1390,fits:true,slot:1,reveal:ease(rp,.54,.67)-.018*ease(rp,.52,.536)*(1-ease(rp,.536,.55)),reel:rp})
 cinema.style.opacity=show
 cuts[0].style.opacity=renderTour?0:moving
 cuts[1].style.opacity=real
 cuts[2].style.opacity=last

 const caption=$('#caption')
 $('h2',caption).textContent=['За стеклом','32 мм','Одно касание','Внутри','4,30 м'][at]
 $('p',caption).textContent=['Наталья выбрала витрину без подсветки. На стекле играет дневной свет.','Толщина столешницы и боковин в декоре «Дуб Солсбери».','Ящик открывается от нажатия на фасад. Ручки здесь не нужны.','Так устроены ящики в готовой тумбе.','Гостиная Натальи и Евгения после установки.'][at]
 caption.style.opacity=(1-intro)*Math.min(...[.29,.47,.757,.895].map(n=>ease(Math.abs(rp-n),0,.022)))
 if(!renderTour&&at===0){
  $('h2',caption).textContent='Дуб Солсбери'
  $('p',caption).textContent='Рисунок дерева продолжается на торце столешницы.'
 }
 if(!renderTour&&at===2)cuts[1].style.opacity=1
 $('#origin').textContent=at<3&&(renderTour||rp<.1)?'Визуализация':'Фото проекта'
 $('#clock').value='0:'+String(Math.floor(15*p+.035)).padStart(2,'0')
 $('#seek').value=Math.round(p*1500);$('#seek').style.setProperty('--pos',p*100+'%')
}
const spanLength=()=>Math.max(1,host.offsetHeight-pin.offsetHeight)
const progress=()=>clamp(-host.getBoundingClientRect().top/spanLength())
function seekFilm(p){
 window.scrollTo({top:host.offsetTop+p*spanLength(),behavior:'instant'})
 paintTour(p)
}
function runFilm(){
 if(rolling){stopMotion();return}
 prepare()
 let p=progress();if(p>.995)p=0
 rolling=true;transportIcon()
 const since=performance.now()-p*15000
 const step=now=>{
  if(!rolling)return
  const p=clamp((now-since)/15000)
  seekFilm(p)
  if(p<1)autoFrame=requestAnimationFrame(step)
  else stopMotion()
 }
 autoFrame=requestAnimationFrame(step)
}
$('#travel').onclick=runFilm;playButton.onclick=runFilm
$('#rewind').onclick=()=>{stopMotion();seekFilm(0);scrollTo({top:0,behavior:'instant'})}
$('#seek').oninput=()=>{stopMotion();direct=true;seekFilm(v('#seek')/1500)}
for(const ev of ['wheel','touchstart','keydown','pointerdown'])addEventListener(ev,e=>{
 if(!e.target.closest?.('#playing,#travel,#seek')){direct=false;if(rolling)stopMotion()}
},{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopMotion()})
let tick=0
function scrollFilm(){if(!tick&&!rolling)tick=requestAnimationFrame(()=>{tick=0;if(!rolling)paintTour(progress())})}
addEventListener('scroll',scrollFilm,{passive:true})
new ResizeObserver(()=>paintTour(progress(),true)).observe(pin)
transportIcon();paintTour(progress())
const points=all('.point'),picks=all('.pick button'),slides=all('.spot>.view,.spot>.loupe')
let detail=1
function detailView(i){
 detail=i
 points.forEach((b,j)=>press(b,j===i))
 picks.forEach((b,j)=>press(b,j===i))
 slides.forEach((b,j)=>b.hidden=i!==j)
 $('#focusTitle').textContent=['Стекло без подсветки','Дуб Солсбери','Soft-Push','От входа'][i]
 $('#focusText').textContent=['Узкие чёрные профили поддерживают стекло. За ним видны и полки, и узор стены.','Ореховый оттенок столешницы продолжается на боковинах. Светло-серые фасады Intermat оставили матовыми.','У ящиков и петель фурнитура Talisman. Чтобы открыть ящик, достаточно нажать на фасад. Доводчик смягчает последние сантиметры хода.','С этой точки видна ступенька на столешнице. Она делит длинный ряд на две части.'][i]
 $('.magnify').hidden=i!==1
 $('#swap').textContent=i===3?'К открытым ящикам':'Вид от входа'
 if(!reduced)slides[i].animate([{opacity:.55},{opacity:1}],{duration:340})
}
points.forEach((b,i)=>b.onclick=()=>{detailView(i);if(innerWidth<=920)$('.pick').scrollIntoView({block:'start'})})
picks.forEach((b,i)=>b.onclick=()=>detailView(i))
$('#swap').onclick=()=>detailView(detail===3?2:3)
detailView(1)
function school(i){
 all('.areas button').forEach((b,j)=>press(b,i===j))
 all('.classroom .view').forEach((b,j)=>{b.hidden=i!==j;if(i===j&&!reduced)b.animate([{opacity:.45},{opacity:1}],{duration:410})})
}
all('.areas button').forEach((b,i)=>b.onclick=()=>school(i))
school(0)


const canvas=$('#figure'),paper=$('#drawing'),handles=all('.handle'),diagonals=[43,55,65,75]
let left=0,right=0,glass=true,tv=55,slot=-1,reveal=0,mode=0,along=0,close=0,yaw=-.22,anim=()=>{},engine,shape
const width=()=>v('#wall')-left-right
// All dimensions are in millimetres, including the 16:9 panel (without bezel).
function layout(){
 const wall=v('#wall'),run=width(),screen=Math.round(tv*25.4*16/Math.sqrt(337))
 const vit=glass?(run>=3480?820:Math.min(450,Math.round(run*.21))):0,side=run-vit-screen>=640?405:0
 const room=run-vit-side,count=Math.max(2,Math.round((run-side-(vit>600?370:0))/804))
 slot=Math.min(slot,count-1)
 shape={wall,run,left,vit,side,room,count,screen,fits:screen<=room}
}
function diagram(){
 const g=paper.getContext('2d'),{wall,run,left,vit,side,room,count,screen,fits}=shape
 const H=paper.height=paper.clientWidth?Math.round(1450*paper.clientHeight/paper.clientWidth):840
 const k=Math.min(1290/wall,(H*.69)/2080)
 g.fillStyle='#efe5d6';g.fillRect(0,0,1450,H)
 g.save();g.translate(725-wall*k/2,H*.49+906*k);g.scale(k,k)
 g.lineWidth=2/k;g.strokeStyle='#65402b'
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h)}
 rect(0,-2080,wall,2080,'#e3d3bd')
 g.translate(left,0)
 if(fits)rect(vit+(room-screen)/2,-1190-screen*.281,screen,screen*.5625,'#3f403e')
 rect(0,-441,run,441,'#835336')
 if(vit){
  rect(0,-1900,vit,1459,'#736d61')
  for(let i=1;i<4;i++)rect(0,-1900+i*365,vit,6,'#fff4d9')
 }
 if(side)rect(run-side,-1480,side,1480,'#f6efe0')
 for(let j=0;j<count;j++){
  const m=(run-side)/count,x=m*j,d=j===slot?158*reveal:0
  if(d)rect(x+4,-406,m-8,367,'#4e3426')
  rect(x+4,-406+d,m-8,367,'#faf4e9')
 }
 g.restore()
 paper.onclick=e=>toggle(Math.floor(((e.offsetX/paper.clientWidth*1450-725)/k+wall/2-left)/(run-side)*count))
}
const draw=scene('#figure',r=>{const ready=!engine;engine=r;if(ready){photoControls();preparePhoto()};r({...shape,along,close,yaw,slot,reveal})},()=>{
 engine=null;$('#rotateNote').textContent='Сдвиньте края линейки для отступов. Нажмите на ящик, чтобы открыть его.';photoControls();preparePhoto();$('#legend').textContent='Схема · Размеры примерные';diagram()
})
function update(){
 if(document.body.classList.contains('still'))diagram()
 else draw()
}
new ResizeObserver(()=>{if(document.body.classList.contains('still'))diagram()}).observe(paper)
function frame(next,j=-1){
 anim()
 const track=along,zoom=close,old=reveal,turn=yaw,was=slot
 mode=next
 if(next===2)slot=j
 press($('#whole'),next===0);press($('#grain'),next===1);press($('#drawer'),next===2)
 $('#drawer').textContent=next===2?'Закрыть ящик':'Открыть ящик'
 anim=transition(.89,p=>{
  along=mix(track,+(next===1),p);close=mix(zoom,+(next===2),p);yaw=mix(turn,-.22,p)
  reveal=mix(was===slot?old:0,next===2?1:0,ease(p,.08,.92))
  update()
 },()=>{if(mode!==2)slot=-1;preparePhoto()})
}
function toggle(j){j=Math.max(0,Math.min(shape.count-1,j));frame(mode===2&&slot===j?0:2,j)}
$('#drawer').onclick=()=>toggle(mode===2?slot:Math.floor((shape.count-1)/2))
$('#grain').onclick=()=>frame(1);$('#whole').onclick=()=>frame(0)
let start
canvas.onpointerdown=e=>{start=[e.clientX,e.clientY,yaw];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
 if(!start||!canvas.hasPointerCapture(e.pointerId)||Math.abs(start[0]-e.clientX)<5)return
 yaw=Math.max(-.84,Math.min(.84,start[2]+(start[0]-e.clientX)/canvas.clientWidth*2.6));draw()
}
canvas.onpointerup=e=>{
 if(!start)return
 const hit=Math.hypot(start[0]-e.clientX,start[1]-e.clientY)<6;start=null
 if(hit&&engine){const n=engine.pick(e);if(n>=0)toggle(n);else if(mode)frame(0)}
}
canvas.onpointercancel=()=>{start=null}
handles.forEach((b,i)=>{
 function set(val){
 const n=Math.max(0,Math.min(v('#wall')-1500-(i?left:right),Math.round(val/25)*25))
 if(i)right=n;else left=n;refresh()
 }
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(mode)frame(0)}
 b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return
 const r=$('.track').getBoundingClientRect(),t=(e.clientX-r.left)/r.width
 set(v('#wall')*(i?1-t:t))}
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();set((i?right:left)+(e.key==='ArrowLeft'?-25:25)*(i?-1:1))}
})
$('#wall').oninput=()=>{if(mode)frame(0);const max=v('#wall')-1500;left=Math.min(left,max);right=Math.min(right,max-left);refresh()}
$('#reset').onclick=()=>{left=right=0;frame(0);refresh()}
$('#glass').onclick=()=>{glass=!glass;if(mode)frame(0);refresh()}
all('.tele button').forEach((el,i)=>el.onclick=()=>{tv=diagonals[i];if(mode)frame(0);refresh()})
function sync(){
 const prevWall=shape?.wall
 layout()
 if(prevWall!==shape.wall&&roomSize()[0]&&currentSample())home()
 const {wall,run,room,screen,fits,count}=shape
 press($('#glass'),glass)
 all('.tele button').forEach((b,i)=>press(b,diagonals[i]===tv))
 $('.spanline').style.left=100*left/wall+'%';$('.spanline').style.width=100*run/wall+'%'
 $('#wall').style.setProperty('--pos',100*(wall-1800)/4600+'%')
 $('#mywidth').textContent=run+' мм'
 $('#from').textContent='Слева '+left+' мм';$('#to').textContent='Справа '+right+' мм'
 handles.forEach((b,i)=>b.setAttribute('aria-label','Сдвинуть '+(i?'правый':'левый')+' край, отступ '+(i?right:left)+' мм'))
 $('#order').textContent=(glass?'С витриной':'Без витрины')+', '+run+' мм'
 $('#clearance').textContent=fits?'Экран '+tv+'″ без рамки займёт около '+screen+' мм. По бокам останется по '+Math.floor((room-screen)/2)+' мм.':'Для экрана '+tv+'″ не хватает '+(screen-room)+' мм. '+(glass&&screen<=run?'Попробуйте убрать витрину.':'Выберите диагональ поменьше или удлините тумбу.')
 $('#measurements').textContent='Стена '+wall+' мм'+(left||right?', отступы слева '+left+' мм и справа '+right+' мм.':', тумба от стены до стены.')+' ТВ '+tv+'″. В эскизе '+count+(count<5?' ящика.':' ящиков.')
 elevation();photoControls();preparePhoto();update()
}
function message(){return 'Здравствуйте! Хочу тумбу длиной '+width()+' мм '+(glass?'с витриной слева.':'без витрины.')+' '+$('#measurements').textContent+(shape.fits?' Уточните, пожалуйста, размеры и стоимость.':' По эскизу экран не помещается. Можно изменить компоновку?')}

// The file, the artwork and the export live only in this page.
const stagePhoto=$('#montage'),finished=make('canvas'),art=make('canvas'),baseLine=$('.baseLine')
const sampleWall=$('#sampleWall'),fileInput=$('#loadRoom')
let room=sampleWall,anchors,markers=true,empty=false,photoKey='',pendingPhoto=0,pendingFrame=0
const currentSample=()=>room===sampleWall
function roomSize(){return [room.naturalWidth||room.width,room.naturalHeight||room.height]}
function home(){
 const [w,h]=roomSize()
 const span=Math.min(.79,.71*h/w*shape.wall/2240)
 const c=.5
 anchors=[[c-span/2,.779],[c+span/2,.779]]
}
const divider=$('#divider'),comparison=$('#comparison'),bare=$('#bare')
let compare=true,lastRoom,portion=.38
function divide(n){
 portion=clamp(n)
 comparison.style.setProperty('--split',portion*100+'%')
 divider.setAttribute('aria-valuenow',Math.round(portion*100))
}
divider.onpointerdown=e=>divider.setPointerCapture(e.pointerId)
divider.onpointermove=e=>{
 if(!divider.hasPointerCapture(e.pointerId))return
 const b=stagePhoto.getBoundingClientRect()
 divide((e.clientX-b.left)/b.width)
}
divider.onkeydown=e=>{
 const n={ArrowLeft:portion-.025,ArrowDown:portion-.025,ArrowRight:portion+.025,ArrowUp:portion+.025,Home:0,End:1}[e.key]
 if(n!=null){e.preventDefault();divide(n)}
}
$('#compare').onclick=()=>{empty=false;compare=!compare;markers=false;divide(.38);photoControls();proof()}
function linePos(){
 if(!anchors)return
 const dx=(anchors[1][0]-anchors[0][0])*stagePhoto.clientWidth,dy=(anchors[1][1]-anchors[0][1])*stagePhoto.clientHeight
 baseLine.style.left=anchors[0][0]*100+'%'
 baseLine.style.top=anchors[0][1]*100+'%'
 baseLine.style.transform='rotate('+Math.atan2(dy,dx)+'rad)'
 baseLine.style.width=Math.hypot(dx,dy)+'px'
 baseLine.hidden=!markers||empty||compare
}
new ResizeObserver(linePos).observe(stagePhoto)
function sizePhoto(){
 const [w,h]=roomSize()
 if(!w||!h)return
 $('#frame').style.width='min(100%,'+(w/h*(innerHeight<=520?81:innerWidth<=920?41:70))+'svh)'
 linePos()
}
addEventListener('resize',sizePhoto)
function proof(){
 if(!roomSize()[0]||!art.width||!anchors)return
 const g=finished.getContext('2d'),[w,h]=roomSize()
 const k=Math.min(1680/w,1820/h)
 const width=Math.round(k*w),height=Math.round(k*h)
 if(finished.width!==width||finished.height!==height){
  finished.width=stagePhoto.width=width;finished.height=stagePhoto.height=height
 }
 const x=anchors[0][0]*width,y=anchors[0][1]*height
 const dx=anchors[1][0]*width-x,dy=anchors[1][1]*height-y,unit=Math.hypot(dx,dy)/shape.wall
 const clipped=Math.min(y,y+dy)<unit*(shape.vit>600?2010:1940)
 $('#tip').classList.toggle('clip',clipped)
 $('#tip').textContent=compare?'Сдвиньте линию на фото, чтобы сравнить комнату с тумбой и без неё.':clipped?'Верх может выйти за край фото. Опустите метки или выберите снимок издалека.':'Потяните метки к углам стены. Размеры ориентировочные.'
 if(lastRoom!==room){
  bare.width=width;bare.height=height
  bare.getContext('2d').drawImage(room,0,0,width,height)
  lastRoom=room
 }
 g.drawImage(bare,0,0)
 g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx))
 g.drawImage(art,-270*unit,-2480*unit,(shape.wall+540)*unit,2760*unit)
 g.restore()
 const show=stagePhoto.getContext('2d')
 show.drawImage(empty?room:finished,0,0,width,height)
 sizePhoto()
}
function flatOverlay(){
 art.width=1370;art.height=Math.round(art.width*2760/(shape.wall+540))
 elevation(art,true)
}
function preparePhoto(now=false){
 clearTimeout(pendingPhoto)
 const go=()=>{
  const key=[shape.wall,left,right,tv,glass,mode===2?slot:-1,!!engine,currentSample()].join()
  if(key!==photoKey){
   if(engine){
    engine({...shape,photo:true,neutral:!currentSample(),slot:mode===2?slot:-1,reveal:mode===2?1:0})
    art.width=canvas.width;art.height=canvas.height
    art.getContext('2d').drawImage(canvas,0,0)
    draw()
   }else flatOverlay()
   photoKey=key
  }
  if(!anchors&&roomSize()[0])home()
  proof()
 }
 if(now)go();else pendingPhoto=setTimeout(go,90)
}
function photoControls(){
 $('#roomWidth').value=shape.wall
 $('#length').max=shape.wall;$('#length').value=width()
 $('#offset').max=shape.wall-width();$('#offset').disabled=shape.wall===width();$('#offset').value=left
 for(const n of ['length','roomWidth','offset']){
  const r=$('#'+n)
  $('#'+n+'Out').value=r.value+' мм'
  r.style.setProperty('--pos',100*(r.value-r.min)/Math.max(1,r.max-r.min)+'%')
 }
 comparison.hidden=!compare||empty
 $('#compare').textContent=compare?'С мебелью':'До и после'
 $('#pins').textContent=markers&&!compare?'Скрыть метки':'Показать метки'
 $('#seeWall').textContent=empty?'С мебелью':'Без мебели'
 $('#forget').hidden=room===sampleWall
 $('#roomLabel').textContent=(room===sampleWall?'Пример':'Моё фото')+(engine?' · 3D':' · Схема')
 $('#warning').textContent=shape.fits?'':$('#clearance').textContent
}
function edited(){
 empty=false;compare=false
 if(mode)frame(0)
 refresh()
}
$('#roomWidth').oninput=e=>{
 const before=width(),last=shape.wall
 $('#wall').value=e.target.value
 const extra=v('#wall')-Math.min(v('#wall'),before===last?v('#wall'):before)
 left=Math.min(extra,left);right=extra-left
 edited()
}
$('#length').oninput=e=>{const extra=shape.wall-Number(e.target.value);left=Math.min(left,extra);right=extra-left;edited()}
$('#offset').oninput=e=>{const extra=shape.wall-width();left=Number(e.target.value);right=extra-left;edited()}
$('#seeWall').onclick=()=>{compare=false;empty=!empty;photoControls();proof()}
$('#restart').onclick=()=>{home();compare=false;empty=false;markers=true;photoControls();proof()}
$('#pins').onclick=()=>{if(empty||compare){compare=false;empty=false;markers=true}else markers=!markers;photoControls();proof()}
all('.corner').forEach((b,i)=>{
 function move(x,y){
  const gap=.17
  const alt=anchors[1-i]
  x=i?Math.min(.975,Math.max(alt[0]+gap,x)):Math.max(.025,Math.min(alt[0]-gap,x))
  anchors[i]=[x,Math.min(.954,Math.max(.13,y))]
  if(!pendingFrame)pendingFrame=requestAnimationFrame(()=>{pendingFrame=0;proof()})
 }
 b.onpointerdown=e=>b.setPointerCapture(e.pointerId)
 b.onpointermove=e=>{
  if(!b.hasPointerCapture(e.pointerId))return
  const r=stagePhoto.getBoundingClientRect()
  move((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 b.onkeydown=e=>{
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  move(anchors[i][0]+.01*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),anchors[i][1]+.01*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
 }
})
let loadID=0
function roomImage(im){
 room=im;empty=false;markers=true;compare=currentSample();divide(.38);home();photoControls();preparePhoto(true)
}
sampleWall.addEventListener('load',()=>{if(room===sampleWall)roomImage(sampleWall)})
$('#forget').onclick=()=>{loadID++;fileInput.value='';$('#error').textContent='';roomImage(sampleWall)}
$('#photoPick').onclick=()=>fileInput.click()
fileInput.onchange=async()=>{
 const file=fileInput.files[0];if(!file)return
 const n=++loadID
 $('#error').textContent=''
 if(file.size>30000000||!/^image\/(jpeg|png|webp|avif|heic|heif|bmp|gif)$/.test(file.type)){
  $('#error').textContent='Выберите снимок JPG, PNG или WebP до 30 МБ.';fileInput.value='';return
 }
 const ref=URL.createObjectURL(file)
 try{
  const im=new Image();im.src=ref;await im.decode()
  if(n!==loadID)return
  const c=make('canvas'),k=Math.min(1,2048/Math.max(im.naturalHeight,im.naturalWidth))
  c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k)
  if(c.height<45||c.width<45||c.height/c.width>4||c.width/c.height>5)throw new Error('proportions')
  c.getContext('2d').drawImage(im,0,0,c.width,c.height)
  roomImage(c)
 }catch{if(n===loadID)$('#error').textContent='Не удалось открыть снимок. Попробуйте другое фото JPG или PNG.'}
 finally{URL.revokeObjectURL(ref);fileInput.value=''}
}
// A dimensioned front elevation. Use the same clear spans as the 3D assembly.
const plan=$('#elevation')
function elevation(surface=plan,overlay=false){
 const g=surface.getContext('2d')
 const {wall,run,vit,side,room,screen,fits,count,left}=shape
 const k=Math.min(1280/wall,570/2160),x0=736-wall*k/2,x=x0+left*k,base=737
 const ink='#503b2d',copper='#924529',oak='#c59d75',sheet='#f7f2e8'
 const start=vit>600?370:0,len=run-side
 const px=u=>x+u*k,py=v=>base-v*k
 function line(x1,y1,x2,y2,c=ink,w=2){
  g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function module(u,v,a,b,fill,w=2.3){
  g.fillStyle=fill;g.strokeStyle=ink;g.lineWidth=w
  g.fillRect(px(u),py(v+b),a*k,b*k);g.strokeRect(px(u),py(v+b),a*k,b*k)
 }
 function label(t,u,v,pt=45,c=copper){
  g.font='600 '+pt+'px M';g.fillStyle=c;g.textAlign='center';g.fillText(t,u,v)
 }
 function dim(from,to,y,t){
  line(from,y,to,y,copper,2.1)
  for(const u of [from,to]){
   line(u,y-20,u,y+22,copper,1.8);line(u-10,y+10,u+10,y-10,copper,3.8)
  }
  label(t,(from+to)/2,y-20)
 }
 if(overlay){
  const u=surface.width/(wall+540)/k
  g.save();g.translate((270+left)*k*u-x*u,2480*k*u-base*u);g.scale(u,u)
 }else{
 g.fillStyle=sheet;g.fillRect(0,0,1472,936)
 for(let u=16;u<1472;u+=40)line(u,0,u,936,'#87613e16',1)
 for(let v=8;v<936;v+=40)line(0,v,1472,v,'#87613e16',1)
 for(const u of [x0,1472-x0]){
  line(u,108,u,base+10,'#7c634d',2.2)
  const dir=u>736?1:-1
  for(let j=196;j<base-4;j+=18)line(u,j,u+dir*22,j-18,'#8a6c58',1.2)
 }
 dim(x0,1472-x0,122,'Стена  '+wall+' мм')
 }
 const mid=vit+room/2
 const panel=Math.min(room*.95,Math.max(screen+540,Math.min(2580,run*.615)))
 module(mid-panel/2,355,panel,1790,'#ede3d2',1.8)
 g.save();g.beginPath();g.rect(px(mid-panel/2),py(2145),panel*k,1790*k);g.clip()
 for(let n=-6;n<=6;n++)for(const turn of [-1,1])line(px(mid+n*820),py(1250),px(mid+n*820+turn*1500),py(2750),'#97745566',1.9)
 g.restore()
 if(fits){
  module(mid-screen/2,1210-screen*.28125,screen,screen*.5625,'#4e4941',3)
  if(!overlay)label(tv+'″',px(mid),py(1210)+18,54,sheet)
 }else if(!overlay)label('ТВ не входит',px(mid),py(1210)+16,39)
 module(0,0,len,431,oak)
 if(start){module(0,0,start,1940,oak);module(18,42,start-36,1869,sheet)}
 if(vit){
  module(start,431,vit-start,1476,oak)
  module(start+23,447,vit-start-46,1444,'#aea898')
  for(let j=1;j<=3;j++)line(px(start+23),py(439+j*363),px(vit-23),py(439+j*363))
  for(let j=0;j<3;j++)line(px(start+66+j*42),py(1640),px(start+126+j*42),py(1772),sheet,3)
 }
 const step=Math.min(len*.38,1720)
 module(step,431,len-step,103,sheet);module(step,502,len-step,32,oak)
 if(side){module(len,0,side,1450,oak);module(len+14,34,side-26,1401,sheet)}
 const m=(len-start-65)/count
 for(let j=0;j<count;j++){
  const u=start+32.5+m*j+2
  if(overlay&&mode===2&&j===slot){
   module(u,90,m-4,304,ink)
   module(u-12,-26,m+20,293,sheet)
  }else module(u,90,m-4,304,sheet,2.6)
 }
 if(overlay){g.restore();return}
 line(x0-46,base,1518-x0,base,ink,3.4)
 for(const u of [x,px(run)])line(u,base,u,893,copper,1.65)
 dim(x,px(run),866,run+' мм')
 plan.setAttribute('aria-label',$('#measurements').textContent+' Тумба '+run+' мм. '+$('#clearance').textContent)
}


async function poster(g){
 if(room===sampleWall)await room.decode().catch(()=>{})
 preparePhoto(true)
 const ratio=finished.width/finished.height
 const area=Math.max(700,Math.min(2020,Math.round(1472/ratio)))
 g.canvas.height=area+1072
 g.fillStyle='#efe9dd';g.fillRect(0,0,1600,g.canvas.height)
 txt(g,brand,64,80,40,'#70442f')
 txt(g,$('#order').textContent,64,188,77,'#37261e')
 fit(g,finished,64,240,1472,area,true)
 g.drawImage(plan,358,area+278,884,562)
 txt(g,$('#measurements').textContent,64,area+909,34,'#38241a')
 txt(g,$('#clearance').textContent,64,area+964,31,'#633c28')
 txt(g,'Примерка   /   Размеры ориентировочные   /   '+tel,64,area+1023,32,'#633c28')
}


const lens=$('#lens'),photo=$('.loupe')
let u=.36,t=.747
function magnify(){
 const scale=photo.clientWidth>650?1.64:2.08,d=lens.offsetWidth/2,w=photo.clientWidth,h=photo.clientHeight
 if(!w||!h||!d)return
 const x=Math.min(w-d,Math.max(d,u*w)),y=Math.min(h-d,Math.max(d,t*h))
 lens.style.left=x-d+'px';lens.style.top=y-d+'px'
 lens.style.backgroundSize=scale*w+'px '+scale*h+'px'
 lens.style.backgroundPosition=(d-3-x*scale)+'px '+(d-3-y*scale)+'px'
}
lens.onpointerdown=e=>{lens.setPointerCapture(e.pointerId)}
lens.onpointermove=e=>{
 if(!lens.hasPointerCapture(e.pointerId))return
 const r=photo.getBoundingClientRect()
 u=clamp((e.clientX-r.left)/r.width);t=clamp((e.clientY-r.top)/r.height);magnify()
}
lens.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault()
 u=clamp(u+.06*((e.key==='ArrowRight')-(e.key==='ArrowLeft')))
 t=clamp(t+.06*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
 magnify()
}
$('#hideLens').onclick=()=>{lens.hidden=!lens.hidden;$('#hideLens').textContent=lens.hidden?'Вернуть лупу':'Убрать лупу';$('.magnify small').textContent=lens.hidden?'Фото «Антуража»':'Передвиньте лупу по фото';magnify()}
new ResizeObserver(magnify).observe(photo)


press($("#whole"),true);refresh()
