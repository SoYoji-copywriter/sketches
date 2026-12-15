import {options as o,make} from './set.js'
import {mount} from './kitchen3d.js'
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
 if(!changed){cfg=[i,i,i];refresh()}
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
 button(a,'В конструктор <span>↗</span>',()=>{cfg=[i,i,i];changed=true;refresh();$('#studio').scrollIntoView()})
 $('#lineup').append(a)
})
function compare(){
 all('article').forEach((a,i)=>{a.hidden=small.matches&&!pair.includes(i);a.querySelector('img').src=img(i,mode)})
 all('#pair button').forEach((b,i)=>active(b,pair.includes(i)))
}
small.onchange=compare
compare()
;['#light','#doors'].forEach((s,i)=>$(s).onclick=()=>{mode^=i+1;active($(s),!!(mode&(i+1)));if(i)$(s).textContent=mode&2?'Закрыть шкафы':'Открыть шкафы';compare()})
;['Фасады','Столешница','Верхний ряд'].forEach((name,j)=>{
 const row=el('div');row.innerHTML='<div class="row">'+name+'<span></span></div><div class="choices'+(j===2?' plans':'')+'"></div>'
 o.forEach((v,i)=>button(row.lastChild,(j===2?'':'<i style="background:'+v[3+j]+'"></i>')+(j===2?['Вытяжка','Антресоли','Тёмный верх'][i]:v[j+1]),()=>{
 cfg[j]=i;changed=true;refresh()
 }))
 $('#samples').append(row)
})
function refresh(){
 all('#samples .row span').forEach((s,j)=>s.textContent=j===2?plans[cfg[j]]:o[cfg[j]][j+1])
 all('.choices').forEach((row,j)=>[...row.children].forEach((b,i)=>active(b,i===cfg[j])))
 const [f,t,h]=cfg
 const size=(length/100).toFixed(1).replace('.',',')+' м'
 $('output').textContent=size
 $('#selected').textContent=(f===t&&f===h?'«'+o[f][0]+'»':'Свой вариант')+' · '+size+'\nФасады · '+o[f][1]+'\nСтолешница · '+o[t][2]+'\n'+plans[h]
 $('#still').src=img(f,0)
 $('#preview').src=img(f,0)
 $('#save').textContent='♡ Сохранить на устройстве'
 api?.set(make(f,t,h,length/100))
}
range.oninput=()=>{length=+range.value;changed=true;refresh()}
refresh()
function fallback(){api=null;$('#still').hidden=false;$('.bar').hidden=true;$('#loading').hidden=false;$('#loading').textContent='Без 3D показан базовый вариант.'}
let built=false
function assemble(){
 if(!api||built)return
 const progress=reduce?1:Math.max(0,Math.min(1,(innerHeight*.97-$('.live').getBoundingClientRect().top)/(innerHeight*.54)))
 api.appear(progress)
 if(progress===1)built=true
}
addEventListener('scroll',assemble,{passive:true})
function finishBuild(){if(api&&!built){api.appear(1);built=true}}
$('#studio').addEventListener('pointerdown',finishBuild)
$('#studio').addEventListener('keydown',finishBuild)
const ready=new IntersectionObserver(async([e])=>{
 if(!e.isIntersecting||started)return
 started=true;ready.disconnect()
 try{api=await mount($('canvas'),{maxDpr:1.55,onFail:fallback,wheel:'off'})
 api.set(make(...cfg,length/100),true)
 assemble()
 $('#loading').hidden=true;$('#still').hidden=true
 capture()
 }catch{fallback()}
},{rootMargin:'500px'})
ready.observe($('.live'))
function capture(){if(api&&$('.receipt').getBoundingClientRect().top<innerHeight){finishBuild();$('#preview').src=api.picture()}}
new IntersectionObserver(([e])=>{if(e.isIntersecting)capture()}).observe($('.receipt'))
$('#pick a').onclick=()=>{finishBuild();if(api)$('#preview').src=api.picture()}
let angle=0
$('#turn').onclick=()=>{angle=(angle+1)%3;api?.view(['corner','top','front'][angle]);$('#turn').textContent=['Вид сверху','Спереди','Под углом'][angle]}
for(const [id,fn,titles] of [['open','open',['Открыть','Закрыть']],['night','night',['Вечер','День']]]){
 const b=$('#'+id);let on=false
 b.onclick=()=>{on=!on;api?.[fn](on);b.textContent=titles[+on];active(b,on)}
}
try{save=JSON.parse(localStorage.getItem('opt-kitchen-v1'));if(save)$('#restore').hidden=false}catch{}
$('#save').onclick=()=>{
 save={cfg:[...cfg],length};$('#restore').hidden=false
 try{localStorage.setItem('opt-kitchen-v1',JSON.stringify(save));$('#save').textContent='♥ Сохранено на устройстве'}catch{$('#save').textContent='♥ Сохранено до перезагрузки'}
}
$('#restore').onclick=()=>{cfg=[...save.cfg];length=save.length;range.value=length;changed=true;refresh();$('#studio').scrollIntoView()}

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
 const index=[1,0,2][i]
 cfg[index]=i;changed=true;refresh()
 $('#studio').scrollIntoView()
 if(!reduce)all('.choices')[index].animate([{opacity:.4,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:650,delay:480})
})
syncRoom()
