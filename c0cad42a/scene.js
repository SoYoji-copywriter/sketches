;(()=>{
 const $=q=>document.querySelector(q), zones=[...document.querySelectorAll('.nvFlat button')],list=$('#nvList')
 const fields=[['Длина стены'],['Ширина ниши','Высота ниши'],['Ширина ниши','Высота ниши']]
 const unpack=[false,false,false],open=$('#nvOpen'),pic=$('#nvPic')
 let zone=0
 list.innerHTML=fields.map((row,i)=>'<div class="nvLine"><div class="nvPiece"><img loading="lazy" alt="" src="img/'+['story','hero','open'][i]+'.webp"><span>Визуализация</span></div><label class="nvInclude"><input type="checkbox" checked>'+zones[i].textContent+'</label>'+row.map(f=>'<label class="nvField">'+f+', мм<input inputmode="numeric" maxlength="5" placeholder="мм" aria-label="'+zones[i].textContent+', '+f+', мм"></label>').join('')+'<output></output></div>').join('')
 const rows=[...list.children]
 function report(){
  const data={}
  rows.forEach((row,i)=>{
   const cb=row.querySelector('input'), inputs=[...row.querySelectorAll('input[inputmode]')],parts=[]
   let missing=0
   inputs.forEach((input,j)=>{
    input.disabled=!cb.checked
    if(!cb.checked)return
    input.value=input.value.replace(/[^0-9]/g,'').slice(0,5)
    const n=Number(input.value)
    if(!n)missing++
    parts.push(fields[i][j].toLowerCase()+' '+(n>0?n+' мм':'требует замера'))
   })
   row.querySelector('output').textContent=!cb.checked?'Не включать':missing?'Уточним на замере':'Размеры указаны'
   if(cb.checked)data[i===0?'Кухня':zones[i].textContent+', шкаф над инсталляцией']=parts.join(', ')
  })
  const num=Object.keys(data).length
  $('#nvCount').textContent=['Состав пока не выбран','Одно изделие','Два изделия','Три изделия'][num]
  window.choice=num?data:{'Состав':'Хочу обсудить с мастером'}
  window.choiceImage=pic.getAttribute('src')
  dispatchEvent(new Event('choice'))
 }
 function show(animate){
  $('#nvFloor').classList.toggle('nvBathView',!!zone)
  const paths=['M25 160H240V289H25Z','M242 24H425V158H242Z','M242 160H425V289H242Z']
  $('#nvActive').setAttribute('d',paths[zone])
  zones.forEach((el,i)=>el.setAttribute('aria-pressed',zone===i))
  open.hidden=!zone;$('#nvKitchen').hidden=!!zone
  open.textContent=unpack[zone]?'Закрыть шкаф':'Открыть шкаф'
  open.setAttribute('aria-pressed',unpack[zone])
  $('#nvCurrent').textContent=zones[zone].textContent
  $('#nvName').textContent=zone?(unpack[zone]?'Доступ к коммуникациям':'Шкаф над инсталляцией'):'По длине вашей стены'
  pic.style.transform=zone===2?'scaleX(-1)':'none'
  $('.nvArt figcaption').textContent=zone===2?'Зеркальная визуализация':'Визуализация'
  const src=zone?(unpack[zone]?'img/open.webp':'img/hero.webp'):'img/story.webp'
  pic.alt=$('#nvCurrent').textContent+'. '+$('#nvName').textContent
  if(pic.getAttribute('src')!==src){
   pic.src=src
   if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)pic.decode().then(()=>pic.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'})).catch(()=>{})
  }
  report()
 }
 zones.forEach((b,i)=>b.onclick=()=>{
  zone=i;show(true)
  if(matchMedia('(max-width:860px)').matches&&document.getElementById('nvFloor').getBoundingClientRect().top<-75)document.getElementById('nvFloor').scrollIntoView()
 })
 open.onclick=()=>{unpack[zone]=!unpack[zone];show(true)}
 list.addEventListener('input',report)
 show(false)
})()
