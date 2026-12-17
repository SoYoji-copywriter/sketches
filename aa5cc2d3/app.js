const unit=t=>Math.max(0,Math.min(1,t)),easeAt=(t,a,b)=>{const x=unit((t-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t
function choreograph(host,paint){
 const stage=host.firstElementChild
 let req=0,last=-1,view=false
 function frame(){
  req=0
  const r=host.getBoundingClientRect(),p=unit(-r.top/Math.max(1,r.height-stage.offsetHeight))
  if(p!==last){last=p;paint(p,stage.clientWidth,stage.clientHeight)}
 }
 function tick(){if(!req)req=requestAnimationFrame(frame)}
 function resize(){last=-1;tick()}
 new ResizeObserver(resize).observe(stage)
 addEventListener('scroll',tick,{passive:true})
 addEventListener('resize',resize)
 function seek(t){scrollTo({top:host.getBoundingClientRect().top+scrollY+(host.offsetHeight-stage.offsetHeight)*t,behavior:reduced?'instant':'smooth'})}
 resize();return {resize,seek}
}
function alpha(node,t){node.style.opacity=t;node.inert=t<.46}
function saveCanvas(board,file){
 const a=document.createElement('a');a.download=file+'.jpg';a.href=board.toDataURL('image/jpeg',.94);a.click()
}
function placePhoto(g,img,x,y,w,h,contain=false){
 if(!img||!img.naturalWidth)return
 const d=(contain?Math.min:Math.max)(w/img.naturalWidth,h/img.naturalHeight)
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip()
 g.drawImage(img,x+(w-img.naturalWidth*d)/2,y+(h-img.naturalHeight*d)/2,img.naturalWidth*d,img.naturalHeight*d);g.restore()
}

const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),sample=()=>null
const range=id=>Number($('#'+id).value)
const selected=()=>all('[data-opt][aria-pressed=true]').map(b=>b.dataset.opt)
const press=(b,v)=>b.setAttribute('aria-pressed',String(v)),active=b=>b.getAttribute('aria-pressed')==='true'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function refresh(){
 all('[data-unit]').forEach(x=>$('#'+x.id+'Out').value=x.value+' '+x.dataset.unit)
 const text=summary()+extras();if(typeof drawResult==='function')drawResult()
 $('#summary').textContent=$('#tape').dataset.used?'Ниша '+range('nw')+' × '+range('nh')+' см':'Размеры уточним при встрече.'
 const receipt=$('.receipt')
 if($('.layout')||$('.entry')){
  receipt.replaceChildren(...selected().map(t=>{const tag=el('span');tag.textContent='✓ '+t;return tag}))
 }else if($('.cinema'))receipt.textContent=$('.sizes [aria-pressed=true]').textContent+' / '+$('#width').value+' см'
 else if($('.wall'))receipt.textContent=$('#width').value+' см'
 else if($('.kitchen'))receipt.textContent='Планировка 0'+(plan+1)
 blueprint();$('#message').value='Здравствуйте! '+text+'\n'+form.elements.note.value
 $('#copy').innerHTML='Скопировать текст <span>↗</span>'
}
for(const b of all('[data-opt]'))b.onclick=()=>{press(b,!active(b));b.querySelector('i').textContent=active(b)?'✓':'＋';refresh()}
for(const x of all('[data-unit],textarea[name=note]'))x.oninput=refresh
$('#copy').onclick=async()=>{
 const field=$('#message');let ok=false
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.hidden=false;$('#review').setAttribute('aria-expanded','true');$('#review').textContent='Скрыть текст ↑';field.select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Скопировано ✓ Теперь откройте ВК':'Скопируйте выделенный текст'
}
$('#review').onclick=e=>{
 const msg=$('#message');msg.hidden=!msg.hidden
 e.currentTarget.setAttribute('aria-expanded',String(!msg.hidden));e.currentTarget.textContent=msg.hidden?'Проверить текст запроса ↓':'Скрыть текст ↑'
}
const dialog=$('#photo')
for(const b of all('.photo'))b.onclick=()=>{
 const pic=b.querySelector('img');$('#photo img').src=pic.src;$('#photo img').alt=pic.alt;dialog.showModal()
}
dialog.onclick=()=>dialog.close()
if(!reduced){
 const anim=new IntersectionObserver(entries=>entries.forEach(t=>{if(t.isIntersecting){t.target.classList.add('seen');anim.unobserve(t.target)}}),{threshold:.08})
 all('h2,figure:not(.mounted),.pages,.caselead,.model,.cutout,.project .photo').forEach(t=>anim.observe(t))
 let queued=false
 addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false
 for(const e of all('.walk,.kitchen,.door,.mini,.cutout,.screen')){
 const r=e.getBoundingClientRect()
 if(r.top<innerHeight&&r.bottom>0)e.style.setProperty('--shift',Math.min(1,Math.max(0,-r.top/r.height)))
 }
 })},{passive:true})
}
const belongings=['Обувь','Пальто','Коробки','Рубашки','Бельё','Чемоданы'],buttons=all('[data-opt]')
buttons.forEach((b,i)=>{
 const opt=el('button')
 opt.innerHTML='<span>'+belongings[i]+'</span><small>'+b.dataset.opt+'</small><i>＋</i>'
 opt.onclick=()=>{b.click();$('.packingView').classList.toggle('far',i>2)}
 $('#belongings').append(opt)
})
function drawResult(){
 all('#belongings button').forEach((b,i)=>{press(b,active(buttons[i]));b.querySelector('i').textContent=active(buttons[i])?'✓':'＋'})
 $('#result').innerHTML='<div class="draft"></div><img class="stampPhoto"  src="img/'+(buttons.slice(3).some(active)?'dressing':'hall')+'.webp" alt="Визуализация хранения"><div class="person"><div class="portrait"></div><p>Александр<br><a href="tel:+79227769605">+7 922 776-96-05</a></p></div>'
}
function summary(){
 const sections=selected()
 return 'Александр, хочу договориться о замере. '+(sections.length?'Мои пожелания: '+sections.join(', ').toLowerCase()+'.':'Хочу обсудить хранение в прихожей и гардеробной.')
}
all('.pages').forEach((wrap,k)=>{
 let page=0
 const pics=[...wrap.querySelectorAll('.photo')],next=el('button')
 next.className='viewNext';wrap.append(next)
 function sync(){
  pics.forEach((pic,i)=>pic.hidden=i!==page)
  next.textContent=(page?'02 / 02':'01 / 02')+'   ·   '+(k?(page?'К дверям':'Заглянуть внутрь'):(page?'Закрыть шкаф':'Открыть шкаф'))+'  →'
 }
 next.onclick=()=>{page=1-page;sync()}
 sync()
})

refresh()
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((title,i)=>{
 const col=el('div'),card=el('p');col.textContent=title
 card.textContent=['Анна · Сайт\nКухня, 3 м\nПерезвонить','Павел · ВК\nШкаф, 2 м\nУточнить адрес','Мария · Чат\nГардеробная, 4 м²\nСогласовать фасад','Иван · WhatsApp\nПрихожая, 1,6 м\nПроверить чертёж','Юлия · Сайт\nКухня, 4 м\nНазначить дату'][i];col.append(card);board.append(col)
})
function add(text,ref,file){
 const card=el('p');card.textContent=text+'\nЗадача · перезвонить'
 for(const src of [ref,file?.size&&file.type.startsWith('image/')?URL.createObjectURL(file):null])if(src){const img=el('img');img.src=src;img.alt='Фото к заявке';img.style='height:auto;margin-top:8px';card.append(img)}
 board.firstChild.insertBefore(card,board.querySelector('p'))
 $('#crm').hidden=false;$('#status').textContent='Заявка добавлена в демо. В мастерскую ничего не отправлено.';board.scrollLeft=0;$('#crm').scrollIntoView()
}
function valid(i){i.setCustomValidity(/^[+\d ()-]+$/.test(i.value)&&/^[78]?\d{10}$/.test(i.value.replace(/\D/g,''))?'':'Введите номер из 10 цифр или 11 с 7 или 8');i.oninput=()=>i.setCustomValidity('');return i.reportValidity()}

form.onsubmit=e=>{
 e.preventDefault();const f=form.elements
 if(!form.querySelector('details').open){form.querySelector('details').open=true;return}
 if(!valid(f.phone))return;compose.close()
 add((f.person.value.trim()||'Гость')+' · Сайт\n'+f.phone.value+'\n'+$('#message').value,sample())
}
const dlg=$('#helper'),reply=$('#reply'),qs=['Что хотите заказать?','Какие примерно размеры?','На какой бюджет рассчитываете?','Когда нужна мебель?','Когда удобен замер?','Как вас зовут?','Ваш телефон для связи?']
let answers=[]
function ask(){reply.type=answers.length===6?'tel':'text';$('#question').textContent=qs[answers.length];reply.value='';reply.setCustomValidity('');$('#talk button').textContent=answers.length===6?'Добавить в демо':'Далее →';reply.focus()}
$('#chat').onclick=()=>{dlg.showModal();ask()};$('#close').onclick=()=>dlg.close()
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!reply.value.trim()||answers.length===6&&!valid(reply))return
 answers.push(reply.value.trim())
 if(answers.length<7)return ask()
 dlg.close();add(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]+'\n'+$('#message').value,sample());answers=[]
}
const chat=$('#chat'),controls=[...document.querySelectorAll('a,button:not(#chat),select,input,textarea,.person p,.upload,summary,canvas,.piece p,.legendText p,.ticket p,.story p,.foliohead h2,.tools p,.pick p')]
let pending=false
function positionChat(){
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{
  pending=false
  const b=chat.getBoundingClientRect()
  chat.classList.toggle('away',controls.some(c=>{
   const r=c.getBoundingClientRect()
   return r.right>b.left-5&&r.left<b.right&&r.bottom>b.top-5&&r.top<b.bottom+5
  }))
 })
}
addEventListener('scroll',positionChat,{passive:true})
addEventListener('resize',positionChat)
new ResizeObserver(positionChat).observe(document.body)
positionChat()



const compose=$('#compose'),proceed=$('.proceed')
proceed.onclick=()=>{compose.showModal();compose.scrollTop=0;proceed.setAttribute('aria-expanded','true')}
$('.dismiss').onclick=()=>compose.close()
compose.onclose=()=>proceed.setAttribute('aria-expanded','false')



function extras(){return ($('.slots [aria-pressed=true]')?' Для замера мне удобно '+$('.slots [aria-pressed=true]').textContent.toLowerCase()+'.':'')+nicheText()}
function nicheText(){return $('#tape').dataset.used?' Ниша примерно '+range('nw')+' × '+range('nh')+' см.':''}
function measure(used){
 $('#tape').dataset.used=used?'1':''
 const w=range('nw'),h=range('nh'),style=$('.ruler').style
 style.width=(30+(w-60)/360*54)+'%';style.height=(32+(h-150)/200*48)+'%'
 $('#wo').value=$('#horizontal').textContent=w+' см';$('#ho').value=$('#vertical').textContent=h+' см'
 $('#clearTape').textContent=used?'Оставить замер мастеру ↺':'Размеры для примера'
 refresh()
}
;['nw','nh'].forEach((id,i)=>{
 const b=$(i?'#vertical':'#horizontal'),input=$('#'+id);let start,v
 input.oninput=()=>measure(true)
 b.onpointerdown=e=>{start=i?e.clientY:e.clientX;v=+input.value;b.setPointerCapture(e.pointerId)}
 b.onpointermove=e=>{if(!b.hasPointerCapture(e.pointerId))return
 input.value=Math.round(v+(i?(start-e.clientY)*200/($('.niche').clientHeight*.48):(e.clientX-start)*360/($('.niche').clientWidth*.54)));measure(true)}
 b.onclick=()=>input.focus()
})
$('#clearTape').onclick=()=>{$('#nw').value=180;$('#nh').value=260;measure(false)}
measure(false)

const hint=el('div');hint.className='shelfFocus';$('.packingView').append(hint)
all('#belongings button').forEach((b,i)=>b.addEventListener('click',()=>{
 const pos=[[39,69],[44,46],[42,16],[22,40],[70,55],[72,21]][i]
 hint.style.left=pos[0]+'%';hint.style.top=pos[1]+'%';hint.textContent=belongings[i];hint.hidden=!active(buttons[i])
}))
hint.hidden=true

const slot=el('div');slot.className='slots';slot.textContent='Когда удобно встретиться?';$('#summary').after(slot)
for(const name of ['Утром','Днём','Вечером']){
 const btn=el('button');btn.textContent=name;btn.className='choice'
 btn.onclick=()=>{const was=active(btn);all('.slots button').forEach(b=>press(b,!was&&btn===b));refresh()}
 slot.append(btn)
}

function blueprint(){
 const board=el('canvas'),g=board.getContext('2d')
 board.width=1060;board.height=1100
 const w=range('nw'),h=range('nh'),has=$('#tape').dataset.used
 const sections=selected()
 g.fillStyle='#f9f4e9';g.fillRect(0,0,1060,1100)
 g.strokeStyle='#7d582214';g.lineWidth=1
 for(let i=0;i<1100;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i,1100);g.moveTo(0,i);g.lineTo(1060,i);g.stroke()}
 g.fillStyle='#412d20';g.font='italic 52px Georgia';g.fillText('Александр',46,74);g.font='600 23px M';g.fillText('СУРГУТ    /    +7 922 776-96-05',624,71)
 const z=Math.min(740/w,608/h),W=z*w,H=z*h,L=500-W/2,T=514-H/2
 function line(x,y,x1,y1,color='#4f3724',weight=3){
  g.lineWidth=weight;g.strokeStyle=color;g.beginPath();g.moveTo(x,y);g.lineTo(x1,y1);g.stroke()
 }
 const red='#aa481d'
 const dim=(x,y,d,label)=>{
  line(x,y,x+d,y,red);for(let n of [x,x+d])line(n-8,y+9,n+8,y-9,red)
  g.fillStyle=red;g.textAlign='center';g.font='600 30px M';g.fillText(label,x+d/2,y-13)
 }
 dim(L,T-36,W,has?w+' см':'ширина')
 g.save();g.translate(L+W+60,T+H);g.rotate(-Math.PI/2);dim(0,0,H,has?h+' см':'высота');g.restore()
 g.strokeStyle='#402e21';g.lineWidth=5;g.strokeRect(L,T,W,H)
 g.lineWidth=2;g.strokeRect(L+7,T+7,W-14,H-14)
 const upper=active(buttons[2])||active(buttons[5]),rails=active(buttons[1])||active(buttons[3]),shelf=active(buttons[0])||active(buttons[4])
 const start=T+(upper?H*.23:0)
 if(upper){
  line(L,start,L+W,start)
  const count=Math.max(1,Math.floor(W/(.22*H)))
  for(let i=0;i<count;i++){
   const x=L+(i+.1)*W/count
   g.fillStyle='#ebd9b8';g.fillRect(x,T+H*.076,.8*W/count,H*.147);g.strokeRect(x,T+H*.076,.8*W/count,H*.147)
   line(x,T+H*.11,x+.8*W/count,T+H*.11)
  }
 }
 const split=L+W*(rails&&shelf?.57:rails?1:0)
 if(rails&&shelf)line(split,start,split,T+H)
 if(rails){
  const y=start+.08*H
  line(L,y,split,y,'#523c29',7)
  const n=Math.max(1,Math.floor((split-L)/64))
  for(let i=0;i<n;i++){
   const x=L+(i+.5)*(split-L)/n,d=Math.min(.414*(split-L)/n,51),dy=Math.min(H*.053,24)
   g.strokeStyle='#855836';g.beginPath();g.arc(x,y+5,7,Math.PI*.5,2*Math.PI);g.stroke()
   line(x,y+12,x,y+dy);line(x,y+dy,x-d,y+dy*2);line(x,y+dy,x+d,y+dy*2);line(x-d,y+dy*2,x+d,y+dy*2)
  }
 }
 if(shelf){const n=Math.max(2,Math.round((T+H-start)/z/(active(buttons[0])?24:35)));for(let i=1;i<n;i++)line(split,start+(T+H-start)*i/n,L+W,start+(T+H-start)*i/n)}
 if(!sections.length){
  g.save();g.setLineDash([9,8])
  line(L,T+H*.2,L+W,T+H*.2,'#aa9480')
  line(L+W*.6,T+H*.2,L+W*.6,T+H,'#aa9480')
  for(let i=2;i<=5;i++)line(L+W*.6,T+H*i/6,L+W,T+H*i/6,'#aa9480')
  line(L,T+H*.3,L+W*.6,T+H*.3,'#aa9480')
  g.restore()
 }
 g.fillStyle='#442819';g.font='600 27px M'
 g.fillText(sections.slice(0,3).join('   ·   ')||'Пример наполнения',530,888,955)
 g.fillText(sections.slice(3).join('   ·   '),530,935,955)
 g.fillStyle=red;g.font='500 26px M'
 const time=$('.slots [aria-pressed=true]')?.textContent
 g.fillText((has?'Размеры со слов заказчика':'Пример без размеров')+(time?'    /    Встреча · '+time.toLowerCase():''),530,1005,980)
 g.font='italic 26px Georgia';g.fillText('Схема для обсуждения. Точный чертёж после замера.',530,1058)
 $('.draft').replaceChildren(board)
}
$('#savePlan').onclick=()=>saveCanvas($('.draft canvas'),'Александр-замер')
const join=$('#joinery'),pagesText=[
 ['По мерке','В прихожей важен каждый сантиметр. Начинаю с боковых стенок и проверяю глубину.'],
 ['Полка за полкой','Для низких пар оставляю меньше места. Для ботинок поднимаю полку выше.'],
 ['За дверцами','Две длинные ручки идут вдоль стыка. За фасадами остаётся целая стена полок.'],
 ['После установки','Так выглядит готовая прихожая. Откройте фотографии ниже, чтобы увидеть её с закрытыми дверцами.']
]
let joinScene
const notebook=choreograph(join,(p,w,h)=>{
 const page=p<.24?0:p<.53?1:p<.88?2:3
 const t=reduced?[.035,.436,.715,.98][page]:p,finish=easeAt(t,.86,.956)
 $('.plateNo').textContent='0'+(page+1)
 $('#toolTitle').textContent=pagesText[page][0];$('#toolCopy').textContent=pagesText[page][1]
 all('[data-step]').forEach((b,i)=>press(b,page===i))
 $('#joinery canvas').style.opacity=1-finish
 $('.mounted').style.opacity=joinScene?finish:1
 if(joinScene&&finish<1)joinScene(t,w,h)
})
all('[data-step]').forEach((b,i)=>b.onclick=()=>notebook.seek([.018,.45,.712,.998][i]))
import('./exhibit.js?v=4').then(m=>{joinScene=m.mount($('#joinery canvas'));notebook.resize()}).catch(()=>{join.classList.add('paperOnly');notebook.resize()})
