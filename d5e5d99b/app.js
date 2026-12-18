const brand='Тут Уют · Москва',tel='+7 904 092-05-43'
function writingPaper(height,paper,ink){
 const canvas=make('canvas')
 canvas.width=1080;canvas.height=height
 const g=canvas.getContext('2d')
 function block(x,y,w,h,bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}
 block(0,0,1080,height,paper)
 function label(str,x,y,style,color=ink,width=940,h=43){
  g.font=style;g.fillStyle=color
  let row=''
  for(const word of str.split(' ')){
   if(g.measureText(row+word).width>width&&row){g.fillText(row.trim(),x,y,width);row='';y+=h}
   row+=word+' '
  }
  g.fillText(row.trim(),x,y,width)
  return y
 }
 function image(el,x,y,w,h){
  if(!el?.naturalWidth)return
  const factor=Math.max(w/el.naturalWidth,h/el.naturalHeight)
  g.drawImage(el,(el.naturalWidth-w/factor)/2,(el.naturalHeight-h/factor)/2,w/factor,h/factor,x,y,w,h)
 }
 function save(name){
  canvas.toBlob(file=>{
   if(!file)return
   const link=make('a')
   link.href=URL.createObjectURL(file);link.download=name+'.jpg';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/jpeg',.94)
 }
 return {label,image,block,save,g}
}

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

const spreads=[
 {zone:3,title:'Ванная',time:'07:30',photo:'morning.jpg',detail:5,lead:'Утро у зеркала',copy:'Слева от раковины стоит стиральная машина. Общая столешница объединяет её с тумбой.',ask:'Где поставить стиральную машину?',topic:'Стиральная машина',opts:['Под столешницей','Отдельно'],pos:'50% 56%'},
 {zone:0,title:'Кухня',time:'08:15',photo:'4.webp',detail:1,lead:'Первая чашка',copy:'На кухне всё рядом. Чашку можно сполоснуть у стены, повернуться и поставить на круглый стол.',ask:'Где вам удобнее мыть посуду?',topic:'Мойка',opts:['У стены','У окна'],pos:'38% 53%'},
 {zone:2,title:'Прихожая',time:'19:10',photo:'2.webp',detail:2,lead:'Пара у двери',copy:'Под правыми дверцами оставили нишу. Обувь на каждый день можно убрать, даже если руки заняты.',ask:'Где оставить обувь?',topic:'Обувь',opts:['В открытой нише','За дверцей'],pos:'70% 70%'},
 {zone:1,title:'Спальня',time:'23:00',photo:'3.webp',detail:0,lead:'Перед сном',copy:'Свет проходит вдоль изголовья. Осталось решить, куда вывести выключатель, чтобы не вставать с кровати.',ask:'С какой стороны выключать свет?',topic:'Выключатель у кровати',opts:['Слева','Справа','С двух сторон'],pos:'38% 66%'}
]
const samples=[
 ['Винная плитка','На фартуке кухни оттенок повторяет цвет пледа в спальне.',4,'47% 47%','винный фартук'],
 ['Тёплое дерево','Открытый стеллаж обрамляет изголовье и заменяет прикроватную тумбу.',3,'26% 47%','стеллаж под дерево'],
 ['Зелёная обивка','Вдоль дивана и изголовья тянется одна зелёная полоса. Комната кажется длиннее.',1,'85% 63%','зелёную обивку'],
 ['Рифлёное стекло','Перегородка рассеивает свет и прикрывает кровать со стороны стола.',0,'43% 43%','рифлёное стекло']
]
const chosen=new Set([0]),replies=['','','',''],fabric=new Set()
let current=0,fabricId=0
const days=all('.ribbon button'),paper=$('.spreadsheet'),folio=$('.folio')
function turn(old,forward){
 if(reduced)return
 const mobile=matchMedia('(max-width:880px)').matches
 const dir=forward?1:-1
 old.classList.add('ghost')
 old.setAttribute('aria-hidden','true')
 old.inert=true
 all('[id]',old).forEach(n=>{n.classList.add('copy-'+n.id);n.removeAttribute('id')})
 all('img',old).forEach(el=>{el.loading='eager'})
 folio.append(old)
 const from=forward?'.leaf':'.cover',to=forward?'.cover':'.leaf'
 const origin=forward?'left center':'right center'
 const spec={duration:770,easing:'cubic-bezier(.36,.03,.19,1)',fill:'both'}
 if(mobile){
  old.style.transformOrigin=origin
  const swap=old.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-83*dir)+'deg) translateZ(8px)',filter:'brightness(.76)',opacity:1,offset:.72},{transform:'rotateY('+(-92*dir)+'deg)',opacity:0}],{...spec,duration:575})
  swap.onfinish=()=>old.remove()
 }else{
  const front=$(from,old),back=$(to,paper).cloneNode(true)
  front.style.transformOrigin=origin
  all('[id]',back).forEach(n=>{n.classList.add('copy-'+n.id);n.removeAttribute('id')})
  Object.assign(back.style,{position:'absolute',top:'0',left:forward?'0':'50%',width:'50%',height:'100%',zIndex:'3'})
  old.append(back)
  front.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-90*dir)+'deg)',filter:'brightness(.65)',offset:.46},{transform:'rotateY('+(-90*dir)+'deg)',opacity:0}],spec).onfinish=()=>old.remove()
  back.animate([{transform:'rotateY('+(90*dir)+'deg)',filter:'brightness(.68)',opacity:0},{transform:'rotateY('+(90*dir)+'deg)',filter:'brightness(.68)',opacity:1,offset:.46},{transform:'rotateY(0deg)',filter:'brightness(1)'}],spec)
  back.style.transformOrigin=forward?'right center':'left center'
 }
}
function page(i,forward=i>current,init=false){
 if(!init&&i===current)return
 $('.ghost')?.remove()
 const copy=init?null:paper.cloneNode(true)
 current=i
 const s=spreads[i],photo=$('.cover img')
 photo.src='img/'+s.photo;photo.style.objectPosition=s.pos
 photo.alt=s.title+' · ЖК «Дмитровское небо». Визуализация студии «Тут Уют»'
 updateImage($('.pair img'),s.detail,['Раковина и стиральная машина','Стол у перегородки','Ручки на фасадах у входа','Перегородка у изголовья'][i]+'. Визуализация студии')
 $('.pair .view').classList.toggle('handles',i===2)
 $('.clock').replaceChildren(s.time.slice(0,2),make('em',s.time.slice(2)))
 $('#chapter').textContent=s.title
 $('#caption').textContent=s.lead
 $('#prose').textContent=s.copy
 $('#question').textContent=s.ask
 $('.choices').replaceChildren(...s.opts.map(t=>{
  const b=make('button',t)
  b.onclick=()=>{replies[i]=replies[i]===t?'':t;chosen.add(i);refresh()}
  return b
 }))
 $('#pageNo').textContent='0'+(i+1)+' / 04'
 $('#next').replaceChildren(i===3?'К палитре':'Листать',make('span',i===3?'↓':'→'))
 days.forEach((b,j)=>press(b,j===i))
 $('#bookmark').setAttribute('aria-label','Включить в памятку · '+s.title)
 if(copy){refresh();turn(copy,forward)}
}
days.forEach((b,i)=>b.onclick=()=>page(i))
$('#prev').onclick=()=>page((current+3)%4,false)
$('#next').onclick=()=>current===3?here('#palette'):page(current+1,true)
$('#rooms').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const f=e.key==='ArrowRight';page((current+(f?1:3))%4,f)}}
let originX=null,swiped=false
$('.cover').addEventListener('pointerdown',e=>{originX=e.clientX;swiped=false})
$('.cover').addEventListener('pointercancel',()=>originX=null)
$('.cover').addEventListener('pointerup',e=>{
 if(originX===null||Math.abs(e.clientX-originX)<52)return
 const f=e.clientX<originX;swiped=true;originX=null;page((current+(f?1:3))%4,f)
})
$('.cover').addEventListener('click',e=>{if(swiped){e.stopPropagation();swiped=false}},true)
$('#bookmark').onclick=()=>{chosen.has(current)?chosen.delete(current):chosen.add(current);refresh()}
page(0,true,true)
function sample(i){
 fabricId=i
 const [title,desc,number,pos]=samples[i]
 $('.textiles small').textContent='Материалы · 0'+(i+1)+' / 04'
 $('.focus h3').textContent=title
 $('.focus p').textContent=desc
 updateImage($('.focus img'),number,title+' · Визуализация проекта студии')
 $('.focus img').style.objectPosition=pos
 if(!reduced)$('.focus .view').animate([{clipPath:'inset(0 90% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:480,easing:'cubic-bezier(.22,.62,.11,1)'})
}
group('.flatlay button',sample);sample(0)
$('.saveMat').onclick=()=>{fabric.has(fabricId)?fabric.delete(fabricId):fabric.add(fabricId);refresh()}
group('#phases button',i=>phase=i)
const picked=()=>spreads.map((s,i)=>i).filter(i=>chosen.has(i))
const instruction=i=>phases[phase][1][spreads[i].zone]
const decision=i=>replies[i]?spreads[i].topic+' '+replies[i].toLowerCase():'Решим со студией'
const cuts=[[.25,.25],[.67,.128],[.23,.77],[.78,.74]]
function sync(){
 const selected=picked(),marked=chosen.has(current)
 days.forEach((b,j)=>b.classList.toggle('marked',chosen.has(j)))
 press($('#bookmark'),marked)
 $('#bookmark').textContent=marked?'В памятке':'В памятку'
 all('.choices button').forEach(b=>press(b,marked&&replies[current]===b.textContent))
 press($('.saveMat'),fabric.has(fabricId))
 $('.saveMat').textContent=fabric.has(fabricId)?'✓ В моей палитре':'＋ В мою палитру'
 all('.flatlay button').forEach((b,i)=>b.classList.toggle('selected',fabric.has(i)))
 $('#tally').textContent=selected.length
 $('#tip').textContent=phases[phase][0]
 $('#phase').textContent=choose('#phases button')[0]
 $('#checklist').replaceChildren(...selected.map(i=>{
  const s=spreads[i],row=make('div'),image=make('img'),t=make('div')
  image.src='img/'+s.photo;image.alt=''
  t.append(make('strong',s.title),make('p',decision(i)),make('small',instruction(i)))
  row.append(image,t);return row
 }))
 if(!selected.length)$('#checklist').append(make('p','Выберите комнаты в журнале или начните с общего плана квартиры.'))
 $('#textures').replaceChildren(...[...fabric].map(i=>{
  const b=make('button',samples[i][0]+' ×')
  const chip=make('i')
  chip.style.backgroundPosition=cuts[i].map(n=>(n-.08)/.84*100+'%').join(' ')
  b.prepend(chip)
  b.setAttribute('aria-label','Убрать из палитры · '+samples[i][0])
  b.onclick=()=>{fabric.delete(i);refresh()}
  return b
 }))
}
function message(){
 const zones=['ванную','кухню','прихожую','спальню'],plan=picked()
 const detail=plan.filter(i=>replies[i]).map(i=>decision(i)+'. ')
 return 'Сергей, добрый день! Интересует интерьер и мебель. Мой этап: '+choose('#phases button')[0].toLowerCase()+'. '+(plan.length?'Планирую обустроить '+plan.map(i=>zones[i]).join(', ')+'. ':'Нужна помощь с выбором комнат. ')+detail.join('')+(fabric.size?'В проекте хочу '+[...fabric].map(i=>samples[i][4]).join(', ')+'. ':'')+'С чего начнём?'
}

$('#take').onclick=async()=>{
 const sheet=$('.flatlay img'),images=all('#checklist img')
 if(fabric.size)await sheet.decode().catch(()=>{})
 await Promise.all([document.fonts.ready,...images.map(i=>i.decode().catch(()=>{}))])
 const n=Math.max(picked().length,1),h=570+n*228+Math.ceil(fabric.size/2)*68
 const {label,image,block,save,g}=writingPaper(h,'#fff9ed','#333d29')
 const ink='#76203d'
 block(0,0,1080,171,'#2d3824')
 label('тут уют',60,110,'italic 500 102px Atelier','#fff7ed')
 label('Моя студия',690,83,'500 53px Atelier','#fff7ed')
 label($('#phase').textContent,690,130,'600 32px M','#f3dbe6')
 label('К встрече с Сергеем',60,260,'500 74px Atelier')
 label($('#tip').textContent,62,326,'500 32px M')
 let y=395
 picked().forEach((i,j)=>{
  block(60,y,960,2,'#d7cdb5')
  image(images[j],60,y+16,197,196)
  label(spreads[i].time+'   '+spreads[i].title,287,y+59,'500 57px Atelier',ink)
  label(decision(i),287,y+113,'620 30px M',ink,728)
  label(instruction(i),287,y+161,'480 30px M',undefined,728,38)
  y+=228
 })
 if(!picked().length){label('Начнём с общего плана квартиры.',60,y+104,'italic 500 53px Atelier');y+=228}
 ;[...fabric].forEach((i,j)=>{
  const x=60+(j%2)*480,top=y+Math.floor(j/2)*68
  block(x,top+8,45,43,['#791e30','#8c6047','#657042','#cbc7b9'][i])
  if(sheet.naturalWidth){
   const t=sheet.naturalWidth
   g.drawImage(sheet,(cuts[i][0]-.08)*t,(cuts[i][1]-.08)*t,.16*t,.16*t,x,top+6,47,47)
  }
  label(samples[i][0],x+62,top+42,'540 31px M')
 })
 block(60,h-130,960,2,'#d7cdb5')
 label('Визуализации студии «Тут Уют»',60,h-72,'500 28px M')
 label(tel,668,h-72,'650 33px M',ink)
 save('Тут Уют · Моя студия')
}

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
