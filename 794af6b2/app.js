const brand='Антураж · Красноярск',tel='+7 908 212-93-80',kind='a'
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


const aFilm=stage('#span',(t,w,h)=>{
 const p=reduced?Math.round(t*4)/4:t,move=ease(p,.24,.94),pan=$('.panoramic img')
 $('.hero').style.transform='scale('+(1+.31*ease(p,0,.32))+')'
 alpha($('.begin'),1-ease(p,.02,.17));alpha($('.panoramic'),ease(p,.13,.27))
 pan.style.transform='translate3d('+(-(pan.offsetWidth-w)*move)+'px,0,0)'
 const c=$('#caption'),i=p<.45?0:p<.72?1:2
 $('h2',c).textContent=['За стеклом','Одна линия','С нажатием'][i]
 $('p',c).textContent=['Слева лёгкая витрина. По желанию Натальи стеклянные полки оставили без подсветки.','Столешница соединяет секции. Глаз следует за рисунком дуба от витрины до правого края.','Никаких ручек на фасадах. Ящики с системой Soft-Push открываются от нажатия.'][i]
 alpha(c,ease(p,.22,.33));$('button',c).onclick=()=>i===2?$('#story').scrollIntoView():aFilm.seek([.58,.91][i])
 $('#origin').textContent=p<.24?'Визуализация':'Начало стены'
 $('#mark').textContent=(p<.24?4300:Math.round(4300*move))+' мм'
})
$('#travel').onclick=()=>aFilm.seek(.35)
let openPhoto=true
function swap(){openPhoto=!openPhoto;all('.print .view').forEach((b,j)=>b.hidden=+openPhoto!==j);$('#swap').textContent=openPhoto?'Показать общий вид':'Показать ящики ＋'}
$('#swap').onclick=swap;swap()
const canvas=$('#figure'),g=canvas.getContext('2d'),handles=all('.handle')
let left=0,right=0,glass=true,slot=-1,reveal=0,anim=()=>{},count=4,base=0,len=0
const width=()=>v('#wall')-left-right
function draw(){
 const vw=canvas.clientWidth,H=canvas.height=Math.round(1720*canvas.clientHeight/vw)
 const wall=v('#wall'),run=width(),margin=vw<660?104:55,ratio=(1720-2*margin)/wall
 const x=margin+left*ratio,w=run*ratio,y=H*.685
 const scale=Math.min(H/1990,(1720-2*margin)/Math.max(wall,2760)),hi=1320*scale,low=490*scale,l=(glass?410:0)*scale,r=366*scale
 function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
 const grad=(x,w,c)=>{let b=g.createLinearGradient(x,0,x+w,0);c.forEach((v,i)=>b.addColorStop(i/(c.length-1),v));return b}
 const oak=grad(x,w,['#775038','#b88e68','#755036','#805b42','#b8916d'])
 const front=grad(x,w,['#b6aea2','#eee9dd','#d7ccbd'])
 rect('#e8e1d3',margin,0,1720-2*margin,y+8)
 const Hfloor=g.createLinearGradient(0,y,0,H);Hfloor.addColorStop(0,'#b4a492');Hfloor.addColorStop(1,'#f6f1e7');rect(Hfloor,margin,y,1720-2*margin,H-y)
 const s=x+w-r
 const screen=Math.min((w-l-r-36)*.63,scale*1360,H*.478),sx=x+l+(w-l-r-screen)*.5,sy=y-low-screen*.59-H*.064
 if(screen>79){
  rect('#cfc5b2',sx-screen*.25,sy-27,screen*1.5,screen*.59+52)
  g.shadowColor='#432d2577';g.shadowBlur=22;g.shadowOffsetY=13
  rect('#2f2927',sx,sy,screen,screen*.562)
  g.shadowColor='transparent'
  rect(grad(sx,screen,['#353331','#5e5754','#292a29']),sx+5,sy+5,screen-10,screen*.562-10)
 }
 
 g.shadowColor='#210f0e70';g.shadowBlur=27;g.shadowOffsetY=17;rect('#37261d',x,y-low,w,low-6)
 if(glass)rect('#422e23',x,y-hi,l,hi-9)
 rect('#3d3128',s,y-hi,r,hi-9)
 g.shadowColor='transparent'
 rect(oak,x,y-low,w,low-6)
 rect(front,s+4,y-hi,r-12,hi-18)
 if(glass){
  rect(oak,x,y-hi,l,hi-low)
  rect('#29302f',x+9,y-hi+9,l-18,hi-low-16)
  for(let i=1;i<4;i++)rect('#d7dad1',x+13,y-hi+(hi-low)*i/4,l-26,3)
  rect(grad(x,l,['#ffffff08','#fff5','#fff1','#ffffff38']),x+11,y-hi+9,l-22,hi-low-16)
 }
 base=x+(glass?8:4);len=w-r-12;count=Math.max(2,Math.round((run-370)/760))
 const m=len/count
 for(let j=0;j<count;j++){
  const a=base+j*m,b=y-low+12
  rect(front,a+2,b,m-5,low-29)
 }
 if(slot>=0&&reveal>.001){
  slot=Math.min(slot,count-1)
  const a=base+slot*m,b=y-low+12,d=low*.46*reveal
  rect('#37261c',a,b,m-3,low-29)
  g.beginPath();g.moveTo(a,b);g.lineTo(a+m-2,b);g.lineTo(a+m-2+d*.17,b+d);g.lineTo(a+d*.17,b+d);g.closePath();g.fillStyle='#ab8158';g.fill()
  rect('#634427',a+8,b+4,m-19,d*.8)
  g.shadowColor='#30271f77';rect('#e8e2d9',a+d*.17,b+d,m-4,low-27);g.shadowColor='transparent'
 }
 const fs=Math.min(64,Math.max(28,27000/vw))
 txt(g,run+' мм',margin+14,H-fs*.26,fs,'#562d1d')
 handles.forEach((b,j)=>{b.style.left=(x+j*w)/17.2+'%';b.setAttribute('aria-valuetext',(j?right:left)+' мм')})
}
function toggle(j){anim();slot=j;let start=reveal,end=start>.45?0:1;$('#drawer').textContent=end?'Закрыть ящик':'Открыть ящик';anim=transition(.49,p=>{reveal=mix(start,end,p);draw()})}
canvas.onclick=e=>{const x=(e.clientX-canvas.getBoundingClientRect().left)*1720/canvas.clientWidth;toggle(Math.min(count-1,Math.max(0,Math.floor((x-base)/len*count))))}
$('#drawer').onclick=()=>toggle(Math.floor((count-1)/2))
handles.forEach((b,i)=>{
 function set(val){const n=Math.max(0,Math.min(v('#wall')-1500-(i?left:right),Math.round(val/25)*25));if(i)right=n;else left=n;refresh()}
 b.onpointerdown=e=>b.setPointerCapture(e.pointerId)
 b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return
 const r=canvas.getBoundingClientRect(),t=canvas.clientWidth<660?104:55
 const val=((e.clientX-r.left)/r.width*1720-t)/(1720-2*t)
 set(v('#wall')*(i?1-val:val))}
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();set((i?right:left)+(e.key==='ArrowLeft'?-25:25)*(i?-1:1))}
})
$('#wall').oninput=()=>{let max=v('#wall')-1500;left=Math.min(left,max);right=Math.min(right,max-left);refresh()}
$('#reset').onclick=()=>{left=right=0;refresh()}
$('#glass').onclick=()=>{glass=!glass;refresh()}
new ResizeObserver(draw).observe(canvas)
function sync(){
 press($('#glass'),glass);draw();$('#mywidth').textContent=width()+' мм'
 $('#measurements').textContent='Стена '+v('#wall')+' мм. Отступ слева '+left+' мм, справа '+right+' мм. В эскизе '+count+' секц'+(count<5?'ии':'ий')+'.'
}
function message(){return 'Здравствуйте! Хочу тумбу длиной '+width()+' мм '+(glass?'с витриной слева.':'без витрины.')+' '+$('#measurements').textContent}
function poster(g){
 g.fillStyle='#f6f1e7';g.fillRect(0,0,1600,1320);txt(g,brand,68,88,41,'#703720')
 txt(g,'Тумба '+width()+' мм',64,208,92,'#41281a');fit(g,canvas,50,266,1500,710,true)
 txt(g,$('#measurements').textContent,66,1065,32,'#362117');txt(g,(glass?'С витриной':'Без витрины')+'   /   Эскиз для обсуждения   /   '+tel,66,1224,37,'#723922')
}

refresh()
