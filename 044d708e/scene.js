;(()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
 let n=4,flip=false
 function layout(){
  all('[data-im]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.im===n))
  all('[data-im-door]').forEach(b=>b.setAttribute('aria-pressed',Boolean(+b.dataset.imDoor)===flip))
  $('#imFour').setAttribute('aria-hidden',n!==4)
  $('#imEight').setAttribute('aria-hidden',n!==8)
  $('.imSheet').classList.toggle('imRight',flip)
  $('#imFact').textContent=n===4?'При четырёх местах остаётся больше свободной площади для работы с чертежами.':'Для восьми человек расстановка плотнее. Уточните, нужен ли отдельный стол для совещаний.'
  window.choice={'Объект':'Строительный штаб','Рабочих мест':String(n),'Вход':flip?'Справа':'Слева'}
  window.choiceImage='img/top'+n+'.webp'
  dispatchEvent(new Event('choice'))
 }
 all('[data-crew]').forEach(b=>b.onclick=()=>{n=+b.dataset.crew;layout()})
 all('[data-im]').forEach(b=>b.onclick=()=>{n=+b.dataset.im;layout()})
 all('[data-im-door]').forEach(b=>b.onclick=()=>{flip=!!(+b.dataset.imDoor);layout()})
 layout()
})()
