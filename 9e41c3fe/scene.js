;(()=>{
 const studio=document.querySelector('.ivStudio'), $=q=>studio.querySelector(q), all=q=>[...studio.querySelectorAll(q)]
 const trees=[[2,50,1.8],[72,52,1.16],[31,111,.65],[130,-9,1.6],[424,-17,1.28],[495,55,1.46],[551,112,1],[507,150,.64],[545,197,.8],[13,404,.65],[0,356,.65],[550,341,1.02],[546,401,.69],[416,442,.58],[142,514,1.16],[360,552,1.65]]
 $('#pineTrees').innerHTML=trees.map(([x,y,k],i)=>'<use href="#tree" transform="translate('+x+' '+y+') rotate('+(i%3*27)+') scale('+k+')"/>').join('')
 let way=1,side=0
 const trails=[['M68 460L68 270Q68 232 103 232H142','M280 460V382Q280 356 247 356H140Q78 356 78 298V267Q78 232 110 232H142','M490 460V406Q490 360 426 360H136Q78 360 78 303V267Q78 232 110 232H142'],['M68 460V407Q68 366 116 366H234Q280 366 280 319V276','M280 460V276','M490 460V414Q490 366 435 366H334Q280 366 280 320V276']]
 const captions=[['До двери почти по прямой. Оставьте место у короткой стены для ступеней.','Путь огибает левый угол. Проверьте, хватит ли места за поворотом для крыльца.','Чтобы дойти до двери, нужно обойти баню. Сравните с боковым входом.'],['Дорожка поворачивает к длинной стене. Оставьте место для двух ступеней.','Ступени прямо перед вами. Подход к двери остаётся на одной линии с дорожкой.','Вход ближе к началу дорожки, чем в варианте с торца. Проверьте место для ступеней.']]
 function paint(animate=false){
  const photo=side?'img/side-art.webp':'img/story.webp'
  const img=$('#ivLook')
  if(img.getAttribute('src')!==photo){img.src=photo;img.alt=side?'Боковой вход':'Торцевой вход'}
  for(const key of ['way','end'])all('[data-'+key+']').forEach(el=>el.setAttribute('aria-pressed',+el.dataset[key]===(key==='way'?way:side)))
  $('#ivDoor').setAttribute('transform',side?'translate(261 305)':'translate(113 213) rotate(90)')
  $('#ivGhost').setAttribute('d',trails[1-side][way])
  $('#trail').setAttribute('d',trails[side][way]);$('#steps').setAttribute('d',trails[side][way])
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const lane=$('#trail'),l=lane.getTotalLength()
   lane.getAnimations().forEach(x=>x.cancel())
   lane.animate([{strokeDasharray:l+' '+l,strokeDashoffset:l},{strokeDasharray:l+' '+l,strokeDashoffset:0}],{duration:640,easing:'ease-in-out'})
   $('#steps').animate([{opacity:0,strokeDashoffset:60},{opacity:0,offset:.46},{opacity:1,strokeDashoffset:0}],{duration:820,easing:'ease-out'})
  }
  $('#ivHint').textContent=captions[side][way]
  window.choice={'Баня':'Квадро, 5 м','Вход':side?'Сбоку':'С торца, уточнить возможность','Дорожка':['Слева','Прямо','Справа'][way]}
  window.choiceImage=photo
  dispatchEvent(new Event('choice'))
 }
 document.querySelectorAll('[data-approach]').forEach(a=>a.onclick=()=>{
  way=+a.dataset.approach
  side=way===0?0:1
  paint(true)
 })
 all('[data-way]').forEach(b=>b.onclick=()=>{way=+b.dataset.way;paint(true)})
 all('[data-end]').forEach(b=>b.onclick=()=>{side=+b.dataset.end;paint(true)})
 paint()
})()
