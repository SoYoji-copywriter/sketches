const brand='Триумф Мебель · Санкт-Петербург',tel='+7 905 849-97-84'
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

let open=.65,draw,angle=0,stop,manual=false,counts=[6,2]
const canvas=$('#closet')
const state=()=>({open,len:v('#length'),jackets:counts[0],pairs:counts[1],pack:active($('#boxes')),angle})
function pose(next){
 const start=open
 stop?.();stop=transition(.84,p=>{open=mix(start,next,p);draw?.(state())})
 $('#swing').textContent=next===1?'Закрыть шкаф':'Открыть шкаф'
}
let intended=false
function ensureOpen(){if(!intended){pose(1);intended=true}}
$('#swing').onclick=()=>{manual=true;intended=!intended;pose(intended?1:0)}
$('.type a').onclick=()=>{manual=true;ensureOpen()}
const obs=new IntersectionObserver(entries=>{
 if(entries[0].isIntersecting&&!manual)ensureOpen()
},{threshold:.14})
obs.observe($('#measure'))
let drag
canvas.onpointerdown=e=>{drag=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return;angle=Math.max(-.68,Math.min(.68,drag[1]+(e.clientX-drag[0])*.006));draw?.(state())}
canvas.onlostpointercapture=()=>drag=null
const fallback=()=>{document.body.classList.add('still');draw=null}
canvas.addEventListener('webglcontextlost',fallback)
import('./studio.js?v=2').then(m=>{draw=m.studio(canvas);draw(state());new ResizeObserver(()=>draw?.(state())).observe(canvas)}).catch(fallback)
all('.count').forEach((row,i)=>all('button',row).forEach((b,j)=>b.onclick=()=>{
 counts[i]+=j?1:-1;ensureOpen();refresh()
}))
$('#length').oninput=()=>{ensureOpen();refresh()}
$('#boxes').onclick=()=>{press($('#boxes'),!active($('#boxes')));ensureOpen();refresh()}
function profile({len,jackets,pairs,pack}){
 const hem=49+len*.87
 const hanger=(x,y,long,c)=>'<g transform="translate('+x+' '+y+')" fill="'+c+'"><path fill="none" stroke="#132941" stroke-width="2" d="M-3 2q-1-8 5-4q2 2-2 6v4"/><path d="M0 6l20 7 11 34-9 3-7-21L19 '+long+'H-19L-15 29-22 50-31 47-20 13Z"/><path d="M-7 9L0 22L7 9M0 22V'+long+'" stroke="#f4ebdd" fill="none"/></g>'
 return '<svg viewBox="0 0 360 258" role="img" aria-label="Схема шкафа и длина вещи '+len+' см"><g stroke="#132941" fill="none" stroke-width="1.5"><rect x="58" y="5" width="293" height="226"/><path d="M58 31H351M173 5V231M287 5V231M65 49H166M287 185H351M287 208H351"/>'+(jackets?'<path d="M180 49H280"/>':'')+(jackets>5?'<path d="M180 135H280"/>':'')+'</g>'+hanger(115,49,len*.87,'#a74e1d')+(jackets?hanger(231,49,70,'#294662'):'')+(jackets>5?hanger(231,135,70,'#587686'):'')+(pack?'<rect x="81" y="'+(len<=130?182:11)+'" width="71" height="'+(len<=130?39:16)+'" fill="#c7ab80"/>':'')+(pairs?'<path d="M293 204V191H304Q307 198 317 198V204ZM321 204V191H332Q335 198 345 198V204Z" fill="#432a20"/>':'')+'<path stroke="#b6551c" fill="none" d="M54 49H12V'+hem+'H90"/><text x="20" y="'+(hem+17)+'" font-size="13" fill="#132941">'+len+' см</text></svg>'
}
function rows(){
 const s=state()
 $('.ticket strong').textContent=s.len
 if(!draw)$('.ruler i').style.top=(23+(s.len*.36))+'%'
 $('.ruler i').dataset.cm=s.len
 return ['Пальто от крючка до подола · '+s.len+' см','Короткие куртки · '+s.jackets,'Пары обуви · '+s.pairs,s.pack?(s.len<=130?'Коробки внизу':'Коробки на антресоли'):'Без коробок']
}
function sync(){
 const s=state()
 $('.ticket strong').textContent=s.len
 if(!draw)$('.ruler i').style.top=(23+(s.len*.36))+'%'
 $('.ruler i').dataset.cm=s.len
 draw?.(s)
 all('.count').forEach((r,i)=>{
  $('output',r).textContent=counts[i]
  $('button',r).disabled=counts[i]<=0
  $('button:last-child',r).disabled=counts[i]>=20
 })
 $('#profile').innerHTML=$('#fallback').innerHTML=profile(s)
 $('#floorNote').textContent=s.pack?(s.len<=130?'Под пальто осталось место для коробок.':'Под пальто мало места. Коробки на антресоли.'):'Оставим низ свободным.'
 $('#railNote').textContent=(s.jackets>10?'На эскизе показаны первые десять курток. ':'')+(s.jackets>5?'Под куртки предлагаем две штанги.':s.jackets?'Для курток оставим одну штангу.':'Вторая секция свободна.')+' '+(s.pairs>2?'Для всех пар уточним число полок.':s.pairs?'Обувь в нише у двери.':'Ниша свободна.')+' Вместимость проверим после замера.'
 $('#packing').replaceChildren(...rows().map(t=>make('p',t)))
}
function message(){return 'Нужен шкаф в прихожую. '+rows().join('. ')+'. '+(counts[0]>5?'Хочу две штанги для курток. ':'')+'Поможете рассчитать секции?'}
$('#take').onclick=()=>download(message())
group('#other button',i=>{
 const images=all('.detail img')
 updateImage(images[0],i?4:2,i?'Рельефные фасады тумбы в ванной':'Стеллаж с подсветкой рядом с кроватью')
 updateImage(images[1],i?5:3,i?'Открытая ниша со светом':'Подвесная тумба')
 $('#caption').textContent=i?'Тёмный рельеф под белой столешницей и свет в нише над инсталляцией.':'Полки с подсветкой переходят в прикроватную тумбу.'
})(0)

refresh()
const vault=$('.vault')
let gap=reduced?.88:.05,fade,inside=true
function cabinetDoor(t){
 gap=t
 vault.style.setProperty('--swing',mix(6,84,t)+'deg')
 vault.style.setProperty('--slit',t)
 $('.ticket').style.opacity=$('#cord').style.opacity=ease(t,.62,.97)
 $('.ticket').style.pointerEvents=t>.75?'auto':'none'
}
function slide(to){
 fade?.()
 const a=gap
 fade=transition(1.48,p=>cabinetDoor(mix(a,to,p)))
 $('#swingHero').textContent=to?'Закрыть двери':'Открыть двери'
}
cabinetDoor(gap);slide(1)
$('#swingHero').onclick=()=>{inside=!inside;slide(inside?1:0)}
if(!reduced)$('.ticket').animate([{transform:'rotate(6deg)'},{transform:'rotate(-11deg)'},{transform:'rotate(-6deg)'},{transform:'rotate(-8deg)'}],{delay:970,duration:2450,easing:'ease-in-out'})
all('.vault a').forEach(el=>el.addEventListener('click',()=>ensureOpen()))

function lace(){
 const tag=$('.ticket'),w=vault.clientWidth,h=vault.clientHeight
 const k=Math.max(w/1536,h/1024),hookX=w*(w<=820?.53:.5)+(807-1536*(w<=820?.53:.5))*k, hookY=h*(w<=820?.5:.3)+(143-1024*(w<=820?.5:.3))*k
 const eyeX=tag.offsetLeft+tag.offsetWidth/2,eyeY=tag.offsetTop+.11*tag.offsetHeight+parseFloat(getComputedStyle(tag).fontSize)*.42
 const top=Math.max(h*.098,hookY)
 $('#cord path').setAttribute('d','M'+hookX+' '+top+' Q'+(hookX+(eyeX-hookX)*.27)+' '+(top+(eyeY-top)*.62)+' '+eyeX+' '+eyeY)
}
new ResizeObserver(lace).observe(vault);lace()
