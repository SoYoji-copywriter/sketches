const brand='Мебель Другу · Красноярск',tel='+7 983 268-05-95',kind='d'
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
 import('./studio.js?v=1').then(m=>{studio=m.studio(cv);redraw()}).catch(fallback)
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


const names=['Гладильная доска','Пантограф','Обувница'],notes=['Откиньте доску и посмотрите, как раскладывается опора. После глажки всё уходит за фасад.','Потяните штангу к себе. Верхний ряд одежды опустится вместе с вешалками.','Выдвиньте полку. Теперь до дальней пары так же легко дотянуться, как до ближней.']
const set=new Set(),lift=[1,0,0]
let n=0,position=0,detail=0,overview=0,stop=()=>{},mode=1,wide=false
let camera=null,stampKey=null
const paint=scene('#demo',render=>{camera=render;render({n,lift,position,detail,overview});if(stampKey!==[...set].join())preview()},()=>{$('.machine small').textContent='Работа мастерской';sync()})
function play(i,on,far=false){
 stop();n=i;mode=on;wide=far
 const from=[...lift],pos=position,z=overview,d=detail
 const travel=Math.abs(i-pos)>.1
 stop=transition(travel?1.52:1.04,p=>{
  position=mix(pos,i,ease(p,.08,.77))
  overview=mix(z,+far,p);detail=mix(d,far?0:.65,p)
  for(let j=0;j<3;j++)lift[j]=mix(from[j],j===i?on:0,j===i?ease(p,travel?.48:0,1):ease(p,0,.47))
  paint()
 })
 sync()
}
function toggle(i){set.has(i)?set.delete(i):set.add(i);refresh()}
let step=0
const film=stage('#show',p=>{
 let j=Math.min(2,Math.floor(p*3))
 if(j!==step){step=j;play(j,1)}
})
all('.nav button').forEach((b,i)=>b.onclick=()=>{if(i===n)play(i,1-mode);else {step=i;play(i,1);const host=$("#show");scrollTo({top:host.getBoundingClientRect().top+scrollY+(host.offsetHeight-host.firstElementChild.offsetHeight)*(i+.31)/3,behavior:"instant"})}})
$('#far').onclick=()=>play(n,mode,!wide)
$('#run').onclick=()=>play(n,1-mode)
$('#add').onclick=()=>toggle(n)
all('.pick button').forEach((b,i)=>b.onclick=()=>toggle(i))
$('#wall').oninput=refresh
function pair(i){all('.duo .view').forEach((b,k)=>b.hidden=(k>>1)!==i);all('.choose button').forEach((b,k)=>press(b,k===i))}
all('.choose button').forEach((b,i)=>b.onclick=()=>pair(i));pair(0)
function preview(){
 if(!camera||document.body.classList.contains('still'))return
 const screen=$('#demo')
 if(!screen.width||!screen.height)return
 const g=$('#sheet').getContext('2d')
 stampKey=[...set].join()
 camera({n:1,lift:names.map((s,i)=>set.has(i)?1:0),position:1,detail:0,overview:1,photo:true})
 g.clearRect(0,0,1000,720)
 
 const scale=Math.max(552/screen.height,818/screen.width)
 g.drawImage(screen,(1000-screen.width*scale)/2,(617-screen.height*scale)/2,screen.width*scale,screen.height*scale)
 camera({n,lift,position,detail,overview})
 g.fillStyle='#faf5e8';g.fillRect(0,592,1000,128)
 names.forEach((s,i)=>{
  const x=8+i*332
  g.fillStyle=set.has(i)?'#b34122':'#dfdacd';g.fillRect(x,612,309,6)
  txt(g,(set.has(i)?'✓ ':'')+s,x,673,30,set.has(i)?'#a23e22':'#284345',308)
 })
}
function sync(){
 const flat=document.body.classList.contains('still')
 $('#info').textContent=flat&&n===2?'Для Светланы сделали обувницу. Форму и число полок подберём под вашу обувь.':n===0&&mode?'Сложите доску и посмотрите, как она убирается в узкую секцию рядом с полками.':n===1&&mode?'Штанга опускается на двух рычагах. Поднимите её и посмотрите, как освобождается место внизу.':n===2&&mode?'Полка с обувью выдвинута. Задвиньте её или добавьте такую же в свой шкаф.':notes[n]
 $('#alt').src='img/'+(n===2?0:n===1?mode?4:3:mode?2:1)+'.webp'
 $('#run').hidden=flat&&n===2
 $('#number').textContent='0'+(n+1)
 $('#run').textContent=(mode?['Сложить доску','Поднять штангу','Задвинуть полку']:['Разложить доску','Опустить штангу','Выдвинуть полку'])[n]
 $('#add').textContent=set.has(n)?'✓ Убрать':'＋ В мой шкаф'
 $('#far').textContent=wide?'Приблизить ＋':'Весь шкаф'
 all('.nav button').forEach((b,j)=>press(b,j===n));all('.pick button').forEach((b,i)=>press(b,set.has(i)))
 $('#count').textContent='Стена '+v('#wall')+' см'
 if(camera&&!flat){preview();return}
 const g=$('#sheet').getContext('2d')
 g.clearRect(0,0,1000,720)
 names.forEach((name,i)=>{
  const x=8+i*332
  g.save();g.translate(x,42);g.strokeStyle='#284345';g.lineWidth=4
  g.fillStyle=set.has(i)?'#efb68e':'#f1e8d1';g.fillRect(0,0,315,565);g.strokeRect(0,0,315,565)
  const line=(x,y,u,w)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,w);g.stroke()}
  line(0,84,315,84)
  if(i===0){g.save();g.translate(169,359);g.rotate(-.53);g.beginPath();g.roundRect(-55,-216,110,360,[55,55,8,8]);g.stroke();g.restore();line(154,355,92,551);line(154,355,218,551)}
  if(i===1){line(9,124,305,124);line(157,124,157,493);for(let y of [145,188,234]){line(158,y,39,y+62);line(158,y,277,y+62);line(39,y+62,277,y+62)}}
  if(i===2)for(let y=119;y<508;y+=109){line(0,y+69,315,y+69);for(let x of [38,97,177,236]){g.beginPath();g.roundRect(x,y+21,45,43,17);g.stroke()}}
  if(set.has(i))txt(g,'✓',250,58,47,'#92361b')
  txt(g,name,0,619,28,'#173439',310);g.restore()
 })
}
function message(){return 'Артём, здравствуйте! Хочу обсудить шкаф. Ширина стены около '+v('#wall')+' см. '+(set.size?'Интересуют механизмы: '+[...set].map(i=>names[i].toLowerCase()).join(', ')+'.':'Помогите подобрать наполнение.')}
function poster(g){g.fillStyle='#f9f4e7';g.fillRect(0,0,1600,1320);txt(g,brand,80,93,43,'#143336');txt(g,$('#count').textContent,80,203,85,'#a13e25');fit(g,$('#sheet'),80,230,1440,976,true);txt(g,tel+'    /    Пример наполнения. Размеры уточняются на замере.',80,1240,34,'#143336')}


refresh()
