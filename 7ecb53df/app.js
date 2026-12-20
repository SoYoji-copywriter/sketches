const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ease=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const show=(n,p)=>{n.style.opacity=p;n.style.visibility=p?'visible':'hidden';n.inert=p<.41}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const pin=$('.frame'),space=$('.space'),travel=$('.travel'),touch=$('.touch')
let p=0,light=0,evening=false,yaw=0,angle=0,drag=null,view,pending=false,frame=0,last=0,dirty=true,W,H,D,m,moveWall=()=>{},drawSheet=()=>{}
function measure(){
 W=pin.clientWidth;H=pin.clientHeight;m=W<=H;D=travel.offsetHeight-H
 dirty=true;wake()
}
function flat(){
 travel.classList.add('fallback');pin.classList.remove('live');touch.hidden=$('.orbit').hidden=true
 measure()
}
function init(){
 if(motion.matches)return flat()
 if(view){travel.classList.remove('fallback');measure();return}
 if(pending)return
 pending=true
 import('./space.js').then(api=>api.scene(space,()=>{view=null;flat()})).then(fn=>{
  view=fn;pending=false
  if(!motion.matches){travel.classList.remove('fallback');measure()}
 }).catch(()=>{pending=false;flat()})
}
function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
function tick(t){
 frame=0
 const dt=clamp((t-last)/1000,.001,.083);last=t
 const lerp=(a,b,k)=>{if(motion.matches||Math.abs(a-b)<.00015)return b;wake();return a+(b-a)*(1-Math.exp(-dt/k))}
 const top=travel.getBoundingClientRect().top
 const desired=D>5?clamp(-top/(D*.953)):0
 const q=lerp(p,desired,.082),f=lerp(light,evening?1:0,.168),a=lerp(angle,yaw,drag?.036:.13)
 if(q!==p||f!==light||a!==angle||dirty){
  p=q;light=f;angle=a;dirty=false
  const tr=ease(p,.005,.952),dark=light+(1-light)*ease(p,.195,.84)
  show($('.opening'),1-ease(p,.022,.253))
  show($('.nightcopy'),ease(p,.695,.97))
  $('.nightcopy').style.translate='0 '+((1-tr)*26)+'svh'
  $('.dim').style.opacity=dark
  const live=!!view&&!motion.matches
  touch.hidden=!live||p>.16;$('.orbit').hidden=!live
  if(live){
   try{view(W,H,m,tr,dark,angle);pin.classList.add('live')}catch(e){view=null;flat()}
  }
 }
 moveWall(dt,lerp);drawSheet(dt)
}
function turn(a){yaw=clamp(a,m?-.293:-.154,m?.273:.224);wake()}
$$('[data-rotate]').forEach(btn=>btn.onclick=()=>turn(Number(btn.dataset.rotate)*.213+yaw))
touch.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 drag={x:e.clientX,from:angle,id:e.pointerId}
 touch.setPointerCapture(e.pointerId)
}
touch.onpointermove=e=>{if(drag?.id===e.pointerId)turn(drag.from+(e.clientX-drag.x)*.00285)}
touch.onpointerup=touch.onpointercancel=touch.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
function lamp(value){evening=value;$('.light').setAttribute('aria-pressed',value);wake()}
$('.light').onclick=()=>lamp(!evening)
measure();new ResizeObserver(measure).observe(pin)
motion.addEventListener('change',init)
document.addEventListener('visibilitychange',wake);window.addEventListener('scroll',wake,{passive:true})
init()
let photo=0
function choose(n){
 photo=n;$$('[data-photo]').forEach((el,i)=>el.setAttribute('aria-pressed',i===n))
 $$('.photo img').forEach((el,i)=>el.setAttribute('aria-hidden',i!==n))
}
$$('[data-photo]').forEach((el,i)=>el.onclick=()=>choose(i))
$('#big').onclick=()=>{
 const full=$('#gallery img'),src=$$('.photo img')[photo]
 full.src=src.src;full.alt=src.alt;$('#gallery').showModal()
}
$('#guide').onclick=()=>$('#help').showModal()
$$('dialog').forEach(d=>{
 d.querySelector('button').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d&&!(e.clientX>d.offsetLeft&&e.clientX<d.offsetLeft+d.offsetWidth&&e.clientY>d.offsetTop&&e.clientY<d.offsetTop+d.offsetHeight))d.close()}
})
// Horizontal dimensions only. Values in cm, input accuracy 1 mm.
const fmt=n=>String(Math.round(n*100)/100).replace('.',',')
const cm=n=>fmt(n)+' см'
const align=n=>n===0?'по центру':'на '+cm(Math.abs(n))+(n>0?' вправо':' влево')
const names=['Ширина стены','Ширина панели','От левого угла','От правого угла']
const demoState=()=>({values:['320','180','82','40'],missing:[false,false,false,false],offset:0})
const samples=[demoState(),{...demoState(),values:['','','','']}]
let custom=0
function calculate({values,missing,offset}){
 const invalid=[]
 const vals=values.map((s,i)=>{
  if(missing[i])return 0
  s=s.trim()
  if(!s)return null
  const n=Number(s.replace(',','.'))
  if(!/^\d{1,4}([.,]\d)?$/.test(s)||!(n>0&&n<=2000)){
   invalid.push(i);return null
  }
  return n
 })
 const [W,P,L,R]=vals,center=W&&P?(W-P)*.5:0
 const span=W!==null&&L!==null&&R!==null?+(W-L-R).toFixed(2):null
 const result={W,P,L,R,vals,invalid,missing,offset,center,span,example:!custom,bad:false,action:null}
 function state(hint,reason,extra={}){
  return Object.assign(result,{hint,reason},extra)
 }
 if(invalid.length)return state('Проверьте размер','Поле «'+names[invalid[0]]+'». Укажите размер от 0,1 до 2 000 см, с точностью до миллиметра.',{bad:true})
 if(W&&(L>=W||R>=W||span!==null&&span<0)){
  invalid.push(...[2,3].filter(i=>vals[i]))
  return state('Перепроверьте отступы','Измерьте каждый отступ от своего угла до края рамки со стороны кровати.',{bad:true})
 }
 if(P&&W&&P>W)return state('Шире стены на '+cm(P-W),'Панель не поместится даже без учёта розеток. Уточните ширину или обсудите другой вариант.',{conflict:true})
 if(!W)return state('Начните со стены','Если замеров пока нет, можно сразу спросить цену или отправить фото мастеру.')
 if(P===null&&span!==null)return state('Доступно по ширине '+cm(span),'Это расстояние без запаса. Введите желаемую ширину панели или спросите совета у мастера.')
 if(L===null||R===null)return state('Нужны ещё замеры','Укажите расстояния от углов до рамок. Если розетки с этой стороны нет, нажмите «Нет».')
 const remain=+(span-P).toFixed(2)
 if(remain<0)return state('Не хватает '+cm(-remain),'Для панели доступно '+cm(span)+' без запаса. Попросите мастера подобрать более узкий вариант.',{conflict:true})
 const delta=+(center+offset-L).toFixed(2),deltaR=+(W-center-offset-P-R).toFixed(2)
 const action=+((L-R)*.5).toFixed(2)
 const toggle=offset?{action:0,verb:'Вернуть по центру'}:{}
 if(delta<0||deltaR<0){
  const n=delta<0?-delta:-deltaR
  return state('Панель заходит на рамку','Перекрытие '+(delta<0?'слева':'справа')+' на '+cm(n)+'. '+(remain?'После сдвига с обеих сторон останется по '+cm(remain*.5)+'.':'После сдвига запаса не останется.'),{conflict:true,action,verb:'Сдвинуть '+align(action)})
 }
 if(!delta||!deltaR){
  const edge=(!delta&&L||!deltaR&&R)?'Край касается рамки':'Впритык к стене'
  return state(edge,'В расчёте нет запаса. Уточните зазоры у мастера.',!offset&&remain&&action?{action,verb:'Сдвинуть '+align(action)}:toggle)
 }
 return state(!L&&!R?'По ширине помещается':'Рамки за пределами панели',
 'Слева '+cm(delta)+', справа '+cm(deltaR)+'. '+(!L&&!R?'Отступы до углов стены.':'Проверьте запас для вилок и проводов.'),toggle)
}
const wall=$('#wall'),paper=$('#paper'),input=$('#message')
const img=new Image()
img.src='img/elevation.webp'
const notes=new Map()
let pricing=0,model,automatic='',shift=0
const costs=['Подскажите, сколько стоит кровать с подсветкой и без неё?','Подскажите стоимость кровати с подсветкой.','Подскажите стоимость кровати без подсветки.']
$$('[data-price]').forEach((el,i)=>el.onclick=()=>{
 if(pricing===i)return
 const before=costs[pricing],draft=input.value,old=automatic
 pricing=i
 $$('[data-price]').forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
 updateMessage()
 if(draft!==old){
  input.value=draft.includes(before)?draft.replace(before,costs[i]):(draft.trim()+' '+costs[i]).trim()
  crm()
 }
 finishSheet()
})
const fields=$('#dims')
fields.innerHTML=names.map((label,i)=>'<div class="field"><label for="d'+i+'">'+label+'</label>'+
 (i>=2?'<button aria-label="Нет розетки '+(i===2?'слева':'справа')+'" data-none="'+i+'" aria-pressed="false">Нет</button>':'')+
 '<span class="dimVal"><input inputmode="decimal" type="text" autocomplete="off" id="d'+i+'" maxlength="8" aria-describedby="unit'+i+'" placeholder="—"><span id="unit'+i+'">см</span></span></div>').join('')
const dims=$$('#dims input')
function mode(n){
 custom=n
 const s=samples[n]
 dims.forEach((el,i)=>el.value=s.values[i])
 $('#example').setAttribute('aria-pressed',!n)
 $('#own').setAttribute('aria-pressed',!!n)
 $('#mode').textContent=n?'Моя стена · см':'Пример · см'
 refresh()
}
function switchToOwn(){
 mode(1)
 if(innerWidth<=850)$('#rig').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
}
$('#own').onclick=switchToOwn
$('#example').onclick=()=>{samples[0]=demoState();mode(0)}
$$('[data-none]').forEach(el=>el.onclick=()=>{
 const i=+el.dataset.none,s=samples[custom]
 s.missing[i]=!s.missing[i];s.offset=0;refresh()
})
dims.forEach((el,i)=>{
 el.oninput=()=>{
  const s=samples[custom];s.values[i]=el.value;s.offset=0;refresh()
 }
 el.onclick=()=>{if(!custom){mode(1);el.focus()}}
 el.onfocus=()=>el.select()
})
$('#fix').onclick=()=>{
 if(model.action===null)return
 samples[custom].offset=model.action;refresh(true)
}
function refresh(animated=false){
 const s=samples[custom]
 model=calculate(s)
 const {invalid,hint,reason,action,verb,offset}=model
 dims.forEach((el,i)=>{
  el.setAttribute('aria-invalid',invalid.includes(i))
  el.readOnly=!custom
  el.disabled=s.missing[i]
  if(el.disabled)el.value=''
  else if(el.value!==s.values[i])el.value=s.values[i]
 })
 $$('[data-none]').forEach(el=>{el.hidden=!custom;el.setAttribute('aria-pressed',s.missing[+el.dataset.none])})
 $('.back').textContent=custom?'Изменить размеры':'Примерить к стене'
 $('#review').hidden=!custom
 $('#fix').hidden=action===null;$('#fix').textContent=verb||''
 $('#result').textContent=hint
 $('#reason').textContent=reason
 wall.setAttribute('aria-label',(custom?'Ваша стена. ':'Пример. ')+hint+'. '+reason)
 $('.ready').textContent=custom?'К эскизу и расчёту':'Ввести свои размеры'
 $('.ready').href=custom?'#ask':'#fit'
 $('.skip').textContent=custom?'Сразу к вопросу':'Спросить без замеров'
 if(!animated)shift=offset
 updateMessage();paint();wake()
}
$('.ready').onclick=e=>{
 if(custom)return
 e.preventDefault();switchToOwn()
 if(innerWidth>850)dims[0].focus({preventScroll:true})
}
function lines(m){
 const {W,P,L,R,offset}=m
 return [(W?'Стена '+cm(W):'Ширина стены неизвестна'),P?'Желаемая ширина панели '+cm(P):'Ширину панели нужно подобрать',
  ...[L,R].map((n,i)=>(i?'Справа':'Слева')+(n===0?' розетки нет':n===null?' пока не измерено':' от угла до края рамки '+cm(n))),
  W&&P&&W>=P?(offset?'Смещение от центра '+align(offset):'Размещение по центру стены'):''].filter(Boolean)
}
function question(m){
 let text='Здравствуйте! Интересует парящая кровать с мягким изголовьем до потолка, как на фото из вашей мастерской.'
 if(custom&&!m.bad&&m.vals.some(n=>n!==null)){
  text+=' '+lines(m).join('. ')+'.'
  if(m.conflict)text+=' В эскизе есть пересечение. Поможете подобрать другой размер или положение?'
  else text+=' Подскажите, какой размер кровати подойдёт?'
 }
 return text+' '+costs[pricing]
}
function fitInput(){
 input.style.height='auto'
 input.style.height=Math.max(input.scrollHeight+3,126)+'px'
}
function crm(){
 $('#crm').textContent='Новый запрос · Кровать с высоким изголовьем\n\n'+input.value+'\n\nДемонстрация. Заявка не отправлена.'
 $('#copy').textContent='Скопировать вопрос'
 $('#status').textContent='Вставьте вопрос в переписку. Если хотите, приложите эскиз или фото стены. Автоматической отправки нет.'
 fitInput()
}
function updateMessage(){
 const q=question(model)
 if(automatic!==q){
  if(automatic)notes.set(automatic,input.value)
  input.value=notes.get(q)??q;automatic=q
 }
 $('#what').textContent=model.example?'Михаил из мастерской подскажет цену. Размеры из примера в вопрос не попадут.':model.bad?'Перепроверьте замеры. Пока оставили в вопросе только описание кровати.':model.vals.every(v=>v===null)?'Можно спросить цену без замеров и приложить фото своей стены.':'Размеры добавлены в вопрос. Проверьте текст перед отправкой.'
 $('#save').disabled=model.bad
 $('#save').lastChild.textContent=model.example?'Сохранить пример':model.bad?'Проверьте размеры':'Сохранить эскиз'
 crm()
}
input.oninput=crm
$('#copy').onclick=async()=>{
 if(!input.value.trim()){input.focus();$('#status').textContent='Напишите вопрос для мастера.';return}
 try{
  await navigator.clipboard.writeText(input.value)
  $('#copy').textContent='Скопировано'
  $('#status').textContent='Откройте Telegram и вставьте вопрос в переписку с мастером.'
 }catch{
  input.focus();input.select()
  $('#status').textContent='Вопрос выделен. Выберите «Копировать» и вставьте его в переписку.'
 }
}
$('#save').onclick=()=>{
 finishSheet()
 const a=document.createElement('a')
 a.href=paper.toDataURL('image/png');a.download=custom?'stena.png':'primer.png'
 document.body.append(a);a.click();a.remove()
}
function pen(c,color,width=2){
 c.strokeStyle=color;c.lineWidth=width;c.fillStyle=color
}
function line(c,x,y,u,v){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(c,str,x,y,px,color='#fff9ee',weight=510,align='center',max=1440){
 c.font=weight+' '+px+'px Golos, Arial, sans-serif';c.textAlign=align;c.textBaseline='middle'
 c.fillStyle=color;c.fillText(str,x,y,max)
}
function rect(c,x,y,w,h,r=0){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function circle(c,x,y,r){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function dimension(c,x,u,y,s,size=34,color='#fff8e9',back='#13283a'){
 pen(c,color,2)
 line(c,x,y,u,y)
 for(const i of [x,u])line(c,i,y-11,i,y+11)
 const mid=(x+u)*.5
 if(!s)return
 c.font='510 '+size+'px Golos'
 const w=c.measureText(s).width+29
 const t=Math.max(24+w/2,Math.min(mid,1416-w/2))
 const py=w>Math.abs(u-x)-10?y-47:y
 if(back){c.fillStyle=back;rect(c,t-w/2,py-size*.76,w,1.52*size,9)}
 text(c,s,t,py,size,color)
}
function socket(c,x,side,flag,mono){
 // The marked line is the inner edge. The drawn plate is a symbol.
 const y=623,w=80
 c.save();c.translate(x+(side?1:-1)*w/2,y)
 if(!mono){
  c.shadowColor='#080c22aa';c.shadowBlur=14;c.shadowOffsetX=4;c.shadowOffsetY=5
  c.fillStyle=flag?'#f39e5f':'#ebdfce';rect(c,-40,-40,80,80,7)
  c.shadowBlur=c.shadowOffsetX=c.shadowOffsetY=0
  const gl=c.createLinearGradient(-6,-32,7,28)
  gl.addColorStop(0,flag?'#73361a':'#78695a');gl.addColorStop(1,flag?'#ffcd9d':'#fff9e6')
  c.fillStyle=gl;circle(c,0,0,29)
  c.fillStyle=flag?'#ffc18d':'#dfd2c2';circle(c,0,3,24)
 }else{
  c.fillStyle=flag?'#ffc38b':'#f8f2e7';rect(c,-40,-40,80,80,3)
  pen(c,'#182c3f',3);c.beginPath();c.arc(0,0,28,0,Math.PI*2);c.stroke()
 }
 c.fillStyle='#213047';circle(c,-11,2,5);circle(c,11,2,5)
 c.restore()
}
function diagram(c,m,offset,print=false){
 c.save()
 const {W,P,L,R,invalid}=m
 const left=87,right=1353,unit=(right-left)/(W||320)
 const panel=W&&P?Math.min(P*unit,right-left):0
 const a=720-panel*.5+offset*unit,b=a+panel
 const wallColor='#182d43',accent='#ffc695'
 const big=!print&&window.innerWidth<650?47:36
 const g=c.createLinearGradient(0,100,0,1040)
 g.addColorStop(0,'#1b3856');g.addColorStop(.79,'#32506d');g.addColorStop(.84,'#1c344f');g.addColorStop(.841,'#674c40');g.addColorStop(1,'#362d30')
 c.fillStyle=print?wallColor:g;c.fillRect(0,0,1440,1040)
 if(!print){
  const sun=c.createRadialGradient(159,430,10,180,405,1022);sun.addColorStop(0,'rgba(255,209,149,.17)');sun.addColorStop(1,'rgba(255,218,162,0)')
  c.fillStyle=sun;c.fillRect(0,0,1440,873)
  const edge=c.createLinearGradient(0,0,1440,0)
  for(const [t,val] of [[0,.32],[.059,.44],[.061,.14],[.175,0],[.84,0],[.939,.22],[.941,.6],[1,.49]])edge.addColorStop(t,'rgba(3,10,24,'+val+')')
  c.fillStyle=edge;c.fillRect(0,0,1440,875)
  c.fillStyle='#1520337a';c.fillRect(0,131,1440,6);c.fillRect(0,853,1440,20)
  pen(c,'#2b242831',3);for(let i=-16;i<=16;i++)line(c,720+i*90,875,720+i*139,1040)
 }else{
  pen(c,'#adc7d719',1);for(let i=0;i<1440;i+=42)line(c,i,0,i,1040)
  for(let i=0;i<1040;i+=42)line(c,0,i,1440,i)
  pen(c,'#aec7dbab',2);c.strokeRect(left,137,right-left,737)
 }
 if(W)dimension(c,left,right,960,'Стена '+cm(W),big,print?'#fcf3df':'#fff9f1',print?wallColor:'#392f31')
 else text(c,'Ширина стены пока неизвестна',720,952,big)
 if(panel>0){
  const width=panel*840/724,height=800
  if(!print&&img.naturalWidth){
   c.save();c.shadowColor='#03122abb';c.shadowOffsetX=15;c.shadowOffsetY=18;c.shadowBlur=35
   c.drawImage(img,720+offset*unit-width*.5,119,width,height);c.restore()
  }else{
   pen(c,'#fff1da',3)
   c.fillStyle='#283e52';c.fillRect(a,137,panel,700)
   for(let j=0;j<=10;j++){
    const x=a+panel*j/10
    c.beginPath();c.roundRect(x,141,panel*.098,673,Math.min(18,panel*.046));if(j!==10)c.stroke()
   }
   for(const sign of [-1,1]){
    c.fillStyle='#1d3448'
    c.beginPath();c.roundRect(a+panel*(sign===-1?.05:.51),660,panel*.44,98,19);c.fill();c.stroke()
   }
   c.fillStyle='#20384f'
   c.beginPath();c.roundRect(a-3,737,panel+6,53,18);c.fill();c.stroke()
   c.fillRect(a,780,panel,58);c.strokeRect(a,780,panel,58)
   if(pricing!==2){
    c.save();c.shadowColor='#468fff';c.shadowBlur=30
    pen(c,pricing?'#8ebcff':'#ffce94',7);line(c,a+8,857,b-8,857);c.restore()
   }
  }
  dimension(c,a,b,262,(P>W?'Нужно ':'Панель ')+cm(P),big,'#fff9ef','#1a2c3c')
 }else{
  c.save();pen(c,'#fdf8e3aa',3);c.setLineDash([17,11]);c.strokeRect(415,178,610,643);c.restore()
  text(c,'Панель',720,444,big,'#ffecdb')
  text(c,'?',720,557,112,'#ffecdb')
 }
 for(const i of [0,1]){
  const n=i?R:L
  if(!n||!W||invalid.includes(i+2)||n>=W)continue
  const x=i?right-n*unit:left+n*unit
  const end=i?b:a
  const gap=(x-end)*(i?1:-1)
  const flag=panel>0&&gap<-.2
  c.save()
  const tone=flag?'#ffb77a':'#fff8ea'
  pen(c,tone,3);c.setLineDash([10,8]);line(c,x,352,x,801);c.setLineDash([])
  if(flag){
   c.save();const u=Math.max(a,i?x:a),v=Math.min(b,i?b:x)
   c.beginPath();c.rect(u,320,v-u,497);c.clip()
   c.fillStyle='#ad37057a';c.fillRect(u,310,v-u,520);pen(c,'#ffbc80',5)
   for(let j=-1040;j<1970;j+=21)line(c,j,330,j+480,810)
   c.restore()
  }
  dimension(c,i?right:left,x,i?510:432,cm(n),big,tone,wallColor)
  socket(c,x,i,flag,print)
  c.restore()
 }
 if(print)text(c,m.example?'Пример расстановки':'Вид со стороны комнаты',left,66,34,'#f8f2e6',510,'left')
 c.restore()
}
function paint(){
 diagram(wall.getContext('2d'),model,shift)
 finishSheet()
}
moveWall=(dt,lerp)=>{
 const n=lerp(shift,model.offset,.153)
 if(shift!==n){shift=n;diagram(wall.getContext('2d'),model,shift)}
}
function finishSheet(progress=1){
 const c=paper.getContext('2d'),m=model
 const w=1120,h=1350,ink='#fffbec'
 c.fillStyle='#182d43';c.fillRect(0,0,w,h)
 pen(c,'#90aeca99',1.5)
 c.strokeRect(21,21,w-42,h-42)
 for(let i=0;i<111;i++){
  const x=21+9.8*i
  line(c,x,21,x,i%5?32:42);line(c,x,h-21,x,h-(i%5?32:42))
 }
 text(c,'До потолка',64,112,76,ink,540,'left')
 text(c,['С подсветкой и без','С подсветкой','Без подсветки'][pricing],1056,115,31,'#ffcb94',540,'right')
 c.save();c.translate(64,177);c.scale(992/1440,992/1440)
 diagram(c,m,m.offset,true)
 if(progress<1){
  const u=1440*progress
  c.save();c.beginPath();c.rect(u,0,1440-u,1040);c.clip();diagram(c,m,m.offset,false);c.restore()
  pen(c,'#f3bf85',6);line(c,u,0,u,1040)
 }
 c.restore()
 text(c,m.hint,64,973,50,ink,570,'left',985)
 const sides=[m.L,m.R].map((x,i)=>(i?'Справа':'Слева')+(x===null?' уточнить':x===0?' без розетки':' '+cm(x)))
 text(c,sides.join('  ·  '),64,1048,32,ink,480,'left',980)
 text(c,m.P&&m.W&&m.W>=m.P?'Изголовье '+align(m.offset):m.P?'Панель '+cm(m.P):'Нужно подобрать ширину',64,1100,32,ink,480,'left',980)
 text(c,'От углов до дальних краёв рамок. Высота показана условно.',64,1173,27,'#d8e6ec',440,'left',986)
 pen(c,ink,2);line(c,64,1222,1056,1222)
 text(c,'Красноярск, Грунтовая, 17/7',64,1271,31,ink,540,'left')
 text(c,'+7 933 336-52-90',1056,1271,31,ink,540,'right')
 paper.setAttribute('aria-label',(m.example?'Пример. ':'Вид стены. ')+lines(m).join('. ')+'. '+m.hint)
}
const detail=new IntersectionObserver(list=>{if(list[0].isIntersecting)$('.edge').classList.add('active')},{threshold:.34})
detail.observe($('.edge'))
let paperTime=1
const paperWatch=new IntersectionObserver(list=>{
 if(!list[0].isIntersecting||list[0].intersectionRatio<.18)return
 paperWatch.disconnect()
 if(motion.matches||model.bad)return
 paperTime=0;wake()
},{threshold:[0,.18]})
paperWatch.observe(paper)
drawSheet=dt=>{
 if(paperTime>=1)return
 paperTime=motion.matches?1:clamp(paperTime+dt/1.26)
 finishSheet(ease(paperTime))
 if(paperTime<1)wake()
}

mode(0)
img.onload=paint
document.fonts.ready.then(()=>{paint();fitInput()})
window.addEventListener('resize',()=>{paint();fitInput()})
