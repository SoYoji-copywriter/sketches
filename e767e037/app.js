const brand='Кухни Мастеров · Тюмень',tel='+7 961 212-11-27'
function writingPaper(height,paper,ink){
 const canvas=make('canvas')
 canvas.width=1080;canvas.height=height
 const g=canvas.getContext('2d')
 function block(x,y,w,h,bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}
 block(0,0,1080,height,paper)
 function label(str,x,y,style,color=ink,width=940,h=43){
  g.font=style;g.fillStyle=color
  let row=''
  for(const word of str.split(' ')){
   if(g.measureText(row+word).width>width&&row){g.fillText(row.trim(),x,y,width);row='';y+=h}
   row+=word+' '
  }
  g.fillText(row.trim(),x,y,width)
  return y
 }
 function image(el,x,y,w,h){
  if(!el?.naturalWidth)return
  const factor=Math.max(w/el.naturalWidth,h/el.naturalHeight)
  g.drawImage(el,(el.naturalWidth-w/factor)/2,(el.naturalHeight-h/factor)/2,w/factor,h/factor,x,y,w,h)
 }
 function save(name){
  canvas.toBlob(file=>{
   if(!file)return
   const link=make('a')
   link.href=URL.createObjectURL(file);link.download=name+'.jpg';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/jpeg',.94)
 }
 return {label,image,block,save,g}
}

const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
}
function refresh(){
 all('input[type=range][data-unit]').forEach(r=>{let field=$('#'+r.id+'Value');if(document.activeElement!==field)field.value=r.value})
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
all('input[type=range][data-unit]').forEach(r=>{
 const f=$('#'+r.id+'Value')
 f.title='От '+r.min+' до '+r.max+r.dataset.unit
 f.parentElement.style.setProperty('--bounds',JSON.stringify(f.title))
 f.onfocus=()=>f.select()
 f.oninput=()=>{
  const ok=/^\d+$/.test(f.value)&&+f.value>=+r.min&&+f.value<=+r.max
  if(ok){r.value=f.value;refresh()}
  f.setAttribute('aria-invalid',!ok)
 }
 f.onblur=()=>{f.value=r.value;f.removeAttribute('aria-invalid')}
 f.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape')f.blur()}
})
$('#note').oninput=refresh
all('dialog').forEach(d=>{$('.x',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>d.getBoundingClientRect().left&&e.clientX<d.getBoundingClientRect().right&&e.clientY>d.getBoundingClientRect().top&&e.clientY<d.getBoundingClientRect().bottom))d.close()})})
all('.view').forEach(b=>b.onclick=()=>{let img=$('img',b);$('#zoom img').src=img.src;$('#zoom img').alt=img.alt;$('#zoom p').textContent=img.alt;$('#zoom').showModal()})
all('.inquire').forEach(b=>b.onclick=()=>{refresh();$('#request').showModal();$('#request').scrollTop=0})
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText($('#text').value);ok=true}catch{$('#text').select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Текст скопирован ✓':'Выделите и скопируйте текст'
}
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((t,i)=>{
 const col=make('div',t);col.append(make('p',['Анна · Сайт\nКухня, 3 м','Сергей · ВК\nШкаф, 2 м','Лена · Чат\nТумба под ТВ','Иван · WhatsApp\nСпальня','Вера · Сайт\nШкаф в детскую'][i]));board.append(col)
})
function validate(x){
 const ok=/^[+()0-9 -]+$/.test(x.value)&&/^[78]?\d{10}$/.test(x.value.replace(/\D/g,''))
 x.setCustomValidity(ok?'':'Введите 10 цифр или 11 с семёркой или восьмёркой');x.oninput=()=>x.setCustomValidity('')
 return x.reportValidity()
}
function record(details){
 const c=board.firstElementChild;c.insertBefore(make('p',details+'\n'+$('#text').value+'\nЗадача · перезвонить'),$('p',c))
 $('dialog[open]').close();$('#crm').showModal();board.scrollLeft=0
}
$('#example').onsubmit=e=>{e.preventDefault();const f=e.target.elements;if(validate(f.phone))record(f.person.value+' · Сайт\n'+f.phone.value)}
let answers=[]
const qs=['Что хотите заказать?','Какие у вас размеры?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобен замер?','Как вас зовут?','Какой телефон указать для примера?']
const input=$('#answer')
function ask(){
 $('#question').textContent=qs[answers.length];$('#talk button').textContent=answers.length===6?'Посмотреть в демо':'Дальше'
 input.type=answers.length===6?'tel':'text';input.value='';input.setCustomValidity('');input.focus()
}
$('#chat').onclick=()=>{$('#bot').showModal();ask()}
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!input.value.trim()||answers.length===6&&!validate(input))return
 $('#thread').append(make('p',qs[answers.length]+'\n'+input.value));$('#thread').scrollTop=1e5;answers.push(input.value.trim())
 if(answers.length<7)return ask()
 record(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]);answers=[];$('#thread').replaceChildren()
}
const obstacles=all('main button,main a,main input,main p,main h2,main label,main small,main figcaption,footer a,header a')
let queued=false
function chatPos(){if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false;const r=$('#chat').getBoundingClientRect()
 $('#chat').classList.toggle('away',obstacles.some(el=>{if(el.closest('[inert]'))return false;let b=el.getBoundingClientRect();return b.right>r.left-3&&b.left<r.right&&b.bottom>r.top-4&&b.top<r.bottom+4}))
})}
addEventListener('scroll',chatPos,{passive:true});addEventListener('resize',chatPos);chatPos()

function group(sel,onChange,first=0){
 const items=all(sel)
 const select=i=>{items.forEach((b,j)=>press(b,j===i));onChange(i);refresh()}
 items.forEach((b,i)=>b.onclick=()=>select(i))
 items.forEach((b,i)=>press(b,i===first))
 return select
}
function toggles(sel){all(sel).forEach(b=>b.onclick=()=>{press(b,!active(b));refresh()})}
function here(s){$(s).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
function updateImage(img,n,alt){
 img.alt=alt
 if(img.getAttribute('src')===('img/'+n+'.webp'))return
 img.src='img/'+n+'.webp'
 if(!reduced)img.animate([{opacity:.3},{opacity:1}],{duration:420})
}
function choose(s){return all(s).filter(active).map(b=>b.dataset.title||b.textContent.trim())}
function download(lines){
 const file=make('a')
 file.download=brand+'.txt';file.href=URL.createObjectURL(new Blob(['\uFEFF',brand+'\n'+tel+'\n\n'+lines],{type:'text/plain;charset=utf-8'}))
 file.click();setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

function screenProgress(host,render){
 let id,prev
 const draw=()=>{id=0;const r=host.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)return
  const p=clamp(-r.top/Math.max(1,r.height-host.firstElementChild.offsetHeight))
  if(p!==prev){render(reduced?0:p);prev=p}}
 const frame=()=>{if(!id)id=requestAnimationFrame(draw)}
 const reset=()=>{prev=null;frame()}
 addEventListener('scroll',frame,{passive:true});addEventListener('resize',reset)
 new ResizeObserver(reset).observe(host);reset()
}
function replayable(host,action){
 const el=$(host)
 if(reduced)return
 const io=new IntersectionObserver(rows=>{
  for(const entry of rows)if(entry.isIntersecting){
   action(el)
   io.disconnect()
  }
 },{threshold:.18})
 io.observe(el)
}
function appear(){
 if(reduced||!('IntersectionObserver' in window))return
 const io=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){
  io.unobserve(r.target)
  if(r.boundingClientRect.top<innerHeight*.44)continue
  r.target.animate([{opacity:.3,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0px)'}],{duration:670,easing:'cubic-bezier(.15,.55,.22,1)'})
 }},{threshold:.1})
 all('section:not(:first-child) h2,main .ribbon,main .memo,main .spec').forEach(e=>io.observe(e))
}
appear()

const slide=$('.slide'),shots=all('.album>div'),rooms=['Кухня','Прихожая','Санузел'],labels=['Пенал','Фасад над техникой','Спинка ниши','Сиденье скамьи','Полки у зеркала','Тумба под раковиной']
const spots=[[.21,.39,.2],[.47,.21,.21],[.4,.51,.22],[.327,.853,.235],[.906,.38,.175],[.23,.8,.21]]
let manual=false,offset=.13,cancel,room=0,held=false,startX=0
function slideTo(x){
 offset=Math.max(.083,Math.min(.917,x))
 slide.style.setProperty('--x',100*offset+'%')
 all('.swap button').forEach((el,i)=>press(el,(offset<.5?0:1)===i))
}
function moveTo(i){
 manual=true;if(cancel)cancel()
 let start=offset
 cancel=transition(.8,t=>slideTo(mix(start,i?.91:.09,t)))
}
all('.swap button').forEach((b,j)=>b.onclick=()=>moveTo(j))
slide.onpointerdown=e=>{manual=true;if(cancel)cancel();startX=e.clientX;held=true;slide.setPointerCapture(e.pointerId)}
slide.onpointermove=e=>{if(held&&Math.abs(startX-e.clientX)>4){let r=slide.getBoundingClientRect();slideTo((e.clientX-r.left)/r.width)}}
slide.onpointerup=e=>{if(held&&Math.abs(startX-e.clientX)<=4)moveTo(offset<.5?1:0);held=false}
$('.veneer').onclick=e=>{if(!e.detail)moveTo(offset<.5?1:0)}
slide.onpointercancel=slide.onlostpointercapture=()=>held=false
slideTo(.47)
if(!reduced){
 screenProgress($('.stage'),p=>{if(!manual&&innerWidth>820)slideTo(.47+.44*ease(p,.04,.96))})
 if(innerWidth<=820)cancel=transition(1.7,t=>{if(!manual&&innerWidth<=820)slideTo(.47-.14*Math.sin(Math.PI*t))})
}
const picked=new Set(),albumButtons=all('#album nav button')
function swatch(j){
 const src=$('img',shots[Math.floor(j/2)]),[x,y,f]=spots[j],el=make('canvas')
 el.width=el.height=360
 if(src.naturalWidth){
 let size=src.naturalWidth*f
 el.getContext('2d').drawImage(src,src.naturalWidth*x-size/2,src.naturalHeight*y-size/2,size,size,0,0,360,360)
 }
 return el
}
function locate(){
 let el=shots[room],img=$('img',el),W=el.offsetWidth,H=el.offsetHeight,w=Math.min(W,H*(img.naturalWidth/img.naturalHeight||.75)),h=w*4/3
 all('.point',el).forEach((b,j)=>{
  let [x,y]=spots[room*2+j]
  b.style.left=W/2+(x-.5)*w+'px';b.style.top=H/2+(y-.5)*h+'px'
 })
}
function add(j){
 if(picked.has(j))picked.delete(j);else picked.add(j)
 refresh()
 if(!reduced)$('#total').animate([{transform:'scale(.94)'},{transform:'scale(1)'}],{duration:320})
}
let tone=0
const chosenTones=new Set()
const accents=[
 ['Рисунок дерева',6,'На сиденье и на высокой боковине направление рисунка разное. Такое сочетание связывает скамью со шкафом.'],
 ['Под камень',2,'За варочной панелью светлые прожилки продолжаются до самого потолка. Рядом остаётся тёплый деревянный торец.'],
 ['Чёрные акценты',0,'У стола и скамьи чёрные опоры. Этот же цвет повторяется в светильнике, вытяжке и смесителе.']
]
function paintTone(index){
 tone=index
 $('.swatchbar').dataset.tone=tone
 const [title,photo,tell]=accents[index]
 $('#focusText').textContent=tell;$('#focusTitle').textContent=title
 updateImage($('.plate img'),photo,title+' · '+tell)
 all('.axis button,.swaptone button').forEach((el,j)=>press(el,j%3===tone))
 if(!reduced)$('.asideNote>div').animate([{opacity:0,translate:'12px 0'},{opacity:1,translate:'0 0'}],{duration:480})
}
function flipTone(t){
 if(chosenTones.has(t))chosenTones.delete(t);else chosenTones.add(t)
 refresh()
}
function swatches(){
 press($('#toneAdd'),chosenTones.has(tone))
 $('#toneAdd').textContent=chosenTones.has(tone)?'✓ Убрать':'+ В подборку'
 const rack=$('#collection')
 rack.replaceChildren()
 for(let j of chosenTones){
  let b=make('button',accents[j][0]+'  ×')
  b.setAttribute('aria-label','Убрать из подборки · '+accents[j][0])
  b.onclick=()=>flipTone(j);rack.append(b)
 }
}
function finishes(){return [...chosenTones].map(t=>accents[t][0]).join(', ')}
$('#toneAdd').onclick=()=>flipTone(tone)
all('.axis button,.swaptone button').forEach((b,j)=>b.onclick=()=>{paintTone(j%3);refresh()})
paintTone(0)
replayable('.fan',el=>{for(let [j,b] of all('button',el).entries())b.animate([{transform:'rotate(0deg) translateZ('+9*j+'px)'},{transform:'rotate('+[-40,2,44][j]+'deg) translateZ('+(j===tone?21:9*j)+'px)'}],{duration:1110,easing:'cubic-bezier(.16,.76,.14,1)'})})


function openRoom(i){
 room=i;$('.album').style.gridTemplateColumns=shots.map((_,j)=>i===j?'3.1fr':'1fr').join(' ')
 shots.forEach((f,j)=>{f.classList.toggle('focus',j===i);press(albumButtons[j],j===i)})
 refresh()
}
shots.forEach((el,i)=>{
 const img=$('img',el)
 $('.open',el).onclick=albumButtons[i].onclick=()=>openRoom(i)
 for(let j=2*i;j<2*i+2;j++){
  const b=make('button','+')
  b.className='point';b.setAttribute('aria-label',labels[j])
  b.onclick=()=>add(j);el.append(b)
 }
 img.addEventListener('load',refresh);new ResizeObserver(locate).observe(el)
})
all('.samples button').forEach((el,j)=>el.onclick=()=>add(room*2+j))
function selection(r){return [2*r,2*r+1].filter(j=>picked.has(j))}
function fig(img,text){let f=make('figure');f.append(img,make('figcaption',text));return f}
function sync(){
 locate();swatches()
 all('.point').forEach((el,i)=>{press(el,picked.has(i));el.textContent=picked.has(i)?'✓':'+'})
 all('.samples button').forEach((el,j)=>{
  let i=2*room+j,t=make('div',labels[i])
  t.append(make('span',picked.has(i)?'✓ Убрать':'+ В подборку'));press(el,picked.has(i))
  el.replaceChildren(swatch(i),t)
 })
 const amount=picked.size+chosenTones.size
 $('#total').textContent=amount?'Моя подборка ('+amount+') ↓':'К подборке ↓'
 const gallery=$('#collage')
 gallery.replaceChildren()
 if(!amount){
  let row=make('article');row.className='ideas'
  for(let i of [0,3,5]){
   let f=fig($('img',shots[Math.floor(i/2)]).cloneNode(),labels[i])
   $('img',f).style.objectPosition='50% '+spots[i][1]*100+'%';const b=make('button','+ Добавить')
   b.className='under';b.onclick=()=>add(i);f.append(b);row.append(f)
  }
  gallery.append(make('p','Выберите первый фрагмент для дизайнера.'),row)
 }
 rooms.forEach((name,j)=>{
  const ids=selection(j)
  if(!ids.length)return
  let row=make('article'),context=$('img',shots[j]).cloneNode()
  if(ids.length===2)row.className='two'
  context.style.objectPosition='50% '+spots[ids[0]][1]*100+'%'
  row.append(fig(context,name))
  ids.forEach(i=>row.append(fig(swatch(i),labels[i])))
  gallery.append(row)
 })
 $('#take').hidden=!amount;$('.inquire').hidden=!amount
}
function message(){return 'Иван, здравствуйте! Нравятся детали вашего проекта.\n'+(chosenTones.size?'Отделка · '+finishes()+'\n':'')+rooms.map((r,j)=>selection(j).length?r+' · '+selection(j).map(i=>labels[i]).join(', '):'').filter(Boolean).join('\n')+'\nМожете подобрать близкие декоры и показать образцы при одном освещении?'}
function saveAlbum(images,paint){
 const button=$('#take'),title=button.textContent
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true
  button.textContent='Готовим фото…'
  try{
   for(;;){
    const inputs=images()
    await Promise.all([document.fonts.ready,...inputs.map(pic=>{
     pic.loading='eager'
     return pic.decode()
    })])
    const current=images()
    if(current.length===inputs.length&&current.every((pic,i)=>pic===inputs[i]))break
   }
   if(!button.hidden)paint()
   button.textContent=title
  }catch{
   button.textContent='Фото не загрузились. Повторить ↓'
  }finally{button.disabled=false}
 }
}
saveAlbum(()=>[...shots.filter((_,i)=>selection(i).length).map(el=>$('img',el)),...[...chosenTones].map(i=>$('#tonePic'+i))],()=>{
 let n=rooms.filter((_,i)=>selection(i).length).length,H=530+504*n+(chosenTones.size?464:0)
 const {g,image,label,save,block}=writingPaper(H,'#fffaf0','#211e18')
 block(0,0,30,H,'#ffac24')
 label('Кухни Мастеров',80,104,'bold 60px M')
 label('Моя подборка    /    Тюмень',80,173,'32px M')
 let y=230
 if(chosenTones.size){
  label('Моя палитра',80,y+46,'bold 38px M')
  let ids=[...chosenTones],width=900/ids.length
  ids.forEach((j,k)=>{
   const source=$('#tonePic'+j)
   image(source,80+k*width,y+78,width-14,280)
   label(accents[j][0],80+k*width,y+403,'bold 25px M',undefined,width-12)
  });y+=464
 }
 rooms.forEach((name,j)=>{
  let ids=selection(j)
  if(!ids.length)return
  label(name,80,y+46,'bold 38px M');let original=$('img',shots[j])
  g.drawImage(original,ids.length===1?163:80,y+80,288,384)
  ids.forEach((i,q)=>{
   if(ids.length===1){g.drawImage(swatch(i),530,y+80,320,320)}
   else g.drawImage(swatch(i),417+310*q,y+80,283,283)
   label(labels[i],ids.length===1?530:417+310*q,y+(ids.length===1?444:409),'bold 25px M',undefined,282,30)
  });y+=504
 })
 label('Подберите близкие декоры и покажите образцы при одном освещении.',80,y+42,'34px M')
 label('ТЦ «Магнат»    /    '+tel,80,y+199,'bold 37px M')
 save('Мои детали · Кухни Мастеров')
})
qs[0]='Есть свой дизайн-проект или начнём с примеров?';qs[1]='В каких комнатах нужны замеры?'
openRoom(0)

refresh()
