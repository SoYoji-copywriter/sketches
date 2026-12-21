const assets=['guests','bench'].map(name=>loadPicture('img/'+name+'.webp'))
let pose='lie',chosen=false,locked=false,tone='dark',style='',extra=new Set(),guests,plank,ready=false
const bench=$('#bench'),height=$('#height')
const labels={sides:'полки с трёх сторон',ceiling:'панно из спилов',stove:'рельефная отделка вокруг печи',water:'душ в парной',broom:'доступ для парения веником'}
const kind={light:'Светлая классика',dark:'В стиле «Леший»'}
const sitting=()=>pose==='sit'
const setScale=()=>Math.min(1,244/Math.max(+bench.value,+height.value))
function stats(){
 const length=+bench.value,tall=+height.value,rest=length-tall,part=length/3
 return {length,tall,rest,part,am:sitting()?Math.round(part*10)/10:Math.abs(rest),verb:sitting()?'на каждого, если разделить длину поровну':rest===0?'впритык, без запаса':rest>0?'остаётся по длине':'не хватает, чтобы лечь в полный рост'}
}
function scene(page,compact=false){
 if(!ready)return
 const {length,tall,rest}=stats(),sit=sitting()
 const W=1380,H=sit?950:718
 const c=ctxFit(page,W,H)
 const m=Math.min(W*.882/Math.max(length,sit?165:tall),sit?4.95:5.74),L=length*m,start=(W-L)/2
 const bodyY=H-(compact?66:76)-68*m
 c.save();c.translate(W/2,bodyY);c.scale(m,m)
 const shade=(x,y,r,d,alpha)=>{
  c.save();c.translate(x,y);c.scale(r,d);const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(61,27,10,'+alpha+')');g.addColorStop(1,'#37130600');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 shade(1,66,length*.56,6,.22)
 // Orthographic timber lengths. Only the continuous centre boards repeat.
 const k=plank.naturalWidth/216,full=plank.naturalHeight/k
 const put=(sx,wd,dx,dw=wd)=>c.drawImage(plank,(sx+8)*k,0,k*wd,plank.naturalHeight,dx,-23.6,dw,full)
 const wing=30
 put(-3,wing+3,-length/2-3)
 put(200-wing,wing+3,length/2-wing)
 put(30,140,-length/2+wing-.22,length-2*wing+.44)
 if(!sit){
  shade(0,.1,Math.min(length,tall)*.52,5.1,.64)
  const q=tall/1198
  c.drawImage(guests,27,1023,1212,222,-tall/2-6*q,-210*q,1212*q,222*q)
 }else if(length<176){
  for(let i=0;i<3;i++){
   const off=(i-1)*length/3
   shade(off,1,length/6,6,.45)
   fill(c,off-length/6+.9,-5,length/3-1.8,11,'#edd0a0')
   fill(c,off-length/6+.9,3,length/3-1.8,3,'#9b642d')
   line(c,off,-32,off,-7,'#795134',.5)
   word(c,(Math.round(length/3*10)/10).toLocaleString('ru-RU')+' см',off,-42,10.5,'#602f1c',540,'center',length/3-2)
  }
 }else{
  const people=[[17,422,0],[449,359,0],[835,407,0]]
  for(const [j,[x,w]] of people.entries()){
   const pos=(j-1)*length/3
   const q=.148
   shade(pos,2.4,23,4,.5)
   shade(pos,60.5,19,3.8,.47)
   c.drawImage(guests,x,0,w,957,pos-w*q/2,61.1-936*q,w*q,957*q)
  }
 }
 c.restore()
 const y=H-(compact?30:37),col=rest<0&&!sit?'#a43418':'#6f3a1c'
 if(rest<0&&!sit){
  const over=(tall-length)*m/2
  c.fillStyle='#b231132e';for(const x of [start-over,start+L])c.fillRect(x,bodyY-175,over,y-bodyY+175)
 }
 line(c,start,y,start+L,y,col,3)
 for(let j=0;j<=(sit?3:1);j++){
  const x=start+L*j/(sit?3:1)
  line(c,x,y-18,x,y+18,col,4)
 }
}
function drawBoth(){
 scene($('#scene'));scene($('#receipt'),true)
}
const artReady=Promise.all(assets).then(pics=>{[guests,plank]=pics;ready=true;drawBoth()}).catch(()=>{$('#scene').hidden=true;$('#receipt').hidden=true})
function fit(){
 const {length,tall,rest,am,verb}=stats()
 setButtons('[data-pose]',b=>b.dataset.pose===pose)
 $('#bodySize').hidden=sitting()
 for(const input of [bench,height]){
  const n=+input.value
  input.style.setProperty('--pos',(n-input.min)/(input.max-input.min)*100+'%')
  input.setAttribute('aria-valuetext',n+' см')
 }
 $('#blabel').textContent=length+' см';$('#hlabel').textContent=tall+' см'
 $('#benchNumber').textContent='Полок '+length+' см'
 $('#answer').textContent=(sitting()&&length%3?'≈ ':'')+am.toLocaleString('ru-RU')+' см'
 $('#verdict').textContent=verb
 $('.answer').classList.toggle('loss',!sitting()&&rest<=0)
 $('#scaleInfo').textContent=sitting()&&length<176?'На схеме три равных места. Для такой длины обсудите с мастером посадку и угловой вариант.':(chosen?'Эскиз для обсуждения. ':'Показаны примерные размеры. ')+(sitting()?'Положение людей условное. Ширину мест и проход лучше обсудить с мастером.':'Сравниваем только длину. Глубину и проход мастер проверит отдельно.')
 $('#scene').setAttribute('aria-label',(sitting()?'Три равных места. ':'Вид сбоку, рост '+tall+' см. ')+'Полок '+length+' см. '+$('#answer').textContent+' '+verb)
 $('#agree').setAttribute('aria-pressed',locked)
 $('#agree').textContent=locked?'В запросе ✓':'Добавить размеры'
 drawBoth()
 refresh()
}
bind('[data-pose]',b=>{
 const change=pose!==b.dataset.pose
 pose=b.dataset.pose;interacted=true
 if(change&&!motion.matches)$('#scene').animate([{opacity:.23,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
 fit()
})
bench.oninput=height.oninput=()=>{chosen=locked=true;fit()}
$('#restart').onclick=()=>{bench.value=200;height.value=178;chosen=locked=false;fit()}
$('#agree').onclick=()=>{locked=!locked;fit()}


let interacted=false
let lit=true,chosenLight=true
const pull=$('#pull'),stage=$('#style'),selectLook=$('#include')
function sceneFile(){
 return 'img/lumen/'+(style==='light'?'honey':'char')+'-'+(chosenLight?'on':'off')+'.webp'
}
function setWood(next){
 tone=next
 setButtons('[data-wood]',b=>b.dataset.wood===tone)
 $('#seeAll').dataset.image='lumen/'+(tone==='light'?'honey':'char')+'-'+(lit?'on':'off')
 $('#seeAll').dataset.caption='Визуализация · '+kind[tone]+(lit?' · со скрытой подсветкой':' · без подсветки')
 stage.dataset.tone=tone;stage.dataset.lit=lit?'on':'off'
 pull.setAttribute('aria-pressed',String(lit))
 $('.lampViews').setAttribute('aria-label','Визуализация. '+kind[tone]+(lit?', свет включён':', свет выключен'))
 $('#woodinfo').textContent=lit?'Скрытая подсветка включена':'Без скрытой подсветки'
 const saved=style===tone&&chosenLight===lit
 selectLook.setAttribute('aria-pressed',String(saved))
 selectLook.textContent=saved?'Убрать из запроса':style?'Заменить отделку':'Выбрать эту отделку'
}
bind('[data-wood]',b=>setWood(b.dataset.wood))
selectLook.onclick=()=>{
 const remove=style===tone&&chosenLight===lit
 style=remove?'':tone;chosenLight=lit
 setWood(tone);refresh()
}
let cord=null,lastSwitch=-1e4
function switchLight(){
 lit=!lit;setWood(tone)
 if(motion.matches)return
 const rope=$('.rope')
 rope.getAnimations().forEach(x=>x.cancel())
 rope.animate([{translate:'0 '+(Math.max(cord?.travel||0,17))+'px'},{translate:'0 -7px',rotate:'1deg',offset:.4},{translate:'0 3px',rotate:'-1.6deg',offset:.68},{translate:'0 0',rotate:'0deg'}],{duration:544,easing:'ease-out'})
}
pull.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 pull.setPointerCapture(e.pointerId)
 cord={start:e.clientY,travel:0}
}
pull.onpointermove=e=>{
 if(!cord||!e.isPrimary)return
 cord.travel=54*(1-Math.exp(-Math.max(0,e.clientY-cord.start)/54))
 if(!motion.matches)pull.style.setProperty('--drop',cord.travel+'px')
}
pull.onpointerup=e=>{
 if(!cord||!e.isPrimary)return
 if(cord.travel>=6){lastSwitch=performance.now();switchLight()}
 cord=null;pull.style.setProperty('--drop','0px')
}
pull.onpointercancel=()=>{cord=null;pull.style.setProperty('--drop','0px')}
pull.onclick=e=>{if(!e.detail||performance.now()-lastSwitch>310)switchLight()}
const examples=[
 ['stone','Рельеф за печью','Свет скользит вдоль стены и подчёркивает выступы камня. В парной «Леший» за печью получился самый светлый угол.'],
 ['wood','Потолок из спилов','Внутри рамы плотно собраны спилы разного диаметра. Свет идёт по краю панно. Его хорошо видно с полка.'],
 ['par','По трём сторонам','В этой парной полки огибают комнату с трёх сторон. Посередине остаётся проход от двери.'],
 ['honey','Место для веника','Нижняя ступень идёт вдоль верхнего полка. Если любите париться с веником, покажите мастеру на фото, с какой стороны удобнее подойти.'],
 ['shower','Душ в парной','Здесь душ напротив полков, слева от двери. Чтобы совместить две зоны, обсудите с мастером место для печи, отвод воды и просушку.']
]
let current=0
function job(i){
 current=(i+examples.length)%examples.length
 const [pic,title,copy]=examples[current]
 const actual=$('#actual')
 actual.dataset.image=pic;actual.dataset.caption=title+' · Банный Мастер'
 replaceFrame($('#realPhoto'),'img/'+pic+'.webp',title)
 $('#current').textContent='0'+(current+1)
 $('#focusTitle').textContent=title;$('#focusText').textContent=copy
 setButtons('[data-detail]',b=>Number(b.dataset.detail)===current)
 all('#fromJob button').forEach((el,n)=>el.hidden=n!==current)
}
function added(){
 const pick=$('#picked')
 pick.replaceChildren()
 const list=all('#fromJob [data-option]')
 list.forEach((b,n)=>{
  const checked=extra.has(b.dataset.option)
  all('[data-detail]')[n].classList.toggle('picked',checked)
  if(!checked)return
  const tag=document.createElement('button')
  tag.textContent=b.textContent+' ×';tag.setAttribute('aria-label','Убрать из запроса. '+b.textContent)
  tag.onclick=()=>{b.click();$('[data-detail="'+n+'"]').focus({preventScroll:true})}
  pick.append(tag)
 })
 $('#selection span').textContent=pick.children.length?'В запросе':'Детали можно пропустить'
}
bind('[data-detail]',b=>job(Number(b.dataset.detail)))
$('#previous').onclick=()=>job(current-1)
$('#next').onclick=()=>job(current+1)
job(0)
;(()=>{
 // Low-resolution animated density field above the water, paused outside the viewport.
 const canvas=$('#mist'),cx=canvas.getContext('2d',{alpha:true})
 if(!cx)return
 const w=canvas.width,h=canvas.height,frame=cx.createImageData(w,h),pixels=frame.data
 const noise=Float32Array.from({length:65536},()=>Math.random()-.5)
 function cloud(x,y){
  let j=Math.floor(x),k=Math.floor(y),r=x-j,s=y-k
  r*=r*(3-2*r);s*=s*(3-2*s)
  const a=((k&255)<<8),b=(((k+1)&255)<<8),c=j&255,d=(j+1)&255
  return lerp(lerp(noise[a+c],noise[a+d],r),lerp(noise[b+c],noise[b+d],r),s)
 }
 let live=false,stamp=0,timer
 function billow(ms){
  if(!live||motion.matches||document.hidden)return
  if(ms-stamp>54){
   stamp=ms
   let idx=0,t=ms*.00029
   for(let j=0;j<h;j++){
    const y=1-j/h,f=1.6*t+y*4,v=(.09+.29*y),weight=Math.sin(Math.PI*y)**.72*(1-y*.68)
    for(let i=0;i<w;i++){
     const x=i/w-.5-.21*Math.sin(y*5-t*2)*y
     const n=cloud(x*4+t*.6,f)+.4*cloud(x*7,f*2.15-t)
     const c=(x+n*.277)/v
     const ripple=cloud(c*2.1,f*.75)+.26*cloud(c*5.7,f+y*8)
     pixels[idx++]=255;pixels[idx++]=249;pixels[idx++]=233
     pixels[idx++]=110*weight*Math.max(0,1-c*c)*Math.max(0,.39+ripple)
    }
   }
   cx.putImageData(frame,0,0)
  }
  timer=requestAnimationFrame(billow)
 }
 function update(){
  cancelAnimationFrame(timer)
  if(!motion.matches&&live&&!document.hidden)timer=requestAnimationFrame(billow)
  else cx.clearRect(0,0,w,h)
 }
 new IntersectionObserver(([e])=>{live=e.isIntersecting;update()}).observe(canvas)
 document.addEventListener('visibilitychange',update);motion.addEventListener('change',update)
})()

bind('[data-option]',b=>{
 const k=b.dataset.option
 extra.has(k)?extra.delete(k):extra.add(k)
 b.setAttribute('aria-pressed',extra.has(k))
 refresh()
})
all('[data-option]').forEach(b=>b.setAttribute('aria-pressed','false'))

all('.fields input').forEach(el=>{
 el.onfocus=()=>{$('#box').dataset.read=el.id}
 el.onblur=()=>{delete $('#box').dataset.read}
})
function room(){
 const lengths=['depth','width','ceiling'].map(id=>{
  const e=$('#'+id),v=e.valueAsNumber,ok=!e.validity.badInput&&(!e.value||e.checkValidity()&&Number.isInteger(v))
  e.setAttribute('aria-invalid',!ok)
  return ok?v||null:null
 })
 const [a,b,h]=lengths
 const bad=!!$('.fields [aria-invalid=true]')
 let msg=bad?'Укажите целое число сантиметров от 1 до 9999. Некорректное значение в запрос не попадёт.':''
 const tooShort=!!(a&&b&&Math.max(a,b)<+bench.value)
 if(tooShort&&!bad)msg='Обе стены короче '+(locked?'выбранного полка':'полка из примера')+'. '+(locked?'Добавили вопрос о компоновке.':'Можно изменить длину в примерке.')
 $('#hint').textContent=msg||'Полок '+bench.value+' см показан условно. Отступы и проходы уточнит мастер.'
 $('#hint').classList.toggle('warn',!!msg)
 const pa=cap((a||250)/(b||230),.64,1.66)
 const u=162*Math.sqrt(pa),v=162/Math.sqrt(pa)
 const high=cap(163*(h||220)/Math.sqrt((a||250)*(b||230)),104,228)
 const z=(x,y,j)=>[320+(v-u)/2+x*u-y*v,264-(u+v)*.19+(x*u+y*v)*.38-j*high+high*.35]
 function line(points,css='',close=false){return '<path d="M'+points.map(t=>z(...t).join(' ')).join('L')+(close?'Z':'')+'" class="'+css+'"/>'}
 function label(x,y,j,s,active,angle){
  const [X,Y]=z(x,y,j)
  return '<text transform="translate('+X+' '+Y+') rotate('+angle+')" class="'+(active?'active':'')+'">'+s+'</text>'
 }
 const wall1=[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],wall2=[[0,0,1],[1,0,1],[1,0,0],[0,0,0]]
 let svg=line(wall1,'facea',true)+line(wall2,'faceb',true)+line([[0,0,0],[1,0,0],[1,1,0],[0,1,0]],'floor',true)
 for(let n=1;n<9;n++){
  let t=n/9
  svg+=line([[0,1,t],[0,0,t],[1,0,t]],'grainLine')+line([[t,0,0],[t,1,0]],'grainLine')
 }
 svg+=line([[0,1,1],[1,1,1],[1,0,1]],'dash')+line([[1,1,1],[1,1,0]],'dash')
 svg+=line([[0,0,0],[0,0,1]],'axisH')
 svg+=line([[0,1.08,0],[0,1.18,0],[0,1.13,0],[1,1.13,0],[1,1.08,0],[1,1.18,0]],'dim')
 svg+=line([[1.08,0,0],[1.18,0,0],[1.13,0,0],[1.13,1,0],[1.08,1,0],[1.18,1,0]],'dim')
 svg+=line([[1.17,0,1],[1.17,0,0]],'dim')
 svg+=label(.61,1.32,0,a?a+' см':'Длина',a,20.8)+label(1.34,.57,0,b?b+' см':'Ширина',b,-20.8)+label(1.35,0,.62,h?h+' см':'Высота',h,-90)
 $('#box').classList.toggle('tinted',style==='dark')
 if(!tooShort){
  const across=a?+bench.value<=a:!(b&&+bench.value<=b)
  const size=cap(+bench.value/(across?a||250:b||230),.18,1)
  const trace=(pts,c)=>line(pts.map(([u,v,z])=>across?[u,v,z]:[v,u,z]),c,true)
  const end=.025+.95*size
  svg+=trace([[.025,.027,.297],[end,.027,.297],[end,.027,.447],[.025,.027,.447]],'benchEdge')
  if(style&&chosenLight)svg+=trace([[.025,.026,.284],[end,.026,.284],[end,.026,.303],[.025,.026,.303]],'bronze')
  for(const x of [.041,end-.047])svg+=trace([[x,.197,.025],[x+.037,.197,.025],[x+.037,.197,.22],[x,.197,.22]],'benchEdge')
  svg+=trace([[end,.022,.261],[end,.245,.261],[end,.245,.19],[end,.022,.19]],'benchEdge')
  svg+=trace([[.025,.245,.26],[end,.245,.26],[end,.245,.19],[.025,.245,.19]],'benchEdge')
  for(let j=0;j<4;j++){
   const t=.022+.056*j
   svg+=trace([[.025,t,.265],[end,t,.265],[end,t+.054,.265],[.025,t+.054,.265]],'benchTop')
  }
 }

 $('#box').innerHTML=svg
 $('#box').setAttribute('aria-label','Схема замеров. '+lengths.map((v,i)=>['Длина','ширина','высота'][i]+(v?' '+v+' см':' без замера')).join(', '))
 return {lengths,tooShort}
}
const value=s=>$(s).value.trim().replace(/\s+/g,' ')
function summary(){
 const {length,tall,verb,am}=stats(),{lengths,tooShort}=room()
 const named=lengths.map((q,i)=>q?['длина','ширина','высота'][i]+' '+q+' см':'').filter(Boolean)
 const intro=!locked&&(interacted||chosen)?(sitting()?'Планируем сидеть втроём.':'Хочу лежать в полный рост.'):null
 return ['Здравствуйте! Хочу обсудить отделку парной.',value('#where')?'Объект ('+value('#where')+').':'',named.length?'Размеры помещения ('+named.join(', ')+').':'',
 intro,locked?((chosen?'Планирую полок длиной ':'Для примера взял полок длиной ')+length+' см'+(sitting()?'. По '+am.toLocaleString('ru-RU')+' см на человека.':'. Рост '+tall+' см. '+(am?am+' см '+verb+'.':'Запаса по длине нет.'))):'',
 locked&&tooShort?'Обе стены короче полка. Какую компоновку предложите?':'',
 style?'Нравится '+(style==='dark'?'отделка в стиле «Леший»':'светлая отделка')+(chosenLight?' со скрытой подсветкой.':' без скрытой подсветки.'):'' ,
 extra.size?'Хочу обсудить '+[...extra].map(x=>labels[x]).join(', ')+'.':'',
 value('#wish'),'Что понадобится для предварительного расчёта?'].filter(Boolean).join('\n')
}
function refresh(){
 resetStatus()
 const v=stats()
 added();$('#sample').src=style?sceneFile():'img/par.webp'
 $('#sample').alt=style?kind[style]:'Полки с трёх сторон. Пример работы.'
 $('#what').textContent=(sitting()?'Втроём':'Лёжа')+' · '+v.length+' см'
 $('#tone').textContent=(locked?chosen?'Размеры в запросе. ':'Размеры для примера. ':'Примерка без замеров. ')+(style?kind[style]+(chosenLight?' · со скрытой подсветкой':' · без скрытой подсветки'):'Отделка пока не выбрана.')
 $('#request').textContent=summary()
}
all('.fields input,#where,#wish').forEach(el=>el.oninput=refresh)
setWood('dark');fit()
finish('Банный Мастер · Парная','#40251b',summary,async c=>{
 await artReady
 const jobs=all('#fromJob [data-option]').map((b,j)=>extra.has(b.dataset.option)?examples[j]:null).filter(Boolean)
 const photos=await Promise.all([loadPicture($('#sample').src),...jobs.map(it=>loadPicture('img/'+it[0]+'.webp'))])
 const {length,tall,am,verb}=stats()
 photo(c,photos[0],0,170,1600,688,.48,.51)
 word(c,style?'Визуализация · '+kind[style]+(chosenLight?' · скрытая подсветка':' · без подсветки'):'Пример отделки мастера · полки с трёх сторон',70,929,43,'#69371d',540)
 const tmp=document.createElement('canvas')
 if(ready){scene(tmp,true);scaled(c,tmp,55,991,853,452)}
 const x=963
 word(c,locked&&chosen?'Примерка полка':'Пример размера',x,1097,46,'#743f28')
 word(c,length+' см',x,1202,84,'#40251b',590)
 word(c,sitting()?'Втроём':'Лёжа · рост '+tall+' см',x,1300,42,'#40251b')
 word(c,am.toLocaleString('ru-RU')+' см '+verb,x,1363,34,'#40251b',510,'left',555)
 let y=1492
 if(jobs.length){
  word(c,'Детали из работ мастера',69,y+38,48,'#40251b')
  const gap=16,d=(1460-(jobs.length-1)*gap)/jobs.length
  jobs.forEach(([pic,title],idx)=>{
   const left=70+(d+gap)*idx
   photo(c,photos[idx+1],left,y+110,d,324,.5,pic==='wood'?.16:.53)
   word(c,title,left,y+484,32,'#743f28',530,'left',d-7)
  })
  y+=550
 }
 line(c,70,y,1530,y,'#b09a84')
 return y+12
})
