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
const wall=$('.wall'),reveal=$('#reveal'),discover=$('#discover')
function slide(){
 const n=range('reveal')
 wall.style.setProperty('--gap',n/100)
 discover.textContent=n>50?'Скрыть шкаф ⟵':'Раздвинуть двери ⟶'
 reveal.setAttribute('aria-valuetext','Открыто на '+n+'%')
}
reveal.oninput=()=>{wall.classList.remove('moving');slide()}
discover.onclick=()=>{wall.classList.add('moving');reveal.value=range('reveal')>50?0:100;slide()}
let startX=0,origin=0,down=false
wall.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 down=true;startX=e.clientX;origin=range('reveal');wall.setPointerCapture(e.pointerId)
 wall.classList.remove('moving')
})
wall.addEventListener('pointermove',e=>{
 if(!down)return
 const dx=(e.clientX-startX)/(wall.clientWidth*.34)*100
 reveal.value=origin+(origin===0?Math.abs(dx):dx);slide()
})
wall.onpointercancel=wall.onlostpointercapture=()=>down=false
wall.onpointerup=e=>{
 if(!down)return
 down=false
 if(Math.abs(e.clientX-startX)<5)discover.click()
}
for(const b of all('[data-pic]'))b.onclick=()=>{
 all('[data-pic]').forEach(x=>press(x,b===x));$('.real img').src='img/'+b.dataset.pic+'.webp';$('.real img').alt=b.textContent
}
const types=['Полки','Штанга','Ящики'],parts=[0,1,2],box=$('#modules')
function sketch(n){
 const shelves=[38,78,118,158].map(y=>'<path d="M1 '+y+'h98v3H1z" fill="#be9e72"/>').join('')
 const drawers=[76,115,154].map(y=>'<g transform="translate(0 '+y+')"><rect x="4" width="92" height="36" rx="1" fill="#e1cfad"/><path d="M39 7h22" stroke-width="2"/></g>').join('')
 const rail='<path d="M2 36h96M2 165h96" stroke-width="3"/>'+[30,50,70].map((x,i)=>'<g transform="translate('+x+' 39)"><path d="M-3 -1q3-5 6 0L0 6"/><path d="M0 6l12 6 3 45-6 2-1 35h-16l-1-35-6-2 3-45z" fill="'+['#b28a64','#fbefe1','#978b78'][i]+'"/></g>').join('')
 return '<svg viewBox="0 0 100 200" fill="none" stroke="#705742"><rect x="1" y="1" width="98" height="198" fill="#f3e7d4" stroke-width="2"/>'+(n===0?shelves:n===1?rail:drawers+'<path d="M0 36h100"/>')+'</svg>'
}
function build(){
 box.replaceChildren()
 parts.forEach((v,i)=>{
 const b=el('button');b.innerHTML=sketch(v)+'<span>'+types[v]+' ↻</span>';b.setAttribute('aria-label','Секция '+(i+1)+'. '+types[v]+'. Сменить')
 b.onclick=()=>{parts[i]=(parts[i]+1)%3;build();box.children[i].focus({preventScroll:true});refresh()};box.append(b)
 })
 $('#amount').textContent=parts.length+' '+(parts.length<5?'секции':'секций')
 $('#minus').disabled=parts.length===2;$('#plus').disabled=parts.length===5
}
$('#minus').onclick=()=>{parts.pop();build();refresh()}
$('#plus').onclick=()=>{parts.push(0);build();refresh()}
build();slide()
function drawResult(){
 box.style.width=Math.max(parts.length===5?92:76,Math.min(100,76+(range('width')-120)*.08))+'%'
 box.style.marginInline='auto'
 $('.rule').textContent=range('width')+' см'
 $('#result').innerHTML=parts.map(sketch).join('')
}
function summary(){return 'Хочу шкаф со скрытыми направляющими. Ширина стены '+range('width')+' см. Секции слева направо: '+parts.map(n=>types[n].toLowerCase()).join(', ')+'.'}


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
