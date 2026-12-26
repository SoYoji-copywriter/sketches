;(()=>{
 const paper=document.querySelector('.ma-press')
 const profiles=[...document.querySelectorAll('[data-ma]')]
 const colours=[...document.querySelectorAll('.ma-palette button')]
 const rows=[...document.querySelectorAll('.ma-switch button')]
 const samples=['Сине-серый','Молочный','Глина']
 const fills=['tint','linen','clay']
 let profile='frame',colour=1,token=0
 function source(shape){return 'img/'+shape+colour+'.webp'}
 function update(){
  profiles.forEach(b=>{
   const selected=b.dataset.ma===profile
   b.setAttribute('aria-pressed',String(selected))
   const text=b.querySelector('strong')
   if(text)text.textContent=selected?'Выбрано':'Выбрать'
  })
  paper.style.setProperty('--ma-tone','var(--ma-'+fills[colour-1]+')')
  colours.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tone)===colour)))
  document.querySelectorAll('.ma-palette span').forEach(t=>t.textContent=samples[colour-1])
  const piece=paper.querySelector('.ma-piece')
  piece.querySelector('b').textContent='0'+((colour-1)*2+(profile==='frame'?1:2))
  piece.classList.toggle('ma-cut',profile==='frame')
  paper.querySelector('.ma-face').style.backgroundColor='var(--ma-'+fills[colour-1]+')'
  window.choice={'Фасад':profile==='flat'?'Гладкий':'С фрезерованной рамкой','Оттенок для подбора':samples[colour-1]}
  window.choiceImage=source(profile)
  dispatchEvent(new Event('choice'))
 }
 function tint(key){
  colour=key
  update()
  const id=++token
  const trials=rows.map(b=>{
   const pic=new Image()
   pic.src=source(b.dataset.ma)
   pic.alt=(b.dataset.ma==='flat'?'Гладкие фасады':'Фасады с рамкой')+'. Оттенок «'+samples[colour-1]+'»'
   return pic
  })
  Promise.all(trials.map(pic=>pic.decode())).then(()=>{
   if(id!==token)return
   rows.forEach((b,i)=>{
    const box=b.querySelector('.ma-screen'),pic=trials[i]
    const prev=box.querySelector('img:last-child')
    box.append(pic)
    if(!pic.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)prev.remove()
    else pic.animate([{opacity:0},{opacity:1}],{duration:280,easing:'ease-out'}).finished.then(()=>prev.remove(),()=>prev.remove())
   })
  }).catch(()=>{if(id===token)rows.forEach((b,i)=>b.querySelector('.ma-screen').replaceChildren(trials[i]))})
 }
 const part=paper.querySelector('.ma-face')
 const piece=paper.querySelector('.ma-piece')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 function shift(x,y){
  piece.style.setProperty('--tilt-x',x+'deg')
  piece.style.setProperty('--tilt-y',y+'deg')
 }
 piece.addEventListener('pointermove',ev=>{
  if(reduce.matches||ev.pointerType!=='mouse')return
  const r=piece.getBoundingClientRect()
  shift(-24*((ev.clientY-r.y)/r.height-.5),28*((ev.clientX-r.x)/r.width-.5))
 })
 piece.addEventListener('pointerleave',()=>shift(0,0))
 paper.querySelector('.ma-deck').addEventListener('click',ev=>{
  if(reduce.matches||!ev.target.closest('button')||!part.animate)return
  part.animate([{transform:'rotateY(-7deg)'},{transform:'rotateY(21deg)'},{transform:'rotateY(-7deg)'}],{duration:480,easing:'ease-in-out'})
 })
 profiles.forEach(b=>b.addEventListener('click',()=>{profile=b.dataset.ma;update()}))
 colours.forEach(b=>b.addEventListener('click',()=>{if(+b.dataset.tone!==colour)tint(+b.dataset.tone)}))
 update()
})()
