const brand='Marina Lozina · Екатеринбург и Сочи',tel='+7 912 239-06-03'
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

// Horizontal coordinates run outward from the junction, y is height, d is the setback in mm.
// Orthographic camera. The two modules have independent vertical axes.
const A=2540,B=2318,H=2965
const grain=make('canvas')
grain.width=450;grain.height=780
{
 const g=grain.getContext('2d')
 let seed=5481
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 g.fillStyle='#75543a';g.fillRect(0,0,450,780)
 for(let i=0;i<3500;i++){
  const x=random()*450,y=random()*1100-500
  g.strokeStyle=random()>.48?'rgba(246,196,137,'+(random()*.23)+')':'rgba(38,18,4,'+(random()*.26)+')'
  g.lineWidth=random()*2.2
  g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+Math.sin(x*.04)*10,y+120,x-3,y+290,x,y+random()*700);g.stroke()
 }
}
let opened=false,unfolded=false,peel=0,flat=0,tilt=0,finishMotion
const cm=n=>(Math.round(n)/10).toLocaleString('ru-RU')+' см'
const sizeIds=['width','second','ceiling']
const measured=()=>sizeIds.map(id=>{const el=$('#'+id);return el.value&&el.validity.valid?Math.round(Number(el.value)*10):0})
function picture(canvas,options){
 const {map=false,fold=0,bare=0,lit=true,rotate=0,marked=[],dims=[0,0,0]}=options
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2.4,Math.max(1.6,devicePixelRatio))
 const cw=Math.round(w*ratio),ch=Math.round(h*ratio)
 if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
 const c=canvas.getContext('2d')
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h)
 const r=map?1:fold
 const e=(1-r)*.196,cy=Math.sqrt(1-e*e)
 const left=(Math.PI*.25+rotate)*(1-r),right=(Math.PI*.25-rotate)*(1-r)
 const runL=(Math.max(A,dims[0])+650*Math.tan(left))*Math.cos(left),runR=Math.max(B,dims[1])*Math.cos(right)
 const drop=Math.max(Math.sin(left)*A,Math.sin(right)*B)*e
 const fullHeight=Math.max(H,dims[2])*cy+drop+650*e
 const scale=Math.min((w-(map?32:w*.102))/(runL+runR+(map?160:0)),(h-(map?91:87))/fullHeight)
 const gap=map?80:0
 const baseX=(w+(runL-runR)*scale)/2
 const baseY=(h+(fullHeight-2*drop)*scale)/2+(map?-2:6)
 function pt(side,t,y,d=0){
  const angle=side<0?left:right
  const depth=side<0?d:d-(1-r)*400
  return [baseX+side*scale*(gap+t*Math.cos(angle)+depth*Math.sin(angle)),baseY+scale*(e*(t*Math.sin(angle)-depth*Math.cos(angle))-cy*y)]
 }
 function path(points){
  c.beginPath()
  points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
 }
 function stroke(points,color,width=1){path(points);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 function poly(points,fill,outline,width=.6){
  path(points);c.closePath();c.fillStyle=fill;c.fill()
  if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
 }
 function gradient(a,b,colors){
  const g=c.createLinearGradient(...a,...b)
  colors.forEach((v,i)=>Array.isArray(v)?g.addColorStop(v[0],v[1]):g.addColorStop(i/(colors.length-1),v))
  return g
 }
 function text(s,x,y,tone,sz,align='center'){
  c.textAlign=align;c.textBaseline='middle';c.font='620 '+sz+'px M,Arial';c.fillStyle=tone;c.fillText(s,x,y)
 }
 function wall(side){
  const D=side<0?650:400,L=side<0?A:B
  const p=(...args)=>pt(side,...args)
  const quad=(t,b,width,height,d)=>[p(t,b,d),p(t+width,b,d),p(t+width,b+height,d),p(t,b+height,d)]
  const g=(a,b,colors)=>gradient(p(...a),p(...b),colors)
  function face(t,b,width,height,d,fill,border,weight){
   poly(quad(t,b,width,height,d),fill,border,weight)
  }
  function wood(t,b,width,height,d){
   const [x,y]=p(t,b+height,d),[x2,y2]=p(t+width,b+height,d)
   c.save();c.transform((x2-x)/450,(y2-y)/450,0,cy*scale*height/780,x,y);c.drawImage(grain,0,0);c.restore()
   face(t,b,width,height,d,g([t,b+height,d],[t,b,d],['#130b059c','#45221119','#b87b4c29','#2d14068a']))
  }
  function plank(t,b,width,d,depth,thick=22,fill='#c5aa87'){
   const near=d-depth
   poly([p(t,b,d),p(t+width,b,d),p(t+width,b,near),p(t,b,near)],g([t,b,d],[t,b,near],side<0?['#c4b299','#d7c6ae','#e6dac1']:['#634123','#a07751','#b59165']))
   face(t,b-thick,width,thick,near,fill,'#47331f99',.32)
  }
  function cheek(t,b,height,d,depth){
   poly([p(t,b,d),p(t,b+height,d),p(t,b+height,d-depth),p(t,b,d-depth)],g([t,b,d],[t,b,d-depth],side<0?['#867561','#baa78d','#ccb69b']:['#38200f','#876744','#a18262']))
   face(t,b,19,height,d-depth,'#cdba99')
  }
  function panel(t,b,width,height){
   const ao=g([t,b+height],[t+width,b],['#c8b79e','#e7dac4','#dfcfba','#bdad95'])
   face(t+4,b+4,width-8,height-8,0,ao,'#534639',Math.max(.5,scale*4))
   face(t+24,b+24,width-48,height-48,0,g([t,b+height],[t+width,b],side<0?['#dbcbb3','#f3e8d8','#dfcfb9']:['#b9a78f','#e3d3bd','#cebaa1']),'#8f765741',.8)
   stroke([p(t+14,b+14),p(t+14,b+height-13),p(t+width-14,b+height-13)],'#fff4dc96',.72)
   if(marked[0]&&b>=2100)face(t+6,b+4,width-12,height-10,0,'#ffb54758','#a7570c',1.2)
  }
  function metal(t,b,width,height,d){
   c.save();c.shadowColor='#210f0688';c.shadowBlur=scale*23;c.shadowOffsetX=scale*14;c.shadowOffsetY=scale*12
   face(t,b,width,height,d,g([t,b,d],[t+width,b,d],['#78502f','#ffdf9a','#ab722c','#5b381d']),'#5f4122',.45)
   c.restore()
  }
  if(!map){
   poly([p(0,0,D),p(L,0,D),p(L,0,0),p(0,0,0)],'#29180d')
   const shadow=c.createRadialGradient(...p(L*.5,0),4,...p(L*.5,0),L*.67*scale)
   shadow.addColorStop(0,'#160d08b0');shadow.addColorStop(1,'#150c0400')
   c.save();c.filter='blur('+Math.max(2,w/95)+'px)'
   poly([p(-30,0,D+300),p(L+220,0,D+300),p(L+240,0,-200),p(20,0,-200)],shadow);c.restore()
  }
  if(side<0){
   face(0,0,A,H,D,'#b5a389')
   // The plan places the shallow shelves opposite the mirror return.
   for(const [x,span] of [[22,915],[961,1150],[2132,372]]){
    face(x,69,span,H-132,D-16,g([x,H,D-16],[x,0,D-16],['#917d64','#d8c9b5','#dfcdb9','#cab9a2','#957d61']))
    face(x,68,span,H-132,D-16,gradient([p(x,100,D-16)[0],0],[p(x+span,100,D-16)[0],0],['#2c170dbb',[.13,'#2b1d0e17'],[.75,'#2a17090a'],'#2d16095a']))
   }
   for(const x of [0,938,2112,2512])cheek(x,62,H-109,D,D-21)
   for(const y of [81,2110,2500,2900]){
    face(18,y-247,2500,246,D-20,g([16,y,D],[16,y-258,D],['#43312166','#3a2a1700']))
    plank(16,y,2502,D,D-25)
   }
   for(const x of [0,938,2112,2512])face(x,65,21,H-114,9,'#f1e4cd','#63534066',.55)
   for(const y of [1030])plank(2135,y,376,D,D-21)
   plank(962,415,1149,D,D-22)
   for(const x of [26,957]){
    const len=x<100?910:1152
    face(x,1950,len,27,321,g([x,1977,321],[x,1950,321],['#3c3225','#efe4cf','#342721']))
    for(let i=0;i<3;i++){
     const a=x+len*(.3+i*.18)
     stroke([p(a-12,1960,310),p(a,1980,310),p(a+17,1968,310),p(a,1909,310)],'#6a5035',1)
     stroke([p(a-32,1770,102),p(a,1910,314),p(a+32,1770,526),p(a-32,1770,102)],'#71482b',Math.max(1.7,scale*20))
    }
   }
   face(0,0,A,65,21,'#8e775a')
   c.save();c.globalAlpha*=1-bare
   for(const [x,span] of [[20,353],[373,587],[960,586],[1546,586],[2132,386]]){
    panel(x,65,span,2040);panel(x,2105,span,800)
   }
   for(const x of [897,995,2060,2175])metal(x,892,19,442,-24)
   c.restore()
   poly([p(L,0,0),p(L,H,0),p(L,H,D),p(L,0,D)],g([L,H,0],[L,0,D],['#dfceba','#ab9b88','#937e64']),'#665540',.6)
  }else{
   wood(0,0,1420,H,D)
   wood(0,430,1108,1680,D-20)
   cheek(0,0,H,D,D);cheek(1098,64,H-100,D,D)
   cheek(1398,0,H,D,D)
   plank(10,2112,1408,D,D-10,24);plank(10,450,1096,D,D-10,26)
   for(const y of [484,890,1300,1710,2100,2510])plank(1120,y,279,D,D-10,19,'#9b7955')
   plank(20,2500,1080,D,D-25)
   metal(82,1850,954,16,361)
   for(const x of [260,550,844])metal(x,1805,23,66,330)
   c.save();c.globalAlpha*=1-bare
   for(const x of [14,555]){
    panel(x,2106,541,800);panel(x,68,541,376)
   }
   panel(1100,2106,306,800);panel(1100,66,306,411)
   c.restore()
   if(marked[2])face(24,449,1070,1647,12,'#fcaf3745','#ac510e',1)
   const z=D-36
   face(1418,0,900,H,z,'#885b31')
   face(1518,0,700,H,z-10,g([1518,H,z],[2200,400,z],['#a49888','#e0d9ce',[.37,'#e7e2d8'],[.38,'#dcd6cc'],'#9c8d7c']))
   face(1521,12,694,2887,z-12,g([1518,1500,z],[2218,1500,z],['#e3cfb374','#ffffff04','#58493a38']))
   for(const x of [1418,2218]){
    face(x,0,100,H,z-15,g([x,0,z],[x+100,0,z],['#875322','#c08d51','#7a451c']))
    if(lit){
     c.save();c.shadowBlur=scale*142;c.shadowColor='#ff9808'
     const tx=x===1418?1494:2218
     for(let i=0;i<3;i++)face(tx,4,22,H-8,z-25,'#fff5b4')
     c.restore()
     face(tx-85,4,192,H-10,z-28,g([tx-85,100,z-28],[tx+107,100,z-28],['#ffb12200','#ffca66a6','#ffaa2800']))
    }
   }
   // Cantilever console, including the side return below the mirror.
   const pull=bare*250
   poly([p(B,394,z),p(B,820,z),p(B,820,18),p(B,394,18)],'#765537')
   plank(1419,822,899,z,z-17,30,'#a38561')
   face(1418,399,900,409,12,'#7c542e')
   panel(1431,405,864,185)
   if(pull>0){
    poly([p(B-17,619,5),p(B-17,782,5),p(B-17,782,-pull),p(B-17,619,-pull)],'#9e7547')
    poly([p(1435,780,16),p(2301,780,16),p(2301,780,-pull),p(1435,780,-pull)],'#503729','#bd925c',1)
   }
   c.save();const a=p(1431,606,-pull),b=p(1431,606,0);c.translate(a[0]-b[0],a[1]-b[1]);panel(1431,606,864,185);c.restore()
   poly([p(1410,0,0),p(1410,H,0),p(1410,H,D),p(1410,0,D)],'#776049')
  }
  const cap=side<0?L:1410
  face(0,H-59,cap,59,0,side<0?'#d8c6ae':'#c3ab8d')
  poly([p(0,H,0),p(cap,H,0),p(cap,H,D),p(0,H,D)],g([0,H,0],[0,H,D],['#f5e3cc','#a4927e']),'#eadac0',.46)
 }
 if(!map){
  const a=pt(-1,0,0)
  c.save();c.globalAlpha=.13;c.translate(0,a[1]*2);c.scale(1,-1)
  c.beginPath();c.rect(0,a[1]-h*.23,w,h*.23);c.clip();wall(-1);wall(1);c.restore()
  c.save();c.globalCompositeOperation='destination-in'
  c.fillStyle=gradient([0,a[1]],[0,h],['#000',[.6,'#0006'],'#0000'])
  c.fillRect(0,0,w,h);c.restore()
 }
 wall(-1);wall(1)
 const fs=Math.min(20,Math.max(12,w*.024)),tone=map?'#642f15':'#ffe0a6'
 for(const side of [-1,1]){
  const L=side<0?A:B,dim=side<0?dims[0]:dims[1]
  const p=(t,y)=>pt(side,t,y,side<0?650:400)
  const a=p(0,H),b=p(L,H)
  if(!map){
   const dx=side<0?0:Math.sin(right)*400*scale
   const x0=baseX+side*2+dx*.08
   const x1=b[0]
   const y=baseY-scale*(cy*H+e*650*Math.cos(left))-14
   stroke([[x0,y+5],[x0,y],[x1,y],[x1,y+5]],'#efc884b0',.86)
   text(L.toLocaleString('ru-RU')+' мм',Math.min(w-39,Math.max(39,(x0+x1)/2)),y-13,tone,fs)
  }else{
   const a=pt(side,0,0),b=pt(side,dim||L,dims[2]||H)
   const edge=pt(side,L,0)
   if(dim||dims[2]){
    c.save();c.setLineDash([6,3])
    c.strokeStyle='#9d3e12';c.lineWidth=2;c.strokeRect(a[0],a[1],b[0]-a[0],b[1]-a[1])
    c.restore()
   }
   const pad=fs*3.1
   const x=Math.min(w-pad,Math.max(pad,a[0]+side*Math.max(pad,Math.abs(a[0]-edge[0])*.5)))
   text(side<0?'Шкаф':'Зеркало',x,baseY+fs+6,'#33261c',fs)
   text(cm(L),x,baseY+fs*2+10,'#694831',fs)
  }
 }
 if(map)text('Высота проекта '+cm(H),w/2,17,'#513c2c',fs)
}

function drawCorner(){picture($('#corner'),{fold:flat,bare:peel,lit:light,rotate:tilt})}
function adjust(open,spread,yaw=0){
 demo?.();finishMotion?.()
 opened=open;unfolded=spread
 const a=peel,b=flat,d=tilt
 finishMotion=transition(.96,p=>{
  peel=mix(a,open?1:0,p);flat=mix(b,spread?1:0,p);tilt=mix(d,yaw,p)
  drawCorner()
 })
 refresh()
}
$('#anatomy').onclick=()=>adjust(!opened,unfolded)
$('#unroll').onclick=()=>adjust(opened,!unfolded)
$('.lamp').onclick=()=>act(1)
all('#items button').forEach((el,i)=>el.onclick=()=>{
 step=i
 if(i===1){light=!light;adjust(false,false,.31)}
 else adjust(!opened,false,-.31)
})
let demo
let drag
const surface=$('#corner')
surface.onpointerdown=e=>{
 if(unfolded)return
 demo?.();finishMotion?.()
 peel=opened?1:0;flat=0
 drag={x:e.clientX,tilt};surface.setPointerCapture(e.pointerId)
}
surface.onpointermove=e=>{if(drag){tilt=Math.min(.51,Math.max(-.51,drag.tilt+(e.clientX-drag.x)*1.44/surface.clientWidth));drawCorner()}}
surface.onlostpointercapture=()=>drag=null
function swatch(i){
 $('.macro img').style.transform='translate('+['-3%,-17%', '-36%,-41%','-42%,-54%'][i]+')'
 $('#sample').textContent=['Фасады МДФ · Матовая эмаль NCS S 1505-Y20R','ЛДСП Egger · Дуб Давос трюфель','Подсветка зеркала · Свет за подвесной тумбой'][i]
}
group('.samples button',swatch,2);swatch(2)
group('.exhibit button',i=>{
 $('#actual').classList.toggle('mechanism',i===1)
 const panel=$(i?'.design':'.installation')
 if(!reduced)panel.animate([{opacity:.35},{opacity:1}],{duration:420})
})
toggles('#parts button')
for(const id of ['city',...sizeIds])$('#'+id).oninput=refresh
all('.presets button').forEach((b,j)=>b.onclick=()=>{
 sizeIds.forEach((id,i)=>$('#'+id).value=j?'':[240,215,275][i])
 refresh()
})
const labels=['Стена со шкафом','Стена с зеркалом','Потолок']
function comparison(){
 const dims=measured()
 return dims.flatMap((x,i)=>{
  if(!x)return []
  const delta=x-[A,B,H][i]
  const what=i===2?(delta>0?'выше':'ниже'):(delta>0?'шире':'уже')
  return [labels[i]+(delta?' на '+cm(Math.abs(delta))+' '+what:' совпадает по размеру')]
 })
}
function drawMap(){
 picture($('#elevation'),{map:true,lit:active(all('#parts button')[1]),marked:all('#parts button').map(active),dims:measured()})
}
function sync(){
 press($('#push'),door);press($('#light'),light)
 $('#push span').textContent=door?'Закрыть':'Нажать'
 $('#push').setAttribute('aria-label',door?'Закрыть антресоль':'Открыть антресоль')
 $('#led').style.opacity=light?1:0
 all('#items button').forEach((b,i)=>press(b,i===step))
 $('#anatomy').textContent=opened?'Вернуть фасады':'Заглянуть внутрь'
 $('#unroll').textContent=unfolded?'Сложить угол':'Развернуть угол'
 press($('#anatomy'),opened);press($('#unroll'),unfolded)
 $('.lamp').textContent=light?'Выключить свет':'Включить свет'
 press($('.lamp'),light)
 $('#info').textContent=unfolded?'Высота обеих стен по чертежу 296,5 см. Шкаф глубже зеркальной группы на 25 см.':step===1?(light?'Линии света проходят за тумбой и продолжаются у пола.':'Свет выключен. Теперь видны узкие панели с двух сторон зеркала.'):opened?'В узком отсеке полки, в двух широких висят штанги. Над ними по всей длине идут антресоли.':'Проведите по модели, чтобы повернуть её. Нажмите на строку сметы, чтобы рассмотреть деталь.'
 const bad=sizeIds.some(id=>!$('#'+id).validity.valid)
 $('#mistake').hidden=!bad
 $('#mistake').textContent=bad?'Укажите стены от 1 до 1200 см, высоту до 800 см, с точностью до миллиметра.':''
 for(const el of [$('#take'),$('.order .inquire')])el.disabled=bad
 const list=comparison()
 $('.drawing figcaption span:last-child').hidden=!list.length
 all('#sizes label').forEach((el,i)=>{
  let details=$('output',el)
  if(!details){details=make('output');el.append(details)}
  const dim=measured()[i]
  const delta=dim-[A,B,H][i]
  details.textContent=!dim?'':delta?'На '+cm(Math.abs(delta))+' '+(i===2?(delta>0?'выше':'ниже'):(delta>0?'шире':'уже'))+' проекта':'Как в проекте'
 })
 $('#differences').replaceChildren(...(list.length?list:['Укажите известные размеры. Пунктир покажет границы ваших стен.']).map(t=>make('p',t)))
 $('#quote').textContent=message().replace('ПРОЕКТ. ','')
 drawMap();drawCorner()
}
function message(){
 const city=$('#city').value.trim(),details=choose('#parts button'),dims=measured()
 const specs=dims.flatMap((n,i)=>n?[labels[i]+' '+cm(n)+'. ']:[]).join('')
 return 'ПРОЕКТ. Прихожая'+(city?' ('+city+')':'')+'. '+(specs||'Размеры пока уточняю. ')+(details.length?'Хочу повторить '+details.map(t=>t==='Открытая ниша'?'открытую нишу':t.toLowerCase()).join(', ')+'.':'Помогите подобрать наполнение.')
}
let seen=false
function showCorner(){
 if(seen||reduced)return
 seen=true
 if(opened||unfolded||finishMotion||drag)return
 demo=transition(2.2,p=>{
  flat=1-ease(p,0,.83)
  peel=1-ease(p,.23,.93)
  drawCorner()
 })
}
if(!reduced){
 const appearCorner=new IntersectionObserver(rows=>{
  for(const row of rows)if(row.isIntersecting&&getComputedStyle($('.stick')).position!=='sticky'){showCorner();appearCorner.disconnect()}
 },{threshold:.48})
 appearCorner.observe(surface)
}
new ResizeObserver(drawCorner).observe(surface)
new ResizeObserver(drawMap).observe($('#elevation'))
$('#take').onclick=()=>{
 const {label,g,block,save}=writingPaper(1700,'#fbf5e9','#34251c')
 const ink='#854b24'
 block(0,0,1080,171,'#2d2018')
 label('Marina Lozina',54,112,'500 84px Atelier','#fff7ed')
 label('Моя прихожая',728,101,'540 34px M','#ffdfb4')
 label('Стены в одном масштабе',58,270,'500 66px Atelier')
 const map=$('#elevation'),k=Math.min(982/map.width,604/map.height)
 g.drawImage(map,(1080-map.width*k)/2,299,map.width*k,map.height*k)
 label(measured().some(Boolean)?'Проект бюро  /  Пунктиром показаны ваши размеры':'Размеры проекта бюро. Ваши размеры уточним на замере.',58,932,'540 31px M',ink)
 block(58,973,964,2,'#ac9882')
 const diffs=comparison()
 diffs.forEach((t,i)=>label(t,58,1026+44*i,'560 30px M',ink))
 label(message().replace('ПРОЕКТ. ',''),58,1195,'530 34px M',undefined,965,46)
 block(58,1520,964,2,'#ac9882')
 label('Предварительное сравнение. Размеры уточняются на замере.',58,1581,'500 28px M')
 label(tel,58,1653,'650 37px M',ink)
 save('Marina Lozina · Лист сравнения')
}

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
  showCorner()
 }
}
screenProgress($('.beam'),curtain)
addEventListener('resize',()=>{if(outside())curtain(0)})
$('#illuminate').onclick=()=>{
 if(!light)act(1)
 if(outside())here('#hall')
 else{const beam=$('.beam');scrollTo({top:scrollY+beam.getBoundingClientRect().top+beam.offsetHeight-$('.stick').offsetHeight,behavior:'smooth'})}
}
