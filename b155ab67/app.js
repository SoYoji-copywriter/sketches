'use strict'
const plum='#78233e',dark='#292123',wood='#c9a88b',cream='#f3eee6'
const leaves=all('.leaf')
let manual=false,position=-1,active=0,photos=0,extra=false,touched=false
const detail=['Слева полки для сложенной одежды. Нижнюю часть можно отдать под ящики.','В центре штанга со стойкой. Под длинной одеждой оставили место до самого низа.','Справа удобно разделить мелочи по ящикам. Выше останется место под бельё.']
function notify(index){
 position=index
 setButtons('[data-open]',el=>+el.dataset.open===index)
 $('#reveal').textContent=detail[index]||'Выберите секцию, чтобы сдвинуть дверь.'
}
function place(index,progress){
 leaves.forEach((el,i)=>el.style.transform='translate3d('+(index===i?(i?-100:100)*progress:0)+'%,0,0)')
}
let at=[0,0,0],anim=0
function move(to){
 manual=true;cancelAnimationFrame(anim)
 const before=at.slice(),from=performance.now()
 notify(to)
 const delay=before.some((n,i)=>n>.001&&i!==to)?480:0
 function frame(now){
  const t=motion.matches?1800:now-from
  leaves.forEach((el,i)=>{
   at[i]=i===to?lerp(before[i],1,ease(t,delay,delay+685)):before[i]*(1-ease(t,0,480))
   el.style.transform='translate3d('+(i?-100:100)*at[i]+'%,0,0)'
  })
  if(t<delay+700)anim=requestAnimationFrame(frame)
 }
 frame(from)
}
notify(-1)
follow('#room',t=>{
 if(manual)return
 const p=matchMedia('(max-height:680px)').matches?1:ease(t,.03,.77)
 at=[0,p,0];place(1,p)
 if((p>.32?1:-1)!==position)notify(p>.32?1:-1)
},true,1)
bind('[data-open]',b=>move(+b.dataset.open))
bind('.ts-button',()=>move(1))
function picture(i){
 photos=i
 replaceFrame($('.other img'),'img/'+['full','reach','tall'][i]+'.webp',['Шкаф до потолка','Отсек за зеркальной дверью','Распашная секция с полками'][i])
 setButtons('[data-view]',b=>+b.dataset.view===i)
}
picture(0)
bind('[data-view]',b=>picture(+b.dataset.view))
const num=id=>+$(id).value
function readSize(){
 const w=num('#width'),d=num('#depth'),s=num('#storage'),gap=d-s-80
 const valid=$('#width').validity.valid&&$('#depth').validity.valid&&w>0&&d>0
 return {w,d,s,gap,valid}
}
function tone(c,x,y,width,height,a,b,vertical=false){
 const l=c.createLinearGradient(x,y,x+(vertical?0:width),y+(vertical?height:0))
 l.addColorStop(0,a);l.addColorStop(1,b);fill(c,x,y,width,height,l)
}
function tick(c,x1,y1,x2,y2,col=dark){
 const vert=x1===x2
 line(c,x1,y1,x2,y2,col,2.4)
 for(const [x,y] of [[x1,y1],[x2,y2]])line(c,x-(vert?11:0),y-(vert?0:11),x+(vert?11:0),y+(vert?0:11),col,3)
}
function drawPlan({w,d,s,gap,valid}){
 const c=ctxFit($('#plan'),1000,670)
 if(!valid){word(c,'Уточните размеры ниши',500,320,44,plum,500,'center');return}
 const k=Math.min(805/w,466/d),a=w*k,b=d*k,x=530-a/2,y=330-b/2,h=Math.min(d-80,s)*k
 tick(c,x,y-37,x+a,y-37)
 word(c,mm(w),x+a/2,y-70,35,dark,520,'center')
 c.save();c.translate(x-68,y+b/2);c.rotate(-Math.PI/2)
 tick(c,-b/2,31,b/2,31);word(c,mm(d),0,0,35,dark,520,'center');c.restore()
 fill(c,x-12,y-12,a+24,b+12,dark)
 fill(c,x,y,a,b,'#faf6f0')
 for(let j=0;j<a;j+=k*140){
  const plank=Math.min(k*140,a-j)
  tone(c,x+j,y,plank,b,j%(3*k*140)<k*140?'#ded2c4':'#e8dfd3','#fbf7f1',true)
  line(c,x+j,y,x+j,y+b,'#b9936c44',1.45)
 }
 const r=y+b-80*k
 c.save();c.shadowColor='#48231254';c.shadowBlur=22;c.shadowOffsetY=13
 fill(c,x+2,y,a-4,h,'#c4b8ac');c.restore()
 const parts=active?[0,.22,.46,.74,1]:[0,.24,.76,1]
 for(let j=1;j<parts.length;j++){
  const u=x+a*parts[j-1]+3,len=a*(parts[j]-parts[j-1])-6
  tone(c,u,y+3,len,h-7,'#ede7dc','#eee1d4',true)
  line(c,u,y+h-4,u+len,y+h-4,dark,3)
  if(j===(active?3:2)){
   line(c,u,y+h*.54,u+len,y+h*.54,dark,5)
   for(let p=10;p<len-4;p+=Math.max(7,k*82)){
    line(c,u+p-3,y+h*.18,u+p+3,y+h*.88,p<len*.5?'#b68376':'#716966',Math.max(3,k*28))
   }
  }else if(len>31){
   fill(c,u+len*.12,y+h*.12,len*.76,h*.75,'#cabbaa')
   fill(c,u+len*.19,y+h*.19,len*.62,h*.61,'#f5eee6')
  }
 }
 for(const t of [0,.5])fill(c,x,r+80*k*t,a,Math.max(1.7,80*k*.48),t?'#807874':'#373134')
 fill(c,x+a*.34,r,a*.31,80*k,plum)
 if(gap>0){
  if(gap*k>15)tick(c,x+a*.13,y+h,x+a*.13,r,plum)
  if(gap*k>42&&a>240)word(c,mm(gap),x+a*.54,r-gap*k*.5,36,plum,670,'center',a*.7)
 }else fill(c,x,r-9,a,10,'#b92c37')
 word(c,'Секции '+mm(s)+'   /   '+(gap>0?'проход '+mm(gap):'нет прохода'),510,615,35,plum,610,'center',955)
}
function folded(c,x,y,w,h,t){
 tone(c,x,y,w,h,t,'#faf3e6',true);line(c,x,y+h,x+w,y+h,'#8e7e6c',1.4)
}
function front(){
 const c=ctxFit($('#sketch'),1080,880)
 const breaks=active?[0,.22,.46,.74,1]:[0,.24,.76,1]
 const x=43,y=56,w=994,h=742,top=216,bottom=y+h-12
 fill(c,x-8,y-9,w+16,h+24,dark)
 fill(c,x,y,w,h,cream)
 for(let i=0;i<4;i++){
  const sx=x+23+i*242
  tone(c,sx,95,214,99,'#cabbab','#dfd1c2')
  fill(c,sx+79,110,56,11,'#817464');line(c,sx,106,sx+214,106,'#a89884')
 }
 line(c,x,y+146,x+w,y+146,dark,6)
 for(let j=1;j<breaks.length;j++){
  const l=x+w*breaks[j-1]+9,r=x+w*breaks[j]-9,u=r-l
  tone(c,l,top,u,570,'#dcd3c9','#f6f1e9',true)
  if(j>1)line(c,l-9,top-12,l-9,bottom+9,dark,5)
  if(j===(active?3:2)){
   const count=active?8:15
   line(c,l,top+42,r,top+42,dark,8)
   for(let i=count-1;i>=0;i--){
    const cx=l+26+i*(u-53)/(count-1),len=260+((i*81+41)%215)
    c.beginPath();c.arc(cx,top+46,10,-Math.PI,Math.PI*.48)
    c.lineTo(cx,top+70);c.strokeStyle='#65534a';c.lineWidth=3;c.stroke()
    c.beginPath();c.moveTo(cx,top+65);c.lineTo(cx+19,top+93);c.lineTo(cx+23,top+len)
    c.lineTo(cx-22,top+len+4);c.lineTo(cx-14,top+93);c.closePath()
    c.fillStyle=['#773348','#b99387','#e9d8c6','#a18f82','#605453','#c8bcaa','#f3eee4'][i%7]
    c.fill();c.strokeStyle='#6b514a77';c.lineWidth=2;c.stroke()
    line(c,cx+3,top+84,cx+11,top+len-12,'#ffffff6b',3)
   }
  }else{
   const n=j===1?4:5
   for(let z=1;z<=n;z++){
    const shelf=top+z*570/n,f=570/n
    if(z===n||z===n-1){
     tone(c,l+2,shelf-f+5,u-4,f-8,'#443e3d','#615856')
     fill(c,l+u*.36,shelf-f+14,u*.28,6,'#a69688')
    }else{
     for(let q=0;q<2+(z+j)%2;q++)folded(c,l+u*.1+q*4,shelf-29-q*27,u*.77,24,[wood,'#a5736a','#9d9585'][q])
    }
    line(c,l,shelf,r,shelf,dark,4.5)
   }
  }
 }
 word(c,active?'Больше полок':'Больше вешалок',540,850,35,plum,540,'center')
}
const choice=()=>active?'Больше полок, короткая штанга':'Больше вешалок, длинная штанга'
function labels(){
 const {w,d,s,gap,valid}=readSize()
 return [valid?(touched?'Моя ниша ':'Пример ниши ')+w+' × '+d+' мм':'Размеры ниши надо уточнить',
 valid?'Секции '+mm(s)+', условно на двери 80 мм. '+(gap>0?'Остаток для прохода '+mm(gap)+'.':'Прохода нет. Нужно изменить глубину или предложить шкаф.'):'Прошу помочь с замером.',
 choice()+'.',extra?'Хочу сравнить со шкафом до потолка.':'',
 $('#length').value.trim()?'Самая длинная вещь: '+$('#length').value.trim()+'.':'']
}
function summary(){
 return ['Здравствуйте, Елена! Хочу обсудить гардеробную в Красноярске.',...labels(),$('#comment').value.trim().replace(/\s+/g,' '),'Проверьте, пожалуйста, глубину секций и открывание ящиков. Можно ли так сделать?'].filter(Boolean).join('\n')
}
function sync(){
 const values=readSize(),{valid,w,d,gap,s}=values
 resetStatus()
 $('#error').textContent=valid?'':'Введите ширину от 1000 до 5000 мм и глубину от 400 до 2500 мм. Нужны целые числа.'
 $('#sval').textContent=mm(s)
 $('#gap').textContent=!valid?'Нужны размеры':gap>0?mm(gap):'Нет прохода'
 $('#calc').textContent=!valid?'Мастер может помочь с замером.':gap>0?
  d+' − '+s+' − 80 = '+mm(gap)+'. '+(gap<400?'Сравните со шкафом, к которому можно подойти из комнаты.':'Нужно проверить, хватит ли места перед открытым ящиком.'):
  'Секции и двери занимают всю глубину. Попробуйте уменьшить глубину секций или обсудите шкаф.'
 $('#description').textContent=active?'Три ряда полок и ящиков для сложенных вещей. Под одежду на плечиках остаётся один узкий отсек.':'Для пальто и платьев оставляем широкую секцию без полки внизу. По бокам помещаются ящики и стопки белья.'
 $('#also').setAttribute('aria-pressed',String(extra))
 $('#also').textContent=extra?'Шкаф добавлен к сравнению':'Добавить шкаф для сравнения'
 setButtons('[data-depth]',b=>+b.dataset.depth===s)
 setButtons('[data-set]',b=>+b.dataset.set===active)
 drawPlan(values);front()
 const c=ctxFit($('#preview'),1600,740)
 scaled(c,$('#plan'),0,90,807);scaled(c,$('#sketch'),840,45,755)
 const small=ctxFit($('#stack'),1000,1530)
 scaled(small,$('#plan'),0,0,1000);scaled(small,$('#sketch'),0,695,1000)
 const parts=labels()
 $('#measure').textContent=parts[0]
 $('#want').textContent=parts.slice(1).filter(Boolean).join(' ')
 $('#review').textContent=!valid||gap<=0?'Эскиз с этими размерами не сохранить. Можно скопировать вопрос мастеру.':!touched?'На плане размеры из примера. Для своего эскиза укажите ширину и глубину ниши.':'Глубину и положение направляющих ещё нужно уточнить.'
 $('#save').disabled=!valid||gap<=0
}
all('#width,#depth,#storage,#length,#comment').forEach(el=>el.addEventListener('input',()=>{
 if(['width','depth'].includes(el.id))touched=true
 sync()
}))
bind('[data-depth]',b=>{$('#storage').value=b.dataset.depth;sync()})
bind('[data-set]',b=>{active=+b.dataset.set;sync()})
bind('#also',()=>{extra=!extra;sync()})
bind('#restart',()=>{touched=false;$('#width').value=2140;$('#depth').value=1000;$('#storage').value=450;sync()})
sync();document.fonts.ready.then(sync)
finish('Елена Кулумаева. Моя ниша',plum,summary,async c=>{
 scaled(c,$('#preview'),72,200,1456)
 word(c,'Иллюстрации для обсуждения. Высота и разбивка на секции условные.',72,913,32,plum)
 return 961
})
