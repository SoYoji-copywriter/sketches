'use strict'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const travel=$('.travel'),stage=$('.stage'),deck=$('#deck'),cover=$('#sleeve'),disc=$('.lp'),arm=$('.tonearm'),opening=$('.opening'),panel=$('.listening'),spindle=$('.spindle'),rotor=$('.rotor')
const player=$('#soundtrack'),scrub=$('#seek'),mini=$('#mini'),switchDeck=$('#switchDeck'),editor=$('#editor')
const prefersStill=()=>reduced.matches
const pi=Math.PI
let W,H,tunerH,mobile,landscape,trackHeight,raf=0,prev=0,progress=0,velocity=0
let armAngle=0,rotation=0,rpm=0,sideTime=0,activeSide=0,current=null,playing=false,attached=null
let posed=null,entered=null,seen=false,flipByHand=false,pressNeedle=false,focusTarget=null
let layoutDirty=true,lastMeter=-1,startHand=0
function wake(){if(!raf&&!document.hidden)raf=requestAnimationFrame(loop)}
function measure(){
 W=stage.clientWidth;H=stage.clientHeight;tunerH=$(".tuner").offsetHeight
 landscape=W<=880&&innerHeight<=535&&W>innerHeight
 mobile=!landscape&&(W<=880||W<=innerHeight)
 trackHeight=travel.offsetHeight-H
 for(const el of [cover,disc,deck])el.offsetBase=null
 if(entered===null&&scrollY>0)entered=-3000
 layoutDirty=true;wake()
}
function place(el,x,y,size,angle=0,z=1){
 const width=el.offsetBase||Math.round(size)
 el.offsetBase=width
 if(el._width!==width){el.style.width=width+'px';el._width=width}
 el.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+angle+'deg) scale('+(z*size/width)+')'
}
function fade(el,a,y=0){
 el.style.opacity=a;el.style.visibility=a<.002?'hidden':'visible'
 if(el.inert!==(a<.74))el.inert=a<.74
 el.style.transform='translateY('+y+'px)'
}
function scene(t,k){
 // 484 × 390 mm frame. Platter centre (180,187). Arm bearing (365,95).
 const s0=mobile?Math.min(W*.556,H*.325):landscape?Math.min(W*.323,H*.635):Math.min(W*.335,H*.62)
 const x0=mobile?W*.346:W*.232,y0=mobile?H*.482:H*.536
 const slant=-9*pi/180
 const disp=s0*(.616-.24*(1-k))
 const diskX=x0+disp*Math.cos(slant),diskY=y0+disp*Math.sin(slant)
 const openHeight=mobile?Math.max(201,H-tunerH-H*.047):H
 const D=mobile?Math.min(.594*W,.72*openHeight):landscape?Math.min(.358*W,.663*H):Math.min(W*.368,H*.659)
 const placedX=mobile?W*.5-D*62/300:W*.333-D*62/300
 const placedY=mobile?openHeight*.517-D*8/300:H*.495-D*8/300
 const arrive=ease(t,.325,.965),change=ease(t,.075,.897)
 const seam=ease(t,0,.49)
 const leaving=-seam*(s0*1.94)
 place(cover,x0+leaving,y0+leaving*Math.tan(slant)+s0*.22*seam,s0,-9-seam*12+2.7*(1-k))
 const outer=mix(s0*.951,D,arrive)
 const jump=Math.sin(pi*ease(t,.045,.93))**2
 const dx=mix(diskX,placedX,arrive)+jump*W*(mobile?-.129:-.017)
 const dy=mix(diskY,placedY,arrive)-jump*H*(mobile?.072:.042)
 place(disc,dx,dy,outer,0,1+jump*(mobile?.21:.255))
 $('.lacquer').style.transform='rotate('+(-11*(1-change)+jump*17)+'deg)'
 const mm=D/300
 const centerX=placedX+62*mm+(1-change)*W*.124
 const centerY=placedY+8*mm+(1-change)*(H*(mobile?.904:1.04))
 place(deck,centerX,centerY,484*mm)
 const pivotX=centerX+123*mm,pivotY=centerY-100*mm
 const armW=112*mm
 // Until the two centres align, the moving record is above the parked arm.
 arm.style.zIndex=t>.893?'3':'1'
 arm.style.left=(pivotX-armW*.5)+'px';arm.style.top=(pivotY-mm*80)+'px';arm.style.width=armW+'px'
 switchDeck.style.left=(centerX-200*mm)+'px';switchDeck.style.top=(centerY+153*mm)+'px'
 switchDeck.style.width=switchDeck.style.height=mm*40+'px'
 spindle.style.opacity=ease(t,.88,.971)
 $('.desk').style.opacity=ease(t,.14,.776)
 cover.style.visibility=seam===1?'hidden':'visible'
 deck.style.visibility=arm.style.visibility=change<.005?'hidden':'visible'
 fade(opening,1-ease(t,.035,.275),-22*seam)
 fade(panel,ease(t,.65,.944),20*(1-arrive))
}
function hinge(back){
 $('.hinge').setAttribute('aria-pressed',back)
 $('#turn span').textContent=back?'Показать обложку':'Показать оборот'
}
function turnJacket(){flipByHand=true;hinge($('.hinge').getAttribute('aria-pressed')!=='true')}
$('#turn').onclick=$('.hinge').onclick=turnJacket
function loop(ms){
 raf=0
 const still=prefersStill(),elapsed=ms-prev,dt=elapsed>90?1/60:clamp(elapsed/1000,.001,.04)
 prev=ms
 const y=-travel.getBoundingClientRect().top
 const t=clamp(y/trackHeight)
 if(entered===null)entered=still||t>.012?-3000:ms
 const k=still?1:ease(ms-entered,0,1020)
 const goal=still?+(t>=.48):t
 // Critically damped response, no overlap or overshoot after reversing.
 const d=progress-goal
 if(Math.abs(d)<.00015||still){progress=goal;velocity=0}
 else{
  const a=18.4
  if(velocity*d>0)velocity=0
  const nu=(velocity+a*d)*dt,r=Math.exp(-a*dt)
  if(d*(d+nu)<0){velocity=0;progress=goal}
  else {progress=goal+(d+nu)*r;velocity=(velocity-a*nu)*r;wake()}
 }
 if(k<1)wake()
 if(layoutDirty||progress!==posed||k<1||startHand!==k){
  scene(progress,k);layoutDirty=false;posed=progress;startHand=k
 }
 const visible=y<trackHeight+H&&y>-innerHeight
 if(playing&&current)meter()
 const onDisc=playing&&progress>.94
 const desired=playing&&visible&&!still?200:0
 rpm=still?0:mix(rpm,desired,1-Math.exp(-dt/.165))
 if(Math.abs(rpm-desired)<.08)rpm=desired
 if(rpm&&visible){
  rotation=(rotation+dt*rpm)%360
  rotor.style.transform='rotate('+rotation+'deg)'
 }
 // Locate the needle by intersecting the arm circle with the current groove.
 const r=mix(140,61,sideTime),length=222,dist=Math.hypot(185,92)
 const target=onDisc?(Math.asin((dist*dist+length*length-r*r)/(2*dist*length))-Math.atan2(92,185))*180/pi:0
 armAngle=still?target:mix(armAngle,target,1-Math.exp(-dt/.139))
 if(Math.abs(target-armAngle)<.009)armAngle=target
 arm.style.transform='rotate('+armAngle+'deg)'
 if(playing||rpm!==desired||armAngle!==target)wake()
 const showMini=playing&&(t<.71||y>trackHeight+H*.55)
 if(mini.hidden===showMini)mini.hidden=!showMini
 if(!seen&&$('.holder').getBoundingClientRect().top<innerHeight*.49){
  seen=true
  if(!flipByHand)hinge(true)
 }
 if(focusTarget&&Math.abs($(focusTarget).getBoundingClientRect().top)<3){
  if(focusTarget!=='#listen'||!panel.inert){
   const el=focusTarget==='#listen'?$('.playback'):focusTarget==='#start'?$('.word'):$(focusTarget).querySelector('button:not(:disabled),input:not([type=file]),textarea,a')
   if(el)el.focus({preventScroll:true})
   focusTarget=null
  }
 }
}
window.addEventListener('resize',measure)
window.addEventListener('scroll',wake,{passive:true})
document.addEventListener('visibilitychange',wake)
new ResizeObserver(measure).observe($('.tuner'))
reduced.addEventListener('change',measure)
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 if($('#menu').open)$('#menu').close()
 focusTarget=e.detail===0?a.getAttribute('href'):null;wake()
}))
$('#hamburger').onclick=()=>$('#menu').showModal()
$$('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}})
})

// Playback happens entirely in this page, including files selected on the device.
const demos=typeof demoSongs!=='undefined'?demoSongs:{sun:{time:36},road:{time:20},letters:{time:30}}
function samples(){
 const demo=(key,name)=>({...demos[key],url:'img/'+key+'.mp3',name,sample:true})
 return [[demo('sun','Тихий ход'),demo('road','После заката')],[demo('letters','Письма')]]
}
function drawWave(percent){
 const e=$('#levels'),c=e.getContext('2d'),w=e.width,h=e.height
 if(lastMeter===Math.round(w*percent))return
 lastMeter=Math.round(w*percent)
 c.clearRect(0,0,w,h)
 const peaks=current?.peaks
 const count=96
 for(let j=0;j<count;j++){
  const k=peaks?peaks[Math.floor(j/count*peaks.length)]/100:0
  const height=peaks?Math.max(h*.065,h*k*.97):h*(j%8===0?.73:.32)
  c.fillStyle=j/count<=percent?'#151916':'#55230e7f'
  c.fillRect(j*w/count,(h-height)*.5,w/count*.56,height)
 }
 if(current){
  c.fillStyle='#141412';c.fillRect((w-4)*percent,0,4,h)
 }
}
function meter(){
 if(!current)return
 const seconds=pendingSeek??(player.currentTime||0)
 const pos=clamp(seconds/current.time)
 if(!scrub.matches(':active'))scrub.value=pos
 const elapsed=time(seconds)
 if($('#elapsed').textContent!==elapsed){
  $('#elapsed').textContent=elapsed;scrub.setAttribute('aria-valuetext',elapsed+' из '+time(current.time))
 }
 const side=state.sides[activeSide]
 const off=side.slice(0,side.indexOf(current)).reduce((sum,t)=>sum+t.time,0)
 sideTime=clamp((off+seconds)/Math.max(.01,runOf(activeSide)))
 drawWave(pos)
}
function updateButtons(){
 for(const el of $$('[data-toggle],#listenNow,.listenTrack')){
  const on=playing&&(!el.track||el.track===current)
  el.querySelector('use').setAttribute('href',on?'#pause':'#play')
  const label=el.track?' '+el.track.name:''
  el.setAttribute('aria-label',(on?'Пауза':'Воспроизвести')+label)
  el.classList.toggle('on',on)
 }
 $('#listenLabel').textContent=playing?'Пауза':state.demo?'Послушать пример':current?'Послушать пластинку':'Добавить треки'
 $('#listenNow').href=current?'#listen':'#music'
 $('#listenNow').setAttribute('aria-label',$('#listenLabel').textContent)
 switchDeck.setAttribute('aria-label',playing?'Пауза':'Включить проигрыватель')
 deck.classList.toggle('on',playing)
 wake()
}
function renderSong(){
 const n=state.sides[activeSide].indexOf(current)
 $$('[data-side]').forEach((el,i)=>el.setAttribute('aria-pressed',activeSide===i))
 $('#song').textContent=current?.name||'Нет треков'
 const zoom=current?Math.min(1,Math.max(.52,10.8/current.name.length)):1
 $('#song').style.setProperty('--small',zoom)
 $('#songDetail').textContent=current?(current.sample?'Пример':'Твоя запись')+' · '+(n+1)+' из '+state.sides[activeSide].length:'Добавь запись на эту сторону'
 $('#miniName').textContent=current?.name||''
 $('#total').textContent=time(current?.time)
 scrub.disabled=switchDeck.disabled=!current
 $$('[data-toggle]').forEach(b=>b.disabled=!current)
 $$('[data-prev],[data-next]').forEach(b=>b.disabled=!state.sides.flat().length)
 drawPrint($('.rotor .round'),discPrint,activeSide)
 lastMeter=-1
 if(current)meter()
 else{sideTime=0;$('#elapsed').textContent='0:00';scrub.value=0;drawWave(0)}
 updateButtons()
}
let playRequest=0,pendingSeek=null
function stop(){
 playRequest++;player.pause();playing=false;updateButtons()
}
function choose(side,track=state.sides[side][0]||null){
 stop()
 const other=activeSide!==side
 activeSide=side;current=track
 if(attached!==current){
  pendingSeek=null;attached=current
  if(current){player.preload=current.sample?'none':'metadata';player.src=current.url}
  else{player.removeAttribute('src');player.load()}
 }
 $('#playerError').textContent=''
 if(other&&!prefersStill())$('.label').animate([{transform:'scaleX(.06)'},{transform:'scaleX(1)'}],{duration:380,easing:'ease-out'})
 renderSong()
}
async function play(){
 if(!current)return
 const req=++playRequest
 $('#playerError').textContent=''
 try{
  await player.play()
  if(req!==playRequest)return
  playing=true;updateButtons()
 }catch{
  if(req!==playRequest)return
  playing=false;updateButtons()
  const msg='Запись не воспроизводится. Попробуй файл MP3.'
  $('#playerError').textContent=msg;$('#filesStatus').textContent=msg
 }
}
function toggle(){if(!player.paused||playing)stop();else play()}
function skip(step){
 const tracks=state.sides.flat()
 if(!tracks.length)return
 const ix=tracks.indexOf(current),song=tracks[ix<0?0:(ix+step+tracks.length)%tracks.length]
 choose(+state.sides[1].includes(song),song)
 if(player.readyState)player.currentTime=0
 play()
}
player.onended=()=>{
 const list=state.sides[activeSide],index=list.indexOf(current)
 if(index>=0&&index+1<list.length){choose(activeSide,list[index+1]);play()}
 else {stop();player.currentTime=0;meter()}
}
player.onpause=()=>{if(player.paused&&playing){playing=false;updateButtons()}}
player.onseeked=()=>{meter();wake()}
player.onloadedmetadata=()=>{
 if(!current||!Number.isFinite(player.duration))return
 if(Math.abs(current.time-player.duration)>.25){
  current.time=player.duration;renderTracks();updateArt()
 }
 meter()
}
function seekToReady(){
 if(pendingSeek===null||!player.readyState||!current)return
 const seconds=pendingSeek
 pendingSeek=null
 player.currentTime=seconds
 meter();wake()
}
player.oncanplay=seekToReady
scrub.oninput=()=>{
 if(!current)return
 pendingSeek=scrub.value*current.time
 if(player.readyState>=2)seekToReady()
 else{player.preload='auto';meter();wake()}
}
$$('[data-side]').forEach(el=>el.onclick=()=>{
 const side=+el.dataset.side
 if(side!==activeSide){
  const was=playing;choose(side)
  if(was&&current)play()
 }
})
$('#listenNow').addEventListener('click',()=>{if(current)toggle()})
$$('[data-toggle],#switchDeck').forEach(el=>el.onclick=toggle)
$$('[data-next]').forEach(el=>el.onclick=()=>skip(1))
$$('[data-prev]').forEach(el=>el.onclick=()=>skip(-1))
$('#dismiss').onclick=()=>{pendingSeek=null;stop();player.currentTime=0;meter()}
function control(icon,name){
 const b=document.createElement('button')
 b.className=name
 if(icon)b.innerHTML='<svg><use href="#'+icon+'"/></svg>'
 return b
}
function renderTracks(){
 $$('.tracks').forEach((list,side)=>{
  list.replaceChildren()
  $$('.run')[side].textContent=time(runOf(side))
  $$('[data-add]')[side].disabled=state.sides[side].length>=6&&!state.demo
  for(const song of state.sides[side]){
   const li=document.createElement('li')
   li.className='track'
   const use=control('play','listenTrack'),name=control(null,'trackName'),duration=document.createElement('small'),edit=control('edit','edit')
   name.textContent=song.name;duration.textContent=time(song.time)
   use.track=song
   use.onclick=()=>{if(current===song)toggle();else{choose(side,song);play()}}
   edit.setAttribute('aria-label','Изменить трек '+song.name)
   name.setAttribute('aria-label','Настроить трек '+song.name)
   name.onclick=edit.onclick=()=>editTrack(song,side)
   li.append(use,name,duration,edit);list.append(li)
  }
  if(!state.sides[side].length){
   const li=document.createElement('li');li.className='empty'
   li.textContent=side?'Сюда подойдёт голосовое поздравление или ещё одна песня.':'Выбери песню, с которой всё началось.'
   list.append(li)
  }
 })
 $('#mic').disabled=audioBusy||(!state.demo&&state.sides[1].length>=6)
 const recordings=$('#recordings')
 recordings.replaceChildren()
 for(const [side,list] of state.sides.entries())list.forEach((t,i)=>{
  if(!t.recorded)return
  const link=document.createElement('a')
  link.className='line';link.href=t.url
  link.download='LENTO-'+(side?'B':'A')+(i+1)+'.'+t.extension
  link.textContent='Скачать голосовое «'+t.name+'»'
  recordings.appendChild(link)
 })
 recordings.hidden=!recordings.childElementCount
 const count=state.sides.flat().length
 $('#songsNote').textContent=state.demo?'Это примеры. Загрузи первый трек, и примеры с обеих сторон исчезнут.':'Нажми на название, чтобы исправить его или поменять порядок. Сторону Б можно оставить пустой.'
 $('#resetDemo').hidden=!state.demo&&count>0
 $('#resetDemo').textContent=state.demo?'Убрать примеры':'Вернуть примеры'
 renderSong();updateArt()
}
function examples(on){
 state.demo=on;state.sides=on?samples():[[],[]]
 choose(0);renderTracks()
}
$('#resetDemo').onclick=()=>{examples(!state.demo);$('#filesStatus').textContent=''}
let entry
function editTrack(song,source){
 entry={source,song,idx:state.sides[source].indexOf(song),target:source}
 $('#rename').value=song.name
 showEditor();editor.showModal()
}
function showEditor(){
 const {target,source,idx}=entry,n=state.sides[target].length+Number(target!==source)
 $('#editTitle').textContent='Трек '+tags[target]+(idx+1)
 $('#higher').disabled=!idx;$('#lower').disabled=idx===n-1
 $('#otherSide').textContent='На сторону '+tags[1-target]
 $('#otherSide').disabled=source===target&&state.sides[1-target].length===6
 $('#editHint').textContent=$('#otherSide').disabled?'На другой стороне уже шесть записей.':'Изменения вступят в силу по кнопке «Готово».'
}
$('#higher').onclick=()=>{if(entry.idx>0)entry.idx--;showEditor()}
$('#lower').onclick=()=>{entry.idx++;showEditor()}
$('#otherSide').onclick=()=>{
 entry.target=1-entry.target
 entry.idx=entry.target===entry.source?state.sides[entry.source].indexOf(entry.song):state.sides[entry.target].length
 showEditor()
}
function accept(remove){
 const {song,source,idx,target}=entry
 const list=state.sides[source]
 if(!remove&&!$('#rename').value.trim()){$('#editHint').textContent='Впиши название трека.';$('#rename').focus();return}
 editor.close()
 list.splice(list.indexOf(song),1)
 if(remove){
  if(current===song)choose(list.length?source:1-source)
  if(!song.sample)URL.revokeObjectURL(song.url)
 }else{
  song.name=$('#rename').value.trim();state.sides[target].splice(idx,0,song)
  if(current===song)activeSide=target
  else if(!current)choose(target,song)
 }
 if(!state.sides.flat().length)state.demo=false
 renderTracks()
 const group=remove?source:target
 const parent=$$('.tracks')[group]
 const focus=parent.children[remove?0:idx]?.querySelector('.edit')||$$('[data-add]')[group]
 focus.focus({preventScroll:true})
 if(focus.getBoundingClientRect().bottom>innerHeight||focus.getBoundingClientRect().top<0)focus.scrollIntoView({block:'center'})
}
$('#apply').onclick=()=>accept(false)
$('#rename').onkeydown=e=>{if(e.key==='Enter')accept(false)}
$('#remove').onclick=()=>accept(true)
let adding=0,audioBusy=false
$$('[data-add]').forEach(el=>el.onclick=()=>{if(!audioBusy){adding=+el.dataset.add;$('#audioFiles').click()}})
async function trackFile(file){
 const url=URL.createObjectURL(file)
 const probe=new Audio()
 try{
  const time=await new Promise((ok,fail)=>{
   const timeout=setTimeout(()=>fail(Error()),14000)
   function done(){
    if(!Number.isFinite(probe.duration)||!probe.duration)return
    clearTimeout(timeout);ok(probe.duration)
   }
   probe.preload='metadata'
   probe.onerror=()=>{clearTimeout(timeout);fail(Error())}
   probe.ondurationchange=done
   probe.onloadedmetadata=()=>{if(probe.duration===Infinity)probe.currentTime=86400;else done()}
   probe.src=url
  })
  const name=Array.from(file.name.replace(/\.[^.]+$/,'').trim()||'Запись').slice(0,52).join('')
  return {name,time,url,sample:false}
 }catch(e){URL.revokeObjectURL(url);throw e}
 finally{probe.removeAttribute('src');probe.load()}
}
let decoder=null
async function waveFile(file,song){
 if(song.time>240||file.size>18e6||!window.AudioContext)return
 try{
  decoder??=new AudioContext()
  const buffer=await decoder.decodeAudioData(await file.arrayBuffer())
  const data=buffer.getChannelData(0),len=Math.floor(data.length/128)
  const energy=Array.from({length:128},(_,i)=>{
   let acc=0
   for(let j=i*len;j<(i+1)*len;j+=8)acc+=data[j]*data[j]
   return Math.pow(acc,.35)
  })
  const max=Math.max(.00001,...energy)
  song.peaks=energy.map(x=>Math.round(x/max*100))
  if(current===song){lastMeter=-1;meter()}
  if(state.sides.flat().includes(song))updateArt()
 }catch{}
}
$('#audioFiles').onchange=async function(){
 const files=Array.from(this.files),side=adding
 this.value=''
 if(!files.length||audioBusy)return
 audioBusy=true;$('#mic').disabled=true
 const status=$('#filesStatus')
 let count=0,broken=0,full=0
 const waves=[]
 for(const file of files){
  if(!state.demo&&state.sides[side].length>=6){full++;continue}
  status.textContent='Читаем '+file.name+'…'
  let song
  try{song=await trackFile(file)}catch{broken++;continue}
  if(editor.open)editor.close()
  if(state.demo){stop();state.sides=[[],[]];state.demo=false}
  state.sides[side].push(song)
  if(!count)choose(side,song)
  count++;waves.push([file,song])
 }
 audioBusy=false
 renderTracks()
 status.textContent=[count?'Сторона '+tags[side]+'. Добавлено записей '+count+'.':'',broken?'Не удалось открыть '+broken+' из '+files.length+'. Попробуй MP3 или WAV.':'',full?'Пропущено файлов '+full+'. На стороне можно разместить шесть записей.':''].join(' ')
 for(const [file,song] of waves)await waveFile(file,song)
}
const introWave=$('.miniWaves')
for(const x of demos.sun.peaks?.slice(20,46)||[]){
 const stroke=document.createElement('i');stroke.style.height=x+'%';introWave.append(stroke)
}
examples(true)
measure()
Promise.all([document.fonts.ready,...$$('[data-art] img').map(el=>el.decode().catch(()=>null))]).then(()=>{measure();updateArt()})
window.addEventListener('pageshow',measure)
