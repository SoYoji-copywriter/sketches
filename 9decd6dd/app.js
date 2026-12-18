const brand='A-LEX кухни · Санкт-Петербург',tel='+7 993 983-66-55'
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

let paintId,planActive=false
const dims=[[1850,2153],[4100,2060]],names=['Чистое Небо','Композиторов']
let ref=0,draw,sep=0,aligned=false,cancel
function pathD(a,b){return 'M0 0H'+a+'V'+b+'H'+(a-600)+'V600H0Z'}
function plan(mine){
 const width=v('#wallA'),depth=v('#wallB')
 let list=mine?[dims[ref],[width,depth]]:dims
 const w=Math.max(...list.map(p=>p[0])),d=Math.max(...list.map(p=>p[1]))
 const scale=Math.min(452/w,259/d),cols=mine?['#51595a','#c31626']:['#a2d4eb','#ff705f']
 let svg='<svg role="img" aria-label="Сравнение углов двух кухонь в одном масштабе" viewBox="0 0 640 410">'
 list.forEach(([a,b],i)=>{
  let origin=320+w*scale/2,top=86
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
import('./studio.js?v=3').then(m=>{draw=m.studio(canvas);draw(0,0);new ResizeObserver(()=>draw?.(sep,0)).observe(canvas)}).catch(flat)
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
 $('#minePlan').innerHTML=plan(true);requestPreview()
 const f=n=>n===0?'совпадает с образцом':(n>0?'длиннее':'короче')+' на '+Math.abs(n)+' мм'
 $('#difference').textContent='Стена A '+f(v('#wallA')-dims[ref][0])+', стена Б '+f(v('#wallB')-dims[ref][1])+'. Глубина условная.'
}
function message(){const opts=choose('#options button');return 'Прошу рассчитать угловую кухню по образцу «'+names[ref]+'». Стены '+v('#wallA')+' × '+v('#wallB')+' мм. '+(opts.length?'Прошу учесть '+opts.map(t=>t==='Витрина'?'витрину':t==='Подсветка'?'подсветку':t==='Столешница 38 мм'?'столешницу 38 мм':t.toLowerCase()).join(', ')+'.':'Комплектацию обсудим отдельно.')}

function requestPreview(){
 if(!paintId)paintId=requestAnimationFrame(()=>{paintId=0;sketch($('#bespoke'))})
}
// Axonometric study. Both runs share the inside corner and use millimetres.
function sketch(surface,exporting=false){
 const a=v('#wallA'),b=v('#wallB')
 const [ribs,thick,drawers,glass,lift,led]=all('#options button').map(active)
 const stage=$('.workshop')
 const w=exporting?960:stage.clientWidth,h=exporting?624:stage.clientHeight
 if(!w||!h)return
 const g=surface.getContext('2d')
 const ratio=exporting?1:Math.min(2.4,Math.max(1.7,devicePixelRatio))
 surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio)
 g.scale(ratio,ratio)
 surface.setAttribute('aria-label','Эскиз «'+names[ref]+'». Стена А '+a+' мм, стена Б '+b+' мм.')
 const horizontal=.7071,near=.298,rise=.907,H=2320
 const height=H*rise+(Math.max(a,b)+620)*near
 const s=Math.min((w-10)/(horizontal*(a+b)),(h-(exporting?114:69))/height)
 const ox=(w+(a-b)*s*horizontal)/2,oy=(h-height*s)/2+s*H*rise+(exporting?20:11)
 function path(nodes){
  g.beginPath();nodes.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 }
 function line(pts,col,width=1){path(pts);g.strokeStyle=col;g.lineWidth=width;g.stroke()}
 function face(pts,fill,outline,sw=.47){
  path(pts);g.closePath();g.fillStyle=fill;g.fill()
  if(outline){g.strokeStyle=outline;g.lineWidth=sw;g.stroke()}
 }
 function gradient(p,q,...stops){
  const c=g.createLinearGradient(...p,...q)
  stops.forEach((v,i)=>c.addColorStop(i/(stops.length-1),v));return c
 }
 const neutral=ref?'#eadcc5':'#f6f1e7',shadow=ref?'#c5ad8c':'#d6ccc2'
 const stone=ref?'#d9bfa6':'#bb8659',handle=ref?'#926634':'#3e3228',edge='#54433384'
 const world=(dir,u,d,y)=>[ox+dir*(u-d)*horizontal*s,oy+s*((u+d)*near-y*rise)]
 g.save();g.shadowBlur=s*240;g.shadowColor='#470707bb';g.shadowOffsetY=96*s
 for(const [dir,len] of [[-1,a],[1,b]])face([[0,0],[len,0],[len,542],[0,542]].map(([u,d])=>world(dir,u,d,0)),'#570a0866')
 g.restore()
 function run(dir,L){
  const p=(u,d,y)=>world(dir,u,d,y)
  const fill=(x,y,width,height,d,color,border,stroke)=>face([p(x,d,y),p(x+width,d,y),p(x+width,d,y+height),p(x,d,y+height)],color,border,stroke)
  const slab=(x,w,d,y,col,border)=>face([p(x,0,y),p(x+w,0,y),p(x+w,d,y),p(x,d,y)],col,border)
  function end(t,y,d,z,col){face([p(t,0,y),p(t,d,y),p(t,d,y+z),p(t,0,y+z)],col,edge)}
  function vertical(x,y,d,w,h,palette){return gradient(p(x,d,y+h),p(x,d,y),...palette)}

  fill(0,0,L,H,0,'#d9cbb6',edge)
  fill(0,906,L,595,14,vertical(0,906,14,L,595,led?['#ffcd70','#ffedb9','#cea779']:['#65544b','#bfae9c','#decbac']))
  for(let t=0;t<L;t+=400)line([p(t,15,905),p(t,15,1502)],'#52341e27',.6)
  line([p(0,15,1206),p(L,15,1206)],'#52341e20',.6)
  fill(513,0,L-513,116,513,'#68553f')
  end(L,0,513,116,'#5e4936')
  function fronts(upper){
   const d=upper?343:600,low=upper?1500:115,span=upper?H-low:745
   const count=Math.max(1,Math.round((L-d)/550)),width=(L-d)/count
   end(L,low,d,span,dir<0?'#d5c5b0':'#b29d84')
   fill(d,low,L-d,span,d,'#615044',edge)
   for(let n=0;n<count;n++){
    const x=d+n*width+5,z=d+10,iw=width-10
    const base=dir===-1?neutral:shadow
    const paint=vertical(x,low,z,iw,span,[base,dir<0?'#fffbef':neutral,base])
    const wide=(upper&&glass&&((dir===-1&&n===count-1)||(dir===1&&count>2&&n===0)))
    const drawer=!upper&&drawers&&n===count-1&&dir<0
    const madeLift=upper&&lift&&!wide&&(dir===1?n===count-1:n===0)
    fill(x,low+4,iw,span-8,z,paint,edge)
    if(wide){
     fill(x+44,low+49,iw-88,span-98,z,vertical(x,low,z,iw,span,led?['#f5c879','#82552d','#472e1c']:['#66584c','#393330','#1f1b1a']),'#57402e')
     for(let j=0;j<3;j++){
      const m=low+65+j*233
      for(let f=0;f<3;f++)fill(x+iw*.22,m+f*21,iw*.48,15,z,'#eedfcb')
      line([p(x+46,z,m),p(x+iw-46,z,m)],'#fff0d9',Math.max(.7,s*12))
     }
     fill(x+iw*.32,low+51,iw*.15,span-102,z,'#ffffff25')
    }else if(ribs){
     if(upper){
      for(let i=32;i<iw-18;i+=32){
       line([p(x+i,z,low+7),p(x+i,z,low+span-7)],'#74543171',Math.max(.5,s*9))
       line([p(x+i+9,z,low+7),p(x+i+9,z,low+span-7)],'#fff9eaea',Math.max(.4,s*6))
      }
     }else if(!drawer)fill(x+42,low+46,iw-84,span-92,z,'#dab9962a','#987f6096',Math.max(.54,s*14))
    }
    if(drawer||madeLift){
     const rows=drawer?3:2
     for(let i=1;i<rows;i++)fill(x,low+i*span/rows-5,iw,11,z,'#6a5243')
     if(drawer)for(let i=0;i<2;i++)fill(x+iw*.32,low+(i+1)*span/rows-62,iw*.36,17,z+9,handle)
    }
    fill(x+iw*.32,upper?low+52:low+span-68,iw*.36,20,z+9,handle)
   }
   if(upper){
    slab(0,L,344,H,'#fff5df','#7c665462')
    if(led){
     g.save();g.shadowBlur=115*s;g.shadowColor='#ffad39'
     line([p(345,345,1494),p(L,345,1494)],'#ffed95',Math.max(1.2,22*s))
     g.restore()
    }
   }
  }
  fronts(false)
  const top=860+(thick?38:22)
  fill(620,860,L-620,top-860,620,'#80593b')
  end(L,860,620,top-860,'#9b795a')
  slab(0,L,620,top,gradient(p(0,0,top),p(L,0,top),stone,ref?'#f4dfc8':'#d6ae81',stone),edge)
  if(dir===1){
   const free=L-620,centre=620+free/Math.max(1,Math.round(free/550))/2
   const t=Math.min(426,free*.77)
   const tray=(r,y)=>[p(centre-t/2+r,164+r,y),p(centre+t/2-r,164+r,y),p(centre+t/2-r,564-r,y),p(centre-t/2+r,564-r,y)]
   face(tray(0,top+6),'#d0cec6','#706254')
   face(tray(19,top+9),gradient(p(centre,162,top),p(centre,560,top),'#524d45','#b4aba2'))
   const start=p(centre,99,top+2)
   g.beginPath();g.moveTo(...start);g.lineTo(...p(centre,99,top+276))
   g.bezierCurveTo(...p(centre,99,top+443),...p(centre,311,top+443),...p(centre,311,top+267))
   g.strokeStyle='#4b372a';g.lineWidth=Math.max(1.6,s*35);g.stroke()
   g.strokeStyle='#dfbd82';g.lineWidth=Math.max(.65,s*14);g.stroke()
  }
  fronts(true)
  const l=p(0,0,H),r=p(L,0,H)
  const drop=exporting?32:17
  line([[l[0],l[1]-drop+4],[l[0],l[1]-drop],[r[0],r[1]-drop],[r[0],r[1]-drop+5]],'#fff0daaa',.92)
  g.save()
  const x=(l[0]+r[0])*.5,y=(l[1]+r[1])*.5-drop
  g.translate(x,y)
  g.rotate(dir*Math.atan(near/horizontal))
  const fs=exporting?26:Math.min(19,Math.max(12,w*.036))
  g.textAlign='center';g.font='600 '+fs+'px M,Arial';g.fillStyle='#fff9ed'
  g.fillText((dir<0?'А ':'Б ')+L,0,-6,Math.max(fs*3.1,Math.hypot(l[0]-r[0],l[1]-r[1])))
  g.restore()
 }
 run(-1,a);run(1,b)
}
group('#angle button',i=>{
 planActive=i===1
 $('#minePlan').hidden=!planActive;$('#bespoke').hidden=planActive
 $('.drawing').classList.toggle('paper',planActive)
 if(!reduced)$(planActive?'#minePlan':'#bespoke').animate([{opacity:.3,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
})
new ResizeObserver(requestPreview).observe($('.workshop'))
$('#take').onclick=async()=>{
 const {label,g,block,save}=writingPaper(1840,'#fffaf4','#202224')
 const result=make('canvas')
 sketch(result,true)
 const txt=message(),summary=$('#difference').textContent
 const svg=$('#minePlan svg').cloneNode(true)
 svg.setAttribute('font-family','Arial,sans-serif');svg.setAttribute('width',960);svg.setAttribute('height',615)
 const image=make('img')
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg))
 block(0,0,1080,755,'#bb1319')
 label('A-LEX  /  Ваш угол',62,91,'700 60px M','#fff5e3')
 g.drawImage(result,60,106)
 label('Сравнение с образцом, мм',60,842,'650 46px M')
 try{await image.decode();g.drawImage(image,112,868,856,548)}catch{label(summary,60,1220,'500 33px M')}
 label(txt,64,1490,'500 34px M',undefined,960,47)
 block(60,1698,960,2,'#b09880')
 label('Эскиз для обсуждения с дизайнером',60,1780,'560 30px M')
 label(tel,687,1780,'660 33px M','#a62219')
 save('A-LEX · Ваш угол')
}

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
