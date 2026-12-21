'use strict'
const items=[
 ['Рифлёные фасады','line',.42,.43,1.56],
 ['Сушилка над мойкой','opened',.244,.46,1.56],
 ['Полки у вытяжки','hood',.56,.31,1.15],
 ['Выдвижные ящики','boxes',.4,1,1.95],
 ['Витрина с подсветкой','warm',.72,.14,2.52],
 ['Верхние антресоли','corner',.48,.06,1.49],
 ['Свет над столешницей','warm',.15,.59,1.78],
 ['Внутренний ящик','hob',.04,.38,1.82],
 ['Узкая секция','hob',.45,.46,2.32],
 ['Нижний ящик под духовкой','hob',.8,.89,2.16],
 ['Шкаф с витриной','entry',.48,.45,1],
 ['Ящики в прихожей','drawers',.48,1,1.42]
]
const saved=new Set(),imgPath=i=>'img/'+items[i][1]+'.webp'
let shape=2,doorTouched=false,showHall=false
bind('.diptych button',b=>{
 const show=b.getAttribute('aria-pressed')!=='true'
 $('.spread').dataset.wide=show?(b.matches('.straight')?'morning':'evening'):''
 setButtons('.diptych button',n=>n===b&&show)
})
function door(on){
 $('.reveal').classList.toggle('opened',on)
 setButtons('[data-door]',b=>!!Number(b.dataset.door)===on)
}
bind('[data-door]',b=>{doorTouched=true;door(b.dataset.door==='1')})
const watcher=new IntersectionObserver(([e])=>{
 if(e.intersectionRatio>=.62&&!doorTouched&&!motion.matches){door(true);watcher.disconnect()}
},{threshold:.63})
watcher.observe($('.reveal'))
function focusFrame(el,i){
 const [title,,x,y,k]=items[i]
 el.style.transformOrigin=x*100+'% '+y*100+'%'
 el.style.transform='scale('+k+')'
 replaceFrame(el,imgPath(i),title)
}
focusFrame($('.lens img'),1)
bind('[data-dish]',b=>{
 const i=+b.dataset.dish+1
 setButtons('[data-dish]',el=>b===el)
 focusFrame($('.lens img'),i)
 $('#dish').dataset.mark=i
 marks()
})
follow('#lit',t=>{$('.litPic img').style.transform='scale('+(1+.34*ease(t,.18,.65))+')'},false,0)
bind('#out',b=>{
 const big=$('.litPic').classList.toggle('wide')
 b.textContent=big?'Приблизить витрину':'Весь кадр'
 b.setAttribute('aria-pressed',String(big))
})
function explain(p){
 setButtons('[data-point]',b=>+b.dataset.point===p)
 $('#explain').textContent=[
 'За одним фасадом два ящика. Сверху можно разложить лопатки и венчики, внизу поставить кастрюли.',
 'В узкой секции у духовки удобно держать доски и противни на ребре.',
 'Под духовкой осталось немного места. Сюда поместятся плоские формы для выпечки.'
 ][p]
 $('#hobSave').dataset.mark=7+p
 marks()
}
bind('[data-point]',b=>explain(+b.dataset.point))
bind('#hall',b=>{
 showHall=!showHall
 const i=showHall?11:10
 replaceFrame($('#hall img'),imgPath(i),items[i][0])
 $('#hall span').textContent=showHall?'Закрыть ящики':'Открыть ящики'
})
function marks(){
 all('[data-mark]').forEach(b=>{
  const i=+b.dataset.mark,on=saved.has(i)
  b.setAttribute('aria-pressed',String(on))
  b.textContent=items[i][0]
  b.setAttribute('aria-label',(on?'Убрать из подборки. ':'Добавить в подборку. ')+items[i][0])
 })
}
explain(0)
let near=false
function badge(){
 $('#badge').textContent=$('.floating span').textContent=saved.size
 $('.floating').hidden=!saved.size||near
}
new IntersectionObserver(es=>{near=es[0].isIntersecting;badge()},{rootMargin:'0px 0px 40px'}).observe($('#finish'))
function board(){
 marks();badge();resetStatus();syncLights()
 const o=$('#board')
 o.replaceChildren()
 o.dataset.size=Math.min(4,saved.size)
 const groups=new Set([...saved].map(i=>i<4?0:i<10?1:2))
 $('.notes p').hidden=groups.size<2
 if(!saved.size)o.innerHTML='<div class="starter"><img src="img/line.webp" alt=""><img src="img/warm.webp" alt=""><div><h3>С чего начнём?</h3><p>Добавьте детали из фотографий или сразу обсудите размеры кухни.</p><div><a class="under" href="#inside">Прямая кухня</a><a class="under" href="#lit">Угловая кухня</a></div></div></div>'
 for(const i of saved){
  const fig=document.createElement('figure')
  fig.innerHTML='<div><img alt=""></div><figcaption></figcaption><button type="button">×</button>'
  focusFrame($('img',fig),i)
  $('figcaption',fig).textContent=items[i][0]
  const remove=$('button',fig)
  remove.setAttribute('aria-label','Убрать из подборки. '+items[i][0])
  remove.onclick=()=>{
   const at=Array.from(saved).indexOf(i)
   saved.delete(i);board()
   ;(all('#board button')[Math.min(at,saved.size-1)]||$('#finish .row a')).focus({preventScroll:true})
  }
  o.append(fig)
 }
}
bind('[data-mark]',b=>{
 const i=+b.dataset.mark
 saved.has(i)?saved.delete(i):saved.add(i)
 board()
})
function measures(){
 const a=$('#a'),b=$('#b'),s=['Прямая кухня','Угловая кухня','Планировку пока выбираю'][shape]
 const bad=el=>el.validity.badInput||!el.validity.valid
 return [s,...(shape===1?[a,b]:[a]).flatMap((el,i)=>!bad(el)&&el.value?[(i?'вторая стена ':'стена ')+mm(+el.value)]:[])].join(', ')
}
function sync(){
 resetStatus()
 $('#side').hidden=shape!==1
 $('#notice').textContent=(shape===1?[$('#a'),$('#b')]:[$('#a')]).some(el=>!el.validity.valid)?'Укажите целое число от 1 до 30 000 мм. Пока этот размер не попадёт в подборку.':''
 $('#measurements').textContent=measures()
}
bind('[data-shape]',b=>{
 shape=+b.dataset.shape
 setButtons('[data-shape]',a=>a===b);sync()
})
all('input,#idea').forEach(el=>el.addEventListener('input',sync))
function summary(){
 return ['Здравствуйте! Хочу обсудить кухню в Тюмени.',measures()+'.',
 ...['Прямая кухня от 17 декабря','Угловая кухня от 15 декабря','Прихожая от 7 ноября'].flatMap((name,j)=>{
  const choices=[...saved].filter(i=>(i<4?0:i<10?1:2)===j).map(i=>items[i][0].toLowerCase())
  return choices.length?[name+'. Хочу повторить '+choices.join(', ')+'.']:[]
 }),$('#idea').value.trim().replace(/\s+/g,' '),'Подскажите, что получится разместить и какие размеры ещё нужны для расчёта?'].filter(Boolean).join('\n')
}
function syncLights(){
 const choices=all('[data-lamp]').flatMap((b,i)=>b.getAttribute('aria-pressed')==='true'?[i?6:4]:[])
 const added=choices.every(i=>saved.has(i))
 const btn=$('.takeLights')
 btn.disabled=!choices.length
 btn.textContent=!choices.length?'Свет выключен':added?'В подборке ✓':'Добавить этот свет +'
 btn.setAttribute('aria-pressed',String(added&&choices.length>0))
 return choices
}
bind('[data-lamp]',b=>{
 const on=b.getAttribute('aria-pressed')==='true'
 b.setAttribute('aria-pressed',String(!on))
 $('.lightEdition').classList.toggle(b.dataset.lamp+'Off',on);syncLights()
})
bind('.takeLights',b=>{
 const vals=syncLights(),remove=vals.every(i=>saved.has(i))
 for(const i of vals)remove?saved.delete(i):saved.add(i)
 board()
})
board();sync()
finish('Формула Уюта. Моя подборка','#303b2f',summary,async c=>{
 const list=[...saved]
 if(!list.length){word(c,measures(),72,275,48);return 330}
 const photos=await Promise.all(list.map(i=>loadPicture(imgPath(i))))
 list.forEach((i,j)=>{
  const [name,,x,y,k]=items[i],a=photos[j]
  const left=72+492*(j%3),top=220+435*Math.floor(j/3)
  c.save();c.beginPath();c.rect(left,top,466,349);c.clip()
  photo(c,a,left-x*466*(k-1),top-y*349*(k-1),466*k,349*k)
  c.restore();word(c,name,left,top+390,28,'#24221c',600,'left',465)
 })
 return 220+435*Math.ceil(list.length/3)
})
