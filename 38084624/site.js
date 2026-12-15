const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const names=['Дуб','Орех','Шалфей','Лён'], colors=['#a0613c','#623821','#849374','#e4decb']
const projects=[
 {name:'Дзержинского',title:'Дзержинского, 27/2',text:'Рельефные фасады продолжаются до потолка. За стеклом видно посуду, а мелкая мозаика огибает угол рабочей зоны.',photos:[[29,'Кухня в углу комнаты'],[31,'Стекло в верхнем ряду'],[27,'Мозаика над столешницей'],[26,'Рабочая поверхность'],[33,'Угловая секция']],layout:1},
 {name:'Дерево и графит',title:'Дерево и графит',text:'Верхний ряд почти сливается с фартуком. Светлая столешница отделяет его от рисунка дерева внизу.',photos:[[12,'Два цвета на одной кухне'],[4,'Поворот гарнитура']],layout:1},
 {name:'Хранение',title:'За высокими дверями',text:'Когда в прихожей мало места, важна глубина шкафа. Сравните светлые дверцы и внутреннее наполнение на двух примерах из мастерской.',photos:[[13,'Шкаф в прихожей'],[36,'Выдвижные секции']],layout:-1},
 {name:'За решёткой',title:'Как открыть доступ к батарее?',text:'В Якутске клиентка попросила оставить доступ к батарее. Мастера закрыли её решётчатыми дверцами. Откройте их, чтобы увидеть вентиль.',photos:[],layout:-1}]
let page=0,frameIndex=0
function animate(el,dx=0){
 if(!reduced.matches)el.animate([{opacity:.25,transform:'translateX('+dx+'px)'},{opacity:1,transform:'translateX(0)'}],{duration:420,easing:'cubic-bezier(.15,.7,.2,1)'})
}
function mark(el,val){el.setAttribute('aria-pressed',String(val))}
function button(parent,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b
}
function frame(i){
 const arr=projects[page].photos
 if(!arr.length)return
 frameIndex=(i+arr.length)%arr.length
 const [file,name]=arr[frameIndex]
 for(const id of ['mainShot','enlarge']){
  $(id).src='img/'+file+'.jpg';$(id).alt=name
 }
 $('legend').textContent=$('caption').textContent=name
 $('shotIndex').textContent=frameIndex+1+' / '+arr.length
 Array.from($('strip').children).forEach((el,k)=>mark(el,k===frameIndex))
 animate($('mainShot'),12)
}
function project(i){
 page=(i+projects.length)%projects.length
 const entry=projects[page]
 $('title').textContent=entry.title;$('text').textContent=entry.text
 $('number').textContent='0'+(page+1);$('folio').textContent=page+1+' / '+projects.length
 $('zoom').hidden=!entry.photos.length;$('detail').hidden=!!entry.photos.length
 $('strip').replaceChildren()
 $('strip').hidden=!entry.photos.length
 $('spread').classList.toggle('sketch',!entry.photos.length)
 entry.photos.forEach(([file,name],k)=>{
  const b=button($('strip'),'',()=>frame(k)),img=new Image()
  img.src='img/'+file+'.jpg';img.alt=name;b.append(img)
 })
 $('like').textContent=entry.layout>=0?'Взять за основу':page===2?'Обсудить шкаф':'Учесть в моей кухне'
 $('legend').textContent='Эскиз по отзыву клиента';$('shotIndex').textContent=''
 frame(0);animate($('article'),-15)
 Array.from($('contents').children).forEach((el,k)=>mark(el,k===page))
}
projects.forEach((v,k)=>button($('contents'),v.name,()=>project(k)))
project(0)
$('prev').onclick=()=>project(page-1);$('next').onclick=()=>project(page+1)
$('zoom').onclick=()=>$('light').showModal()
$('back').onclick=()=>frame(frameIndex-1);$('ahead').onclick=()=>frame(frameIndex+1)
$('light').onkeydown=e=>{if(e.key==='ArrowRight')frame(frameIndex+1);if(e.key==='ArrowLeft')frame(frameIndex-1)}
let swipe
$('frame').addEventListener('touchstart',e=>swipe=e.touches[0],{passive:true})
$('frame').addEventListener('touchend',e=>{
 if(!swipe)return
 const x=e.changedTouches[0].clientX-swipe.clientX,y=e.changedTouches[0].clientY-swipe.clientY
 if(Math.abs(x)>Math.max(46,Math.abs(y)))project(page+(x<0?1:-1))
 swipe=null
},{passive:true})
$('toggleDoor').onclick=()=>{
 const open=$('toggleDoor').getAttribute('aria-expanded')!=='true'
 $('toggleDoor').setAttribute('aria-expanded',String(open))
 $('toggleDoor').textContent=open?'Закрыть дверцы':'Открыть дверцы'
 $('detail').style.setProperty('--p',open?1:0)
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
const plans=[
 ['Прямая','straight',[360],'M3 5H37'],
 ['Угловая','corner',[320,210],'M4 28V5H37'],
 ['П-образная','u',[220,330,210],'M4 28V5H36V28'],
 ['С островом','island',[420],'M3 5H37M11 23H29']
]
const defs={
 facade:[['ЛДСП',0,'plastic'],['МДФ в плёнке',12000,'film'],['МДФ с эмалью',22000,'enamel'],['Массив',44000,'wood']],
 top:[['Пластик',0,'ldsp','#ddd0b6'],['Акрил',19000,'stone','#f7f5ef'],['Кварц',31000,'quartz','#534e48']],
 hardware:[['Стандарт',0],['С доводчиками',6800]]
}
let layout=3,choice=0,settings={facade:1,top:1,hardware:0},kitchen=null,roomApi=null,night=false,planView=false,doors=false,activeSide=-1,snapTimer
const money=x=>(Math.round(x/1000)*1000).toLocaleString('ru-RU')
const chosen=k=>defs[k][settings[k]]
const labelOfSide=i=>[['Длина стены'],['Основная стена','Левая сторона'],['Слева','По центру','Справа'],['Длина стены']][layout][i]
function drawLengths(){
 $('lengths').replaceChildren()
 plans[layout][2].forEach((v,i)=>{
  const min=layout===2&&i===1?240:layout===3?240:layout===0?180:140
  const el=document.createElement('div')
  el.innerHTML='<div class="lenTop"><label for="slider'+i+'">'+labelOfSide(i)+'</label><label><input aria-label="'+labelOfSide(i)+' в сантиметрах" type="number" step="5" min="'+min+'" max="600" value="'+v+'">см</label></div><input id="slider'+i+'" type="range" step="5" min="'+min+'" max="600" value="'+v+'">'
  const [num,rng]=el.querySelectorAll('input')
  function update(val){
   const next=Math.max(min,Math.min(600,Math.round(val/5)*5))
   num.value=rng.value=next;plans[layout][2][i]=next;calculate(true)
  }
  rng.oninput=()=>update(+rng.value)
  num.onchange=()=>update(num.value?+num.value:plans[layout][2][i])
  num.onkeydown=e=>{if(e.key==='Enter')num.blur()}
  el.onfocusin=()=>{activeSide=i;drawPlan()}
  el.onfocusout=()=>{activeSide=-1;drawPlan()}
  $('lengths').append(el)
 })
}
function chooseLayout(i){
 layout=i;activeSide=-1;drawLengths();calculate()
}
plans.forEach(([name,key,vals,path],i)=>{
 const b=button($('layouts'),name,()=>chooseLayout(i))
 b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 40 34" fill="none" stroke="currentColor" stroke-width="7" aria-hidden="true"><path d="'+path+'"/></svg>')
})
for(const [key,values] of Object.entries(defs))values.forEach(([label,price,kind,color],i)=>{
 const b=button($(key),label,()=>{settings[key]=i;calculate()})
 if(color)b.insertAdjacentHTML('afterbegin','<i style="background:'+color+'"></i>')
})
function config(l=layout,tone=choice){
 const [name,key,dims]=plans[l],t=chosen('top')
 return {layout:key,lengths:dims.map(x=>x/100),facade:{color:['#95623c','#5b3928','#87937a','#e2dac7'][tone],finish:tone>=2||settings.facade===2?chosen('facade')[2]:'wood'},upper:{color:tone===2?'#ced3c2':tone===1?'#504942':tone===3?'#e2dac7':'#ede7d9',finish:chosen('facade')[2]},top:{kind:t[2],color:t[3]},handles:'profile',apron:{kind:'stone',color:'#e4dfd5'}}
}
function drawPlan(){
 const dims=plans[layout][2],width=layout===2?dims[1]:dims[0]
 const runs=[[[0,0,width,60]],[[0,0,width,60],[0,60,60,dims[1]-60]],[[0,60,60,dims[0]-60],[0,0,width,60],[width-60,60,60,dims[2]-60]],[[0,0,width,60],[(width-180)/2,155,180,90]]][layout]
 const h=Math.max(...runs.map(r=>r[1]+r[3]))
 const svg='<svg viewBox="-30 -25 '+(width+60)+' '+(h+50)+'" xmlns="http://www.w3.org/2000/svg">'+runs.map(([x,y,w,d],i)=>{
 const count=Math.max(1,Math.round(Math.max(w,d)/60))
 let cells=''
 for(let n=0;n<count;n++)cells+='<rect x="'+(x+(w>d?n*w/count:0))+'" y="'+(y+(w>d?0:n*d/count))+'" width="'+(w>d?w/count:w)+'" height="'+(w>d?d:d/count)+'" fill="'+(activeSide===i?'#dd9b50':colors[choice])+'" stroke="#f8f6f0" stroke-width="1.5"/>'
 return cells+'<text transform="translate('+(x+w/2)+' '+(y+d/2)+') rotate('+(w>d?0:90)+')" fill="white" text-anchor="middle" dominant-baseline="middle" font-size="16">'+(dims[i]||180)+' см</text>'
 }).join('')+'</svg>'
 $('plan').innerHTML=$('finalPlan').innerHTML=svg
 $('plan').hidden=!!kitchen&&activeSide<0
 $('plan').classList.toggle('mini',!!kitchen)
}
function photograph(){
 clearTimeout(snapTimer)
 if(!kitchen)return
 snapTimer=setTimeout(()=>{
  if(!kitchen)return
  kitchen.kick()
  requestAnimationFrame(()=>{
   const c=$('designCanvas')
   if(c.width<10)return
   const frame=document.createElement('canvas');frame.width=Math.min(1080,c.width);frame.height=Math.round(frame.width*c.height/c.width)
   const ctx=frame.getContext('2d')
   ctx.drawImage(c,0,0,frame.width,frame.height)
   if(!ctx.getImageData(Math.floor(frame.width/2),Math.floor(frame.height/2),1,1).data[3])return
   ctx.globalCompositeOperation='destination-over';ctx.fillStyle=night?'#1b1916':'#efede7';ctx.fillRect(0,0,frame.width,frame.height)
   $('leadView').src=$('snapshot').src=frame.toDataURL('image/webp',.9)
  })
 },reduced.matches?100:900)
}
function calculate(scrub=false){
 const [name,key,dims]=plans[layout],len=dims.reduce((s,n)=>s+n,0)/100+(layout===3?1.8:0)
 const dimsText=dims.join(' × ')+' см'+(layout===3?' + 180 см':'')
 const total=len*[1,1.12,1.23,1.15][layout]*(45000+chosen('facade')[1]+chosen('top')[1]+chosen('hardware')[1])
 $('meters').textContent=dimsText;$('description').textContent=name
 $('cost').textContent=$('estimate').textContent=money(total*.92)+' – '+money(total*1.14)+' ₽'
 $('selection').textContent=layout===3?'Стена '+dims[0]+' см, остров 180 см':name+' · '+dimsText
 $('resultTags').textContent=names[choice]+' · '+chosen('facade')[0]+' · Столешница: '+chosen('top')[0].toLowerCase()+' · Фурнитура: '+chosen('hardware')[0].toLowerCase()
 $('summary').textContent=$('selection').textContent+'. '+$('resultTags').textContent+'. Пример расчёта '+$('cost').textContent
 $('islandNote').hidden=layout!==3
 for(const key of ['layouts','facade','top','hardware'])Array.from($(key).children).forEach((b,k)=>mark(b,k===(key==='layouts'?layout:settings[key])))
 $('snapshot').removeAttribute('src');$('leadView').removeAttribute('src')
 if(kitchen){kitchen.set(config(),true);kitchen.open(doors);if(planView)kitchen.view('top',true)}
 if(roomApi){roomApi.set(config(3),true);window.trackRoom?.()}
 drawPlan();photograph()
}
function pick(i){
 choice=i
 document.querySelectorAll('[data-tone]').forEach(b=>mark(b,+b.dataset.tone===i))
 document.querySelectorAll('.toneName').forEach(el=>el.textContent=names[i])
 document.documentElement.style.setProperty('--finish',['#ede1cf','#e4d7cc','#dce3d6','#f0eadc'][i])
 calculate();window.scheduleStory?.()
}
document.querySelectorAll('[data-tone]').forEach(x=>x.onclick=()=>pick(+x.dataset.tone))
drawLengths();pick(0)
$('like').onclick=()=>{
 if(page===2){$('bot').click();$('answer').value='Шкаф';return}
 if(page===3){$('note').value='Нужен доступ к батарее через решётку';$('request').click();return}
 settings.top=page===1?1:0;settings.facade=1;chooseLayout(1);pick(page===1?1:3);$('calc').scrollIntoView()
}
$('finish').onclick=()=>$('result').scrollIntoView()
$('designCanvas').addEventListener('pointerup',photograph)
$('angle').onclick=()=>{
 planView=!planView;kitchen?.view(planView?'top':'corner',reduced.matches)
 $('angle').textContent=planView?'В объёме':'Сверху';mark($('angle'),planView);photograph()
}
$('open').onclick=()=>{
 doors=!doors;kitchen?.open(doors);$('open').textContent=doors?'Закрыть':'Открыть';mark($('open'),doors);photograph()
}
$('reset').onclick=()=>{
 planView=false;doors=false;kitchen?.open(false);kitchen?.view('corner',reduced.matches)
 $('angle').textContent='Сверху';$('open').textContent='Открыть';mark($('angle'),false);mark($('open'),false);photograph()
}
document.querySelectorAll('.lamp').forEach(b=>b.onclick=()=>{
 night=!night
 roomApi?.night(night);kitchen?.night(night)
 for(const id of ['viewer','space'])$(id).classList.toggle('night',night)
 document.querySelectorAll('.lamp').forEach((el,i)=>{mark(el,night);el.textContent=i?(night?'День':'Вечер'):(night?'Вернуть дневной свет':'Включить вечерний свет')})
 photograph()
})
let roomOpen=false
$('roomOpen').onclick=()=>{roomOpen=!roomOpen;roomApi?.open(roomOpen);$('roomOpen').textContent=roomOpen?'Закрыть шкафы':'Открыть шкафы';mark($('roomOpen'),roomOpen)}

$('request').onclick=()=>$('lead').showModal()
$('photoBtn').onclick=()=>{$('lead').showModal();$('file').click()}
let photo=''
$('file').onchange=()=>{
 if(photo)URL.revokeObjectURL(photo)
 const file=$('file').files[0]
 photo=file?URL.createObjectURL(file):''
 $('preview').hidden=!photo
 if(photo)$('preview').src=photo
}
const stages=['Заявка','Замер','Расчёт','Договор','Монтаж']
const samples=['Алёна · ВК\nШкаф 2 м · 95 тыс. ₽\nПерезвонить','Игорь · Сайт\nКухня 3 м · 210 тыс. ₽\nУточнить адрес','Наталья · Чат\nШкаф 2,4 м · 150 тыс. ₽\nСогласовать цвет','Дмитрий · ВК\nКухня 5 м · 370 тыс. ₽\nПодписать договор','Инна · WhatsApp\nШкаф 3 м · 190 тыс. ₽\nСогласовать монтаж']
stages.forEach((s,i)=>{
 const col=document.createElement('div');col.className='col';col.textContent=s
 const card=document.createElement('div');card.className='card';card.textContent=samples[i]
 col.append(card);$('board').append(col)
})
function addLead(content,url){
 const card=document.createElement('div');card.className='card new';card.textContent=content+'\nЗадача: перезвонить'
 if(url){const img=new Image();img.src=url;img.alt='Фото помещения';img.style.width='100%';card.append(img)}
 const col=$('board').firstElementChild;col.insertBefore(card,col.firstElementChild)
 $('manager').open=true;$('board').scrollLeft=0;$('crm').scrollIntoView()
}
$('form').onsubmit=e=>{
 e.preventDefault();$('lead').close()
 addLead($('client').value+' · Сайт\n'+$('phone').value+'\n'+$('summary').textContent+'\n'+$('note').value,photo)
 photo='';$('preview').hidden=true;$('form').reset()
}
const questions=['Что планируете заказать?','Какие примерные размеры?','Что важно оставить доступным?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобно принять замерщика?','Как вас зовут?','Какой номер указать для звонка?']
const examples=['Кухня, шкаф или гардеробная','3,5 м','Батарея или трубы','250 тысяч','К марту','Суббота после 12','Имя','+7 999 000-00-00']
let answers=[]
function ask(){
 const i=answers.length
 $('ask').textContent=questions[i];$('step').textContent=(i+1)+' из 8'
 $('answer').value='';$('answer').placeholder=examples[i];$('answer').type=i===7?'tel':'text'
 $('answer').pattern=i===7?$('phone').pattern:$('client').pattern
 $('forward').textContent=i===7?'Показать заявку':'Дальше';$('answer').focus()
}
$('bot').onclick=()=>{$('chat').showModal();ask()}
$('chatForm').onsubmit=e=>{
 e.preventDefault();answers.push($('answer').value.trim())
 if(answers.length<8)return ask()
 $('chat').close()
 addLead(answers[6]+' · Чат\n'+answers[7]+'\n'+answers.slice(0,3).join(', ')+'\nБюджет: '+answers[3]+'\nСрок: '+answers[4]+'\nЗамер: '+answers[5])
 answers=[]
}