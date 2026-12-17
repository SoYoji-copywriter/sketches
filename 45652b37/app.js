const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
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
const chat=$('#chat'),controls=[...document.querySelectorAll('a,button:not(#chat),select,input,textarea,.upload,summary,.piece p,.legendText p,.ticket p,.story p,.foliohead h2,.tools p,.pick p')]
let pending=false
function positionChat(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  const b=chat.getBoundingClientRect()
  chat.classList.toggle('away',window.scrollY<innerHeight*2.7||controls.some(c=>{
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



const story=$('.story'),stage=$('.stage'),canvas=$('#model'),salon=$('#salon'),grip=$('#grip')
const types=['Полки','Штанга','Обувь'],names=['полки','штанга и ящики','полки для обуви']
const state={parts:[0,1,2],width:300,chosen:1,style:0,turn:0,shut:0,inspect:0,night:0,progress:0}
const goal={inspect:0,shut:0,night:0,turn:0}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,u)=>a+(b-a)*u
function phase(p,a,b){let v=clamp((p-a)/(b-a));return v*v*(3-2*v)}
let studio,failed=false,queued=0,previous=0,lastPaint=-1,dirty=true,snapDirty=true
function invalidate(){dirty=true;snapDirty=true;request()}
function request(){if(!queued)queued=requestAnimationFrame(paint)}
function show(sel,a){
 const b=$(sel);b.style.opacity=a;b.inert=a<.62
}
function span(){return story.offsetHeight-stage.offsetHeight}
function go(f,instant=false){scrollTo({top:story.offsetTop+span()*f,behavior:instant||reduced?'instant':'smooth'})}
function paint(now){
 queued=0
 const w=canvas.clientWidth,h=canvas.clientHeight,top=story.getBoundingClientRect().top
 if(!w||!h)return
 const p=clamp(-top/span()),mob=w<=840
 const dt=Math.max(.001,Math.min(.06,(now-previous)/1000))
 previous=now
 for(const k of Object.keys(goal)){
  let dest=goal[k]
  if(k==='inspect'&&state.shut>.002)dest=0
  if(k==='shut'&&state.inspect>.002)dest=0
  if(state[k]!==dest){
   let n=1-Math.exp(-dt*(k==='turn'?16:9))
   state[k]=reduced||Math.abs(state[k]-dest)<.002?dest:mix(state[k],dest,n)
   request();dirty=true;snapDirty=true
  }
 }
 if(!dirty&&p===lastPaint&&!(p===1&&snapDirty&&!failed))return
 dirty=false;lastPaint=p
 const v=failed?phase(p,0,.7):p
 const approach=phase(v,.01,.355)
 const z=Math.max(w/630,h/420)*(1+approach*.66)
 const roomCx=mix(mob?w*1.14:w*.52,w*.5,approach)
 const x=Math.min(0,Math.max(w-630*z,roomCx-327.5*z)),y=Math.min(0,Math.max(h-420*z,mix(h*.424,h*.5,approach)-170*z))
 state.zoom=z;state.px=x+327.5*z;state.py=y+170*z
 salon.style.width=(630*z)+'px';salon.style.height=(420*z)+'px'
 salon.style.transform='translate3d('+x+'px,'+y+'px,0)'
 const open=phase(v,.018,.272),enter=phase(v,.16,.42)
 const left=Math.max(0,(x+246*z)*(1-enter)),right=Math.max(0,(w-x-(409+Math.min(open,.84)*163)*z)*(1-enter))
 const roof=Math.max(0,(y+46*z)*(1-enter)),floor=Math.max(0,(h-y-294*z)*(1-enter))
 canvas.style.clipPath='inset('+[roof,right,floor,left].join('px ')+'px)'
 const shade=failed?phase(v,.12,.95):phase(v,.239,.39)
 $('.studioBack').style.opacity=shade
 $('#room').style.opacity=1-shade
 grip.style.left=Math.min(w-48,x+(246+163*open)*z)+'px'
 grip.style.top=(mob?h*.582:state.py)+'px'
 grip.style.opacity=1-phase(v,.02,.105);grip.style.pointerEvents=v>.11?'none':'auto';grip.tabIndex=v>.11?-1:0;show('.intro',1-phase(v,.012,.104));show('.credit',1-phase(v,.025,.14))
 show('.skip',(phase(v,.12,.26)-phase(v,.78,.9))*(failed?0:1))
 $('.bar i').style.transform='scaleX('+v+')'
 show('#caption1',failed?0:phase(v,.21,.32)-phase(v,.435,.514))
 show('#caption2',failed?0:phase(v,.514,.596)-phase(v,.712,.79))
 const ready=phase(v,.865,.98)
 const mask=phase(v,.81,.94)*state.inspect
 canvas.style.setProperty('--edge1',mix(100,mob?39:45,mask)+'%')
 canvas.style.setProperty('--edge2',mix(115,mob?46:(w<1141?60:64),mask)+'%')
 show('.control',ready);show('.tools',ready)
 if(failed)show('#noGL',shade)
 state.progress=p
 if(studio&&p>.003){
  try{studio.render(state)}catch(e){fallback(e)}
 }
 canvas.style.opacity=phase(v,.002,.023)
 if(p>.998&&!queued&&snapDirty)capture()
}
function capture(){
 if(!studio||failed)return
 studio.elevation($('#elevation'))
 const room=$('.roomResult')
 room.hidden=false;$('.switch').hidden=false
 // Preserve the model's aspect ratio. At maximum widths it fills the available opening.
 const wide=Math.min(.766,.5905*(state.width/250)/1.5)
 room.style.setProperty('--sw',wide*100+'%')
 room.style.setProperty('--sh',Math.min(.5905,wide*1.5/(state.width/250))*100+'%')
 facade(!!goal.shut);$('.alt').hidden=true;$('#save').hidden=false;snapDirty=false
}
function facade(v){
 $('.roomResult').classList.toggle('outside',v)
 press($('#outside'),v);press($('#inside'),!v)
}
$('#outside').onclick=()=>facade(true)
$('#inside').onclick=()=>facade(false)
$('#save').onclick=async()=>{
 const pic=$('#elevation'),paper=el('canvas'),w=1600
 paper.width=w;paper.height=1340
 const c=paper.getContext('2d')
 c.fillStyle='#f6efe3';c.fillRect(0,0,w,1340)
 c.fillStyle='#34291c';c.font='700 36px M';c.fillText('Ш А Н Д О Р    /    С У Р Г У Т',80,100)
 c.textAlign='right';c.fillText('+7 932 411-19-56',1520,100)
 c.strokeStyle='#baa481';c.lineWidth=2;c.beginPath();c.moveTo(80,144);c.lineTo(1520,144);c.stroke()
 const scale=Math.min(1440/pic.width,790/pic.height),l=(1600-pic.width*scale)/2
 c.drawImage(pic,l,190+(790-pic.height*scale)*.5,pic.width*scale,pic.height*scale)
 c.beginPath();c.moveTo(l,1020);c.lineTo(1600-l,1020)
 for(const x of [l,1600-l]){c.moveTo(x,1005);c.lineTo(x,1035)}
 c.stroke();c.textAlign='center';c.font='700 36px M';c.fillText('Ширина стены '+state.width+' см    /    '+colors[state.style].textContent+' тон фасадов',800,1090)
 c.font='500 29px M';c.fillText(state.parts.map((v,i)=>(i+1)+'. '+names[v]).join('    ·    '),800,1160,1440)
 c.font='500 24px M';c.fillStyle='#765a3c';c.fillText('Эскиз для обсуждения. Размеры и конструкцию нужно уточнить при замере.',800,1260)
 const link=el('a');link.download='Шандор-'+state.width+'см.jpg';link.href=paper.toDataURL('image/jpeg',.94);link.click()
}
function fallback(error){
 if(failed)return
 $('.roomResult').hidden=$('.switch').hidden=$('#save').hidden=true;$('.alt').hidden=false
 failed=true;studio=null;canvas.style.visibility='hidden'
 $('#noGL').hidden=false;document.body.classList.add('flat')
 $('.enter').innerHTML='Собрать шкаф <span>↓</span>'
 invalidate()
}
const colors=all('.finish button')
function update(){
 const parts=state.parts
 state.width=range('width')
 $('#amount').textContent=parts.length+' '+(parts.length<5?'секции':'секций')
 $('#minus').disabled=parts.length===2;$('#plus').disabled=parts.length===5
 $('#widthOut').value=state.width+' см'
 $('.receipt').textContent=state.width+' см'
 $('#modules').replaceChildren()
 parts.forEach((v,i)=>{
  const b=el('button');b.innerHTML='<span>0'+(i+1)+' ↻</span>'+types[v]
  b.setAttribute('aria-label','Секция '+(i+1)+', '+names[v]+'. Изменить')
  b.onclick=()=>{state.parts[i]=(v+1)%3;state.chosen=i;goal.shut=goal.inspect=0;update();$('#modules').children[i].focus({preventScroll:true})}
  $('#modules').append(b)
 })
 const color=colors[state.style].textContent
 colors.forEach((b,i)=>press(b,state.style===i))
 $('.finish span').textContent='Фасады · '+color.toLowerCase()
 $('#drawer').disabled=!parts.includes(1)
 $('#drawer').textContent=goal.inspect?'Общий вид':parts.includes(1)?'Открыть ящик':'Нет ящика'
 $('#doors').textContent=goal.shut?'Открыть шкаф':'Закрыть фасады'
 document.body.style.setProperty('--flatwidth',70+30*(state.width-120)/480+'%');if(failed)$('#fallback').classList.toggle('closed',!!goal.shut)
 $('#night').textContent=goal.night?'День':'Вечер'
 press($('#night'),goal.night===1)
 const ratio=state.width/parts.length
 $('#notice').textContent=ratio<43?'Секции узкие. Возможность такого наполнения нужно проверить на замере.':ratio>126?'Широкие секции показаны с дополнительными перегородками.':'Эскиз для обсуждения. Точные размеры определим на замере.'
 const bays=parts.map(n=>'<div class="bay bay'+n+'"></div>').join('')
 $('#fallback').innerHTML=$('.alt').innerHTML=bays
 document.body.style.setProperty('--tone',['none','brightness(.67) saturate(1.3)','grayscale(.93) brightness(.46)'][state.style])
 $('#summary').innerHTML='<div><span>Фасады</span>'+color+' тон</div>'+parts.map((n,k)=>'<div><span>Секция 0'+(k+1)+'</span>'+names[n]+'</div>').join('')
 refresh();invalidate()
}
function refresh(){
 const parts=state.parts
 const series=parts.reduce((a,n)=>{if(a.length&&a.at(-1).n===n)a.at(-1).k++;else a.push({n,k:1});return a},[])
 const list=series.map(({n,k})=>(k>1?k+' '+(k===5?'секций':'секции')+' ':'секция ')+['с полками','со штангой и ящиками','для обуви'][n]).join(', ')
 $('#message').value='Здравствуйте! Хочу шкаф со скрытыми направляющими. Ширина стены '+state.width+' см. Слева направо: '+list+'. Тон фасада: '+colors[state.style].textContent.toLowerCase()+'. '+form.elements.note.value
 $('#copy').innerHTML='Скопировать текст <span>↗</span>'
}
form.elements.note.oninput=refresh
$('#width').oninput=()=>{goal.inspect=0;update()}
$('#rotate').oninput=e=>{goal.turn=(+e.target.value+18)*Math.PI/180;goal.inspect=0;update()}
colors.forEach((b,i)=>b.onclick=()=>{state.style=i;facade(true);goal.shut=1;goal.inspect=0;update()})
$('#minus').onclick=()=>{if(state.parts.length>2)state.parts.pop();goal.shut=goal.inspect=0;update()}
$('#plus').onclick=()=>{if(state.parts.length<5)state.parts.push(0);goal.shut=goal.inspect=0;update()}
$('#doors').onclick=()=>{goal.inspect=0;goal.shut=1-goal.shut;update()}
$('#drawer').onclick=()=>{goal.shut=0;goal.inspect=1-goal.inspect;state.chosen=state.parts.indexOf(1);update()}
$('#night').onclick=()=>{goal.night=1-goal.night;update()}
$('.match').onclick=()=>{state.parts=[0,1,0,1];goal.shut=goal.inspect=0;state.style=2;update()}
for(const b of all('[data-pic]'))b.onclick=()=>{
 const k=+b.dataset.pic
 all('[data-pic]').forEach(x=>press(x,b===x))
 all('.real img').forEach((img,i)=>{const j=i?[3,0,1,2][k]:k;img.src='img/'+j+'.webp';img.alt='Шандор Мебель · '+all('[data-pic]')[j].textContent})
 $('.plates span').textContent='Фото мастерской / 0'+(k+1)+' из 04'
}
all('[data-go]').forEach(b=>b.onclick=()=>go(failed||reduced?1:+b.dataset.go))
let startX=0,distance=0
grip.onpointerdown=e=>{startX=e.clientX;distance=0;grip.setPointerCapture(e.pointerId)}
grip.onpointermove=e=>{if(grip.hasPointerCapture(e.pointerId)){distance=Math.abs(e.clientX-startX);go(.33*clamp(distance/(.34*innerWidth)),true)}}
grip.onpointerup=e=>{if(distance<5)go(.32)}
grip.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(.32)}}
new ResizeObserver(invalidate).observe(canvas)
addEventListener('scroll',request,{passive:true})
addEventListener('resize',invalidate)
canvas.addEventListener('webglcontextlost',fallback)
update()
import('./wardrobe.js?v=4').then(m=>{studio=m.studio(canvas,invalidate);invalidate()}).catch(fallback)
