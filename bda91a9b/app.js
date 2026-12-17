const brand='LUX Мебель · Красноярск',tel='+7 913 509-83-23',kind='l'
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
 import('./studio.js?v=1').then(m=>{studio=m.studio(cv);redraw()}).catch(fallback)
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


const main=$('#screen'),source=$('#source'),layers=[]
let lamps=[true,true],energy=[1,1],cancel=()=>{},page=-1
function lights(){
 const w=1536,h=1024,a=make('canvas')
 a.width=w;a.height=h
 const g=a.getContext('2d')
 g.drawImage(source,0,0,w,h)
 const src=g.getImageData(0,0,w,h).data
 const data=Array.from({length:3},()=>g.createImageData(w,h)),[dark,shelf,work]=data.map(i=>i.data)
 const bands=[54,267,450,621,787]
 for(let y=0,d=0;y<h;y++){
  const y0=bands.filter(b=>b<=y).pop()||-300
  const depth=y-y0
  const base=y>55&&y<940?.28+.81*Math.exp(-depth/123):0
  const rim=y<944?Math.exp(-Math.abs(depth-2)/2.8):0
  const line=Math.exp(-Math.abs(y-445)/4)
  const down=y<441?Math.exp(-Math.abs(y-441)/15):y<678?1.09-(y-441)/480:.15*Math.exp(-(y-678)/63)
  for(let x=0;x<w;x++,d+=4){
   const inCase=ease(x,152,169)*(1-ease(x,335,355))
   const inZone=ease(x,568,593)*(1-ease(x,1470,1512))
   const side=Math.exp(-Math.abs(x-170)/11)+Math.exp(-Math.abs(x-335)/11)
   const lit=inCase*(base+.39*side),led=(rim*165+side*base*106)*inCase
   const task=down*inZone*(.93+.07*Math.cos(.023*x)),strip=line*inZone*146
   for(let j=0;j<3;j++){
    const c=src[d+j]
    dark[d+j]=c*(.39+j*.106)+j*2
    shelf[d+j]=(lit*(1.72*c+32)+led)*(1.36-j*.37)
    work[d+j]=(task*(.84*c+29)+strip)*(1.04-j*.185)
   }
   dark[d+3]=shelf[d+3]=work[d+3]=255
  }
 }
 for(const layer of data){const b=make('canvas');b.width=w;b.height=h;b.getContext('2d').putImageData(layer,0,0);layers.push(b)}
 lightFrame()
}
function lightFrame(){
 if(!layers.length)return
 const g=main.getContext('2d')
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(layers[0],0,0)
 g.globalCompositeOperation='lighter'
 for(let i=0;i<2;i++){g.globalAlpha=energy[i]*v('#level')/100;g.drawImage(layers[i+1],0,0)}
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 for(const c of [$('#post'),$('#final')])c.getContext('2d').drawImage(main,0,0,c.width,c.height)
}
source.decode().then(lights)

function setLight(vals){
 lamps=vals;refresh()
 cancel();const start=energy.slice()
 cancel=transition(.49,p=>{energy=lamps.map((t,i)=>mix(start[i],+t,p));lightFrame()})
}
all('[data-lamp]').forEach(b=>b.onclick=()=>setLight(lamps.map((k,i)=>i===+b.dataset.lamp?!k:k)))
all('.presets button').forEach((b,i)=>b.onclick=()=>{ $('#level').value=[100,85,35][i];setLight([[false,true],[true,true],[true,false]][i])})
$('#level').oninput=()=>{if(!lamps.some(Boolean))setLight([true,true]);else{refresh();lightFrame()}}
const script=stage('#theatre',(p,w,h)=>{
 const i=p<.28?0:p<.66?1:2
 if(page!==i){
  page=i;$('#number span').textContent='0'+(i+1)
  $('#phase').textContent=['Красноярск · Кухни на заказ','За стеклом','Для готовки'][i]
  $('h1').innerHTML=['Что оставить <em>включённым?</em>','Свет в <em>витрине</em>','Вдоль <em>столешницы</em>'][i]
  $('#subtitle').textContent=['Попробуйте оба выключателя. Выберите свет для своего вечера.','Посмотрите, как меняются блики на стекле и силуэты бокалов.','Лента под шкафами освещает фартук и край рабочей поверхности.'][i]
  $('#next').textContent=['Рассмотреть свет ↓','К столешнице ↓','Выбрать яркость ↓'][i]
 }
 const t=reduced?[0,.45,.93][i]:p,zoom=ease(t,.06,.42),pan=ease(t,.48,.86)
 const z=1+zoom*1.04-.46*pan
 const cw=main.clientWidth,ch=main.clientHeight,real=Math.max(cw,ch*1.5)
 const offset=(real-cw)*(w<=850?.17:.25)
 const x=mix(.16,.66,pan)*real-offset
 main.style.transform='translate3d('+Math.max((1-z)*cw,Math.min(0,cw*.5-z*x))*zoom+'px,'+ch*(.45-(.45+pan*.02)*z)+'px,0) scale('+z+')'
})
$('#next').onclick=()=>page===2?$('#lights').scrollIntoView():script.seek(page===0?.455:.9)
let angle=false
$('#angle').onclick=()=>{
 angle=!angle
 const row=$('.print');row.append(row.firstElementChild)
 $('.caption span').textContent=angle?'Поворот кухни':'Высокая витрина'
}
const selected=()=>['Без подсветки','Только витрина','Рабочая зона','Обе зоны'][+lamps[0]+2*lamps[1]]
function sync(){
 all('[data-lamp]').forEach(b=>press(b,lamps[+b.dataset.lamp]))
 all('.presets button').forEach((b,i)=>press(b,lamps[0]===(i!==0)&&lamps[1]===(i!==2)&&v('#level')===[100,85,35][i]))
 $('#summary').textContent=selected()
 $('#answerLight').textContent=lamps.some(Boolean)?'Яркость на эскизе '+v('#level')+'%. Точный свет подберём с учётом вашей кухни.':'На эскизе свет выключен. Можно обсудить кухню без встроенной подсветки.'
}
function message(){return 'Алексей, здравствуйте! Интересует кухня с витриной. Мой выбор по освещению: '+['без подсветки','только витрина','только рабочая зона','витрина и рабочая зона'][+lamps[0]+2*lamps[1]]+'.'+(lamps.some(Boolean)?' Яркость в примере '+v('#level')+'%.':'')}
function poster(g){
 cancel();energy=lamps.map(Number);lightFrame()
 g.fillStyle='#191713';g.fillRect(0,0,1600,1320);fit(g,main,0,0,1600,1032)
 txt(g,selected()+(lamps.some(Boolean)?'    /    '+v('#level')+'%':''),62,1148,75,'#ffdea6');txt(g,brand+'    ·    '+tel+'    /    Визуализация',66,1260,39,'#eadfd0')
}

// Камера и два источника света. После показа возвращаем настройки посетителя.
const tour=$('#tour'),host=$('#theatre')
let showFrame=0,snapshot,beat=-1
function halt(){
 if(!showFrame)return
 cancelAnimationFrame(showFrame);showFrame=0;beat=-1
 tour.textContent='▷  Обзор за 12 секунд'
 setLight(snapshot)
}
tour.onclick=()=>{
 if(showFrame){halt();return}
 snapshot=lamps.slice()
 tour.textContent='Ⅱ  Остановить обзор'
 const start=performance.now(),y=host.getBoundingClientRect().top+scrollY
 function run(t){
  const progress=clamp((t-start)/12000)
  const frame=progress<.075?0:progress<.535?1:progress<.78?2:3
  if(frame!==beat){beat=frame;setLight([[false,false],[true,false],[false,true],[true,true]][beat])}
  const travel=.44*ease(progress,.04,.32)+.49*ease(progress,.43,.70)-.93*ease(progress,.82,1)
  scrollTo({top:y+(host.offsetHeight-host.firstElementChild.offsetHeight)*travel,behavior:'instant'})
  if(progress<1)showFrame=requestAnimationFrame(run)
  else halt()
 }
 showFrame=requestAnimationFrame(run)
}
for(const type of ['pointerdown','wheel','touchmove','keydown'])addEventListener(type,e=>{if(e.target!==tour||type==='wheel'||type==='touchmove')halt()},{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})

refresh()
