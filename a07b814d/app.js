const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t)
const sets=[
 ['Мокко','Кофейный','Тёмный дуб','Песочный камень','#8b7562','#54382b','#d9c9ae'],
 ['Графит','Графит','Каштан','Известняк','#423e39','#96562e','#cac4b9'],
 ['Лён','Песочный','Медовый дуб','Серый камень','#c3ae99','#ae703a','#bcb5a7'],
 ['Терракота','Пыльная глина','Орех','Светлый кварц','#925e53','#75513c','#ded1bd'],
 ['Молоко','Сливочный','Тёмный орех','Белый мрамор','#eee1c9','#73472b','#f3eee6']]
const rooms=[['Кухня','418_6','416_4','Светлая кухня с полуостровом. Духовку и микроволновую печь собрали в одну колонну под витриной.','Подсветка рабочей зоны'],['Гардеробная','418_2','418_3','С одной стороны открытые полки и выдвижные ящики, с другой место для длинной одежды.','Секция со штангой'],['Прихожая','418_7','418_2','Открытая ниша с подсветкой рядом с высокими матовыми фасадами.','Хранение в гардеробной'],['Спальня','418_4','418_1','Над изголовьем открытые полки, у кровати подвесная тумба. Тёплая текстура дерева объединяет детали.','Тумба у кровати']]
const active=(b,v)=>b.setAttribute('aria-pressed',v),path=f=>'img/'+f+'.webp',pad=i=>String(i).padStart(2,'0')
function button(parent,html,fn){const b=el('button');b.type='button';b.innerHTML=html;b.onclick=fn;$(parent).append(b);return b}
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
let idx=3,r=0,api,technical=false,busy=false,open=false,night=false,angle=0
const range=$('input[type=range]'),areas=new Set([0]),form=$('#request')
const addr='https://vk.ru/wall-225387705_424'
const sample=()=>path('424_'+(idx+1))
const show=(img,src,alt)=>{
 if(img.getAttribute('src')===src)return
 img.alt=alt;img.src=src
 if(!reduced)img.decode().then(()=>{if(img.getAttribute('src')===src)img.animate([{opacity:.42},{opacity:1}],{duration:480})}).catch(()=>{})
}
function spec(){
 const p=sets[idx],size=(range.value/100).toFixed(1).replace('.',',')+' м'
 $('output').textContent=size
 $('#choice').src=sample()
 $('#chosen').textContent=p[0]
 $('#spec').textContent='Образец №'+pad(idx+2)+' в ВК\n'+p.slice(1,4).join(' · ')+'\nСтена '+size
 const areasText=[...areas].map(i=>rooms[i][0]).join(', ')
 $('#message').value='Здравствуйте, MONO! Хочу эскиз в цветах с фото №'+pad(idx+2)+' из вашей подборки '+addr+'\n'+p.slice(1,4).join(' / ')+'.\nПланирую мебель для следующих зон: '+areasText+'. Длина стены '+size+'. '+form.elements.note.value.trim()+'\nПодскажите, когда можно посмотреть образцы и обсудить проект?'
 $('#copy').innerHTML='Скопировать запрос <span>↗</span>'
}
function model(){
 const s=sets[idx]
 api?.set({layout:'straight',lengths:[+range.value/100],handles:'profile',talls:[{at:'s',kind:'oven'}],hobOven:false,facade:{color:s[4],finish:'film'},apron:{kind:'oak',color:s[5]},top:{color:s[6],kind:'stone'}})
}
function select(i){
 idx=(i+5)%5;const s=sets[idx],url=path('view'+(idx+1))
 for(const sel of ['.cover img','#render'])show($(sel),url,'Визуализация · '+s[0])
 $('#count').textContent=pad(idx+1)+' / 05'
 $('#name').textContent=s[0];$('#number').textContent='Фото №'+pad(idx+2)+' в ВК'
 $('#chips').replaceChildren()
 ;['Фасад','Фартук','Столешница'].forEach((n,j)=>{
  document.documentElement.style.setProperty(['--face','--wood','--stone'][j],s[j+4])
  const part=el('div');part.className='chip'
  part.innerHTML='<b style="background-color:'+s[j+4]+(j===1?';background-image:url(oak.webp)':'')+'"></b><span>'+n+'<strong>'+s[j+1]+'</strong></span>'
  $('#chips').append(part)
 })
 all('#strip button').forEach((b,k)=>active(b,k===idx));spec();model()
}
sets.forEach((s,i)=>button('#strip','<img src="'+path('424_'+(i+1))+'" alt="'+s[0]+'"><span>'+pad(i+2)+'</span>',()=>select(i)))
$('#prev').onclick=()=>select(idx-1);$('#next').onclick=()=>select(idx+1)
range.oninput=()=>{spec();model()}
$('#reset').onclick=()=>{range.value=340;select(3);mode(false)}
form.elements.note.oninput=spec
async function mode(v){
 technical=v
 active($('#tech'),v);active($('#art'),!v)
 $('#render').hidden=v;$('#big').hidden=v;$('canvas').hidden=!v;$('#tools').hidden=!v
 $('#loading').hidden=!v||!!api
 if(!v)return
 if(api){api.resize();model();return}
 if(busy)return
 busy=true
 function fail(){mode(false);$('#tech').textContent='3D недоступно';$('#tech').disabled=true}
 try{
 const {mount}=await import('./kitchen3d.js')
 api=await mount($('canvas'),{maxDpr:1.75,onFail:fail,window:false,wheel:'off'})
 model();api.appear(1);api.view('corner',true);$('#loading').hidden=true
 }catch{fail()}
}
$('#art').onclick=()=>mode(false);$('#tech').onclick=()=>mode(true)
$('#door').onclick=()=>{if(api){api.open(open=!open);$('#door').textContent=open?'Закрыть шкафы':'Открыть шкафы'}}
$('#angle').onclick=()=>{if(api){angle=(angle+1)%3;api.view(['corner','top','front'][angle]);$('#angle').textContent=['Сверху','Спереди','Под углом'][angle]}}
$('#sun').onclick=()=>{if(api){api.night(night=!night);$('#sun').textContent=night?'День':'Вечер'}}
const gallery=$('#gallery')
function zoom(src,alt){const pic=$('#gallery img');pic.src=src;pic.alt=alt;gallery.showModal();document.body.style.overflow='hidden'}
gallery.onclick=()=>gallery.close();gallery.onclose=()=>document.body.style.overflow=''
$('#big').onclick=$('#render').onclick=()=>zoom($('#render').src,sets[idx][0])
$('#sampleLink').onclick=$('#choice').onclick=()=>zoom(sample(),'Образцы MONO')
function updateAreas(){
 all('#areas button').forEach((b,i)=>active(b,areas.has(i)))
 $('#include').textContent=areas.has(r)?areas.size===1?'В проекте ✓':'Убрать из проекта −':'Добавить в проект +'
 $('#include').disabled=areas.has(r)&&areas.size===1
 spec()
}
function toggle(i){if(areas.has(i)){if(areas.size>1)areas.delete(i)}else areas.add(i);updateAreas()}
function room(i){
 r=i;const [name,pic,detail,txt,caption]=rooms[i]
 show($('#work'),path(pic),name+' · MONO');show($('#detail img'),path(detail),caption)
 $('#caption').textContent=caption;$('#description').textContent=txt
 all('#roomlist button').forEach((b,j)=>active(b,i===j));updateAreas()
}
rooms.forEach(([n],i)=>{button('#roomlist',n+'<span>↗</span>',()=>room(i));button('#areas',n,()=>toggle(i))})
$('#include').onclick=()=>toggle(r)
$('#enlarge').onclick=$('#work').onclick=()=>zoom($('#work').src,rooms[r][0])
$('#detail').onclick=()=>zoom($('#detail img').src,rooms[r][4])
$('#copy').onclick=async()=>{
 const field=$('#message')
 let ok=false
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Запрос скопирован ✓':'Выделите и скопируйте текст выше'
}
select(3);room(0)
if(!reduced){
 const fan=$('.fan'),hero=$('.hero')
 function spread(){const q=Math.min(1,Math.max(0,-hero.getBoundingClientRect().top/hero.offsetHeight));fan.style.setProperty('--scroll',q)}
 addEventListener('scroll',spread,{passive:true});spread()
}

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
 dlg.close();add(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]+'\n'+$('#spec').textContent,sample());answers=[]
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

