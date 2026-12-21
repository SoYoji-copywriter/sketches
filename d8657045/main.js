// Use the original compact assets only on metered connections. The same
// viewing direction and 90 degree field of view apply at every density.
const economical=()=>!!navigator.connection?.saveData
function detailLevel(){
 if(economical())return 'pano'
 const longSide=Math.max(innerWidth,innerHeight)
 const touch=matchMedia('(pointer:coarse)').matches
 const modest=navigator.deviceMemory&&navigator.deviceMemory<=4
 if((touch&&longSide<=1190)||modest||longSide*devicePixelRatio<=1280)return 'fine'
 return 'max'
}
function scenePic(name,room,side='f',level=detailLevel()){
 return 'img/'+level+'/'+name+'-'+room+'-'+side+'.webp'
}
// The camera poses are independently decodable, so a change of scroll direction
// never has to seek backwards to the previous video keyframe.
;(()=>{
 const section=$('#model'),sticky=$('.hinge'),box=$('.cut'),still=$('#still')
 const sheet=$('#film'),bar=$('.spine b'),shadow=$('.ground')
 const ctx=sheet.getContext('2d',{alpha:true})
 const cache=new Map(),pending=new Set()
 const chunks=new Map(),fetching=new Set(),end=216
 let stride=0,failed=false,near=false,within=false
 let goal=0,value=0,painted=-1,previous=0,raf=0,measuring=true,sign=1
 const limited=()=>motion.matches||navigator.connection?.saveData||!ctx||!window.createImageBitmap
 function wake(){if(!raf)raf=requestAnimationFrame(tick)}
 function measure(){measuring=true;wake()}
 function release(){
  for(const image of cache.values())image.close()
  cache.clear()
 }
 function stillFrame(){
  const url=motion.matches||goal>.31?'img/under.webp?v=4':'img/model.webp?v=4'
  if(still.getAttribute('src')!==url)still.src=url
  box.classList.remove('playing')
 }
 function fail(){failed=true;release();stillFrame()}
 async function load(group){
  if(group<0||group*stride>end||chunks.has(group)||fetching.has(group))return
  fetching.add(group)
  try{
   const url=stride===16?'img/turn/'+group+'.bin':sheet.dataset.src
   const response=await fetch(url,{priority:'low'})
   if(!response.ok)throw Error()
   const bytes=await response.arrayBuffer()
   const count=new DataView(bytes).getUint32(0,true)
   if(count!==Math.min(stride,end+1-stride*group))throw Error()
   const offsets=new Uint32Array(bytes,4,count+1)
   if(offsets[count]!==bytes.byteLength)throw Error()
   chunks.set(group,{bytes,offsets})
   wake()
  }catch{fail()}
  finally{fetching.delete(group)}
 }
 function prepare(i){
  if(!stride)return
  const group=Math.floor(i/stride)
  load(group)
  if(stride===16){
   load(group+sign)
   if(within){
    load(group+2*sign)
    load(group+3*sign)
    load(group-sign)
   }
  }
 }
 async function decode(i){
  if(i<0||i>end||pending.has(i)||cache.has(i)||pending.size>=3)return
  const chunk=chunks.get(Math.floor(i/stride))
  if(!chunk)return
  pending.add(i)
  try{
   const {bytes,offsets}=chunk,j=i%stride
   const data=new Uint8Array(bytes,offsets[j],offsets[j+1]-offsets[j])
   const image=await createImageBitmap(new Blob([data],{type:'image/webp'}))
   if(failed||!near||limited()){image.close();return}
   cache.set(i,image)
   while(cache.size>(stride===16?8:12)){
    const far=[...cache.keys()].reduce((a,b)=>Math.abs(a-value*end)>Math.abs(b-value*end)?a:b)
    cache.get(far).close();cache.delete(far)
   }
   wake()
  }catch{fail()}
  finally{pending.delete(i)}
 }
 function display(i){
  const image=cache.get(i)
  if(!image)return
  if(painted!==i){
   if(sheet.width!==image.width||sheet.height!==image.height){
    sheet.width=image.width;sheet.height=image.height
   }
   ctx.globalCompositeOperation='copy'
   ctx.drawImage(image,0,0)
   painted=i
  }
  if(!box.classList.contains('playing'))box.classList.add('playing')
  box.classList.toggle('lifting',i<end*.5)
 }
 let located=-1
 function position(t){
  if(t===located)return
  located=t
  box.style.transform='scale('+(1+.21*(1-ease(t,0,.79)))+')'
  bar.style.transform='scaleX('+t+')'
  shadow.style.opacity=1-t
 }
 function tick(now){
  raf=0
  if(measuring){
   measuring=false
   const rect=section.getBoundingClientRect()
   const next=motion.matches?1:cap(-rect.top/Math.max(1,rect.height-sticky.offsetHeight))
   if(next!==goal)sign=next>goal?1:-1
   goal=next
   const wasNear=near
   near=rect.top<innerHeight*1.58&&rect.bottom>-innerHeight*.55
   if(!near&&!wasNear&&!limited()&&!failed){value=goal;return}
   if(!near||limited()||failed){
    if(wasNear||cache.size)release()
    value=goal;previous=0;position(value)
    if(near||limited()||failed)stillFrame()
    return
   }
   if(!wasNear||rect.top>=innerHeight||rect.bottom<=0)value=goal
   // Let the entrance film finish buffering before spending bandwidth here.
   const walking=$('#tour').classList.contains('walking')
   within=rect.top<innerHeight*.89&&rect.bottom>0
   if(!stride&&(!walking||within)){
    const pixels=box.clientWidth*devicePixelRatio*1.21
    stride=pixels>=890&&(!navigator.deviceMemory||navigator.deviceMemory>3)?16:217
   }
  }
  if(!near||limited()||failed)return
  // Bound wheel jumps without hijacking native scrolling or adding momentum
  // to the document. The settling time is independent of the refresh rate.
  const dt=previous?cap(now-previous,1,32):8
  previous=now
  const gap=goal-value
  if(Math.abs(gap)<.0008)value=goal
  else{
   const limit=dt*(.00091+Math.max(0,Math.abs(gap)-.17)*.007)
   value+=cap(gap*(1-Math.exp(-dt/49)),-limit,limit)
   wake()
  }
  const index=Math.round(value*end),ahead=sign
  if(!stride)return
  prepare(index)
  if(!chunks.size){position(value);stillFrame();return}
  if(cache.has(index))display(index)
  else{
   decode(index)
   for(let j=1;j<=4;j++){
    const candidate=index-j*ahead
    if(painted>=0&&(candidate-painted)*ahead<=0)break
    if(cache.has(candidate)){display(candidate);break}
   }
  }
  if(value!==goal||index===0||index===end){
   const direction=index===0?1:index===end?-1:ahead
   for(let j=1;j<=(stride===16?5:7)&&pending.size<3;j++)decode(index+direction*j)
  }
  if(value===goal)previous=0
  position(value)
 }

 const seen=new IntersectionObserver(measure,{rootMargin:'60% 0px'})
 seen.observe(section)
 window.addEventListener('scroll',measure,{passive:true})
 window.addEventListener('resize',measure,{passive:true})
 window.addEventListener('pageshow',measure)
 $('#approach').addEventListener('ended',measure)
 $('#approach').addEventListener('pause',measure)
 new ResizeObserver(measure).observe(sticky)
 motion.addEventListener('change',measure)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){near=false;release()}else measure()
 })
 measure()
})()
let house=62,section='family',role='work',deck=new Set(),messages=new Set(),entrance=false,decided=false,wantRole=false
const roles={sleep:'Спальня',kid:'Детская',work:'Кабинет'}
const plans={
 41:{n:2,des:'Две спальни',k:21,room:'8',night:[['8,4',3.51,.163,3.3,2.81],['8',4.62,3.12,2.2,3.745]],family:'M.18 1.59H3.38V3.13H4.48V6.87H.18Z',height:7,span:11.59,mid:1.53},
 62:{n:3,des:'Три спальни',k:31,room:'6,49',night:[['9,88',.18,.16,3.245,3.31],['9,88',3.55,.16,3.28,3.31],['6,49',4.64,7.23,2.19,3.115]],family:'M.18 3.6H6.84V5.26H4.49V10.34H.18Z',height:10.5,span:15.06,mid:3.18}
}
function footprint(num){return role==='sleep'?'plan'+num:'alt'+num+'_'+role}
function diagram(num,mini=false){
 const p=plans[num],h=p.height,d=10.72-h
 const shapes=p.night.map(([name,x,y,w,l],j)=>'<g class="night '+(j===p.night.length-1?'corner':'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+l+'"/></g>').join('')
 const labels=p.night.map(([name,x,y,w,l])=>'<b class="night" style="left:'+((x+w/2+.15)/8.8*100)+'%;top:'+((y+l/2+d)/15.06*100)+'%">'+name+'</b>').join('')
 return '<div class="diagram model'+num+'"><img src="img/'+(mini?footprint(num):'plan'+num)+'.webp?v=4" loading="lazy" alt="Вид сверху. Хвоя-'+num+', '+p.des.toLowerCase()+'"><svg viewBox="-.15 0 8.8 15.06" aria-hidden="true"><g transform="translate(0 '+d+')">'+shapes+'<path class="family" d="'+p.family+'"/><rect class="deck" x=".02" y="'+h+'" width="6.96" height="3"/></g></svg>'+(mini?'':labels+'<b class="family">≈ '+p.k+' м²</b><b class="deck">21 м²</b>')+'</div>'
}
for(const n of [41,62]){
 $('#compare'+n).innerHTML='<div class="planName"><button data-model="'+n+'">Хвоя-'+n+'</button><output></output></div>'+diagram(n)+'<button class="draft" data-image="source'+n+'" data-caption="Хвоя-'+n+' · чертёж TODA HOUSE">Открыть чертёж <span>↗</span></button>'
}
function compare(){
 const [gain,proof,n1,n2]={
 night:['Ещё одна комната','В «Хвое-62» две большие спальни в глубине дома. Третья комната площадью 6,49 м² выходит к террасе.','2 спальни','3 спальни'],
 family:['Больше места за столом','В компактном доме стол стоит у бокового окна. В большом доме круглый стол у панорамного окна отделён от рабочей зоны диваном.','21 м²','31 м²'],
 deck:['Те же 21 м²','Обеденный стол или место для отдыха поместятся на обеих террасах. У большого дома сбоку есть ещё одна площадка на 3 м².','21 м²','21 м²']
 }[section]
 $('#gain').textContent=house===41&&section==='night'?'Обе спальни справа':gain
 $('#proof').textContent=house===41&&section==='night'?'У «Хвои-41» обе комнаты выходят в кухню-гостиную. Если нужны две спальни и отдельный кабинет, посмотрите «Хвою-62».':proof;$('#compare41 output').textContent=n1;$('#compare62 output').textContent=n2
 $('#plans').dataset.area=section;setButtons('[data-area]',b=>b.dataset.area===section)
}
function result(){
 const n=plans[house].n
 return role==='sleep'?plans[house].des:(role==='kid'?'Детская':'Кабинет')+' и '+(n===3?'две спальни':'одна спальня')
}
function clean(sel){return $(sel).value.trim().replace(/\s+/g,' ')}
function summary(){
 return ['Здравствуйте! '+(decided?'Хочу обсудить проект «Хвоя-'+house+'».':'Сравниваю «Хвою-41» и «Хвою-62».'),
  wantRole?'Планирую, чтобы в доме были '+result().toLowerCase()+'.':'Пока рассматриваю вариант на '+house+' м² ('+result().toLowerCase()+').',
  deck.size?'На террасе хочу разместить '+[...deck].join(' и ').toLowerCase()+'.':'',
  entrance?'Хочу обсудить вход со стороны участка.':'',
  clean('#where')?'Место строительства ('+clean('#where')+').':'',clean('#wishes'),
  'Какая сейчас стоимость дома с доставкой и монтажом? Что входит в комплект?',...messages].filter(Boolean).join('\n')
}
let gardenEdited=false
function deckView(){return 'img/deck'+(deck.has('Обеденный стол')?'t':'')+(deck.has('Кресла для отдыха')?'c':'')+'.webp?v=4'}
function recap(){
 resetStatus()
 const src=deck.size||gardenEdited?deckView():'img/deckc.webp?v=4'
 $('#garden figcaption').textContent=deck.size?'Выбранная расстановка. Размеры мебели нужно уточнить.':gardenEdited?'Без мебели. Подбор можно изменить в любой момент.':'На плане показан пример с креслами. В запрос попадёт только ваш выбор.'
 $('#sharedStatus').textContent='';$('#shared').hidden=true
 if($('#arrange').getAttribute('src')!==src){
  const pic=$('#arrange')
  pic.src=src;pic.alt=deck.size?'Терраса. '+[...deck].join(', '):gardenEdited?'Терраса без мебели':'Пример террасы с креслами'
  if(!motion.matches)pic.animate([{opacity:.76,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
 }
 $('#lastDeck').hidden=!deck.size
 $('#lastDeck').src=src
 $('#message').textContent=summary()
 $('#paperTag').textContent=(decided?'Хвоя-':'Пример · Хвоя-')+house
 $('#tagline').textContent=result()
 $('#facts').textContent='Кухня-гостиная '+plans[house].k+' м². Терраса 21 м².'
}
function updateHome(){
 document.body.classList.toggle('smallhouse',house===41)
 const p=plans[house],name='Хвоя-'+house
 all('[data-house],#coverTitle').forEach(el=>el.textContent=name)
 $('.wide').setAttribute('aria-hidden',house===41);$('.compact').setAttribute('aria-hidden',house!==41)
 $('#stat').textContent=p.des+' · Терраса 21 м²'
 setButtons('[data-model]',b=>+b.dataset.model===house)
 setButtons('[data-role]',b=>b.dataset.role===role)
 const file='img/room_'+house+'_'+role+'.webp'
 replaceFrame($('#roomImg'),file,roles[role]+' · пример расстановки')
 $('#lastRoom').src=file
 $('#amount').textContent=p.room+' м²'
 $('#rooms').textContent=result()+'. '+(role==='sleep'?'В комнате у террасы оставляем спальное место.':role==='kid'?'У окна будет место для игр.':'Рабочее место можно отделить от кухни-гостиной.')
 $('.swap').textContent='Сравнить с «Хвоей-'+(house===62?41:62)+'»'
 replaceFrame($('#viewSite'),'img/outside'+house+'.webp','Вход · '+name)
 replaceFrame($('#otherView'),'img/back'+house+'.webp','Вид со стороны участка · '+name)
 $('.back').dataset.image='back'+house
 $('.back').dataset.caption=name+' со стороны участка · TODA HOUSE'
 $('.spot span').textContent=house===62?'Боковое крыльцо':'Вход с террасы'
 $('.spot').setAttribute('aria-pressed','false');$('#site').classList.remove('closer')
 $('#doorHead').textContent=house===62?'Второй вход':'Через террасу'
 $('#sideStory').textContent=house===62?'У «Хвои-62» сбоку есть отдельное крыльцо площадью 3 м². Представьте, куда будет удобнее заносить вещи из машины.':'У «Хвои-41» по проекту один вход. От калитки дорожку можно вывести прямо к террасе.'
 $('#lastPlan').innerHTML=diagram(house,true)
 $('#axon').dataset.image='aerial'+house
 $('#axon').dataset.caption='Хвоя-'+house+' в разрезе · TODA HOUSE'
 $('#albumPhoto').src=scenePic(house,'night','f',economical()?'pano':'fine')
 $('#porch').src=scenePic(house,'deck')
 replaceFrame($('#roomEye'),scenePic(house,role),roles[role]+' · интерьер, визуализация')
 compare();recap();window.tourSync?.()
}
bind('[data-area]',b=>{section=b.dataset.area;compare()})
bind('[data-model]',b=>{house=+b.dataset.model;decided=true;updateHome()})
bind('[data-role]',b=>{role=b.dataset.role;wantRole=true;decided=true;updateHome()})
$('.swap').onclick=()=>{house=house===62?41:62;decided=true;updateHome()}
for(const [attr,set] of [['deck',deck],['q',messages]]){
 for(const b of all('[data-'+attr+']')){
  b.setAttribute('aria-pressed',false)
  b.onclick=()=>{const v=b.dataset[attr];if(attr==='deck')gardenEdited=true;set.has(v)?set.delete(v):set.add(v);b.setAttribute('aria-pressed',set.has(v));recap()}
 }
}
$('.spot').onclick=()=>$('.spot').setAttribute('aria-pressed',$('#site').classList.toggle('closer'))
$('#entrance').setAttribute('aria-pressed',false)
$('#entrance').onclick=()=>{$('#entrance').setAttribute('aria-pressed',entrance=!entrance);recap()}
all('#where,#wishes').forEach(el=>el.oninput=recap)
updateHome()
finish('TODA HOUSE · Хвоя','#182a21',summary,async c=>{
 const p=plans[house],usedHouse=house,usedRole=role
 const [map,terrace,facade,work]=await Promise.all([
  loadPicture('img/'+footprint(house)+'.webp?v=4'),
  deck.size?loadPicture(deckView()):null,loadPicture('img/outside'+house+'.webp'),loadPicture($('#roomEye').src)
 ])
 photo(c,facade,0,170,1600,528,.5,.5)
 const w=980,h=w*map.height/map.width,y=748,u=h/p.span
 c.drawImage(map,-126,y,w,h)
 const [,x,z,sw,sh]=p.night.at(-1),xx=-126+w/2+(x-3.8)*u,zz=y+h/2+(p.mid-p.height+z)*u
 c.strokeStyle='#c9712e';c.lineWidth=7;c.strokeRect(xx,zz,sw*u,sh*u)
 word(c,'Хвоя-'+usedHouse,818,y+68,84,'#182a21',610)
 word(c,'Кухня-гостиная '+p.k+' м²  ·  Терраса 21 м²',818,y+178,36)
 photo(c,work,818,y+250,695,531,.52,.65)
 word(c,roles[usedRole]+' · '+p.room+' м²',818,y+851,47,'#864320')
 word(c,'Визуализация интерьера',818,y+920,36,'#43362e')
 let last=y+h+10
 if(terrace){
  line(c,74,last,1526,last,'#182a21')
  word(c,'Терраса',74,last+188,68,'#182a21')
  word(c,'Пример расстановки',74,last+263,36,'#182a21')
  scaled(c,terrace,694,last+25,806,478)
  last+=515
 }
 return last
})

// 360° panorama from six offline Cycles renders per position. Works without WebGL.
;(()=>{
 const tour=$('#tour'),area=$('#look'),pans=$('#pans'),lamp=$('#twilight')
 const faces={f:'rotateY(0deg)',r:'rotateY(-90deg)',b:'rotateY(180deg)',l:'rotateY(90deg)',u:'rotateX(-90deg)',d:'rotateX(90deg)'}
 let stop='day',evening=false,yaw=0,pitch=-7,lens=0,active,request='',id=0,loaded=false
 let grab,show=false,manual=false,first=0
 const path=(room,dir='f')=>scenePic(house,room,dir)
 const small=room=>scenePic(house,room,'f','pano')
 function size(){
  lens=Math.max(area.clientWidth,area.clientHeight)*.5
  pans.style.setProperty('--lens',lens+'px')
 }
 function rotation(y,p){return 'rotateX('+p+'deg) rotateY('+y+'deg)'}
 function draw(){if(active)active.rig.style.transform=rotation(yaw,pitch)}
 let move=null
 function freeze(){
  if(!move)return
  const {animation,fromY,fromP,toY,toP}=move
  const progress=animation.effect.getComputedTiming().progress??0
  yaw=lerp(fromY,toY,progress);pitch=lerp(fromP,toP,progress)
  draw();move=null;animation.cancel()
 }
 function stopPan(){
  freeze();grab=null
  area.classList.remove('caught')
 }
 // Keep the entire turn on the compositor. On pointerdown, freeze at the
 // interpolated angle, including when a previous gesture is still coasting.
 async function glide(toY,toP,duration,easing='cubic-bezier(.36,0,.4,1)'){
  if(!active)return
  freeze()
  if(motion.matches||!active.rig.animate){yaw=toY;pitch=toP;draw();return}
  const animation=active.rig.animate(
   [{transform:rotation(yaw,pitch)},{transform:rotation(toY,toP)}],
   {duration,easing,fill:'both'}
  )
  const task=move={animation,fromY:yaw,fromP:pitch,toY,toP}
  try{await animation.finished}catch{return}
  if(move!==task)return
  yaw=toY;pitch=toP;draw();move=null;animation.cancel()
 }
 function pan(delta,t=680,easing='cubic-bezier(.22,.62,.31,1)'){
  freeze();return glide(yaw+delta,pitch,t,easing)
 }
 let rest
 function reveal(){
  clearTimeout(rest);tour.classList.remove('idle')
  if(show)rest=setTimeout(()=>tour.classList.add('idle'),3150)
 }
 function handle(){stopGuide();manual=true;stopPan();tour.classList.add('moved');reveal()}
 tour.addEventListener('pointermove',reveal,{passive:true})
 tour.addEventListener('focusin',reveal)
 tour.addEventListener('pointerdown',reveal,{passive:true})

 function rename(){
  const p=plans[house],inside=stop==='day',room=stop==='room'
  $('#tourHeading').textContent=inside?'Гостиная':room?roles[role]:'Терраса'
  $('#tourFact').textContent=inside?'Вместе с кухней '+p.k+' м²':room?p.room+' м² у террасы':'21 м² под навесом'
  lamp.hidden=!inside
  lamp.setAttribute('aria-pressed',String(evening))
  $('span',lamp).textContent=evening?'День':'Вечер'
  for(const btn of all('[data-stop]')){
   const pos=btn.dataset.stop
   btn.setAttribute('aria-pressed',String(pos===stop))
   $('img',btn).src=small(pos==='room'?role:pos==='day'&&evening?'night':pos)
   if(pos==='room')$('span',btn).textContent=roles[role]
  }
 }
 let prepared
 function prime(room){
  if(navigator.connection?.saveData)return
  const name=house+'-'+room+'-'+detailLevel()
  if(prepared?.name===name)return
  const photos=Object.keys(faces).map(face=>{
   const img=new Image()
   img.decoding='async';img.src=path(room,face)
   img.decode().catch(()=>{})
   return img
  })
  prepared={name,photos}
 }
 function overview(){
  if(!show||manual||motion.matches||!active||first)return
  first=performance.now()
  glide(yaw+12,pitch,6200)
 }
 let openingView
 function load(){
  const view=stop==='room'?role:stop==='day'&&evening?'night':stop
  if(request===house+'-'+view)return openingView
  return openingView=openView()
 }
 async function openView(){
  const pos=stop==='room'?role:stop==='day'&&evening?'night':stop
  const key=house+'-'+pos
  if(request===key||!loaded)return
  request=key
  const check=++id
  stopPan()
  const changed=active?.stop!==stop
  const layer=document.createElement('div'),lensEl=document.createElement('div'),rig=document.createElement('div')
  layer.className='panoLayer';lensEl.className='lens';rig.className='camera'
  const pivot=document.createElement('div')
  pivot.className='pivot';pivot.append(rig);lensEl.append(pivot);layer.append(lensEl)
  const status=$('.tourLoad')
  status.textContent=''
  if(!active)$('#panPoster').src=path(pos)
  const timer=setTimeout(()=>{if(id===check)status.textContent='Открываем панораму…'},640)
  try{
   const poised=prepared?.name===key+'-'+detailLevel()?prepared.photos:null
   if(poised)prepared=null
   const sourceHouse=house
   const pieces=Object.entries(faces).map(async([side,rot],i)=>{
    const img=poised?.[i]||new Image()
    img.alt='';img.draggable=false;img.className='tile';img.decoding='async'
    if(!poised)img.src=path(pos,side)
    rig.append(img)
    try{await img.decode()}catch{
     img.src=scenePic(sourceHouse,pos,side,'pano');await img.decode()
    }
    // Keep the native CSS size. Chromium downsamples 3D images before projection if their box is smaller.
    const compact=img.naturalWidth<1100
    const px=img.naturalWidth
    const radius=(px-(compact?0:2))/2
    const extent=px+(compact?1.8:0)
    img.style.width=img.style.height=extent+'px'
    img.style.left=img.style.top=-extent/2+'px'
    img.style.transform=rot+' translateZ('+(-radius)+'px)'
   })
   await Promise.all(pieces)
   if(id!==check)return
   if(!CSS.supports('transform-style','preserve-3d'))throw Error()
   stopPan();size()
   const old=active
   if(changed){yaw=stop==='room'?-4:stop==='deck'?3:-5;pitch=stop==='day'?-7:-9}
   active={rig,layer,stop}
   draw();pans.append(layer)
   tour.classList.remove('flat');tour.dataset.view=key
   status.textContent=''
   if(!motion.matches){
    const trans=layer.animate([{opacity:0},{opacity:1}],{duration:old?530:230,easing:'cubic-bezier(.3,0,.4,1)'})
    trans.finished.then(()=>old?.layer.remove()).catch(()=>old?.layer.remove())
   }else old?.layer.remove()
   overview()
  }catch{
   if(id!==check)return
   active=null;pans.replaceChildren();$('#panPoster').src=path(pos);tour.classList.add('flat');status.textContent='Вид комнаты';request=''
  }finally{clearTimeout(timer)}
 }
 function choose(place){
  handle()
  if(stop===place&&active){glide(360*Math.round(yaw/360),-7,540);return}
  stop=place;rename();load()
 }
 function light(){handle();evening=!evening;rename();load()}
 lamp.onclick=light
 bind('[data-stop]',b=>choose(b.dataset.stop))
 bind('[data-jump]',b=>choose(b.dataset.jump))
 bind('[data-turn]',b=>{handle();pan(43*Number(b.dataset.turn),790)})
 area.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!active)return
  handle()
  area.setPointerCapture(e.pointerId)
  grab={x:e.clientX,y:e.clientY,last:e.timeStamp,v:0}
  area.classList.add('caught')
 }
 area.onpointermove=e=>{
  if(!grab||!e.isPrimary)return
  const ratio=58/lens,delta=cap((grab.x-e.clientX)*ratio,-30,30)
  const dt=cap(e.timeStamp-grab.last,6,130)
  yaw+=delta;pitch=cap(pitch+(e.clientY-grab.y)*ratio,-45,54)
  grab={x:e.clientX,y:e.clientY,last:e.timeStamp,v:cap(.5*grab.v+.5*delta/dt,-.45,.45)}
  draw()
 }
 area.onpointerup=e=>{
  if(!grab)return
  const {v,last}=grab
  stopPan()
  if(!motion.matches&&e.timeStamp-last<90&&Math.abs(v)>.012)pan(v*131,442,'cubic-bezier(.18,.61,.27,1)')
 }
 area.onpointercancel=stopPan
 area.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home'].includes(e.key))return
  handle();e.preventDefault()
  if(e.key==='Home'){yaw=0;pitch=-7;draw()}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft')pan(e.key==='ArrowRight'?26:-26,350)
  else{pitch=cap(pitch+(e.key==='ArrowUp'?10:-10),-45,54);draw()}
 })
 new ResizeObserver(size).observe(area)
 const preload=new IntersectionObserver(([e])=>{if(e.isIntersecting){loaded=true;load();preload.disconnect()}},{rootMargin:'35% 0px'})
 preload.observe(tour)
 new IntersectionObserver(([e])=>{
  show=e.isIntersecting
  if(show){reveal();load();overview()}else if(move&&!mode)stopPan()
 },{threshold:.35}).observe(tour)
 window.tourSync=()=>{stopGuide();rename();load()}
 motion.addEventListener('change',()=>{if(motion.matches){stopGuide();stopPan()}})
 const clip=$('#approach'),guide=$('#guide')
 let guideId=0,mode='',transition,abortFilm
 const durations={62:6400,41:5600}
 const arrival={yaw:38,pitch:-11}

 function syncGuide(){
  guide.setAttribute('aria-pressed',String(!!mode))
  $('span',guide).textContent=mode==='door'?'Пропустить':mode?'Остановить':'Автотур'
  tour.classList.toggle('guiding',!!mode)
 }
 function stopGuide(){
  if(!mode)return
  ++guideId;mode=''
  abortFilm?.(false);clip.pause()
  transition?.cancel();tour.classList.remove('walking')
  stopPan();syncGuide();reveal()
 }
 function prepareFilm(){
  if(motion.matches||navigator.connection?.saveData)return
  const landscape=area.clientWidth>=area.clientHeight*1.6&&area.clientWidth*devicePixelRatio>1300
  const high=landscape&&detailLevel()==='max'
  const src=high?'img/wide'+house+'.mp4':'img/walk'+house+'.mp4?v=3'
  if(clip.getAttribute('src')===src&&!clip.error)return
  clip.muted=true;clip.preload='auto'
  clip.poster='img/'+(high?'wide':'entry')+house+'.webp'
  clip.src=src;clip.load()
 }
 $('.portal').addEventListener('pointerdown',prepareFilm,{passive:true})
 guide.addEventListener('pointerdown',()=>{if(!mode)prepareFilm()},{passive:true})
 function approach(full){
  return new Promise(resolve=>{
   let cleanup,timer,settled=full,started=false,ready=false
   const begin=performance.now()
   const listeners=new AbortController()
   function listen(name,cb){clip.addEventListener(name,cb,{signal:listeners.signal})}
   function end(done){
    clearTimeout(timer);cancelAnimationFrame(cleanup)
    listeners.abort();abortFilm=null;clip.pause()
    resolve(done)
   }
   function timeout(ms){clearTimeout(timer);timer=setTimeout(()=>end(false),ms)}
   function play(){
    if(!settled||!ready||started)return
    started=true
    clip.play().catch(()=>{if(!listeners.signal.aborted)end(false)})
   }
   // Let the browser settle the full-screen layers after the anchor scroll.
   // Keep the poster on screen while the decoder buffers the first frames.
   let arrivedAt
   function aligned(now){
    if(Math.abs(tour.getBoundingClientRect().top)<1)arrivedAt??=now
    else arrivedAt=undefined
    if((arrivedAt!==undefined&&now-arrivedAt>=100)||now-begin>1150){
     settled=true;play()
    }else cleanup=requestAnimationFrame(aligned)
   }
   abortFilm=end
   prepareFilm()
   if(clip.currentTime>0)clip.currentTime=0
   listen('error',()=>end(false))
   listen('ended',()=>end(true))
   listen('canplay',()=>{ready=true;play()})
   listen('waiting',()=>{transition.pause();timeout(3750)})
   listen('playing',()=>{
    transition.currentTime=clip.currentTime*1000
    transition.play();timeout(Math.max(0,clip.duration-clip.currentTime)*1000+3250)
   })
   // The video stays at frame zero during the scroll to the entrance.
   tour.classList.add('walking')
   timeout(3850)
   ready=clip.readyState>=3
   if(settled)play()
   else cleanup=requestAnimationFrame(aligned)
  })
 }
 async function startTour(full){
  stopGuide();stopPan()
  if(motion.matches)return
  const run=++guideId,valid=()=>guideId===run
  const walking=!navigator.connection?.saveData
  first=performance.now();mode=full?'all':'door'
  if(full)tour.classList.add('moved')
  tour.classList.remove('joined')
  syncGuide()
  stop='day';evening=false;rename();loaded=true
  const opening=load()
  reveal()
  const route=[
   ['day',false,arrival.yaw,-10,-7,4840],
   ['room',false,-31,17,-14,4470],
   ['deck',false,23,-23,-7,4440],
   ['day',true,-19,13,-8,4520]
  ]
  const length=(walking?durations[house]:0)+(full?route.reduce((n,x)=>n+x[5],0):0)
  transition=$('.pace i').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:length,fill:'both'})
  transition.pause()
  const played=walking&&await approach(full)
  if(!valid())return
  await opening
  if(!valid())return
  stopPan()
  yaw=played?arrival.yaw:-14;pitch=played?arrival.pitch:-7;draw()
  if(played)tour.classList.add('joined')
  tour.classList.remove('walking')
  if(!full){
   stopGuide()
   if(!manual)glide(played?0:5,-7,played?4360:3800,'cubic-bezier(.34,0,.43,1)')
   return
  }
  transition.currentTime=walking?durations[house]:0
  if(!played)route[0][2]=-21
  for(let i=0;i<route.length;i++){
   if(!valid())return
   const [scene,night,start,end,p,secs]=route[i]
   transition.pause()
   stop=scene;evening=night;rename()
   await load()
   if(!valid())return
   yaw=start;pitch=i===0&&played?arrival.pitch:-6;draw()
   if(i+1<route.length){
    const [next,dusk]=route[i+1]
    prime(next==='room'?role:dusk?'night':next)
   }
   transition.play()
   await glide(end,p,secs,'cubic-bezier(.33,.04,.55,1)')
  }
  if(valid())stopGuide()
 }
 $('.portal').addEventListener('click',()=>{
  if(motion.matches||navigator.connection?.saveData){choose('day');return}
  manual=false;tour.classList.remove('moved');startTour(false)
 })
 guide.onclick=()=>mode?stopGuide():startTour(true)
 window.addEventListener('keydown',e=>{if(e.key==='Escape')stopGuide()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGuide()})
 new IntersectionObserver(([e])=>{
  if(!e.isIntersecting&&mode&&performance.now()-first>620)stopGuide()
 },{threshold:.18}).observe(tour)
 tourSync()
})()
 follow('.deckIntro',t=>$('#porch').style.transform='scale('+(1.07-.07*t)+')')
// Share only the displayed design. Never include the building location or written notes.
;(()=>{
 const btn=$('#sharePlan'),link=$('#shared'),label=$('#sharedStatus')
 function makeURL(){
  const url=new URL(location.pathname,location.origin)
  url.searchParams.set('v','4')
  url.searchParams.set('home',house)
  url.searchParams.set('room',role)
  if(deck.size)url.searchParams.set('out',all('[data-deck]').map((b,j)=>deck.has(b.dataset.deck)?j?'c':'t':'').join(''))
  url.hash='tour'
  return url.href
 }
 btn.onclick=async()=>{
  link.hidden=true
  try{
   await navigator.clipboard.writeText(makeURL())
   label.textContent='Ссылка скопирована. В ней только дом, комната и мебель на террасе.'
  }catch{
   link.hidden=false;link.value=makeURL();link.focus();link.select()
   label.textContent='Скопируйте ссылку. Пожелания и место строительства в неё не входят.'
  }
 }
 const params=new URLSearchParams(location.search)
 if(['41','62'].includes(params.get('home'))){
  house=Number(params.get('home'));decided=true
  if(['sleep','kid','work'].includes(params.get('room'))){role=params.get('room');wantRole=true}
  const out=params.get('out')||''
  if(['t','c','tc'].includes(out)){
   all('[data-deck]').forEach((b,j)=>{if(out.includes(j?'c':'t')){b.setAttribute('aria-pressed','true');deck.add(b.dataset.deck)}})
  }
  updateHome()
 }
})()
