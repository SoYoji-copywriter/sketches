const island=$('#island'),W=1160,H=836
let t=0,active=false,withIsland=true,pick=0,edited=false,ceilingEdited=false
const catalog=[
 ['Орлеан','530 000 ₽','orleans','Остров с тёмными боковинами, вытяжка у окна и встроенный духовой шкаф. Размеры этой кухни в каталоге не указаны.'],
 ['Лучано','490 000 ₽','luciano','Казань, ЖК «Арт-Сити». Фасады из МДФ 19 мм в эмали, направляющие Blum. Стороны 3990 и 1621 мм. Высота 2725 мм.'],
 ['Лилит','630 000 ₽','lilith','Рельефные фасады, карниз и пилястры. Выдвижная сушка в нижнем ряду. Две стороны 4142 и 2440 мм. Высота 2900 мм.']
]
$('#projects').innerHTML=catalog.map(([a,b,c,d],j)=>'<details><summary><img src="img/'+c+'.webp" loading="lazy" alt="">'+a+'<span>'+b+'</span></summary><div><img loading="lazy" src="img/'+c+'.webp" alt="Кухня '+a+'"><div><p>'+d+'</p><a href="#finish" data-model="'+j+'" class="under">Обсудить «'+a+'»</a></div></div></details>').join('')
function sizes(){
 const w=+$('#width').value,l=+$('#length').value,h=+$('#high').value,d=w-600-l
 const a=d>=0?Math.round(d*$('#shift').value/100):Math.floor(d/2)
 return {w,l,h,d,a,b:d-a}
}
// One fixed marble texture is projected onto the moving top and the two supports.
function texture(type){
 const o=document.createElement('canvas'),c=ctxFit(o,1040,680)
 let seed=14762+type
 function r(){seed=(seed*48271)%2147483647;return seed/2147483647}
 const grad=c.createLinearGradient(0,0,950,550)
 grad.addColorStop(0,'#444443');grad.addColorStop(.52,'#242728');grad.addColorStop(1,'#151616')
 fill(c,0,0,1040,680,grad)
 for(let i=0;i<56000;i++)fill(c,r()*1040,r()*680,1+r()*6,1+r()*2,'rgba(237,219,193,'+r()*.052+')')
 function vein(x,y,th,width,n,opacity){
  for(let i=0;i<n;++i){
   const angle=th+.16*Math.sin(i/23)+(r()-.5)*1.25
   const x2=x+Math.sin(angle)*4,y2=y+Math.cos(angle)*4
   const sw=(.1+r()*.94)*width
   if(sw>.45)line(c,x,y,x2,y2,'rgba(213,209,187,.078)',sw*5)
   line(c,x,y,x2,y2,'rgba(245,245,230,'+opacity*(.45+r()*.55)+')',sw+.2)
   if(sw>1&&r()<.032)vein(x,y,th-.63,.47*width,65,.4)
   x=x2;y=y2
  }
 }
 for(let j=0;j<20;j++)vein(-570+r()*1700,-8,.42+r()*.4,r()*.77,280,.22)
 vein(-210,-10,.7,1.88,309,.75);vein(480,-10,.53,2.4,260,.92);vein(533,-10,.57,.6,260,.53)
 return o
}
const topMap=texture(3),sideMap=texture(1)
function model(){
 const c=ctxFit(island,W,H),{w,l,d,a,b}=sizes()
 const tilt=ease(t,.025,.888),az=.63*(1-tilt),el=lerp(.345,Math.PI/2,tilt)
 const k=lerp(Math.min(.547,895/(l+220)),895/w,ease(t,.12,.87))
 const x0=580+(-w/2+a+l/2)*k*tilt,y0=lerp(594,419,tilt)
 const cs=Math.cos(az),sn=Math.sin(az),si=Math.sin(el),co=Math.cos(el)
 function at(x,y,z){return [x0+k*(x*cs-y*sn),y0-k*((x*sn+y*cs)*si+z*co)]}
 const plan=ease(t,.67,1),left=580-w*k/2,end=left+(w-600)*k
 if(plan>0){
  c.save();c.globalAlpha=plan
  fill(c,left,79,895,615,'#f9f6ec')
  for(let p=0;p<16;p++)line(c,left,99+p*39,left+895,99+p*39,'#e7e2d6',1)
  const wall=600*k
  fill(c,left-6,74,905,12,'#293c32');fill(c,1020,74,12,620,'#293c32')
  c.shadowBlur=15;c.shadowOffsetY=6;c.shadowColor='#44341d31'
  fill(c,end,83,wall,610,'#dddbd1');fill(c,left,84,end-left,Math.min(wall,173),'#e1e1dc')
  c.shadowBlur=0;c.shadowOffsetY=0
  for(let y=83+wall;y<693;y+=wall)line(c,end,y,1024,y,'#b3afa2')
  for(let x=left+wall;x<end;x+=wall)line(c,x,84,x,84+Math.min(wall,173),'#bcbdaf')
  const s=Math.min(118,wall*.85)
  fill(c,left+191,93,s,s*.8,'#929995');fill(c,left+200,102,s-18,s*.8-18,'#c2cac5')
  fill(c,left+191+s*.41,85,s*.1,s*.31,'#64655e')
  fill(c,left+452,94,s*1.1,s*.8,'#313633')
  for(let j=0;j<4;j++){c.beginPath();c.arc(left+452+s*(.29+(j%2)*.52),94+s*(.22+Math.floor(j/2)*.36),s*.13,0,Math.PI*2);c.strokeStyle='#7d7e7b';c.stroke()}
  word(c,'600',end+wall/2,490,27,'#494c40',580,'center',wall-15)
  word(c,'мм',end+wall/2,524,22,'#494c40',550,'center')
  function dim(x,u,y,txt,col='#164936'){
   line(c,x,y,u,y,col,2);line(c,x,y-10,x,y+10,col,2);line(c,u,y-10,u,y+10,col,2)
   word(c,txt,(x+u)/2,y-31,35,col,650,'center')
  }
  dim(left,left+w*k,752,mm(w))
  if(withIsland&&d>=0){
   const x=left+a*k,u=x+l*k
   for(const [a1,b1,m] of [[left,x,a],[u,end,b]]){
    const len=b1-a1
    if(len>=117)dim(a1+2,b1-2,455,String(m))
    else{line(c,a1,427,b1,427,'#004f3c',4);word(c,String(m),cap((a1+b1)/2,155,1002),629,33,'#004f3c',720,'center')}
   }
  }else if(!withIsland)dim(left,end,465,mm(w-600))
  c.restore()
 }
 if(!withIsland&&active)return
 const L=l/2,D=366
 function face(A,B,C,color,finish=null){
  const u=at(...A),v=at(...B),s=at(...C)
  c.save();c.transform((v[0]-u[0])/1040,(v[1]-u[1])/1040,(s[0]-u[0])/680,(s[1]-u[1])/680,...u)
  if(typeof color==='string')fill(c,-.5,-.5,1041,681,color);else c.drawImage(color,-1,-1,1042,682)
  if(finish)finish()
  c.restore()
 }
 c.save();c.translate(x0,y0+10);c.scale(1,si+.035);c.rotate(-az)
 const g=c.createRadialGradient(0,0,4,0,0,520)
 g.addColorStop(0,'#29170a85');g.addColorStop(.61,'#24190b48');g.addColorStop(1,'#31281200')
 c.scale(l*k/659,732*k/639);fill(c,-514,-518,1038,1040,g);c.restore()
 if(tilt<.9999){
  for(const x of [-L,L-34]){
   face([x+34,D,855],[x+34,-D,855],[x+34,D,0],'#151817')
   face([x,-D,855],[x+34,-D,855],[x,-D,0],'#161918')
  }
  face([-L+33,-129,855],[L-33,-129,855],[-L+33,-129,6],'#7e7364',()=>{
   const q=c.createLinearGradient(0,0,0,680)
   q.addColorStop(0,'#0e0a05df');q.addColorStop(.39,'#16110b44');q.addColorStop(.91,'#f4dac916');q.addColorStop(1,'#1d130b9c')
   for(let j=0;j<1040;j+=13){
    fill(c,j,0,3,680,'#b7ac97');fill(c,j+9,0,3,680,'#473f33');fill(c,j+11,0,1.3,680,'#302f2a')
   }
   fill(c,0,0,1040,680,q)
  })
  for(const x of [L-34,-L]){
   face([x,x>0?-129:D,855],[x,-D,855],[x,x>0?-129:D,0],sideMap,()=>fill(c,0,0,1040,680,x>0?'#07080584':'#bedbfc24'))
   face([x,-D,855],[x+34,-D,855],[x,-D,0],'#191a18',()=>fill(c,0,0,65,680,'#8e897b'))
  }
  face([-L,-D,889],[L,-D,889],[-L,-D,855],'#1b1b1b',()=>fill(c,0,0,1040,30,'#c3b39f'))
  face([-L,D,889],[-L,-D,889],[-L,D,855],'#3e4140')
 }
 face([-L,D,889],[L,D,889],[-L,-D,889],topMap,()=>{
  const sheen=c.createLinearGradient(0,0,660,690)
  sheen.addColorStop(0,'#a5c5d6b3');sheen.addColorStop(.43,'#bec9d035');sheen.addColorStop(.59,'#dde4eb1a');sheen.addColorStop(1,'#2524260a')
  fill(c,0,0,1040,680,sheen)
  c.save();c.beginPath();c.rect(0,0,1040,680);c.clip();c.translate(470-tilt*1350,-10);c.transform(1,0,-.55,1,0,0)
  for(let i=0;i<3;i++){fill(c,i*142,0,134,355,'#e0ecf163');fill(c,i*142,365,134,113,'#f5fff752')}c.restore()
 })
 if(plan>.78&&withIsland){c.globalAlpha=plan
  word(c,mm(l),x0,y0,35,d<0?'#ffb39e':'#fdf9f2',650,'center',l*k*.91)
  c.globalAlpha=1}
}
const strip=$('#strip')
function planSheet(){
 const {w,l,d,a,b}=sizes(),c=ctxFit(strip,1320,862),k=1170/w
 const ink='#332e27',copper='#91583e',len=600*k
 fill(c,0,0,1320,862,'#fffcf6')
 function section(y,show){
  word(c,show?'С островом':'Свободный центр',74,y,40,ink)
  word(c,mm(w),1246,y,36,ink,490,'right')
  y+=44
  const by=y+207,edge=1245-len
  fill(c,75,y,1170,207,'#ede7dd')
  for(let i=75;i<edge;i+=Math.max(28,k*164))line(c,i,y,i,by,'#b4a69433',2)
  fill(c,edge,y,len,207,'#c5b19a')
  for(let j=0;j<3;j++)line(c,edge,y+47+j*57,1245,y+47+j*57,'#614531',2)
  fill(c,edge-5,y,len+7,16,ink)
  fill(c,edge,y+190,len,17,'#806e60')
  word(c,'600',edge+len/2,y+78,30,ink,640,'center')
  function measure(x,z,y,label,color){
   const big=z-x>151
   if(z>x){
    line(c,x,y,x,y+34,color);line(c,z,y,z,y+34,color);line(c,x,y+17,z,y+17,color,1.8)
   }
   if(big){fill(c,(x+z)/2-79,y-4,158,43,'#ede7dd');word(c,mm(label),(x+z)/2,y+17,30,color,650,'center',152)}
  }
  if(show&&d>=0){
   const X=75+a*k,wide=l*k
   c.save();c.shadowColor='#492f1e65';c.shadowBlur=15;c.shadowOffsetY=6
   fill(c,X,y+27,wide,174,'#352f2b');c.restore()
   for(let j=9;j<wide-7;j+=8)line(c,X+j,y+32,X+j,by-9,'#776f64',4)
   c.drawImage(topMap,X,y+18,wide,31)
   fill(c,X+wide/2-78,y+88,156,43,'#302d29')
   word(c,mm(l),X+wide/2,y+109,30,'white',590,'center',145)
   measure(77,X-3,y+99,a,ink);measure(X+wide+3,edge-3,y+99,b,ink)
  }else if(show){
   word(c,'Остров не помещается',75+(w-600)*k/2,y+98,39,copper,650,'center')
  }else measure(78,edge-4,y+86,w-600,ink)
  line(c,74,by,1246,by,ink,4)
  if(show&&d<0)word(c,'Не хватает '+mm(-d),75,by+48,33,copper)
  else if(show){
   word(c,'Слева '+mm(a),75,by+48,32,copper,600)
   word(c,'Справа '+mm(b),1245,by+48,32,copper,600,'right')
  }else word(c,'Вдоль правой стены оставили 600 мм под шкафы',75,by+48,31,ink,500)
 }
 section(65,true);line(c,75,431,1245,431,'#bfa994',2);section(504,false)
}
let ref=''
function summary(){
 const {w,l,d,a,b,h}=sizes()
 return ['Здравствуйте! '+['Хотелось бы сравнить кухню с островом и угловую.','Интересует кухня с островом.','Интересует угловая кухня.'][pick],ref?'Понравилась «'+ref+'».':'',
 (edited?'Ширина комнаты ':'Пример ширины комнаты ')+mm(w)+'. Ряд у стены условно 600 мм.',
 (pick===2?'Для сравнения. ':'')+'Остров '+mm(l)+'. '+(d<0?'Не хватает '+mm(-d)+'.':'Слева '+mm(a)+', справа '+mm(b)+'.'),
 'Без острова остаётся '+mm(w-600)+'.',ceilingEdited?'Высота потолка '+mm(h)+'.':'',
 pick===2?'Как распланировать угол и верхний ряд?':'Какие проходы нужны с учётом открывания фасадов?'].filter(Boolean).join('\n')
}
function refresh(){
 const {w,l,d,a,b,h}=sizes()
 if(document.activeElement!==$('#exact'))$('#exact').value=w;$('#rl').textContent=mm(l)
 $('#one').textContent=withIsland?d>=0?'Слева '+mm(a):'Не хватает '+mm(-d):'Без острова '+mm(w-600)
 $('#two').textContent=withIsland&&d>=0?'Справа '+mm(b):''
 $('#one').classList.toggle('stop',withIsland&&(a<=0||d<0))
 $('#two').classList.toggle('stop',withIsland&&(b<=0||d<0))
 $('#warning').textContent=withIsland&&(d>0&&(!a||!b))?(a?'Справа':'Слева')+' нет прохода. Сдвиньте остров или верните его в центр.':withIsland?(d<=0?'Для прохода места нет. Измените размеры или уберите остров.':'Размеры условные. У правой стены оставили 600 мм под шкафы. Перетащите остров или измените сдвиг.'):'Верните остров, чтобы скорректировать его длину и положение.'
 $('#shift').disabled=$('#center').disabled=!withIsland||d<=0
 $('#length').disabled=!withIsland
 $('#mode').textContent=withIsland?'Убрать остров':'Вернуть остров'
 $('#openSpace').textContent=mm(w-600)
 $('#ceil').textContent=mm(h)
 $('#ceilingLine').style.bottom='calc(3.2em + (100% - 3.2em) * '+((h-1800)/1660)+')'
 $('#topNote').textContent=[2725,2900].map((x,i)=>(i?'Лилит':'Лучано')+(h>=x?' · разница '+mm(h-x):' выше на '+mm(x-h))).join('. ')+'. Монтажный зазор нужно уточнить.'
 setButtons('[data-pick]',b=>+b.dataset.pick===pick)
 $('#mail').textContent=summary()
 model();planSheet();resetStatus()
}
all('input[type=range]').forEach(el=>el.oninput=()=>{if(el.id==='high')ceilingEdited=true;if(el.id==='width')edited=true;refresh()})
const exact=$('#exact')
exact.oninput=()=>{if(exact.value&&exact.validity.valid){$('#width').value=exact.value;edited=true;refresh()}}
exact.onchange=()=>{if(!exact.value||!exact.validity.valid){exact.value=$('#width').value;$('#warning').textContent='Диапазон от 2200 до 5500 мм. Оставили прежнюю ширину.'}}
exact.onkeydown=e=>{if(e.key==='Enter')exact.blur()}
$('#mode').onclick=()=>{withIsland=!withIsland;pick=withIsland?0:2;ref='';refresh()}
$('#center').onclick=()=>{$('#shift').value=50;refresh()}
bind('[data-pick]',b=>{pick=+b.dataset.pick;ref='';refresh()})
bind('[data-model]',b=>{const i=+b.dataset.model;ref=catalog[i][0];pick=i===0?1:2;refresh()})
$('#chooseCorner').onclick=()=>{pick=2;ref='Лучано';refresh();location.hash='finish'}
let drag=null
island.onpointerdown=e=>{
 if(!active||!withIsland||sizes().d<=0)return
 drag={x:e.clientX,at:+$('#shift').value};island.setPointerCapture(e.pointerId)
}
island.onpointermove=e=>{
 if(!drag)return
 const {w,d}=sizes()
 $('#shift').value=cap(drag.at+(e.clientX-drag.x)*w*100*W/(895*island.clientWidth*d),0,100)
 refresh()
}
island.onpointerup=island.onlostpointercapture=island.onpointercancel=()=>{drag=null}
follow('.travel',p=>{
 t=p
 const v=ease(t,.55,.88);active=v>.66
 $('.pin').style.setProperty('--shift',v)
 $('.story').inert=v>.35;$('.controls').inert=!active
 island.classList.toggle('drag',active&&withIsland)
 $('.story').style.opacity=1-ease(t,.35,.6);$('.controls').style.opacity=v
 $('.story').style.transform='translateY('+(-45*v)+'px)'
 $('.controls').style.transform='translateY('+(1-v)*42+'px)'
 model()
},true)
refresh()
finish('Кухни Интегро','#322d29',summary,async c=>215+scaled(c,strip,0,215,1600))

follow('.orleans',v=>{
 const m=ease(v,.5,1)
 $('#vista').style.transform='scale('+(1+.14*m)+')'
 $('.type').style.translate='0 '+(-m*12)+'%'
},false,0)
document.fonts.ready.then(refresh)
