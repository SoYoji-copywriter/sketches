const $=id=>document.getElementById(id),one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),mark=(el,b)=>el.setAttribute('aria-pressed',String(b))
const tones=[['Терракота','#cc542b'],['Хвоя','#347566'],['Горчица','#d39b35'],['Индиго','#445788'],['Слива','#8a4355']]
const jobs=[['Порвалась ткань','Снимите разрыв и ближайший шов. Так будет видно, на какой детали повреждение.'],['Просело сиденье','Сфотографируйте сиденье сбоку без нагрузки, чтобы был виден перепад высоты.'],['Заедает механизм','Покажите, в каком положении застрял диван. Не пытайтесь разложить его силой.'],['Другое','Сделайте общий снимок и опишите, что хотите изменить.']]
const steps=[['Осмотр','Сначала покажите диван целиком и отметьте повреждение. Это поможет обсудить, достаточно ли заменить обивку.'],['Основа','При просадке сиденья проверяют наполнитель и опоры. Мастер уточнит, какие детали можно оставить.'],['Новая обивка','После согласования материалов ткань раскраивают, сшивают и натягивают на детали. Затем проверяют, как складывается диван.']]
let sweep=0,sofa,choice=0,job=0,page=-1,position=60,auto=true,pending=false
const card=$('product'),sticky=$('sticky')
function seam(){
 const fraction=page===0?position/100:1
 card.style.setProperty('--cut',fraction*100+'%')
 $('seam').style.left=Math.min(94,Math.max(6,position))+'%'
 $('split').value=position
 $('split').setAttribute('aria-valuetext',position+'% · '+tones[choice][0])
 sofa?.seam(fraction,tones[choice][1])
}
function tone(i,reset=true){
 choice=i
 all('[data-tone]').forEach(b=>mark(b,+b.dataset.tone===choice))
 $('current').textContent=$('chosen').textContent=tones[i][0]
 $('fresh').style.backgroundImage='url(img/fabric'+i+'.webp)'
 if(reset){auto=false;if(position<30)position=65}
 seam()
}
all('.swatches').forEach(el=>tones.forEach(([label,c],i)=>{
 const b=document.createElement('button');b.type='button';b.dataset.tone=i;b.style.setProperty('--color',c);b.title=label;b.setAttribute('aria-label',label);b.onclick=()=>tone(i);el.append(b)
}))
$('split').oninput=e=>{auto=false;position=+e.target.value;seam()}
$('split').onpointerdown=()=>auto=false
function newStep(p){
 page=p
 sticky.dataset.page=p
 cancelAnimationFrame(sweep)
 sticky.classList.toggle('work',page>0)
 for(const id of ['intro','palette'])$(id).hidden=page!==0
 $('story').hidden=p===0||p===4;$('issue').hidden=p!==4
 $('split').disabled=p!==0
 if(p>0&&p<4){
  $('storyTitle').textContent=steps[p-1][0];$('storyText').textContent=steps[p-1][1]
  all('[data-step]').forEach(b=>mark(b,+b.dataset.step===page))
  $('nextStep').textContent=p===3?'Выбрать проблему ↓':'Дальше ↓'
  if(!reduce.matches&&p>1)$('story').animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:380})
 }
 seam();model();defect()
 if(page===3&&!reduce.matches){
  const start=performance.now()
  function stitch(t){
   if(page!==3)return
   const x=Math.min(1,(t-start)/1250)
   sofa?.seam(x*x*(3-2*x),tones[choice][1])
   if(x<1)sweep=requestAnimationFrame(stitch)
  }
  sweep=requestAnimationFrame(stitch)
 }
}
function defect(){
 const spot=$('defect')
 spot.hidden=page!==4||job===3
 const coords=[[33,54],[53,57],[68,64],[50,50]][job]
 spot.style.left=coords[0]+'%';spot.style.top=coords[1]+'%'
}
function model(){
 const opened=page===2||page===4&&job===1
 const flat=page===4&&job===2
 if(!sofa){
  $('fresh').style.backgroundImage='url(img/'+(flat?'flat':opened?'box':'fabric'+choice)+'.webp)'
  return
 }
 if(page===0||reduce.matches){sofa.pose(flat,opened);return}
 if(flat){sofa.box(false);sofa.unfold(true)}
 else{sofa.unfold(false);sofa.box(opened)}
}
function draw(){
 pending=false
 const r=$('tour').getBoundingClientRect()
 const t=Math.max(0,Math.min(4,-r.top/(r.height-sticky.offsetHeight)*4))
 const chapter=Math.min(4,Math.floor(t+.45))
 if(page!==chapter)newStep(chapter)
 sticky.style.setProperty('--line',Math.min(100,t/3*100)+'%')
 const photoRect=$('photo').getBoundingClientRect()
 $('helper').classList.toggle('small',photoRect.top<innerHeight&&photoRect.bottom>0)
 const pan=reduce.matches?+(chapter>0):Math.min(1,Math.max(0,(t-.36)/.39))
 sticky.style.setProperty('--offset',Math.max(0,r.top)+'px')
 sticky.style.setProperty('--pan',pan*pan*(3-2*pan))
 const blend=reduce.matches?0:Math.min(1,Math.max(0,(t-.36)/.39))
 $('intro').style.opacity=$('palette').style.opacity=reduce.matches?1:Math.max(0,1-blend*4)
 $('story').style.opacity=reduce.matches?1:Math.max(0,blend*4-3)
 if(r.bottom>=0&&r.top<innerHeight)sofa?.inspect(reduce.matches?0:Math.min(1,t/2))
}
function frame(){if(!pending){pending=true;requestAnimationFrame(draw)}}
function go(i){scrollTo(0,$('tour').offsetTop+i/4*($('tour').offsetHeight-sticky.offsetHeight))}
all('[data-step]').forEach(b=>b.onclick=()=>go(+b.dataset.step))
$('nextStep').onclick=()=>go(Math.min(4,page+1))
addEventListener('scroll',frame,{passive:true})
addEventListener('resize',()=>{frame();requestAnimationFrame(seam)})
function selectJob(i){
 job=i;$('tip').textContent=jobs[i][1];$('job').selectedIndex=i
 all('#types button').forEach((b,k)=>mark(b,k===i));$('fabric').hidden=i===2
 if(page===4){model();defect()}
}
jobs.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>selectJob(i);$('types').append(b)
 $('job').add(new Option(name,i))
})
$('job').onchange=e=>selectJob(+e.target.value)
draw();tone(0,false);selectJob(0)
async function start(){
 const {mount}=await import('./sofa3d.js')
 sofa=await mount($('sofa'),{maxDpr:1.55,drag:true,onFail:simple,cfg:{arm:'soft',length:2620,color:tones[0][1],accent:'#efc577',pillows:2}})
 if(!sofa)return simple()
 card.classList.remove('simple')
 seam();model();defect()
 if(page===3&&!reduce.matches){
  const start=performance.now()
  function stitch(t){
   if(page!==3)return
   const x=Math.min(1,(t-start)/1250)
   sofa?.seam(x*x*(3-2*x),tones[choice][1])
   if(x<1)sweep=requestAnimationFrame(stitch)
  }
  sweep=requestAnimationFrame(stitch)
 };draw()
 const start=performance.now()
 function animate(t){
  if(!auto||page!==0)return
  const p=Math.min(1,(t-start)/1200)
  position=32+Math.round(30*p*p*(3-2*p));seam()
  if(p<1)requestAnimationFrame(animate)
 }
 if(!reduce.matches)requestAnimationFrame(animate)
}
function simple(){sofa=null;card.classList.add('simple');model()}
if(location.protocol==='file:')simple();else start().catch(simple)
const picture=$('picture'),pic=$('preview'),file=$('file'),marker=$('marker')
let photoBlob=null,source='',point=null,example=false
function showPic(src,demo){
 if(source.startsWith('blob:'))URL.revokeObjectURL(source)
 source=src;example=demo
 point=null;marker.hidden=true
 pic.onerror=()=>{clearPic();$('warn').textContent='Не удалось открыть фото. Попробуйте JPEG, PNG или WebP.'}
 pic.src=src;picture.hidden=false;$('drop').hidden=true;$('sample').hidden=true;$('remove').hidden=false
 $('warn').textContent=(demo?'Учебный снимок 3D-модели. ':'')+'Нажмите на место повреждения.'
}
function clearPic(){
 if(source.startsWith('blob:'))URL.revokeObjectURL(source)
 source='';point=null;example=false;file.value='';pic.removeAttribute('src')
 picture.hidden=true;$('drop').hidden=false;$('sample').hidden=false;$('remove').hidden=true;$('unmark').hidden=true;$('warn').textContent=''
}
function loadFile(f){
 if(!f)return
 if(!f.type.startsWith('image/')){$('warn').textContent='Выберите файл изображения.';return}
 photoBlob=f;showPic(URL.createObjectURL(f),false)
}
file.onchange=()=>loadFile(file.files[0])
$('drop').ondragover=e=>e.preventDefault()
$('drop').ondrop=e=>{e.preventDefault();loadFile(e.dataTransfer.files[0])}
$('sample').onclick=()=>showPic('img/example.webp',true)
$('remove').onclick=clearPic
$('unmark').onclick=()=>{point=null;marker.hidden=true;$('unmark').hidden=true;$('warn').textContent='Нажмите на место повреждения.'}
function markAt(x,y){
 point=[x,y].map(v=>Math.max(0,Math.min(100,v)))
 marker.style.left=point[0]+'%';marker.style.top=point[1]+'%';marker.hidden=false;$('unmark').hidden=false
 $('warn').textContent=(example?'Учебный снимок. ':'')+'Метка добавлена. Можно перенести её на другое место.'
}
function place(e){
 const r=pic.getBoundingClientRect();markAt(100*(e.clientX-r.left)/r.width,100*(e.clientY-r.top)/r.height)
}
pic.tabIndex=0;pic.setAttribute('role','button');pic.setAttribute('aria-label','Поставить отметку на снимке')
pic.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();markAt(50,50);marker.focus()}}
pic.onclick=place
marker.onpointerdown=e=>{marker.setPointerCapture(e.pointerId)}
marker.onpointermove=e=>{if(marker.hasPointerCapture(e.pointerId))place(e)}
marker.onkeydown=e=>{
 if(!point)return
 const shift={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key]
 if(shift){e.preventDefault();markAt(point[0]+shift[0],point[1]+shift[1])}
}
function markedImage(src,xy){
 const div=document.createElement('div');div.className='marked'
 const img=new Image();img.src=src;img.alt='Мебель в заявке';div.append(img)
 if(xy){const m=document.createElement('span');m.textContent='+';m.className='spot';m.style.left=xy[0]+'%';m.style.top=xy[1]+'%';div.append(m)}
 return div
}
const columns=['Заявка','Осмотр','Смета','Ремонт','Выдача']
const sampleCards=['Вера · Сайт\nКресло 90 см\nУточнить размеры','Илья · Чат\nДиван 230 см\nПроверить механизм','Алина · WhatsApp\nДва стула\nВыбрать ткань','Павел · Сайт\nСофа 180 см\nОбновить наполнитель','Марина · Чат\nКресло\nСогласовать время']
columns.forEach((s,i)=>{
 const col=document.createElement('div');col.className='col';col.textContent=s
 const c=document.createElement('div');c.className='card';c.textContent=sampleCards[i];col.append(c);$('board').append(col)
})
function addCard(text,img){
 const c=document.createElement('div');c.className='card new';c.textContent=text+'\nЗадача: перезвонить'
 if(img)c.append(img)
 const first=$('board').firstElementChild;first.insertBefore(c,first.firstElementChild)
 $('crm').open=true;$('board').scrollLeft=0
}
$('request').onsubmit=e=>{
 e.preventDefault()
 if(!source){$('warn').textContent='Добавьте фото или выберите учебный снимок.';$('pad').scrollIntoView({block:'center'});return}
 const summary=[$('kind').value+($('width').value?' · '+$('width').value+' см':''),jobs[job][0],job!==2?'Обивка: '+tones[choice][0]:'',$('comment').value,example?'Учебный снимок':''].filter(Boolean).join('\n')
 $('summary').textContent=summary
 const copy=example?source:URL.createObjectURL(photoBlob)
 const tagged=markedImage(copy,point)
 one('.ticketImg').replaceChildren(tagged)
 addCard($('client').value+' · Сайт\n'+$('phone').value+'\n'+summary,tagged.cloneNode(true))
 $('ticket').hidden=false;$('ticket').scrollIntoView()
}
const questions=['Что нужно отремонтировать?','Что случилось с мебелью?','Какие примерные размеры?','Когда удобно принять звонок?','Как к вам обращаться?','Оставьте контактный номер']
let answers=[]
function ask(){
 const i=answers.length
 $('ask').textContent=questions[i]
 $('answer').value='';$('answer').type=i===5?'tel':'text';$('answer').pattern=i===5?$('phone').pattern:$('client').pattern
 $('answer').placeholder=i===5?'+7 999 000-00-00':i===0?'Диван, кресло или стул':'Ваш ответ'
 $('continue').textContent=i===5?'Посмотреть заявку':'Дальше';$('answer').focus()
}
$('helper').onclick=()=>{$('chat').showModal();ask()};$('close').onclick=()=>$('chat').close()
$('bot').onsubmit=e=>{
 e.preventDefault();answers.push($('answer').value.trim())
 if(answers.length<6)return ask()
 $('chat').close();addCard(answers[4]+' · Чат\n'+answers[5]+'\n'+answers[0]+' · '+answers[1]+'\nРазмеры: '+answers[2]+'\nПозвонить: '+answers[3]);answers=[];$('crm').scrollIntoView()
}