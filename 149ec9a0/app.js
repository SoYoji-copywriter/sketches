const brand='Marina Lozina · Екатеринбург и Сочи',tel='+7 912 239-06-03'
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

let door=false,light=true,step=0,amount=0,cancel
function paint(p){
 amount=p
 const t=p*1.72,c=Math.cos(t),z=Math.sin(t)
 // Perspective projection from the two fixed outer hinges.
 const l=4+156*c-83*z,r=287-127*c-79*z
 $('#inside').setAttribute('opacity',Math.min(1,p*9))
 $('#leaf1').setAttribute('points','4,110 '+l+','+(110+48*c-75*z)+' '+l+','+(324+21*c-48*z)+' 4,324')
 $('#leaf2').setAttribute('points','287,194 '+r+','+(194-36*c-70*z)+' '+r+','+(359-14*c-43*z)+' 287,359')
}
function act(i){
 step=i
 if(i===0){
  door=!door;cancel?.();const before=amount
  cancel=transition(.89,p=>paint(mix(before,door?1:0,p)))
 }else light=!light
 refresh()
}
$('#push').onclick=()=>act(0)
$('#light').onclick=()=>act(1)
all('#items button').forEach((b,i)=>b.onclick=()=>act(i))
function swatch(i){
 $('.macro img').style.transform='translate('+['-3%,-17%', '-36%,-41%','-42%,-55%'][i]+')'
 $('#sample').textContent=['Фасады МДФ · Матовая эмаль NCS S 1505-Y20R','ЛДСП Egger · Дуб Давос трюфель','Подсветка зеркала · Линия у подвесной тумбы'][i]
}
group('.samples button',swatch);swatch(0)
toggles('#parts button')
$('#city').oninput=$('#width').oninput=refresh
function sync(){
 press($('#push'),door);press($('#light'),light)
 $('#push span').textContent=door?'Закрыть':'Нажать'
 $('#push').setAttribute('aria-label',door?'Закрыть антресоль':'Открыть антресоль')
 $('#led').style.opacity=light?1:0
 all('#items button').forEach((b,i)=>press(b,i===step))
 $('#info').textContent=step===0?(door?'За парой верхних фасадов видна полка. Дверцы открываются нажатием, без ручек.':'Нажмите на верхний фасад, чтобы заглянуть в антресоль.'):(light?'Свет идёт по обеим сторонам зеркала. Нажмите ещё раз, чтобы выключить его.':'Подсветка выключена. Теперь видны узкие деревянные панели по краям зеркала.')
 all('#parts button').forEach((el,i)=>$(['#hatch','#shine','#niche'][i]).classList.toggle('picked',active(el)))
 $('#quote').textContent=message().replace('ПРОЕКТ. ','')
}
function message(){const city=$('#city').value.trim(),details=choose('#parts button');return 'ПРОЕКТ. Прихожая'+(city?' ('+city+')':'')+'. Ширина стены '+v('#width')+' см. '+(details.length?'Хочу повторить '+details.map(t=>t==='Открытая ниша'?'открытую нишу':t.toLowerCase()).join(', ')+'.':'Помогите подобрать наполнение.')}

refresh()
const timber=$('.timber'),hall=$('#hall')
const outside=()=>getComputedStyle($('.stick')).position!=='sticky'
let traced=false
function illumination(){
 const css=timber.style
 const at=innerWidth>820?.6523:.637
 const glowX=timber.clientWidth*at+(.6523-at)*Math.max(timber.clientWidth,timber.clientHeight*1.5)
 css.setProperty('--spoke',glowX+'px')
}
new ResizeObserver(illumination).observe(timber)
illumination()
function beamLight(){
 transition(1.7,t=>{
  timber.style.setProperty('--trace',.96*ease(t,.05,.79))
  timber.style.setProperty('--lamp',ease(t,0,.62))
  timber.style.setProperty('--alpha',1-ease(t,.51,1))
 })
}
beamLight()
function curtain(p){
 if(outside()){p=0}
 const x=ease(p,.07,.87),r=Math.max(0,100-101*x)
 timber.style.clipPath='inset(0 0 0 '+(100-r)+'%)'
 timber.style.setProperty('--beam-p',(100-r)+'%')
 timber.style.setProperty('--beam-opacity',Math.sin(x*Math.PI))
 timber.style.visibility=x===1?'hidden':'visible'
 $('.signature').style.opacity=1-ease(p,0,.4)
 timber.inert=x>.87
 hall.inert=!outside()&&x<.8
 if(!outside()&&p>.92&&!traced&&!reduced){traced=true
  $('#led').animate([{opacity:0},{opacity:1}],{duration:840})
 }
}
screenProgress($('.beam'),curtain)
addEventListener('resize',()=>{if(outside())curtain(0)})
$('#illuminate').onclick=()=>{
 if(!light)act(1)
 if(outside()){here('#hall');if(!reduced)$('#led').animate([{opacity:0},{opacity:0,offset:.46},{opacity:1}],{duration:1650})}
 else{const beam=$('.beam');scrollTo({top:scrollY+beam.getBoundingClientRect().top+beam.offsetHeight-$('.stick').offsetHeight,behavior:'smooth'})}
}
group('.swap button',i=>{
 updateImage($('#actual .view img'),i?1:0,i?'Фото прихожей после монтажа':'Изображение из публикации проекта')
 $('#actual figcaption').textContent=(i?'Фотография после монтажа':'Эскиз из публикации')+' · КП «Расторгуевъ»'
},1)
