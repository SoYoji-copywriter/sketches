(()=>{
 const q=id=>document.getElementById('bn'+id), root=document.querySelector('.bn'), all=s=>[...root.querySelectorAll(s)]
 let right=false
 const size=q('Length')
 const locale=n=>Number(n.toFixed(2)).toLocaleString('ru-RU')
 const length=n=>locale(n/100)+' м',area=n=>locale(n/50)+' м²'
 function plan(n){
  const first=n,last=n+120,width=600-last
  const box=(x,y,w,h,fill='#cf9660',r=1,stroke='#5f382480',sw=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
  const disc=(x,y,r,fill,stroke='#6d402980',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`
  const line=(x,y,X,Y,color='#63321f',sw=1)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${color}" stroke-width="${sw}" fill="none"/>`
  const slat=(x,y,w,h,bg)=>box(x,y,w,h,bg,0,'none')+box(x+1,y+1,w-2,h-2,'url(#bnSlats)',1,'#77452966')
  const hinge=(x,y,r)=>`<path d="M${x} ${y}v${r}h${r}" fill="none" stroke="#573220" stroke-width="2.6"/><path d="M${x} ${y}a${r} ${r} 0 0 1 ${r} ${r}" stroke="#523527" stroke-dasharray="3 3" stroke-width="1.2" fill="none"/>`
  let svg=`<defs>
   <pattern id="bnSlats" width="13" height="9.5" patternUnits="userSpaceOnUse"><rect width="13" height="2.3" fill="#6d3e21"/><rect width="13" height="1" y="2.5" fill="#ffefca" opacity=".8"/><rect width="13" height=".9" y="7" fill="#955320" opacity=".3"/></pattern>
   <pattern id="bnFloor" width="21" height="160" patternUnits="userSpaceOnUse"><rect width="21" height="160" fill="#e1ae78"/><path d="M0 0v160M10 0v160M0 120h10M10 12h11" stroke="#8a5129" stroke-width=".8" opacity=".8"/><path d="M3 0v160M17 0v160" stroke="#ffe0a2" stroke-width="3" opacity=".3"/></pattern>
   <pattern id="bnTile" width="21" height="21" patternUnits="userSpaceOnUse"><rect width="21" height="21" fill="#afa294"/><path d="M0 21V0h21" fill="none" stroke="#857661" stroke-width="1.2"/></pattern>
   <filter id="bnShade" x="-35%" y="-35%" width="180%" height="180%"><feDropShadow dx="3" dy="4" stdDeviation="3" flood-color="#392514" flood-opacity=".5"/></filter>
   <linearGradient id="bnWash" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#f8f2e7"/><stop offset="1" stop-color="#9d8c78"/></linearGradient>
  </defs>`
  svg+='<g'+(right?' transform="translate(600 0) scale(-1 1)"':'')+'>'
  svg+=box(0,0,600,200,'#422a1b',0,'none')+box(8,8,584,184,'url(#bnFloor)')+box(first,8,120,184,'url(#bnTile)')
  for(const x of [first,last])svg+=box(x-4,0,8,112,'#432a1a',0,'none')+box(x-4,173,8,27,'#432a1a',0,'none')+hinge(x,112,61)
  svg+=box(24,192,66,8,'#e4b780',0,'none')+`<path d="M24 194v-66M90 194a66 66 0 0 0-66-66" stroke="#482913" stroke-width="1.9" fill="none"/>`
  svg+=box(0,42,8,75,'#bdcfcd')+box(first*.5-33,0,66,8,'#dbe6de')+box(492,0,65,8,'#dbe6de')
  svg+='<g filter="url(#bnShade)">'
  const tw=Math.min(157,first-78)
  svg+=slat(11,10,first-22,34,'#bd763f')+box(14,11,first-28,28,'#f4e3c9',4,'none')
  const pts=first>206?3:2
  for(let i=1;i<=pts;i++)svg+=line(14+(first-28)*i/pts,12,14+(first-28)*i/pts,38,'#ad9781')
  svg+=box(first*.5-tw*.5,49,tw,48,'#eed0a6',7,'#915423')
  for(let j=1;j<=pts;j++){
   const x=first*.5-tw*.5+tw*(j-.5)/pts
   svg+=disc(x,79,6,'#fcf2dc')+disc(x,79,4,'#a87131')
  }
  svg+=disc(first*.5,60,8,'#635334')+disc(first*.5+6,63,3.8,'#768964')
  if(first>202)svg+=box(first-79,165,57,23,'#783c22')+box(first-77,167,53,19,'#9b6845')
  svg+=box(first+14,13,91,82,'url(#bnWash)',6)+box(first+19,19,80,70,'none',4,'#fcf4e6',2)+disc(first+59,55,5,'#786859')
  svg+=line(first+62,9,first+62,38,'#493528',4)+disc(first+62,37,8,'#473a2f')+disc(first+62,37,6,'#aea191')
  svg+=slat(last+10,9,width-19,87,'#d39855')+slat(last+10,9,width-19,55,'#f1c48b')
  svg+=slat(558,64,33,117,'#f1c48b')
  svg+=box(531,16,30,39,'#f1dec4',4)+line(536,16,536,55,'#c7af84',2)
  svg+=disc(last+44,44,16,'#91572b')+disc(last+44,44,12,'#b67e47')+line(last+30,35,last+52,52,'#f1c48b',4)
  svg+='</g>'
  svg+=line(24,195,90,195,'#e29737',5)+'</g>'
  q('Map').innerHTML=svg
 }
 function move(){
  const n=+size.value,st=480-n
  root.style.setProperty('--rest',String(n))
  root.style.setProperty('--par',String(st))
  q('Min').disabled=n<=+size.min
  q('Plus').disabled=n>=+size.max
  const difference=Math.abs(n-st)
  q('Balance').textContent=!difference?'У парной и предбанника одинаковая длина.':(st>n?'Парная длиннее на ':'Предбанник длиннее на ')+difference+' см.'
  all('[data-bn-start]').forEach(a=>{if(+a.dataset.bnStart===n)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})
  q('Lounge').textContent=length(n);q('Steam').textContent=length(st)
  q('LoungeArea').textContent=area(n);q('SteamArea').textContent=area(st)
  q('Result').textContent='Предбанник '+length(n)+', моечная 1,2 м, парная '+length(st)+'. Вход '+(right?'справа.':'слева.')
  size.setAttribute('aria-valuetext',length(n)+', парная '+length(st));size.dir=right?'rtl':'ltr'
  root.classList.toggle('bn-right',right)
  root.style.setProperty('--pin',(right?100-n/6:n/6)+'%')
  const out=q('Out')
  out.alt='Эскиз фасада бани со входом '+(right?'справа':'слева')
  all('[data-bn-door]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.bnDoor==='right')===right))
  all('[data-bn-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.bnSize===n))
  plan(n)
  window.choice={'Габариты':'2 × 6 м, пример планировки','Предбанник':length(n),'Моечная':'1,2 м','Парная':length(st),'Вход':right?'справа, если смотреть с дорожки':'слева, если смотреть с дорожки'}
  window.choiceImage='img/outside-art.webp';window.choiceMirror=right;window.dispatchEvent(new Event('choice'))
 }
 all('[data-bn-start]').forEach(a=>a.onclick=()=>{size.value=a.dataset.bnStart;move()})
 q('Min').onclick=()=>{size.value=+size.value-10;move()}
 q('Plus').onclick=()=>{size.value=+size.value+10;move()}
 size.oninput=move
 all('[data-bn-door]').forEach(b=>b.onclick=()=>{right=b.dataset.bnDoor==='right';move()})
 all('[data-bn-size]').forEach(b=>b.onclick=()=>{size.value=b.dataset.bnSize;move()})
 move()
})()
