const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary()+extras();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=$('#calc').textContent+' · '+(active($('#lit'))?'Яркость '+bright.value+'%':'Без подсветки')+'\n'+$('#space').textContent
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
const mock=$('#mock'),drag=$('#drag'),back=$('#back'),file=$('#local')
let url='',x=.5,y=.43
function moveTV(){
 const w=drag.offsetWidth/(2*mock.clientWidth),h=drag.offsetHeight/(2*mock.clientHeight)
 drag.style.left=100*Math.max(w,Math.min(1-w,x))+'%'
 drag.style.top=100*Math.max(h,Math.min(1-h,y))+'%'
}
new ResizeObserver(moveTV).observe(mock)
new ResizeObserver(moveTV).observe(drag)
drag.onpointerdown=e=>drag.setPointerCapture(e.pointerId)
drag.onpointermove=e=>{if(!drag.hasPointerCapture(e.pointerId))return
 const r=mock.getBoundingClientRect();x=(e.clientX-r.left)/r.width;y=(e.clientY-r.top)/r.height;moveTV()}
drag.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();x+=e.key==='ArrowLeft'?-.02:e.key==='ArrowRight'?.02:0;y+=e.key==='ArrowUp'?-.02:e.key==='ArrowDown'?.02:0;moveTV()}
$('#upload').onclick=()=>file.click()
file.onchange=async()=>{if(!file.files[0])return
 const src=URL.createObjectURL(file.files[0]),test=new Image();test.src=src
 try{await test.decode()}catch{URL.revokeObjectURL(src);$('#privacy').textContent='Попробуйте фото JPEG или PNG.';return}
 if(url)URL.revokeObjectURL(url);url=src;back.src=url;mock.classList.add('mine');$('#privacy').textContent='Фото в этой вкладке. В запрос попадут только параметры.';mock.scrollIntoView({block:'center'})}
$('#resetPic').onclick=()=>{if(url)URL.revokeObjectURL(url);url='';file.value='';back.src='img/tv.webp';mock.classList.remove('mine');x=.5;y=.43;moveTV()}
function syncTV(){$('#wallSize').value=range('width');$('#wallCm').value=range('width')+' см';all('#remotes button').forEach(b=>press(b,+b.value===diagonal))}
$('#wallSize').oninput=e=>{$('#width').value=e.target.value;refresh();syncTV()}
$('#width').addEventListener('input',syncTV)
all('[data-size]').forEach(b=>{const btn=el('button');btn.className='choice';btn.value=b.dataset.size;btn.textContent=b.textContent;btn.onclick=()=>b.click();b.addEventListener('click',syncTV);$('#remotes').append(btn)})
syncTV()

function copyPreview(){
 const panel=$('.tvResult')
 if(!url){panel.removeAttribute('style');panel.querySelector('img').removeAttribute('style');return}
 panel.style.cssText='position:relative;background-image:url("'+url+'");background-size:100% 100%;aspect-ratio:'+back.naturalWidth+'/'+back.naturalHeight
 panel.querySelector('img').style.cssText='position:absolute;width:var(--screen);transform:translate(-50%,-50%);left:'+drag.style.left+';top:'+drag.style.top
}
new MutationObserver(copyPreview).observe(drag,{attributes:true,attributeFilter:['style']})
back.addEventListener('load',copyPreview)
