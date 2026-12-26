(()=>{
 const scene=document.querySelector('.dk')
 const all=q=>[...scene.querySelectorAll(q)], slider=document.getElementById('dkCompare'), stage=document.getElementById('dkCanvas')
 const options=['Графит, дуб и светлый камень','Слоновая кость и песочный камень']
 const tile=document.getElementById('dkTile'),glass=document.getElementById('dkGlass'),zoom=document.getElementById('dkZoom')
 const lens=document.getElementById('dkLens'),surface=tile.querySelector('img')
 let focus=false, fx=.48,fy=.47
 function locate(){
  const tw=tile.clientWidth,th=tile.clientHeight
  const factor=Math.max(tw/(surface.naturalWidth||1500),th/(surface.naturalHeight||1000))
  const sw=(surface.naturalWidth||1500)*factor,sh=(surface.naturalHeight||1000)*factor
  const scale=1.86
  const u=tw*fx,v=th*fy
  tile.style.setProperty('--tx',u+'px')
  tile.style.setProperty('--ty',v+'px')
  lens.style.backgroundSize=sw*scale+'px '+sh*scale+'px'
  lens.style.backgroundPosition=(lens.clientWidth/2-scale*(u+(sw-tw)/2))+'px '+(lens.clientHeight/2-scale*(v+(sh-th)/2))+'px'
 }
 function position(e){
  const r=tile.getBoundingClientRect()
  fx=Math.max(.08,Math.min(.92,(e.clientX-r.left)/r.width))
  fy=Math.max(.1,Math.min(.90,(e.clientY-r.top)/r.height))
  locate()
 }
 function inspect(active){
  focus=active;tile.classList.toggle('dk-inspect',focus)
  for(const b of [zoom,glass])b.setAttribute('aria-pressed',String(focus))
  zoom.querySelector('span').textContent=focus?'Убрать лупу':'Рассмотреть вблизи'
  if(focus)locate()
 }
 zoom.onclick=()=>inspect(!focus)
 glass.onclick=e=>{
  if(e.detail&&e.pointerType==='touch'){position(e);inspect(true);return}
  if(e.detail&&!focus)position(e)
  inspect(!focus)
 }
 glass.onpointermove=e=>{if(focus)position(e)}
 glass.onkeydown=e=>{
  const delta={ArrowLeft:[-.08,0],ArrowRight:[.08,0],ArrowDown:[0,.09],ArrowUp:[0,-.09]}[e.key]
  if(delta){e.preventDefault();fx=Math.max(.08,Math.min(.92,fx+delta[0]));fy=Math.max(.1,Math.min(.90,fy+delta[1]));inspect(true)}
  if(e.key==='Escape')inspect(false)
 }
 window.addEventListener('resize',()=>{if(focus)locate()})
 surface.addEventListener('load',locate)
 let evening=false,picks=[true,true]
 function update(){
  const both=picks[0]&&picks[1]
  all('[data-dk-pick]').forEach((el,i)=>el.setAttribute('aria-pressed',picks[i]))
  document.querySelector('#dkAction span').textContent=both?'Обсудить оба варианта':picks[0]?'Обсудить графит и дуб':'Обсудить слоновую кость'
  window.choice={'Сочетания':options.filter((_,i)=>picks[i]).join(' / '),'Освещение на эскизе':evening?'Вечер':'День'}
  const qs=all('.dk-list input:checked').map(i=>i.value)
  if(qs.length)window.choice['Вопросы']=qs.join(' ')
  window.choiceImage='img/'+(picks[0]&&(!picks[1]||+slider.value>=50)?(evening?'night':'hero'):(evening?'othernight':'other'))+'.webp'
  window.dispatchEvent(new Event('choice'))
 }
 let showingFront=true
 function slide(force){
  const value=+slider.value
  stage.style.setProperty('--fraction',value+'%')
  stage.style.setProperty('--grip',Math.min(93,Math.max(7,value))+'%')
  slider.setAttribute('aria-valuetext','Графит '+value+'%, слоновая кость '+(100-value)+'%')
  document.getElementById('dkCenter').textContent=value===50?'Подвиньте границу':'Сравнить поровну'
  all('[data-dk-amount]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.dkAmount===value))
  if(force||showingFront!==(value>=50)){showingFront=value>=50;update()}
 }
 all('[data-dk-hour]').forEach(b=>b.onclick=()=>{
  evening=b.dataset.dkHour==='night';scene.classList.toggle('evening',evening)
  all('[data-dk-hour]').forEach(el=>el.setAttribute('aria-pressed',el===b))
  all('.dk-pair').forEach(pair=>{pair.firstElementChild.setAttribute('aria-hidden',evening);pair.lastElementChild.setAttribute('aria-hidden',!evening)})
  update()
 })
 let settle
 all('[data-dk-amount]').forEach(b=>b.onclick=()=>{
  clearTimeout(settle);stage.classList.add('dk-glide')
  slider.value=b.dataset.dkAmount;slide(true)
  settle=setTimeout(()=>stage.classList.remove('dk-glide'),620)
 })
 slider.oninput=()=>{stage.classList.remove('dk-glide');slide(false)}
 all('[data-dk-pick]').forEach((el,i)=>el.onclick=()=>{
  picks[i]=!picks[i]
  if(!picks[0]&&!picks[1])picks[1-i]=true
  update()
 })
 all('.dk-list input').forEach(el=>el.oninput=update)
 slide(true)
})()
