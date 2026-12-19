const brand='Давай Мебель · Красноярск',tel='+7 902 924-95-14'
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

const parts=['Кухня','Прихожая','Санузел'],pics=[1,2,6],marks=[[.64,.503,.133],[.36,.46,.54],[.46,.63,.51]]
const questions=[['Где будут розетки над столешницей?','Как разместить технику с моими розетками?'],['На какой высоте сделать крючки для детей?','Хватит ли места для скамьи у двери?'],['Как согласовать выводы для двух машин под столешницей?','Как оставить доступ к подключениям машин?']]
const states=[-1,-1,-1],done=[false,false,false],selected=()=>[0,1,2].filter(j=>states[j]>=0),phase=j=>states[j]===1?'ремонт закончен':'можно менять'
let room=0
all('.pencil').forEach(el=>el.insertAdjacentHTML('beforeend','<svg viewBox="0 0 160 95" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path pathLength="1" d="M92 10 C52 6 3 26 4 57 S87 96 128 74 S169 7 110 6 Q63 2 25 25"/></svg>'))
function mark(q,[x,y,w]){
 let box=$(q),el=$('.pencil',box),width=box.clientWidth,height=box.clientHeight,s=Math.max(width,height*.75)
 Object.assign(el.style,{left:width/2+(x-.5)*s+'px',top:height/2+(y-.5)*s*4/3+'px',width:s*w+'px',height:s*w*95/160+'px'})
}
function locate(){mark('.apartment',[.134,.529,.125]);mark('.markpic',marks[room])}
new ResizeObserver(locate).observe($('.apartment'));new ResizeObserver(locate).observe($('.markpic'))
function trace(){let p=reduced?1:clamp(.65+scrollY/350);$('.apartment path').style.strokeDasharray=p+' 1';$('.apartment b').style.transform='rotate('+(-11+p*6)+'deg)'}
addEventListener('scroll',trace,{passive:true});trace()
const rooms=group('.visit nav button',j=>{
 if(j!==room&&!reduced){
 const old=$('.markpic img').cloneNode()
 Object.assign(old.style,{position:'absolute',inset:'0',height:'100%',zIndex:'3',pointerEvents:'none',transformOrigin:'left center'})
 $('.markpic').append(old)
 const leave=old.animate([{opacity:1,transform:'rotateY(0)'},{opacity:.2,transform:'perspective(1000px) rotateY(-77deg)'}],{duration:480,easing:'ease-in-out',fill:'forwards'})
 leave.onfinish=()=>old.remove()
 }
 room=j;updateImage($('.markpic img'),pics[j],['Розетки над столешницей','Два ряда крючков и скамья','Две машины в санузле'][j]);locate()
 if(!reduced)$('.markpic path').animate([{strokeDasharray:'0 1'},{strokeDasharray:'1 1'}],{duration:760})
})
all('.ans').forEach((el,j)=>el.onclick=()=>{states[room]=states[room]===j?-1:j;done[room]=false;refresh()})
$('#next').onclick=()=>{if(room===2)return here('#book');rooms(room+1);if(innerWidth<=820)here('.visit')}
const examples=['Шкаф у входа','Угловой шкаф','Подвесная тумба']
const details=['Куртки на каждый день можно оставить на крючках, а сезонные вещи убрать за высокие дверцы рядом.','Два ряда дверец сходятся под прямым углом. На замере можно проверить, как будут открываться соседние створки.','Между тумбой и полом осталось место для уборки. На замере стоит уточнить, как добраться до сифона.']
let shot=0
const wishlist=new Set()
function album(){
 all('.stack figure').forEach((el,i)=>el.hidden=i!==shot)
 all('.strip button').forEach((el,i)=>el.classList.toggle('picked',wishlist.has(i)))
 $('#count').textContent='Лист 0'+(shot+1)+' / 03'
 $('#focus').textContent=examples[shot];$('#entry').textContent=details[shot]
 press($('#pickIdea'),wishlist.has(shot));$('#pickIdea').textContent=wishlist.has(shot)?'✓ В моём листе · убрать':'+ В мой лист'
 let out=$('#mySnaps')
 out.replaceChildren()
 wishlist.forEach(i=>{
  let f=make('figure'),img=$('img',all('.stack figure')[i]).cloneNode(),remove=make('button','Убрать ×')
  remove.onclick=()=>{wishlist.delete(i);refresh()};remove.setAttribute('aria-label','Убрать · '+examples[i])
  f.append(img,make('figcaption',examples[i]),remove);out.append(f)
 })
 $('#mySnaps').hidden=!wishlist.size
 $('#take').hidden=!(selected().length+wishlist.size)
}
const setShot=group('.strip button',j=>{
 shot=j
 if(!reduced){
  all('.stack figure')[j].animate([{transform:'perspective(950px) rotateY(-27deg) rotateZ(-11deg)',opacity:.15},{transform:'perspective(950px) rotateY(0deg) rotateZ(-4deg)',opacity:1}],{duration:570,easing:'cubic-bezier(.15,.64,.19,1)'})
  $('#entry').animate([{opacity:0},{opacity:1}],{duration:520})
 }
})
$('#backShot').onclick=()=>setShot((shot+2)%3)
$('#frontShot').onclick=()=>setShot((shot+1)%3)
$('#pickIdea').onclick=()=>{if(wishlist.has(shot))wishlist.delete(shot);else wishlist.add(shot);refresh()}
function swipe(el,move){
 let origin
 el.onpointerdown=e=>{origin=[e.clientX,e.clientY]}
 el.addEventListener('click',e=>{if(origin&&e.detail&&Math.abs(e.clientX-origin[0])>40){e.preventDefault();e.stopPropagation()}},true)
 el.onpointerup=e=>{
  if(!origin)return
  let dx=e.clientX-origin[0],dy=e.clientY-origin[1]
  if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.5))move(dx<0?1:-1)
 }
 el.onpointercancel=()=>origin=null
}
swipe($('.stack'),d=>setShot((shot+d+3)%3))
swipe($('.markpic'),d=>rooms((room+d+3)%3))


function sync(){
 const list=selected()
 all('.visit nav button').forEach((el,i)=>el.classList.toggle('done',list.includes(i)))
 all('.ans').forEach((el,i)=>press(el,i===states[room]))
 $('#hint').textContent=parts[room]
 $('#ask').textContent=states[room]<0?['Розетки уже стоят?','Можно выбрать высоту крючков?','Выводы воды уже на месте?'][room]:questions[room][states[room]]
 $('#next').textContent=room===2?'К вопросам ↓':'Дальше · '+parts[room+1]+' →'
 const rows=$('#rows')
 rows.replaceChildren()
 if(!list.length&&!wishlist.size)rows.append(make('p','Какие размеры и фотографии отправить заранее? Выберите комнаты, чтобы добавить вопросы о ремонте.'))
 list.forEach(j=>{
  const line=make('article'),col=make('div'),lab=make('label'),tick=make('input'),im=make('img')
  tick.type='checkbox';tick.checked=done[j];tick.onchange=()=>{done[j]=tick.checked;$('#text').value=message()}
  lab.append(tick,make('span','Уже обсудили'))
  im.src='img/'+pics[j]+'.webp';im.alt=parts[j]
  col.append(make('small',parts[j]+' · '+phase(j)),make('p',questions[j][states[j]]),lab)
  line.append(col,im);rows.append(line)
 })
 $('.sheet .under').textContent=list.length?'Изменить комнаты ↑':'Выбрать комнаты ↑'
 album()
}
function message(){return 'Иван, здравствуйте! Планирую мебель в квартиру. Что подготовить к замеру?\n'+selected().map(j=>parts[j]+' ('+phase(j)+'). '+questions[j][states[j]]+(done[j]?' (обсудили)':'')).join('\n')+(wishlist.size?'\nИз альбома хочу обсудить '+[...wishlist].map(i=>examples[i].toLowerCase()).join(', ')+'.':'')}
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
saveAlbum(()=>[...all('#rows img'),...[...wishlist].map(i=>all('.stack figure img')[i])],()=>{
 const ids=selected(),{block,label,image,save}=writingPaper(428+ids.length*306+(wishlist.size?450:0),'#fffaf0','#172d2b')
 block(0,0,1080,180,'#ffdd55')
 label('Давай Мебель     /     Красноярск',60,68,'bold 34px M','#1946bb')
 label('На замер с Иваном',60,144,'bold 65px M')
 for(const [i,j] of ids.entries()){
  const y=243+i*306
  image(all('#rows img')[i],60,y,210,234)
  label(parts[j]+' · '+phase(j),310,y+42,'bold 32px M','#1946bb')
  label(questions[j][states[j]],310,y+105,'39px M',undefined,690)
  label(done[j]?'Уже обсудили':'Ещё обсудить',310,y+235,'30px M')
 }
 let base=243+ids.length*306
 if(wishlist.size){
  label('Хочу обсудить',60,base+26,'bold 38px M','#1946bb')
  for(let [i,j] of [...wishlist].entries()){
   const x=60+i*330
   image(all('.stack figure img')[j],x,base+65,293,269)
   label(examples[j],x,base+380,'bold 29px M',undefined,302,33)
  }
  base+=450
 }
 label(tel+'   ·   vk.com/davaimebel',60,base+75,'bold 39px M')
 save('Вопросы к замеру')
})
qs[0]='Какие комнаты вы хотите обставить?';qs[1]='На каком этапе ремонт и какие размеры уже есть?'

refresh()
