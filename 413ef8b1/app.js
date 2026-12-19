import {N,prepare,design,curve,inks,surface,sample,soften,clamp,mix,paint} from './surface.js'
import {stage} from './table.js'
import {souvenir,file,encode,restore} from './keepsakes.js'

const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const select=(key,n)=>all('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===n))
const txt=(q,value)=>$(q).textContent=value
const board=$('#board'),g=board.getContext('2d')
const land=$('#land'),room=$('#room')
const views=[[-.62,.601,1],[0,Math.PI/2-.001,1.05],[-1.315,.396,.985]]
const original={yaw:-.535,pitch:.665,zoom:1},model={yaw:views[0][0],pitch:views[0][1],zoom:1}
let active=0,dirty=true,art=true,shape=0,pen=null,historyStack=[],angle=null
let tip=true,scene,light=0,wantLight=0,scrollFrame=0,distance=0,goal=0,stamp=0
let loaded=false,slide=0,snapshot=''
let restored=location.hash.includes('idea=')&&restore(location.hash.split('idea=')[1])
if(restored)shape=-1
function memory(){return {line:design.line.slice(),shape}}
function remember(v=memory()){
 historyStack.push(v)
 if(historyStack.length>24)historyStack.shift()
 $('#undo').disabled=false
}
function photo(index){
 slide=(index+4)%4
 select('pic',slide)
 const el=$('[data-pic="'+slide+'"] img')
 for(let pic of [$('#enlarge img'),$('#light img')]){
  pic.src=el.src;pic.alt=el.alt+' · стол в мансарде'
  if(!motion.matches)pic.animate([{opacity:.55,scale:1.04},{opacity:1,scale:1}],{duration:480,easing:'cubic-bezier(.16,.68,.3,1)'})
 }
 txt('#caption',el.alt);txt('#light span',el.alt);txt('#counter','0'+(slide+1)+' / 04')
}
all('[data-pic]').forEach(el=>el.onclick=()=>photo(+el.dataset.pic))
$('#enlarge').onclick=()=>{photo(slide);$('#light').showModal()}
$('#prev').onclick=()=>photo(slide-1);$('#next').onclick=()=>photo(slide+1)
$('#light').onkeydown=ev=>{if(['ArrowRight','ArrowLeft'].includes(ev.key)){ev.preventDefault();photo(slide+(ev.key==='ArrowRight'?1:-1))}}
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d&&e.clientX<d.getBoundingClientRect().left||e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close()}
})
const scope=$('.scope'),lens=$('.lens')
let pin=[.29,.51]
function magnify(x,y){
 const w=scope.clientWidth,h=scope.clientHeight,r=lens.offsetWidth/2
 if(!w||!r)return
 pin=[clamp(x,r/w,1-r/w),clamp(y,r/h,1-r/h)]
 lens.style.left=pin[0]*100+'%'
 lens.style.top=pin[1]*100+'%'
 lens.firstElementChild.style.left=(r-pin[0]*w*2)+'px'
 lens.firstElementChild.style.top=(r-pin[1]*h*2)+'px'
}
scope.onpointerdown=e=>{
 if(!e.isPrimary)return
 scope.setPointerCapture(e.pointerId)
 scope.onpointermove(e)
}
scope.onpointermove=e=>{
 const b=scope.getBoundingClientRect()
 magnify((e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
}
scope.onkeydown=e=>{
 if(!e.key.startsWith('Arrow'))return
 e.preventDefault()
 magnify(pin[0]+.04*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),pin[1]+.04*((e.key==='ArrowDown')-(e.key==='ArrowUp')))
}
new ResizeObserver(()=>magnify(...pin)).observe(scope)
let sweep
function flowTo(change,reverse=false){
 if(sweep)sweep.cancel()
 $('#wash').getContext('2d').drawImage(board,0,0)
 change()
 if(motion.matches)return
 const open=reverse?'100%':'0%',closed=reverse?'0%':'100%'
 const clip=t=>'polygon('+open+' 0,'+t+' 0,'+t+' 100%,'+open+' 100%)'
 sweep=board.animate([{clipPath:clip(open)},{clipPath:clip(closed)}],{duration:570,easing:'cubic-bezier(.36,.03,.19,.99)',fill:'none'})
}
function setInk(tint){
 design.tint=tint;select('ink',tint)
 txt('#color',inks[tint][0]);flowTo(()=>update())
}
function live(){
 const name=inks[design.tint][0],size=Math.round(design.span*design.width/100)
 for(let el of all('input[type=range]')){
   let v=design[el.id]
   el.value=v
   el.style.setProperty('--fill',100*(v-el.min)/(el.max-el.min)+'%')
   const text=el.id==='span'?'≈ '+size+' см':v+' см'
   txt('[for="'+el.id+'"]',text);el.setAttribute('aria-valuetext',text)
 }
 txt('.measure',name+'  ·  Русло около '+size+' см')
 select('shape',shape)
}
function redraw(){
 g.drawImage(surface,0,0)
 const shade=g.createLinearGradient(0,0,1920,970)
 for(const [x,c] of [[0,'#1c0c0566'],[.47,'#ffffff00'],[.63,'#fffada22'],[.64,'#fffada0a'],[1,'#291c132e']])shade.addColorStop(x,c)
 g.fillStyle=shade;g.fillRect(0,0,2000,1000)
}
function graph(line,w=1000,h=500){
 return line.map((y,i)=>(i?'L':'M')+(i/N*w).toFixed(2)+' '+(y*h).toFixed(2)).join('')
}
function trace(line,x=.24){
 $('#trace').setAttribute('d',graph(line))
 $('#pencil').setAttribute('transform','translate('+x*1000+' '+sample(line,x)*500+')')
}
function guide(yes){
 tip=yes;$('.guide').style.display=yes?'block':'none'
}
function update(changeSurface=true){
 if(!loaded)return
 if(restored){
  history.replaceState(null,'',location.pathname+location.search+'#model');restored=false
 }
 live()
 if(changeSurface){
   paint();scene.change();redraw()
   if(tip)trace(design.line)
 }else scene.rebuild()
 art=true;dirty=true
 txt('#fileStatus','')
 wake()
}
function drawPoint(x,y){
 if(!pen)return
 const i=Math.round(clamp(x)*N),v=clamp(y,.225,.775)
 const {idx,line,last}=pen
 if(idx===null)line.fill(v)
 else if(idx!==i){
   const sign=i>idx?1:-1
   for(let j=idx;j!==i;j+=sign)line[j]=mix(last,v,(j-idx)/(i-idx))
   if(i>pen.high)line.fill(v,i)
   if(i<pen.low)line.fill(v,0,i)
 }
 line[i]=v
 pen.low=Math.min(pen.low,i);pen.high=Math.max(pen.high,i)
 pen.idx=i;pen.last=v
 trace(line,i/N)
}
function startLine(){
 pen={line:Array(N+1).fill(.5),idx:null,last:0,low:N,high:0,before:memory()}
 guide(true)
}
function commit(cancel=false){
 if(!pen)return
 if(!cancel&&pen.high-pen.low>6){
   remember(pen.before);shape=-1;design.line=soften(pen.line)
 }
 const reverse=pen.idx<N/2;pen=null;guide(false);flowTo(()=>update(),reverse)
}
function point(e){
 const r=board.getBoundingClientRect()
 drawPoint((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
}
const cut=$(".cut")
cut.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||!loaded)return
 if(sweep)sweep.cancel();cut.setPointerCapture(e.pointerId);startLine();point(e)
}
cut.onpointermove=e=>{if(pen&&e.isPrimary)point(e)}
cut.onpointerup=e=>{if(e.isPrimary&&pen){point(e);commit()}}
cut.onpointercancel=cut.onlostpointercapture=e=>{if(pen&&e.isPrimary)commit(true)}
all('[data-shape]').forEach(el=>{
 const i=+el.dataset.shape
 el.innerHTML='<svg viewBox="0 0 52 40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.1" d="'+graph(curve(i),52,40)+'"/></svg>'
 el.onclick=()=>{remember();guide(false);design.line=curve(i);shape=i;flowTo(()=>update())}
})
$('#undo').onclick=()=>{
 if(!historyStack.length)return
 const prev=historyStack.pop();shape=prev.shape;design.line=prev.line
 $('#undo').disabled=!historyStack.length;guide(false);flowTo(()=>update(),true)
}
all('[data-ink]').forEach(el=>{el.onclick=()=>setInk(+el.dataset.ink)})
$('#take').onclick=()=>{setInk(1);$('#studio').scrollIntoView()}
let updateFrame=0
all('.ruler input').forEach(el=>el.oninput=()=>{
 design[el.id]=+el.value
 live()
 if(el.id==='span'){
   cancelAnimationFrame(updateFrame);updateFrame=requestAnimationFrame(()=>update())
 }else update(false)
})
function changeView(i){
 select('cam',i)
 const [yaw,pitch,zoom]=views[i]
 angle={yaw:model.yaw+Math.atan2(Math.sin(yaw-model.yaw),Math.cos(yaw-model.yaw)),pitch,zoom,object:model}
 wake()
}
all('[data-cam]').forEach(el=>el.onclick=()=>changeView(+el.dataset.cam))
all('[data-rotate]').forEach(el=>el.onclick=()=>{
 const obj=el.closest('.model')?model:original
 angle={...obj,yaw:((angle?.object===obj)?angle.yaw:obj.yaw)+(+el.dataset.rotate)*.54,object:obj}
 if(obj===model)select('cam',-1)
 wake()
})
for(const el of [land,room]){
 const obj=el===land?original:model
 let drag=null
 el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   drag=[e.clientX,obj.yaw]
   angle=null;el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
   if(!drag||!e.isPrimary)return
   if(obj===model)select('cam',-1)
   obj.yaw=drag[1]-(e.clientX-drag[0])/el.clientWidth*4.4
   dirty=true;wake()
 }
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>drag=null
}
$('.intro').onpointermove=e=>{
 if(motion.matches||e.pointerType!=='mouse')return
 wantLight=clamp(e.clientX/innerWidth)*1.5-.75
 wake()
}
function overlay(p){
 const first=clamp(1-p*3.1)
 const last=clamp((p-.76)/.215)
 const intro=$('.intro'),end=$('.object')
 intro.style.opacity=first;intro.style.visibility=first?'visible':'hidden'
 end.style.opacity=last;end.inert=last<.7
 if(!motion.matches){
  $('.cover').style.transform='translateY('+(-p*88)+'px)'
  $('.little').style.transform='translateY('+((1-last)*32)+'px)'
 }
}
function wake(){
 if(!scrollFrame&&loaded)scrollFrame=requestAnimationFrame(render)
}
function view(el,object,progress){
 const {yaw,pitch,zoom}=object
 if(scene.element.parentNode!==el)el.append(scene.element)
 const w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 const maxRatio=Math.min(2,Math.sqrt(2350000/(w*h)))
 const fit=el===land?(w/h<.81?.916:.888):zoom
 scene.render(w,h,progress,yaw,pitch,light,Math.min(devicePixelRatio,maxRatio),fit)
}
function render(time){
 scrollFrame=0
 const dt=clamp(time-stamp,1,55),k=motion.matches?1:1-Math.exp(-dt/86)
 stamp=time
 const h=innerHeight,rect=land.getBoundingClientRect(),R=room.getBoundingClientRect()
 goal=clamp(-$('#start').getBoundingClientRect().top/Math.max(1,$('#start').offsetHeight-rect.height)*1.105)
 if(!motion.matches){
  const pos=$('.frame').getBoundingClientRect()
  if(pos.bottom>0&&pos.top<h)$('.frame img').style.setProperty('--travel',clamp((pos.top+pos.height/2-h*.5)/h,-.5,.5)*-6+'%')
  const gift=$('.finish').getBoundingClientRect()
  if(gift.bottom>0&&gift.top<h)$('.keepsakes').style.setProperty('--shift',clamp((gift.top+gift.height/2-h*.5)/h,-.6,.6)*52+'px')
 }
 const section=rect.bottom>0?1:(R.top<h*1.35&&R.bottom>-h*.45?2:0)
 if(section!==active){active=section;dirty=true}
 if(active===1){
   if(Math.abs(wantLight-light)>.001){light=mix(light,wantLight,k);dirty=true;wake()}
   if(distance!==goal){
     distance=motion.matches?(goal<.42?0:1):Math.abs(distance-goal)<.00015?goal:mix(distance,goal,k)
     overlay(distance);dirty=true
     if(!motion.matches&&distance!==goal)wake()
   }
 }
 if(angle){
  const obj=angle.object
  let sum=0
  for(const key of ['yaw','pitch','zoom']){
    obj[key]=mix(obj[key],angle[key],k)
    sum+=Math.abs(obj[key]-angle[key])
  }
  if(sum<.001)angle=null
  else wake()
  dirty=true
 }
 if(art&&$('#finish').getBoundingClientRect().top<h*1.42)makeGifts()
 if(dirty&&active){
  if(active===1)view(land,original,distance)
  else view(room,model,1)
  dirty=false
 }
}
function makeGifts(){
 souvenir(scene);art=false;dirty=true
}
addEventListener('scroll',wake,{passive:true})
addEventListener('resize',()=>{dirty=true;wake()})
motion.addEventListener('change',()=>{dirty=true;wake()})
all('[data-file]').forEach(el=>el.onclick=()=>{
 if(art)makeGifts()
 file(el.dataset.file);wake()
})
function deepLink(){
 return location.href.split('#')[0].split('?')[0]+'#idea='+encode()
}
function requestText(){
 const {length,width,tint,span}=design
 const line=shape===-1?'по моему рисунку':'по эскизу'
 return 'Здравствуйте! Хочу обсудить стол-реку '+line+', '+length+' × '+width+' см. Оттенок смолы «'+inks[tint][0]+'», ширина русла около '+Math.round(span*width/100)+' см. Какие доски подойдут и сколько будет стоить такой стол?'
}
const message=$('#message')
function crm(){
 txt('#crm','Сайт  /  Новая заявка  /  Стол-река\n'+message.value.slice(0,900)+'\nЗадача менеджера · Согласовать слэбы и расчёт.')
}
message.oninput=$('#include').onchange=()=>{txt('#copy','Скопировать запрос');crm()}
$('#ask').onclick=()=>{
 if(art)makeGifts()
 let data=requestText()
 if(snapshot!==data){message.value=data;snapshot=data}
 txt('#copy','Скопировать запрос');crm();$('#letter').showModal();$('#letter').scrollTop=0;message.scrollTop=0;wake()
}
$('#copy').onclick=async()=>{
 const value=message.value+($('#include').checked?'\n\nМой эскиз\n'+deepLink():'')
 try{await navigator.clipboard.writeText(value);txt('#copy','Запрос скопирован')}
 catch{
  const fallback=document.createElement('textarea')
  fallback.value=value
  $('#copy').after(fallback);fallback.focus();fallback.select()
  txt('#copy','Скопируйте выделенный текст')
  fallback.onblur=()=>fallback.remove()
 }
}
async function boot(){
 await prepare()
 scene=stage()
 await document.fonts.ready
 scene.element.setAttribute('aria-hidden','true')
 for(const el of all('[data-ink]')){
  const chip=document.createElement('canvas')
  chip.width=chip.height=124
  chip.getContext('2d').drawImage(inks[+el.dataset.ink].texture,620,0,460,460,0,0,124,124)
  el.style.background='center / cover url('+chip.toDataURL('image/jpeg',.9)+')'
 }
 select('ink',design.tint);txt('#color',inks[design.tint][0])
 live();redraw();trace(design.line);guide(!restored)
 loaded=true
 if(restored)$('#model').scrollIntoView({behavior:'instant'})
 if(motion.matches)distance=0
 render(performance.now())
 if(!motion.matches){
  $('#pencil').animate([{translate:'-9px 4px'},{translate:'9px -4px'}],{iterations:Infinity,duration:1850,direction:'alternate',easing:'ease-in-out'})
 }
}
boot().catch(err=>{console.error(err);$('.studio').innerHTML='<p>Редактор не загрузился. <a href="#address">Связаться со студией</a></p>';$('.model').hidden=true;$('.finish').hidden=true})
