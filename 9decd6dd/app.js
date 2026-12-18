const brand='A-LEX кухни · Санкт-Петербург',tel='+7 993 983-66-55'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
}
function refresh(){
 all('input[type=range][data-unit]').forEach(r=>$('#'+r.id+'Out').value=r.value+r.dataset.unit)
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
$('#note').oninput=refresh
all('dialog').forEach(d=>{$('.x',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>d.getBoundingClientRect().left&&e.clientX<d.getBoundingClientRect().right&&e.clientY>d.getBoundingClientRect().top&&e.clientY<d.getBoundingClientRect().bottom))d.close()})})
all('.view').forEach(b=>b.onclick=()=>{let img=$('img',b);$('#zoom img').src=img.src;$('#zoom img').alt=img.alt;$('#zoom p').textContent=img.alt;$('#zoom').showModal()})
all('.inquire').forEach(b=>b.onclick=()=>{refresh();$('#request').showModal();$('#request').scrollTop=0})
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText($('#text').value);ok=true}catch{$('#text').select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Текст скопирован ✓':'Выделите и скопируйте текст'
}
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((t,i)=>{
 const col=make('div',t);col.append(make('p',['Анна · Сайт\nКухня, 3 м','Сергей · ВК\nШкаф, 2 м','Лена · Чат\nТумба под ТВ','Иван · WhatsApp\nСпальня','Вера · Сайт\nШкаф в детскую'][i]));board.append(col)
})
function validate(x){
 const ok=/^[+()0-9 -]+$/.test(x.value)&&/^[78]?\d{10}$/.test(x.value.replace(/\D/g,''))
 x.setCustomValidity(ok?'':'Введите 10 цифр или 11 с семёркой или восьмёркой');x.oninput=()=>x.setCustomValidity('')
 return x.reportValidity()
}
function record(details){
 const c=board.firstElementChild;c.insertBefore(make('p',details+'\n'+$('#text').value+'\nЗадача · перезвонить'),$('p',c))
 $('dialog[open]').close();$('#crm').showModal();board.scrollLeft=0
}
$('#example').onsubmit=e=>{e.preventDefault();const f=e.target.elements;if(validate(f.phone))record(f.person.value+' · Сайт\n'+f.phone.value)}
let answers=[]
const qs=['Что хотите заказать?','Какие у вас размеры?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобен замер?','Как вас зовут?','Какой телефон указать для примера?']
const input=$('#answer')
function ask(){
 $('#question').textContent=qs[answers.length];$('#talk button').textContent=answers.length===6?'Посмотреть в демо':'Дальше'
 input.type=answers.length===6?'tel':'text';input.value='';input.setCustomValidity('');input.focus()
}
$('#chat').onclick=()=>{$('#bot').showModal();ask()}
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!input.value.trim()||answers.length===6&&!validate(input))return
 $('#thread').append(make('p',qs[answers.length]+'\n'+input.value));$('#thread').scrollTop=1e5;answers.push(input.value.trim())
 if(answers.length<7)return ask()
 record(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]);answers=[];$('#thread').replaceChildren()
}
const obstacles=all('main button,main a,main input,main p,main h2,main label,main small,main figcaption,footer a,header a')
let queued=false
function chatPos(){if(queued)return;queued=true;requestAnimationFrame(()=>{
 queued=false;const r=$('#chat').getBoundingClientRect()
 $('#chat').classList.toggle('away',obstacles.some(el=>{if(el.closest('[inert]'))return false;let b=el.getBoundingClientRect();return b.right>r.left-3&&b.left<r.right&&b.bottom>r.top-4&&b.top<r.bottom+4}))
})}
addEventListener('scroll',chatPos,{passive:true});addEventListener('resize',chatPos);chatPos()

function group(sel,onChange,first=0){
 const items=all(sel)
 const select=i=>{items.forEach((b,j)=>press(b,j===i));onChange(i);refresh()}
 items.forEach((b,i)=>b.onclick=()=>select(i))
 items.forEach((b,i)=>press(b,i===first))
 return select
}
function toggles(sel){all(sel).forEach(b=>b.onclick=()=>{press(b,!active(b));refresh()})}
function here(s){$(s).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
function updateImage(img,n,alt){
 img.alt=alt
 if(img.getAttribute('src')===('img/'+n+'.webp'))return
 img.src='img/'+n+'.webp'
 if(!reduced)img.animate([{opacity:.3},{opacity:1}],{duration:420})
}
function choose(s){return all(s).filter(active).map(b=>b.dataset.title||b.textContent.trim())}
function download(lines){
 const file=make('a')
 file.download=brand+'.txt';file.href=URL.createObjectURL(new Blob(['\uFEFF',brand+'\n'+tel+'\n\n'+lines],{type:'text/plain;charset=utf-8'}))
 file.click();setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

function screenProgress(host,render){
 let id,prev
 const draw=()=>{id=0;const r=host.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)return
  const p=clamp(-r.top/Math.max(1,r.height-host.firstElementChild.offsetHeight))
  if(p!==prev){render(reduced?0:p);prev=p}}
 const frame=()=>{if(!id)id=requestAnimationFrame(draw)}
 const reset=()=>{prev=null;frame()}
 addEventListener('scroll',frame,{passive:true});addEventListener('resize',reset)
 new ResizeObserver(reset).observe(host);reset()
}
function replayable(host,action){
 const el=$(host)
 if(reduced)return
 const io=new IntersectionObserver(rows=>{
  for(const entry of rows)if(entry.isIntersecting){
   action(el)
   io.disconnect()
  }
 },{threshold:.18})
 io.observe(el)
}
function appear(){
 if(reduced||!('IntersectionObserver' in window))return
 const io=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){
  io.unobserve(r.target)
  if(r.boundingClientRect.top<innerHeight*.44)continue
  r.target.animate([{opacity:.3,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0px)'}],{duration:670,easing:'cubic-bezier(.15,.55,.22,1)'})
 }},{threshold:.1})
 all('section:not(:first-child) h2,main .ribbon,main .memo,main .spec').forEach(e=>io.observe(e))
}
appear()

const dims=[[1850,2153],[4100,2060]],names=['Чистое Небо','Композиторов']
let ref=0,draw,sep=0,aligned=false,cancel
function pathD(a,b){return 'M0 0H'+a+'V'+b+'H'+(a-600)+'V600H0Z'}
function plan(mine){
 const width=v('#wallA'),depth=v('#wallB')
 let list=mine?[dims[ref],[width,depth]]:dims
 const w=Math.max(...list.map(p=>p[0])),d=Math.max(...list.map(p=>p[1]))
 const scale=Math.min(452/w,265/d),cols=mine?['#82888a','#c31626']:['#a2d4eb','#ff705f']
 let svg='<svg role="img" aria-label="Сравнение углов двух кухонь в одном масштабе" viewBox="0 0 640 410">'
 list.forEach(([a,b],i)=>{
  let origin=320+w*scale/2,top=82
  const c=cols[i],x=origin-a*scale,y=top-28*(i+1),y2=top+b*scale
  svg+='<g class="outline"><g stroke="'+c+'" fill="'+c+'" stroke-width="2.6"><path transform="translate('+x+' '+top+') scale('+scale+')" vector-effect="non-scaling-stroke" fill-opacity=".12" d="'+pathD(a,b)+'" '+(i?'':'stroke-dasharray="6 4"')+'/><path d="M'+x+' '+(y+6)+'v-10H'+origin+'v10" fill="none"/></g>'
  svg+='<text x="'+(origin-a*scale/2)+'" y="'+(y-10)+'" font-size="24" text-anchor="middle" fill="'+c+'">'+a+'</text><text x="'+(origin+12)+'" y="'+(top+56+i*48)+'" font-size="24" fill="'+c+'">'+b+'</text></g>'
 })
 svg+='<text fill="'+cols[0]+'" x="10" y="397" font-size="24">'+(mine?names[ref]:names[0])+'</text><text fill="'+cols[1]+'" x="630" y="397" text-anchor="end" font-size="24">'+(mine?'Ваши стены, мм':'Композиторов, мм')+'</text></svg>'
 return svg
}
$('#overlay').innerHTML=plan(false)
const canvas=$('#kitchens')
function flat(){document.body.classList.add('still');draw=null}
canvas.addEventListener('webglcontextlost',flat)
import('./studio.js?v=2').then(m=>{draw=m.studio(canvas);draw(0,0);new ResizeObserver(()=>draw?.(sep,0)).observe(canvas)}).catch(flat)
function focusPair(){
 if(innerWidth<=820||$('#space').getBoundingClientRect().top<0)$('#space').scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})
}
$('#split').onclick=()=>{
 focusPair()
 if(aligned)return
 cancel?.();const before=sep,to=before>.4?0:1
 $('#split').textContent=to?'Собрать обратно':'Разобрать на ярусы'
 cancel=transition(.78,p=>{sep=mix(before,to,p);draw?.(sep,0)})
}
$('#join').onclick=()=>{
 cancel?.();aligned=!aligned;focusPair()
 $('#join').textContent=aligned?'Вернуться к объёму ↗':'Совместить углы ↙'
 $('#split').hidden=aligned
 if(!aligned)$('#space').classList.remove('plan')
 const prev=sep;$('#split').textContent='Разобрать на ярусы'
 cancel=transition(.74,p=>{
  const q=aligned?p:1-p
  sep=prev*(1-p);draw?.(sep,q)
  canvas.style.opacity=String(1-ease(q,.66,1))
 },()=>{$('#space').classList.toggle('plan',aligned);if(aligned){
  if(innerWidth<=820)$('#space').scrollIntoView({block:'start',behavior:'instant'})
  if(!reduced)all('#overlay .outline').forEach((g,i)=>g.animate([{opacity:.12,transform:'translate('+(i?144:-144)+'px,0)'},{opacity:1,transform:'none'}],{duration:630,easing:'cubic-bezier(.15,.55,.18,1)'}))
 }})
}
const shots=[
 [[1,'Белая эмаль RAL 9012 на МДФ 18 мм. Витрина с тонированным стеклом.'],[6,'Матовая эмаль RAL 9001. Внизу фрезеровка «Честер», вверху рельеф «Волна».']],
 [[4,'В комплекте узкая выдвижная бутылочница и ящики Hettich с доводчиками.'],[7,'Дверца верхнего шкафа складывается при подъёме. Здесь видна система FreeFold.']],
 [[3,'Накладная светодиодная подсветка над рабочей зоной.'],[8,'Встроенный свет внутри витрины с бронзовым стеклом. Также подсвечена рабочая зона.']]
]
group('.modes button',i=>all('#details article').forEach((a,j)=>{
 const [n,t]=shots[i][j];updateImage($('img',a),n,names[j]+'. '+t);$('p',a).textContent=t
}))(0)
group('#reference button',i=>ref=i)
toggles('#options button')
for(const letter of ['A','B']){
 const slider=$('#wall'+letter),number=$('#'+letter.toLowerCase()+'Num')
 slider.oninput=()=>{number.value=slider.value;refresh()}
 number.oninput=()=>{if(number.value&&number.validity.valid){slider.value=number.value;refresh()}}
 number.onchange=()=>{if(!number.validity.valid||!number.value){number.reportValidity();number.value=slider.value}}
}
function sync(){
 $('#minePlan').innerHTML=plan(true)
 const f=n=>n===0?'совпадает с образцом':(n>0?'длиннее':'короче')+' на '+Math.abs(n)+' мм'
 $('#difference').textContent='Стена A '+f(v('#wallA')-dims[ref][0])+', стена Б '+f(v('#wallB')-dims[ref][1])+'. Глубина условная.'
}
function message(){const opts=choose('#options button');return 'Прошу рассчитать угловую кухню по образцу «'+names[ref]+'». Стены '+v('#wallA')+' × '+v('#wallB')+' мм. '+(opts.length?'Прошу учесть '+opts.map(t=>t==='Витрина'?'витрину':t==='Подсветка'?'подсветку':t==='Столешница 38 мм'?'столешницу 38 мм':t.toLowerCase()).join(', ')+'.':'Комплектацию обсудим отдельно.')}

refresh()
const partsText=[['Рельеф на фасадах','В проекте на Композиторов сверху фрезеровка «Волна», внизу «Честер».'],['Столешница','В обоих заказах влагостойкая столешница толщиной 38 мм. Декор на Композиторов называется «Агат бежевый».'],['За выдвижным фасадом','В обеих кухнях установлены ящики Hettich InnoTech Atira. В проекте на Композиторов есть и лоток для приборов.']]
let part=0
function partState(){
 const selected=active(all('#options button')[part])
 press($('#listPart'),selected)
 $('#listPart').textContent=selected?'Учтено · Убрать':'В мой расчёт ＋'
}
const revealPart=group('.aparts button',i=>{
 part=i;$('.aparts').dataset.piece=i
 $('.focusPart h2').textContent=partsText[i][0];$('.focusPart p').textContent=partsText[i][1]
 all('.module').forEach((el,j)=>el.classList.toggle('off',j!==part))
 partState()
})
revealPart(0)
all('.focusPart .line button').forEach((b,i)=>b.onclick=()=>revealPart((part+(i?1:2))%3))
$('#listPart').onclick=()=>{all('#options button')[part].click();partState()}
$('#options').addEventListener('click',partState)
if(!reduced){
 const layers=all('.module')
 layers.forEach((g,i)=>g.animate([{opacity:0,translate:'0 '+[45,33,25][i]+'%'},{opacity:1,translate:'0 0'}],{duration:1200,easing:'cubic-bezier(.14,.66,.23,1)',delay:(2-i)*165,fill:'backwards'}))
 all('.aparts button').forEach(b=>b.animate([{opacity:0},{opacity:1}],{duration:450,delay:1210,fill:'backwards'}))
}
