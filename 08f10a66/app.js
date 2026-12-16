let wish='',reference=''
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],el=t=>document.createElement(t),form=$('#send'),kind=document.body.className
const sample=()=>null,A=$('#a'),B=$('#b'),shape=$('#shape'),eco=kind==='eco',pro=kind==='pro'
let api,opened=false,dark=false,topView=pro
const fmt=x=>(x/100).toFixed(2).replace('.',',')+' м'
function model(){
 if(!api)return
 api.set({layout:shape.value,lengths:[A,B].slice(0,shape.value==='corner'?2:1).map(a=>a.value/100),talls:eco&&+A.value>=240?[{r:0,at:'e',kind:'oven'}]:[],hobOven:!eco||+A.value<240,facade:eco?{color:'#b48e66',finish:'wood'}:{color:pro?'#faf5ea':'#ddd6c9',finish:'film'},upper:{color:pro?'#faf5ea':'#e3ddd2',finish:'film'},handles:'bar',apron:eco?{kind:'stone',color:'#bfbab1'}:{kind:'oak',color:'#b48150'},top:eco?{kind:'stone',color:'#fffdf8'}:{kind:'oak',color:'#c89262'}})
 api.view(topView?'top':eco?'front':'corner',true);api.appear(1);api.open(opened);api.night(dark)
}
function update(){
 const turn=shape.value==='corner',x=+A.value,y=+B.value
 $('#lenA').textContent=fmt(x);$('#lenB').textContent=fmt(y);$('#second').hidden=!turn
 let dims='Стена А '+fmt(x)+(turn?', стена Б '+fmt(y):'')
 $('#dims').textContent=dims
 $('#layoutName').textContent=turn?'Угловая кухня':'Прямая кухня'
 $('#selected').textContent=wish+reference
 $('#message').value=(eco?'Евгений, здравствуйте! Хочу обсудить кухню.':pro?'Здравствуйте! Хочу узнать предварительную стоимость кухни.':'Здравствуйте! Хочу 3D-проект кухни.')+'\n'+(turn?'Угловая':'Прямая')+' кухня. '+dims+'.\n'+wish+reference+form.elements.note.value
 $('#copy').textContent='Скопировать запрос ↗';if($('#sheet'))$('#sheet').textContent=dims
 if(pro){
 const w=x*.55,h=y*.55
 $('#plan').innerHTML=`<rect width="360" height="276" fill="#183bc6"/><defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#fff" opacity=".19"/></pattern><pattern id="s" width="33" height="33" patternUnits="userSpaceOnUse" x="48" y="46"><rect width="33" height="33" fill="#597aff" stroke="white"/></pattern></defs><rect width="360" height="276" fill="url(#grid)"/><g stroke="white" fill="url(#s)"><path d="M48 46h${w}v33H81V${46+(turn?h:33)}H48Z"/><path d="M48 38V28h${w}v10${turn?' M40 46H30v'+h+'h10':''}" fill="none"/><rect x="88" y="50" width="21" height="24" rx="4" fill="#183bc6"/><g fill="#183bc6">${[0,1,2,3].map(i=>'<circle r="5" cx="'+(w+24+12*(i%2))+'" cy="'+(56+13*(i>>1))+'"/>').join('')}</g></g><g fill="white" font-family="Arial" font-weight="bold" font-size="14" text-anchor="middle"><text x="${48+w/2}" y="21">А · ${x} см</text>${turn?'<text transform="translate(22 '+(46+h/2)+') rotate(-90)">Б · '+y+' см</text>':''}</g><g fill="#dbff54" stroke="#183bc6" stroke-width="2">${[[48+w,62,'a','↔'],...(turn?[[64,46+h,'b','↕']]:[])].map(([x,y,id,arrow])=>'<g data-axis="'+id+'" transform="translate('+x+' '+y+')"><circle r="19"/><text y="6" text-anchor="middle" stroke="none" fill="#183bc6" font-size="21">'+arrow+'</text></g>').join('')}</g><text x="340" y="262" text-anchor="end" fill="white" font-size="11" font-family="Arial">PRO Кухни   /   Эскиз</text>`
 }
 if(pro)$('#mini').innerHTML=$('#plan').innerHTML.replaceAll('grid','smallgrid').replaceAll('id="s"','id="patternMini"').replaceAll('url(#s)','url(#patternMini)')
 model()
}
if(pro){
 const svg=$('#plan');let axis
 svg.onpointerdown=e=>{axis=e.target.closest('[data-axis]')?.dataset.axis;if(axis)svg.setPointerCapture(e.pointerId)}
 svg.onpointermove=e=>{if(!axis)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());$('#'+axis).value=Math.round((axis==='a'?p.x-48:p.y-46)/2.75)*5;update()}
 svg.onlostpointercapture=svg.onpointercancel=svg.onpointerup=()=>axis=null
 $('#download').onclick=()=>{
 const pic=new Image();pic.onload=()=>{const c=el('canvas');c.width=1440;c.height=1104;c.getContext('2d').drawImage(pic,0,0,c.width,c.height);const link=el('a');link.download='pro-kuhni.png';link.href=c.toDataURL();link.click()}
 pic.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 }
}
for(const i of [shape,A,B,form.elements.note])i.oninput=update
update()
const fail=()=>{filmFailed();$('#viewer').innerHTML='<p>3D недоступно на этом устройстве. Размеры можно указать выше.</p>'}
let starting=false;async function initKitchen(){if(starting)return;starting=true
 try{const {mount}=await import('./kitchen3d.js');api=await mount($('canvas'),{extra:kitchenExtras,maxDpr:1.55,window:false,fitPortrait:{h:.61,w:1.01},wheel:'off',onFail:fail});if(!api)return fail();model();window.dispatchEvent(new Event("modelready"));all('#viewer button').forEach(b=>b.disabled=false)}catch(err){console.error(err);fail()}
}
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();initKitchen()}},{rootMargin:'320px'}).observe($('#viewer'))
if(pro)$('#top').textContent='Под углом'
$('#lamp').onclick=e=>{api.night(dark=!dark);e.target.textContent=dark?'День':'Вечер'}
$('#open').onclick=e=>{api.open(opened=!opened);e.target.textContent=opened?'Закрыть шкафы':'Открыть шкафы'}
$('#top').onclick=e=>{topView=!topView;api.view(topView?'top':eco?'front':'corner',matchMedia('(prefers-reduced-motion: reduce)').matches);e.target.textContent=topView?(eco?'Спереди':'Под углом'):'Сверху'}
const gallery=$('#gallery')
all('figure button').forEach(b=>b.onclick=()=>{const pic=b.querySelector('img');gallery.querySelector('img').src=pic.src;gallery.querySelector('img').alt=pic.alt;gallery.showModal()})
gallery.onclick=()=>gallery.close()
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const ob=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting)item.target.classList.add('seen')}))
 all('figure,.intro').forEach(i=>ob.observe(i))
 addEventListener('scroll',()=>document.body.style.setProperty('--shift',Math.min(scrollY,900)*.08+'px'),{passive:true})
}
$('#copy').onclick=async()=>{
 const field=$('#message');let ok=false
 try{await navigator.clipboard.writeText(field.value);ok=true}catch{field.select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Запрос скопирован ✓':'Скопируйте выделенный текст'
}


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
 if(!valid(f.phone))return
 add((f.person.value.trim()||'Гость')+' · Сайт\n'+f.phone.value+'\n'+$('#message').value,sample())
}
const dlg=$('dialog'),reply=$('#reply'),qs=['Что хотите заказать?','Какие примерно размеры?','На какой бюджет рассчитываете?','Когда нужна мебель?','Когда удобен замер?','Как вас зовут?','Ваш телефон для связи?']
let answers=[]
function ask(){reply.type=answers.length===6?'tel':'text';$('#question').textContent=qs[answers.length];reply.value='';reply.setCustomValidity('');$('#talk button').textContent=answers.length===6?'Добавить в демо':'Далее →';reply.focus()}
$('#chat').onclick=()=>{dlg.showModal();ask()};$('#close').onclick=()=>dlg.close()
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!reply.value.trim()||answers.length===6&&!valid(reply))return
 answers.push(reply.value.trim())
 if(answers.length<7)return ask()
 dlg.close();add(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]+'\n'+$('#message').value,sample());answers=[]
}
const chat=$('#chat'),controls=[...document.querySelectorAll('a,button:not(#chat),select,input,textarea,.upload,summary,canvas,.piece p,.legendText p,.ticket p,.story p,.foliohead h2,.tools p,.pick p')]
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


function kitchenExtras({T,cam,info}){
 if(pro)return dressKitchen(T,cam,info)
 if(eco)return
 const lathe=p=>new T.LatheGeometry(p.map(([x,y])=>new T.Vector2(x,y)),24)
 const dish=lathe([[0,0],[.069,0],[.108,.018],[.107,.023],[.068,.006],[0,.006]])
 const bowl=lathe([[0,0],[.05,0],[.076,.023],[.09,.075],[.084,.075],[.068,.026],[.047,.008],[0,.008]])
 const pot=lathe([[0,0],[.102,0],[.112,.01],[.112,.112],[.116,.116],[.112,.119],[.106,.116],[.106,.011],[0,.011]])
 const mug=lathe([[0,0],[.04,0],[.046,.10],[.041,.10],[.035,.007],[0,.007]])
 const loop=new T.TorusGeometry(.026,.005,8,18)
 const mat=(color,metalness=0)=>new T.MeshStandardMaterial({color,metalness,roughness:.36,side:T.DoubleSide})
 const cream=mat('#fff2d6'),fern=mat('#738872'),clay=mat('#bb7552'),steel=mat('#bcb7b1',.84)
 function put(g,geo,m,x,y,z){const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);g.add(obj);return obj}
 let previous
 return {late(){
  const {kit,items,slides}=info()
  if(!kit||kit===previous)return
  previous=kit
  for(const {o} of items){
   const box=o.children[0]
   if(!box?.isMesh||Math.abs(box.scale.z-.288)>.001||Math.abs(box.scale.y-.72)>.001)continue
   const x=box.position.x
   if(x<.145)continue
   const off=x>.249?.115:0
   for(let j=0;j<6;j++)put(o,dish,j===0?fern:cream,x-off,.009+j*.018,.165)
   if(off)for(let j=0;j<3;j++)put(o,bowl,j===2?clay:cream,x+off,.01+j*.029,.165)
   const count=Math.floor((x*2-.05)/.16)
   for(let j=0;j<count;j++){
    const u=x+(j-(count-1)/2)*.156-.012,m=[cream,fern,clay][j%3]
    put(o,mug,m,u,.37,.19);put(o,loop,m,u+.043,.421,.19)
   }
  }
  for(const {g} of slides){
   const box=g.children.find(c=>c.isMesh&&Math.abs(c.scale.z-.48)<.001)
   if(!box||box.scale.x<.34||box.scale.y<.15)continue
   const y=-.009-box.scale.y/2
   put(g,pot,steel,0,y,-.15)
   for(const side of [-1,1])put(g,loop,steel,side*.114,y+.095,-.15).rotation.x=Math.PI/2
  }
 }}
}
const lead=$('.lead'),knob=$('#switch')
if(pro){
 const input=$('#reveal')
 input.oninput=()=>lead.style.setProperty('--pos',input.value+'%')
}else if(eco){
 knob.onclick=()=>{const dusk=lead.classList.toggle('dusk');knob.setAttribute('aria-pressed',String(dusk));dark=dusk;if(api)api.night(dark);$('#lamp').textContent=dark?'День':'Вечер'}
 $('#film').onclick=e=>{e.target.textContent=$('.film').classList.toggle('next')?'02 / 02 →':'01 / 02 →'}
}else{
 const choices=all('.choices button'),pins=all('.hot')
 knob.onclick=()=>{const closed=lead.classList.toggle('shut');knob.setAttribute('aria-pressed',String(!closed));knob.innerHTML=closed?'Открыть шкафы <span>+</span>':'Закрыть шкафы <span>−</span>';pins.forEach(b=>b.disabled=closed)}
 choices.forEach((b,i)=>{
  pins[i].onclick=b.onclick=()=>{
   const on=b.getAttribute('aria-pressed')!=='true'
   for(const node of [b,pins[i]])node.setAttribute('aria-pressed',String(on))
   b.querySelector('i').textContent=pins[i].textContent=on?'✓':'+'
   const list=choices.filter(t=>t.getAttribute('aria-pressed')==='true').map(t=>t.querySelector('small').textContent.toLowerCase())
   wish=list.length?'Для хранения нужны '+list.join(', ')+'.\n':''
   $('#selection').textContent=list.length?'В запросе '+list.length+' из 2 · Перейти ↗':'К запросу ↗'
   $('#picked').textContent=list.length?'Для проекта выбрано '+list.length+' из 2':''
   update()
  }
 })
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const sync=()=>{const t=Math.min(1,scrollY/Math.max(1,lead.offsetHeight));lead.style.setProperty('--scale',1+t*.055)}
 addEventListener('scroll',sync,{passive:true});sync()
}
const sheets=all('[data-idx]'),like=$('#like'),book=$('.book')
let page=0,selection=-1,fromX,fromY,swiped=false
function stateLike(){
 like.setAttribute('aria-pressed',String(page===selection))
 like.textContent=selection===page?'В запросе ✓  Убрать':selection<0?'Добавить в запрос ＋':'Заменить пример ↗'
}
function showPage(n){
 page=(n+sheets.length)%sheets.length
 for(const s of sheets)s.setAttribute('aria-pressed',String(+s.dataset.idx===page))
 for(const el of all('[data-page]'))el.hidden=+el.dataset.page!==page
 $('#number').value='0'+(page+1)+' / 0'+sheets.length
 stateLike()
}
sheets.forEach((s,i)=>s.onclick=()=>showPage(i))
all('.arrows button').forEach((el,i)=>el.onclick=()=>showPage(page+(i?1:-1)))
book.ontouchstart=e=>{fromX=e.touches[0].clientX;fromY=e.touches[0].clientY;swiped=false}
book.ontouchend=e=>{
 const x=e.changedTouches[0].clientX-fromX,y=e.changedTouches[0].clientY-fromY
 if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.5){swiped=true;showPage(page+(x<0?1:-1))}
}
book.addEventListener('click',e=>{if(swiped&&e.detail){swiped=false;e.stopImmediatePropagation()}},true)
like.onclick=()=>{
 selection=selection===page?-1:page
 reference=selection<0?'':'Нравится пример «'+all('.book img')[selection].alt+'».\n'
 stateLike();update()
}
$('#prepare').onclick=e=>{
 const button=e.currentTarget
 form.hidden=!form.hidden;button.setAttribute('aria-expanded',String(!form.hidden))
 button.innerHTML=form.hidden?button.dataset.original:'Свернуть запрос <span>↑</span>'
 if(!form.hidden)button.scrollIntoView({block:'start'})
}
$('#prepare').dataset.original=$('#prepare').innerHTML
if(pro){
 const stage=$('#model')
 function mode(solid){
  stage.classList.toggle('solid',solid)
  $('#paper').inert=solid;$('#viewer').inert=!solid
  $('#drawMode').setAttribute('aria-pressed',String(!solid));$('#solidMode').setAttribute('aria-pressed',String(solid))
  $('#swap').innerHTML=solid?'Вернуться к плану <span>↖</span>':'Собрать в 3D <span>↗</span>'
  $('#guide').textContent=solid?'Вращайте модель пальцем. Длины стен можно менять здесь же.':'Тяните за круглые метки на плане или двигайте ползунки.'
  if(solid){topView=false;api?.resize();api?.view('corner',matchMedia('(prefers-reduced-motion: reduce)').matches);if($('#top'))$('#top').textContent='Сверху'}
 }
 $('#drawMode').onclick=()=>mode(false);$('#solidMode').onclick=()=>mode(true)
 $('#swap').onclick=()=>{mode(!stage.classList.contains('solid'));$('.instrument').scrollIntoView({block:'nearest'})}
 $('#savePlan').onclick=()=>$('#download').click();mode(false)
}
if(eco){
 function setNight(){document.body.classList.toggle('night',dark);lead.classList.toggle('dusk',dark);knob.setAttribute('aria-pressed',String(dark))}
 knob.addEventListener('click',setNight);$('#lamp').addEventListener('click',setNight)
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const photos=all('.depth'),targets=all('.foliohead,.ticket,.pick,.signature,.endTitle,.workshop,.measureTitle')
 const watch=new IntersectionObserver(entries=>{for(const t of entries)if(t.isIntersecting){t.target.classList.add('arrived');watch.unobserve(t.target)}},{threshold:.08})
 targets.forEach(el=>watch.observe(el))
 let queued=false
 function paint(){queued=false;for(const image of photos){
 const r=image.getBoundingClientRect()
 const t=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)))
 image.style.setProperty('--drift',(t*13-6.5)+'%')
 image.style.setProperty('--grow',1.18+(1-t)*.12)
 }}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(paint)}},{passive:true});paint()
}
if(eco){
 const atlas=el('div')
 atlas.className='atlas'
 atlas.innerHTML='<img loading="lazy" src="img/1.webp" alt="Кухня в квартире, общий вид">'
 const info=$('.legendText')
 $('.foliohead').after(atlas)
 const text=el('h3')
 info.prepend(text)
 function reveal(n){
  text.textContent=all('.book img')[n].alt
  if(n>0)info.prepend(book)
  book.hidden=n===0
 }
 sheets.forEach((s,i)=>{
  s.setAttribute('aria-label',all('.book img')[i].alt)
  s.innerHTML='<span>0'+(i+1)+'</span>'
  atlas.append(s);s.onclick=()=>{showPage(i);reveal(i)}
 })
 $('.index').remove()
 book.ontouchstart=book.ontouchend=null
 info.prepend(book);reveal(0)
}else if(pro){
 const figs=all('.book figure')
 sheets.forEach((s,i)=>{
  const panel=el('div')
  panel.className='piece'
  const note=$('.legendText [data-page="'+i+'"]')
  const pick=el('button')
  pick.className='ref'
  pick.textContent='Выбрать деталь ＋'
  panel.append(figs[i],s,note,pick)
  book.append(panel)
  pick.onclick=s.onclick=()=>{
   page=i;like.click()
   all('.ref').forEach((b,k)=>{b.textContent=k===selection?'В запросе ✓  Убрать':'Выбрать деталь ＋'})
   sheets.forEach((button,k)=>button.setAttribute('aria-pressed',String(k===selection)))
  }
  figs[i].hidden=note.hidden=false
  s.setAttribute('aria-pressed','false')
 })
 book.ontouchstart=book.ontouchend=null
}else{
 let visible=false
 function preview(){
  if(!api||!visible)return
  const image=$('.notePic')
  try{const src=api.picture();if(src.length>300){image.src=src;image.alt='Ваш вариант кухни в 3D'}}catch{}
 }
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible){preview();setTimeout(preview,750)}}).observe($('#request'))
 window.addEventListener('modelready',preview)
}
// Съёмка идёт в той же сцене, которую посетитель редактирует.
const movie=$('#movie'),frame=$('#frame'),viewer=$('#viewer'),seek=$('#seekFilm'),play=$('#pauseFilm')
let pot=null,broken=false,runId=0,position=0,last=0,paused=true,ready=false,shotIndex=-1,previousNight=false,previousOpen=false
function dressKitchen(T,cam,info){
 const enamel=new T.MeshStandardMaterial({color:0x0b36ce,roughness:.2,metalness:.28})
 const knob=new T.MeshStandardMaterial({color:0x20232b,roughness:.28,metalness:.45})
 const lip=new T.MeshStandardMaterial({color:0x99a3ae,roughness:.28,metalness:.8})
 const lathe=coords=>new T.LatheGeometry(coords.map(([r,y])=>new T.Vector2(r,y)),56)
 const body=lathe([[0,0],[.09,0],[.107,.003],[.114,.01],[.119,.025],[.12,.093],[.123,.096],[.12,.1],[0,.1]])
 const lid=lathe([[0,.1],[.122,.1],[.123,.105],[.119,.109],[.106,.11],[.078,.124],[.043,.132],[0,.134]])
 const handle=lathe([[0,.133],[.015,.133],[.014,.143],[.024,.15],[.024,.156],[.021,.158],[0,.158]])
 const ring=new T.TorusGeometry(.121,.0019,8,56)
 const ear=new T.TorusGeometry(.027,.006,10,28)
 const strips=new T.BoxGeometry(1,1,1)
 const groove=new T.MeshStandardMaterial({color:0xb8a991,roughness:.7})
 const paint=new T.MeshStandardMaterial({color:0xfaf5ea,roughness:.35})
 function trim(group){
  const front=group.children[0]
  if(!front?.geometry)return
  front.geometry.computeBoundingBox()
  const size=front.geometry.boundingBox.getSize(new T.Vector3())
  const w=size.x,h=size.y,x=front.position.x
  if(w<.18||h<.1)return
  function bar(x,y,width,height,material,depth){
   const b=put(group,strips,material);b.scale.set(width,height,depth);b.position.set(x,y,.0178+depth/2)
  }
  for(const a of [-1,1]){
   bar(x+a*(w/2-.022),0,.004,h-.043,groove,.001)
   bar(x,a*(h/2-.022),w-.044,.004,groove,.001)
   bar(x+a*(w/2-.011),0,.02,h-.003,paint,.003)
   bar(x,a*(h/2-.011),w-.041,.02,paint,.003)
  }
 }
 const grain=new T.TextureLoader().load('./img/grain.webp',()=>api?.kick())
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=4
 let loaded,modules=[],stripsLED=[],woods=[]
 function put(g,geo,mat){const m=new T.Mesh(geo,mat);g.add(m);return m}
 return {late(){
  const z=topView&&!movie.open?1.12:1
  if(cam.zoom!==z){cam.zoom=z;cam.updateProjectionMatrix()}
  const {kit,items}=info()
  if(!kit)return
  if(loaded===kit){
   for(const m of woods)m.map=grain
   for(const strip of stripsLED)strip.visible=!movie.open||position>3.32
   for(const {o,y,z,at,up} of modules){
    const t=movie.open&&ready?clamp((position-at)/.86):1
    const left=(1-t)**3
    o.visible=t>0;o.scale.y=1-(1-clamp(t*2.35))**3
    o.position.y=y+(up?.47:0)*left
    o.position.z=z+(up?.16:.53)*left
   }
   return
  }
  const {doors,slides}=info()
  for(const {piv} of doors)trim(piv.children[0])
  for(const {g} of slides)trim(g)
  stripsLED=[]
  kit.traverse(o=>{
   if(o.material?.map?.image?.src?.includes('oak.webp')){if(!woods.includes(o.material))woods.push(o.material);o.material.map=grain}
   if(o.isMesh&&Math.abs(o.scale.y-.008)<.0001&&Math.abs(o.scale.z-.014)<.0001)stripsLED.push(o)
  })
  const base=items.filter(it=>!it.m&&it.o.position.y<1)
  const wall=items.filter(it=>!it.m&&it.o.position.y>=1)
  const group=(list,start,duration,up)=>list.map(({o},i)=>({o,y:o.position.y,z:o.position.z,at:start+duration*i/list.length,up}))
  modules=[...group(base,-.37,1.58,false),...group(wall,1.58,1.2,true)]

  loaded=kit;pot=null
  for(const item of items){
   if(!item.m)continue
   const plate=item.o.children.find(n=>n.isMesh&&Math.abs(n.scale.y-.008)<.0001&&Math.abs(n.scale.z-.5)<.0001)
   if(!plate)continue
   pot=new T.Group();pot.position.copy(plate.position);pot.position.y+=.005;pot.position.x+=plate.scale.x*.232;pot.position.z+=.12
   item.o.add(pot);put(pot,body,enamel);put(pot,lid,enamel);put(pot,handle,knob)
   const rim=put(pot,ring,lip);rim.rotation.x=Math.PI/2;rim.position.y=.1
   for(const side of [-1,1]){const e=put(pot,ear,enamel);e.rotation.x=Math.PI/2;e.position.set(.13*side,.082,0);e.scale.y=1.38}
   pot.updateWorldMatrix(true,false)
   break
  }
 }}
}
function filmFailed(){
 broken=true;cancelAnimationFrame(runId)
 if(movie.open)movie.close()
 for(const b of all('.watch')){b.disabled=true;b.textContent='Для просмотра нужен WebGL'}
}
const clamp=v=>Math.max(0,Math.min(v,1))
function filmFrame(t){
 const phase=t<3.8?0:t<6.45?1:2
 const turn=shape.value==='corner',slim=viewer.offsetWidth<viewer.offsetHeight
 const series=['Сборка кухни','На уровне столешницы','Вечерний свет']
 let start,end,f
 if(phase===0){
  start={az:turn?.18:-.26,el:1.26,zm:.96,fov:32}
  end={az:turn?.75:.27,el:.29,zm:.9,fov:36}
  f=t/4.15
 }else if(phase===1){
  const pt=pot?pot.getWorldPosition(pot.position.clone()).toArray():api.anchor('top')
  pt[1]=.992
  const side=pot&&turn&&pt[0]<.5
  const az=side?Math.PI/2:0
  start={target:pt,d:slim?1.38:1.16,fov:28,el:.39,az:az+(side?-.64:.68)}
  end={target:pt,d:slim?1.04:.88,fov:29,el:.16,az:az+(side?-.12:.12)}
  f=(t-3.8)/2.65
 }else{
  start={az:turn?.78:-.28,el:.19,zm:.82,fov:34}
  end={az:turn?.56:-.03,el:.115,zm:1,fov:34}
  f=(t-6.45)/3.55
 }
 api.appear(clamp((t-1.11)/1.67))
 if(phase!==1){
  for(const cam of [start,end]){
   if(+A.value<230&&phase===2){
    cam.az=turn?.62:-.08
    cam.sx=turn?.04:0
    cam.zm*=.9
   }
   cam.sy=slim?-.065:-.04
   cam.zm*=slim?(+A.value>300?1.18:1.04):1.06
  }
  if(phase===2&&slim)start.zm*=1.08
 }
 if(phase!==shotIndex){api.shot(start,0);shotIndex=phase;api.night(phase===2);movie.classList.toggle('evening',phase===2);$('#caption').textContent=phase===1&&!pot?'Рабочая зона':series[phase]}
 api.blend(start,end,clamp(f),phase!==1)
 seek.value=t;$('#timeFilm').value='0:'+String(Math.floor(t)).padStart(2,'0')
}
function tick(now){
 if(!movie.open||paused)return
 position=Math.min(10,position+Math.min(.1,(now-last)/1000))
 last=now;filmFrame(position)
 if(position>=10){setPaused(true);$('#caption').textContent='Кухня собрана';return}
 runId=requestAnimationFrame(tick)
}
function setPaused(value){
 paused=value;cancelAnimationFrame(runId);play.textContent=position>=10?'↻':paused?'▶':'Ⅱ'
 play.setAttribute('aria-label',position>=10?'Повторить':paused?'Продолжить':'Пауза')
 if(!paused){last=performance.now();runId=requestAnimationFrame(tick)}
}
function project(){
 if(!movie.open||!api||ready)return
 position=0;ready=true;play.disabled=seek.disabled=false;api.resize();api.open(false);api.night(false)
 position=0;shotIndex=-1;filmFrame(0);setPaused(false)
}
function showFilm(){
 if(broken||movie.open)return;movie.classList.remove('evening')
 previousNight=dark;previousOpen=opened
 ready=false;play.disabled=seek.disabled=true
 $('#caption').textContent='Готовим модель'
 $('#meter').textContent='3D  /  '+$('#dims').textContent
 viewer.inert=false;frame.append(viewer);movie.showModal()
 if(api)project();else initKitchen()
}
window.addEventListener('modelready',project)
all('.watch').forEach(button=>button.onclick=showFilm)
play.onclick=()=>{if(position>=10){position=0;shotIndex=-1}setPaused(!paused)}
seek.oninput=()=>{position=+seek.value;filmFrame(position);setPaused(true)}
$('#dismiss').onclick=()=>movie.close('cancel')
$('#finishFilm').onclick=()=>movie.close('edit')
movie.onclose=()=>{
 cancelAnimationFrame(runId);paused=true;ready=false
 $('#model').append(viewer)
 const edit=movie.returnValue==='edit'
 movie.returnValue=''
 if(edit){$('#solidMode').click();$('.instrument').scrollIntoView({block:'center'})}
 else viewer.inert=!$('#model').classList.contains('solid')
 if(api&&!broken){
  api.shot(null,.12);api.appear(1);api.open(previousOpen);api.night(previousNight);api.resize()
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&movie.open&&ready)setPaused(true)})
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const slider=$('#reveal')
 let touched=false
 for(const event of ['pointerdown','keydown','input'])slider.addEventListener(event,()=>touched=true,{once:true})
 const began=performance.now()
 function reveal(now){
  if(touched||movie.open)return
  const p=clamp((now-began)/1650)
  slider.value=Math.round(38+47*Math.pow(1-p,3))
  lead.style.setProperty('--pos',slider.value+'%')
  if(p<1)requestAnimationFrame(reveal)
 }
 requestAnimationFrame(reveal)
}