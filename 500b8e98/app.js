const unit=t=>Math.max(0,Math.min(1,t)),easeAt=(t,a,b)=>{const x=unit((t-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t
function choreograph(host,paint){
 const stage=host.firstElementChild
 let req=0,last=-1,view=false
 function frame(){
  req=0
  const r=host.getBoundingClientRect(),p=unit(-r.top/Math.max(1,r.height-stage.offsetHeight))
  if(p!==last){last=p;paint(p,stage.clientWidth,stage.clientHeight)}
 }
 function tick(){if(!req)req=requestAnimationFrame(frame)}
 function resize(){last=-1;tick()}
 new ResizeObserver(resize).observe(stage)
 addEventListener('scroll',tick,{passive:true})
 addEventListener('resize',resize)
 function seek(t){scrollTo({top:host.getBoundingClientRect().top+scrollY+(host.offsetHeight-stage.offsetHeight)*t,behavior:reduced?'instant':'smooth'})}
 resize();return {resize,seek}
}
function alpha(node,t){node.style.opacity=t;node.inert=t<.46}
function saveCanvas(board,file){
 const a=document.createElement('a');a.download=file+'.jpg';a.href=board.toDataURL('image/jpeg',.94);a.click()
}
function placePhoto(g,img,x,y,w,h,contain=false){
 if(!img||!img.naturalWidth)return
 const d=(contain?Math.min:Math.max)(w/img.naturalWidth,h/img.naturalHeight)
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
 g.drawImage(img,x+(w-img.naturalWidth*d)/2,y+(h-img.naturalHeight*d)/2,img.naturalWidth*d,img.naturalHeight*d);g.restore()
}

const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary()+extras();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=picked.size?'Выбрано зон: '+picked.size+' из 4':'Отметьте нужные зоны прямо на макете или обсудите планировку с дизайнером.'
 const receipt=$('.receipt')
 if($('.entry')){
  receipt.replaceChildren(...selected().map(t=>{const tag=el('span');tag.textContent='✓ '+t;return tag}))
 }else if($('.cinema'))receipt.textContent=$('.sizes [aria-pressed=true]').textContent+' / '+$('#width').value+' см'
 else if($('.wall'))receipt.textContent=$('#width').value+' см'
 else if($('.kitchen'))receipt.textContent='Планировка 0'+(plan+1)
 $('#message').value='Здравствуйте! '+text+'\n'+form.elements.note.value
 $('#copy').innerHTML='Скопировать текст <span>↗</span>'
}
for(const b of all('[data-opt]'))b.onclick=()=>{press(b,!active(b));b.querySelector('i').textContent=active(b)?'✓':'＋';refresh()}
for(const x of all('[data-unit],textarea[name=note]'))x.oninput=refresh
$('#copy').onclick=async()=>{
 const field=$('#message');let ok=false
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.hidden=false;$('#review').setAttribute('aria-expanded','true');$('#review').textContent='Скрыть текст ↑';field.select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Скопировано ✓ Теперь откройте ВК':'Скопируйте выделенный текст'
}
$('#review').onclick=e=>{
 const msg=$('#message');msg.hidden=!msg.hidden
 e.currentTarget.setAttribute('aria-expanded',String(!msg.hidden));e.currentTarget.textContent=msg.hidden?'Проверить текст запроса ↓':'Скрыть текст ↑'
}
const dialog=$('#photo')
for(const b of all('.photo'))b.onclick=()=>{
 const pic=b.querySelector('img');$('#photo img').src=pic.src;$('#photo img').alt=pic.alt;dialog.showModal()
}
dialog.onclick=()=>dialog.close()
if(!reduced){
 const anim=new IntersectionObserver(entries=>entries.forEach(t=>{if(t.isIntersecting){t.target.classList.add('seen');anim.unobserve(t.target)}}),{threshold:.08})
 all('h2,figure,.pages,.caselead,.model,.cutout,.project .photo').forEach(t=>anim.observe(t))
 let queued=false
 addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false
 for(const e of all('.walk,.kitchen,.door,.mini,.cutout,.screen')){
 const r=e.getBoundingClientRect()
 if(r.top<innerHeight&&r.bottom>0)e.style.setProperty('--shift',Math.min(1,Math.max(0,-r.top/r.height)))
 }
 })},{passive:true})
}
let period=0
const periods=['Утро','День','Вечер','Ночь'],zones=['Туалетный столик','Шкаф','ТВ-зона','Спальное место'],picked=new Set()
function chooseZone(i){
 if(picked.has(i))picked.delete(i);else picked.add(i)
 refresh()
}
zones.forEach((z,i)=>{
 const b=el('button');b.textContent=z;b.onclick=()=>chooseZone(i);$('.roomOptions').append(b)
})
function changeTime(i){
 period=i;document.body.dataset.time=i;act(i)
 all('.timeBar button').forEach((el,k)=>press(el,i===k))
 all('.mini img').forEach((el,k)=>el.classList.toggle('now',k===i))
 $('#part').textContent=periods[i];$('#focusName').textContent=zones[i]
 refresh()
}
all('.timeBar button').forEach((b,i)=>b.onclick=()=>changeTime(i))
$('#choose').onclick=()=>chooseZone(period)
let start
$('.mini').ontouchstart=e=>start=e.touches[0].clientX
$('.mini').ontouchend=e=>{const d=e.changedTouches[0].clientX-start;if(Math.abs(d)>42)changeTime((period+(d<0?1:3))%4)}
function summary(){
 const set=[...picked].map(i=>zones[i]);$('#choose').textContent=picked.has(period)?'✓ Убрать':'＋ В проект';press($('#choose'),picked.has(period))
 $('.picked').textContent=set.length?'В проекте · '+set.join(', '):'Выберите время и добавьте нужные зоны.'
 all('.roomOptions button').forEach((el,i)=>{press(el,picked.has(i));el.textContent=(picked.has(i)?'✓ ':'＋ ')+zones[i]})
 return 'Хочу проект гостиной. '+(set.length?'Мои зоны: '+set.join(', ')+'.':'Помогите подобрать планировку.')
}
function drawResult(){
 $('#result').innerHTML='<div class="diorama"><img src="'+all('.mini img')[period].src+'" alt="Визуализация комнаты">'+zones.map((z,i)=>'<button aria-label="'+z+'" aria-pressed="'+picked.has(i)+'">'+(picked.has(i)?'✓':'＋')+'</button>').join('')+'</div>'
 all('.diorama button').forEach((b,i)=>b.onclick=()=>{chooseZone(i);all('.diorama button')[i].focus({preventScroll:true})})
 $('#include').textContent=picked.has(+$('#tour').dataset.focus||0)?'✓ Убрать из проекта':'Добавить в проект ＋'
}

changeTime(2)

refresh()
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((title,i)=>{
 const col=el('div'),card=el('p');col.textContent=title
 card.textContent=['Анна · Сайт\nКухня, 3 м\nПерезвонить','Павел · ВК\nШкаф, 2 м\nУточнить адрес','Мария · Чат\nГардеробная, 4 м²\nСогласовать фасад','Иван · WhatsApp\nПрихожая, 1,6 м\nПроверить чертёж','Юлия · Сайт\nКухня, 4 м\nНазначить дату'][i];col.append(card);board.append(col)
})
function add(text,ref,file){
 const card=el('p');card.textContent=text+'\nЗадача · перезвонить'
 for(const src of [ref,file?.size&&file.type.startsWith('image/')?URL.createObjectURL(file):null])if(src){const img=el('img');img.src=src;img.alt='Фото к заявке';img.style='height:auto;margin-top:8px';card.append(img)}
 board.firstChild.insertBefore(card,board.querySelector('p'))
 $('#crm').hidden=false;$('#status').textContent='Заявка добавлена в демо. В мастерскую ничего не отправлено.';board.scrollLeft=0;$('#crm').scrollIntoView()
}
function valid(i){i.setCustomValidity(/^[+\d ()-]+$/.test(i.value)&&/^[78]?\d{10}$/.test(i.value.replace(/\D/g,''))?'':'Введите номер из 10 цифр или 11 с 7 или 8');i.oninput=()=>i.setCustomValidity('');return i.reportValidity()}

form.onsubmit=e=>{
 e.preventDefault();const f=form.elements
 if(!form.querySelector('details').open){form.querySelector('details').open=true;return}
 if(!valid(f.phone))return;compose.close()
 add((f.person.value.trim()||'Гость')+' · Сайт\n'+f.phone.value+'\n'+$('#message').value,sample())
}
const dlg=$('#helper'),reply=$('#reply'),qs=['Что хотите заказать?','Какие примерно размеры?','На какой бюджет рассчитываете?','Когда нужна мебель?','Когда удобен замер?','Как вас зовут?','Ваш телефон для связи?']
let answers=[]
function ask(){reply.type=answers.length===6?'tel':'text';$('#question').textContent=qs[answers.length];reply.value='';reply.setCustomValidity('');$('#talk button').textContent=answers.length===6?'Добавить в демо':'Далее →';reply.focus()}
$('#chat').onclick=()=>{dlg.showModal();ask()};$('#close').onclick=()=>dlg.close()
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!reply.value.trim()||answers.length===6&&!valid(reply))return
 answers.push(reply.value.trim())
 if(answers.length<7)return ask()
 dlg.close();add(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]+'\n'+$('#message').value,sample());answers=[]
}
const chat=$('#chat'),controls=[...document.querySelectorAll('a,button:not(#chat),select,input,textarea,.upload,summary,canvas,.piece p,.legendText p,.ticket p,.story p,.foliohead h2,.tools p,.pick p')]
let pending=false
function positionChat(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  const b=chat.getBoundingClientRect()
  chat.classList.toggle('away',controls.some(c=>{
   const r=c.getBoundingClientRect()
   return r.right>b.left-5&&r.left<b.right&&r.bottom>b.top-5&&r.top<b.bottom+5
  }))
 })
}
addEventListener('scroll',positionChat,{passive:true})
addEventListener('resize',positionChat)
new ResizeObserver(positionChat).observe(document.body)
positionChat()



const compose=$('#compose'),proceed=$('.proceed')
proceed.onclick=()=>{compose.showModal();compose.scrollTop=0;proceed.setAttribute('aria-expanded','true')}
$('.dismiss').onclick=()=>compose.close()
compose.onclose=()=>proceed.setAttribute('aria-expanded','false')



function extras(){return ''}
const pan=$('.pan'),points=all('.pan button')
function look(i){
 $('#tour').dataset.focus=i
 points.forEach((b,k)=>press(b,i===k))
 $('.pan img').style.transformOrigin=['14% 64%','49% 42%','81% 61%'][i]
 $('#caption').textContent=['Утро у окна. Столик продолжает линию шкафа, а под столешницей осталось место для пуфа.','В центре разместили высокий шкаф. Длинные ручки идут вдоль стыков фасадов.','Справа оставили нишу под экран и открытые полки для техники. В тумбе можно спрятать мелочи.'][i]
 refresh()
}
points.forEach((b,i)=>b.onclick=()=>look(i))
$('#include').onclick=()=>chooseZone(+$('#tour').dataset.focus)
look(0)

const playDay=el('button')
playDay.textContent='▶  Весь день за 8 секунд';playDay.className='playDay';$('.timeBar').after(playDay)
let show=0
function stopDay(){clearInterval(show);show=0;playDay.textContent='▶  Весь день за 8 секунд'}
playDay.onclick=()=>{
 if(show)return stopDay()
 changeTime(0);playDay.textContent='Ⅱ  Остановить'
 show=setInterval(()=>{if(period===3)return stopDay();changeTime(period+1)},2000)
}
document.addEventListener('pointerdown',e=>{if(e.target!==playDay)stopDay()})
document.addEventListener('keydown',e=>{if(e.target!==playDay)stopDay()})

const list=el('div');list.className='zoneList';$('#summary').before(list)
zones.forEach((name,i)=>{const b=el('button');b.onclick=()=>chooseZone(i);list.append(b)})
function syncZones(){all('.zoneList button').forEach((b,i)=>{press(b,picked.has(i));b.textContent=(picked.has(i)?'✓  ':'＋  ')+zones[i]})}
syncZones()
new MutationObserver(syncZones).observe($('#result'),{childList:true})

function act(i){
 const script=[['Собраться','у окна.','Место для зеркала и косметики рядом с дневным светом.'],['Всё убрать','за двери.','Одежда, бельё и коробки помещаются в одном высоком шкафу.'],['Смотреть','вместе.','Экран в нише, под ним полки для техники и тумба.'],['Пора','отдыхать.','В той же комнате остаётся место для сна.']]
 $('#clock').textContent=all('.timeBar button')[i].textContent
 ;['#line1','#line2','#scriptText'].forEach((q,k)=>$(q).textContent=script[i][k])
}
const block=$('#building'),windowKey=$('#window')
let building,sunny=false
const arrival=choreograph(block,(p,w,h)=>{
 h=$('#building canvas').clientHeight;const t=reduced?(p>.55?1:0):p,door=easeAt(t,.51,.73),away=1-easeAt(t,.075,.29)
 alpha($('.nightText'),away);alpha(windowKey,1-easeAt(t,.01,.115));alpha($('#sunset'),away)
 alpha($('.arrive'),door);alpha($('.imprint'),1-door);$('.horizon').style.opacity=sunny?1-easeAt(t,0,.23):0
 if(building&&door<1)building(t,w,h,sunny)
})
$('#sunset').onclick=e=>{sunny=!sunny;block.classList.toggle('daylight',sunny);e.currentTarget.textContent=sunny?'☾  Вечер':'☼  Рассвет';press(e.currentTarget,sunny);arrival.resize()}
windowKey.onclick=$('#enterRoom').onclick=()=>arrival.seek(1)
import('./exhibit.js?v=4').then(m=>{building=m.mount($('#building canvas'));arrival.resize()}).catch(()=>{block.classList.add('flat');arrival.resize()})
$('#saveDay').onclick=()=>{
 const board=el('canvas');board.width=1400;board.height=1200;const g=board.getContext('2d')
 g.fillStyle='#f9e9c9';g.fillRect(0,0,1400,1200);g.fillStyle='#342315';g.font='800 44px M';g.fillText('ELEMENT    /    Красноярск',64,92)
 g.font='680 80px M';g.fillText('Мой день',60,211)
 all('.mini img').forEach((img,i)=>{
  let x=60+i%2*650,y=272+Math.floor(i/2)*375
  placePhoto(g,img,x,y,320,320);g.fillStyle='#251c15';g.font='700 54px M';g.fillText(all('.timeBar button')[i].textContent,x+346,y+108)
  g.font='650 27px M';g.fillText(zones[i],x+346,y+164);g.fillStyle='#952d18';g.fillText(picked.has(i)?'В проекте':'',x+346,y+226)
 })
 g.font='500 28px M';g.fillStyle='#342315';g.fillText('Визуализация гостиной    /    +7 902 927-00-57',64,1130)
 saveCanvas(board,'ELEMENT-день')
}
