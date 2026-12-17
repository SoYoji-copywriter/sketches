const unit=t=>Math.max(0,Math.min(1,t)),easeAt=(t,a,b)=>{const x=unit((t-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t
function choreograph(host,paint){
 const stage=host.firstElementChild
 let req=0,last=-1,view=false
 function frame(){
  req=0
  const r=host.getBoundingClientRect(),p=unit(-r.top/Math.max(1,r.height-stage.offsetHeight))
  if(p!==last){last=p;paint(p,stage.clientWidth,stage.clientHeight)}
 }
 function tick(){if(!req)req=requestAnimationFrame(frame)}
 function resize(){last=-1;tick()}
 new ResizeObserver(resize).observe(stage)
 addEventListener('scroll',tick,{passive:true})
 addEventListener('resize',resize)
 function seek(t){scrollTo({top:host.getBoundingClientRect().top+scrollY+(host.offsetHeight-stage.offsetHeight)*t,behavior:reduced?'instant':'smooth'})}
 resize();return {resize,seek}
}
function alpha(node,t){node.style.opacity=t;node.inert=t<.46}
function saveCanvas(board,file){
 const a=document.createElement('a');a.download=file+'.jpg';a.href=board.toDataURL('image/jpeg',.94);a.click()
}
function placePhoto(g,img,x,y,w,h,contain=false){
 if(!img||!img.naturalWidth)return
 const d=(contain?Math.min:Math.max)(w/img.naturalWidth,h/img.naturalHeight)
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
 g.drawImage(img,x+(w-img.naturalWidth*d)/2,y+(h-img.naturalHeight*d)/2,img.naturalWidth*d,img.naturalHeight*d);g.restore()
}

const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary()+extras();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=$('#calc').textContent+' · '+(active($('#lit'))?'Яркость '+bright.value+'%':'Без подсветки')+'\n'+(($('#mock').classList.contains('mine')||$('#mock').classList.contains('adjusted'))?'Примерка · '+$('#clearance').textContent:$('#space').textContent)
 const receipt=$('.receipt')
 if($('.layout')||$('.entry')){
  receipt.replaceChildren(...selected().map(t=>{const tag=el('span');tag.textContent='✓ '+t;return tag}))
 }else if($('.cinema'))receipt.textContent=$('.sizes [aria-pressed=true]').textContent+' / '+$('#width').value+' см'
 else if($('.wall'))receipt.textContent=$('#width').value+' см'
 else if($('.kitchen'))receipt.textContent='Планировка 0'+(plan+1)
 $('#message').value='Здравствуйте! '+text+'\n'+form.elements.note.value
 $('#copy').innerHTML='Скопировать текст <span>↗</span>'
}
for(const b of all('[data-opt]'))b.onclick=()=>{press(b,!active(b));b.querySelector('i').textContent=active(b)?'✓':'＋';refresh()}
for(const x of all('[data-unit],textarea[name=note]'))x.oninput=refresh
$('#copy').onclick=async()=>{
 const field=$('#message');let ok=false
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.hidden=false;$('#review').setAttribute('aria-expanded','true');$('#review').textContent='Скрыть текст ↑';field.select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Скопировано ✓ Теперь откройте ВК':'Скопируйте выделенный текст'
}
$('#review').onclick=e=>{
 const msg=$('#message');msg.hidden=!msg.hidden
 e.currentTarget.setAttribute('aria-expanded',String(!msg.hidden));e.currentTarget.textContent=msg.hidden?'Проверить текст запроса ↓':'Скрыть текст ↑'
}
const dialog=$('#photo')
for(const b of all('.photo'))b.onclick=()=>{
 const pic=b.querySelector('img');$('#photo img').src=pic.src;$('#photo img').alt=pic.alt;dialog.showModal()
}
dialog.onclick=()=>dialog.close()
if(!reduced){
 const anim=new IntersectionObserver(entries=>entries.forEach(t=>{if(t.isIntersecting){t.target.classList.add('seen');anim.unobserve(t.target)}}),{threshold:.08})
 all('h2,figure,.pages,.caselead,.model,.cutout,.project .photo').forEach(t=>anim.observe(t))
 let queued=false
 addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false
 for(const e of all('.walk,.kitchen,.door,.mini,.cutout,.screen')){
 const r=e.getBoundingClientRect()
 if(r.top<innerHeight&&r.bottom>0)e.style.setProperty('--shift',Math.min(1,Math.max(0,-r.top/r.height)))
 }
 })},{passive:true})
}
function drawResult(){if(!$('.tvResult'))$('#result').innerHTML='<div class="tvResult"><img src="img/peaks.webp" alt="Экран"></div>'}
let diagonal=65,last=75;const bright=$('#bright');bright.oninput=()=>{if(+bright.value)last=+bright.value;press($('#lit'),+bright.value>0);refresh()}
for(const b of all('[data-size]'))b.onclick=()=>{diagonal=+b.dataset.size;refresh()}
$('#lit').onclick=()=>{bright.value=active($('#lit'))?0:last;bright.oninput()}
function summary(){
 const width=range('width'),tv=diagonal*2.54*16/Math.sqrt(337),gap=(width-tv)/2,light=active($('#lit'))
 all('[data-size]').forEach(b=>press(b,+b.dataset.size===diagonal))
 document.body.style.setProperty('--screen',tv/width*100+'%')
 document.body.classList.toggle('dimmed',!light)
 $('#lit').textContent=light?'Выключить':'Включить';$('#percent').value=bright.value+'%';document.body.style.setProperty('--beam',+bright.value/100)
 $('#calc').textContent=Math.round(tv)+' × '+Math.round(tv*9/16)+' см'
 $('#space').textContent='Если поставить экран по центру, останется примерно по '+Math.round(gap)+' см с каждой стороны. Без учёта рамки и шкафов.'
 return 'Хочу ТВ-зону для экрана '+diagonal+'″ '+(light?'с подсветкой ('+bright.value+'%)':'без подсветки')+'. Ширина стены '+width+' см. Подскажите, как разместить хранение.'
}
refresh()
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
 if(!valid(f.phone))return;compose.close()
 add((f.person.value.trim()||'Гость')+' · Сайт\n'+f.phone.value+'\n'+$('#message').value,sample())
}
const dlg=$('#helper'),reply=$('#reply'),qs=['Что хотите заказать?','Какие примерно размеры?','На какой бюджет рассчитываете?','Когда нужна мебель?','Когда удобен замер?','Как вас зовут?','Ваш телефон для связи?']
let answers=[]
function ask(){reply.type=answers.length===6?'tel':'text';$('#question').textContent=qs[answers.length];reply.value='';reply.setCustomValidity('');$('#talk button').textContent=answers.length===6?'Добавить в демо':'Далее →';reply.focus()}
$('#chat').onclick=()=>{dlg.showModal();ask()};$('#close').onclick=()=>dlg.close()
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!reply.value.trim()||answers.length===6&&!valid(reply))return
 answers.push(reply.value.trim())
 if(answers.length<7)return ask()
 dlg.close();add(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]+'\n'+$('#message').value,sample());answers=[]
}
const chat=$('#chat'),controls=[...document.querySelectorAll('a,button:not(#chat),select,input,textarea,.upload,summary,canvas,.piece p,.legendText p,.ticket p,.story p,.foliohead h2,.tools p,.pick p')]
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



const compose=$('#compose'),proceed=$('.proceed')
proceed.onclick=()=>{compose.showModal();compose.scrollTop=0;proceed.setAttribute('aria-expanded','true')}
$('.dismiss').onclick=()=>compose.close()
compose.onclose=()=>proceed.setAttribute('aria-expanded','false')



function extras(){return ($('#mock').classList.contains('mine')||$('#mock').classList.contains('adjusted'))?' Примерные отступы от краёв стены. '+$('#clearance').textContent+'.':''}
const mock=$('#mock'),drag=$('#drag'),back=$('#back'),file=$('#local')
let url='',x=.5,y=.43
let begin=.15,end=.85
const bounds=all('.bound')
function moveTV(){
 const width=mock.clientWidth,height=mock.clientHeight
 if(!width||!height)return
 const tv=diagonal*2.54*16/Math.sqrt(337),cm=range('width'),ratio=tv/cm*(end-begin)
 drag.style.width=ratio*100+'%'
 const hw=ratio/2,hh=Math.min(.5,drag.offsetHeight/(2*height))
 const cx=Math.max(begin+hw,Math.min(end-hw,x)),cy=Math.max(hh,Math.min(1-hh,y))
 drag.style.left=100*cx+'%';drag.style.top=100*cy+'%'
 bounds[0].style.left=begin*100+'%';bounds[1].style.left=end*100+'%'
 const l=Math.max(0,Math.round((cx-begin-hw)*cm/(end-begin))),r=Math.max(0,Math.round(cm-tv-l))
 $('#clearance').textContent='Слева '+l+' см   ·   Справа '+r+' см'
 mock.classList.toggle('adjusted',Math.abs(cx-.5)>.0001||Math.abs(cy-.43)>.0001)
 $('#sideL').textContent=$('#sideR').textContent=Math.round((cm-tv)/2)+' см'
 refresh();copyPreview()
}
bounds.forEach((b,i)=>{
 function setValue(value){
  if(i)end=Math.min(.995,Math.max(begin+.22,value));else begin=Math.max(.005,Math.min(end-.22,value))
  moveTV()
 }
 b.onpointerdown=e=>b.setPointerCapture(e.pointerId)
 b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return;const r=mock.getBoundingClientRect();setValue((e.clientX-r.left)/r.width)}
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();setValue((i?end:begin)+(e.key==='ArrowRight'?.01:-.01))}
})
new ResizeObserver(moveTV).observe(mock)
new ResizeObserver(moveTV).observe(drag)
drag.onpointerdown=e=>drag.setPointerCapture(e.pointerId)
drag.onpointermove=e=>{if(!drag.hasPointerCapture(e.pointerId))return
 const r=mock.getBoundingClientRect();x=(e.clientX-r.left)/r.width;y=(e.clientY-r.top)/r.height;moveTV()}
drag.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();x+=e.key==='ArrowLeft'?-.02:e.key==='ArrowRight'?.02:0;y+=e.key==='ArrowUp'?-.02:e.key==='ArrowDown'?.02:0;moveTV()}
$('#upload').onclick=()=>file.click()
file.onchange=async()=>{if(!file.files[0])return
 const src=URL.createObjectURL(file.files[0]),test=new Image();test.src=src
 try{await test.decode()}catch{URL.revokeObjectURL(src);$('#privacy').textContent='Попробуйте фото JPEG или PNG.';return}
 if(url)URL.revokeObjectURL(url);x=.5;y=.43;begin=.06;end=.94;url=src;back.src=url;mock.classList.add('mine');$('#privacy').textContent='Фото в этой вкладке. В запрос попадут только параметры.';mock.scrollIntoView({block:'center'})}
$('#resetPic').onclick=()=>{if(url)URL.revokeObjectURL(url);url='';file.value='';back.src='img/tv.webp';mock.classList.remove('mine');x=.5;y=.43;begin=.15;end=.85;moveTV()}
function syncTV(){moveTV();$('#wallSize').value=range('width');$('#wallCm').value=range('width')+' см';all('#remotes button').forEach(b=>press(b,+b.value===diagonal))}
$('#wallSize').oninput=e=>{$('#width').value=e.target.value;refresh();syncTV()}
$('#width').addEventListener('input',syncTV)
all('[data-size]').forEach(b=>{const btn=el('button');btn.className='choice';btn.value=b.dataset.size;btn.textContent=b.textContent;btn.onclick=()=>b.click();b.addEventListener('click',syncTV);$('#remotes').append(btn)})
syncTV()

function copyPreview(){document.body.style.setProperty('--level',bright.value);
 const panel=$('.tvResult')
 if(!back.naturalWidth)return
 panel.style.cssText='position:relative;background-image:url("'+(url||'img/tv.webp')+'");background-size:100% 100%;aspect-ratio:'+back.naturalWidth+'/'+back.naturalHeight
 panel.querySelector('img').style.cssText='position:absolute;width:'+drag.style.width+';transform:translate(-50%,-50%);left:'+drag.style.left+';top:'+drag.style.top
}
new MutationObserver(copyPreview).observe(drag,{attributes:true,attributeFilter:['style']})
back.addEventListener('load',moveTV)

const movie=$('#movie'),frame=$('.movieFrame'),room=$('.movieWall'),particles=$('#flakes')
const snow=particles.getContext('2d')
let path=0,playing=false,elapsed=0,clock=0,rafId=0,paused=reduced,within=true
const dust=Array.from({length:155},()=>[Math.random(),Math.random(),.2+.8*Math.random()])
function snowFrame(t){
 const w=particles.width,h=particles.height;snow.clearRect(0,0,w,h)
 for(const [x,y,z] of dust){
  const pos=(y+t*.000041*z)%1
  const dx=(x+.023*Math.sin(z*12+pos*8)+pos*.048)%1
  snow.fillStyle='rgba(255,253,241,'+(.26+.53*z)+')'
  snow.beginPath();snow.arc(dx*w,pos*h,Math.max(.49,w*.0015*z*z),0,Math.PI*2);snow.fill()
 }
}
function cycle(t){
 rafId=0
 if(playing){
  if(!clock)clock=t
  const q=unit((t-clock)/9000)
  scrollTo({top:movie.offsetTop+(movie.offsetHeight-movie.firstElementChild.offsetHeight)*q,behavior:'instant'})
  if(q>=1)playing=false
 }
 if(!paused&&within&&!document.hidden&&path<.83&&t-elapsed>36){elapsed=t;snowFrame(t)}
 if(playing||(!paused&&within&&!document.hidden&&path<.83))rafId=requestAnimationFrame(cycle)
}
function wake(){if(!rafId)rafId=requestAnimationFrame(cycle)}
function pauseLabel(){
 $('#soundless').innerHTML=paused?'▷ &nbsp; Продолжить':'Ⅱ &nbsp; Пауза'
 press($('#soundless'),paused)
}
const cinemaShow=choreograph(movie,(p,w,h)=>{
 path=p
 const small=w<835,zoom=easeAt(p,.075,.68),out=easeAt(p,.25,.71)
 const ew=small?Math.min(w*1.12,h*.925):Math.min(w*.85,h*1.16)
 const ewH=ew/1.5,ey=h*(small?.31:.395)
 const screen=diagonal*2.54*16/Math.sqrt(337)/range('width')
 const tx=w*.5,ty=ey-.075*ewH
 const fw=lerp(Math.max(w,h*16/9)*1.12,ew*.7*screen,zoom)
 frame.style.width=fw+'px';frame.style.left=lerp(w*(small?.218:.48),tx,zoom)+'px';frame.style.top=lerp(h*.5,ty,zoom)+'px'
 frame.style.setProperty('--show',out)
 room.style.width=(ew*(1+(1-zoom)*1.82))+'px';room.style.top=ey+'px';room.style.opacity=easeAt(p,.08,.395)
 room.style.setProperty('--sceneLight',(.21+out*(.25+.54*range('bright')/100)))
 alpha($('.titles'),1-easeAt(p,.015,.25))
 alpha($('.cinemaEnd'),easeAt(p,.62,.862))
 const caption=$('.tvCaption')
 caption.textContent=diagonal+'″   /   '+$('#calc').textContent;caption.style.top=ey+ewH*.51+'px'
 caption.style.opacity=easeAt(p,.52,.73)
 alpha($('#soundless'),1-easeAt(p,.51,.622));alpha($('.cue'),1-easeAt(p,.51,.622))
 $('.cue b').textContent=String(Math.round(p*9)).padStart(2,'0')
 $('.cue span').style.setProperty('--time',p*100+'%')
 $('#watch').textContent=playing?'Ⅱ   Пауза':'▶   От экрана к гостиной'
 if(particles.width!==Math.min(1280,w)){particles.width=Math.min(1280,w);particles.height=particles.width*9/16}
 wake()
})
$('#watch').onclick=()=>{
 if(reduced)return cinemaShow.seek(1)
 playing=!playing;paused=!playing;clock=performance.now()-9000*path;pauseLabel();cinemaShow.resize();wake()
}
$('#soundless').onclick=()=>{
 paused=!paused
 if(paused)playing=false
 else if(path>0){playing=true;clock=performance.now()-9000*path}
 pauseLabel();cinemaShow.resize();wake()
}
pauseLabel()
for(const event of ['wheel','pointerdown','keydown','touchmove'])addEventListener(event,e=>{
 if(!playing||event!=='wheel'&&event!=='touchmove'&&e.target.closest?.('#watch,#soundless'))return
 playing=false;cinemaShow.resize()
},{passive:true})
new IntersectionObserver(([e])=>{within=e.isIntersecting;if(within)wake()}).observe(movie)
document.addEventListener('visibilitychange',wake)
for(const b of all('[data-size],#lit'))b.addEventListener('click',cinemaShow.resize)
for(const i of [$('#width'),$('#bright'),$('#wallSize')])i.addEventListener('input',cinemaShow.resize)
$('#saveTV').onclick=()=>{
 const board=el('canvas'),g=board.getContext('2d'),h=1580*back.naturalHeight/back.naturalWidth
 board.width=1700;board.height=Math.min(4600,h+380)
 const ratio=Math.min(1,4220/h),dw=1580*ratio,dh=h*ratio,ox=(1700-dw)/2
 g.fillStyle='#141216';g.fillRect(0,0,1700,board.height);g.fillStyle='#f6d29b';g.font='600 42px M';g.fillText('КвалитетаМебель   /   '+diagonal+'″    ·    Стена '+range('width')+' см',60,87)
 if(!url)g.globalAlpha=.42+.0058*range('bright')
 g.drawImage(back,ox,140,dw,dh);g.globalAlpha=1
 const sw=dw*parseFloat(drag.style.width)/100,sh=sw*9/16
 const left=ox+dw*parseFloat(drag.style.left)/100-sw/2,top=140+dh*parseFloat(drag.style.top)/100-sh/2
 g.shadowColor='#ffad51';g.shadowBlur=range('bright');g.fillStyle='#080709';g.fillRect(left,top,sw,sh);g.shadowBlur=0;g.drawImage($('#drag img'),left+5,top+5,sw-10,sh-10)
 g.fillStyle='white';g.font='600 38px M';g.fillText($('#calc').textContent+'     /     '+$('#clearance').textContent,60,220+dh)
 g.font='500 29px M';g.fillText('Примерка по фото · Размеры приблизительные    /    +7 922 783-16-07',60,299+dh)
 saveCanvas(board,'Квалитета-'+diagonal)
}
