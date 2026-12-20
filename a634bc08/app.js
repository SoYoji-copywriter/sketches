import {weave} from './cloth.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const ease=(x,a=0,b=1)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const pin=$('.frame'),window3d=$('#view'),travel=$('.travel'),touch=$('#touch'),studio=$('.studio'),intro=$('.intro')
const vista=$('#vista'),flat=$('#flat'),still=$('#still')
const types=['Низкие секции','До потолка','Каретная стяжка']
const colors=[
 ['Песок','#c8ae8a',[1,.992,.962]],
 ['Шалфей','#767e64',[.641,.777,.658]],
 ['Графит','#646267',[.504,.552,.639]],
 ['Лагуна','#437988',[.328,.716,.862]]
]
const fabrics=['Велюр','Рогожка','Букле']
let bed=0,tint=0,kind=0,picked=false,night=0,light=0,angle=0,yaw=0,drag=null,idx=0,lift=1
let frame=0,last=0,dirty=true,W,H,D,m,p=0,draw=null,busy=false,vistaDirty=true
let updateOrder=()=>{},wallMove=()=>{},wallRefresh=()=>{}
const tone=[1,.992,.962]
const isMobile=matchMedia('(max-width:880px),(max-aspect-ratio:1/1)')
function measure(){
 W=pin.clientWidth;H=pin.clientHeight;D=travel.offsetHeight-H;m=isMobile.matches
 dirty=true;wake()
}
const cache=new Map()
function load(url){
 if(!cache.has(url))cache.set(url,(async()=>{const image=new Image();image.src='img/'+url+'.webp';await image.decode();return image})())
 return cache.get(url)
}
const context=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv}
function cover(c,img,x,y,w,h,top=.5,left=.5){
 const a=Math.max(w/img.width,h/img.height)
 c.drawImage(img,(img.width-w/a)*left,(img.height-h/a)*top,w/a,h/a,x,y,w,h)
}
let flatStamp='',lastAspect=0,photoJob
function fallback(t,k){
 const tag=[bed,tint,kind,k].join('-')
 if(flatStamp===tag)return photoJob
 flatStamp=tag
 photoJob=Promise.all([load('full'+(bed+1)+(k?'blue':'')),load('alpha'+(bed+1))]).then(([pic,mask])=>{
  if(flatStamp!==tag||draw&&!motion.matches)return
  const w=flat.width=pic.width,h=flat.height=pic.height
  const c=flat.getContext('2d',{willReadFrequently:true})
  c.drawImage(pic,0,0);const im=c.getImageData(0,0,w,h)
  c.drawImage(mask,0,0,w,h);const matte=c.getImageData(0,0,w,h).data
  const tone=colors[tint][2]
  for(let j=0;j<matte.length;j+=4){
   if(matte[j]===0)continue
   const v=matte[j]/255
   for(let q=0;q<3;q++)im.data[j+q]*=1+(tone[q]-1)*v
  }
  c.putImageData(im,0,0);flat.hidden=false;still.hidden=true
  cover(vista.getContext('2d'),flat,0,0,vista.width,vista.height,.608)
 }).catch(()=>{flatStamp='';still.hidden=false})
 return photoJob
}
function init(){
 function staticMode(){draw=null;$('#room').replaceChildren();flatStamp='';still.hidden=false;dirty=true;wake()}
 if(motion.matches||navigator.connection?.saveData){flatStamp='';dirty=true;wake();return}
 if(draw){dirty=true;wake();return}
 if(busy)return
 busy=true
 import('./space.js').then(api=>api.scene($('#room'),staticMode)).then(fn=>{
  draw=fn;busy=false;dirty=vistaDirty=true;wake()
 }).catch(()=>{busy=false;staticMode()})
}
function snapshot(){
 if(!draw||motion.matches)return fallback(p,night)
 const cv=draw(vista.width,vista.height,false,0,night,0,bed,colors[tint][2],kind,1,true)
 vista.getContext('2d').drawImage(cv,0,0)
 vistaDirty=false
}
function wake(){if(!frame&&!document.hidden)frame=requestAnimationFrame(tick)}
let cw,ch,th,focusStudio=false,sliding=0,opened=false
$$('a[href="#studio"]').forEach(el=>el.addEventListener('click',e=>{
 focusStudio=e.detail===0
 if(focusStudio)setTimeout(()=>{dirty=true;wake()},950)
}))
$('.price').addEventListener('click',()=>lamp(night))
function tick(t){
 frame=0
 const dt=clamp((t-last)/1000,.001,.083);last=t
 const lerp=(a,b,k)=>{if(motion.matches||Math.abs(a-b)<.00025)return b;wake();return a+(b-a)*(1-Math.exp(-dt/k))}
 const top=travel.getBoundingClientRect().top
 const desired=clamp(-top/(Math.max(1,D)*.933))
 const q=motion.matches?Number(desired>.5):lerp(p,desired,.073)
 // The camera follows scroll. Complete the controls even if a wheel stops mid-transition.
 if(desired>=.5)opened=true
 if(desired<.36)opened=false
 const incoming=lerp(sliding,opened?1:0,.14)
 if(incoming!==sliding){sliding=incoming;dirty=true}
 const a=lerp(angle,yaw,drag?.03:.157)
 if(!picked){const next=opened?1:0;if(next!==night){night=next;vistaDirty=true}}
 const l=lerp(light,picked?night:ease(mix(q,sliding,.53),.19,.76),picked?.135:.052)
 if(idx!==bed||lift<1){
  if(motion.matches){idx=bed;lift=1}
  else if(idx!==bed){lift=Math.max(0,lift-dt*4.68);if(lift===0)idx=bed}
  else lift=Math.min(1,lift+dt*2.44)
  dirty=true;wake()
 }
 if(tone.some((v,i)=>v!==colors[tint][2][i])){
  tone.forEach((v,i)=>tone[i]=lerp(v,colors[tint][2][i],.091))
  dirty=true
 }
 if(p!==q||light!==l||angle!==a||dirty){
  if(p!==q||dirty)layout(q)
  if((light>.5)!==(l>.5)){sync('time',l>.5?1:0);vistaDirty=true}
  p=q;angle=a;light=l;dirty=false
  const active=draw&&!motion.matches
  touch.hidden=$('.angles').hidden=!active
  $('#room').hidden=!active
  if(active){
   if(vistaDirty&&(!frame||top< -D-.5*H||motion.matches))snapshot()
   flat.hidden=true;still.hidden=true
   try{draw(cw,ch,m,th,l,angle,idx,tone,kind,ease(lift))}
   catch{draw=null;dirty=true;wake()}
  }else fallback(q,l>.5?1:0)
 }
 if(vistaDirty&&draw&&!motion.matches&&!frame){
  snapshot()
  draw(cw,ch,m,th,l,angle,idx,tone,kind,ease(lift))
 }
 if(focusStudio&&!studio.inert&&Math.abs($('#studio').getBoundingClientRect().top)<5){
  focusStudio=false
  $('[data-bed="'+bed+'"]').focus({preventScroll:true})
 }
 wallMove(dt,lerp)
}
function layout(q){
 const slide=ease(sliding,.007,.954)
 const reveal=(1-ease(q,.122,.429))*(1-slide)
 const vh=innerStage()
 const sw=studio.offsetWidth,sh=studio.offsetHeight
 cw=Math.round(m?W:W-sw*slide)
 ch=Math.round(m?mix(vh,H-sh,slide):H)
 th=ease(mix(q,sliding,.53),.021,.858)
 window3d.style.width=cw+'px';window3d.style.height=ch+'px'
 studio.style.transform=m?'translateY('+(1-slide)*100+'%)':'translateX('+(1-slide)*100+'%)'
 studio.style.visibility=slide?'visible':'hidden'
 studio.inert=slide<.9

 intro.style.opacity=reveal;intro.inert=reveal<.44;intro.style.visibility=reveal?'visible':'hidden'
 window3d.style.setProperty('--shade',1-slide*.58)
 window3d.classList.toggle('config',slide>.5)
 flat.style.objectPosition='50% '+(m?46+14*slide:64)+'%'
}
function innerStage(){return intro.offsetHeight}
function turn(a){yaw=clamp(a,-.307,.275);wake()}
$$('[data-angle]').forEach(btn=>btn.onclick=()=>turn(Number(btn.dataset.angle)*.197+yaw))
touch.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 drag={x:e.clientX,from:angle,id:e.pointerId}
 touch.setPointerCapture(e.pointerId)
}
touch.onpointermove=e=>{if(drag?.id===e.pointerId)turn(drag.from+(e.clientX-drag.x)*.00285)}
touch.onpointerup=touch.onpointercancel=touch.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null}
function sync(key,i){$$('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===i))}
function lamp(n){picked=true;night=n;sync('time',n);dirty=vistaDirty=true;wake();updateOrder()}
$$('[data-time]').forEach((el,i)=>el.onclick=()=>lamp(i))
function tiles(){
 $$('.rib').forEach((g,k)=>{
  const n=k===0?7:10,y=k===0?19:3
  const tile=k<2?Array.from({length:n},(_,i)=>'<rect x="'+(4+86*i/n)+'" y="'+y+'" width="'+(86/n-.21)+'" height="'+(50-y)+'" rx="2.6"/>').join(''):
  '<rect x="4" y="13" width="86" height="37" rx="3"/>'+Array.from({length:5},(_,i)=>'<path d="M'+(4+i*17.2)+' 13l17.2 18.5L'+(4+i*17.2)+' 50m17.2-37L'+(4+i*17.2)+' 31.5l17.2 18.5"/>').join('')
  g.innerHTML=tile
 })
 $('#swatches').innerHTML=colors.map(([name,color],i)=>'<button aria-label="'+name+'" data-tint="'+i+'" style="--tone:'+color+'"></button>').join('')
 $('#choices').innerHTML=$('#fabrics').innerHTML=fabrics.map((v,i)=>'<button data-fabric="'+i+'">'+v+'</button>').join('')
}
function sample(){
 sync('tint',tint);sync('fabric',kind)
 $('#tintName').textContent=colors[tint][0]
 $('#fabricView h3').textContent=fabrics[kind]+' · '+colors[tint][0].toLowerCase()
 weave($('#grain'),colors[tint][1],kind)
 const c=$('#chip').getContext('2d')
 c.drawImage($('#grain'),0,0,190,190)
 if($('#fabricView').open)weave($('#largeGrain'),colors[tint][1],kind)
}
let alternate=false
function reference(){
 $('#photo').setAttribute('aria-label','Открыть фотографию. '+types[bed])
 sync('work',bed);sync('bed',bed)
 $$('.item').forEach((el,i)=>{el.classList.toggle('selected',i===bed);el.querySelector('button').setAttribute('aria-expanded',i===bed)})
 $$('#photo img').forEach((el,i)=>el.hidden=i!==(alternate?3:bed))
 $('#angle2').hidden=bed!==1
 $('#angle2').textContent=alternate?'С подсветкой':'Другой ракурс'
 $('#swatchPhoto').src=$$('#photo img')[bed].src
}
function select(key,n){
 if(key==='bed'){bed=n;alternate=false;reference();wallRefresh()}
 if(key==='tint'){tint=n;sample()}
 if(key==='fabric'){kind=n;sample()}
 updateOrder();dirty=vistaDirty=true;wake()
}
tiles();sample();reference()
for(const key of ['bed','work','fabric','tint'])for(const el of $$('[data-'+key+']'))el.onclick=()=>select(key==='work'?'bed':key,+el.dataset[key])
$('#angle2').onclick=()=>{alternate=!alternate;reference()}
$('#enlarge').onclick=()=>{$('#fabricView').showModal();sample()}
$('#photo').onclick=()=>{
 const full=$('#gallery img'),src=$('#photo img:not([hidden])')
 full.src=src.src;full.alt=src.alt;$('#gallery').showModal()
}
$$('dialog').forEach(d=>{
 d.querySelector('button').onclick=()=>d.close()
 d.onclick=e=>{const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))d.close()}
})
measure();new ResizeObserver(measure).observe(pin)
motion.addEventListener('change',init)
document.addEventListener('visibilitychange',wake);window.addEventListener('scroll',wake,{passive:true})
init()

const msg=$('#message'),status=$('#status'),widths=[140,160,180],size=$('#customSize'),hint=$('#wallNote').textContent,guide=status.textContent
let width=-1,attached=null,generated='',savedDrafts=new Map()
$('#widths').innerHTML=widths.concat(null).map((w,i)=>'<button data-width="'+i+'">'+(w?w+' см':'Другая')+'</button>').join('')
function mattress(){
 if(width!==3)return widths[width]||null
 const v=size.value.trim().replace(',','.')
 return /^\d{1,3}(\.\d)?$/.test(v)&&Number(v)>0?Number(v):null
}
function draft(){
 const w=mattress(),params=['с низкими секциями','с изголовьем до потолка','с каретной стяжкой']
 const line='Здравствуйте, Михаил! Сколько будет стоить кровать '+params[bed]+(w?' под матрас шириной '+cm(w):'')+'?'
 return [line,'Мне нравится '+fabrics[kind].toLowerCase()+' в оттенке «'+colors[tint][0]+'». Можете показать похожие образцы?',
 ...(!w?['Нужна помощь с выбором ширины матраса.']:[]),
 ...(attached?['\nМои замеры. '+lines(attached).join('. ')+'.','Подойдёт ли такое расположение?']:[])].join('\n')
}
function onedit(){
 $('#crm').textContent='Кровать на заказ · Запрос расчёта\n\n'+msg.value+'\n\nПример для менеджера. Данные не отправлены.'
 status.textContent=guide
 $('#copy').disabled=!msg.value.trim()
}
msg.oninput=onedit
updateOrder=()=>{
 const cloth=fabrics[kind]+' · '+colors[tint][0],w=mattress()
 $('#bedline').textContent=$('#summary').textContent=types[bed]
 $('#subtitle').textContent=cloth
 $('#chosen').textContent=cloth+(w?' · Матрас '+cm(w):'')
 vista.setAttribute('aria-label','Ваша спальня. '+types[bed]+'. '+cloth)
 sync('width',width)
 $('#extra').hidden=width!==3
 const invalid=width===3&&!!size.value&&!w
 size.setAttribute('aria-invalid',invalid)
 $('#sizeNote').textContent=invalid?'Укажите ширину в сантиметрах, например 155,5. Пока размер не добавлен.':''
 $('#wallNote').textContent=attached?'Замеры добавлены. '+lines(attached).join('. ')+'.':hint
 const next=draft()
 if(next!==generated){
  if(generated&&msg.value!==generated)savedDrafts.set(generated,msg.value)
  else savedDrafts.delete(generated)
  const suffix=generated&&msg.value.startsWith(generated)?msg.value.slice(generated.length):''
  msg.value=savedDrafts.get(next)??(next+suffix)
  generated=next
  onedit()
 }
}
$$('[data-width]').forEach((el,i)=>el.onclick=()=>{
 width=width===i?-1:i;updateOrder()
 if(width===3)size.focus()
})
size.oninput=updateOrder
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(msg.value);status.textContent='Вопрос скопирован. Откройте Telegram и вставьте текст в диалог с Михаилом.'}
 catch{msg.focus();msg.select();status.textContent='Текст выделен. Выберите «Копировать» и вставьте его в переписку.'}
}
function download(cv,file){
 const a=document.createElement('a')
 a.href=cv.toDataURL(file.endsWith('jpg')?'image/jpeg':'image/png',.94)
 a.download=file;document.body.appendChild(a);a.click();a.remove()
}
$('#save').onclick=async()=>{
 const btn=$('#save')
 btn.disabled=true
 try{
  await document.fonts.ready
  const ref=await load(['b-pod','b-par','b-styazh'][bed])
  await snapshot();dirty=true;wake()
  const cv=context(1440,1840),c=cv.getContext('2d')
  c.fillStyle='#f8f2e7';c.fillRect(0,0,1440,1840)
  const ink='#39261c',mute='#6c5641'
  const label=(s,x,y,px=31,max=1280,col=ink,w=480)=>text(c,s,x,y,px,col,w,'left',max)
  function title(s,x,y,px,max){
   c.fillStyle=ink;c.textBaseline='middle';c.textAlign='left'
   c.font='500 '+px+'px Silk, Georgia, serif';c.fillText(s,x,y,max)
  }
  title('Ваша спальня',62,103,103,773)
  label('Мастерская на Грунтовой',914,82,32,475)
  label('Красноярск  /  Кровати на заказ',915,131,28,472,mute)
  c.drawImage(vista,0,199,1440,785)
  label('Визуализация в интерьере',68,1038,26,740,mute)
  text(c,night?'Вечер':'Утро',1370,1038,26,mute,480,'right')
  cover(c,ref,66,1111,482,452,.74)
  label('Фото работы мастерской',66,1611,27,490,mute)
  title(types[bed],608,1155,83,770)
  c.save();c.beginPath();c.arc(692,1340,84,0,Math.PI*2);c.clip();cover(c,$('#grain'),608,1256,168,168);c.restore()
  label(fabrics[kind]+' · '+colors[tint][0],817,1306,42,540)
  label('Образец для подбора ткани',818,1366,27,541,mute)
  const w=mattress()
  label(w?'Ширина матраса  '+cm(w):'Ширину матраса нужно подобрать',612,1480,35,762)
  if(attached){
   const parts=lines(attached)
   label(parts.slice(0,2).join('. '),612,1543,27,757,mute)
   label(parts.slice(2,4).join('. '),612,1590,27,757,mute)
   if(parts[4])label(parts[4],612,1637,27,757,mute)
  }else label('Размеры уточним при расчёте',612,1545,29,741,mute)
  pen(c,'#b7a792');line(c,66,1692,1374,1692)
  label('Красноярск, Грунтовая, 17/7',66,1763,34)
  text(c,'Михаил   +7 933 336-52-90',1375,1763,34,ink,490,'right')
  download(cv,'spalnya.jpg')
  btn.lastChild.textContent='Подборка готова'
  setTimeout(()=>{btn.lastChild.textContent='Сохранить подборку'},2200)
  status.textContent='Подборка подготовлена. Приложите её к сообщению мастеру.'
 }catch{status.textContent='Не удалось сохранить подборку. Проверьте соединение и повторите попытку.'}
 finally{btn.disabled=false}
}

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
const wall=$('#wall');let model,shift=0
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
 if(innerWidth<=850)$('#measure').scrollTo({top:$('#rig').offsetTop-12,behavior:motion.matches?'instant':'smooth'})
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

 $('#fix').hidden=action===null;$('#fix').textContent=verb||''
 $('#resultWall').textContent=hint;$('#reason').textContent=reason
 $('#apply').textContent=custom?'Добавить к вопросу':'Ввести свои размеры'
 $('#apply').disabled=custom&&(model.bad||model.vals.every(v=>v===null))
 $('#plan').disabled=model.bad
 $('#clear').hidden=!attached
 if(!animated)shift=offset
 diagram(wall.getContext('2d'),model,shift,false);wake()
}
$('#guide').onclick=()=>$('#help').showModal()
$('#checkWall').onclick=()=>{
 const el=$('#measure');el.showModal();el.scrollTop=0;refresh()
}
$('#apply').onclick=()=>{
 if(!custom){switchToOwn();return}
 attached=structuredClone(model);updateOrder();$('#measure').close()
}
$('#clear').onclick=()=>{attached=null;updateOrder();$('#measure').close()}
$('#plan').onclick=()=>{
 const cv=context(1440,1040)
 diagram(cv.getContext('2d'),model,model.offset)
 download(cv,'scheme.png')
}
wallMove=(dt,lerp)=>{
 if(!model||!$('#measure').open)return
 const next=lerp(shift,model.offset,.14)
 if(shift!==next){shift=next;diagram(wall.getContext('2d'),model,shift,false)}
}
wallRefresh=()=>refresh()
mode(0);updateOrder();document.fonts.ready.then(()=>refresh())

function lines(m){
 const {W,P,L,R,offset}=m
 return [(W?'Стена '+cm(W):'Ширина стены неизвестна'),P?'Желаемая ширина панели '+cm(P):'Ширину панели нужно подобрать',
  ...[L,R].map((n,i)=>(i?'Справа':'Слева')+(n===0?' розетки нет':n===null?' пока не измерено':' от угла до края рамки '+cm(n))),
  W&&P&&W>=P?(offset?'Смещение от центра '+align(offset):'Размещение по центру стены'):''].filter(Boolean)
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
function diagram(c,m,offset,print=true){
 c.save()
 const {W,P,L,R,invalid}=m
 const left=87,right=1353,unit=(right-left)/(W||320)
 const panel=W&&P?Math.min(P*unit,right-left):0
 const a=720-panel*.5+offset*unit,b=a+panel
 const wallColor='#182d43',accent='#ffc695'
 const big=!print&&window.innerWidth<650?52:37
 c.fillStyle=wallColor;c.fillRect(0,0,1440,1040)
 {pen(c,'#adc7d719',1);for(let i=0;i<1440;i+=42)line(c,i,0,i,1040)
  for(let i=0;i<1040;i+=42)line(c,0,i,1440,i)
  pen(c,'#aec7dbab',2);c.strokeRect(left,137,right-left,737)
 }
 if(W)dimension(c,left,right,960,'Стена '+cm(W),big,'#fcf3df',wallColor)
 else text(c,'Ширина стены пока неизвестна',720,952,big)
 if(panel>0){
  {
   const high=bed===1?137:bed===2?334:389,n=bed===1?10:7
   pen(c,'#fff1da',3)
   c.fillStyle='#283e52';c.fillRect(a,high,panel,837-high)
   if(bed===2){
    c.save();c.beginPath();c.rect(a,high,panel,815-high);c.stroke();c.clip()
    for(let i=-6;i<16;i++){
     const x=a+panel*i/10
     for(const sign of [-1,1])line(c,x,high,x+panel*.6*sign,815)
    }
    c.restore()
   }else for(let j=0;j<n;j++){
    const x=a+panel*j/n
    c.beginPath();c.roundRect(x,high+4,panel*.98/n,810-high,Math.min(18,panel*.046));c.stroke()
   }
   for(const sign of [-1,1]){
    c.fillStyle='#1d3448'
    c.beginPath();c.roundRect(a+panel*(sign===-1?.05:.51),660,panel*.44,98,19);c.fill();c.stroke()
   }
   c.fillStyle='#20384f'
   c.beginPath();c.roundRect(a-3,737,panel+6,53,18);c.fill();c.stroke()
   c.fillRect(a,780,panel,58);c.strokeRect(a,780,panel,58)
   if(bed===1){
    c.save();c.shadowColor='#468fff';c.shadowBlur=30
    pen(c,'#8ebcff',7);line(c,a+8,857,b-8,857);c.restore()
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
  socket(c,x,i,flag,true)
  c.restore()
 }
 if(print)text(c,m.example?'Пример расстановки':'Вид со стороны комнаты',left,66,34,'#f8f2e6',510,'left')
 c.restore()
}
