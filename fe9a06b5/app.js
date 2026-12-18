const brand='Мебель Тайм · Тюмень',tel='+7 345 260-00-30'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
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

function group(sel,onChange,first=0){
 const items=all(sel)
 const select=i=>{items.forEach((b,j)=>press(b,j===i));onChange(i);refresh()}
 items.forEach((b,i)=>b.onclick=()=>select(i))
 items.forEach((b,i)=>press(b,i===first))
 return select
}
function toggles(sel){all(sel).forEach(b=>b.onclick=()=>{press(b,!active(b));refresh()})}
function here(s){$(s).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
function updateImage(img,n,alt){
 img.alt=alt
 if(img.getAttribute('src')===('img/'+n+'.webp'))return
 img.src='img/'+n+'.webp'
 if(!reduced)img.animate([{opacity:.3},{opacity:1}],{duration:420})
}
function choose(s){return all(s).filter(active).map(b=>b.dataset.title||b.textContent.trim())}
function download(lines){
 const file=make('a')
 file.download=brand+'.txt';file.href=URL.createObjectURL(new Blob(['\uFEFF',brand+'\n'+tel+'\n\n'+lines],{type:'text/plain;charset=utf-8'}))
 file.click();setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

function screenProgress(host,render){
 let id,prev
 const draw=()=>{id=0;const r=host.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)return
  const p=clamp(-r.top/Math.max(1,r.height-host.firstElementChild.offsetHeight))
  if(p!==prev){render(reduced?0:p);prev=p}}
 const frame=()=>{if(!id)id=requestAnimationFrame(draw)}
 const reset=()=>{prev=null;frame()}
 addEventListener('scroll',frame,{passive:true});addEventListener('resize',reset)
 new ResizeObserver(reset).observe(host);reset()
}
function replayable(host,action){
 const el=$(host)
 if(reduced)return
 const io=new IntersectionObserver(rows=>{
  for(const entry of rows)if(entry.isIntersecting){
   action(el)
   io.disconnect()
  }
 },{threshold:.18})
 io.observe(el)
}
function appear(){
 if(reduced||!('IntersectionObserver' in window))return
 const io=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){
  io.unobserve(r.target)
  if(r.boundingClientRect.top<innerHeight*.44)continue
  r.target.animate([{opacity:.3,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0px)'}],{duration:670,easing:'cubic-bezier(.15,.55,.22,1)'})
 }},{threshold:.1})
 all('section:not(:first-child) h2,main .ribbon,main .memo,main .spec').forEach(e=>io.observe(e))
}
appear()

const stops=[
 ['Кухня',[[0,'Стойка на стекле','Край столешницы держит лист графитового стекла. Сквозь него видно пол, поэтому у входа нет глухой боковины. За стойкой спряталась компактная кухня.']]],
 ['У окна',[[5,'Рабочий стол вместо подоконника','Столешницу из искусственного камня протянули от одного стеллажа до другого. Розетки разместили с двух сторон. Ноутбук можно поставить у любого края.'],[6,'Тумба без ножек','Подвесная тумба под телевизором заканчивается у самого окна. Под ней остаётся свободный пол.']]],
 ['Прихожая',[[1,'Всё вдоль стены','За фасадами от пола до потолка поместился шкаф. Встроенные ручки оставляют проход свободным.']]],
 ['Ванная',[[3,'Куда делась стиральная машина?','Одна из дверец высокого шкафа прячет технику. Над машиной осталось место для полотенец.'],[2,'Ящик вокруг сифона','В тумбе оставили вырез под слив. По обе стороны от трубы можно хранить мелочи.'],[4,'Как добраться до труб','За зеркальной дверцей остаётся доступ к коммуникациям. А узкие полки на соседнем фасаде заняты флаконами.']]]
]
let pos=0
const chosen=new Set([0,1])
function toggle(i){if(chosen.has(i))chosen.delete(i);else chosen.add(i);refresh()}
all('.house .flat button').forEach((b,i)=>{
 b.onclick=()=>{show(i);here('#walk')}
 const clone=b.cloneNode(true);$('.summary .flat').append(clone);clone.onclick=()=>toggle(i)
 const row=make('button',stops[i][0]);$('#zones').append(row);row.onclick=()=>toggle(i)
})
function pickPhoto(idx){
 const group=stops[pos][1],[n,h,p]=group[idx]
 $('.lens img').style.transformOrigin=n===0?'48% 80%':'center';$('.lens img').src='img/'+n+'.webp'
 $('.lens img').style.objectPosition=['48% 80%','59% 55%','52% 83%','46% 65%','73% 48%','52% 53%','68% 52%'][n]
 $('#folio').textContent=stops[pos][0]+(group.length>1?'   /   '+(idx+1)+' из '+group.length:'')
 $('h3').textContent=h;$('#feature').textContent=p;updateImage($('#frame img'),n,h)
 all('#steps button').forEach((b,i)=>press(b,idx===i))
}
function visit(i){
 pos=i;$('#walk').dataset.shot=i;$('.index h2').textContent='0'+(i+1)
 const g=stops[i][1],list=$('#steps')
 list.replaceChildren();list.hidden=g.length<2
 if(!list.hidden)g.forEach(([n,h],j)=>{const b=make('button'),img=make('img');img.src='img/'+n+'.webp';img.alt=h;b.append(img);b.onclick=()=>pickPhoto(j);list.append(b)})
 pickPhoto(0)
}
const show=group('nav button',visit)
visit(0)
$('#pick').onclick=()=>toggle(pos)
$('#area').oninput=refresh
group('#for button',()=>{})
function selection(){return stops.filter((_,i)=>chosen.has(i)).map(s=>s[0]==='У окна'?'Рабочее место у окна':s[0]).join(', ')}
function sync(){
 all('.islands img').forEach((img,i)=>img.style.opacity=chosen.has(i)?1:0)
 const pick=$('#pick')
 press(pick,chosen.has(pos));pick.textContent=chosen.has(pos)?'✓ В комплекте · Убрать':'Добавить в комплект ＋'
 for(let q of ['#zones button','.summary button'])all(q).forEach((b,i)=>press(b,chosen.has(i)))
 $('#selection').textContent=chosen.size?choose('#for button')[0]+' · '+v('#area')+' м² · '+chosen.size+(chosen.size===1?' зона':' зоны'):'Обсудим состав с дизайнером'
 $('#next').textContent='Мой комплект ('+chosen.size+') ↓'
}
function message(){return 'РАСЧЁТ. Квартира '+v('#area')+' м², '+choose('#for button')[0].toLowerCase()+'. Смотрю ваш проект студии 25 м². '+(chosen.size?(chosen.size>1?'Меня интересуют ':'Меня интересует ')+selection().toLowerCase()+'.':'Помогите выбрать зоны.')+' Что нужно для расчёта?'}

$('#frame .view').onpointermove=e=>{
 const r=e.currentTarget.getBoundingClientRect(),img=$('#frame img'),ratio=img.naturalWidth/img.naturalHeight
 const h=Math.min(r.height,r.width/ratio),w=h*ratio
 const x=clamp(.5+(e.clientX-r.left-r.width/2)/w),y=clamp(.5+(e.clientY-r.top-r.height/2)/h)
 $('.lens img').style.objectPosition=x*100+'% '+y*100+'%';$('.lens img').style.transformOrigin=x*100+'% '+y*100+'%'
}

refresh()
let revealFrame
const paper=$('.porcelain')
function materialise(){
 if(reduced)return
 cancelAnimationFrame(revealFrame)
 paper.getAnimations().forEach(x=>x.cancel())
 paper.animate([{opacity:1},{opacity:1,offset:.86},{opacity:0}],{duration:2460})
 let initial
 const frame=t=>{
  if(!initial)initial=t
  const p=ease((t-initial)/2400)
  paper.style.webkitMaskImage='linear-gradient(130deg, transparent '+(p*122-22)+'%, black '+(p*122)+'%)'
  if(p<1)revealFrame=requestAnimationFrame(frame)
 }
 revealFrame=requestAnimationFrame(frame)
 all('.house .flat button').forEach((b,i)=>b.animate([{opacity:0},{opacity:1}],{delay:700+200*i,duration:450,fill:'backwards'}))
}
paper.decode().then(materialise).catch(()=>{})
$('#restart').onclick=materialise

const reel=$('#reel'),wheel=$('#wheel')
const frames=stops.flatMap(([label,details],zone)=>details.map(([asset,title,story],idx)=>({label,asset,title,story,zone,idx})))
const prints=frames.map(({asset,title})=>{
 const image=make('img');image.alt=title;image.src='img/'+asset+'.webp';wheel.append(image);return image
})
let timer=0,turn=0,current=0,running=false,elapsed=0,prev=0
const stepAngle=360/frames.length
function position(){
 const small=innerWidth<=820
 const rad=Math.min(innerHeight*(small?.48:.73),innerWidth*(small?.68:.55))
 prints.forEach((image,i)=>image.style.transform='translate(-50%,-50%) rotateY('+(stepAngle*i)+'deg) translateZ('+rad+'px)')
 wheel.style.transform='translateZ('+(-rad)+'px) rotateY('+(-turn*stepAngle)+'deg)'
}
function selectionLabel(){
 const on=chosen.has(frames[current].zone)
 $('#takeZone').textContent=on?'✓ В комплекте · Убрать':'+ Добавить зону в комплект'
 press($('#takeZone'),on)
}
function move(step){
 elapsed=0;turn+=step;current=(turn%frames.length+frames.length)%frames.length
 const f=frames[current]
 wheel.style.transition=step&&!reduced?'transform .91s cubic-bezier(.27,.72,.16,1)':'none'
 position()
 prints.forEach((el,i)=>{el.style.opacity=i===current?'1':'.245';el.setAttribute('aria-hidden',String(i!==current))})
 $('.museum h2').textContent=f.title;$('.museum p').textContent=f.story
 $('#counter').textContent='0'+(current+1)+' / 07 · '+f.label
 $('.shotline i').style.transform='scaleX(0)'
 if(!reduced)$('.museum h2').animate([{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:480})
 selectionLabel()
}
function play(go){
 const ctrl=$('.steer button:nth-child(2)')
 ctrl.textContent=go?'Ⅱ':'▶';ctrl.setAttribute('aria-label',go?'Пауза':'Продолжить')
 running=go;cancelAnimationFrame(timer);prev=0
 const tick=t=>{
  if(prev&&document.visibilityState==='visible')elapsed+=Math.min(100,t-prev)
  prev=t
  if(elapsed>=4100){if(current===6){play(false);return}move(1)}
  $('.shotline i').style.transform='scaleX('+clamp(elapsed/4100)+')'
  timer=requestAnimationFrame(tick)
 }
 if(running)timer=requestAnimationFrame(tick)
}
function startTour(e){
 e.preventDefault();reel.showModal();turn=0;move(0);play(!reduced)
}
$('.cost .main').onclick=$('#movie').onclick=startTour
reel.addEventListener('close',()=>play(false))
$('.steer button').onclick=()=>move(-1)
$('.steer button:nth-child(2)').onclick=()=>play(!running)
$('.steer button:last-child').onclick=()=>move(1)
$('#takeZone').onclick=()=>{toggle(frames[current].zone);selectionLabel()}
$('#review').onclick=()=>{reel.close();here('#mine')}
reel.onkeydown=e=>{if(e.key==='ArrowRight')move(1);if(e.key==='ArrowLeft')move(-1)}
let startX
reel.addEventListener('touchstart',e=>startX=e.changedTouches[0].clientX,{passive:true})
reel.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-startX;if(Math.abs(delta)>48)move(delta<0?1:-1)},{passive:true})
addEventListener('resize',()=>{if(reel.open)position()})
