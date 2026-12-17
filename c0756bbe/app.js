const brand='Ideal Kitchen · Красноярск',tel='+7 950 989-35-76',kind='i'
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


let pointer=0
const film=stage('#forest',(p,w,h)=>{
 const d=reduced?(p<.43?0:1):p
 alpha($('.type'),1-ease(d,.09,.32))
 const blend=ease(d,.35,.72)
 alpha($('.reveal'),blend)
 $('.macro').style.transform='scale('+(1.42-.42*ease(d,0,.56))+')'
 $('.glint').style.transform='translateX('+(-49+92*ease(d,0,.73)+pointer)+'%)'
 $('.reveal img').style.transform='scale('+(1+(1-ease(d,.32,.94))*1.36)+')'
 $('.reveal img').style.transformOrigin='59% 46%'
 $('.reveal>div').style.opacity=ease(d,.57,.84)
})
$('#forest').onpointermove=e=>{if(!reduced){pointer=e.clientX/innerWidth*27;film.reset()}}
$('#pull').onclick=()=>film.seek(.96)
let finish=0,mode=0,turn=28,tone=0,show=0,replay=()=>{},expose=()=>{},opened=false
const names=['Чёрный лес','Дуб Галифакс натуральный']
const draw=scene('#model',r=>r({turn,tone,show}),()=>{$('.plinth span').textContent='Фото мастерской';$('.options p').textContent='Два примера декоров в разных проектах мастерской.'})
function choose(i){
 const t=tone
 finish=i;refresh();replay()
 replay=transition(.94,p=>{tone=mix(t,i,p);turn=v('#angle')-Math.sin(Math.PI*p)*14;draw()})
}
all('.samples button').forEach((b,i)=>b.onclick=()=>choose(i))
all('.types button').forEach((b,i)=>b.onclick=()=>{mode=i;refresh()})
$('#flip').onclick=()=>choose(1-finish)
$('#oakpick').onclick=()=>{choose(1);$('#my').scrollIntoView()}
$('#size').oninput=refresh
$('#angle').oninput=()=>{turn=v('#angle');draw();refresh()}
let start
$('#model').onpointerdown=e=>{start=[e.clientX,v('#angle')];e.target.setPointerCapture(e.pointerId)}
$('#model').onpointermove=e=>{if(!e.target.hasPointerCapture(e.pointerId))return;$('#angle').value=start[1]+(start[0]-e.clientX)/4;$('#angle').oninput()}
$('#swing').onclick=()=>{expose();opened=!opened;$('#swing').textContent=opened?'Закрыть дверцы':'Открыть дверцы';const prev=show;expose=transition(1.13,p=>{show=mix(prev,+opened,p);draw()})}
function sketch(){
 const g=$('#elevation').getContext('2d')
 g.clearRect(0,0,650,300)
 g.fillStyle=finish?'#c79360':'#373631';g.strokeStyle='#fff9df';g.lineWidth=3
 const w=Math.min(574,Math.max(136,v('#size')*1.52)),h=mode===0?245:61
 const x=325-w/2,y=270-h
 function line(x1,y1,x2,y2){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
 g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h)
 g.beginPath();g.moveTo(x,y);g.lineTo(x+21,y-14);g.lineTo(x+w+21,y-14);g.lineTo(x+w+21,256);g.lineTo(x+w,270);g.lineTo(x+w,y);g.closePath();g.fill();g.stroke()
 line(x+w,y,x+w+21,y-14)
 const n=Math.max(2,Math.round(v('#size')/(mode?79:62)))
 for(let j=1;j<n;j++){line(x+w*j/n,y,x+w*j/n,270);if(!mode)line(x+w*j/n-9,127,x+w*j/n-9,177)}
 if(mode===2){
  const t=Math.min(w*.82,280)
  g.fillStyle='#232522';g.fillRect(325-t/2,126-t*.28,t,t*.56);g.strokeRect(325-t/2,126-t*.28,t,t*.56)
 }
 if(mode===1)for(let s of [-1,1])line(325+s*w*.42,270,325+s*w*.42,290)
}
function sync(){
 sketch()
 $('#choice').textContent=names[finish];$('#my').classList.toggle('light',!!finish);$('#fallback').src='img/'+(finish?4:0)+'.webp'
 all('.samples button').forEach((b,i)=>press(b,finish===i))
 all('.types button').forEach((b,i)=>press(b,mode===i))
 $('.options h2').innerHTML=finish?'А если <em>темнее?</em>':'А если <em>светлее?</em>'
}
function message(){return 'Здравствуйте! Мой выбор в Ideal Kitchen. '+all('.types button')[mode].textContent+', ширина около '+v('#size')+' см. Хочу обсудить декор Egger «'+names[finish]+'» и посмотреть образец.'}
function poster(g){
 g.fillStyle=finish?'#ead9bb':'#1c1c19';g.fillRect(0,0,1600,1320)
 const c=finish?'#282219':'#f2eada'
 txt(g,brand,68,95,43,c);txt(g,names[finish],64,226,79,c)
 fit(g,$('#fallback'),66,310,736,790)
 const im=$('.macro');g.drawImage(im,finish?im.naturalWidth*.82:100,finish?0:200,245,finish?163:450,820,310,702,790)
 txt(g,all('.types button')[mode].textContent+'    /    '+v('#size')+' см    /    '+tel,65,1190,41,c)
 txt(g,'Слева фото другой работы в этом декоре. Справа эскиз фактуры. Цвет условный.',65,1265,29,c)
}

refresh()
