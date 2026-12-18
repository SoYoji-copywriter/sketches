const brand='Тут Уют · Москва',tel='+7 904 092-05-43'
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

const phases=[
 ['Пришлите план с размерами, высотой потолка и расположением окон и дверей.',['Положение мойки и список техники','Ширина кровати и сторона выключателя','Ширина прохода у входной двери','Габариты стиральной машины']],
 ['Сделайте общий снимок каждой комнаты. Отметьте, какие работы уже завершены.',['Фото выводов воды и розеток','Расстояние от розеток до изголовья','Фото щитка и дверного проёма','Фото труб и места для стиральной машины']],
 ['Пришлите фотографии при дневном свете и фактические размеры свободных стен.',['Какая техника останется на кухне','Где стоит кровать и сколько места рядом','Что нужно убрать с открытых полок','Размеры ниши и высота раковины']]
]
let phase=0,stop
function reveal(value){
 $('#view').dispatchEvent(new CustomEvent('glassmove',{detail:value}))
 $('#glass').style.setProperty('--edge',value+'%')
 $('#view').value=value
 all('.spread figcaption button').forEach((b,i)=>press(b,Number(value>=50)===i))
}
$('#view').oninput=e=>{stop?.();reveal(+e.target.value)}
all('.spread figcaption button').forEach((b,i)=>b.onclick=()=>{
 stop?.()
 const a=v('#view');stop=transition(1.05,p=>reveal(mix(a,100*i,p)))
})
reveal(0)
const issues=['Мойка','Выключатель у кровати','Ниша для обуви','Стиральная машина']
const options=[['У стены','У окна'],['Слева','Справа','С двух сторон'],['Открытая','За дверцей'],['Под столешницей','Отдельно']]
const replies=['','','','']
all('.album [data-title]').forEach((btn,i)=>{
 const panel=make('div');panel.className='answers';panel.append(make('strong',issues[i]))
 options[i].forEach(t=>{
  const b=make('button',t);panel.append(b);press(b,false)
  b.onclick=()=>{replies[i]=active(b)?'':t;all('button',panel).forEach(q=>press(q,q.textContent===replies[i]));refresh()}
 })
 btn.parentElement.append(panel);panel.hidden=!active(btn)
 btn.onclick=()=>{press(btn,!active(btn));panel.hidden=!active(btn);refresh()}
})
function notes(){return replies.flatMap((x,i)=>x&&active(all('.album [data-title]')[i])?[issues[i]+' '+x.toLowerCase()]:[])}
group('#phases button',i=>phase=i)
function zones(){return choose('.album [data-title]')}
function tips(){return all('.album [data-title]').flatMap((b,i)=>active(b)?[b.dataset.title+' · '+phases[phase][1][i]]:[])}
function sync(){
 const swatches=make('div');swatches.className='picks'
 all('.album [data-title]').forEach((b,i)=>{
  if(!active(b))return
  const room=make('img');room.src=$('img',b.parentNode).src;room.alt=b.dataset.title
  swatches.append(room)
 })
 $('.memo .picks')?.remove()
 $('#tip').before(swatches)
 $('#tip').textContent=phases[phase][0]
 $('#phase').textContent=choose('#phases button')[0]+' / '+(zones().length?'Выбрано зон: '+zones().length:'Общий план')
 $('#checklist').replaceChildren(...[...tips(),...notes()].map(t=>make('li',t)))
}
function message(){return 'Сергей, добрый день! Интересует интерьер и мебель. Мой этап: '+choose('#phases button')[0].toLowerCase()+'. '+(zones().length?'Планирую обустроить '+zones().map(z=>({'Кухня':'кухню','Спальня':'спальню','Ванная':'ванную','Прихожая':'прихожую'}[z])).join(', ')+'. ':'Нужна помощь с выбором комнат. ')+(notes().length?notes().join('. ')+'. ':'')+'С чего начнём?'}
$('#take').onclick=()=>download($('#phase').textContent+'\n'+$('#tip').textContent+'\n'+tips().join('\n')+'\n\n'+message())

refresh()
// The stationary image and lettering are sampled through each cylindrical flute.
{
 const host=$('#glass'),cv=$('#flutes'),ctx=cv.getContext('2d',{alpha:false}),imgs=all('#glass img')
 const plates=imgs.map(()=>make('canvas'))
 let width=0,height=0,dpr=1,cursor=0,armed=false,built=false,frame=0,autoplay
 const draw=()=>{
  frame=0;if(!built)return
  const p=cursor/100,w=cv.width,h=cv.height
  const glass=Math.min(.32*w,Math.max(.15*w,133*dpr)),mid=mix(.88*w,.12*w,p)
  const l=Math.round(mid-glass*.5),r=Math.round(mid+glass*.5)
  host.style.setProperty('--at',mid/w*100+'%')
  ctx.drawImage(plates[1],0,0)
  ctx.drawImage(plates[0],0,0,Math.round(mid),h,0,0,Math.round(mid),h)
  const pitch=Math.round((width>750?15:11)*dpr)
  ctx.save()
  ctx.beginPath();ctx.rect(l,0,r-l,h);ctx.clip()
  for(let base=l;base<r;base+=pitch){
   const image=plates[base<mid?0:1]
   const step=Math.max(1,Math.floor(dpr*1.7))
   for(let j=0;j<pitch;j+=step){
    const u=j/pitch-.5
    const sx=Math.max(0,Math.min(w-step,base+pitch*(.5+u*.44+.23*Math.sin(u*3.14))))
    ctx.drawImage(image,Math.round(sx),0,step,h,base+j,0,step,h)
   }
   const shine=ctx.createLinearGradient(base,0,base+pitch,0)
   ;[[0,'#1d0f0b88'],[.13,'#fff2dc77'],[.24,'#fffffc2b'],[.72,'#e1baac24'],[1,'#0c050657']].forEach(([p,c])=>shine.addColorStop(p,c))
   ctx.fillStyle=shine;ctx.fillRect(base,0,pitch,h)
  }
  ctx.restore()
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 const compose=()=>{
  width=host.clientWidth;height=host.clientHeight
  if(!width||!height)return
  dpr=Math.min(devicePixelRatio,1.65,2160/width)
  cv.width=width*dpr;cv.height=height*dpr
  plates.forEach((plate,i)=>{
   const pic=imgs[i],w=plate.width=cv.width,h=plate.height=cv.height
   const c=plate.getContext('2d',{alpha:false}),k=Math.max(w/pic.naturalWidth,h/pic.naturalHeight)
   c.drawImage(pic,(w-pic.naturalWidth*k)/2,(h-pic.naturalHeight*k)/2,pic.naturalWidth*k,pic.naturalHeight*k)
   c.fillStyle='#19090521';c.fillRect(0,0,w,h)
   const size=Math.min(.277*w,.423*h)
   c.font='500 '+size+'px Atelier'
   c.letterSpacing=-size*.063+'px'
   const first=c.measureText('тут').width
   c.font='italic 500 '+size+'px Atelier'
   const second=c.measureText('уют').width
   const gap=size*.23
   let x=(w-first-second-gap)*.5
   const y=h*(width<760?.375:.46)
   c.shadowColor='#220b0455';c.shadowBlur=22;c.fillStyle='#fff5ea'
   c.fillText('уют',x+first+gap,y)
   c.font='500 '+size+'px Atelier'
   c.fillText('тут',x,y)
  })
  built=true;draw();$('.spread').classList.add('readyGlass')
 }
 let swiping=false
 host.addEventListener('pointerdown',e=>{e.preventDefault();$('#view').focus({preventScroll:true});stop?.();armed=true;autoplay?.();swiping=true;moveGlass(e);$('#view').setPointerCapture(e.pointerId)})
 function moveGlass(e){const rect=host.getBoundingClientRect();reveal(clamp((.88-(e.clientX-rect.left)/rect.width)/.76)*100)}
 host.addEventListener('pointermove',e=>{if(swiping)moveGlass(e)})
 $('#view').addEventListener('lostpointercapture',()=>swiping=false)
 $('#view').addEventListener('glassmove',e=>{cursor=e.detail;queue()})
 $('.spread').addEventListener('pointerdown',()=>{armed=true;autoplay?.()})
 $('.spread').addEventListener('keydown',()=>{armed=true;autoplay?.()})
 Promise.all([document.fonts.load('500 120px Atelier','тут'),document.fonts.load('italic 500 120px Atelier','уют'),...imgs.map(i=>i.decode())]).then(()=>{
  compose();new ResizeObserver(compose).observe(host)
  if(!reduced&&!armed)autoplay=transition(2.45,t=>{cursor=.96*(1-t)*100;draw()})
 }).catch(()=>{cv.hidden=true})
}
