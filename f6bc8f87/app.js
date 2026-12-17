const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=text
 const receipt=$('.receipt')
 if($('.layout')||$('.entry')){
  receipt.replaceChildren(...selected().map(t=>{const tag=el('span');tag.textContent='✓ '+t;return tag}))
 }else if($('.cinema'))receipt.textContent=$('.sizes [aria-pressed=true]').textContent+' / '+$('#width').value+' см'
 else if($('.wall'))receipt.textContent=$('#width').value+' см'
 else if($('.kitchen'))receipt.textContent='Планировка 0'+(plan+1)
 $('#message').value='Здравствуйте! '+text+'\n'+form.elements.note.value
 $('#copy').innerHTML='1. Скопировать запрос <span>↗</span>'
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
function drawResult(){$('#result').innerHTML='<div class="tvResult"><img src="img/peaks.webp" alt="Экран"></div>'}
let diagonal=65,last=75;const bright=$('#bright');bright.oninput=()=>{if(+bright.value)last=+bright.value;press($('#lit'),+bright.value>0);refresh()}
for(const b of all('[data-size]'))b.onclick=()=>{diagonal=+b.dataset.size;refresh()}
$('#lit').onclick=()=>{bright.value=active($('#lit'))?0:last;bright.oninput()}
function summary(){
 const width=range('width'),tv=diagonal*2.54*16/Math.sqrt(337),gap=(width-tv)/2,light=active($('#lit'))
 all('[data-size]').forEach(b=>press(b,+b.dataset.size===diagonal))
 document.body.style.setProperty('--screen',tv/width*100+'%')
 document.body.classList.toggle('dimmed',!light)
 $('#lit').textContent=light?'Выключить':'Включить';$('#percent').value=bright.value+'%';document.body.style.setProperty('--beam',+bright.value/100)
 $('#calc').textContent=Math.round(tv)+' × '+Math.round(tv*9/16)+' см'
 $('#space').textContent='Если поставить экран по центру, останется примерно по '+Math.round(gap)+' см с каждой стороны. Без учёта рамки и шкафов.'
 return 'Хочу ТВ-зону для экрана '+diagonal+'″ '+(light?'с подсветкой ('+bright.value+'%)':'без подсветки')+'. Ширина стены '+width+' см. Подскажите, как разместить хранение.'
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
 if(!valid(f.phone))return
 add((f.person.value.trim()||'Гость')+' · Сайт\n'+f.phone.value+'\n'+$('#message').value,sample())
}
const dlg=$('dialog'),reply=$('#reply'),qs=['Что хотите заказать?','Какие примерно размеры?','На какой бюджет рассчитываете?','Когда нужна мебель?','Когда удобен замер?','Как вас зовут?','Ваш телефон для связи?']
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



const proceed=$('.proceed'),label=proceed.innerHTML
proceed.onclick=()=>{
 form.hidden=!form.hidden;proceed.setAttribute('aria-expanded',String(!form.hidden));proceed.innerHTML=form.hidden?label:'Свернуть ↑'
 if(!form.hidden)proceed.scrollIntoView({block:'start'})
}
