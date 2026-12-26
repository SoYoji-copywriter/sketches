;(()=>{
 const el=id=>document.getElementById('rm'+id), fields=['Width','Deep','Long']
 const toggle=el('Flip'),beds=[...document.querySelectorAll('.rmSwitch button')],cm=n=>n+' см'
 let width=160,opening=false,angle=0,raf
 const draw=deg=>{angle=deg;el('Wing').setAttribute('transform','rotate('+deg+')')}
 function measure(animate=false){
  const [room,depth,length]=fields.map(id=>{
   const n=+el(id).value
   el(id+'Value').textContent=cm(n)
   el(id).setAttribute('aria-valuetext',cm(n))
   return n
  })
  const cabinet=room-depth,end=40+width,gap=cabinet-end,remain=gap-50
  el('Room').setAttribute('transform','translate('+((516-room)/2)+' 34)')
  for(const id of ['Inner','Outer'])el(id).setAttribute('width',room)
  el('Rule').setAttribute('d','M0-15H'+(room/2-39)+'m78 0H'+room+'M0-20v9m'+room+'-9v9')
  el('Bed').setAttribute('transform','translate(40 14) scale('+(width/160)+' '+(length/205)+')')
  el('Mat').setAttribute('width',Math.min(width+42,cabinet-23))
  el('Wardrobe').setAttribute('transform','translate('+cabinet+' 7)')
  el('Depth').setAttribute('width',depth)
  el('Shelf').setAttribute('width',depth-2)
  el('Measure').setAttribute('d','M'+end+' 94H'+cabinet+'M'+end+' 88v12m'+gap+'-12v12')
  beds.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bed===width))
  toggle.textContent=opening?'Закрыть дверцу':'Открыть дверцу'
  toggle.setAttribute('aria-pressed',opening)
  const target=opening?Math.asin(Math.min(gap/50,1))*180/Math.PI:0
  cancelAnimationFrame(raf)
  if(animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const from=angle,start=performance.now()
   const frame=now=>{
    const f=Math.min(1,Math.max(0,(now-start)/650))
    draw(from+(target-from)*(f*f*(3-2*f)))
    if(f<1)raf=requestAnimationFrame(frame)
   }
   raf=requestAnimationFrame(frame)
  }else draw(target)
  el('RuleText').textContent=cm(room)
  el('Now').textContent=opening?(remain<0?'Не хватает '+cm(-remain):'Остаток '+cm(remain)):'Проход '+cm(gap)
  el('Clear').textContent=cm(gap)
  el('After').textContent=cm(Math.max(0,remain))
  const message=remain<0?'Створка упрётся в кровать. До полного открытия не хватает '+cm(-remain)+'.':remain===0?'При полном открытии створка коснётся кровати. Запаса нет.':'На эскизе створка открывается полностью. В самом узком месте остаётся '+cm(remain)+'.'
  el('Note').textContent=message+' При ширине кровати '+cm(width===160?180:160)+' до закрытого шкафа будет '+cm(gap+(width===160?-20:20))+'.'
  window.choice={'Между стенами':cm(room),'Кровать с обивкой':width+' × '+cm(length),'Глубина шкафа':cm(depth),'Просвет между мебелью':cm(gap),'Проверка створки 50 см':message,'Отступ кровати слева':'40 см на эскизе'}
  window.choiceImage='img/story.webp'
  el('Distance').textContent=cm(gap)
  document.querySelector('.rmRibbon').style.setProperty('--width',Math.min(14,Math.max(4,gap*.106))+'vw')
  el('Quick').textContent='На эскизе комната '+cm(room)+', проход '+cm(gap)+'.'
  const max=room-depth-40-160-50
  document.querySelectorAll('[data-compare]').forEach((el,i)=>{
   const delta=max-i*20
   el.setAttribute('aria-pressed',+el.dataset.compare===width)
   el.style.setProperty('--len',Math.max(0,delta)/Math.max(1,max)*100+'%')
   el.querySelector('output').textContent=delta<0?'Упор в кровать':cm(delta)
  })
  document.querySelectorAll('[data-rm-choose]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rmChoose===width))
  dispatchEvent(new Event('choice'))
 }
 for(const id of fields)el(id).oninput=()=>measure()
 beds.forEach(b=>b.onclick=()=>{width=+b.dataset.bed;measure()})
 document.querySelectorAll('[data-rm-choose],[data-compare]').forEach(b=>b.onclick=()=>{
  width=Number(b.dataset.rmChoose||b.dataset.compare);measure()
 })
 toggle.onclick=()=>{opening=!opening;measure(true)}
 const hinge=el('Wing').parentNode
 hinge.style.cursor='pointer'
 hinge.addEventListener('click',()=>toggle.click())
 measure()
})()
