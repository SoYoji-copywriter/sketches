;(()=>{
 const studio=document.querySelector('.lf-book')
 const rooms=[
  ['Прихожая','hero',['Консоль','Стеновые панели'],[202,251,209,127]],
  ['Гардеробная','closet',['Полки и штанги','Выдвижные ящики'],[4,195,191,183]],
  ['Кабинет','study',['Письменный стол','Стеллаж'],[4,4,191,183]],
  ['Спальня','bed',['Шкаф для одежды','Тумбы у кровати'],[202,4,207,239]],
  ['Балкон','balcony',['Шкаф для хранения'],[417,4,79,239]]
 ]
 const shortcuts=[...studio.querySelectorAll('.lf-index a')]
 const controls=[...studio.querySelectorAll('.lf-locations button')]
 const title=studio.querySelector('.lf-step h2'),pic=studio.querySelector('.lf-pic')
 const lines=studio.querySelector('.lf-lines')
 const chosen=rooms.map(room=>room[2].map(()=>0))
 const floor=studio.querySelector('.lf-home')
 let index=0,request=0

 // The same oblique projection is used for edges, flooring and furniture.
 function architect(){
  let s='<defs><pattern id="lf-oak" patternUnits="userSpaceOnUse" width="72" height="22"><path d="M0 0h72v22H0z" fill="#dfc6a9"/><path d="M0 11h72v11H0z" fill="#e1cbb0"/><path d="M0 0h72M0 11h72M2 0v11m36 0v11" stroke="#ba8c64" opacity=".54" stroke-width=".75"/></pattern></defs>'
  const p=(u,v,z=0)=>[+(130+u-.32*v).toFixed(2),+(35+.12*u+.75*v-z).toFixed(2)].join(',')
  function top(u,v,w,d,h,c){
   s+='<rect x="'+u+'" y="'+v+'" width="'+w+'" height="'+d+'" transform="matrix(1 .12 -.32 .75 130 '+(35-h)+')" fill="'+c+'"/>'
  }
  function disk(u,v,r,z,c){
   s+='<ellipse cx="'+u+'" cy="'+v+'" rx="'+r+'" ry="'+r+'" transform="matrix(1 .12 -.32 .75 130 '+(35-z)+')" fill="'+c+'"/>'
  }
  function box(u,v,w,d,h,a='#f6efdb',b='#cfae88',l='#a17f63',base=0){
   const pts=[[u,v],[u+w,v],[u+w,v+d],[u,v+d]]
   const edge=(x,y)=>[pts[x].concat(base),pts[y].concat(base),pts[y].concat(h),pts[x].concat(h)].map(t=>p(...t))
   s+='<polygon points="'+edge(0,3).join(' ')+'" fill="'+l+'"/><polygon points="'+edge(3,2).join(' ')+'" fill="'+b+'"/>'
   top(u,v,w,d,h,a)
  }
  const wall=(u,v,w,d,h=27)=>box(u,v,w,d,h,'#fffae9','#d5d4bd','#a6aa93')
  function plant(x,y){
   disk(x+3,y+1,14,.2,'#ac8a65')
   disk(x,y,11,4,'#a96242')
   for(let j=0;j<8;j++){
    const a=6.28*j/8
    disk(x+7*Math.cos(a),y+9*Math.sin(a),6,9+j*.96,['#4a7448','#749858','#356644','#6e8043'][j%4])
   }
   disk(x,y,5,16,'#92a653')
  }
  top(4,8,508,389,-7,'#24423320')
  top(4,5,502,385,-4,'#24423333')
  box(0,0,500,382,0,'url(#lf-oak)','#bb9e7a','#9d7958',-7)
  top(410,0,90,382,1,'#d7e1d7')
  top(410,244,90,138,2,'#b8cdbb')
  for(let n=0;n<rooms.length;n++){
   s+='<g data-zone="'+n+'">'
   top(...rooms[n][3],2,'#e77e42')
   s+='</g>'
  }
  wall(0,0,498,6)
  wall(0,0,6,382)
  // Office
  top(45,34,136,128,2,'#8eaca1')
  top(49,38,128,120,2,'#b4c6bc')
  wall(72,0,100,6,7)
  box(71,8,102,2,23,'#dff4e7','#bcdee0','#9cbeb8')
  box(71,8,3,2,23);box(119,8,3,2,23);box(170,8,3,2,23)
  box(53,34,123,48,17,'#ac714c','#825139','#855438')
  box(104,40,44,6,30,'#453c37','#343632')
  top(109,59,32,12,17.1,'#f7f5eb')
  top(60,50,21,26,17.1,'#688579')
  top(63,49,21,24,17.2,'#fff7e2')
  disk(92,50,6,18,'#e1ddc2')
  disk(92,50,4,18.3,'#765942')
  disk(122,107,21,2.1,'#7f918a')
  box(104,85,36,32,12,'#405c53','#38574c','#375345')
  box(103,114,38,6,22,'#476458','#2c4a3e','#314f43')
  for(let j=0;j<3;j++)box(9,24+j*39,23,37,29)
  plant(30,165)
  // Bedroom
  wall(196,0,6,130)
  top(234,20,149,190,2.5,'#c39276')
  for(let j=0;j<6;j++)top(242+j*24,23,2,186,3,'#ddb498')
  box(250,14,116,168,13,'#fff8df','#bd9a79')
  box(247,10,122,10,25,'#d7af8c','#ad7c60')
  box(254,23,52,30,18);box(310,23,52,30,18)
  box(250,59,116,124,16,'#f5eddc','#d9c8b3','#c7b9a2')
  box(249,125,118,45,17,'#83a098','#6b7f75','#4b7263')
  for(const x of [214,373]){
   box(x,23,30,31,13)
   disk(x+15,38,10,18,'#735d45');disk(x+15,38,9,21,'#ffe7b0')
  }
  for(let j=0;j<3;j++)box(212+j*43,217,42,26,32,'#bc8b62','#8c674b')
  // Balcony
  wall(410,0,6,110);wall(410,164,6,86);wall(494,0,6,254,12)
  for(let j=0;j<8;j++)top(417,38+j*24,77,1,2.5,'#bcb9aa')
  box(417,12,38,34,31);box(456,12,37,34,31)
  disk(457,136,24,5,'#ba8667')
  disk(457,136,22,10,'#d79c7c')
  plant(441,82);plant(470,217)
  // Wardrobe
  wall(0,187,115,7);wall(163,187,37,7)
  wall(196,187,6,86);wall(196,330,6,52)
  for(let j=0;j<4;j++)box(13+j*44,201,43,32,32,'#b68862','#80563f')
  for(let j=0;j<4;j++)box(11,234+j*34,32,33,32,'#bb9067','#81543c')
  top(75,239,90,113,3,'#a7baab')
  box(81,262,44,62,12,'#e3ac87','#c69171')
  for(let j=0;j<2;j++)box(153,335+j*20,38,19,14,'#ebe2cc')
  // Entrance
  wall(196,244,145,7);wall(397,244,103,7);wall(410,244,6,138)
  top(253,265,90,95,3,'#e1b688')
  top(263,265,3,95,3.2,'#c5885c');top(331,265,3,95,3.2,'#c5885c')
  box(223,258,94,23,17,'#ad774e','#825339')
  top(254,260,30,17,17.1,'#f1e0bb')
  plant(381,275)
  wall(1,376,255,6,11);wall(322,376,91,6,11)
  top(252,379,73,4,1,'#706451')
  // Transparent floor targets follow the edges of each room.
  rooms.forEach((r,i)=>{
   s+='<g data-section="'+i+'">'
   top(...r[3],0,'transparent')
   s+='</g>'
  })
  floor.innerHTML=s
 }
 architect()
 function summary(){
  const stages=[[],[]]
  chosen.forEach((rv,i)=>{
   controls[i].dataset.picked=String(rv.some(Boolean))
   const marker=rv.includes(1)?rv.includes(2)?'both':'first':rv.includes(2)?'second':'empty'
   shortcuts[i].dataset.stage=controls[i].dataset.stage=marker
   const detail=['К переезду','Вторым этапом'].filter((_,j)=>rv.includes(j+1)).join(', ')
   for(const node of [controls[i],shortcuts[i]])node.setAttribute('aria-label',rooms[i][0]+(detail?'. '+detail:''))
   for(let t=1;t<=2;t++){
    const inRoom=rooms[i][2].filter((_,j)=>rv[j]===t)
    if(inRoom.length){
     const zone=['в прихожую','в гардеробную','в кабинет','в спальню','на балкон'][i]
     stages[t-1].push(inRoom.join(' и ').toLowerCase()+' '+zone)
    }
   }
  })
  const n=chosen.flat().filter(x=>x===1).length,l=chosen.flat().filter(x=>x===2).length
  document.getElementById('lf-count').textContent=n+l
  document.getElementById('lf-totals').textContent=n+l?'Сразу '+n+' · Потом '+l:'Список пока пуст'
  const texts=stages.map(set=>set.map(row=>row[0].toUpperCase()+row.slice(1)).join('. '))
  document.querySelectorAll('.lf-phase p').forEach((el,i)=>{
   el.textContent=texts[i]?(texts[i]+'.'):(i?'Для будущих покупок нажмите «Потом».':'Отметьте нужное кнопкой «Сразу».')
  })
  const choice={}
  if(n)choice['К переезду']=texts[0]
  if(l)choice['Вторым этапом']=texts[1]
  if(!n&&!l)choice['Интересует']='Мебель для квартиры. Список комнат обсудим вместе'
  window.choice=choice
  const pickedRooms=rooms.filter((r,i)=>chosen[i].some(Boolean))
  window.gallery=pickedRooms.map(r=>[r[0],'img/'+r[1]+'.webp'])
  window.choiceImage=window.gallery[0]?.[1]||'img/'+rooms[index][1]+'.webp'
  dispatchEvent(new Event('choice'))
 }
 function openRoom(i){
  index=i
  studio.querySelector('.lf-chapter b').textContent='0'+(index+1)
  shortcuts.forEach((a,j)=>a.setAttribute('aria-current',i===j?'location':'false'))
  controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  floor.querySelectorAll('[data-zone]').forEach((g,j)=>g.classList.toggle('lf-current',j===i))
  const [name,photo,items]=rooms[i]
  title.textContent=name
  const stamp=++request,url='img/'+photo+'.webp'
  const pending=new Image()
  pending.src=url;pending.alt=name+'. Пример мебели'
  if(pic.querySelector('img:last-of-type').getAttribute('src')!==url){
   pending.decode().then(()=>{
    if(stamp!==request)return
    const prev=pic.querySelector('img:last-of-type')
    prev.after(pending)
    if(matchMedia('(prefers-reduced-motion:reduce)').matches||!pending.animate)prev.remove()
    else pending.animate([{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],{duration:470,easing:'cubic-bezier(.22,.6,.24,1)'}).finished.then(()=>prev.remove(),()=>prev.remove())
   }).catch(()=>{if(stamp===request)pic.querySelector('img:last-of-type').replaceWith(pending)})
  }
  lines.replaceChildren()
  items.forEach((item,j)=>{
   const line=document.createElement('div')
   const what=document.createElement('span')
   what.textContent=item
   const set=document.createElement('div')
   set.className='lf-line-opts'
   set.setAttribute('role','group');set.setAttribute('aria-label',item)
   line.append(what,set)
   ;['Сразу','Потом'].forEach((txt,t)=>{
    const b=document.createElement('button')
    b.type='button';b.textContent=txt
    b.setAttribute('aria-label',txt+'. '+item)
    b.setAttribute('aria-pressed',String(chosen[i][j]===t+1))
    b.addEventListener('click',()=>{
     chosen[i][j]=chosen[i][j]===t+1?0:t+1
     Array.from(set.children).forEach((btn,v)=>btn.setAttribute('aria-pressed',String(chosen[i][j]===v+1)))
     summary()
    })
    set.append(b)
   })
   lines.append(line)
  })
  summary()
 }
 shortcuts.forEach((a,i)=>a.addEventListener('click',()=>openRoom(i)))
 controls.forEach((b,i)=>b.addEventListener('click',()=>openRoom(i)))
 floor.querySelectorAll('[data-section]').forEach((g,i)=>g.addEventListener('click',()=>openRoom(i)))
 studio.querySelectorAll('.lf-step button').forEach((b,i)=>b.addEventListener('click',()=>openRoom((index+(i?1:rooms.length-1))%rooms.length)))
 openRoom(0)
})()
