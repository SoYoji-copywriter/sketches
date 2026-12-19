const brand='Рум · Люберцы',tel='+7 977 872-00-12'
function writingPaper(height,paper,ink){
 const canvas=make('canvas')
 canvas.width=1080;canvas.height=height
 const g=canvas.getContext('2d')
 function block(x,y,w,h,bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}
 block(0,0,1080,height,paper)
 function label(str,x,y,style,color=ink,width=940,h=43){
  g.font=style;g.fillStyle=color
  let row=''
  for(const word of str.split(' ')){
   if(g.measureText(row+word).width>width&&row){g.fillText(row.trim(),x,y,width);row='';y+=h}
   row+=word+' '
  }
  g.fillText(row.trim(),x,y,width)
  return y
 }
 function image(el,x,y,w,h){
  if(!el?.naturalWidth)return
  const factor=Math.max(w/el.naturalWidth,h/el.naturalHeight)
  g.drawImage(el,(el.naturalWidth-w/factor)/2,(el.naturalHeight-h/factor)/2,w/factor,h/factor,x,y,w,h)
 }
 function save(name){
  canvas.toBlob(file=>{
   if(!file)return
   const link=make('a')
   link.href=URL.createObjectURL(file);link.download=name+'.jpg';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/jpeg',.94)
 }
 return {label,image,block,save,g}
}

const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
}
function refresh(){
 all('input[type=range][data-unit]').forEach(r=>{let field=$('#'+r.id+'Value');if(document.activeElement!==field)field.value=r.value})
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
all('input[type=range][data-unit]').forEach(r=>{
 const f=$('#'+r.id+'Value')
 f.title='От '+r.min+' до '+r.max+r.dataset.unit
 f.parentElement.style.setProperty('--bounds',JSON.stringify(f.title))
 f.onfocus=()=>f.select()
 f.oninput=()=>{
  const ok=/^\d+$/.test(f.value)&&+f.value>=+r.min&&+f.value<=+r.max
  if(ok){r.value=f.value;refresh()}
  f.setAttribute('aria-invalid',!ok)
 }
 f.onblur=()=>{f.value=r.value;f.removeAttribute('aria-invalid')}
 f.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape')f.blur()}
})
$('#note').oninput=refresh
all('dialog').forEach(d=>{$('.x',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>d.getBoundingClientRect().left&&e.clientX<d.getBoundingClientRect().right&&e.clientY>d.getBoundingClientRect().top&&e.clientY<d.getBoundingClientRect().bottom))d.close()})})
all('.view').forEach(b=>b.onclick=()=>{let img=$('img',b);$('#zoom img').src=img.src;$('#zoom img').alt=img.alt;$('#zoom p').textContent=img.alt;$('#zoom').showModal()})
all('.inquire').forEach(b=>b.onclick=()=>{refresh();$('#request').showModal();$('#request').scrollTop=0})
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText($('#text').value);ok=true}catch{$('#text').select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Текст скопирован ✓':'Выделите и скопируйте текст'
}
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((t,i)=>{
 const col=make('div',t);col.append(make('p',['Анна · Сайт\nКухня, 3 м','Сергей · ВК\nШкаф, 2 м','Лена · Чат\nТумба под ТВ','Иван · WhatsApp\nСпальня','Вера · Сайт\nШкаф в детскую'][i]));board.append(col)
})
function validate(x){
 const ok=/^[+()0-9 -]+$/.test(x.value)&&/^[78]?\d{10}$/.test(x.value.replace(/\D/g,''))
 x.setCustomValidity(ok?'':'Введите 10 цифр или 11 с семёркой или восьмёркой');x.oninput=()=>x.setCustomValidity('')
 return x.reportValidity()
}
function record(details){
 const c=board.firstElementChild;c.insertBefore(make('p',details+'\n'+$('#text').value+'\nЗадача · перезвонить'),$('p',c))
 $('dialog[open]').close();$('#crm').showModal();board.scrollLeft=0
}
$('#example').onsubmit=e=>{e.preventDefault();const f=e.target.elements;if(validate(f.phone))record(f.person.value+' · Сайт\n'+f.phone.value)}
let answers=[]
const qs=['Что хотите заказать?','Какие у вас размеры?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобен замер?','Как вас зовут?','Какой телефон указать для примера?']
const input=$('#answer')
function ask(){
 $('#question').textContent=qs[answers.length];$('#talk button').textContent=answers.length===6?'Посмотреть в демо':'Дальше'
 input.type=answers.length===6?'tel':'text';input.value='';input.setCustomValidity('');input.focus()
}
$('#chat').onclick=()=>{$('#bot').showModal();ask()}
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!input.value.trim()||answers.length===6&&!validate(input))return
 $('#thread').append(make('p',qs[answers.length]+'\n'+input.value));$('#thread').scrollTop=1e5;answers.push(input.value.trim())
 if(answers.length<7)return ask()
 record(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]);answers=[];$('#thread').replaceChildren()
}
const obstacles=all('main button,main a,main input,main p,main h2,main label,main small,main figcaption,footer a,header a')
let queued=false
function chatPos(){if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false;const r=$('#chat').getBoundingClientRect()
 $('#chat').classList.toggle('away',obstacles.some(el=>{if(el.closest('[inert]'))return false;let b=el.getBoundingClientRect();return b.right>r.left-3&&b.left<r.right&&b.bottom>r.top-4&&b.top<r.bottom+4}))
})}
addEventListener('scroll',chatPos,{passive:true});addEventListener('resize',chatPos);chatPos()

function group(sel,onChange,first=0){
 const items=all(sel)
 const select=i=>{items.forEach((b,j)=>press(b,j===i));onChange(i);refresh()}
 items.forEach((b,i)=>b.onclick=()=>select(i))
 items.forEach((b,i)=>press(b,i===first))
 return select
}
function toggles(sel){all(sel).forEach(b=>b.onclick=()=>{press(b,!active(b));refresh()})}
function here(s){$(s).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
function updateImage(img,n,alt){
 img.alt=alt
 if(img.getAttribute('src')===('img/'+n+'.webp'))return
 img.src='img/'+n+'.webp'
 if(!reduced)img.animate([{opacity:.3},{opacity:1}],{duration:420})
}
function choose(s){return all(s).filter(active).map(b=>b.dataset.title||b.textContent.trim())}
function download(lines){
 const file=make('a')
 file.download=brand+'.txt';file.href=URL.createObjectURL(new Blob(['\uFEFF',brand+'\n'+tel+'\n\n'+lines],{type:'text/plain;charset=utf-8'}))
 file.click();setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

function screenProgress(host,render){
 let id,prev
 const draw=()=>{id=0;const r=host.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)return
  const p=clamp(-r.top/Math.max(1,r.height-host.firstElementChild.offsetHeight))
  if(p!==prev){render(reduced?0:p);prev=p}}
 const frame=()=>{if(!id)id=requestAnimationFrame(draw)}
 const reset=()=>{prev=null;frame()}
 addEventListener('scroll',frame,{passive:true});addEventListener('resize',reset)
 new ResizeObserver(reset).observe(host);reset()
}
function replayable(host,action){
 const el=$(host)
 if(reduced)return
 const io=new IntersectionObserver(rows=>{
  for(const entry of rows)if(entry.isIntersecting){
   action(el)
   io.disconnect()
  }
 },{threshold:.18})
 io.observe(el)
}
function appear(){
 if(reduced||!('IntersectionObserver' in window))return
 const io=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){
  io.unobserve(r.target)
  if(r.boundingClientRect.top<innerHeight*.44)continue
  r.target.animate([{opacity:.3,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0px)'}],{duration:670,easing:'cubic-bezier(.15,.55,.22,1)'})
 }},{threshold:.1})
 all('section:not(:first-child) h2,main .ribbon,main .memo,main .spec').forEach(e=>io.observe(e))
}
appear()

let modelRoom=null
const models=['София-2','Тахта'],u=[.5,.5],plan=$('#plan')
let sofa=0,closet=true,flipped=true,drag,previous=82,stop
function arrange(i){
 const w=v('#rw'),d=v('#rd'),a=i?205:335,b=i?95:180,h=closet?58:0
 const x=Math.round(Math.max(0,w-a)*u[0]),xx=Math.round((w-170)*u[1]),y=flipped?d-b:0,yy=flipped?0:d-h
 const overlap=Math.min(x+a,xx+170)-Math.max(x,xx),g=d-b-h,apart=closet&&overlap<=0
 let warnings=[]
 if(w<a)warnings.push('По стене не хватает '+(a-w)+' см.')
 if(apart)warnings.push('Вразбежку. До стены от '+(i?'тахты ':'дивана ')+(d-b)+' см, от шкафа '+(d-h)+' см.')
 else if(g<0)warnings.push('Габариты пересекаются на '+(-g)+' см.')
 else if(g===0)warnings.push('Вплотную, прохода нет.')
 else warnings.push('До '+(closet?'шкафа ':'стены ')+g+' см.')
 return {w,d,a,b,h,g,x,xx,y,yy,apart,overlap,warn:warnings.join(' '),items:[[x,y,a,b],[xx,yy,170,h]]}
}
function drawMap(el,i){
 const c=el.getContext('2d'),{w,d,a,b,h,g,x,xx,y,yy,apart,overlap}=arrange(i)
 const scale=Math.min(1030/Math.max(w,335),790/Math.max(d,238)),ox=580-scale*Math.max(w,335)/2,oy=460-d*scale/2
 el.geometry={scale,ox,oy}
 c.save();c.clearRect(0,0,1160,920);c.translate(ox,oy);c.scale(scale,scale)
 function rect(x,y,w,h,r,bg,line=null){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=bg;c.fill()
  if(line){c.lineWidth=1.4;c.strokeStyle=line;c.stroke()}
 }
 function stripes(x,y,w,h,bg,line){
  if(w<=0||h<=0)return
  c.save();rect(x,y,w,h,0,bg);c.clip();c.lineWidth=4;c.strokeStyle=line
  for(let j=-h;j<w;j+=14){c.beginPath();c.moveTo(x+j,y);c.lineTo(x+j+h,y+h);c.stroke()}c.restore()
 }
 rect(-6,-6,w+12,d+12,3,'#152e53');rect(0,0,w,d,0,'#efdbbb')
 for(let j=1;j*21<d;j++)rect(0,j*21,w,1,0,'#e0cba9')
 if(!apart&&g>0)stripes(0,flipped?h:b,w,g,'#d4f66a','#bce552')
 if(h){
  rect(xx,yy,170,h,1,'#986644','#513a2b')
  for(let j=0;j<10;j++)rect(xx+2,yy+4+j*5.2,166,1.2,0,'#ba9174')
  rect(xx+84,yy,2,h,0,'#372720')
  rect(xx,yy+(flipped?49:2),170,7,0,'#392c27')
 }
 c.save();c.translate(x,y)
 if(flipped){c.translate(a,b);c.rotate(Math.PI)}
 const color=i?'#bca994':'#415c80',seam=i?'#887055':'#263e63'
 rect(0,0,a,i?b:93,8,seam)
 if(!i){rect(0,0,78,b,7,seam);rect(a-90,0,90,153,7,seam)}
 let count=i?3:4
 for(let j=0;j<count;j++){
  const pw=(a-12)/count,ph=i?60:j===0?144:j===3?117:60
  let grad=c.createLinearGradient(0,24,0,ph+30)
  grad.addColorStop(0,seam);grad.addColorStop(.15,color);grad.addColorStop(.86,color);grad.addColorStop(1,seam)
  rect(6+j*pw,28,pw-1,ph,6,grad)
  rect(6+j*pw,4,pw-1,25,6,color,seam)
  for(let z=1;z<3;z++)rect(6+(j+z/3)*pw,52,2.4,2.4,1,seam)
 }
 c.restore()
 if(!i){
  c.save();c.setLineDash([6,3]);c.strokeStyle='#143f81';c.lineWidth=1.6;c.strokeRect(x,y,a,b);c.restore()
 }
 if(w<a)stripes(w,y,a-w,b,'#d45538cc','#ffb297')
 if(!apart&&g<0)stripes(Math.max(x,xx),Math.max(y,yy),overlap,-g,'#ba220c','#ffd0a1')
 c.restore()
 c.textAlign='center';c.font='bold 34px M';c.fillStyle='#132b4d';c.fillText(w+' см',ox+w*scale/2,oy-28)
 c.save();c.translate(ox-28,460);c.rotate(-Math.PI/2);c.fillText(d+' см',0,0);c.restore()
 if(!apart&&g*scale>52){c.font='bold 44px M';c.fillText(g+' см',ox+w*scale/2,oy+scale*((flipped?h:b)+g/2)+15)}
}
function chooseSofa(j){sofa=j;refresh()}
all('.pills').forEach(el=>all('button',el).forEach((b,j)=>b.onclick=()=>chooseSofa(j)))
all('.twins button').forEach((b,j)=>b.onclick=()=>chooseSofa(j))
all('.rowm').forEach((el,j)=>all('button',el).forEach((b,z)=>b.onclick=()=>{u[j]=z/2;refresh()}))
all('.measure input[type=range]').forEach(el=>el.oninput=refresh)
$('#flip').onclick=()=>{flipped=!flipped;refresh()}
$('#omit').onclick=()=>{closet=!closet;refresh()}
function pointer(e){
 const r=plan.getBoundingClientRect(),{scale,ox,oy}=plan.geometry
 return [((e.clientX-r.left)*1160/r.width-ox)/scale,((e.clientY-r.top)*920/r.height-oy)/scale]
}
plan.onpointerdown=e=>{
 const [mx,my]=pointer(e),{items}=arrange(sofa)
 const i=items.findIndex(([x,y,a,b])=>b&&mx>=x&&mx<=x+a&&my>=y&&my<=y+b)
 if(i<0)return
 drag={i,dx:mx-items[i][0]};plan.setPointerCapture(e.pointerId)
}
plan.onpointermove=e=>{
 if(!drag)return
 const {w,items}=arrange(sofa),span=w-items[drag.i][2]
 if(span>0){u[drag.i]=clamp((pointer(e)[0]-drag.dx)/span);refresh()}
}
plan.onlostpointercapture=plan.onpointercancel=plan.onpointerup=()=>drag=null
function sync(){
 const {w,d,a,b,g,warn,apart}=arrange(sofa)
 all('.pills, .twins').forEach(el=>all('button',el).forEach((btn,i)=>press(btn,i===sofa)))
 $('.poster').classList.toggle('alt',!!sofa)
 let art=$('.roomArt img'),src=sofa?'img/1.webp':'img/art.webp'
 if(art.getAttribute('src')!==src){art.src=src;if(!reduced)art.animate([{transform:'translateY(-28px) rotate(3deg)',opacity:.3},{transform:'none',opacity:1}],{duration:420,easing:'ease-out'})}
 art.alt=$('#footnote').textContent=sofa?'Тахта · фото из каталога':'Визуализация дивана «София-2»'
 const issue=w<a||g<=0||apart,score=$('#score')
 score.classList.toggle('alert',issue)
 if(stop)stop()
 if(issue)score.textContent=w<a?'Мало места':apart?'Со сдвигом':g===0?'Вплотную':'Наложение'
 else if(previous===g||reduced)score.textContent=g+' см'
 else {let start=previous;stop=transition(.25,t=>score.textContent=Math.round(mix(start,g,t))+' см')}
 previous=Math.max(0,g)
 $('#context').textContent=(issue?warn+' Комната ':'До '+(closet?'шкафа «Лотос»':'стены')+' в комнате ')+w+' × '+d+' см'
 $('#omit').textContent=closet?'Убрать шкаф с плана':'Вернуть шкаф на план'
 $('.clos').hidden=!closet;$('#warning').textContent=warn
 drawMap(plan,sofa)
 $('#warning').classList.toggle('conflict',w<a||(!apart&&g<=0))
 roomUpdate()
 updateImage($('.real img'),sofa,models[sofa]+' · фото из каталога «Рум»')
 $('#model').textContent=models[sofa]
 $('#actual').textContent=sofa?'205 × 95 см. Высота спинки 80 см. Пружинный блок «Боннель».':'335 × 180 см. Высота 94 см. Механизм «Пума», наполнение из высокоэластичного ППУ.'
 $('#asleep').textContent=sofa?'Спальное место 90 × 200 см.':'Спальное место 140 × 290 см. Внешние размеры в разложенном виде уточните в салоне.'
 all('.twins button').forEach((el,i)=>{drawMap($('canvas',el),i);$('b',el).textContent=arrange(i).warn})
}
function message(){
 let {w,d,warn,x,xx}=arrange(sofa)
 return 'Здравствуйте! Интересует модель «'+models[sofa]+'». Комната '+w+' × '+d+' см. Отступ слева '+x+' см, на плане '+(flipped?'внизу. ':'вверху. ')+(closet?'Напротив шкаф «Лотос», отступ слева '+xx+' см. ':'Без шкафа. ')+warn+' Подскажите, сколько места нужно для этой модели?'
}
$('#take').onclick=()=>{
 const {label,g,save}=writingPaper(1970,'#caebf6','#132b4d')
 label('Рум   /   '+v('#rw')+' × '+v('#rd')+' см',55,96,'bold 72px M')
 label(closet?'Со шкафом «Лотос»':'Без шкафа',55,161,'38px M')
 all('.twins canvas').forEach((el,i)=>{
  let top=245+778*i
  label(models[i]+(i===sofa?'   ·   мой выбор':''),55,top,'bold 44px M')
  g.drawImage(el,160,top+10,760,603)
  label(arrange(i).warn,55,top+670,'34px M')
 })
 label('По габаритам в сложенном виде. Двери и столик не учтены.',55,1805,'30px M')
 label('Октябрьский пр-т, 146   ·   '+tel,55,1897,'bold 38px M')
 save('Рум · два варианта')
}
qs[0]='Какую модель смотрите? Нужно ли спальное место?';qs[1]='Сколько места в комнате?';qs[4]='Когда вам удобно обсудить выбор?'

refresh()
let tiltStop,viewMode=1,azimuth=26
function roomUpdate(){
 if(modelRoom)modelRoom.update({...arrange(sofa),i:sofa,flip:flipped})
}
const rCanvas=$('#modelRoom'),camBar=$('.angles')
function manualAngle(val){
 if(tiltStop)tiltStop()
 const from=azimuth
 tiltStop=transition(.6,p=>{azimuth=mix(from,val,p);modelRoom.angle(azimuth)})
}
function switchCam(i){
 viewMode=i
 if(!modelRoom)i=2
 plan.hidden=i!==2;rCanvas.hidden=i===2
 all('.angles button').forEach((el,j)=>press(el,j===i))
 if(i!==2){roomUpdate();manualAngle(i===0?8:29)}
}
all('.angles button').forEach((b,j)=>b.onclick=()=>switchCam(j))
function simpleRoom(){modelRoom=null;rCanvas.hidden=true;camBar.hidden=true;plan.hidden=false}
rCanvas.addEventListener('webglcontextlost',simpleRoom)
const rObserver=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 rObserver.disconnect()
 if(!rCanvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'}))return
 import('./studio.js?v=4').then(api=>{
  modelRoom=api.mount(rCanvas,(i,x)=>{u[i]=clamp(x);refresh()})
  camBar.hidden=false
  switchCam(viewMode)
 }).catch(e=>{console.warn(e);simpleRoom()})
},{rootMargin:'900px'})
rObserver.observe($('.layout'))
