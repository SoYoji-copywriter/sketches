(()=>{
 const scene=document.querySelector('.dk')
 const all=q=>[...scene.querySelectorAll(q)], slider=document.getElementById('dkCompare'), stage=document.getElementById('dkCanvas')
 const options=['Графит, дуб и светлый камень','Слоновая кость и песочный камень']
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
