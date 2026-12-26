;(()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
 let n=4,flip=false
 function layout(){
  all('[data-im]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.im===n))
  all('[data-im-door]').forEach(b=>b.setAttribute('aria-pressed',Boolean(+b.dataset.imDoor)===flip))
  $('#imFour').setAttribute('aria-hidden',n!==4)
  $('#imEight').setAttribute('aria-hidden',n!==8)
  $('.imSheet').classList.toggle('imRight',flip)
  const extra=$('#imTalk').checked
  $('.imSheet').dataset.crew=n
  $('#imFact').textContent=n===4?'Напротив входа остаётся место для отдельного стола. На плане он выделен жёлтым.':extra?'Восемь мест заняли обе стены. Для общего стола попросим проектировщика изменить планировку.':'Места в два ряда. На этой схеме отдельного стола для чертежей нет.'
  window.choice={'Объект':'Строительный штаб','Рабочих мест':String(n),'Вход':flip?'Справа':'Слева'}
  if(extra)window.choice['Для работы с чертежами']='Предусмотреть отдельный стол'
  window.choiceImage='img/top'+n+'.webp'
  dispatchEvent(new Event('choice'))
 }
 $('#imTalk').addEventListener('change',layout)
 all('[data-crew]').forEach(b=>b.onclick=()=>{n=+b.dataset.crew;layout()})
 all('[data-im]').forEach(b=>b.onclick=()=>{n=+b.dataset.im;layout()})
 all('[data-im-door]').forEach(b=>b.onclick=()=>{flip=!!(+b.dataset.imDoor);layout()})
 layout()
})()
