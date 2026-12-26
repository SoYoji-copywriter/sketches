(()=>{
 const q=id=>document.getElementById('kv'+id)
 const all=s=>[...document.querySelectorAll('.kv '+s)]
 let x=472,y=285,shape='pipe',fitted=true,placed=false,resetTimer
 const profiles={
  pipe:['Труба','Отметьте расстояние от угла до трубы и её диаметр.','Измерьте, насколько труба выступает от стены.'],
  box:['Короб','Замерьте ширину короба вдоль стены и его глубину.','Укажите размеры и положение люка, если он есть.'],
  beam:['Выступ','Измерьте ширину и высоту выступа.','Отметьте его глубину и расстояние до угла.']
 }
 const jobs=['Как спланировать верхний ряд?','Где пройдёт фартук?','Что попадёт в нижний ряд?']
 const steps=['На фото захватите потолок и верхнюю часть обеих стен.','Сфотографируйте угол на уровне будущей столешницы.','Захватите пол и обе стены, чтобы было видно угол целиком.']
 function paint(){
  const profile=profiles[shape], place=x<403?'Слева от угла':x>536?'Справа от угла':'В углу',level=y<246?0:y>351?2:1,zone=['верхние шкафы','уровень фартука','нижние шкафы'][level]
  const label=place+', '+zone
  all('[data-kv-level]').forEach((b,j)=>b.setAttribute('aria-pressed',j===level))
  const header=document.querySelector('.kv-heading h2')
  header.firstChild.textContent=shape==='pipe'?'Где проходит':'Где находится'
  header.querySelector('em').textContent=profile[0].toLowerCase()+'?'
  q('Pin').setAttribute('transform','translate('+x+' '+y+')')
  all('[data-kv-shape]').forEach(el=>el.setAttribute('opacity',el.dataset.kvShape===shape?'1':'0'))
  all('[data-kv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kv===shape))
  all('[data-kv-view]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.kvView==='fitted')===fitted))
  q('Bare').setAttribute('aria-hidden',fitted);q('Fitted').setAttribute('aria-hidden',!fitted)
  q('Clear').hidden=!placed
  q('Obstacle').textContent=placed?profile[0]:'Пример · '+profile[0];q('Place').textContent=label
  q('Tap').setAttribute('aria-label',profile[0]+'. '+label+'. Стрелки сдвигают метку, Enter возвращает её в угол.')
  q('Zone').textContent=jobs[level]
  q('Measures').replaceChildren(...[profile[1],profile[2],steps[level]].map(s=>{const el=document.createElement('li');el.textContent=s;return el}))
  window.choice=placed?{'Особенность стены':profile[0],'Метка на эскизе':label,'Для замера':jobs[level]}:{'Запрос':'Нужна угловая кухня, расположение коммуникаций уточню при замере'}
  window.choiceImage='img/'+(fitted?'hero':'bare')+'.webp'
  window.dispatchEvent(new Event('choice'))
 }
 function move(X,Y){
  x=Math.max(42,Math.min(758,Math.round(X)));y=Math.max(81,Math.min(535,Math.round(Y)))
  placed=true;paint()
  q('Capture').classList.add('kv-moving');clearTimeout(resetTimer)
  resetTimer=setTimeout(()=>q('Capture').classList.remove('kv-moving'),650)
 }
 q('Tap').onclick=e=>{
  if(e.detail===0)return move(472,285)
  const r=q('Capture').getBoundingClientRect()
  move((e.clientX-r.left)/r.width*800,(e.clientY-r.top)/r.height*600)
 }
 q('Clear').onclick=()=>{
  x=472;y=285;placed=false;shape='pipe';paint()
  q('Tap').focus({preventScroll:true})
 }
 q('Tap').onkeydown=e=>{
  const delta={ArrowUp:[0,-18],ArrowRight:[18,0],ArrowDown:[0,18],ArrowLeft:[-18,0],Home:[472-x,285-y]}[e.key]
  if(delta){e.preventDefault();move(x+delta[0],y+delta[1])}
 }
 all('[data-kv]').forEach(b=>b.onclick=()=>{shape=b.dataset.kv;move(x,y)})
 all('[data-kv-level]').forEach(b=>b.onclick=()=>move(x,[135,285,440][+b.dataset.kvLevel]))
 all('[data-kv-view]').forEach(b=>b.onclick=()=>{fitted=b.dataset.kvView==='fitted';paint()})
 paint()
})()
