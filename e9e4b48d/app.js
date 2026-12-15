import {options as o,make} from './set.js?v=4'
let technical=false,lamp=0
const lighting=['День','Вечер']
const photo=(f,t,l)=>{const key=''+f+t+l;return ({'000':'img/scene0.webp','110':'img/scene1.webp','221':'img/scene2.webp'})[key]||'img/finish/'+key+'.webp'}
const $=s=>document.querySelector(s),el=t=>document.createElement(t),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const img=(i,j)=>'img/'+i+'-'+j+'.webp',active=(b,v)=>b.setAttribute('aria-pressed',v)
let pick=1,last=1,slide=0,mode=0,pair=[1,0],cfg=[1,1,1],length=360,api,started=false,save,changed=false
const range=$('#pick input[type=range]'),small=matchMedia('(max-width:760px)')
const plans=['Вытяжка на виду','Антресоли','Тёмный верх']
function button(parent,contents,run){
 const b=el('button');b.innerHTML=contents;b.onclick=run;parent.append(b);return b
}
const base=$('#room img'),wipe=$('#wipe')
const portrait=matchMedia('(max-aspect-ratio: 4/5)')
const hero=i=>'img/scene'+i+'.webp'
base.src=hero(1)
portrait.onchange=()=>base.src=hero(pick)
async function choose(i){
 if(pick===i)return
 wipe.getAnimations().forEach(a=>a.finish())
 last=pick;pick=i;pair=[i,last];$('#undo').hidden=false
 const stamp=++slide
 $('#counter').textContent='0'+(i+1)+' / 03 · Визуализации'
 all('#variants button').forEach((b,j)=>active(b,i===j))
 syncRoom();wipe.src=hero(i)
 if(!changed){cfg=[i,i,i];lamp=+(i===2);refresh()}
 compare()
 try{await wipe.decode()}catch{return}
 if(stamp!==slide)return
 if(!reduce){
 const settings={duration:920,easing:'cubic-bezier(.22,.7,.21,1)',fill:'forwards'}
 const motion=wipe.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],settings)
 $('#room i').animate([{left:'-9%'},{left:'104%'}],{...settings,fill:'none'})
 await motion.finished
 if(stamp===slide)base.src=wipe.src
 motion.cancel()
 }else base.src=wipe.src
 base.alt='Эскиз кухни «'+o[i][0]+'»'
}
$('#undo').onclick=()=>choose(last)
let point
$('.hero').addEventListener('pointerdown',e=>point=[e.clientX,e.clientY])
$('.hero').addEventListener('pointerup',e=>{
 if(!point||!reveal.hidden)return
 const dx=e.clientX-point[0]
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(e.clientY-point[1]))choose((pick+(dx<0?1:2))%3)
 point=null
})
$('.hero').style.touchAction='pan-y pinch-zoom'
$('.hero').onkeydown=e=>{if(!reveal.hidden)return;if(['ArrowLeft','ArrowRight'].includes(e.key))choose((pick+(e.key==='ArrowRight'?1:2))%3)}
o.forEach(([name,face,top],i)=>{
 active(button($('#variants'),'<img draggable="false" alt="" src="'+hero(i)+'">'+name,()=>choose(i)),i===1)
 button($('#pair'),name,()=>{if(!pair.includes(i)){pair=[i,pair[0]];compare()}else{pair=[i,3-pair[0]-pair[1]];compare()}})
 const a=el('article')
 a.innerHTML='<img alt="Эскиз кухни '+name+'"><h3>'+name+'</h3><p><span>Фасады</span>'+face+'</p><p><span>Столешница</span>'+top+'</p><p><span>Верхний ряд</span>'+plans[i]+'</p>'
 button(a,'В конструктор <span>↗</span>',()=>{cfg=[i,i,i];lamp=mode;changed=true;setMode(false);refresh();$('#studio').scrollIntoView()})
 $('#lineup').append(a)
})
function compare(){
 all('article').forEach((a,i)=>{a.hidden=small.matches&&!pair.includes(i);a.querySelector('img').src=photo(i,i,mode)})
 all('#pair button').forEach((b,i)=>active(b,pair.includes(i)))
}
small.onchange=compare
compare()
;['#day','#light'].forEach((id,i)=>$(id).onclick=()=>{mode=i;active($('#day'),i===0);active($('#light'),i===1);compare()})
const gallery=$('#gallery'),large=$('#large')
function expand(src,caption){
 large.src=src;large.alt=caption;$('#caption').textContent=caption
 large.classList.remove('full');$('#switchScale').textContent='Увеличить'
 gallery.showModal();document.body.style.overflow='hidden'
}
$('#closeGallery').onclick=()=>gallery.close()
gallery.onclose=()=>document.body.style.overflow=''
large.onclick=$('#switchScale').onclick=()=>{
 const full=large.classList.toggle('full')
 $('#switchScale').textContent=full?'Целиком':'Увеличить'
 if(full)large.parentElement.scrollLeft=(large.offsetWidth-large.parentElement.clientWidth)*.5
}
all('article img').forEach((a,i)=>{
 a.tabIndex=0;a.setAttribute('role','button');a.setAttribute('aria-label','Увеличить · '+o[i][0])
 a.onclick=()=>expand(a.src,o[i][0]+' · '+lighting[mode])
 a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}}
})
$('#scene').onclick=$('#zoom').onclick=()=>expand(current(),label())
function label(){return o[cfg[0]][1]+' · '+o[cfg[1]][2]+' · '+lighting[lamp]}
function current(){return photo(cfg[0],cfg[1],lamp)}
let serial=0,displayed=''
async function paint(){
 const url=current()
 $('#preview').src=url;$('#preview').alt=label()
 const seq=++serial
 if(displayed===url)return
 const next=new Image()
 next.src=url;next.alt=label()
 try{await next.decode()}catch{if(seq===serial)$('#scene small').textContent='Не удалось загрузить интерьер';return}
 if(seq!==serial)return
 const old=$('#scene img:last-of-type')
 displayed=url
 $('#scene small').textContent=label()
 old.after(next)
 if(!reduce&&old.getAttribute('src')!==url){
  const anim=next.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})
  await anim.finished
 }
 old.remove()
}
function swatch(j,i){
 if(j===0)return ['linear-gradient(130deg,#fff9ee,#d4cbb9)','linear-gradient(135deg,#959675,#52573f)','url(img/finish/detail2.webp) center 84%/150% auto'][i]
 return ['url(img/finish/detail0.webp) 50% 45%/145% auto','linear-gradient(145deg,#fffdf4,#ddd8cb 45%,#f7f5ec 47%,#dad5c8)','url(img/finish/detail2.webp) 35% 20%/180% auto'][i]
}
;['Фасады','Столешница','Освещение','Верхний ряд'].forEach((name,j)=>{
 const row=el('div');row.innerHTML='<div class="row">'+name+'<span></span></div><div class="choices'+(j>=2?' plans':'')+'"></div>'
 if(j===3)row.id='uppers'
 const names=[o.map(v=>v[1]),o.map(v=>v[2]),lighting,['Вытяжка','Антресоли','Тёмный верх']][j]
 names.forEach((v,i)=>button(row.lastChild,(j>=2?'':'<i style="background:'+swatch(j,i)+'"></i>')+v,()=>{
 if(j===2)lamp=i
 else{cfg[j===3?2:j]=i;if(j===0&&!technical)cfg[2]=i}
 changed=true;refresh()
 }))
 $('#samples').append(row)
})
function refresh(){
 const [f,t,h]=cfg
 const opts=[f,t,lamp,h]
 all('#samples .row span').forEach((s,j)=>s.textContent=[o[f][1],o[t][2],lighting[lamp],plans[h]][j])
 all('.choices').forEach((row,j)=>[...row.children].forEach((b,i)=>active(b,i===opts[j])))
 const size=(length/100).toFixed(1).replace('.',',')+' м'
 $('output').textContent=size
 $('#selected').textContent=(f===t&&f===h?'«'+o[f][0]+'»':'Свой вариант')+' · '+size+'\nФасады · '+o[f][1]+'\nСтолешница · '+o[t][2]+'\nСвет · '+lighting[lamp]+'\nВерхний ряд · '+plans[h]
 $('#still').src=img(f,lamp)
 $('#save').textContent='♡ Сохранить на устройстве'
 $('#decorInfo').textContent='Визуализация отделки. '+(h!==f?'Выбранный верхний ряд виден в 3D.':'Проверить размеры и открывание можно в 3D.')
 if(api&&technical){api.set(make(f,t,h,length/100));api.night(lamp)}
 paint()
}
range.oninput=()=>{length=+range.value;changed=true;refresh()}
function fallback(){api=null;$('#still').hidden=false;$('.bar').hidden=true;$('#loading').hidden=false;$('#loading').textContent='3D недоступно. Базовый эскиз.'}
async function setMode(v){
 technical=v
 active($('#showLive'),v);active($('#showRoom'),!v)
 for(const id of ['technical','uppers','techInfo'])$('#'+id).hidden=!v
 for(const id of ['scene','zoom','decorInfo'])$('#'+id).hidden=v
 if(!v)return
 if(api){api.resize();api.set(make(...cfg,length/100),true);api.night(lamp);return}
 if(started)return
 started=true
 try{
 const {mount}=await import('./kitchen3d.js?v=4')
 api=await mount($('canvas'),{window:false,maxDpr:1.85,onFail:fallback,wheel:'off'})
 api.set(make(...cfg,length/100),true);api.night(lamp)
 api.detail(true,true);api.appear(1)
 $('#loading').hidden=true;$('#still').hidden=true
 }catch{fallback()}
}
$('#showLive').onclick=()=>setMode(true)
$('#showRoom').onclick=()=>setMode(false)
let angle=0,opened=false,closeUp=true
function detailLabel(v){
 closeUp=v;$('#detail').textContent=v?'Целиком':'Крупно'
}
$('#detail').onclick=()=>{
 if(!api)return
 angle=0;$('#turn').textContent='Вид сверху'
 if(opened){api.open(false);opened=false;$('#open').textContent='Открыть шкафы'}
 detailLabel(!closeUp);api.detail(closeUp,reduce)
}
$('#turn').onclick=()=>{if(!api)return;detailLabel(false);angle=(angle+1)%3;api?.view(['corner','top','front'][angle]);$('#turn').textContent=['Вид сверху','Спереди','Под углом'][angle]}
$('#open').onclick=()=>{if(!api)return;if(closeUp){detailLabel(false);api.detail(false,reduce)}opened=!opened;api?.open(opened);$('#open').textContent=opened?'Закрыть шкафы':'Открыть шкафы'}
setMode(false)
refresh()

try{save=JSON.parse(localStorage.getItem('opt-kitchen-v1'));if(save)$('#restore').hidden=false}catch{}
$('#save').onclick=()=>{
 save={cfg:[...cfg],length,lamp};$('#restore').hidden=false
 try{localStorage.setItem('opt-kitchen-v1',JSON.stringify(save));$('#save').textContent='♥ Сохранено на устройстве'}catch{$('#save').textContent='♥ Сохранено до перезагрузки'}
}
$('#restore').onclick=()=>{cfg=[...save.cfg];lamp=save.lamp??0;length=save.length;range.value=length;changed=true;refresh();$('#studio').scrollIntoView()}

$('#save').insertAdjacentHTML('afterend','<button id="recent" hidden>Вернуть сохранённый</button>')
$('#recent').hidden=!save
$('#recent').onclick=()=>$('#restore').click()
$('#save').addEventListener('click',()=>$('#recent').hidden=false)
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
 add(f.person.value+' · Сайт\n'+f.phone.value+'\n'+$('#selected').textContent+'\n'+f.note.value+(f.photo.files[0]?'\nФайл · '+f.photo.files[0].name:''),$('#preview').src,f.photo.files[0]);form.reset()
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
 })
}
addEventListener('scroll',positionChat,{passive:true})
addEventListener('resize',positionChat)
new ResizeObserver(positionChat).observe(document.body)
positionChat()

const reveal=$('#reveal'),divider=$('#divider'),title=$('h1'),lead=$('#lead p')
let other=0
function syncRoom(){
 title.textContent=o[pick][0]
 lead.textContent=['Молочные фасады и тёплый дуб','Олива и светлый кварц','Орех и графитовая столешница'][pick]
 if(!reduce)title.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:570,easing:'ease-out'})
 if(other===pick)other=last
 $('#side').src=hero(other)
 $('#side').alt='Визуализация «'+o[other][0]+'»'
 $('#rightName').textContent=o[other][0]+' ↻'
 divider.oninput?.()
 $('#leftName').textContent='↻ '+o[pick][0]
}
function focusMode(value){
 $('.hero').classList.toggle('inspecting',value)
 reveal.hidden=!value
 if(value){
 other=last===pick?(pick+2)%3:last
 syncRoom()
 divider.value=50;divider.oninput()
 divider.focus({preventScroll:true})
 }else $('#inspect').focus({preventScroll:true})
}
$('#inspect').onclick=()=>focusMode(true)
$('#exit').onclick=()=>focusMode(false)
$('#leftName').onclick=()=>choose(3-pick-other)
$('#rightName').onclick=()=>{other=3-pick-other;syncRoom()}
divider.oninput=()=>{reveal.style.setProperty('--x',divider.value+'%');divider.setAttribute('aria-valuetext',o[pick][0]+' '+divider.value+'%, '+o[other][0]+' '+(100-divider.value)+'%')}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!reveal.hidden)focusMode(false)})
$('.rail a').onclick=()=>{if(!reveal.hidden){pair=[pick,other];compare()}}
all('#materials button').forEach((b,i)=>b.onclick=()=>{
 const index=[1,0,0][i]
 cfg[index]=i;if(!index)cfg[2]=i;setMode(false);changed=true;refresh()
 $('#studio').scrollIntoView()
 if(!reduce)all('.choices')[index].animate([{opacity:.4,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:650,delay:480})
})
syncRoom()

function openModelLink(){
 if(location.hash!=='#studio-3d')return
 setMode(true)
 const target=matchMedia('(max-width:760px)').matches?$('.live'):$('#studio .split')
 target.scrollIntoView({behavior:'instant',block:'start'})
}
addEventListener('hashchange',openModelLink)
if(location.hash==='#studio-3d')document.fonts.ready.then(openModelLink)
