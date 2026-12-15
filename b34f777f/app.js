import {mount} from './wardrobe3d.js?v=2'
const $=s=>document.querySelector(s), el=t=>document.createElement(t)
const obs=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('seen',e.isIntersecting)))
document.querySelectorAll('.rule').forEach(r=>obs.observe(r.parentElement))
const inside=$('#inside'), desc=$('#desc'), original=desc.textContent
inside.onclick=()=>{
 const open=$('.photos').classList.toggle('open')
 inside.setAttribute('aria-pressed',open)
 inside.textContent=open?'К фасадам ↖':'А внутри? ↗'
 desc.textContent=open?'Вид из прихожей. Слева полки, справа штанга и место для обуви. Белый ЛДСП, высота 2600 мм, глубина 600 мм.':original
}
let api,opened=true,angle=.32,custom=true,record='',config
const inputs=[['Ширина',1300,3000,1700],['Высота',2000,3000,2600],['Глубина',500,750,600]].map(([name,min,max,value])=>{
 const l=el('label')
 l.innerHTML=name+'<output></output><input aria-label="'+name+'" type="range" min="'+min+'" max="'+max+'" step="10" value="'+value+'">'
 $('#sliders').append(l)
 return l.lastChild
})
const finish=$('#finish'), layout=$('#layout')
function choose(){custom=true;$('#selected').textContent=record;$('#edit').hidden=false}
function update(){
 const [w,h,d]=inputs.map(i=>{i.previousSibling.value=i.value;return +i.value})
 const n=Math.ceil(w/1000),k=layout.selectedIndex
 const secs=Array.from({length:n},(_,i)=>k===2?'shelves':i===1?'rod':k===1?'drawers':'shelves')
 config={w:w/1000,h:h/1000,d:d/1000,secs,front:'ldsp',mz:true,col:['#837d76','#fcfaf2','#383737'][finish.selectedIndex],carc:'#f9f8f3'}
 api?.set(config)
 $('#mm').textContent=w+' × '+h+' × '+d+' мм'
 $('#gap').textContent='Для распашной двери оставьте перед шкафом около '+(Math.ceil(w/n/100)*50+50)+' мм.'
 const price=(w*h/1e6)*(24+8*d/600)+(k===1?14*(n-1):0)+finish.selectedIndex*2
 const rub=x=>(Math.round(price*x)*1000).toLocaleString('ru')
 $('#cost').textContent=rub(.9)+' – '+rub(1.15)+' ₽'
 record='Шкаф по мотивам проекта на Свердлова, 16/1.\n'+$('#mm').textContent+'\n'+finish.value+'. '+layout.value+'.\nПример расчёта\n'+$('#cost').textContent.replaceAll(' ','\u00a0')
 if(custom)choose()
}
inputs.concat(finish,layout).forEach(i=>i.oninput=()=>{custom=true;update();swatches();if(i===layout){switchMode(false);opened=true;doors()}})
$('#take').onclick=()=>{choose();preview()}
function doors(){api?.open(opened);$('#door').textContent=opened?'Закрыть двери':'Открыть двери'}
$('#door').onclick=()=>{opened=!opened;doors()}
$('#left').onclick=()=>api?.view(angle=Math.max(-1,angle-.38),.13)
$('#right').onclick=()=>api?.view(angle=Math.min(1,angle+.38),.13)
$('#reset').onclick=()=>{inputs.forEach(i=>i.value=i.defaultValue);finish.selectedIndex=layout.selectedIndex=0;opened=custom=true;api?.view(angle=.32,.13);update();doors();swatches();switchMode(false)}
update()
function fail(){$('.stage').classList.add('failed');$('#fallback').hidden=false}
const loadModel=new IntersectionObserver(async([e])=>{
 if(!e.isIntersecting)return
 loadModel.disconnect()
 try{api=await mount($('canvas'),{onFail:fail,overlay:$('#blueprint')});api.view(angle,.13);api.set(config,true);doors();switchMode(plan);entrance()}catch{fail()}
},{rootMargin:'700px'})
loadModel.observe($('.stage'))
const projects=[
 ['Гардеробная','Михаила Николаева, 5/1','2200 × 2300 × 1800','Полки по левую руку, штанга по правую. В глубине осталась целая секция для коробок. Корпус и фасады из белого ЛДСП.',[0,1]],
 ['Прихожая','Красноярова, 15','1700 × 2600 × 600','Та же ширина, что и на Свердлова. Здесь матовые фасады «Серый новый» подобраны в тон стенам, а антресоли открываются отдельно.',[2,3]],
 ['Кухня','Красноярова, 15','3000 × 2600 × 1700','Верхние шкафы продолжаются над проёмом справа. Под белыми матовыми фасадами из МДФ столешница «Дуб Бунратти».',[4,5,6]]
]
projects.forEach(([name,addr,dims,copy,pics],idx)=>{
 const art=el('article')
 art.innerHTML='<div class="shot"><img loading="lazy"><div class="opts"><button aria-label="Предыдущий ракурс">←</button><button></button></div></div><div><small>'+addr+'</small><h3>'+name+'</h3><div class="rule"></div><strong>'+dims+' мм</strong><p>'+copy+'</p><a href="#order">Хочу похожий проект ↗</a></div>'
 $('#journal').append(art);obs.observe(art)
 let i=0
 const img=art.querySelector('img'), [prev,next]=art.querySelectorAll('button')
 function show(delta){i=(i+delta+pics.length)%pics.length;img.src='img/'+pics[i]+'.jpg';img.alt=name+', ракурс '+(i+1);next.textContent='Ракурс '+(i+1)+' / '+pics.length+' →'}
 prev.onclick=()=>show(-1);next.onclick=()=>show(1);show(0)
 art.querySelector('a').onclick=()=>{custom=false;$('#edit').hidden=true;$('#selected').textContent=name+' · '+addr+'. Ракурс '+(i+1)+'. Размеры образца\n'+dims+' мм.';$('#selected').dataset.pic=pics[i];preview()}
})
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((title,i)=>{
 const col=el('div'),card=el('p');col.textContent=title
 card.textContent=['Анна · Сайт\nКухня, 3 м\nПерезвонить','Павел · ВК\nШкаф, 2 м\nУточнить адрес','Мария · Чат\nГардеробная, 4 м²\nСогласовать фасад','Иван · WhatsApp\nПрихожая, 1,6 м\nПроверить чертёж','Юлия · Сайт\nКухня, 4 м\nНазначить дату'][i];col.append(card);board.append(col)
})
function add(text,ref,file){
 const card=el('p');card.textContent=text+'\nЗадача · перезвонить'
 for(const src of [ref,file?.size&&file.type.startsWith('image/')?URL.createObjectURL(file):null])if(src){const img=el('img');img.src=src;img.alt='Фото к заявке';img.style='height:auto;margin-top:8px';card.append(img)}
 board.firstChild.insertBefore(card,board.querySelector('p'))
 $('details').open=true;$('#status').textContent='Заявка добавлена в демо. В мастерскую ничего не отправлено.';board.scrollLeft=0;$('#crm').scrollIntoView()
}
function valid(i){i.setCustomValidity(/^[+\d ()-]+$/.test(i.value)&&/^[78]?\d{10}$/.test(i.value.replace(/\D/g,''))?'':'Введите номер из 10 цифр или 11 с 7 или 8');i.oninput=()=>i.setCustomValidity('');return i.reportValidity()}
const form=$('#request')
form.onsubmit=e=>{
 e.preventDefault();const f=form.elements;if(!valid(f.phone))return
 add(f.person.value+' · Сайт\n'+f.phone.value+'\n'+$('#selected').textContent+'\n'+f.note.value,custom?api?.snapshot():'img/'+$('#selected').dataset.pic+'.jpg',f.photo.files[0]);form.reset()
}
const dlg=$('dialog'),reply=$('#reply'),qs=['Что хотите заказать?','Какие примерно размеры?','На какой бюджет рассчитываете?','Когда нужна мебель?','Когда удобен замер?','Как вас зовут?','Ваш телефон для связи?']
let answers=[]
function ask(){reply.type=answers.length===6?'tel':'text';$('#question').textContent=qs[answers.length];reply.value='';reply.setCustomValidity('');$('#talk button').textContent=answers.length===6?'Добавить в демо':'Далее →';reply.focus()}
$('#chat').onclick=()=>{dlg.showModal();ask()};$('#close').onclick=()=>dlg.close()
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!reply.value.trim()||answers.length===6&&!valid(reply))return
 answers.push(reply.value.trim())
 if(answers.length<7)return ask()
 dlg.close();add(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]);answers=[]
}
const attach=$('#attach'),initial=attach.textContent
form.elements.photo.onchange=e=>attach.textContent=e.target.files[0]?.name||initial
form.onreset=()=>attach.textContent=initial
const chat=$('#chat'),controls=[...document.querySelectorAll('a,button:not(#chat),select,input,textarea,.upload,summary,canvas')]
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
  const rect=$('.stage').getBoundingClientRect()
  if(api&&!touched&&!reduce&&rect.top>0&&rect.top<innerHeight)api.view(.32+.7*rect.top/innerHeight,.13)
 })
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
let touched=false
$('.stage').addEventListener('pointerdown',()=>touched=true)
addEventListener('scroll',positionChat,{passive:true})
addEventListener('resize',positionChat)
new ResizeObserver(positionChat).observe(document.body)
positionChat()


const draft=$('#draft'),stage=$('.stage')
let plan=false
function switchMode(value){
 plan=value
 stage.classList.toggle('plan',plan)
 draft.setAttribute('aria-pressed',plan)
 draft.textContent=plan?'К 3D':'Чертёж'
 $('#door').hidden=plan
 api?.wire(plan)
}
draft.onclick=()=>switchMode(!plan)
const palette=$('.palette')
;['#837d76','#fcfaf2','#383737'].forEach((tone,i)=>{
 const btn=el('button')
 btn.style.setProperty('--tone',tone)
 btn.title=finish.options[i].text
 btn.setAttribute('aria-label',btn.title)
 btn.onclick=()=>{finish.selectedIndex=i;finish.oninput();switchMode(false);opened=false;doors()}
 palette.append(btn)
})
function swatches(){
 $('#tone').textContent=finish.value
 ;[...palette.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',i===finish.selectedIndex))
}
swatches()
const viewer=$('#viewer'),big=viewer.querySelector('img')
let active
function zoomPhoto(){
 const img=active.querySelector('img')
 big.src=img.src;big.alt=img.alt
 $('#caption').textContent=img.alt
}
document.querySelectorAll('.shot').forEach(shot=>{
 const plus=el('button');plus.className='zoom';plus.textContent='⤢';plus.setAttribute('aria-label','Развернуть фото');shot.append(plus)
 plus.onclick=shot.querySelector('img').onclick=()=>{active=shot;zoomPhoto();viewer.showModal();document.body.style.overflow='hidden'}
})
function stepPhoto(dir){active.querySelectorAll('.opts button')[dir].click();zoomPhoto()}
$('#back').onclick=()=>stepPhoto(0);$('#forth').onclick=()=>stepPhoto(1)
$('#exit').onclick=()=>viewer.close()
viewer.onclose=()=>document.body.style.overflow=''
viewer.onkeydown=e=>{if(e.key==='ArrowRight')stepPhoto(1);if(e.key==='ArrowLeft')stepPhoto(0)}
let start
big.ontouchstart=e=>start=e.touches[0].clientX
big.ontouchend=e=>{const diff=e.changedTouches[0].clientX-start;if(Math.abs(diff)>45)stepPhoto(diff<0?1:0)}
function preview(){
 const img=$('#preview')
 if(custom&&!api){img.hidden=true;return}
 img.hidden=false
 img.src=custom?api.snapshot():'img/'+$('#selected').dataset.pic+'.jpg'
 img.alt=custom?'Эскиз для замера':'Выбранный ракурс'
}
new IntersectionObserver(([e])=>{if(e.isIntersecting)preview()}).observe($('#paper'))

let entered=reduce
function entrance(){
 if(entered||!api)return
 const r=stage.getBoundingClientRect()
 if(touched||r.top<innerHeight*.48){entered=true;if(!touched)switchMode(false);return}
 if(r.top<innerHeight*.94&&!plan)switchMode(true)
}
addEventListener('scroll',entrance,{passive:true})
stage.addEventListener('keydown',()=>{entered=true})
document.querySelector('.panel').addEventListener('pointerdown',()=>{entered=true})
