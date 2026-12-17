const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary()+extras();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=$('#tape').dataset.used?'Ниша '+range('nw')+' × '+range('nh')+' см':'Размеры уточним при встрече.'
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
const belongings=['Обувь','Пальто','Коробки','Рубашки','Бельё','Чемоданы'],buttons=all('[data-opt]')
buttons.forEach((b,i)=>{
 const opt=el('button')
 opt.innerHTML='<span>'+belongings[i]+'</span><small>'+b.dataset.opt+'</small><i>＋</i>'
 opt.onclick=()=>{b.click();$('.packingView').classList.toggle('far',i>2)}
 $('#belongings').append(opt)
})
function drawResult(){
 all('#belongings button').forEach((b,i)=>{press(b,active(buttons[i]));b.querySelector('i').textContent=active(buttons[i])?'✓':'＋'})
 $('#result').innerHTML='<img class="stampPhoto" src="img/'+(buttons.slice(3).some(active)?'dressing':'hall')+'.webp" alt="Визуализация хранения"><div class="person"><div class="portrait"></div><p>Александр<br><a href="tel:+79227769605">+7 922 776-96-05</a></p></div>'
}
function summary(){
 const sections=selected()
 return 'Александр, хочу договориться о замере. '+(sections.length?'Мои пожелания: '+sections.join(', ').toLowerCase()+'.':'Хочу обсудить хранение в прихожей и гардеробной.')
}
all('.pages').forEach((wrap,k)=>{
 let page=0
 const pics=[...wrap.querySelectorAll('.photo')],next=el('button')
 next.className='viewNext';wrap.append(next)
 function sync(){
  pics.forEach((pic,i)=>pic.hidden=i!==page)
  next.textContent=(page?'02 / 02':'01 / 02')+'   ·   '+(k?(page?'К дверям':'Заглянуть внутрь'):(page?'Закрыть шкаф':'Открыть шкаф'))+'  →'
 }
 next.onclick=()=>{page=1-page;sync()}
 sync()
})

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



function extras(){return ($('.slots [aria-pressed=true]')?' Для замера мне удобно '+$('.slots [aria-pressed=true]').textContent.toLowerCase()+'.':'')+nicheText()}
function nicheText(){return $('#tape').dataset.used?' Ниша примерно '+range('nw')+' × '+range('nh')+' см.':''}
function measure(used){
 $('#tape').dataset.used=used?'1':''
 const w=range('nw'),h=range('nh'),style=$('.ruler').style
 style.width=(30+(w-60)/360*54)+'%';style.height=(32+(h-150)/200*48)+'%'
 $('#wo').value=$('#horizontal').textContent=w+' см';$('#ho').value=$('#vertical').textContent=h+' см'
 $('#clearTape').textContent=used?'Оставить замер мастеру ↺':'Размеры для примера'
 refresh()
}
;['nw','nh'].forEach((id,i)=>{
 const b=$(i?'#vertical':'#horizontal'),input=$('#'+id);let start,v
 input.oninput=()=>measure(true)
 b.onpointerdown=e=>{start=i?e.clientY:e.clientX;v=+input.value;b.setPointerCapture(e.pointerId)}
 b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return
 input.value=Math.round(v+(i?(start-e.clientY)*200/($('.niche').clientHeight*.48):(e.clientX-start)*360/($('.niche').clientWidth*.54)));measure(true)}
 b.onclick=()=>input.focus()
})
$('#clearTape').onclick=()=>{$('#nw').value=180;$('#nh').value=260;measure(false)}
measure(false)

const hint=el('div');hint.className='shelfFocus';$('.packingView').append(hint)
all('#belongings button').forEach((b,i)=>b.addEventListener('click',()=>{
 const pos=[[39,69],[44,46],[42,16],[22,40],[70,55],[72,21]][i]
 hint.style.left=pos[0]+'%';hint.style.top=pos[1]+'%';hint.textContent=belongings[i];hint.hidden=!active(buttons[i])
}))
hint.hidden=true

const slot=el('div');slot.className='slots';slot.textContent='Когда удобно встретиться?';$('#summary').after(slot)
for(const name of ['Утром','Днём','Вечером']){
 const btn=el('button');btn.textContent=name;btn.className='choice'
 btn.onclick=()=>{const was=active(btn);all('.slots button').forEach(b=>press(b,!was&&btn===b));refresh()}
 slot.append(btn)
}
