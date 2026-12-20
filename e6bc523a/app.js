const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const clamp=t=>Math.max(0,Math.min(1,t)),mix=(a,b,k)=>a+(b-a)*k
function ease(t,a=0,b=1){let f=clamp((t-a)/(b-a));return f*f*(3-2*f)}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const select=(key,n)=>$$('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',el.dataset[key]==n))
const pin=$('.pinned'),travel=$('.travel'),ad=$('#ad'),model=$('.model'),touch=$('.touch'),intro=$('.intro'),study=$('.study'),proof=$('.proof')
let movie,loading=false,dirty=true,W,H,D,mobile,drag=null,spin=-.485,angle=spin,scroll=0,frame=0,last=0,animGift=()=>{},nib=()=>{}
function measure(){
 W=pin.clientWidth;H=pin.clientHeight;D=travel.offsetHeight-H
 mobile=(W<=780||W/H<=.9)&&!(W>H&&H<=515)
 dirty=true;wake()
}
function flat(){
 pin.classList.remove('live');$('.turn').hidden=true
 touch.hidden=true;dirty=true;wake()
}
function setup(){
 if(reduce.matches){flat();return}
 if(movie||loading){dirty=true;wake();return}
 loading=true
 import('./studio.js').then(api=>api.build(model,()=>{movie=null;flat()})).then(fn=>{
   if(!fn){flat();return}
   movie=fn;dirty=true;wake()
 }).catch(flat)
}
function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0
 const dt=Math.max(.001,Math.min(.075,(t-last)*.001));last=t
 const lerp=(a,b,d)=>{if(Math.abs(a-b)<.00015)return b;wake();return mix(a,b,1-Math.exp(-dt/d))}
 const ratio=clamp(-travel.getBoundingClientRect().top/Math.max(D,1))
 const p=reduce.matches?Number(ratio>.48):lerp(scroll,clamp(ratio*1.163),.069)
 const yaw=lerp(angle,spin,drag?.025:.135)
 if(dirty||p!==scroll||angle!==yaw){
  dirty=false;angle=yaw;scroll=p
  render(p,yaw)
 }
 nib(dt);animGift(dt)
}
function render(p,yaw){
 const live=!!movie&&!reduce.matches
 const narrow=H<=695&&W<=780
 const m=mobile
 const a=ease(p,.02,.205),b=ease(p,.086,.372),c=ease(p,.405,.702),orbit=ease(p,.015,.398),show=ease(p,.652,.958)
 const detail=ease(p,.231,.371)*(1-ease(p,.447,.533))
 intro.style.opacity=1-a;intro.style.visibility=a===1?'hidden':'visible';intro.inert=a>.86
 $('.lead').style.transform=m?'translateY('+(-a*3)+'svh)':'translateX('+(-a*4)+'vw)'
 study.style.opacity=detail;study.style.visibility=detail===0?'hidden':'visible'
 study.style.transform='translate3d(0,'+((.425-p)*17)+'svh,0)'
 const usePhoto=p>.644
 const focus=proof.querySelector('figure')
 proof.style.visibility=usePhoto?'visible':'hidden';proof.inert=show<.89
 $('.proofText').style.opacity=proof.querySelector('figcaption').style.opacity=$('#enlarge').style.opacity=ease(show,.82,1)
 ad.style.opacity=1-ease(p,.75,.853)
 let cx=m?W*.504:W*.724,cy=m?H*(narrow?.482:.508):H*.518
 let u=m?Math.min(W*.246,H*.109):Math.min(W*.135,H*.197)
 const toward=(v,k,l)=>mix(mix(v,k,b),l,c)
 cx=toward(cx,m?W*.5:W*.752,W*.5)
 cy=toward(cy,m?H*.276:H*.47,H*.5)
 const zoom=toward(u,m?Math.min(W*.426,H*.291):Math.min(W*.256,H*.558),Math.max(W,H)*.503)
 const half=Math.hypot(H,W)/2
 if(usePhoto&&show<1&&!reduce.matches){
  const inner=live?.116*Math.max(W,H):0
  const r=mix(inner,half+3,show)
  proof.style.clipPath='circle('+r+'px at 50% 50%)'
  // Keep the masked image composited until the circle covers the corners in Chromium.
  proof.style.opacity=.999*ease(p,.644,.698)
  const k=1-ease(show,0,.91)
  // Keep the eye on the round finger hole until the photograph fills the frame.
  focus.style.zIndex=k>0?2:''
  focus.style.overflow=k>0?'visible':'hidden'
  focus.style.transformOrigin='62.8% 32.5%'
  focus.style.transform='translate3d('+(m?-.13:.186)*W*k+'px,'+(m?.34:.18)*H*k+'px,0) scale('+(1+k*1.9)+')'
 }else if(usePhoto){
  proof.style.opacity=1;proof.style.clipPath='none';focus.style.transform='';focus.style.overflow='';focus.style.zIndex=''
 }
 const busy=p>.18
 ad.style.visibility=show===1?'hidden':'visible'
 $('.turn').hidden=!live
 touch.hidden=!live||busy
 if(live){
  if(show<1){
   try{
    movie({w:W,h:H,cx,cy,scale:zoom,dpr:Math.min(devicePixelRatio,2.1,1990/W,2020/H),yaw:mix(mix(yaw,.435,orbit),0,c),pitch:toward(.307,.106,0),x:toward(.17,.032,0),y:toward(-.34,0,0),z:toward(1.383,m?2.23:2.25,2.629)})
    pin.classList.add('live')
   }catch{movie=null;flat()}
  }
 }else{
  const fallback=$('.still')
  fallback.style.cssText='left:'+cx+'px;top:'+(cy+zoom*.94*b)+'px;width:'+zoom*4.96+'px'
 }
}
function turn(a){spin=Math.max(-1.22,Math.min(1.05,a));wake()}
$$('[data-yaw]').forEach(btn=>btn.onclick=()=>turn(spin+Number(btn.dataset.yaw)*.556))
touch.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 drag={x:e.clientX,from:angle,id:e.pointerId}
 touch.setPointerCapture(e.pointerId)
}
touch.onpointermove=e=>{if(e.pointerId===drag?.id)turn(drag.from+(e.clientX-drag.x)/Math.min(W*.6,H)*2.12)}
touch.onpointercancel=touch.onpointerup=touch.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
let spot=-1
$$('[data-spot]').forEach((el,i)=>el.onclick=()=>{
 spot=spot===i?-1:i;select('spot',spot)
 const img=$('#photo')
 const [x,y]=[[.628,.362],[.275,.814],[.565,.63]][i]
 const h=img.offsetHeight,w=img.offsetWidth,scale=Math.max(w/720,h/900)
 const dx=(.5-x)*scale*720,dy=(.5-y)*scale*900+(.56-.5)*(scale*900-h)
 const s=spot<0?1:2.36
 const offset=(v,m)=>Math.min(m*(s-1)/2,Math.max(-m*(s-1)/2,v*s))
 img.style.transform='translate('+offset(dx,w)+'px,'+offset(dy,h)+'px) scale('+s+')'
})
const full=$('#full')
$('#enlarge').onclick=()=>full.showModal()
$('#close').onclick=()=>full.close()
full.onclick=e=>{if(e.target===full)full.close()}
window.addEventListener('scroll',wake,{passive:true})
document.addEventListener('visibilitychange',wake)
reduce.addEventListener('change',()=>{setup();measure()})
measure();new ResizeObserver(measure).observe(pin)
setup()
// The gift and its personal message are local. Only the set belongs in the enquiry.
import {pigment,sketch,redraw,trace,printable} from './paper.js'
import {makeCard} from './gift.js'
const options={kit:3,holder:true,ink:0,stamp:0,paint:$('#paint'),name:'',words:''}
const tag=$('#tag'),paint=options.paint
let strokes=[],pen=null,card,progress=1,seen=false,play=false
const input=$('#message'),drafts=new Map()
let current=''
function fromSet(){
 const {kit,holder}=options
 $('.pack').dataset.kit=kit;$('.pack').classList.toggle('with',holder)
 const type=['','Большая доска','Маленькая доска','Пара досок'][kit]
 const board=['','большую доску','маленькую доску','две доски разного размера'][kit]
 const suffix=holder?'с подставкой':'без подставки'
 const base='Здравствуйте! Хочу подарить '+board+' в форме капли '+suffix+'. Подскажите размеры, стоимость и срок изготовления.'
 if(current)drafts.set(current,input.value)
 current=kit+'-'+holder;input.value=drafts.get(current)??base
 $('#summary').innerHTML=type+'<br>'+suffix
 $('#post').setAttribute('aria-label',type+' '+suffix+' с вашей личной биркой')
 select('kit',kit)
 $('.layout').dataset.kit=kit;$('.layout').classList.toggle('with',holder)
 $('#holder').setAttribute('aria-pressed',holder)
 for(const [id,hidden] of [['large',kit===2],['small',kit===1],['block',!holder]])$('#'+id).setAttribute('aria-hidden',hidden)
 if(card){card.still(kit,holder);card.paint(1)}
 seen=false;mail()
}
function mail(){
 $('#crm').textContent='Новый запрос · Подарок\n'+input.value+'\n\nМастеру предстоит уточнить размеры, цену и срок. Данные не отправлены.'
 fitMessage()
 $('#copy').textContent='Скопировать текст'
 $('#status').textContent='Вставьте текст в чат и отправьте сами. Бирка остаётся у вас.'
}
input.oninput=mail
$('#copy').onclick=async()=>{
 if(!input.value.trim()){input.focus();$('#status').textContent='Напишите вопрос для мастера.';return}
 try{
  await navigator.clipboard.writeText(input.value)
  $('#copy').textContent='Скопировано'
  $('#status').textContent='Откройте Telegram и вставьте текст в диалог.'
 }catch{input.focus();input.select();$('#status').textContent='Текст выделен. Выберите «Копировать».'}
}
$$('[data-kit]').forEach(el=>el.onclick=()=>{options.kit=Number(el.dataset.kit);fromSet()})
$('#holder').onclick=()=>{options.holder=!options.holder;fromSet()}
function tools(){
 select('stamp',options.stamp);select('ink',options.ink)
 $('#undo').disabled=!strokes.length||options.stamp!==3
 paint.classList.toggle('on',options.stamp===3)
 paint.classList.toggle('waiting',options.stamp===3&&!strokes.length)
}
function updateTag(){
 stillPencil()
 options.name=$('#name').value.trim();options.words=$('#words').value.trim()
 redraw(tag,options);card?.paint(1);seen=false
}
function icons(){
 $$('[data-stamp] canvas').forEach((el,i)=>{
  const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height)
  c.save();c.scale(160/280,160/280);sketch(c,i,i===options.stamp?pigment[options.ink]:'#f9dab3');c.restore()
 })
}
function draw(){
 if(options.stamp===3)trace(paint,strokes)
 else paint.getContext('2d').clearRect(0,0,840,495)
 tools();icons();updateTag()
}
$$('[data-stamp]').forEach(btn=>btn.onclick=()=>{options.stamp=Number(btn.dataset.stamp);draw();writePicture()})
$$('[data-ink]').forEach(btn=>btn.onclick=()=>{options.ink=Number(btn.dataset.ink);draw()})
$('#undo').onclick=()=>{strokes.pop();draw()}
$('#reset').onclick=()=>{strokes=[];options.stamp=3;draw()}
for(const el of [$('#name'),$('#words')])el.oninput=updateTag
function sample(e){
 // Invert the sheet rotation around its centre, including the offset of the drawing area.
 const r=paint.getBoundingClientRect(),a=pen.angle,x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
 const dx=(x*Math.cos(a)+y*Math.sin(a))*840/paint.offsetWidth
 const dy=(y*Math.cos(a)-x*Math.sin(a))*495/paint.offsetHeight
 const dot=[420+dx,247.5+dy]
 const points=strokes.at(-1).dots
 if(!points.length||Math.hypot(dot[0]-points.at(-1)[0],dot[1]-points.at(-1)[1])>1.3)points.push(dot)
}
paint.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||options.stamp!==3)return
 const angle=parseFloat(getComputedStyle($('.sheet')).rotate)||0
 pen={id:e.pointerId,angle:angle*Math.PI/180}
 options.stamp=3;paint.setPointerCapture(e.pointerId)
 strokes.push({color:pigment[options.ink],dots:[]})
 // Show only the live strokes while drawing.
 redraw(tag,{...options,paint:document.createElement('canvas')})
 sample(e);trace(paint,strokes);tools();icons();trackTip(e)
}
paint.onpointermove=e=>{
 if(pen?.id!==e.pointerId)return
 const co=e.getCoalescedEvents?.()
 for(const point of co?.length?co:[e])sample(point)
 trace(paint,strokes);trackTip(e)
}
paint.onlostpointercapture=paint.onpointercancel=paint.onpointerup=e=>{
 if(pen?.id!==e.pointerId)return
 pen=null;updateTag();restPencil()
}
function startTie(){
 seen=true;progress=reduce.matches?1:0;play=progress===0;card?.paint(progress);wake()
}
$('#again').onclick=startTie
$('#tie').onclick=()=>{updateTag();seen=false;if($('#post').getBoundingClientRect().top<innerHeight*.45)startTie()}
const observe=new IntersectionObserver(entries=>{
 if(entries[0].intersectionRatio>.35&&!seen)startTie()
},{threshold:[0,.36,.67]})
observe.observe($('#post'))
function fitMessage(){input.style.height='auto';input.style.height=Math.max(input.scrollHeight+3,145)+'px'}
window.addEventListener('resize',fitMessage)
animGift=dt=>{
 if(!play||!card)return
 progress=reduce.matches?1:clamp(progress+dt/1.53)
 card.paint(progress)
 if(progress<1)wake()
 else play=false
}
const download=(canvas,name)=>{
 const a=document.createElement('a')
 a.href=canvas.toDataURL('image/png');a.download=name
 document.body.append(a);a.click();a.remove()
}
$('#printTag').onclick=()=>{updateTag();download(printable(tag),'birka.png')}
$('#sendcard').disabled=true
$('#sendcard').onclick=()=>{updateTag();download(card.paint(1,true),'kaplya.png')}
const pencil=$('.pencil'),paper=$('.paper'),pad=$('.sheet')
let artworkT=1,startPen,penBase
function restPencil(){
 pencil.style.transform='';pencil.style.rotate='';pencil.style.filter=''
 pencil.classList.remove('tracing')
}
function stillPencil(){
 if(artworkT<1){artworkT=1;restPencil()}
}
function penPoint(px,py,tilt){
 const b=paper.getBoundingClientRect()
 const x=px-b.left-.923*b.width,y=py-b.top-.97*b.height
 pencil.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+tilt+'deg)'
}
function trackTip(e){
 if(reduce.matches||e.pointerType==='touch')return
 pencil.classList.add('tracing')
 penPoint(e.clientX,e.clientY,24)
}
function writePicture(){
 if(reduce.matches||options.stamp===3||pen)return
 artworkT=0
 const b=pad.getBoundingClientRect()
 startPen=[b.left+b.width*.5,b.top+b.height*.5,pad.clientWidth,pad.clientHeight]
 pencil.classList.add('tracing');wake()
}
nib=dt=>{
 if(artworkT>=1)return
 artworkT=clamp(artworkT+dt/1.03)
 const t=artworkT
 if(t===1){restPencil();redraw(tag,options);return}
 // Trace across the illustration in passes along the rotated paper.
 const a=-.1152,dx=-Math.cos(t*9*Math.PI)*startPen[2]*.214,dy=((t*431+218)/1134-.5)*startPen[3]
 const b=pad.getBoundingClientRect()
 penPoint(b.x+b.width*.5+dx*Math.cos(a)-dy*Math.sin(a),b.y+b.height*.5+dx*Math.sin(a)+dy*Math.cos(a),20+dx*.06)
 redraw(tag,options,t)
 wake()
}
draw();fromSet()
const files=['plank','plank2','fruit','sprig','bouquet','stand']
const preloadCard=new IntersectionObserver(list=>{
 if(!list[0].isIntersecting)return
 preloadCard.disconnect()
 Promise.all(files.map(async id=>{
 const img=new Image()
 img.src='img/'+id+'.webp';await img.decode();return [id,img]
})).then(list=>{
 card=makeCard(Object.fromEntries(list),$('#post'),tag)
 card.still(options.kit,options.holder);card.paint(1)
 $('#sendcard').disabled=false
 wake()
}).catch(()=>{
 const copy=$('#post');copy.width=tag.width;copy.height=tag.height
 card={still(){},paint(){copy.getContext('2d').drawImage(tag,0,0)}};card.paint()
 $('#sendcard').hidden=true;$('#again').hidden=true
})
},{rootMargin:'150% 0px'})
preloadCard.observe($('#letter'))
Promise.all([document.fonts.load('640 82px Ink'),document.fonts.ready]).then(()=>{updateTag();fitMessage()}).catch(()=>{})
// Some touch browsers suppress the compatibility click immediately after drawing.
for(const button of $$('.editor button, .downloads button,#tie')){
 let down=null,recent=-Infinity
 button.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&e.isPrimary)down={id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 button.addEventListener('pointercancel',()=>down=null)
 button.addEventListener('pointerup',e=>{
  if(down?.id!==e.pointerId)return
  const p=down;down=null
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>10||!button.contains(document.elementFromPoint(e.clientX,e.clientY)))return
  recent=performance.now();button.click()
 })
 button.addEventListener('click',e=>{
  if(e.detail&&performance.now()-recent<640){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
