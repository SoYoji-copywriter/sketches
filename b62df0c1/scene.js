(()=>{
 const q=id=>document.getElementById('mi'+id)
 const all=s=>[...document.querySelectorAll('.mi '+s)]
 const presets=[{w:160,d:80,mode:'sit'},{w:120,d:65,mode:'sit'}]
 let curr=0,guests=2
 const actualSeats=width=>width<guests*46?2:guests
 const seatCenters=(mid,w)=>Array.from({length:actualSeats(w)},(_,i)=>mid-w/2+w*(i+.5)/actualSeats(w))
 const seatSummary=w=>{
  const third=guests===3
  return actualSeats(w)<guests?'На три прибора не хватает '+(138-w)+' см. Показаны два места.':(third?'Три места':'Два места')+' · по '+num(Math.round(w/guests*10)/10)+' см'
 }

 const num=v=>String(v).replace('.',',')
 const gap=()=>((+q('RoomD').value-60-presets[curr].d)/2)
 const side=()=>((+q('RoomW').value-presets[curr].w)/2)
 const pull=document.getElementById('pull')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const span=(v)=>v>=0?num(v)+' см':'не хватает '+num(-v)+' см'
 let drawer=true, motion=0
 const modeNow=()=>presets[curr].mode
 const claim=()=>modeNow()==='sit'?+pull.value:modeNow()==='storage'&&drawer?45:0
 const result=()=>gap()-claim()
 const drawCabinet=()=>{
  const {w,d,mode}=presets[curr], W=+q('RoomW').value,H=+q('RoomD').value
  const p=Math.min(558/W,433/H),width=W*p,height=H*p,r=(640-width)/2,t=(500-height)/2
  const ix=(W-w)/2,iy=60+gap(),my=iy+d/2, bottom=iy+d
  const C=W/2, amount=claim(), reach=Math.min(gap(),amount), rem=result()
  const deep='#17483d',red='#a4331a',ink='#60331f',tone=rem<0?red:deep
  const rect=(x,y,w,h,fill,rx=0,more='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${more}/>`
  const arc=(x,y,k,fill,stroke='#502f2155',sw=.55)=>`<circle cx="${x}" cy="${y}" r="${k}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
  const line=(x,y,xx,yy,s=ink,k=1)=>`<path d="M${x} ${y}L${xx} ${yy}" stroke="${s}" fill="none" stroke-width="${k}"/>`
  const tag=(x,y,value,primary=false)=>{
   const label=num(value),boxW=Math.max(52,label.length*15+14)
   return `<g transform="translate(${x} ${y}) scale(${1/p})">${rect(-boxW/2,-17,boxW,34,primary?tone:'#fffaf0',2)}<text y="9" font-size="25" text-anchor="middle" fill="${primary?'#fff':ink}" font-weight="680">${label}</text></g>`
  }
  const lines=(y1,y2,k=1.6)=>line(C,y1,C,y2,tone,k)+[y1,y2].map(y=>line(C-6,y,C+6,y,tone,k)).join('')
  const storage=mode==='storage'
  const first=storage?60:bottom+reach,last=storage?iy-reach:H
  let s=`<defs>
   <pattern id="miOak" width="72" height="144" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
   ${['#e1ba91','#dab48c','#e9c49a','#e1b58b'].map((col,i)=>rect(18*i,i%2?54:0,18,144,col)+rect(18*i,0,18,i%2?54:0,col)+line(18*i,0,18*i,144,'#a9805f',.7)+line(18*i,i%2?54:0,18*i+18,i%2?54:0,'#a9805f',1)).join('')}
   <path d="M5 0v144M26 0v144M48 0v144M59 0v144" stroke="#fff1d2" stroke-opacity=".14" stroke-width="2.4"/>
   <path d="M12 0C18 40 7 110 12 144M32 0C26 100 35 108 32 144M56 0C60 35 54 43 56 144M66 0v144" fill="none" stroke="#a57e57" stroke-opacity=".3" stroke-width=".7"/></pattern>
   <pattern id="miGrain" width="9" height="20" patternUnits="userSpaceOnUse"><rect width="9" height="20" fill="#946046"/><path d="M2 0V20M7 0V20" stroke="#e1a97b" stroke-width="1"/></pattern>
   <linearGradient id="miStone" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#fff5df"/><stop offset="1" stop-color="#c5a684"/></linearGradient>
   <linearGradient id="miSeat" x1="0%" y1="0%" x2="50%" y2="90%"><stop stop-color="#d89655"/><stop offset="1" stop-color="#8f4924"/></linearGradient>
   <pattern id="miDanger" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(42)"><rect width="8" height="8" fill="#ffdec0"/><rect width="3" height="8" fill="#b53218"/></pattern>
   <clipPath id="miEdge"><rect width="${W}" height="${H}"/></clipPath>
   <linearGradient id="miWindow"><stop stop-color="#fff1cd" stop-opacity=".85"/><stop offset="1" stop-color="#ffecbd" stop-opacity="0"/></linearGradient>
  </defs><g transform="translate(${r},${t}) scale(${p})">`
  s+=rect(0,0,W,H,'url(#miOak)')+`<g clip-path="url(#miEdge)">`
  s+=rect(0,0,W,68,'#30140030')+rect(0,0,W,64,'#41251945')+rect(0,0,W,60,'url(#miStone)')
  for(let i=1;i<Math.floor(W/60);i++)s+=line(i*60,0,i*60,60,'#83674766',.8)
  s+=rect(20,7,56,46,'#312720',3)
  for(const x of [34,62])for(const y of [20,40])s+=arc(x,y,8.7,'none','#998c7c',1)
  s+=rect(W-91,9,65,41,'#8a7254',5)+rect(W-88,12,59,35,'#c4b397',4)
  s+=arc(W-58,35,3,'#81634a')+line(W-58,4,W-58,25,'#553c27',4)+line(W-59,4,W-59,25,'#d7ad60',1.8)
  for(let j=0;j<3;j++)s+=arc(W-102-j*9,13,4,'#ecd1a3')
  s+=rect(0,0,W,H,'none',0,'stroke="#6e361b36" stroke-width="11"')
  s+='<g id="miMoving">'
  if(storage){
   const dy=iy-reach
   s+=rect(C-37,dy,74,45,'#96603f')+rect(C-34,dy+4,68,39,'#d7b288')
   for(const x of [C-16,C+16])s+=arc(x,dy+23,14,'#efe6db')+arc(x,dy+23,11,'#fffae8')
   s+=rect(C-11,dy,22,3,'#5c3223')
  }
  if(mode==='sit')for(const x of seatCenters(C,w)){
   const y=bottom+reach-22
   s+=arc(x+4,y+4,21,'#341d0b32')+arc(x,y,21,'url(#miSeat)','#683516',1.3)+arc(x,y,18,'none','#ffc974',.9)
   s+=`<path d="M${x-19} ${y+6} q19 28 38 0" fill="none" stroke="#5b2b15" stroke-linecap="round" stroke-width="4"/>`
  }
  s+='</g>'
  s+=rect(ix+6,iy+7,w,d,'#4021112a',6)+rect(ix+2,iy+4,w,d,'#49211563',6)
  s+=rect(ix,iy+2,w,d,'url(#miGrain)',5)+rect(ix,iy,w,d,'url(#miStone)',5,'stroke="#7a5539" stroke-width=".8"')
  s+=rect(ix+1,iy+1,w-2,d-2,'none',4,'stroke="#fff9ee" stroke-width="1.5"')
  if(mode==='sit')for(const x of seatCenters(C,w)){
   const y=bottom-21
   s+=arc(x+1,y+1,14.7,'#6f360d55')+arc(x,y,14.5,'#fbebd9')+arc(x,y,10.6,'#fff9ed')
   s+=arc(x+14,y-19,7,'#fff9ed')+arc(x+14,y-19,5,'#713e26')
   s+=line(x-17,y-5,x-17,y+8,'#8c6b37',1.6)+line(x+17,y-5,x+17,y+8,'#8c6b37',1.6)
  }
  if(mode==='cook'){
   s+=rect(ix+w*.12,iy+d*.2,41,30,'url(#miSeat)',3)+arc(ix+w*.74,my,14,'#f8f6df')+arc(ix+w*.74,my,11,'#687448')
   for(let j=0;j<3;j++)s+=arc(ix+w*.12+j*9+10,iy+d*.2+(j%2?19:11),4.5,'#a9421a')
  }
  s+=`<g transform="skewY(-26)" opacity=".55">${[H*.43,H*.6,H*.77,H*.94].map(y=>rect(0,y,W*.85,H*.145,'url(#miWindow)')).join('')}</g>`
  if(rem<=0)s+=rect(ix,storage?60:H-8,w,8,'url(#miDanger)')
  else{
   s+='<g id="miLane">'+rect(ix,first,w,rem,'#23563f3f')
   const bound=storage?last:first
   s+=line(ix,bound,ix+w,bound,tone,1.3)
   s+=lines(first,last)+'</g>'
  }
  s+='</g>'
  s+=rect(0,0,W,H,'none',0,'stroke="#543d2a" stroke-width="3.3"')
  s+=line(0,my,ix,my)+line(ix+w,my,W,my)
  s+=tag(Math.min(ix/2,ix-20/p),my,side())+tag(Math.max(W-ix/2,W-ix+20/p),my,side())
  const y=rem>0?(first+last)/2:first
  s+=tag(C,Math.min(H-13/p,Math.max(60+13/p,y)),Math.max(0,rem),true)
  if(!storage)s+=line(C,60,C,iy)+tag(C,(60+iy)/2,gap())
  else s+=line(C,bottom,C,H)+tag(C,(bottom+H)/2,gap())
  q('Map').innerHTML=s+'</g>'
  q('Map').setAttribute('aria-label','План кухни '+W+' на '+H+' см, до кухни '+num(gap())+' см, по бокам по '+num(side())+' см. '+q('Result').textContent+' '+span(rem))
 }
 function preview(){
  const v=modeNow(), rem=result(), sit=v==='sit',store=v==='storage',action=q('Try')
  q('Question').textContent=sit?'А если отодвинуть':store?'Откроется ли':'Сколько места'
  q('Subject').textContent=sit?'стулья?':store?'ящик?':'до плиты?'
  q('Explain').textContent=sit?'Проверьте, сколько места останется за спиной.':store?'Откройте и закройте ящик на плане.':'Проверьте проход между плитой и островом.'
  q('Chair').hidden=!sit
  action.textContent=sit?(+pull.value<65?'Отодвинуть стулья':'Придвинуть стулья'):store?(drawer?'Закрыть ящик':'Открыть ящик'):'Проверить с открытым ящиком'
  q('Reach').value=pull.value
  q('Projection').value=pull.value+' см'
  q('Gap').value=num(Math.abs(rem))
  q('Gap').closest('.mi-show').classList.toggle('clash',rem<0)
  q('Result').textContent=rem<0?(sit?'не хватает для стульев':'не хватает для ящика'):sit?'за стульями':store&&drawer?'до открытого ящика':'до кухонного ряда'
  q('Room').textContent=rem<0?(sit?'Стул упирается в стену. Уменьшите глубину острова или придвиньте стулья.':'Ящик упрётся в кухню. Попробуйте остров меньшей глубины.'):rem===0?'Свободного прохода не осталось.':'По бокам по '+num(side())+' см. '+(sit?'От кухни до острова '+num(gap())+' см.':store&&drawer?'Ящик выдвинут на 45 см.':'Стулья убраны, ящики закрыты.')
  for(const [i,s] of presets.entries()){
   const value=(+q('RoomD').value-60-s.d)*.5-claim()
   const target=q('Size'+i).nextElementSibling
   target.textContent=value>=0?'Проход '+num(value)+' см':'Нужно ещё '+num(-value)+' см'
   target.classList.toggle('short',value<0)
  }
  drawCabinet()
  invalidate()
 }
 function moveFurniture(position){
  const toKitchen=modeNow()==='storage'
  const delta=Math.min(gap(),position)-Math.min(gap(),claim())
  q('Moving').setAttribute('transform','translate(0 '+(toKitchen?-delta:delta)+')')
  const lane=q('Lane'),room=result()
  if(lane&&room>0){
   const fixed=toKitchen?60:+q('RoomD').value,scale=(room-delta)/room
   lane.setAttribute('transform','translate(0 '+(fixed*(1-scale))+') scale(1 '+scale+')')
  }
 }
 function animateChair(){
  cancelAnimationFrame(motion)
  const from=+pull.value,to=from<65?85:35,start=performance.now()
  const run=now=>{
   const t=reduced.matches?1:Math.min(1,Math.max(0,(now-start)/580))
   const position=from+(to-from)*t*t*(3-2*t)
   const value=5*Math.round(position/5)
   if(value!==+pull.value){
    pull.value=value
    pull.dispatchEvent(new Event('input',{bubbles:true}))
   }
   moveFurniture(position)
   if(t<1)motion=requestAnimationFrame(run)
  }
  motion=requestAnimationFrame(run)
 }
 q('Try').onclick=()=>{
  if(modeNow()==='sit'){animateChair();return}
  cancelAnimationFrame(motion)
  const from=claim()
  if(modeNow()==='storage')drawer=!drawer
  else {for (const item of presets)item.mode='storage';drawer=true}
  paint()
  if(reduced.matches)return
  const to=claim(),start=performance.now()
  const run=now=>{
   const t=Math.min(1,Math.max(0,(now-start)/430))
   moveFurniture(from+(to-from)*t*t*(3-2*t))
   if(t<1)motion=requestAnimationFrame(run)
  }
  run(start)
 }
 pull.addEventListener('input',e=>{if(e.isTrusted)cancelAnimationFrame(motion);if(modeNow()==='sit')preview()})
 q('Reach').addEventListener('input',()=>{cancelAnimationFrame(motion);pull.value=q('Reach').value;pull.dispatchEvent(new Event('input',{bubbles:true}))})
 const timeThemes={sit:['Сесть вдвоём','story'],cook:['Готовить','mid'],storage:['Убрать посуду','dusk']}
 q('Ticks').innerHTML=Array.from({length:61},(_,i)=>'<path transform="rotate('+(i*3-90)+' 250 250)" d="M0 250h'+(i%10===0?15:i%5===0?11:5)+'"/>').join('')
 function updateStory(v){
  q('Cover').dataset.light=v.mode
  const picker=document.getElementById('miPickedTime')
  if(picker)picker.textContent={sit:'08:30',cook:'17:30',storage:'21:00'}[v.mode]
  ;['Main','Food','Store'].forEach((el,i)=>q(el).setAttribute('aria-hidden',v.mode!==Object.keys(timeThemes)[i]))
  q('Length').value=v.w
  q('LengthVal').value=v.w+' см'
  seats(v)
  document.querySelector('.mi-strip').style.gridTemplateColumns='60fr '+gap()+'fr '+v.d+'fr '+gap()+'fr'
  if(v.mode==='storage'){
   q('Evening').classList.toggle('is-open',drawer)
   q('ShowDrawer').setAttribute('aria-pressed',String(drawer))
   q('ShowDrawer').textContent=drawer?'Закрыть ящик':'Открыть ящик'
  }else{
   q('Evening').classList.remove('is-open')
   q('ShowDrawer').setAttribute('aria-pressed','false')
   q('ShowDrawer').textContent='Открыть ящик'
  }
  q('Spare').value=span(gap()-(v.mode==='storage'&&drawer?45:0))
  const idx=['sit','cook','storage'].indexOf(v.mode)
  q('Clock').setAttribute('aria-valuenow',idx)
  q('Clock').setAttribute('aria-valuetext',['Завтрак, 08:30','Готовим, 17:30','После ужина, 21:00'][idx])
  q('Track').setAttribute('stroke-dashoffset',100-(idx*59+31)*100/180)
  q('Counter').value=v.d
  q('CounterVal').value=v.d+' см'
  q('Free').textContent=num(gap())+' см'
  q('Proof').textContent='Кухня '+q('RoomW').value+' × '+q('RoomD').value+' см, глубина ряда 60 см. Остров по центру.'
 }
 function chooseMoment(mode,open=true){
  cancelAnimationFrame(motion)
  drawer=open
  for(const item of presets)item.mode=mode
  paint()
 }
 all('[data-mi-go]').forEach(a=>a.onclick=()=>chooseMoment(a.dataset.miGo,a.dataset.miGo!=='storage'||q('Evening').classList.contains('is-open')))
 q('ShowDrawer').onclick=()=>{
  const show=q('Evening').classList.toggle('is-open')
  q('ShowDrawer').setAttribute('aria-pressed',String(show))
  q('ShowDrawer').textContent=show?'Закрыть ящик':'Открыть ящик'
  chooseMoment('storage',show)
  drawMovie()
 }
 q('Length').addEventListener('input',()=>{
  presets[curr].w=+q('Length').value
  chooseMoment('sit')
 })
 q('Counter').addEventListener('input',()=>{
  presets[curr].d=+q('Counter').value
  chooseMoment('cook')
 })
 // Overhead study. All distances refer to the same centred island as the two plans.
 const study=q('BothScene').content
 const left=document.querySelector('.ch7 .tabletop')
 const lab=study.querySelector('.miLab'),calc=study.querySelector('.miCalc')
 left.replaceWith(lab)
 lab.append(left)
 left.querySelector('div').remove()
 document.querySelector('.breakfast > div').before(Object.assign(document.createElement('h2'),{textContent:'Вдвоём на кухне'}))
 document.querySelector('.breakfast > div p').textContent='Если один достаёт тарелки, а второй сидит за островом, сколько места останется с обеих сторон?'
 document.querySelector('.breakfast > div:last-child').before(calc)
 const table=q('Table'),goal=q('Target')
 let testing=true,applied=false,limit=0
 function checks(){
  const {w,d}=presets[curr],W=+q('RoomW').value,H=+q('RoomD').value,space=gap()
  const back=+pull.value,front=testing?45:0,ix=(W-w)/2,iy=60+space
  const p=+goal.value,clear=space-back,aisle=space-front
  const demand=Math.max(45,back)
  limit=Math.min(110,Math.floor((H-60-2*(p+demand))/5)*5)
  const saved=applied&&q('Both').checked&&presets[1].d===limit&&presets[0].w===presets[1].w
  if(!saved)applied=false
  const msg=limit<60?'Даже для острова глубиной 60 см понадобится кухня глубиной '+(120+2*(p+demand))+' см. Не хватает '+(120+2*(p+demand)-H)+' см.':saved?'Во втором эскизе остров '+presets[1].w+' × '+presets[1].d+' см. Оба прохода при открытом ящике не меньше '+p+' см.':'Для проходов от '+p+' см с обеих сторон при открытом ящике подойдёт остров глубиной до '+limit+' см'+(limit===110?' в этом редакторе.':'.')
  q('SolveHint').textContent=msg
  q('Solve').hidden=saved||limit<60
  q('Solve').textContent='Заменить эскиз 2 на '+presets[0].w+' × '+limit+' см'
  q('Solved').hidden=!saved
  q('Lens').textContent='Остров '+(curr+1)+' · '+w+' × '+d+' см'
  q('Aft').textContent=span(clear);q('Ahead').textContent=span(aisle)
  q('Shift').textContent=back>=65?'Придвинуть стулья':'Отодвинуть стулья'
  q('Dual').textContent=testing?'Закрыть ящик':'Открыть ящик'
  q('Dual').setAttribute('aria-pressed',String(testing))
  table.style.width=Math.min(100,W/H*91)+'%';table.style.aspectRatio=W+'/'+H
  table.setAttribute('aria-label','Вид сверху. '+q('Lens').textContent+'. У ящика '+span(aisle)+', за стульями '+span(clear))
  const place=(name,x,y,width,height)=>{
   const el=table.querySelector('.mi'+name)
   el.style.cssText='left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+width/W*100+'%;height:'+height/H*100+'%'
   return el
  }
  place('Run',0,0,W,60)
  place('Bar',ix,iy,w,d)
  const tray=place('Tray',W/2-38,iy-45,76,45)
  tray.style.transform='translateY('+((45-Math.min(space,front))/45*100)+'%)'
  const centres=seatCenters(W/2,w)
  for(const t of ['Stool','Service'])table.querySelector('.mi'+t+'.mid').hidden=centres.length!==3
  for(const [side,x] of centres.map((val,i)=>[i===0?'lo':i===centres.length-1?'hi':'mid',val])){
   const seat=place('Stool.'+side,x-21,iy+d-42,42,42)
   seat.style.transform='translateY('+Math.min(space,back)/42*100+'%)'
   place('Service.'+side,x-23,iy+d-50,46,46)
  }
  for(const [name,y,n] of [['north',60,aisle],['south',H-Math.max(0,clear),clear]]){
   const el=place('Rule.'+name,W/2,y,0,Math.max(0,n))
   el.classList.toggle('tight',n<p)
   el.firstChild.textContent=num(n)+' см'
   el.firstChild.hidden=n/H<.115
  }
  if(saved)window.choice['Остров 2 · одновременно']='До ящика '+span((H-60-limit)/2-45)+', за стульями '+span((H-60-limit)/2-back)
 }
 q('Solve').onclick=()=>{
  if(limit<60)return
  presets[1].w=presets[0].w;presets[1].d=limit
  cancelAnimationFrame(motion);q('Both').checked=true;curr=1
  applied=testing=true;chooseMoment('sit')
 }
 q('Dual').onclick=()=>{testing=!testing;checks()}
 q('Shift').onclick=()=>{if(modeNow()!=='sit')chooseMoment('sit');animateChair()}
 q('Picture').onclick=()=>{
  const side=lab.classList.toggle('miSide')
  q('Picture').textContent=side?'Вернуть план ↙':'Вид сбоку ↗'
 }
 for(const el of [goal,pull])el.addEventListener('input',()=>{
  if(applied)paint()
  else checks()
 })


 // Parametric orthographic furniture model. The same dimensions drive the floor plan and JPG.
 const model=q('Volume'),pen=model.getContext('2d')
 const tau=Math.PI*2,cs=Math.cos,sn=Math.sin
 let azimuth=-.55,opening=0,slide=+pull.value,lastMode='',userAngle=false,grip=null,volumeFrame=0
 let marble=null
 function grain(){
  const m=document.createElement('canvas');m.width=940;m.height=540
  const g=m.getContext('2d')
  let seed=3412
  const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
  const base=g.createLinearGradient(0,0,780,360)
  base.addColorStop(0,'#fef5e2');base.addColorStop(.34,'#e7d6bc');base.addColorStop(.69,'#f6ead7');base.addColorStop(1,'#e2cbab')
  g.fillStyle=base;g.fillRect(0,0,940,540)
  for(let ix=0;ix<9800;ix++){
   const x=random()*940,y=random()*540
   g.fillStyle=ix%2?'#96694416':'#fffffff2'
   g.fillRect(x,y,random()*2,random()*1.34)
  }
  for(let k=0;k<32;k++){
   let x=random()*1500-300,y=0
   const dir=random()*3-1.6
   g.beginPath();g.moveTo(x,y)
   for(let j=0;j<90;j++){x+=dir*7+(random()-.5)*17;y+=6;g.lineTo(x,y)}
   g.strokeStyle='#76442608';g.lineWidth=random()*8;g.stroke()
   g.strokeStyle='#8c5e2e24';g.lineWidth=random()*1.2;g.stroke()
  }
  return m
 }
 function volumeDraw(angle,howFar,opened,el=model){
  const c=el===model?pen:el.getContext('2d')
  const W=el.width,H=el.height
  const {w,d,mode}=presets[curr],sit=mode==='sit',cook=mode==='cook'
  const dir=mode==='storage'?-1:1,co=cs(angle),si=sn(angle)
  const tilt=mode==='storage'?.50:cook?.47:.325,sl=sn(tilt),cl=cs(tilt)
  const places=seatCenters(0,w)
  const radius=Math.min(19,d*.25),body=d-21
  const scale=Math.min(W/Math.max(260,(w+28)*co+(d+62)*Math.abs(si)+44),H/Math.max(183,125+sl*(d+65)))
  const centerX=W*.5-(sit?si*15:0)*scale
  const centerY=H*.49+(cl*45-sl*(sit?14:7))*scale
  c.clearRect(0,0,W,H)
  c.save();c.translate(centerX,centerY);c.scale(scale,scale)
  const P=(x,y,z)=>[x*co+y*si,(y*co-x*si)*sl-z*cl]
  const strip=(points,color,stroke='',weight=.18)=>{
   c.beginPath()
   for(let i=0;i<points.length;i++){
    const [x,y]=P(...points[i])
    if(i===0)c.moveTo(x,y);else c.lineTo(x,y)
   }
   if(color){c.closePath();c.fillStyle=color;c.fill()}
   if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
  }
  const line=(u,v,col,r)=>strip([u,v],null,col,r)
  const ellipse=(x,y,z,rx,ry,col)=>{
   const [cx,cy]=P(x,y,z);c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,tau);c.fillStyle=col;c.fill()
  }
  const grad=(x,y,z,r,colors)=>{
   const [cx,cy]=P(x,y,z),g=c.createLinearGradient(cx-r,cy,cx+r,cy)
   colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  const plane=z=>{c.save();c.transform(co,-si*sl,si,co*sl,0,-z*cl)}
  const shadow=(x,y,rx,ry,alpha,k=0)=>{
   plane(k);c.translate(x,y);c.scale(rx,ry)
   const g=c.createRadialGradient(0,0,.03,0,0,1)
   g.addColorStop(0,'rgba(61,27,6,'+alpha+')');g.addColorStop(.5,'rgba(68,34,11,'+alpha*.67+')');g.addColorStop(1,'rgba(44,23,10,0)')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  const round=(l,t,width,deep,r)=>{
   const points=[]
   for(const [x,y,a] of [[l+width-r,t+r,3],[l+width-r,t+deep-r,0],[l+r,t+deep-r,1],[l+r,t+r,2]]){
    for(let i=0;i<=12;i++){
     const rad=(a+i/12)*tau*.25
     points.push([x+r*cs(rad),y+r*sn(rad)])
    }
   }
   return points
  }
  const casing=(points,bottom,top,colors,flutes=0)=>{
   for(let j=0;j<points.length;j++){
    const [x,y]=points[j],[a,b]=points[(j+1)%points.length]
    const len=Math.hypot(a-x,b-y),dx=(a-x)/len,dy=(b-y)/len
    const facing=-(co*dx+si*dy)
    if(!len||facing<0)continue
    const light=Math.max(0,Math.min(1,-.38*dy-.38*dx+.39))
    const col=colors[Math.floor((colors.length-.01)*light)]
    strip([[x,y,bottom],[a,b,bottom],[a,b,top],[x,y,top]],col,col,.25)
    if(flutes){
     const n=Math.max(1,Math.round(len/flutes))
     for(let i=0;i<n;i++){
      const u=x+(a-x)*(i+.5)/n,v=y+(b-y)*(i+.5)/n
      const x0=u-dx*len/n*.43,y0=v-dy*len/n*.43
      const x1=u+dx*len/n*.43,y1=v+dy*len/n*.43
      const [x2,y2]=P(x0,y0,0),[x3,y3]=P(x1,y1,0)
      const g=c.createLinearGradient(x2,0,x3,0)
      for(const [at,tone] of [[0,'#270e06ab'],[.11,'#4e220c3d'],[.39,'#ffdea951'],[.58,'#ffe9bd1f'],[.87,'#39130344'],[1,'#210c04ac']])g.addColorStop(at,tone)
      strip([[x0,y0,bottom],[x1,y1,bottom],[x1,y1,top],[x0,y0,top]],g)
     }
    }
   }
   strip(points.map(p=>[...p,top]),colors.at(-1))
  }
  function disk(x,y,z,r,h,colors,top){
   const bar=grad(x,y,z,r,colors),[a,b]=P(x,y,z)
   ellipse(x,y,z,r,r*sl,bar);c.fillStyle=bar;c.fillRect(a-r,b-h*cl,r*2,h*cl)
   ellipse(x,y,z+h,r,r*sl,top)
  }
  const walnut=['#562a17','#6b361b','#7b4223','#8d5031','#a86439','#b87342','#c58350','#d99c67']
  const ivory=['#a17e5a','#c5a27f','#dcbf9a','#ecdbbc','#fff2d6']
  const brass=['#5f3019','#c98035','#ffe6ab','#ad662c','#654018']
  const gold=['#6c371e','#b06534','#ffdfab','#c77c45','#643c23']
  const crock=['#a1805e','#f3e5d1','#fffdf0','#e7d2bc','#b99b80']
  const cy=-10*dir
  shadow(7,cy+3,w*.73,body*1.12,.29)
  shadow(0,cy,w*.63,body*.79,.42)
  for(let x=-w/2+20;x<=w/2-18;x+=16)shadow(x,cy,30,body*.71,.51)
  for(const z of [0,5]){
   const marks=round(-w/2+8,cy-body/2+6,w-16,body-12,9)
   casing(marks,z,z===0?5:6,z===0?['#30190d','#503425']:brass)
  }
  const base=round(-w/2+3,cy-body/2,w-6,body,Math.max(6,radius-3))
  casing(base,6,84,walnut,2.4)
  // Contact shade below the overhang and along the bronze toe rail.
  for(let i=0;i<7;i++){
   for(let j=0;j<base.length;j++){
    const a=base[j],b=base[(j+1)%base.length]
    if((a[0]-b[0])*co+(a[1]-b[1])*si<=0)continue
    line([...a,83-i*1.5],[...b,83-i*1.5],'rgba(38,13,3,'+(.35-i*.045)+')',1.8)
   }
  }
  const edge=round(-w/2,-d/2,w,d,radius)
  casing(edge,84,85,brass);casing(edge,85,90,ivory)
  plane(90)
  c.beginPath();edge.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.clip()
  marble??=grain();c.drawImage(marble,-w/2,-d/2,w,d)
  c.lineWidth=.85;c.strokeStyle='#fff9ec';c.stroke();c.restore()
  function plate(x,y,z,r,isFruit){
   shadow(x+1.6,y+1.1,r*1.31,r*1.26,.41,z)
   disk(x,y,z+.25,r*.87,1.3,crock,'#e3cfb4')
   disk(x,y,z+1.56,r,1.05,crock,'#fff7e9')
   ellipse(x,y,z+2.7,r*.78,r*.78*sl,grad(x,y,z,r,['#dbbfa6','#fff9ec']))
   if(isFruit){
    for(let j=0;j<5;j++){
     const t=tau*j/5
     ellipse(x+4*cs(t),y+4*sn(t),z+4.4,2.22,2.17,grad(x+4*cs(t),y+4*sn(t),0,2.3,['#faad40','#da6722','#933912']))
    }
   }
  }
  function cup(x,y,z){
   shadow(x+1,y+1,8,7,.42,z)
   const [a,b]=P(x,y,z+5)
   c.strokeStyle='#9c764c';c.lineWidth=1.1;c.beginPath();c.ellipse(a+5,b,2.42,2.88,0,0,tau);c.stroke()
   disk(x,y,z,4.2,7,crock,'#fffbef')
   ellipse(x,y,z+7,3.54,3.54*sl,'#522a16')
  }
  if(sit){
   for(const x of places){
    const y=d/2-19
    plate(x,y,90,14,false)
    cup(x+11,y-17,90)
    for(const sign of [-1,1]){
     const xx=x+sign*17
     line([xx,y+9,90.23],[xx,y-10,90.23],'#986337',1.04)
     if(sign>0)ellipse(xx,y-8,90.56,1.47,1.1,'#ad8146')
     else for(let j=-1;j<2;j++)line([xx+j,y-11,90.6],[xx,y-6,90.6],'#845a2f',.36)
    }
   }
  }
  if(cook){
   casing(round(-w*.26-14,-14,40,30,3),90,92,walnut)
   for(let j=0;j<3;j++)ellipse(-w*.26+5*j,-2+j*3,94,4,3.5,grad(-w*.26+5*j,-2+j*3,94,4,['#fab843','#c05024','#a3331a']))
   plate(.24*w,0,90,13,true)
   for(const y of [8,11])line([-w*.26+9,y,92.4],[-w*.26+22,y,92.4],'#543519',1.2)
  }
  if(mode==='storage'){
   const y=d/2-1,reach=opened
   strip([[-39,y,51],[39,y,51],[39,y,81],[-39,y,81]],'#30180e')
   casing(round(-38,y,76,Math.max(.5,reach),.1),54,56,walnut)
   if(reach>5){
    for(const x of [-18,18]){
     for(let j=0;j<5;j++)plate(x,y+reach-19,56+j*1.82,14,false)
    }
    for(const x of [-38,37])casing(round(x,y,1,reach,.18),56,68,walnut)
   }
   casing(round(-39,y+reach,78,2,.52),51,81,walnut,2.4)
   for(const a of [-1,1])line([a*39,y+reach+2,51],[a*39,y+reach+2,81],'#361908',.56)
  }
  function stool(x,y){
   const legs=[]
   for(let j=0;j<4;j++){
    const t=tau*(j+.5)/4
    legs.push([[x+19*cs(t),y+19*sn(t),.4],[x+13*cs(t),y+13*sn(t),61]])
   }
   shadow(x+3,y+1,31,26,.36)
   for(const [a,b] of legs){
    shadow(a[0],a[1],5,6,.55)
    line(a,b,'#49210e',3.65);line(a,b,'#a76838',2.45)
    line(a,[a[0]*.965+b[0]*.035,a[1]*.965+b[1]*.035,2.6],'#ac7437',3.7)
   }
   for(let j=0;j<4;j++){
    const pt=t=>[x+17*cs(t),y+17*sn(t),18]
    line(pt((j+.5)*tau/4),pt((j+1.5)*tau/4),'#aa7744',1.85)
   }
   disk(x,y,59,20,4,walnut,'#cf9360')
   disk(x,y,63,19.5,4,['#563220','#ad6b43','#d19568','#b56c47','#644026'],'#c5885a')
   ellipse(x,y,67,18,18*sl,grad(x,y,67,18,['#d69664','#efc49a','#cd8d59']))
   for(const side of [-1,1])line([x+side*16,y+11,62],[x+side*16,y+13,82],'#8a4826',2.8)
   const arc=Array.from({length:25},(_,j)=>[x+19*sn((j-12)/12),y+19*cs((j-12)/12),81])
   for(let j=0;j<24;j++)strip([arc[j],arc[j+1],[arc[j+1][0],arc[j+1][1],88],[arc[j][0],arc[j][1],88]],gold[Math.max(0,Math.min(4,Math.floor(j/6)-1))],'#64391d',.3)
   strip(arc.map(([x,y])=>[x,y,88]),null,'#d7a173',1.42)
  }
  if(sit)for(const x of places.slice().sort((a,b)=>(b-a)*si))stool(x,d/2+howFar-20.5)
  c.restore()
 }


 let drawTask=0,paintedVolume=false,viewVisible=false
 const rotateRange=q('Angle')
 const syncAngle=()=>{
  rotateRange.value=Math.round(azimuth*180/Math.PI)
  rotateRange.setAttribute('aria-valuetext',Math.abs(+rotateRange.value)+' градусов '+(azimuth<0?'вправо':'влево'))
 }
 function paint3D(instant=false){
  if(model.closest('[hidden]')||!viewVisible)return
  const mode=modeNow()
  const toA=lastMode!==mode?({sit:-.55,storage:.84,cook:.48})[mode]:azimuth
  const toS=Math.min(gap(),+pull.value),toD=mode==='storage'&&drawer?Math.min(45,gap()):0
  const start=performance.now(),fromA=azimuth,fromS=slide,fromD=opening
  cancelAnimationFrame(volumeFrame)
  const span=mode!==lastMode?650:470
  const swap=lastMode&&lastMode!==mode
  const still=instant||!paintedVolume||reduced.matches||grip||(!swap&&toD===fromD&&fromS===toS)
  lastMode=mode
  function go(now){
   const t=still?1:Math.min(1,Math.max(0,(now-start)/span)),u=t*t*(3-2*t)
   if(!grip)azimuth=fromA+(toA-fromA)*u
   slide=fromS+(toS-fromS)*u;opening=fromD+(toD-fromD)*u
   syncAngle()
   volumeDraw(azimuth,slide,opening)
   paintedVolume=true
   if(t<1)volumeFrame=requestAnimationFrame(go)
  }
  go(start)
 }
 function invalidate(){
  if(!drawTask)drawTask=requestAnimationFrame(()=>{drawTask=0;paint3D()})
 }
 new IntersectionObserver(([event])=>{
  viewVisible=event.isIntersecting
  if(viewVisible)paint3D(true)
  else cancelAnimationFrame(volumeFrame)
 },{rootMargin:'500px 0px'}).observe(model)
 function rotateModel(v){
  cancelAnimationFrame(volumeFrame)
  azimuth=Math.max(-1.07,Math.min(1.07,v));syncAngle()
  userAngle=true;paint3D(true)
 }
 rotateRange.oninput=()=>rotateModel(+rotateRange.value*Math.PI/180)
 model.onpointerdown=e=>{
  if(grip||e.button!==0)return
  grip={pointer:e.pointerId,x:e.clientX,angle:azimuth}
  model.setPointerCapture(e.pointerId)
 }
 model.onpointermove=e=>{
  if(grip?.pointer!==e.pointerId)return
  rotateModel(grip.angle+(e.clientX-grip.x)/model.offsetWidth*2.9)
 }
 model.onlostpointercapture=()=>grip=null
 function viewMode(showModel){
  q('ModelBox').hidden=!showModel
  q('Map').toggleAttribute('hidden',showModel)
  q('Perspective').setAttribute('aria-pressed',String(showModel))
  q('FloorPlan').setAttribute('aria-pressed',String(!showModel))
  if(showModel)invalidate()
 }
 q('Perspective').onclick=()=>viewMode(true)
 q('FloorPlan').onclick=()=>viewMode(false)
 function seating(n){
  cancelAnimationFrame(motion)
  guests=n
  if(modeNow()!=='sit')chooseMoment('sit')
  else paint()
 }
 for(const b of document.querySelectorAll('[data-guests]'))b.onclick=()=>seating(+b.dataset.guests)
 q('SeatApply').onclick=()=>{
  presets[curr].w=Math.max(guests*60,presets[curr].w)
  chooseMoment('sit')
 }
 function seats(v){
  const count=v.w/guests
  const small=guests>2&&v.w<138
  q('Person').value='По '+num(Math.round(count*10)/10)+' см'
  q('Top').setAttribute('width',v.w)
  q('Top').setAttribute('x',110-v.w/2)
  const divider=q('Split')
  const border=guests===2?110:110-v.w/6
  divider.setAttribute('d','M'+border+' 1v48'+(guests===3?'M'+(220-border)+' 1v48':''))
  for(const [j,label] of ['Left','Right','Third'].entries()){
   const place=q(label)
   place.setAttribute('x',110+(j-(guests-1)*.5)*v.w/guests)
   place.setAttribute('visibility',j>=guests?'hidden':'visible')
   place.setAttribute('opacity',small&&j===2?'.28':'1')
  }
  for(const b of document.querySelectorAll('[data-guests]'))b.setAttribute('aria-pressed',Number(b.dataset.guests)===guests)
  q('People').textContent=guests===3?'на троих':'на двоих'
  q('SeatApply').hidden=v.w>=guests*60
  q('SeatApply').textContent='Дать по 60 см · удлинить до '+(guests*60)+' см'
  q('SeatsNote').textContent=small?'Чтобы поставить три прибора по 46 см рядом, нужно ещё '+(138-v.w)+' см. На модели пока два места.':'На двоих или троих? Выберите число мест и проверьте, сколько столешницы достанется каждому.'
  q('SeatHint').textContent=seatSummary(v.w)
  q('SeatHint').classList.toggle('warn',small)
  document.querySelector('.mi-do [data-mi-mode="sit"]').textContent=guests===3?'Сесть втроём':'Сесть вдвоём'
  timeThemes.sit[0]=guests===3?'Сесть втроём':'Сесть вдвоём'
  model.setAttribute('aria-label','Остров '+v.w+' на '+v.d+' см. '+(modeNow()==='sit'?seatSummary(v.w):modeNow()==='cook'?'Столешница для готовки':drawer?'Открытый ящик':'Закрытый ящик'))
  invalidate()
 }


 function paint(){
  const v=presets[curr],theme=timeThemes[v.mode]
  updateStory(v)
  all('[data-mi-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.miMode===v.mode))
  all('[data-mi-sk]').forEach((b,i)=>{b.setAttribute('aria-pressed',i===curr);q('Size'+i).textContent=presets[i].w+' × '+presets[i].d})
  q('Case').textContent=curr?'Второй эскиз':'Первый эскиз'
  q('W').value=v.w;q('D').value=v.d
  for(const id of ['W','D','RoomW','RoomD'])q(id).previousElementSibling.querySelector('output').value=q(id).value+' см'
  const best=presets[0].d<=presets[1].d?0:1, diff=Math.abs(presets[0].d-presets[1].d)*.5
  const sideDiff=Math.abs(presets[0].w-presets[1].w)*.5
  q('Advantage').textContent=(diff?'В эскизе '+(best+1)+' проход у кухни шире на '+num(diff)+' см.':'Проход у кухни одинаковый.')+' '+(sideDiff?'По бокам на '+num(sideDiff)+' см свободнее в эскизе '+(presets[0].w<presets[1].w?1:2)+'.':'По бокам одинаково.')
  const both=q('Both').checked
  q('Next').firstChild.nodeValue=both?'Обсудить оба варианта ':'Обсудить эскиз '+(curr+1)+' '
  window.choice={'Кухня':q('RoomW').value+' × '+q('RoomD').value+' см'}
  presets.forEach((s,j)=>{if(both||curr===j)window.choice['Остров '+(j+1)]=s.w+' × '+s.d+' см, '+timeThemes[s.mode][0].toLowerCase()+', до кухни '+num((+q('RoomD').value-60-s.d)*.5)+' см, по бокам по '+num((+q('RoomW').value-s.w)*.5)+' см'+(s.mode==='storage'&&drawer?', с открытым ящиком '+span((+q('RoomD').value-60-s.d)*.5-45):'')})
  if(v.mode==='storage')window.choice['Ящик со стороны кухни']=drawer?'Выдвинут на 45 см':'Закрыт'
  window.choice['За завтраком']=guests===3?'Хотим сесть втроём':'Хотим сесть вдвоём'
  for(const [i,s] of presets.entries())if(both||i===curr)window.choice['Остров '+(i+1)]+=', '+seatSummary(s.w).toLowerCase()
  checks()
  window.choiceImage='img/'+theme[1]+'.webp';window.dispatchEvent(new Event('choice'))
  preview()
 }
 all('[data-mi-mode]').forEach(b=>b.onclick=()=>chooseMoment(b.dataset.miMode))
 all('[data-mi-sk]').forEach((b,i)=>b.onclick=()=>{cancelAnimationFrame(motion);curr=i;paint()})
 all('.mi-studio input:not(#miReach)').forEach(el=>el.addEventListener('input',()=>{presets[curr].w=+q('W').value;presets[curr].d=+q('D').value;paint()}))
 const photo=document.querySelector('#order .result-pic')
 const picked=document.createElement('span')
 picked.id='miPickedTime'
 photo.prepend(picked)
 const check=document.querySelector('.breakfast .wishes')
 const title=document.createElement('p')
 title.className='mi-check-label'
 title.textContent='Что проверить на замере?'
 check.before(title)

 // Hour wheel. A slide across the image or a turn along the rim selects a use for the island.
 const clamp=x=>Math.max(0,Math.min(x,1))
 const ease=v=>{const x=clamp(v);return x*x*(3-2*x)}
 const modes=['sit','cook','storage']
 const clock=q('Clock'),cover=q('Cover'),frame=document.querySelector('.mi-frame')
 const movie=document.querySelector('.mi-movie'),camera=document.querySelector('.mi-camera')
 const label=q('Stamp'),action=q('StampText'),recipe=q('Cook'),evening=q('Evening')
 const mobile=matchMedia('(max-width:840px)')
 let press=null,stage=null,raf=0
 const stills=['Main','Food','Store'].map(q)
 const changeTime=index=>chooseMoment(modes[Math.min(2,Math.max(0,index))])
 clock.addEventListener('keydown',e=>{
  const current=modes.indexOf(modeNow())
  const n=({Home:0,End:2,ArrowRight:current+1,ArrowLeft:current-1,ArrowDown:current+1,ArrowUp:current-1})[e.key]
  if(n!==undefined){e.preventDefault();changeTime(n)}
 })
 function readDial(e){
  const area=q('Arc').getBoundingClientRect()
  const x=e.clientX-area.left-area.width/2,y=e.clientY-area.top-area.height/2
  const degrees=(mobile.matches?Math.atan2(x,-y):Math.atan2(y,-x))*180/Math.PI
  return {index:clamp((degrees+59)/118)*2,onRim:(mobile.matches?y:x)<0&&Math.hypot(x,y)>area.width*.37}
 }
 function dragTime(e){
  if(!press||e.pointerId!==press.id)return
  const dx=(e.clientX-press.x)/clock.clientWidth
  if(!press.rim&&Math.abs(dx)<.019&&!press.moved)return
  press.moved=true
  const t=press.rim?readDial(e).index:clamp((press.initial+dx*3.1)/2)*2
  press.time=t
  cover.classList.add('mi-scrub')
  cover.style.setProperty('--sun',((mobile.matches?1:-1)*59*(t-1))+'deg')
  q('Track').style.strokeDashoffset=100-(t*59+31)*100/180
  // Keep the architecture sharp between lighting states, with a short dissolve.
  stills[0].style.opacity=1
  stills[1].style.opacity=ease((t-.30)/.40)
  stills[2].style.opacity=ease((t-1.30)/.40)
  cover.dataset.light=modes[Math.round(t)]
  for(const item of all('.mi-times button'))item.setAttribute('aria-pressed',String(item.dataset.miMode===modes[Math.round(t)]))
 }
 clock.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||camera.classList.contains('mi-away')&&cover.inert)return
  const {onRim}=readDial(e)
  press={id:e.pointerId,x:e.clientX,initial:modes.indexOf(modeNow()),rim:onRim}
  clock.setPointerCapture(e.pointerId)
  if(onRim)dragTime(e)
 })
 clock.addEventListener('pointermove',dragTime)
 function finishTime(e){
  if(!press||press.id!==e.pointerId)return
  const {initial,time,moved}=press
  press=null
  cover.classList.remove('mi-scrub')
  cover.style.removeProperty('--sun')
  q('Track').style.removeProperty('stroke-dashoffset')
  stills.forEach(el=>el.style.removeProperty('opacity'))
  if(e.type==='pointerup'){
   if(moved)changeTime(Math.round(time))
   else changeTime((initial+1)%3)
  }else if(moved)changeTime(initial)
 }
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])clock.addEventListener(evt,finishTime)

 // The pinned camera is decorative. All text, sliders, links and buttons stay in document order.
 const minHeight=matchMedia('(min-height:570px)')
 function measureMovie(){
  if(raf)cancelAnimationFrame(raf)
  raf=0
  stage=null
  movie.classList.toggle('mi-film',!reduced.matches&&minHeight.matches)
  camera.classList.remove('mi-away')
  cover.inert=false
  for(const property of ['--photo-w','--photo-h','--shiftx','--shifty','--border','--head','--back','--in','--one','--two','--three','--cue','--reveal','--leave'])camera.style.removeProperty(property)
  if(!movie.classList.contains('mi-film'))return
  const small=mobile.matches,a=camera.getBoundingClientRect(),b=frame.getBoundingClientRect()
  const H=a.height,W=a.width
  const relative=el=>el.getBoundingClientRect().top-movie.getBoundingClientRect().top
  const naturalBottom=relative(document.querySelector('.mi-plan-link'))+document.querySelector('.mi-plan-link').clientHeight
  if(naturalBottom>H+20){movie.classList.remove('mi-film');return}
  const shotHeight=small?Math.min(H*.37,W*.78):H
  const shotWidth=small?W:W*(W>1120?.54:.49)
  stage={H,W,small,shotWidth,shotHeight,x:b.left-a.left,y:b.top-a.top,w:b.width,h:b.height,
   first:relative(q('Diary')),second:relative(recipe),third:relative(evening),last:relative(q('Diary'))+document.querySelector('.mi-pages').offsetHeight}
  drawMovie()
 }
 function drawMovie(){
  raf=0
  if(!stage)return
  const {H,W,small,shotHeight,shotWidth,x,y,w,h,first,second,third,last}=stage
  const top=-movie.getBoundingClientRect().top
  const t=Math.max(0,top/H)
  if(t>last/H+.1){if(!cover.inert){cover.inert=true;camera.classList.add('mi-away')}return}
  const expand=ease(t/(small?.4:.52)),open=ease((t-(small?.42:.54))/(small?.58:.62))
  const target=small?(H+shotHeight)*.5:H*.50
  const chapter=top+target
  const dissolve=H*(small?.13:.16)
  const midday=ease((chapter-second+dissolve*.5)/dissolve)
  const night=ease((chapter-third+dissolve*.5)/dissolve)
  const hold=first-H
  const reveal=ease((top-hold-H*.08)/(H*.38))
  const exit=1-ease(t/(small?.176:.21))
  const props={
   '--head':exit,'--leave':-W*.064*(1-exit)+'px',
   '--photo-w':w+(W-w)*expand+(shotWidth-W)*open+'px',
   '--photo-h':h+(H-h)*expand+(shotHeight-H)*open+'px',
   '--border':(small?w:h)*.5*(1-expand)+'px',
   '--shiftx':-x*expand+(W-shotWidth)*open+'px','--shifty':-y*expand+'px',
   '--in':1+.059*expand-.036*open+.032*clamp((chapter-first)/(third-first)),
   '--one':reveal,'--two':midday,'--three':night,'--cue':ease((t-.28)/.17)*(1-reveal),
   '--reveal':evening.classList.contains('is-open')&&night>.8?1:0,'--back':1-open
  }
  camera.classList.toggle('mi-away',t>.001)
  if(cover.inert!==(t>.25))cover.inert=t>.25
  if(t<1.24){
   const current=modeNow()
   const hour=current==='cook'?'17:30':current==='storage'?'21:00':'08:30'
   if(label.textContent!==hour){
    label.textContent=hour
    action.textContent=current==='cook'?'Готовим':current==='storage'?'После ужина':'Завтрак'
   }
  }
  for(const [key,value] of Object.entries(props))camera.style.setProperty(key,String(value))
 }
 function requestMovie(){
  if(stage&&!raf)raf=requestAnimationFrame(drawMovie)
 }
 addEventListener('scroll',requestMovie,{passive:true})
 let pageWidth=innerWidth,layoutH=innerHeight,resizeFrame=0
 function resized(force){
  if(!force&&mobile.matches&&pageWidth===innerWidth&&Math.abs(layoutH-innerHeight)<134)return
  if(resizeFrame)cancelAnimationFrame(resizeFrame)
  pageWidth=innerWidth;layoutH=innerHeight
  resizeFrame=requestAnimationFrame(measureMovie)
 }
 addEventListener('resize',()=>resized(false))
 reduced.addEventListener('change',()=>resized(true))
 minHeight.addEventListener('change',()=>resized(true))
 paint()
 measureMovie()
 document.fonts.ready.then(measureMovie)


 // Same room dimensions and scenario in the page preview and the downloadable sheet.
 window.miyaSheet=function(plan){
  const count=q('Both').checked?2:1,mode=modeNow()
  const W=+q('RoomW').value,H=+q('RoomD').value
  if(plan.height!==566)plan.height=566
  const ctx=plan.getContext('2d')
  const box=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  const circle=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  const line=(x,y,xx,yy,color,width=1)=>{
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke()
  }
  const write=(text,x,y,color,size,face='Manrope',weight='560',max=530)=>{
   ctx.fillStyle=color;ctx.font=weight+' '+size+'px '+face+', sans-serif';ctx.textAlign='center';ctx.fillText(text,x,y,max)
  }
  const brown='#512226',dark='#4f2e21',cream='#fff5e3',jade='#185347',red='#972b1d',shadow='#411a0f36'
  const unit=Math.min((count===2?478:664)/W,328/H)
  const label=[]
  ctx.save()
  box(0,0,1200,566,'#f8f1e4')
  if(count===2)line(600,33,600,528,'#c7af91',1)
  presets.forEach(({w,d},i)=>{
   if(count===1&&i!==curr)return
   const c=count===1?600:300+600*i
   const space=(H-60-d)/2,right=(W-w)/2,depth=space-claim()
   const inset=claim(),reach=Math.min(space,inset)
   const seat=mode==='sit',cook=mode==='cook',store=mode==='storage'&&drawer
   const paired=seat&&i===1&&!!window.choice['Остров 2 · одновременно']
   const outcome=seat?'За стульями':store?'До ящика':'До кухни'
   const short=depth<0,kind=short?red:jade
   const gapText=short?'Не хватает '+num(-depth)+' см':outcome+' '+num(depth)+' см'
   label.push('Остров '+(i+1)+', '+w+' на '+d+' см. '+gapText)
   write('Остров '+(i+1)+'   ·   '+w+' × '+d+' см',c,57,brown,38,'Brygada','510')
   ctx.save()
   ctx.translate(c-W*unit/2,80+(328-H*unit)/2)
   ctx.scale(unit,unit)
   const ix=right,iy=60+space,C=W/2,base=iy+d
   const a=seat?base+reach:60,b=seat?H:iy-reach
   box(4,6,W,H,shadow)
   box(0,0,W,H,'#c9a580')
   ctx.save()
   ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip()
   ctx.save();ctx.translate(C,H/2);ctx.rotate(-.64)
   const length=W+H
   for(let j=-Math.ceil(length/32);j<length/32;j++){
    box(32*j,-length,31,length*2,['#edcfab','#eac5a0','#f0d7b6','#e6bf9a'][(j+1000)%4])
    line(32*j+8,-length,32*j+8,length,'#79441d16',.9)
    for(let k=-3;k<=3;k++)box(32*j,k*148+(j%2)*73,32,1,'#cda37b')
   }
   ctx.restore()
   box(0,0,W,67,shadow);box(0,0,W,60,'#86644b')
   for(let j=58;j<W;j+=58)box(j,0,1.3,60,'#b8997a')
   box(15,9,52,43,'#382724')
   for(const x of [30,51])for(const y of [20,39]){circle(x,y,7,'#967957');circle(x,y,5.3,'#382724')}
   box(W-84,8,66,42,'#584134');box(W-81,10,60,37,'#d7c0a3')
   box(W-54,5,4,22,'#745643')
   if(b>a)box(ix,a,w,b-a,'#25766965')
   if(short)box(ix,seat?H-10:60,w,10,red)
   if(store||paired){
    const reach=paired?45:Math.min(space,inset)
    if(paired)box(ix,60,w,space-45,'#25766965')
    box(C-39,iy-reach,78,reach,'#714422')
    if(reach>6)box(C-36,iy-reach+3,72,reach-6,'#d69451')
    for(const x of [C-17,C+17]){circle(x,iy-reach+22,15,cream);circle(x,iy-reach+22,11,'#ebdcc9')}
   }
   if(seat)for(const x of seatCenters(C,w)){
    const y=base+reach-22
    circle(x+3,y+4,21,shadow);circle(x,y,21,'#784421');circle(x,y,18,'#c27838')
    ctx.beginPath();ctx.arc(x,y,19,.1*Math.PI,.9*Math.PI);ctx.strokeStyle='#5e3320';ctx.lineWidth=3.4;ctx.stroke()
   }
   box(ix+5,iy+7,w,d,shadow);box(ix,iy,w,d,'#9b7955');box(ix+1.5,iy+1.5,w-3,d-3,'#fff5dc')
   if(seat)for(const x of seatCenters(C,w)){
    circle(x,base-22,15,'#b99973');circle(x,base-22,13,'#fffefa');circle(x,base-22,9,'#ebdcca')
    circle(x+14,base-40,6,'#75401d')
   }
   if(cook){
    box(ix+11,iy+d*.22,41,31,'#af7642')
    for(let j=0;j<3;j++)circle(ix+20+j*10,iy+d*.22+11+(j%2)*8,5.2,'#ac3b21')
    circle(ix+w*.77,iy+d*.5,14,'#efe0c4');circle(ix+w*.77,iy+d*.5,10,'#636d3d')
   }
   if(b>a)for(const [x,y,xx,yy] of [[C,a,C,b],[C-7,a,C+7,a],[C-7,b,C+7,b]])line(x,y,xx,yy,kind,2.1)
   ctx.restore()
   ctx.lineWidth=2;ctx.strokeStyle='#6c4a34';ctx.strokeRect(0,0,W,H)
   ctx.restore()
   write(gapText,c,469,kind,37,'Manrope','660')
   write(paired?'До ящика '+num(space-45)+' см':'По бокам по '+num(right)+' см',c,516,dark,31,'Manrope','510')
  })
  ctx.restore()
  plan.setAttribute('aria-label',label.join('. '))
 }
})()
