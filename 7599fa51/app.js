const rooms=['Кухня','Прихожая','Спальня','Гардеробная']
const items=[['Гарнитур','Пенал','Витрина'],['Шкаф','Тумба','Место для обуви'],['Шкаф','Рабочий стол','Тумбы у кровати'],['Полки','Штанга','Ящики']]
const album=[
 ['glass','Торцевая витрина','Стекло от верхней секции до пола. За ним видны полки.',.5],
 ['bar','Остров на два места','Рабочая поверхность переходит в стол для двоих.',.65],
 ['mirrors','Зеркальные двери','Два ряда шкафов сходятся в углу.',.51],
 ['oak','Дерево между белыми фасадами','Тёплый акцент на уровне глаз.',.59],
 ['night','Подсветка под шкафами','Световая линия огибает угол.',.53],
 ['small','Верхний ряд без ручек','Спокойный ритм белых фасадов.',.58]
]
const phases=['Уточню','Есть чертёж','Нужен замер']
const data=rooms.map((name,i)=>({name,selected:new Set(i===0?[0]:[]),wish:'',refs:new Set(),phase:0}))
const source='https://vk.com/wall-160000574_8923'
let focus=0,idx=0,started=false
function begin(keep=false){if(!started&&!keep)data[0].selected.clear();started=true}
const present=r=>r.selected.size||r.wish.trim()||r.refs.size
function entries(){return data.map((r,i)=>i).filter(i=>present(data[i]))}
function rect(x,y,w,h,fill,rs=1){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rs+'" fill="'+fill+'"/>'}
function plan(out=false,visit=false){
 const boxes=[[9,9,443,335],[9,344,443,211],[452,9,397,335],[452,344,397,211]]
 const seat=[ [267,180],[283,447],[603,247],[651,459]]
 const label=rooms.map((r,i)=>'<text text-anchor="middle" fill="#382413" stroke="none" x="'+seat[i][0]+'" y="'+seat[i][1]+'" font-size="32" font-weight="570" font-family="Main,Arial">'+r+'</text>')
 let h='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 858 570" role="group" aria-label="Комнаты на плане" fill="none" stroke="#997857" stroke-width="2.1">'
 for(let i=0;i<4;i++){
  const fill=(j)=>data[i].selected.has(j)&&(!visit||data[i].phase===2)?'#f2a347':'#ede7d9'
  h+='<g '+(out?'':'role="button" aria-pressed="'+(focus===i)+'" tabindex="0" data-open="'+i+'" aria-label="'+rooms[i]+'"')+'>'
  h+=rect(...boxes[i],i===focus&&!out?'#fde5ba':present(data[i])&&(!visit||data[i].phase===2)?'#fff1d2':'#fffdf7').replace('<rect','<rect class="zone"')
  if(i===0){
   h+='<path d="M75 16H386V79H142V273H75Z" fill="'+fill(0)+'"/>'+rect(14,16,61,97,fill(1))+rect(75,273,68,64,fill(2))
   h+='<path d="M164 15V79M237 15V79M319 15V79M75 124H142M75 195H142M75 233H142M14 16L75 113M14 113L75 16M82 284H135M82 300H135M82 316H135"/><rect x="248" y="25" width="57" height="41" rx="8"/><path d="M270 25V53H279"/>'
   for(let j=0;j<4;j++)h+='<circle cx="'+(93+28*(j%2))+'" cy="'+(140+Math.floor(j/2)*31)+'" r="11"/>'
   h+='<rect x="200" y="222" width="135" height="77" rx="38"/><path d="M189 238q-40 20 0 48M346 238q40 20 0 48"/>'
  }else if(i===1){
   h+=rect(15,351,72,194,fill(0))+rect(370,488,75,60,fill(1))+rect(305,492,65,56,fill(2))
   h+='<path d="M15 351L87 545M15 545L87 351M15 445H87M314 506H359M314 516H359M314 526H359M381 497H434"/>'
  }else if(i===2){
   h+=rect(776,110,66,225,fill(0))+rect(461,22,63,131,fill(1))+rect(543,16,45,50,fill(2))+rect(722,16,45,50,fill(2))
   h+='<path d="M776 110L842 335M842 110L776 335M776 222H842M526 71Q564 91 526 110M590 16V189H721V16ZM590 77H721"/><rect x="601" y="27" width="47" height="36" rx="5"/><rect x="661" y="27" width="47" height="36" rx="5"/>'
  }else{
   h+=rect(704,351,135,63,fill(0))+rect(460,490,222,58,fill(1))+rect(683,490,156,58,fill(2))
   h+='<path d="M736 351V414M769 351V414M803 351V414M465 520H676M691 499H829M691 517H829M691 535H829"/>'
   for(let j=0;j<15;j++)h+='<path d="M'+(468+14*j)+' 500l5 37"/>'
  }
  h+=label[i]
  if(present(data[i])&&(!visit||data[i].phase===2))h+='<circle fill="#a24b16" stroke="none" cx="'+seat[i][0]+'" cy="'+(seat[i][1]+23)+'" r="6"/>'
  h+='</g>'
 }
 h+='<g pointer-events="none"><path stroke="#40362c" stroke-width="16" d="M183 554H9V9H849V554H271M9 344H176M261 344H539M621 344H848M452 12V253M452 337V365M452 453V554"/><path d="M183 554V469A85 85 0 0 1 268 554M176 344V429A85 85 0 0 0 261 344M452 253H368A84 84 0 0 0 452 337M452 365H540A88 88 0 0 1 452 453M539 344V426A82 82 0 0 0 621 344" stroke="#75553a" stroke-width="2.3"/><path d="M294 9H403M849 51V203M9 141V304" stroke="#fffcf4" stroke-width="12"/><path d="M294 9H403M849 51V203M9 141V304" stroke="#665544"/></g>'
 return h+'</svg>'
}
const description=i=>[...Array.from(data[i].selected,j=>items[i][j]),data[i].wish.trim()].filter(Boolean).join(', ')
function locationTag(j){
 return data.filter(r=>r.refs.has(j)).map(r=>r.name).join(', ')
}
const refs=i=>Array.from(data[i].refs,j=>album[j][1]).join(', ')
const summary=()=>{
 const order=entries()
 return ['Здравствуйте! '+(order.length?'Хочу обсудить мебель по проекту квартиры.':'Нужна консультация по комплектации квартиры.'),!started?'Пока это пример задания.':'',
 ...order.map(i=>['\n'+rooms[i]+'. '+(description(i)||'Уточнить состав')+'.',refs(i)?'Примеры. '+refs(i)+'.':'',phases[data[i].phase]+'.'].filter(Boolean).join('\n')),
 data.some(r=>r.refs.size)?'Подборка студии '+source:'',$('#install').value.trim().replace(/\s+/g,' ')].filter(Boolean).join('\n')
}
function drawMap(){
 const old=document.activeElement?.dataset?.open
 $('#floor').innerHTML=plan()
 const paper=plan(true)
 all('.mini').forEach(el=>{el.innerHTML=el.closest('#brief')?plan(true,true):paper;el.setAttribute('aria-hidden','true')})
 all('#floor [data-open]').forEach((el,i)=>{
  el.onclick=()=>openRoom(i)
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openRoom(i)}}
 })
 if(old!==undefined)$('#floor [data-open="'+old+'"]').focus({preventScroll:true})
}
function openRoom(i){
 focus=i
 $('#focusName').textContent=rooms[i]
 $('#options').innerHTML=items[i].map((s,j)=>'<button data-unit="'+j+'">'+s+'</button>').join('')
 bind('[data-unit]',b=>{
  const j=+b.dataset.unit,l=data[focus].selected
  begin(focus===0&&j===0);if(l.has(j))l.delete(j);else l.add(j)
  started=true;refresh()
 })
 $('#wish').value=data[i].wish;$('#wish').placeholder=['Ниша под кофемашину','Скамья у двери','Место под телевизор','Секция под чемоданы'][i]
 $('#forRoom').value=i;refresh()
}
function card(i){
 const d=document.createElement('div')
 for(const [tag,body] of [['b',rooms[i]],['p',description(i)||'Уточнить состав'],['p',refs(i)],['small',phases[data[i].phase]]]){
  if(body){const el=document.createElement(tag);el.textContent=body;d.append(el)}
 }
 return d
}
function refresh(){
 resetStatus();drawMap()
 const picked=data[0].refs.has(1)
 $('#pinBar').setAttribute('aria-pressed',String(picked))
 $('#pinBar').innerHTML=picked?'Остров добавлен в кухню <span>✓</span>':'Добавить остров к заданию <span>+</span>'
 const refs=[...new Set(data.flatMap(r=>Array.from(r.refs)))]
 $('#plates').innerHTML=refs.map(j=>'<figure><img loading="lazy" src="img/'+album[j][0]+'.webp" alt=""><figcaption><b>'+locationTag(j)+'</b><br>'+album[j][1]+'</figcaption></figure>').join('')
 $('.summary .mini').hidden=refs.length>0
 setButtons('[data-unit]',b=>data[focus].selected.has(+b.dataset.unit))
 const list=entries()
 $('#amount').textContent=started?'Комнат в задании · '+list.length:'Для примера выбрана кухня'
 const active=document.activeElement?.dataset?.phase
 $('#roomList').innerHTML=list.map(i=>'<div><h3>'+rooms[i]+'</h3><div>'+phases.map((s,k)=>'<button data-phase="'+i+k+'" aria-pressed="'+(k===data[i].phase)+'">'+s+'</button>').join('')+'</div></div>').join('')||'Выберите мебель на плане или обсудите состав со студией.'
 bind('[data-phase]',b=>{const [room,k]=b.dataset.phase;data[room].phase=+k;started=true;refresh()})
 if(active)$('#roomList [data-phase="'+active+'"]')?.focus({preventScroll:true})
 $('#agenda').textContent=[2].map(p=>{
  const v=list.filter(i=>data[i].phase===p)
  return v.length?[phases[p],v.map(i=>rooms[i]).join(', ')].join('\n'):''
 }).filter(Boolean).join('\n\n')||'Комнат для замера пока нет. Если чертежи готовы, приложите их к сообщению.'
 $('#roomText').replaceChildren(...list.map(card))
 $('#extra').textContent=[!started?'Пример комплектации':'',list.length?'':'Нужна консультация по проекту.',$('#install').value.trim()].filter(Boolean).join(' ')
 $('#attach').textContent=data[$('#forRoom').value].refs.has(idx)?'Убрать пример':'Добавить в задание'
 $('.pinned').replaceChildren()
 data.forEach((v,i)=>v.refs.forEach(j=>{
  const b=document.createElement('button');b.textContent=rooms[i]+' · '+album[j][1]+'  ×'
  b.onclick=()=>{v.refs.delete(j);started=true;refresh();$('#attach').focus({preventScroll:true})}
  $('.pinned').append(b)
 }))
}
$('#wish').oninput=e=>{begin();data[focus].wish=e.target.value;refresh()}
$('#install').oninput=()=>{begin();refresh()}
$('#nextRoom').onclick=()=>openRoom((focus+1)%4)
$('#forRoom').innerHTML=rooms.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
$('#forRoom').onchange=refresh
$('#attach').onclick=()=>{
 const s=data[$('#forRoom').value].refs
 begin();if(s.has(idx))s.delete(idx);else s.add(idx)
 started=true;refresh()
}
const reel=$('.reel')
reel.innerHTML=album.map(([src,title,_,fy],j)=>'<button aria-label="'+title+'" class="'+src+'"><img loading="lazy" src="img/'+src+'.webp" style="object-position:50% '+fy*100+'%" alt="'+title+'"></button>').join('')
function caption(j){
 idx=j;$('#refName').textContent=album[j][1];$('#refDesc').textContent=album[j][2]
 setButtons('.reel button',b=>b===reel.children[idx])
 $('#attach').textContent=data[$('#forRoom').value].refs.has(idx)?'Убрать пример':'Добавить в задание'
}
function selectRef(i){
 const j=(i+album.length)%album.length
 reel.scrollTo({left:reel.children[j].offsetLeft-reel.children[0].offsetLeft,behavior:motion.matches?'instant':'smooth'})
 caption(j)
}
$('#prev').onclick=()=>selectRef(idx-1);$('#next').onclick=()=>selectRef(idx+1)
let timer
reel.onscroll=()=>{clearTimeout(timer);timer=setTimeout(()=>caption(cap(Math.round(reel.scrollLeft/(reel.children[1].offsetLeft-reel.children[0].offsetLeft)),0,album.length-1)),120)}
all('.reel button').forEach((b,j)=>b.onclick=()=>selectRef(j))
let usingRuler=false
function revealStudy(v){
 $('#unwrap').value=v
 $('.tracing').style.setProperty('--divide',v+'%')
 $('#unwrap').setAttribute('aria-valuetext','Рисунок '+v+'%, фото '+(100-v)+'%')
}
$('#unwrap').oninput=e=>{usingRuler=true;revealStudy(e.target.value)}
$('#unwrap').onpointerdown=()=>{usingRuler=true}
function sweep(goal){
 const el=$('#unwrap')
 const from=+el.value, start=performance.now()
 if(motion.matches)return revealStudy(goal)
 function frame(t){
  if(usingRuler)return
  const p=ease(t-start,0,970)
  revealStudy(Math.round(lerp(from,goal,p)))
  if(p<1)requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
bind('[data-ruler]',b=>{usingRuler=true;revealStudy(+b.dataset.ruler)})
if(!motion.matches){
 revealStudy(88)
 setTimeout(()=>{if(!usingRuler)sweep(42)},330)
}
$('#pinBar').onclick=()=>{
 begin()
 const a=data[0].refs
 if(a.has(1))a.delete(1);else a.add(1)
 refresh()
}
follow('.briefing',t=>{$('.detailCrop img').style.transform='scale('+(1.93+ease(t,.14,.8)*.48)+')'},false,.5)
follow('#map',t=>{const v=innerWidth<761?1:ease(t,.06,.47);$('.paper').style.transform='perspective(1400px) rotateY('+(-29*(1-v))+'deg) rotate('+(4*(1-v))+'deg) translateY('+(60*(1-v))+'px)'})
openRoom(0);caption(0)
finish('Лексис · Проект квартиры','#41291d',summary,async c=>{
 const doc=plan(true).replace('viewBox','width="1630" height="1083" viewBox')
 const img=await loadPicture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(doc))
 c.drawImage(img,72,220,1456,967)
 const refs=[...new Set(data.flatMap(r=>Array.from(r.refs)))]
 let y=1242
 for(let j=0;j<refs.length;j++){
  const a=album[refs[j]],x=74+j%3*489
  photo(c,await loadPicture('img/'+a[0]+'.webp'),x,y,458,284,.5,a[3]);word(c,locationTag(refs[j]),x,y+309,24,'#903920',640,'left',452)
  word(c,a[1],x,y+344,29,'#41291d',570,'left',451)
  if(j%3===2||j===refs.length-1)y+=377
 }
 return y
})
