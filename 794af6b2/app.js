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
 import('./studio.js?v=2').then(m=>{studio=m.studio(cv);redraw()}).catch(fallback)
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


const aFilm=stage('#span',(t,w,h)=>{
 const p=reduced?Math.round(t*4)/4:t,move=ease(p,.24,.94),pan=$('.panoramic img')
 $('.hero').style.transform='scale('+(1+.31*ease(p,0,.32))+')'
 alpha($('.begin'),1-ease(p,.02,.17));alpha($('.panoramic'),ease(p,.13,.27))
 pan.style.transform='translate3d('+(-(pan.offsetWidth-w)*move)+'px,0,0)'
 const c=$('#caption'),i=p<.45?0:p<.72?1:2
 $('h2',c).textContent=['За стеклом','Одна линия','С нажатием'][i]
 $('p',c).textContent=['Слева лёгкая витрина. По желанию Натальи стеклянные полки оставили без подсветки.','Столешница соединяет секции. Глаз следует за рисунком дуба от витрины до правого края.','Никаких ручек на фасадах. Ящики с системой Soft-Push открываются от нажатия.'][i]
 alpha(c,ease(p,.22,.33));$('button',c).onclick=()=>i===2?$('#story').scrollIntoView():aFilm.seek([.58,.91][i])
 $('#origin').textContent=p<.24?'Визуализация':'Начало стены'
 $('#mark').textContent=(p<.24?4300:Math.round(4300*move))+' мм'
})
$('#travel').onclick=()=>aFilm.seek(.35)
let openPhoto=true
function swap(){openPhoto=!openPhoto;all('.print .view').forEach((b,j)=>b.hidden=+openPhoto!==j);$('#swap').textContent=openPhoto?'Показать общий вид':'Показать ящики ＋'}
$('#swap').onclick=swap;swap()
const canvas=$('#figure'),paper=$('#drawing'),handles=all('.handle'),diagonals=[43,55,65,75]
let left=0,right=0,glass=true,tv=55,slot=-1,reveal=0,mode=0,along=0,close=0,yaw=-.22,anim=()=>{},engine,shape
const width=()=>v('#wall')-left-right
// All dimensions are in millimetres, including the 16:9 panel (without bezel).
function layout(){
 const wall=v('#wall'),run=width(),screen=Math.round(tv*25.4*16/Math.sqrt(337))
 const vit=glass?Math.min(450,Math.round(run*.21)):0,side=run-vit-screen>=640?405:0
 const room=run-vit-side,count=Math.max(2,Math.round((run-side)/804))
 slot=Math.min(slot,count-1)
 shape={wall,run,left,vit,side,room,count,screen,fits:screen<=room}
}
function elevation(){
 const c=$('#receipt'),g=c.getContext('2d')
 const {wall,run,left,vit,side,room,count,screen,fits}=shape
 const k=Math.min(955/wall,.126)
 const x=(1000-wall*k)*.5
 g.clearRect(0,0,1000,305);g.save()
 g.translate(x,257);g.strokeStyle='#79472e';g.lineWidth=2
 const line=(x,y,a,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 line(0,0,wall*k,0)
 for(const x of [0,wall*k])line(x,-1960*k,x,0)
 g.translate(left*k,0)
 g.fillStyle='#dbc4a6';g.fillRect(0,-431*k,run*k,431*k)
 const m=(run-side)*k/count
 for(let j=0;j<count;j++)g.strokeRect(j*m,-421*k,m,421*k)
 if(vit){
  g.strokeRect(0,-1890*k,vit*k,1470*k)
  for(let n=1;n<4;n++)line(0,-(421+367*n)*k,vit*k,-(421+367*n)*k)
 }
 if(side)g.strokeRect((run-side)*k,-1450*k,side*k,1450*k)
 if(fits)g.strokeRect((vit+(room-screen)/2)*k,-(1210+.281*screen)*k,screen*k,screen*.562*k)
 line(0,25,run*k,25);line(0,13,0,37);line(run*k,13,run*k,37)
 g.restore()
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
const draw=scene('#figure',r=>{engine=r;r({...shape,along,close,yaw,slot,reveal})},()=>{
 engine=null;$('#legend').textContent='Схема · Размеры примерные';diagram()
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
 },()=>{if(mode!==2)slot=-1})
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
 layout();elevation()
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
 update()
}
function message(){return 'Здравствуйте! Хочу тумбу длиной '+width()+' мм '+(glass?'с витриной слева.':'без витрины.')+' '+$('#measurements').textContent+(shape.fits?' Уточните, пожалуйста, размеры и стоимость.':' По эскизу экран не помещается. Можно изменить компоновку?')}
function poster(g){
 g.fillStyle='#f6f1e7';g.fillRect(0,0,1600,1320);txt(g,brand,68,88,41,'#703720')
 txt(g,$('#order').textContent,64,191,79,'#41281a')
 if(engine)engine({...shape,slot:mode===2?slot:-1,reveal:mode===2?1:0,along:0,close:0,yaw:-.21,print:true})
 else diagram()
 fit(g,engine?canvas:paper,64,246,1472,794,true)
 update()
 txt(g,$('#measurements').textContent,66,1114,34,'#362117')
 txt(g,$('#clearance').textContent,66,1176,30,'#562d1d')
 txt(g,'Эскиз   /   Экран 16:9 без рамки   /   '+tel,66,1264,32,'#723922')
}
press($('#whole'),true)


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

refresh()
