const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary()+extras();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=(active(finish)?sets[plan][0]:'Фасады на выбор')+' · '+(active(wood)?'Дуб Вотан':'Столешница на выбор')
 const receipt=$('.receipt')
 if($('.layout')||$('.entry')){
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
let edited=false
let api,plan=0,opened=false,light=false,above=false,loading=false
const sets=[['Силк Нефрит','Дуб Вотан','#75ad9f',2600,3150],['Берлин','Дуб Вотан','#8d8a85',2900,2280]]
const finish=$('#finish'),wood=$('#oak')
function apply(){
 const s=sets[plan],chosen=active(finish),oak=active(wood)
 finish.style.setProperty('--color',s[2])
 finish.textContent=s[0];wood.textContent=s[1]
 if(!api)return
 api.set({layout:'corner',lengths:[range('left')/1000,range('right')/1000],talls:plan?[]:[{r:0,at:'e',kind:'oven'}],hobOven:!!plan,handles:'profile',facade:{color:chosen?s[2]:'#e1ded6',finish:'film'},upper:{color:chosen?s[2]:'#e1ded6',finish:'film'},top:{kind:oak?'oak':'stone',color:oak?'#c2976d':'#e0dbd2'},apron:{kind:oak&&plan===0?'oak':'stone',color:oak&&plan===0?'#ab7951':'#cbc4b9'}})
 api.view(above?'top':'corner',true);api.open(opened);api.night(light)
}
function fail(){$('.model').innerHTML='<img src="img/0.webp" alt="Фото угловой кухни"><p>3D недоступно. Можно выбрать проект ниже и отправить размеры.</p>';$('#build').textContent='К фотографиям ↓';$('#build').onclick=()=>location.hash='work'}
async function mount(){
 if(loading||api)return
 loading=true
 try{
 const lib=await import('./kitchen3d.js');api=await lib.mount($('canvas'),{maxDpr:1.55,window:false,tone:{wall:'#eadfcd',floor:'#d3ae8c'},fitPortrait:{h:.75,w:1.09},extra:({cam})=>({late(){const z=above?1:1.055;if(cam.zoom!==z){cam.zoom=z;cam.updateProjectionMatrix()}}}),wheel:'off',onFail:fail})
 if(!api)return fail()
 apply();api.appear(1);api.win(1);if(playPending)playSequence();$('#build').disabled=false
 }catch{fail()}
}
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();mount()}},{rootMargin:'320px'}).observe($('.model'))
for(const b of [finish,wood])b.onclick=()=>{press(b,!active(b));apply();refresh()}
for(const b of all('[data-plan]'))b.onclick=()=>{
 plan=+b.dataset.plan;const s=sets[plan];all('[data-plan]').forEach(el=>press(el,el===b))
 if(!edited){$('#left').value=s[3];$('#right').value=s[4]}press(finish,true);press(wood,true)
 all('.both img').forEach((img,i)=>img.src='img/'+(2*plan+i)+'.webp')
 apply();refresh()
}
for(const x of all('[data-unit]'))x.addEventListener('input',()=>{edited=true;apply()})
let playPending=false
$('#build').onclick=async()=>{
 press(finish,true);press(wood,true);refresh();if(!api){playPending=true;await mount();return}apply();playSequence()
}
function playSequence(){
 playPending=false
 $('.model').scrollIntoView({block:'center'})
 if(!reduced){api.appear(-1);api.replay();api.shot({az:1.1,el:.34,zm:.9},0);api.shot({az:.46,el:.1,zm:1},2.1);clearTimeout(window.returnShot);window.returnShot=setTimeout(()=>api.shot(null,.55),2200)}
}
$('#open').onclick=e=>{api?.open(opened=!opened);e.target.textContent=opened?'Закрыть шкафы':'Открыть шкафы'}
$('#glow').onclick=e=>{api?.night(light=!light);e.target.textContent=light?'День':'Вечер'}
$('#rotate').onclick=e=>{above=!above;api?.view(above?'top':'corner',reduced);e.target.textContent=above?'Под углом':'Сверху'}
let stateTimer
for(const x of all('[data-unit]'))x.addEventListener('input',()=>{$('#originSize').textContent='Ваши размеры.'})
function updateView(){
 if(!api)return
 try{
  const pic=api.picture()
  if(pic.length>1000)$('.finalRender').src=pic
 }catch{}
}
new IntersectionObserver(([e])=>{if(e.isIntersecting){mount().then(updateView);setTimeout(updateView,800)}}).observe($('#brief'))
function drawResult(){
 $('#measurements').textContent=range('left')+' × '+range('right')+' мм'
 clearTimeout(stateTimer);stateTimer=setTimeout(()=>{if($('#brief').getBoundingClientRect().top<innerHeight)updateView()},520)
}
$('.kitchen .action').onclick=e=>{e.preventDefault();$('#build').click()}

function summary(){
 const s=sets[plan]
 $('#detail').src='img/'+(plan?3:1)+'.webp';$('#description').textContent='Фасады МДФ «'+s[0]+'», корпус «'+(plan?'Базальт':'Дуб Вотан')+'», столешница «Дуб Вотан». Глубина 600 мм.'
 return 'Руслан, прошу рассчитать угловую кухню '+range('left')+' × '+range('right')+' мм. Ориентир по планировке '+s[3]+' × '+s[4]+' мм. '+(active(finish)?'Фасады «'+s[0]+'». ':'Фасады подберём. ')+(active(wood)?'Столешница «Дуб Вотан».':'Столешницу подберём.')
}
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
const lens=$('#lens'),frame=$('.loupe')
function magnify(x,y){
 const w=frame.clientWidth,h=frame.clientHeight,r=lens.offsetWidth/2
 lens.style.left=Math.max(r,Math.min(w-r,x*w))+'px';lens.style.top=Math.max(r,Math.min(h-r,y*h))+'px'
 lens.style.backgroundImage='url("'+$('#detail').src+'")';lens.style.backgroundSize=w*2.15+'px '+h*2.15+'px'
 lens.style.backgroundPosition=(r-w*x*2.15)+'px '+(r-h*y*2.15)+'px'
}
function examine(){
 all('[data-zoom]').forEach((b,k)=>press(b,plan===k))
 $('#material').textContent='МДФ «'+sets[plan][0]+'» · Столешница «Дуб Вотан»'
 magnify(.5,.57)
}
all('[data-plan]').forEach(b=>b.addEventListener('click',examine))
all('[data-zoom]').forEach((b,k)=>b.onclick=()=>all('[data-plan]')[k].click())
frame.onpointermove=e=>{const r=frame.getBoundingClientRect();magnify((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}
$('#lensPos').oninput=e=>magnify(e.target.value/100,.58)
new ResizeObserver(examine).observe(frame)
examine()

const tour=el('button');tour.id='orbit';tour.textContent='Кинообзор · 9 сек'
$('#build').after(tour)
const watch=el('button');watch.className='watch';watch.textContent='▷  Облететь кухню в 3D'
$('.kitchen .action').after(watch)
watch.onclick=()=>{$('.model').scrollIntoView({block:'center'});tour.click()}
let film=[],running=false
function pauseFilm(){
 film.forEach(clearTimeout);film=[];tour.textContent='Кинообзор · 9 сек'
 if(running){running=false;api.shot(null,.55);api.night(light);api.open(opened)}
}
tour.onclick=async()=>{
 if(running)return pauseFilm()
 await mount();if(!api){tour.textContent='3D недоступно';return}
 clearTimeout(window.returnShot)
 $('.model').scrollIntoView({block:'center'})
 running=true;tour.textContent='Остановить обзор'
 const shot=(az,el,zm,t)=>api.shot({az,el,zm},reduced?0:t)
 shot(.24,.25,.86,0);shot(.88,.16,1.08,2.7)
 film.push(setTimeout(()=>{api.open(true);shot(1.16,.5,1.07,2.5)},2700),setTimeout(()=>{api.open(false);api.night(true);shot(.52,.12,.97,3.2)},5400),setTimeout(pauseFilm,9000))
}
document.addEventListener('pointerdown',e=>{if(running&&e.target!==tour)pauseFilm()})
document.addEventListener('keydown',e=>{if(running&&e.target!==tour)pauseFilm()})
