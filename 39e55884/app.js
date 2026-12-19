const brand='Интерио · Ростов-на-Дону',tel='+7 951 490-47-74'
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

const info=['Рамка из массива ольхи. Узкая золотистая кромка повторяет контур дверцы.','За фасадами выдвижные ящики Blum. Верхние шкафы высотой 900 мм.','На столешнице из акрилового камня видны светлые и тёмные вкрапления.','В описании образца указаны духовой шкаф, варочная панель и вытяжка.']
const topics=['Как ухаживать за отделкой из ольхи?','Хватит ли места открыть верхние шкафы?','Можно ли подогнать столешницу под мою стену?','Какие подключения потребуются для техники?']
let tab=0,mode=0,marks=[null,null],saved=new Set(),geom
const names=['Вода','Розетка'],dims=()=>[v('#width'),v('#high')],draft=$('#draft'),c=draft.getContext('2d')
const crops=[[0,0,696,1260],[40,635,872,640],[0,250,1280,655],[705,705,575,565]],sources=[1,0,3,2]
function position(){
 let order=[[0,1,3,2][tab],0,3,1,2].filter((v,i,a)=>a.indexOf(v)===i)
 all('.close').forEach((el,j)=>{
  let index=order[j],p=sources.indexOf(index),[x,y,w,h]=crops[p],img=$('img',el),W=el.offsetWidth,H=el.offsetHeight,s=Math.max(W/w,H/h)
  img.src='img/'+index+'.webp';img.alt=info[[0,1,3,2][index]]
  Object.assign(img.style,{width:1280*s+'px',height:1280*s+'px',left:(W-w*s)/2-x*s+'px',top:(H-h*s)/2-y*s+'px'})
 })
}
new ResizeObserver(position).observe($('.plates'))
group('.tabs button',i=>{tab=i;position();if(!reduced)$('.plates').animate([{opacity:.3},{opacity:1}],{duration:480})})
$('#keep').onclick=()=>{if(saved.has(tab))saved.delete(tab);else saved.add(tab);refresh()}
const stills=all('.movieFrame img'),viewButtons=all('.cue button'),captions=['Массив ольхи,<br>техника в комплекте','Рельеф портала<br>над варочной панелью','Длина 3260 мм<br>Высота 2550 мм']
let chosen=false,lastFrame=-1,reelPos=0,stopReel
function film(p){
 reelPos=p
 const index=Math.round(p)
 stills[1].style.opacity=ease(p,0,1)
 stills[2].style.opacity=ease(p,1,2)
 if(lastFrame===index)return
 lastFrame=index;$('.cinema').dataset.view=index
 viewButtons.forEach((b,j)=>press(b,j===index))
 $('#reelTitle').innerHTML=captions[index]
}
viewButtons.forEach((b,i)=>b.onclick=()=>{
 chosen=true;if(stopReel)stopReel()
 const from=reelPos
 stopReel=transition(.68,t=>film(mix(from,i,t)))
})
film(0)
screenProgress($('.cinema'),p=>{if(!chosen)film(ease(p,.02,.4)+ease(p,.61,.96))})
const facade=stills[2]
let fineLine=false
facade.addEventListener('load',()=>draw())
group('.scheme button',i=>fineLine=i===1)

function diff(n){return n===0?'впритык':n>0?'запас '+n+' мм':'не хватает '+(-n)+' мм'}
function summary(){let [w,h]=dims();return 'По ширине '+diff(w-3260)+'.\nПо высоте '+diff(h-2550)+'.'}
function coord(m,i){
 if(!m)return ''
 let [w,h]=dims()
 return names[i]+' · '+m[0]+' мм слева, '+m[1]+' мм от пола.'+(m[0]>w||m[1]>h?' Вне стены, перенесите отметку!':'')
}
function draw(){
 let [W,H]=dims(),s=Math.min(1000/Math.max(W,3260),770/Math.max(H,2550)),x=68,y=856
 geom={x,y,s}
 c.save();c.fillStyle='#fbf4e7';c.fillRect(0,0,1160,950)
 c.translate(x,y);c.scale(s,s);c.lineWidth=2/s;c.strokeStyle='#6d6551'
 function box(l,t,w,h,fill){
  if(fill){c.fillStyle=fill;c.fillRect(l,t,w,h)}
  c.strokeRect(l,t,w,h)
 }
 box(0,-H,W,H,'#d7dfd9')
 for(let j=200;j<W;j+=200){c.fillStyle='#a5afa4';c.fillRect(j,-H,1/s,H)}
 if(!fineLine&&facade.naturalWidth){
  const bands=[38,102,446,687,995],ends=[0,162,1062,1650,2550]
  for(let n=0;n<4;n++){
   c.drawImage(facade,40,bands[n],1442,bands[n+1]-bands[n],0,-2550+ends[n],3260,ends[n+1]-ends[n]+.8)
  }
 }else{
 function frame(l,t,w,h){
  box(l,t,w,h,'#f8f3e1');box(l+34,t+36,w-68,h-72);box(l+50,t+52,w-100,h-104)
 }
 box(0,-2550,3260,2550,'#fff8e799')
 for(let j=0;j<4;j++)frame(600+j*390+(j>1?1100:0),-2480,390,900)
 frame(0,-2480,600,1080);frame(0,-1400,600,454);box(0,-946,600,540,'#635a4d');box(50,-860,500,362,'#34302b')
 frame(0,-406,600,345);box(0,-2550,3260,70,'#e1d3b6')
 frame(1380,-2480,1100,600);box(1350,-1910,1160,95,'#ddcba5')
 c.beginPath();c.moveTo(1380,-1815);c.lineTo(1380,-1440);c.bezierCurveTo(1690,-1900,2170,-1900,2480,-1440);c.lineTo(2480,-1815);c.closePath();c.fillStyle='#f8f3e1';c.fill();c.stroke()
 for(let j=-4;j<=4;j++){c.beginPath();c.ellipse(1930+44*j,-2158+Math.abs(j)*13,40,120,j*.32,0,7);c.stroke()}
 box(600,-900,2660,50,'#d0bb92')
 for(let j=0;j<4;j++)frame(600+j*390+(j>1?1100:0),-850,390,790)
 for(let j=0;j<3;j++)frame(1380,-850+j*264,1100,264)
 box(1530,-927,800,27,'#332e23')
 }
 function stripe(l,t,w,h){
  if(w<=0||h<=0)return
  c.save();c.beginPath();c.rect(l,t,w,h);c.clip();c.fillStyle='#91242c55';c.fillRect(l,t,w,h);c.strokeStyle='#90232e'
  for(let i=-h;i<w;i+=45){c.beginPath();c.moveTo(l+i,t);c.lineTo(l+i+h,t+h);c.stroke()}c.restore()
 }
 stripe(W,-2550,3260-W,2550);stripe(0,-2550,Math.min(W,3260),2550-H)
 c.strokeStyle='#263f37';c.lineWidth=4/s;box(0,-H,W,H)
 c.restore()
 c.fillStyle='#322125';c.font='bold 34px M';c.fillText('Стена   '+W+' × '+H+' мм',62,58);c.fillText('Ника    3260 × 2550 мм',62,919)
 marks.forEach((m,i)=>{
  if(!m||m[0]>W||m[1]>H)return
  c.beginPath();c.arc(x+s*m[0],y-s*m[1],31,0,7);c.fillStyle=i?'#702638':'#185c85';c.fill();c.strokeStyle='white';c.lineWidth=4;c.stroke()
  c.fillStyle='white';c.fillText(i?'Р':'В',x+s*m[0]-12,y-s*m[1]+11)
 })
 $('#paperCopy').getContext('2d').drawImage(draft,0,0)
 $('#paperDim').textContent=W+' × '+H+' мм'
}
function point(a,b){
 let [W,H]=dims();marks[mode]=[Math.round(clamp(a/W)*W),Math.round(clamp(b/H)*H)];refresh()
}
draft.onclick=e=>{
 let r=draft.getBoundingClientRect(),{x,y,s}=geom
 let X=((e.clientX-r.left)*1160/r.width-x)/s,Y=(y-(e.clientY-r.top)*950/r.height)/s
 if(X>=0&&X<=dims()[0]&&Y>=0&&Y<=dims()[1])point(X,Y)
}
draft.onkeydown=e=>{
 let a=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
 if(a<0)return
 e.preventDefault();let [x,y]=marks[mode]||[1100,1000]
 point(x+[-10,0,10,0][a],y+[0,10,0,-10][a])
}
group('.tools button',j=>mode=j)
$('#clear').onclick=()=>{marks[mode]=null;refresh()}
all('.measure input[type=range]').forEach(el=>el.oninput=refresh)
function sync(){
 $('#detail').textContent=info[tab];$('#query').textContent=topics[tab];$('#keep').textContent=saved.has(tab)?'✓ В списке · убрать':'+ Добавить вопрос к замеру'
 $('#delta').textContent=summary();$('#clear').hidden=!marks[mode]
 let points=marks.map(coord).filter(Boolean).join('\n')
 $('#coords').textContent=points
 $('#report').textContent='Стена '+dims().join(' × ')+' мм.\n'+summary()+'\n'+points
 $('#topics').textContent=['Есть ли в наличии образец «Ника»? Какие нужны зазоры?',...[...saved].map(j=>topics[j])].join('\n')
 draw()
}
function message(){return 'Здравствуйте! '+$('#topics').textContent+'\n'+$('#report').textContent}
$('#take').onclick=()=>{
 const {label,g,save}=writingPaper(2060,'#f9f5ec','#542233')
 label('Интерио    /    Ника',57,96,'500 80px Atelier')
 g.drawImage(draft,55,145,970,794)
 let y=982
 for(let line of ($('#report').textContent+'\n'+$('#topics').textContent).split('\n').filter(Boolean))y=label(line,60,y,'35px M')+62
 label('Примерка. Положение модулей условное.',60,1848,'30px M')
 label('Текучёва, 143    ·    '+tel,60,1955,'bold 38px M');save('Ника · к замеру')
}
qs[0]='Интересует выставочная «Ника» или другая кухня?';qs[1]='Какие размеры стены и что уже выведено?'

refresh()
const enlargement=$('#zoom'),big=$('#zoom img')
$('.closer').onclick=()=>{
 const img=stills[lastFrame]
 big.src=img.src;big.alt=img.alt;$('#zoom p').textContent=img.alt
 enlargement.showModal()
}
big.style.cursor='zoom-in'
big.onclick=e=>{
 const r=big.getBoundingClientRect()
 const zoomed=big.classList.toggle('zoomed')
 big.style.transformOrigin=clamp((e.clientX-r.left)/r.width)*100+'% '+clamp((e.clientY-r.top)/r.height)*100+'%'
 big.style.cursor=zoomed?'zoom-out':'zoom-in'
}
enlargement.addEventListener('close',()=>{big.classList.remove('zoomed');big.style.cursor='zoom-in'})
