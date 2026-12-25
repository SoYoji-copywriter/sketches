;(()=>{
 const $=q=>document.querySelector(q), bars=document.querySelectorAll('.kzSlice span'), area=$('.kzSlice'), range=$('#kzScrub')
 const studio=$('.kzStudio'), choices=[...studio.querySelectorAll('[data-decision]')], colours=[...studio.querySelectorAll('[data-option]')]
 function scrub(){
  const n=Number(range.value)
  area.style.setProperty('--edge',n+'%')
  range.setAttribute('aria-valuetext','Гладкие '+n+'%, с рамкой '+(100-n)+'%')
  for(let i=0;i<bars.length;i++)bars[i].style.opacity=((i?100-n:n)*area.clientWidth/100>bars[i].offsetWidth+24)?1:0
 }
 range.addEventListener('input',scrub)
 new ResizeObserver(scrub).observe(area)
 scrub()
 let plan=0,panel=1
 function sync(){
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===plan))
  colours.forEach((b,i)=>b.setAttribute('aria-pressed',i===panel))
  studio.dataset.panel=panel
  studio.dataset.fresh=!!plan
  $('#kzAdvice').textContent=plan?'Если неудобно готовить или не хватает места, покажите дизайнеру план комнаты. Отметьте окна, двери и выводы воды.':'Если расположение устраивает, начните с дверок. Мастер проверит крепления и состояние корпуса по фото.'
  $('#kzNext').textContent=plan?'Приложить план кухни':'Приложить фото петель'
  window.choice={'Решение':choices[plan].textContent,'Фасады':panel?'Оливковые с рамкой':'Гладкие молочные'}
  window.choiceImage=panel?'img/new.webp':'img/hero.webp'
  dispatchEvent(new Event('choice'))
 }
 choices.forEach((b,i)=>b.onclick=()=>{plan=i;sync()})
 colours.forEach((b,i)=>b.onclick=()=>{panel=i;sync()})
 sync()
})()
