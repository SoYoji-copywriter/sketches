const brand='Мебель на заказ · Сургут',tel='+7 922 250-84-35',kind='s'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function stage(selector,paint){
 const host=$(selector),pin=host.firstElementChild
 let frame=0,last=-1
 const update=()=>{frame=0;let r=host.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-pin.offsetHeight));if(p!==last){last=p;paint(p,pin.clientWidth,pin.clientHeight)}}
 const tick=()=>{if(!frame)frame=requestAnimationFrame(update)},reset=()=>{last=-1;tick()}
 new ResizeObserver(reset).observe(pin);addEventListener('scroll',tick,{passive:true});addEventListener('resize',reset);reset()
 return {reset,seek(p){scrollTo({top:host.getBoundingClientRect().top+scrollY+(host.offsetHeight-pin.offsetHeight)*p,behavior:reduced?'instant':'smooth'})}}
}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
}
function scene(selector,render,fail){
 const cv=$(selector)
 let studio
 const redraw=()=>{if(studio)render(studio)}
 function fallback(){studio=null;document.body.classList.add('still');fail?.()}
 cv.addEventListener('webglcontextlost',fallback)
 import('./studio.js?v=2').then(m=>{studio=m.studio(cv);redraw()}).catch(fallback)
 new ResizeObserver(redraw).observe(cv)
 return redraw
}
function refresh(){
 all('input[type=range][data-unit]').forEach(r=>$('#'+r.id+'Out').value=r.value+r.dataset.unit)
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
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
function fit(g,im,x,y,w,h,contain=false){
 const a=im.naturalWidth||im.width,b=im.naturalHeight||im.height
 if(!a||!b)return
 const k=(contain?Math.min:Math.max)(w/a,h/b)
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(im,x+(w-k*a)/2,y+(h-k*b)/2,k*a,k*b);g.restore()
}
function txt(g,text,x,y,size,color,max=1420){g.fillStyle=color;g.font='600 '+size+'px M';g.fillText(text,x,y,max)}
$('#save').onclick=async()=>{
 const cv=make('canvas');cv.width=1600;cv.height=1320
 const g=cv.getContext('2d')
 await Promise.all(all('main img:not([loading=lazy])').map(i=>i.decode().catch(()=>{})))
 await poster(g)
 const a=make('a');a.download=brand+'.jpg';a.href=cv.toDataURL('image/jpeg',.94);a.click()
}


const types=['Шкаф','Гардеробная']
let mode=0,walk=0,angle=.61,top=0,drawer=0,opened=false,progress=0,manual=null,move=()=>{},slide=()=>{},lift=()=>{}
const render=scene('#model',r=>r({depth:v('#depth'),inside:v('#inside'),walk,angle,top,drawer}),()=>{$('.miniature small').textContent='Фото проекта мастерской';$('.head p').textContent='Сравните два проекта. На схемах ниже можно примерить оба варианта к своей спальне.'})
const room=stage('#room',p=>{
 if(p!==progress){manual=null;lift()}
 progress=p;top=manual??(reduced?+(p>.56):ease(p,.04,.94));label();render()
})
function label(){$('#tilt').textContent=top>.5?'К объёму ↗':'Вид сверху ↗'}
$('#tilt').onclick=()=>{
 lift();let old=top;manual=top>.5?0:1;lift=transition(.86,p=>{top=mix(old,manual,p);label();render()})
}
let ref
$('#model').onpointerdown=e=>{ref=[e.clientX,angle];e.target.setPointerCapture(e.pointerId)}
$('#model').onpointermove=e=>{if(e.target.hasPointerCapture(e.pointerId)){angle=Math.max(-.59,Math.min(1.37,ref[1]+(ref[0]-e.clientX)/136));render()}}
function choose(i){
 move();mode=i;let start=walk
 move=transition(.84,p=>{walk=mix(start,mode,p);render()});refresh()
}
all('[data-mode]').forEach(b=>b.onclick=()=>choose(+b.dataset.mode))
$('#drawer').onclick=()=>{
 slide();const prev=drawer;opened=!opened
 slide=transition(.67,p=>{drawer=mix(prev,+opened,p);render()})
 $('#drawer').textContent=opened?'Задвинуть ящик':'Открыть ящик на 42 см'
 refresh()
}
$('#depth').oninput=()=>{$('#inside').max=Math.min(150,v('#depth')-266);if(v('#inside')>+$('#inside').max)$('#inside').value=$('#inside').max;refresh();render()}
$('#inside').oninput=()=>{refresh();render()}
let inner=false
function part(){all('.ward button').forEach((el,i)=>el.hidden=inner?i<2:i>1);$('#doors').textContent=inner?'Закрыть двери ↙':'Заглянуть за двери ↗'}
$('#doors').onclick=()=>{inner=!inner;part()};part()
const gap=i=>v('#depth')-260-(i?6+v('#inside'):opened?42:0)
function plan(cv,i,labels=true){
 const g=cv.getContext('2d')
 g.clearRect(0,0,540,760)
 const f=658/v('#depth'),D=60*f,d=opened?42*f:0,back=D+(i?(v('#inside')+6)*f:d),bed=658-200*f
 function box(c,x,y,w,h,r=0){g.fillStyle=c;g.beginPath();g.roundRect(x,50+y,w,h,r);g.fill()}
 box('#eae6d9',36,0,468,658)
 box('#97a688',36,0,468,D)
 for(let n=1;n<5;n++)box('#32493b',36+93.6*n,0,3,D)
 if(opened)for(let k=0;k<2;k++){box('#583425',175+95*k,D,92,d);box('#cb906f',179+95*k,D+3,84,d-8)}
 if(i){for(let x of [36,326])box('#2f493c',x,back-f*6,178,6*f)}
 box(gap(i)<42?'#cb906f':'#b8c5a5',150,back,240,bed-back)
 box('#c6b7a0',150,bed,240,658-bed,12);box('#77553e',150,bed+36,240,13)
 for(const x of [165,277])box('#f7f9ef',x,615,98,36,9)
 for(const x of [55,409]){box('#b69063',x,580,75,85,6);box('#f9efdc',x+18,606,38,38,20)}
 g.strokeStyle='#3e473a';g.lineWidth=7;g.strokeRect(36,50,468,658)
 g.fillStyle='#2f493c';g.textAlign='center'
 g.font='800 34px M';if(labels&&bed-back>=45)g.fillText(gap(i)+' см',270,62+(bed+back)/2)
 g.font='650 31px M';if(labels)g.fillText(v('#depth')+' см',270,749)
}
function sync(){
 for(const slider of all('.adjust input'))slider.style.setProperty('--progress',100*(slider.value-slider.min)/(slider.max-slider.min)+'%')
 const msg=gap(mode)+' см у кровати'
 $('#flatplan').src='img/'+(mode?0:3)+'.webp'
 all('[data-mode]').forEach(b=>press(b,+b.dataset.mode===mode));$('#selected').textContent=types[mode]
 $('#remaining').textContent=gap(mode)+' см';$('.live small').textContent=gap(mode)===0?'Нет прохода':'Проход у кровати'
 all('.plans button').forEach((b,i)=>{plan($('canvas',b),i);$('strong',b).textContent=gap(i)+' см'})
 const inside=v('#inside')-(opened?42:0)
 const out=opened?'Ящик выдвинут на 42 см. В гардеробной внутри остаётся '+inside+' см.':'Ящик закрыт. Цветная полоса показывает проход до кровати.'
 $('#notePlan').textContent=(gap(1)<1?'В варианте с гардеробной прохода у кровати нет. Уменьшите внутренний проход. ':'')+out+(gap(1)<42?' Терракотовая полоса отмечает зазор меньше 42 см.':'')+' Разница между вариантами у кровати '+(gap(0)-gap(1))+' см.'
 const report=$('#my canvas').getContext('2d')
 const source=make('canvas');source.width=540;source.height=760;plan(source,mode,false)
 $('#distance').textContent=gap(mode)+' см'
 report.clearRect(0,0,850,560)
 report.save()
 report.translate(48,550);report.rotate(-Math.PI/2)
 report.drawImage(source,0,0);report.restore()
 const start=98,end=756
 report.strokeStyle='#344537';report.lineWidth=2
 for(let x of [start,end]){report.beginPath();report.moveTo(x,7);report.lineTo(x,39);report.stroke()}
 report.beginPath();report.moveTo(start,23);report.lineTo(end,23);report.stroke()
 report.textAlign='center';report.font='700 29px M'
 report.fillStyle='#efe9dd';report.fillRect(356,0,138,46)
 report.fillStyle='#304d3e';report.fillText(v('#depth')+' см',425,33)
 const factor=658/v('#depth'),length=gap(mode)*factor,x=end-200*factor-length/2
 if(length>=20){
  report.strokeStyle='#2e4938';report.lineWidth=3
  report.beginPath();report.moveTo(x-length/2,280);report.lineTo(x+length/2,280);report.stroke()
  for(let sign of [-1,1]){
   const edge=x+length/2*sign
   report.beginPath();report.moveTo(edge-8*sign,274);report.lineTo(edge,280);report.lineTo(edge-8*sign,286);report.stroke()
  }
  if(length>100)report.fillText(gap(mode)+' см',x,266)
 }
 $('#result').textContent='Длина спальни '+v('#depth')+' см. На схеме '+msg+'. '+(mode?'Внутри гардеробной свободно '+inside+' см. ':'')+(opened?'Ящик открыт.':'Ящик закрыт.')+(gap(mode)===0?' Прохода у кровати нет. Измените размеры.':'')
}
function message(){return 'Здравствуйте! Мой вариант для спальни: '+types[mode].toLowerCase()+'. '+$('#result').textContent+' Это пример. Хочу уточнить размеры и стоимость.'}
function poster(g){
 g.fillStyle='#f6f1e7';g.fillRect(0,0,1600,1320);txt(g,brand,68,88,45,'#2a4236')
 all('.plans canvas').forEach((cv,i)=>{
  txt(g,(mode===i?'✓ ':'')+types[i]+'   /   '+gap(i)+' см',118+740*i,202,48,'#344e3e',660)
  fit(g,cv,90+740*i,219,665,834,true)
 })
 txt(g,$('#result').textContent,73,1148,34,'#314538')
 txt(g,'Схема для примера   /   Размеры по ширине условны   /   '+tel,73,1245,32,'#314538')
}

refresh()
