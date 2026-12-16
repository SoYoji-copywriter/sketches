const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t)
const active=(b,v)=>b.setAttribute('aria-pressed',v)
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function button(parent,text,fn){
 const b=el('button');b.type='button';b.innerHTML=text;b.onclick=fn;$(parent).append(b);return b
}
const seam=$('#seam'),range=$('#seam input')
let intro=true
function move(x){range.value=x;seam.style.setProperty('--pos',range.value+'%');range.setAttribute('aria-valuetext','Обновлено '+(100-range.value)+'% снимка')}
range.oninput=()=>{intro=false;move(range.value)}
let drag=null
function pull(e){const box=seam.getBoundingClientRect();move(Math.round((e.clientX-box.left)*100/box.width))}
range.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 e.preventDefault();intro=false;drag=e.pointerId
 range.setPointerCapture(drag);pull(e)
}
range.onpointermove=e=>{if(drag===e.pointerId)pull(e)}
range.onlostpointercapture=()=>drag=null
range.onpointerup=e=>{if(e.pointerId===drag){pull(e);drag=null}}
if(!reduce){
 const start=performance.now()
 function animate(t){if(!intro)return
 const p=Math.min(1,Math.max(0,(t-start-480)/1500))
 move(44+10*Math.sin(Math.PI*p)**2)
 if(p<1)requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
const gallery=$('#gallery')
all('.photo').forEach(b=>b.onclick=()=>{
 const img=$('#gallery img');img.src=b.firstChild.src;img.alt=b.firstChild.alt;gallery.showModal();document.body.style.overflow='hidden'
})
gallery.onclick=()=>gallery.close();gallery.onclose=()=>document.body.style.overflow=''
let pos=0
function swap(pic,src,alt){pic.src=src;pic.alt=alt;if(!reduce)pic.animate([{opacity:.42},{opacity:1}],{duration:380})}
function turn(delta){
 pos=(pos+delta+3)%3;swap($('#result'),'img/2155_'+[2,0,1][pos]+'.jpg','После ремонта, ракурс '+(pos+1))
 $('#num').textContent=pos+1+' / 3'
}
$('#forth').onclick=()=>turn(1);$('#back').onclick=()=>turn(-1)
const photos=['Общий вид','Свет в шкафу','Мойка','Сушка посуды','Техника','Ящики']
photos.forEach((v,i)=>active(button('#list',v+'<span>0'+(i+1)+' ↗</span>',()=>{
 all('#list button').forEach((b,j)=>active(b,i===j))
 swap($('#hpl'),'img/2156_'+i+'.jpg',v);$('#legend').textContent=['Подсветка рабочей поверхности','Подсветка внутри шкафа','Мойка под столешницей','Сушка в нижнем ящике','Встроенная техника','Выдвижные ящики'][i]
}),i===0))
const form=$('#send'),names=['Фасады','Фартук','Петли'],layouts=['Прямая','Угловая','П-образная']
const parts=new Set([0,1]),spans=all('#plan input[type=range]')
let way=0,shape=1,api,busy=false,light=false,opened=false,topView=false,blob,dirty=false
function sample(){return way?'img/2156_0.jpg':blob||'img/2155_2.jpg'}
function change(){
 all('#parts button').forEach((b,i)=>{active(b,parts.has(i));b.textContent=(parts.has(i)?'✓ ':'+ ')+names[i]})
 all('#shapes button').forEach((b,i)=>active(b,i===shape))
 const sizes=spans.map(s=>{const t=(s.value/100).toFixed(1).replace('.',',')+' м';s.previousElementSibling.textContent=t;return t})
 spans[1].parentElement.hidden=shape===0
 spans[2].parentElement.hidden=shape!==2
 const msg=way?'Хочу заказать новую кухню. '+layouts[shape]+' планировка. Стены: '+sizes.slice(0,shape+1).join(' × ')+'. '+($('#led').checked?'Нужна подсветка рабочей зоны.':'Без подсветки.'):'Хочу обновить кухню и сохранить корпуса. Что заменить: '+[...parts].map(i=>names[i].toLowerCase()).join(', ')+'.'+(blob?' Прикладываю фото.':'')
 $('#message').value='Здравствуйте, ИНТЕРНО! '+msg+' '+form.elements.note.value.trim()+'\nПодскажите, пожалуйста, ориентировочную стоимость и когда можно договориться о замере?'
 $('#copy').innerHTML='Скопировать запрос <span>↗</span>'
}
function build(){
 if(!api||!way)return
 api.set({layout:['straight','corner','u'][shape],lengths:spans.map(s=>s.value/100).slice(0,shape+1),talls:[],facade:{color:'#bb9f82',finish:'film'},handles:'profile',apron:{kind:'stone',color:'#dacfb7'},top:{kind:'stone',color:'#eadcc5'}})
 api.view(topView?'top':'corner',true);api.appear(1)
}
function fail(){$('#pending').hidden=false;$('#pending').textContent='3D недоступно. Укажите размеры в форме.';$('#modes').hidden=true}
async function load(){
 if(api){api.resize();build();return}
 if(busy)return;busy=true
 try{
 const {mount}=await import('./kitchen3d.js')
 api=await mount($('canvas'),{maxDpr:1.55,window:false,wheel:'off',onFail:fail})
 if(!api)throw Error()
 $('#pending').hidden=true;build()
 }catch{fail()}
}
function choose(v){
 way=v;$('#renew').hidden=!!way;$('#plan').hidden=!way
 all('#paths button').forEach((b,i)=>active(b,way===i))
 form.elements.note.placeholder=way?'Например, пенал под духовку':'Например, сохранить столешницу'
 change();if(way)load()
}
all('[data-way]').forEach(a=>a.onclick=()=>choose(+a.dataset.way))
all('#paths button').forEach((b,i)=>b.onclick=()=>choose(i))
names.forEach((v,i)=>button('#parts',v,()=>{if(parts.has(i)){if(parts.size>1)parts.delete(i)}else parts.add(i);change()}))
layouts.forEach((v,i)=>button('#shapes',v,()=>{shape=i;change();build()}))
form.elements.note.oninput=$('#led').onchange=change
spans.forEach(s=>s.oninput=()=>{change();if(!dirty){dirty=true;requestAnimationFrame(()=>{dirty=false;build()})}})
$('#lamp').onclick=()=>{if(!api)return;api.night(light=!light);active($('#lamp'),light);$('#lamp').textContent=light?'Дневной свет':'Вечерний свет'}
$('#open').onclick=()=>{if(api){api.open(opened=!opened);$('#open').textContent=opened?'Закрыть шкафы':'Открыть шкафы'}}
$('#top').onclick=()=>{if(api){topView=!topView;api.view(topView?'top':'corner',reduce);$('#top').textContent=topView?'Под углом':'Сверху'}}
$('#file').onchange=e=>{
 const file=e.target.files[0];blob=file?URL.createObjectURL(file):null
 $('#attach').textContent=file?file.name:'＋ Добавить фото кухни'
 $('#local').hidden=!blob;if(blob)$('#local').src=blob;change()
}
$('#copy').onclick=async()=>{
 const field=$('#message');let ok=false
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Запрос скопирован ✓':'Скопируйте выделенный текст'
}
choose(0)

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
 })
}
addEventListener('scroll',positionChat,{passive:true})
addEventListener('resize',positionChat)
new ResizeObserver(positionChat).observe(document.body)
positionChat()

