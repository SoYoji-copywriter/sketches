(()=>{
 const q=s=>document.querySelector('.sv '+s), all=s=>[...document.querySelectorAll('.sv '+s)]
 let stack=true
 const see=q('#svSee'), front=q('#svFront'), span=q('#svSpan'), toggles=all('[data-sv]')
 see.onclick=()=>{
  const shut=front.classList.toggle('shut')
  see.setAttribute('aria-pressed',String(shut))
  see.querySelector('span').textContent=shut?'Открыть створки':'Закрыть створки'
  q('.sv-frame img').setAttribute('aria-hidden',String(shut))
 }
 front.addEventListener('click',e=>{
  if(e.target.closest('button,figcaption'))return
  see.click()
 })
 function plan(w,x,wishes){
  const height=211, extr=w-x
  function machine(a,b){return `<g transform="translate(${a} ${b})"><rect y="0" x="0" width="61" height="82" rx="3" fill="#faf8ef"/><circle cx="30" cy="47" r="22" fill="#bdd0bd"/><circle cx="30" cy="47" r="17" fill="#53715f"/><path d="M7 8h13M1 15h59"/><circle cx="31" cy="8" r="4"/></g>`}
  function cupboard(l,t,width,height,lines=2){return '<rect x="'+l+'" y="'+t+'" width="'+width+'" height="'+height+'" fill="#d2dfc8"/>'+Array.from({length:lines},(_,i)=>'<path d="M'+l+' '+(t+height*(i+1)/(lines+1))+'h'+width+'"/>').join('')}
  const ironing=wishes.includes('Доска для глажки')&&extr>=24?18:0
  let shelf=cupboard(x,1,extr-ironing,height-2,4)
  if(ironing)shelf+=`<rect x="${w-14}" y="66" width="10" height="140" rx="5" fill="#8ea990"/>`
  if(wishes.includes('Корзины')&&extr-ironing>=32)for(let i=0;i<Math.floor((extr-ironing)/32);i++)shelf+=`<path d="M${x+4+32*i} 181h25l-3 23h-19z" fill="#9faf8c"/>`
  if(wishes.includes('Выдвижная полка'))shelf+='<path d="M1 121h'+(x-1)+'" stroke="#1b4e39" stroke-width="5"/>'
  const node=q('#svPlan')
  node.setAttribute('viewBox','-5 -5 '+(w+10)+' 223')
  node.innerHTML='<g stroke="#355441" stroke-width="1.7" fill="none"><rect x="0" y="0" width="'+w+'" height="211" fill="#b9c9ae"/>'+machine(2,126)+(stack?machine(2,37):machine(67,126))+cupboard(1,1,x-1,stack?33:111,stack?0:2)+shelf+'</g>'
 }
 function render(){
  const w=Number(span.value),x=stack?65:130,extra=w-x
  const wish=all('.sv-picks input:checked').map(i=>i.value)
  q('#svCm').value=w+' см';q('#svRest').value=extra+' см'
  q('#svNote').textContent=extra<32?'Узкий остаток, стоит обсудить верхние полки.':stack?'Под высокую секцию и полки.':'Ещё есть место над техникой.'
  q('#svPhoto').setAttribute('aria-hidden',!stack);q('#svOther').setAttribute('aria-hidden',stack)
  toggles.forEach(t=>t.setAttribute('aria-pressed',stack===(t.dataset.sv==='stack')))
  q('#svAlt').textContent=stack?'рядом':'в колонну'
  q('#svDelta').value=(w-(stack?130:65))+' см'
  if(wish.includes('Доска для глажки')&&extra<24)q('#svNote').textContent='Для доски стоит проверить узкую выдвижную секцию.'
  else if(wish.includes('Корзины')&&extra-(wish.includes('Доска для глажки')?18:0)<32)q('#svNote').textContent='Корзины лучше примерить над техникой.'
  plan(w,x,wish)
  window.choice={'Ниша':w+' см','Техника':'Стиральная и сушильная машины '+(stack?'в колонну':'рядом'),'Под хранение сбоку':extra+' см по эскизу'}
  if(wish.length)window.choice['Предусмотреть']=wish.join(', ').toLowerCase()
  window.choiceImage='img/'+(stack?'stack':'row')+'.webp';window.dispatchEvent(new Event('choice'))
 }
 toggles.forEach(t=>t.onclick=()=>{stack=t.dataset.sv==='stack';render()})
 all('input').forEach(el=>el.addEventListener('input',render))
 render()
})()
