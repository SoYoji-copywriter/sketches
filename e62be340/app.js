const brand='ЗаМФ · Щёлково и Москва',tel='+7 965 369-70-00'
function writingPaper(height,paper,ink){
 const canvas=make('canvas')
 canvas.width=1080;canvas.height=height
 const g=canvas.getContext('2d')
 function block(x,y,w,h,bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}
 block(0,0,1080,height,paper)
 function label(str,x,y,style,color=ink,width=940,h=43){
  g.font=style;g.fillStyle=color
  let row=''
  for(const word of str.split(' ')){
   if(g.measureText(row+word).width>width&&row){g.fillText(row.trim(),x,y,width);row='';y+=h}
   row+=word+' '
  }
  g.fillText(row.trim(),x,y,width)
  return y
 }
 function image(el,x,y,w,h){
  if(!el?.naturalWidth)return
  const factor=Math.max(w/el.naturalWidth,h/el.naturalHeight)
  g.drawImage(el,(el.naturalWidth-w/factor)/2,(el.naturalHeight-h/factor)/2,w/factor,h/factor,x,y,w,h)
 }
 function save(name){
  canvas.toBlob(file=>{
   if(!file)return
   const link=make('a')
   link.href=URL.createObjectURL(file);link.download=name+'.jpg';link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/jpeg',.94)
 }
 return {label,image,block,save,g}
}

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
 all('input[type=range][data-unit]').forEach(r=>{let field=$('#'+r.id+'Value');if(document.activeElement!==field)field.value=r.value})
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
all('input[type=range][data-unit]').forEach(r=>{
 const f=$('#'+r.id+'Value')
 f.title='От '+r.min+' до '+r.max+r.dataset.unit
 f.parentElement.style.setProperty('--bounds',JSON.stringify(f.title))
 f.onfocus=()=>f.select()
 f.oninput=()=>{
  const ok=/^\d+$/.test(f.value)&&+f.value>=+r.min&&+f.value<=+r.max
  if(ok){r.value=f.value;refresh()}
  f.setAttribute('aria-invalid',!ok)
 }
 f.onblur=()=>{f.value=r.value;f.removeAttribute('aria-invalid')}
 f.onkeydown=e=>{if(e.key==='Enter'||e.key==='Escape')f.blur()}
})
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

let modelWall=null,lit=false,frontal=false
let angle=0,mode=0,side=2,on=true
const wave=$('#wave'),g=wave.getContext('2d')
let ticking=false,visible=false
function glow(ctx,w,h,time){
 ctx.save();ctx.scale(w/640,h/360);ctx.fillStyle='#100e15';ctx.fillRect(0,0,640,360)
 for(let j=0;j<68;j++){
  ctx.beginPath();ctx.strokeStyle='hsla('+(12+j*.38)+',100%,'+(40+j*.58)+'%,.84)';ctx.lineWidth=1.5
  for(let x=-4;x<648;x+=6){
   let p=x/640,a=j/67,y=187+(a-.5)*122+(60+35*Math.sin(6*p+time))*Math.sin(7*p+time+1.6*a)+31*Math.cos(p*13-3*a+time*.5)
   ctx.lineTo(x,y)
  }ctx.stroke()
 }
 ctx.restore()
}
function run(t){
 ticking=false
 if(!visible||!on||angle||document.hidden)return
 glow(g,640,360,t*.00065)
 if(!reduced){ticking=true;requestAnimationFrame(run)}
}
function light(){wave.hidden=!on||angle!==0;$('#switch').hidden=angle!==0;press($('#switch'),on);$('#switch').textContent=on?'Выключить ТВ':'Включить ТВ';if(!ticking)run(0)}
new IntersectionObserver(es=>{visible=es[0].isIntersecting;light()}).observe($('.movie'))
document.addEventListener('visibilitychange',light)
$('#switch').onclick=()=>{on=!on;light();refresh()}
group('.views button',j=>{angle=j;light();updateImage($('.framing img'),j?3:0,j?'Вид из кухни':'ТВ-зона со стороны дивана');$('#subtitle').textContent=j?'Из кухни видны и светлый пенал, и тёмная панель.':'Справа от телевизора стеллаж во всю высоту ниши.'})
const grain=$('.end img')
function sizes(dir=side){
 const n=v('#n'),t=v('#tv'),s=dir===1?0:v('#s'),r=n-t-s,a=Math.floor(r/2)
 return {n,t,s,r,a,b:r-a,dir}
}
function report(){
 const {a,b,r}=sizes()
 return r<0?'Не хватает '+(-r)+' см по ширине.':r===0?'Вплотную, без зазоров.':'До края панели слева '+a+' см, справа '+b+' см.'
}
const shelf=()=>side===1?'Без стеллажа':'Стеллаж '+(side===2?'справа ':'слева ')+v('#s')+' см'
const storeWhat=()=>['Книги на виду','Коллекция на виду','Всё за фасадами'][mode]
function plot(canvas,dir=side){
 const c=canvas.getContext('2d'),{n,t,s,r,a,b}=sizes(dir)
 c.save()
 const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 const timber=(x,y,w,h,pan=false)=>{
  fill(x,y,w,h,'#684d3c')
  if(grain.naturalWidth)c.drawImage(grain,...(pan?[793,706,90,359]:[433,1135,124,145]),x,y,w,h)
 }
 const shade=(x,y,w,h,from,to)=>{
  const grad=c.createLinearGradient(x,y,x+w,y+h);grad.addColorStop(0,from);grad.addColorStop(1,to);fill(x,y,w,h,grad)
 }
 function shadow(x,y,w,h){c.save();c.shadowColor='#210f0ee6';c.shadowBlur=36;c.shadowOffsetY=14;fill(x,y,w,h,'#392c24');c.restore()}
 shade(0,0,1480,900,'#d7cdbf','#afa28e');shade(0,796,1480,104,'#998575','#c6b7a3')
 let scale=Math.min(3.84,1330/Math.max(n,s+t),340/(t*.5625)),l=(1480-n*scale)/2,u=s*scale,x=l+(dir===0?u:0),right=l+n*scale,sw=dir===0?l:right-u,pw=n*scale-u
 if(lit){c.save();c.shadowBlur=65;c.shadowColor='#ffad48';fill(x,159,pw,31,'#ffdea6');fill(x,575,pw,25,'#ffdea6');c.restore()}
 shadow(x,185,pw,399);timber(x,185,pw,399,true);shade(x,185,pw,399,'#160d0938','#ffcca50d')
 shadow(x,628,pw,168)
 for(let j=0;j<8;j++){
  let xx=x+j%4*pw/4,yy=628+Math.floor(j/4)*84
  if(grain.naturalWidth)c.drawImage(grain,249+j%4*175,1136+Math.floor(j/4)*75,172,67,xx,yy,pw/4-2,82)
  shade(xx,yy,pw/4-2,82,'#290f0722','#16090844')
 }
 fill(x,620,pw,13,'#39271e');fill(x,790,pw,6,'#1d1513')
 if(s){
  shadow(sw,96,u,700);timber(sw,96,u,700);fill(sw,96,u,700,'#140f0cca')
  for(let off of [0,.34,1])fill(sw+(u-11)*off,96,11,700,'#201e1c')
  for(let j=0;j<5;j++){
   let yy=236+119*j;fill(sw+u*.34,yy,u*.66,10,'#241f1d')
   shade(sw+u*.34,yy+10,u*.66,49,'#0007','#0000')
   if((j===0||j===3||j===4)&&mode===0)for(let i=0;i<3+(j%3);i++){
    let bw=u*.076,bh=43+((i+j)%3)*10
    fill(sw+u*.44+bw*i,yy-bh,bw-2,bh,['#dcccc1','#905336','#8f9587'][i%3])
   }
   if(j%2&&mode===1){
    const vase=(offset,size,neck,rad,clay)=>{
     c.save();c.translate(sw+u*offset,yy);c.scale(Math.min(1,u/270),1)
     const grad=c.createLinearGradient(-rad,0,rad,0)
     grad.addColorStop(0,clay);grad.addColorStop(.28,'#ffdeae');grad.addColorStop(.64,clay);grad.addColorStop(1,'#482a1d')
     c.beginPath();c.moveTo(-rad*.5,0);c.bezierCurveTo(-rad*1.6,-size*.53,-neck,-size*.57,-neck,-size*.8);c.lineTo(-neck,-size);c.lineTo(neck,-size);c.lineTo(neck,-size*.8);c.bezierCurveTo(neck,-size*.57,rad*1.6,-size*.53,rad*.5,0);c.closePath()
     c.fillStyle=grad;c.fill();fill(-neck,-size,2*neck,3,'#e5bf7d');c.restore()
    }
    vase(.57,j===1?80:47,9,23,'#b9713f');vase(.78,j===1?53:93,7,24,'#dfba8c')
   }
  }
  for(let j=0;j<3;j++)fill(sw,298+176*j,u*.34,11,'#211d1a')
  fill(sw,96,u,12,'#201e1b')
 }
 const tw=t*scale,th=tw*.5625,tx=x+(pw-tw)/2,ty=386-th/2
 shadow(tx,ty,tw,th);fill(tx,ty,tw,th,'#151415')
 c.save();c.translate(tx+6,ty+6);if(on)glow(c,tw-12,th-12,1.3);else shade(0,0,tw-12,th-12,"#373232","#100e10");c.restore()
 shade(tx,ty,tw,th,'#fff2','#0002')
 c.textAlign='center';c.font='bold 34px M'
 function ruler(left,w,y,str,col){
  fill(left,y,w,2,col);fill(left,y-11,3,22,col);fill(left+w-3,y-11,3,22,col)
  c.fillStyle=col;c.fillText(str,left+w/2,y-14)
 }
 ruler(l,n*scale,68,n+' см','#27211a');ruler(tx,tw,ty+th+50,'ТВ '+t,'#fff')
 if(s&&u>90)ruler(sw,u,764,s+'','#fff')
 if(r<0){
  for(let xx of [tx,x+pw]){
   c.save();c.beginPath();c.rect(xx,ty,-r/2*scale,th);c.clip()
   fill(xx,ty,-r/2*scale,th,'#ae2000a3')
   for(let j=-380;j<tw;j+=21){c.beginPath();c.moveTo(xx+j,ty);c.lineTo(xx+j+th,ty+th);c.strokeStyle='#ffbb96';c.lineWidth=3;c.stroke()}c.restore()
  }
 }
 c.fillStyle=r<0?'#741f00':'#251b15';c.font='bold 38px M';c.fillText(report(),740,863)
 c.restore()
}
function sync(){
 const el=$('.closeup i')
 const pos=[[59,67,34,18],[60,49,36,19],[10,74,47,19]][mode]
 ;['left','top','width','height'].forEach((p,i)=>el.style[p]=pos[i]+'%')
 $('#place').textContent=['На открытых полках удобно держать книги, к которым возвращаетесь.','Оставим место под предметы разной высоты. Какие из них самые высокие?','В эскизе оставили тумбу и панель. Всё, что нужно убрать с глаз, можно обсудить с Маратом.'][mode]
 $('#s').closest('.measure').hidden=side===1
 $('#balance').textContent=report()
 $('#spec').textContent='Ниша '+v('#n')+' см · ТВ '+v('#tv')+' см'
 $('#result').textContent=shelf()+'. '+storeWhat()+'. '+report()+(lit?' Обсудим подсветку панели.':'')
 plot($('#wall'));plot($('#finalWall'));zView()
}
function message(){return 'Марат, здравствуйте! Хочу ТВ-зону. '+$('#spec').textContent+'. '+$('#result').textContent+' Какие оставить монтажные зазоры?'}
function changeSide(j){
 if(j===side)return
 side=j
 if(j===1)mode=2;else if(mode===2)mode=0
 all('.stuff button').forEach((b,i)=>press(b,mode===i))
 if(!reduced)$('#wall').animate([{transform:'perspective(900px) rotateY('+(side===0?9:-9)+'deg)',opacity:.46},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'})
}
const setSide=group('.side button',changeSide,2)
group('.stuff button',j=>{mode=j;if(j===2)setSide(1);else if(side===1)setSide(2)})
all('.sizes input[type=range]').forEach(el=>el.oninput=refresh)
grain.addEventListener('load',refresh)
$('#take').onclick=()=>{
 let {g,label,save}=writingPaper(modelWall?1890:1230,'#2a2322','#fff1df')
 label(brand,50,80,'bold 38px M','#ff9054')
 label($('#spec').textContent,50,176,'bold 62px M')
 g.drawImage($('#wall'),40,225,1000,608)
 label(shelf()+'. '+storeWhat()+'.',50,923,'bold 40px M')
 label((lit?'С подсветкой. ':'')+'Высоты условные. Уточните монтажные зазоры.',50,1006,'32px M')
 label(tel,50,1160,'bold 41px M','#ff9054');if(modelWall)modelWall.print(g);save('ТВ-зона ЗаМФ')
}
qs[0]='Что хотите хранить у телевизора?';qs[1]='Какая ширина ниши и корпуса ТВ?'

refresh()
const volume=$('#volume'),panelTools=$('.tvTools')
let az=-21,zgrab,camCancel
function zView(){
 if(!modelWall)return
 modelWall.update({...sizes(),mode,lit,on})
 press($('#lit'),lit);press($('#blueprint'),frontal)
 $('#lit').textContent=lit?'Убрать свет':'Подсветка'
 $('#blueprint').textContent=frontal?'В объёме':'Размеры'
 volume.hidden=frontal;$('#wall').hidden=!frontal
 $('#lit').hidden=frontal;$('#orb').hidden=frontal;$('#spin').hidden=frontal
 $('#spin').textContent=on?'Выключить ТВ':'Включить ТВ'
}
function zAngle(t){
 az=Math.min(35,Math.max(-35,t));modelWall.angle(az)
}
volume.onpointerdown=e=>{
 if(camCancel)camCancel()
 zgrab=[e.clientX,az];volume.setPointerCapture(e.pointerId)
}
volume.onpointermove=e=>{if(zgrab)zAngle(zgrab[1]-(e.clientX-zgrab[0])*98/volume.clientWidth)}
volume.onpointercancel=volume.onlostpointercapture=volume.onpointerup=()=>zgrab=null
$('#orb').onclick=()=>{if(camCancel)camCancel();let from=az;camCancel=transition(.8,t=>zAngle(mix(from,from<0?24:-24,t)))}
$('#spin').onclick=()=>{on=!on;light();refresh()}
$('#lit').onclick=()=>{lit=!lit;refresh()}
$('#blueprint').onclick=()=>{frontal=!frontal;refresh()}
function zSimple(){modelWall=null;volume.hidden=true;panelTools.hidden=true;$('#wall').hidden=false}
volume.addEventListener('webglcontextlost',zSimple)
let zObserver=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 zObserver.disconnect()
 if(!volume.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'}))return
 Promise.all([import('./studio.js?v=4'),grain.decode().catch(()=>null)]).then(([api])=>{
  modelWall=api.mount(volume,grain,glow)
  panelTools.hidden=false
  zView()
 }).catch(e=>{console.warn(e);zSimple()})
},{rootMargin:'850px'})
zObserver.observe($('.studio'))
