(()=>{
 const q=id=>document.getElementById('mi'+id)
 const all=s=>[...document.querySelectorAll('.mi '+s)]
 const presets=[{w:160,d:80,mode:'sit'},{w:120,d:65,mode:'sit'}]
 let curr=0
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
  if(mode==='sit')for(const x of [C-w*.254,C+w*.254]){
   const y=bottom+reach-22
   s+=arc(x+4,y+4,21,'#341d0b32')+arc(x,y,21,'url(#miSeat)','#683516',1.3)+arc(x,y,18,'none','#ffc974',.9)
   s+=`<path d="M${x-19} ${y+6} q19 28 38 0" fill="none" stroke="#5b2b15" stroke-linecap="round" stroke-width="4"/>`
  }
  s+='</g>'
  s+=rect(ix+6,iy+7,w,d,'#4021112a',6)+rect(ix+2,iy+4,w,d,'#49211563',6)
  s+=rect(ix,iy+2,w,d,'url(#miGrain)',5)+rect(ix,iy,w,d,'url(#miStone)',5,'stroke="#7a5539" stroke-width=".8"')
  s+=rect(ix+1,iy+1,w-2,d-2,'none',4,'stroke="#fff9ee" stroke-width="1.5"')
  if(mode==='sit')for(const x of [C-w*.25,C+w*.25]){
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
 const timeThemes={sit:['Сесть вдвоём','story'],cook:['Готовить','cooking'],storage:['Убрать посуду','dusk']}
 q('Ticks').innerHTML=Array.from({length:61},(_,i)=>'<path transform="rotate('+(i*3-90)+' 250 250)" d="M0 250h'+(i%10===0?17:i%5===0?11:5)+'"/>').join('')
 function updateStory(v){
  q('Cover').dataset.light=v.mode
  const picker=document.getElementById('miPickedTime')
  if(picker)picker.textContent={sit:'08:30',cook:'17:30',storage:'21:00'}[v.mode]
  ;['Main','Food','Store'].forEach((el,i)=>q(el).setAttribute('aria-hidden',v.mode!==Object.keys(timeThemes)[i]))
  q('Length').value=v.w
  q('LengthVal').value=v.w+' см'
  q('Person').value='По '+num(v.w*.5)+' см'
  q('Diary').style.setProperty('--edge',(v.w/220*100)+'%')
  q('Counter').value=v.d
  q('CounterVal').value=v.d+' см'
  q('Free').textContent=num(gap())+' см'
  q('Proof').textContent='Кухня '+q('RoomW').value+' × '+q('RoomD').value+' см, глубина ряда 60 см. Остров по центру.'
 }
 function chooseMoment(mode){
  cancelAnimationFrame(motion)
  drawer=true
  for(const item of presets)item.mode=mode
  paint()
 }
 all('[data-mi-go]').forEach(a=>a.onclick=()=>chooseMoment(a.dataset.miGo))
 q('Length').addEventListener('input',()=>{
  presets[curr].w=+q('Length').value
  chooseMoment('sit')
 })
 q('Counter').addEventListener('input',()=>{
  presets[curr].d=+q('Counter').value
  chooseMoment('cook')
 })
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
 paint()
})()
