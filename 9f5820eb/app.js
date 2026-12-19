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

 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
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
function saveAlbum(images,paint){
 const button=$('#take'),title=button.textContent
 button.onclick=async()=>{
  if(button.disabled)return
  button.disabled=true
  button.textContent='Готовим фото…'
  try{
   for(;;){
    const inputs=images()
    await Promise.all([document.fonts.ready,...inputs.map(pic=>{
     pic.loading='eager'
     return pic.decode()
    })])
    const current=images()
    if(current.length===inputs.length&&current.every((pic,i)=>pic===inputs[i]))break
   }
   if(!button.hidden)paint()
   button.textContent=title
  }catch{
   button.textContent='Фото не загрузились. Повторить ↓'
  }finally{button.disabled=false}
 }
}
function washer(x,dryer=false){

 return `<g transform="translate(${x} 117)">
 <rect width="180" height="255" fill="url(#metal)" rx="4" stroke="#828684" stroke-width="1.5"/>
 <rect width="176" height="42" x="2" y="2" fill="${dryer?'#30322F':'#f6f5f0'}" rx="3"/>
 <path d="M2 46H178M2 244H178M8 11H57V35H8Z" stroke="#777" stroke-width=".8" fill="none"/>
 <rect x="17" y="26" width="31" height="3" rx="1" fill="#888"/>
 <rect x="113" y="8" width="57" height="26" fill="#252624" rx="3"/>
 <text x="142" y="26" font-size="12" font-family="monospace" text-anchor="middle" fill="#e1ae76">${dryer?'1:10':'0:45'}</text>
 <circle cx="85" cy="21" r="15" fill="url(#band)" stroke="#757575"/><path d="M85 8v5" stroke="#191d23" stroke-width="2"/>
 <circle cx="90" cy="143" r="76" fill="#635847" opacity=".23"/>
 <circle cx="90" cy="139" r="76" fill="${dryer?'#272825':'url(#band)'}" stroke="#525457"/>
 <circle cx="90" cy="139" r="69" fill="#242a30"/>
 <circle cx="90" cy="139" r="59" stroke="#999" fill="url(#port)"/>
 <path d="M49 172Q78 185 102 131T127 99A55 55 0 0 0 49 172" opacity=".22" fill="#acbdcc"/>
 <path d="M42 126A50 50 0 0 1 77 91" stroke="white" opacity=".42" stroke-width="3" fill="none"/>
 <path d="M49 155Q89 180 130 155Q89 196 49 155" fill="#d0dae2" opacity=".11"/>
 <rect x="137" y="219" width="26" height="18" stroke="#9e9c92" fill="none" rx="4"/>
 <path d="M12 255h20m117 0h19" stroke="#555" stroke-width="5"/>
 </g>`
}
function elevation(){
 const {span,count}=dimension,total=60*count,left=span-total,extra=Math.max(0,left)*3
 const w=3*Math.max(total,span),L=450-w/2,R=L+span*3,l=L+180,r=Math.max(R-180,l)
 const measure=(x,y,z,txt,tone='#133590')=>`<path d="M${x} ${z-11}v21m${y-x} -21v21M${x} ${z}H${y}" stroke="${tone}" stroke-width="1.6"/>
 <path d="M${x-4} ${z+4}l8-8M${y-4} ${z+4}l8-8" stroke="${tone}" stroke-width="2"/>
 <text text-anchor="middle" x="${(x+y)/2}" y="${z-11}" font-family="M, sans-serif" font-weight="570" font-size="24" fill="${tone}">${txt}</text>`
 const doors=Math.max(1,Math.ceil(extra/150))
 let fill=extra<36?'<rect x="'+l+'" width="'+extra+'" y="113" height="262" fill="#d0ccbd"/>':''
 for(let i=0;i<doors&&extra>=36;i++){
  const ww=extra/doors
  fill+=`<rect x="${l+i*ww}" width="${ww}" y="113" height="250" fill="url(#wood)" stroke="#675040"/>`
  if(ww>31)fill+=`<rect x="${l+i*ww+12}" y="138" width="4" height="65" rx="2" fill="#292923"/>`
 }
 $('#scheme').innerHTML=`<svg width="100%" role="img" aria-label="Примерка, ${span} см. ${balance()}" viewBox="${Math.max(0,L-104)} 0 ${Math.min(900,w+208)} 460" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="wood"><stop stop-color="#aa8061"/><stop offset=".18" stop-color="#d7b18b"/><stop offset=".8" stop-color="#ceaa86"/><stop offset="1" stop-color="#cba684"/></linearGradient>
 <linearGradient id="metal" x2="1" y2=".45"><stop stop-color="#dfdedb"/><stop offset=".36" stop-color="#fafaf8"/><stop offset="1" stop-color="#d2cfcb"/></linearGradient>
 <linearGradient id="band" x2="1" y2="1"><stop stop-color="#565755"/><stop offset=".23" stop-color="white"/><stop offset=".55" stop-color="#959796"/><stop offset=".9" stop-color="#eee"/><stop offset="1" stop-color="#666"/></linearGradient>
 <radialGradient id="port" cx=".35" cy=".2" r=".8"><stop stop-color="#566370"/><stop offset=".4" stop-color="#171924"/><stop offset=".8" stop-color="#070b0e"/><stop offset="1" stop-color="#363e43"/></radialGradient>
 <pattern id="wrong" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V9" stroke="#ffedd7" stroke-width="3"/></pattern>
 </defs>
 <path d="M${L-44} 375H${L+w+46} M${L} 84V375M${R} 84V375" fill="none" stroke="#645d52" stroke-width="1.8"/>
 <rect x="${L-10}" width="10" y="84" height="291" fill="#bdbbb2"/><rect x="${R}" width="10" y="84" height="291" fill="#bdbbb2"/>
 <rect x="${L}" y="109" width="${w}" height="266" fill="#605448"/>
 <rect x="${L}" y="100" width="${span*3}" height="13" fill="#756456"/>
 <rect x="${L}" y="100" width="${span*3}" height="9" fill="#faf6ee"/>
 ${washer(L)}${count===2?washer(r,true):''}${fill}
 ${measure(L,R,62,span+' см')}${measure(L,l,432,'60')}${count===2?measure(r,r+180,432,'60'):''}
 ${extra>0?measure(l,l+extra,432,left+' см'):''}
 ${left<0?`<rect x="${R}" width="${-left*3}" y="105" height="270" fill="#da351f" opacity=".8"/><rect x="${R}" width="${-left*3}" y="105" height="270" fill="url(#wrong)"/><path d="M${R} 87V377" stroke="#b13819" stroke-width="3"/>`:''}</svg>`
 $('#free').textContent=balance()
 $('#free').classList.toggle('warn',left<=0)
}
const reveal=$('#reveal'),split=$('.split'),setReveal=v=>{
 reveal.value=v
 split.style.setProperty('--pos',reveal.value+'%')
 reveal.setAttribute('aria-valuetext',reveal.value+'% эскиза')
}
let stop,manual=false,queuedSlide=false
function slide(v){
 manual=true;stop?.()
 const a=+reveal.value
 stop=transition(.6,p=>setReveal(mix(a,v,p)))
}
function scrollSlide(){
 if(queuedSlide||manual||reduced)return
 queuedSlide=true
 requestAnimationFrame(()=>{
  queuedSlide=false
  if(!manual)setReveal(34+47*ease(1-split.getBoundingClientRect().bottom/innerHeight,.1,.76))
 })
}
$('#wire').onclick=()=>slide(+reveal.value===100?34:100)
$('#photo').onclick=()=>slide(+reveal.value===0?34:0)
reveal.oninput=()=>{manual=true;stop?.();setReveal(reveal.value)}
reveal.onpointerdown=e=>{manual=true;stop?.()}
addEventListener('scroll',scrollSlide,{passive:true});scrollSlide()
const roomNames=['Кухня','Прихожая','Санузел'],labels=['Можно менять','Всё готово']
const questions=[
 ['Где предусмотреть розетки над столешницей?','Как разместить технику с моими розетками?'],
 ['Как выбрать высоту крючков под рост ребёнка?','Хватит ли места для скамьи у двери?'],
 ['Как расположить выводы под технику?','Как сохранить доступ к имеющимся выводам?']
]
const stages=[-1,-1,-1],roomPics=[1,2,6],gallery=['Шкаф у входа','Угловой шкаф','Подвесная тумба']
const photos=['Кухня на Судостроительной','Рабочая поверхность кухни','Вешалка и скамья','Шкаф в прихожей','Угловой шкаф на две стены','Подвесная тумба под раковиной','Ниша для техники']
const extras=[-1,-1,false],picked=new Set(),done=new Set()
const dimension={span:144,count:2}
let outlet=0,tier=0
roomNames.forEach((name,j)=>{
 const row=make('div');row.className='phase'
 row.innerHTML=`<a href="#${['kitchen','hooks','laundry'][j]}"><img loading="lazy" src="img/${roomPics[j]}.webp" alt="">${name}</a><div class="switch"></div><p></p>`
 labels.forEach((lab,i)=>{
  const b=make('button',lab)
  b.setAttribute('aria-label',name+'. '+lab)
  b.onclick=()=>{stages[j]=stages[j]===i?-1:i;done.delete('room'+j);refresh()}
  $('.switch',row).append(b)
 })
 $('#phases').append(row)
})
function zoom(n){
 $('#zoom img').loading='eager';$('#zoom img').src='img/'+n+'.webp';$('#zoom img').alt=photos[n]
 $('#zoom p').textContent=photos[n];$('#zoom').showModal()
}
$('.enlarge').onclick=()=>zoom(0)
gallery.forEach((name,i)=>{
 const f=make('figure')
 f.innerHTML=`<button class="view" aria-label="Увеличить. ${name}"><img loading="lazy" src="img/${3+i}.webp" alt="${photos[i+3]}"><b>＋</b></button><figcaption>${name}</figcaption><button class="save"></button>`
 $('.view',f).onclick=()=>zoom(i+3)
 $('.save',f).onclick=()=>{if(picked.has(i))picked.delete(i);else picked.add(i);done.delete('gal'+i);refresh()}
 $('.pics').append(f)
})
function balance(){
 const cm=dimension.span-dimension.count*60
 return cm>0?'Остаётся '+cm+' см по ширине.':cm===0?'Впритык, без зазоров.':'Не хватает '+(-cm)+' см.'
}
const place=['слева от мойки','справа от плиты'],tiers=['два ряда крючков','нижний ряд крючков','верхний ряд крючков']
function list(){
 const lines=[]
 for(const j of [0,1,2]){
  if(stages[j]>=0)lines.push({id:'room'+j,title:roomNames[j]+' · '+labels[stages[j]].toLowerCase(),body:questions[j][stages[j]],pic:roomPics[j]})
  if(j===0&&extras[0]>=0)lines.push({id:'x0',title:'Кухня',body:'Хочу поставить чайник '+place[extras[0]]+'. Подойдёт ли это место?',pic:extras[0]})
  if(j===1&&extras[1]>=0)lines.push({id:'x1',title:'Прихожая',body:'Хочу обсудить '+tiers[extras[1]]+' над скамьёй.',pic:2})
  if(j===2&&extras[2])lines.push({id:'x2',title:'Санузел · ниша '+dimension.span+' см',body:(dimension.count===2?'Две машины по 60 см.':'Одна машина 60 см.')+' '+balance()+' Проверьте зазоры и место под шкаф.',pic:6})
 }
 for(const i of picked)lines.push({id:'gal'+i,title:'Из альбома',body:gallery[i]+'. Можно сделать похожий?',pic:i+3})
 return lines
}
function message(){const lines=list()
 return 'Иван, здравствуйте! Планирую мебель в квартиру. '+(lines.length?'Хочу обсудить на замере.\n'+lines.map(l=>l.title+'. '+l.body+(done.has(l.id)?' (обсудили)':'')).join('\n'):'Что подготовить к замеру?')
}
const picUrl=n=>'img/'+n+'.webp'
function renderBook(){
 const items=list(),ids=[...new Set(items.map(l=>l.pic))]
 $('#qty').textContent=items.length?' ('+items.length+')':''
 $('#lead').textContent=items.length?'Отметьте, что уже обсудили с Иваном. Всё останется в листе.':'С чего начать разговор с мастером?'
 $('#rows').innerHTML=items.length?'':'<p>Выберите комнаты, сохраните примерку или добавьте фотографию. Здесь соберутся ваши вопросы.</p><a class="ts-button" href="#project">Выбрать комнаты ↑</a>'
 const panel=$('.prints'),images=ids.length?ids:[0]
 panel.innerHTML=''
 panel.dataset.size=Math.min(3,images.length)
 images.forEach(i=>{
  const b=make('button'),im=make('img');im.src=picUrl(i);im.alt=photos[i]
  b.append(im);b.onclick=()=>zoom(i);panel.append(b)
 })
 if(extras[2]){
  const diagram=make('img'),link=make('button'),svg=$('#scheme svg').cloneNode(true)
  const [, ,sw,sh]=svg.getAttribute('viewBox').split(' ').map(Number)
  svg.setAttribute('width',sw*2);svg.setAttribute('height',sh*2)
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
  svg.querySelectorAll('text').forEach(t=>t.setAttribute('font-family','Arial,sans-serif'))
  diagram.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML)
  diagram.alt='Изменить размеры ниши';diagram.className='thumb'
  link.onclick=()=>$('#wall').scrollIntoView();link.append(diagram);panel.prepend(link)
  panel.dataset.size=Math.min(3,images.length+1)
 }
 $('#take').hidden=!items.length
 items.forEach(item=>{
  const row=make('article'),label=make('label'),ck=make('input'),erase=make('button','×')
  ck.type='checkbox';ck.checked=done.has(item.id)
  ck.onchange=()=>{if(ck.checked)done.add(item.id);else done.delete(item.id);$('#text').value=message()}
  label.append(ck,'Уже обсудили');erase.setAttribute('aria-label','Убрать из листа. '+item.body)
  erase.onclick=()=>{const {id}=item
   if(id.startsWith('gal'))picked.delete(+id[3])
   else if(id.startsWith('room'))stages[+id[4]]=-1
   else extras[+id[1]]=id==='x2'?false:-1
   done.delete(id);refresh();($('#rows button')||$('#rows a')).focus({preventScroll:true})
  }
  row.append(make('small',item.title),make('p',item.body),label,erase);$('#rows').append(row)
 })
}
function tag(b,yes,txt){
 press(b,yes)
 b.textContent=yes?'✓ В листе · убрать':'+ '+txt
}
function sync(){
 all('.phase').forEach((el,j)=>{
  all('button',el).forEach((b,i)=>press(b,stages[j]===i))
  $('p',el).textContent=stages[j]===-1?'':questions[j][stages[j]]
 })
 tag($('#kettle'),extras[0]===outlet,extras[0]<0?'Вопрос о розетке':'Изменить место в листе')
 tag($('#hook'),extras[1]===tier,extras[1]<0?'Обсудить высоту крючков':'Изменить выбор в листе')
 tag($('#usewidth'),extras[2], 'Размеры в мой лист')
 all('.pics .save').forEach((b,i)=>tag(b,picked.has(i),'В мой лист'))
 renderBook()
}
const updateDetail=()=>{
 all('[data-outlet]').forEach(b=>press(b,+b.dataset.outlet===outlet))
 $('#detail').dataset.show=outlet
 const img=$('#detail img')
 img.src=picUrl(outlet);img.alt='Розетка '+place[outlet]
 if(!reduced)img.animate([{opacity:.3},{opacity:1}],{duration:420})
}
all('[data-outlet]').forEach(b=>b.onclick=()=>{outlet=+b.dataset.outlet;updateDetail();refresh()
 if(b.classList.contains('spot')&&innerWidth<=620)$('#kitchen .context').scrollIntoView({block:'center'})})
updateDetail()
const hooks=[[[211,542],[316,533],[399,529],[469,525]],[[144,463],[265,466],[361,466],[439,467]]]
hooks.forEach((row,i)=>row.forEach(([x,y],j)=>{
 const dot=make('i')
 dot.style.cssText='left:'+x/8.1+'%;top:'+y/10.8+'%;width:'+(8-j*.8)+'%;transition-delay:'+(j*.04)+'s'
 dot.dataset.group=i+1;$('.overlay').append(dot)
}))
function updateRow(){
 all('[data-row]').forEach(b=>press(b,+b.dataset.row===tier))
 $('#hooks .work').dataset.focus=tier
}
all('[data-row]').forEach(b=>b.onclick=()=>{tier=+b.dataset.row;updateRow();refresh()})
updateRow()
$('#kettle').onclick=()=>{extras[0]=extras[0]===outlet?-1:outlet;done.delete('x0');refresh()}
$('#hook').onclick=()=>{extras[1]=extras[1]===tier?-1:tier;done.delete('x1');refresh()}
$('#usewidth').onclick=()=>{extras[2]=!extras[2];done.delete('x2');refresh()}
function measure(){
 $('#ruler').value=$('#width').value=dimension.span
 $('#ruler').setAttribute('aria-valuetext',dimension.span+' см')
 all('[data-dev]').forEach(b=>press(b,+b.dataset.dev===dimension.count))
 done.delete('x2');elevation()
 if(extras[2])refresh()
}
$('#ruler').oninput=e=>{dimension.span=+e.target.value;measure()}
$('#width').oninput=e=>{if(e.target.value&&e.target.validity.valid){dimension.span=+e.target.value;measure()}}
$('#width').onblur=e=>{if(e.target.value)dimension.span=Math.max(100,Math.min(260,Math.round(Number(e.target.value))));measure()}
$('#width').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
all('[data-dev]').forEach(b=>b.onclick=()=>{dimension.count=+b.dataset.dev;measure()})
measure()
qs[0]='Какие комнаты вы хотите обставить?';qs[1]='На каком этапе ремонт и какие размеры уже есть?'
$('#note').oninput=()=>{$('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'');$('#copy').textContent='Скопировать текст'}
refresh()

const ribbon=$('.pics')
const leaves=all('.pics figure')
const turn=id=>ribbon.scrollTo({left:leaves[id].offsetLeft-leaves[0].offsetLeft,behavior:reduced?'instant':'smooth'})
const pageOf=()=>Math.min(2,Math.max(0,Math.round(ribbon.scrollLeft/(leaves[1].offsetLeft-leaves[0].offsetLeft))))
function showIndex(){
 const i=pageOf()
 $('.browse span').textContent=(i+1)+' из 3'
 $('.browse button').disabled=i===0
 $('.browse button:last-child').disabled=i===2
}
$('.browse button').onclick=()=>turn(Math.max(0,pageOf()-1))
$('.browse button:last-child').onclick=()=>turn(Math.min(2,pageOf()+1))
ribbon.addEventListener('scroll',showIndex,{passive:true});addEventListener('resize',showIndex)
showIndex()
const workbench=$('#hooks .work')
function reframe(){
 if(reduced)return
 const b=workbench.getBoundingClientRect()
 const zoom=1+.64*ease(b.top/innerHeight,.18,.94)
 workbench.style.setProperty('--mag',zoom.toFixed(4))
}
if(!reduced){addEventListener('scroll',reframe,{passive:true});addEventListener('resize',reframe);reframe()}

let oldY=scrollY,lastTurn=oldY,wasDown=false
const topbar=$('header')
function follow(){
 const y=Math.max(0,scrollY),down=y>oldY
 if(Math.abs(y-oldY)<2)return
 if(wasDown!==down){lastTurn=oldY;wasDown=down}
 if(y<90||Math.abs(lastTurn-y)>21)topbar.classList.toggle('fold',down&&y>95)
 topbar.classList.toggle('pinned',y>35)
 oldY=y
}
addEventListener('scroll',follow,{passive:true})
saveAlbum(()=>all('.prints img'),()=>{
 const items=list(),withPlan=extras[2]?508:0,{g,block,label,image,save}=writingPaper(343+items.length*267+withPlan,'#faf9f6','#121a2b')
 block(0,0,1080,192,'#123aa4')
 label('Давай Мебель     Красноярск',52,61,'550 30px M','#e8f4ff')
 label('К замеру',52,148,'690 74px M','#fff')
 items.forEach((item,i)=>{
  const y=230+i*267
  image($('.prints img[src="'+picUrl(item.pic)+'"]'),52,y,167,220)
  label(item.title,250,y+36,'620 33px M','#163fa8')
  label(item.body,250,y+88,'38px M',undefined,770,42)
  label(done.has(item.id)?'Обсудили':'К обсуждению',250,y+217,'27px M','#505768')
 })
 if(withPlan){
  const pic=$('.prints .thumb'),factor=Math.min(960/pic.naturalWidth,484/pic.naturalHeight)
  const ww=pic.naturalWidth*factor,hh=pic.naturalHeight*factor
  const top=216+items.length*267
  block(52,top,976,492,'#edebe5')
  g.drawImage(pic,(1080-ww)/2,top+(492-hh)/2,ww,hh)
 }
 label('Иван    +7 902 924-95-14        vk.com/davaimebel',52,272+items.length*267+withPlan,'530 34px M')
 save('Давай Мебель · к замеру')
})
