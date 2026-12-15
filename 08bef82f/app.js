const $=id=>document.getElementById(id),one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),mark=(e,v)=>e.setAttribute('aria-pressed',String(v))
const zones=[
 ['Прихожая','Ключи на месте','Неглубокая консоль для мелочей, мягкая скамья и высокий шкаф для верхней одежды.',260,100,180,34000],
 ['Кухня','Завтрак на четверых','Круглый стол оставляет проход к мойке. Под столешницей выдвигается ящик для приборов.',420,210,360,60000],
 ['Шкаф','Всё по сезону','Сдвиньте дверь. За ней длинная секция для пальто, ящики и верхняя полка для хранения.',320,120,240,39000]
]
const finishes=['Дуб','Орех','Шалфей'],chosen=[true,true,true],sizes=zones.map(z=>z[5])
const money=x=>(Math.round(x/1000)*1000).toLocaleString('ru-RU'),range=x=>money(.9*x)+' – '+money(1.13*x)+' ₽'
let active=-1,night=true,spin=0,finish=0,building=false,queued=false,drag=null,order='',lastT=0
function go(k){window.scrollTo({top:$('tour').offsetTop+Math.min(4,Math.max(0,k))/4*($('tour').offsetHeight-one('.stick').offsetHeight),behavior:reduced.matches?'instant':'smooth'})}
all('[data-go]').forEach(b=>b.onclick=e=>{e.preventDefault();go(+b.dataset.go)})
all('.pin').forEach(b=>b.onclick=()=>go(+b.dataset.place+1))
$('prev').onclick=()=>go(active-1)
$('next').onclick=()=>active===4?$('builder').scrollIntoView():go(active+1)
function showChoice(){
 if(active>0&&active<4){
  const yes=chosen[active-1]
  mark($('include'),yes);$('include').textContent=yes?'✓ В расчёте · Убрать':'+ Включить в расчёт'
 }
}
let manual=null,opening=0
function objectLabel(){
 $('object').hidden=!(active===2||active===3)||!window.drawHouse
 $('object').textContent=active===2?(opening>.5?'Задвинуть ящик':'Открыть ящик'):(opening>.5?'Закрыть шкаф':'Открыть шкаф')
}
$('object').onclick=()=>{
 const from=opening,to=opening>.5?0:1,k=active,start=performance.now()
 manual=from
 function move(now){
 if(k!==active)return
 const p=reduced.matches?1:Math.min(1,(now-start)/510)
 manual=from+(to-from)*p*p*(3-2*p);draw()
 if(p<1)requestAnimationFrame(move)
 }
 requestAnimationFrame(move)
}
let pendingView
function draw(){
 queued=false
 const tour=$('tour').getBoundingClientRect(),stick=one('.stick')
 const b=$('builder').getBoundingClientRect()
 const raw=4*Math.min(1,Math.max(0,-tour.top/(tour.height-stick.offsetHeight)))
 const t=reduced.matches?Math.round(raw):Math.floor(raw)+Math.max(0,Math.min(1,((raw%1)-.2)/.6))
 const current=Math.round(raw)
 const nextBuild=b.top<innerHeight*.54
 $('help').classList.toggle('tucked',innerWidth<=850&&b.top<innerHeight&&b.bottom>0)
 if(nextBuild!==building){
  building=nextBuild;spin=0
  if(building)$('dock').append($('stage'));else stick.prepend($('stage'))
 }
 const offset=Math.max(0,Math.min(160,tour.top))
 stick.style.setProperty('--offset',offset+'px')
 if(active!==current){
  active=current;manual=null
  one('.intro').hidden=active!==0
  one('.storyCopy').hidden=active===0||active===4
  $('last').hidden=active!==4
  stick.classList.toggle('travel',active>0&&active<4)
  stick.classList.toggle('overview',active===4)
  $('prev').disabled=active===0
  $('next').setAttribute('aria-label',active===4?'Перейти к расчёту':'Следующий ракурс')
  if(active>0&&active<4){
   const z=zones[active-1]
   $('ordinal').textContent='0'+active+' / 03   ·   '+z[0]
   $('roomName').textContent=z[1];$('promise').textContent=z[2];showChoice()
   if(!reduced.matches)one('.storyCopy').animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:380})
  }
  all('#dots button').forEach((el,i)=>el.setAttribute('aria-current',String(i===active)))
 }
 const near=Math.min(Math.abs(t-1),Math.abs(t-2),Math.abs(t-3))
 $('stage').classList.toggle('closeup',t>.09&&t<3.91)
 $('stage').classList.toggle('ready',!!window.drawHouse)
 if(building&&b.bottom<0&&$('resultView').src&&!pendingView)return
 let showT=building?4:t
 const open=building?0:(manual??Math.min(1,Math.max(0,1.3-near*4)));opening=open;objectLabel()
 window.drawHouse?.({t:showT,night,finish,chosen,sizes,spin,open,building:building||active===4})
 if(!window.drawHouse){
  const src='img/'+(building?'plan':active===0||active===4?'plan':'room'+active)+'.webp'
  if($('backup').getAttribute('src')!==src)$('backup').src=src
 }
 if(building&&window.drawHouse&&chosen.some(Boolean)){
 clearTimeout(pendingView)
 pendingView=setTimeout(()=>{pendingView=null;if(!building||!chosen.some(Boolean))return
 $('resultView').src=$('home').toDataURL('image/webp',.84);$('resultView').hidden=false
 },120)
 }else if(!chosen.some(Boolean))$('resultView').hidden=true
 lastT=t
}
window.renderHouse=draw
function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule)
$('stage').onpointerdown=e=>{
 if(e.target.closest('button'))return
 drag=e.clientX;$('stage').setPointerCapture(e.pointerId)
}
$('stage').onpointermove=e=>{if(drag!==null){spin=Math.max(-.62,Math.min(.62,spin+(e.clientX-drag)*.005));drag=e.clientX;schedule()}}
$('stage').onpointerup=$('stage').onpointercancel=()=>{drag=null}
all('.light').forEach(b=>mark(b,true))
all('.light').forEach(b=>b.onclick=()=>{
 night=!night;document.body.classList.toggle("dusk",night);all('.light').forEach(el=>{el.textContent=night?'☀ День':'☾ Вечер';mark(el,night)})
 one('.stick').classList.toggle('night',night);one('.left').classList.toggle('night',night);schedule()
})
function change(i){chosen[i]=!chosen[i];update()}
$('include').onclick=()=>change(active-1)
zones.forEach(([name,_,__,max,min],i)=>{
 const unit=document.createElement('div');unit.className='unit'
 unit.innerHTML='<div class="roomHeader"><button>'+name+'</button><span></span></div><div class="dimensions"><label for="d'+i+'">Длина вдоль стены <output></output></label><input id="d'+i+'" type="range" min="'+min+'" max="'+max+'" step="5" value="'+sizes[i]+'"></div>'
 unit.querySelector('button').onclick=()=>change(i)
 unit.querySelector('input').oninput=e=>{sizes[i]=+e.target.value;update()}
 $('rooms').append(unit)
})
all('[data-finish]').forEach((b,i)=>b.onclick=()=>{finish=i;update()})
function update(){
 let total=0,low=0,list=[]
 $('summary').replaceChildren()
 all('.unit').forEach((unit,i)=>{
  const price=sizes[i]/100*zones[i][6]*[1,1.12,1.06][finish]
  unit.querySelector('.dimensions').hidden=!chosen[i];mark(unit.querySelector('button'),chosen[i])
  unit.querySelector('output').textContent=sizes[i]+' см'
  unit.querySelector('.roomHeader span').textContent=chosen[i]?'от '+money(price*.9)+' ₽':'Добавить'
  if(chosen[i]){
   total+=price;low+=Math.round(price*.9/1000)*1000;list.push(zones[i][0]+' '+sizes[i]+' см')
   const line=document.createElement('div');line.className='line'
   line.innerHTML='<span>'+zones[i][0]+'</span><span>'+sizes[i]+' см</span>'
   $('summary').append(line)
  }
 })
 all('[data-finish]').forEach((b,i)=>mark(b,i===finish))
 const chosenLabel=list.length?list.join(', '):'Выберите хотя бы одну комнату'
 $('chosenText').textContent=chosenLabel
 $('meter').textContent='В проекте '+list.length+' из 3'
 $('subtotal').textContent=$('cost').textContent=list.length?money(low)+' – '+money(1.13*total)+' ₽':'Выберите мебель'
 $('sumLabel').textContent='Отделка «'+finishes[finish]+'» · Пример расчёта'
 $('submit').disabled=!list.length
 order=chosenLabel+'\n'+finishes[finish]+' · '+$('cost').textContent
 if(!list.length)$('summary').innerHTML='<a href="#builder">Вернуться к выбору мебели ↑</a>'
 showChoice();schedule()
}
let days='Будни'
all('#dates button').forEach(b=>b.onclick=()=>{days=b.textContent;all('#dates button').forEach(el=>mark(el,b===el))})
$('file').onchange=()=>$('fileName').textContent=$('file').files[0]?.name||'＋ Приложить план или фото'
const stages=['Заявка','Замер','Расчёт','Договор','Монтаж']
const samples=['Алёна · Сайт\nКухня 300 см\n190 тыс. ₽\nПерезвонить','Виталий · WhatsApp\nШкаф 230 см\n95 тыс. ₽\nУточнить адрес','Мария · ВК\nПрихожая 160 см\n70 тыс. ₽\nУтвердить эскиз','Дмитрий · Сайт\nКухня 350 см\n240 тыс. ₽\nСогласовать договор','Ирина · WhatsApp\nШкаф 220 см\n100 тыс. ₽\nУточнить дату']
stages.forEach((s,i)=>{
 const col=document.createElement('div');col.className='col';col.textContent=s
 const card=document.createElement('div');card.className='card';card.textContent=samples[i]
 col.append(card);$('board').append(col)
})
function addLead(content,file){
 const card=document.createElement('div');card.className='card new';card.textContent=content+'\nПерезвонить и уточнить адрес'
 if(file){
  const link=document.createElement('a');link.textContent='↓ '+file.name;link.href=URL.createObjectURL(file);link.download=file.name;link.style.display='block';card.append(link)
 }
 const col=$('board').firstElementChild;col.insertBefore(card,col.firstElementChild)
 $('crm').open=true;$('board').scrollLeft=0;$('crm').scrollIntoView()
}
$('lead').onsubmit=e=>{
 e.preventDefault();if(!chosen.some(Boolean))return
 addLead($('name').value+' · Сайт\n'+$('phone').value+'\n'+order+'\nЗамер: '+days+', '+$('time').value,$('file').files[0])
 $('lead').reset();$('fileName').textContent='＋ Приложить план или фото'
}
const questions=['Какая мебель нужна?','Какие размеры у каждой зоны?','Какой бюджет планируете?','Когда нужна мебель?','Когда удобно принять замерщика?','Как к вам обращаться?','Какой номер оставить для связи?']
let answers=[]
function ask(){
 const i=answers.length
 $('ask').textContent=questions[i]
 $('answer').value='';$('answer').type=i===6?'tel':'text';$('answer').pattern=i===6?$('phone').pattern:$('name').pattern
 $('answer').placeholder=i===6?'+7 999 000-00-00':i===0?'Кухня, шкаф, прихожая':'Ваш ответ'
 $('continue').textContent=i===6?'Посмотреть заявку':'Дальше';$('answer').focus()
}
$('help').onclick=()=>{$('chat').showModal();ask()};$('close').onclick=()=>$('chat').close()
$('bot').onsubmit=e=>{
 e.preventDefault();answers.push($('answer').value.trim())
 if(answers.length<7)return ask()
 $('chat').close();addLead(answers[5]+' · Чат\n'+answers[6]+'\n'+answers[0]+' · '+answers[1]+'\nБюджет: '+answers[2]+'\nСрок: '+answers[3]+'\nЗамер: '+answers[4]);answers=[]
}
const videos=[['Хампа','Монтаж мебели','2O-VTw5r5fU'],['Намцы','Установка мебели','ce-lwsfieqU'],['Майя','Кухня и ванная','buJmM_kMEOs']]
function play(i){
 all('#episodes button').forEach((el,j)=>mark(el,i===j))
 const [place,topic,id]=videos[i];$('filmCover').src='img/'+id+'.jpg';$('filmCover').alt=topic+', '+place;$('film').href='https://www.youtube.com/watch?v='+id
 if(!reduced.matches)$('film').animate([{opacity:.4,translate:'0 8px'},{opacity:1,translate:'0 0'}],{duration:320})
}
videos.forEach(([place,topic],i)=>{const b=document.createElement('button');b.innerHTML=place+'<span>'+topic+'</span>';b.onclick=()=>play(i);$('episodes').append(b)})
play(0);update();draw()
function simpleView(){
 document.body.classList.add('simple')
 all('.light').forEach(b=>b.hidden=true)
 $('credit').textContent='Эскиз по мотивам отзыва'
 $('backup').src='img/plan.webp'
}
if(location.protocol!=='file:')import('./house.js').catch(simpleView);else simpleView()
