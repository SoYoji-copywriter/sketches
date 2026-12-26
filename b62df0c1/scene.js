(()=>{
 const q=id=>document.getElementById('mi'+id)
 const all=s=>[...document.querySelectorAll('.mi '+s)]
 const presets=[{w:160,d:80,mode:'sit'},{w:120,d:65,mode:'cook'}]
 const themes={
  sit:['За завтраком','Проверяйте проход с выдвинутыми стульями. Когда они под столешницей, места кажется больше.','Сесть вдвоём','hero'],
  cook:['Перед ужином','Для разделочной доски и большой миски важна глубина столешницы. Посмотрите, сколько места она заберёт у прохода.','Готовить','cook'],
  storage:['После ужина','Даже у небольшого острова можно предусмотреть хранение. Проверьте проход, когда ящик открыт.','Убрать посуду','storage']
 }
 let curr=0
 const num=v=>String(v).replace('.',',')
 const gap=()=>((+q('RoomD').value-60-presets[curr].d)/2)
 const side=()=>((+q('RoomW').value-presets[curr].w)/2)
 function draw(){
  const {w,d,mode}=presets[curr], W=+q('RoomW').value,H=+q('RoomD').value
  const p=Math.min(570/W,457/H), width=W*p,height=H*p,r=(640-width)*.5,t=(530-height)*.5,top=t+60*p
  const iw=w*p,id=d*p,ix=320-iw*.5,iy=top+gap()*p,m=iy+id*.5
  const rect=(x,y,ww,hh,rr,fill,details='')=>`<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="${rr}" fill="${fill}" ${details}/>`
  const ring=(x,y,k,fill,stroke='#765b4766',sw=1)=>`<circle cx="${x}" cy="${y}" r="${k}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
  const line=(x,y,u,v,s='#705d45',k=1)=>`<path d="M${x} ${y}L${u} ${v}" stroke="${s}" stroke-width="${k}"/>`
  const tag=(x,y,n)=>rect(x-34,y-18,68,36,19,'#fff6df')+`<text x="${x}" y="${y+9}" font-size="26" text-anchor="middle" fill="#632e1d" font-weight="550">${num(n)}</text>`
  const shadow='filter="url(#miShade)"'
  let s=`<defs><filter id="miShade" x="-35%" y="-35%" width="180%" height="190%"><feDropShadow dx="3" dy="7" stdDeviation="7" flood-color="#4f3024" flood-opacity=".28"/></filter><pattern id="miPlank" width="70" height="360" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width="70" height="360" fill="#e1cfb5"/><path d="M0 0v360M35 0v360M0 182h35M35 0h35" stroke="#bfa88b" stroke-width="1"/><path d="M8 0v360M55 0v360" stroke="#ffe8cb" stroke-width="9" opacity=".18"/></pattern><linearGradient id="miMarble" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#f8efd9"/><stop offset="1" stop-color="#e0b78c"/></linearGradient><pattern id="miWood" width="19" height="16" patternUnits="userSpaceOnUse"><rect width="19" height="16" fill="#a65c31"/><path d="M0 0h19M0 8h19M0 14h19" stroke="#793b21" stroke-opacity=".35" stroke-width="1.5"/><path d="M0 3h19M0 6h19M0 12h19" stroke="#ffe098" stroke-width="1" opacity=".4"/></pattern></defs>`
  s+=rect(r,t,width,height,3,'url(#miPlank)','stroke="#8b644f" stroke-width="8"')
  s+=rect(r,t,width,60*p,1,'url(#miMarble)',shadow)
  for(let i=1;i<Math.floor(W/60);i++)s+=line(r+i*60*p,t,r+i*60*p,top,'#bba58c')
  s+=rect(r+p*19,t+7*p,54*p,44*p,p*3,'#3f3028')
  for(const x of [32,59])for(const y of [19,39])s+=ring(r+p*x,t+y*p,8*p,'none','#998c7c',1.3)
  s+=rect(r+width-p*90,t+p*11,60*p,38*p,p*5,'#9b8e82')+rect(r+width-p*87,t+p*14,54*p,32*p,p*4,'#c7bbae')
  s+=line(r+width-60*p,t+5*p,r+width-60*p,t+25*p,'#594e3c',p*4)
  if(mode==='sit')for(const x of [320-iw*.244,320+iw*.244]){
   const y=iy+id+21*p
   s+=ring(x,y+3*p,21*p,'#815333','#532b15',1)+ring(x,y,21*p,'#b95e30','#db965d',4)
   s+=`<path d="M${x-21*p} ${y}q${21*p} ${43*p} ${42*p} 0" fill="none" stroke="#733d23" stroke-width="${4*p}"/>`
  }
  if(mode==='storage'){
   const dy=iy-45*p
   s+=rect(320-37*p,dy,74*p,45*p,0,'#996543',shadow)+rect(320-34*p,dy+4*p,68*p,39*p,0,'#d7b288')
   for(const x of [304,336])s+=ring(320+(x-320)*p,dy+23*p,p*14,'#fef4e8')+ring(320+(x-320)*p,dy+23*p,p*10,'#eee0d5')
   s+=rect(320-11*p,dy-1,22*p,4,0,'#663f23')
  }
  s+=rect(ix,iy,iw,id,5,'url(#miWood)',shadow)
  if(mode==='sit')for(const x of [320-iw*.244,320+iw*.244])s+=ring(x,iy+id*.64,14*p,'#f9efdd')+ring(x,iy+id*.64,10*p,'#f0d7b7')+ring(x+14*p,iy+id*.32,6*p,'#edd3ba')+ring(x+14*p,iy+id*.32,4*p,'#4e2c1f')
  if(mode==='cook'){
   s+=rect(ix+iw*.12,iy+id*.2,p*41,p*30,p*4,'#e1b478')+ring(ix+iw*.74,m,14*p,'#e9ebd9')+ring(ix+iw*.74,m,11*p,'#687448')
   for(let j=0;j<3;j++)s+=ring(ix+iw*.12+p*(j*9+10),iy+id*.2+p*(j%2?19:11),p*4.5,'#c24a23')
  }
  s+=line(r+3,m,ix-3,m,'#723820',2)+line(640-ix+3,m,r+width-3,m,'#723820',2)
  s+=tag(Math.min(ix-26,(r+ix)/2),m,side())+tag(Math.max(640-ix+26,640-(r+ix)/2),m,side())
  const axis=mode==='storage'?320+iw*.39:320
  s+=line(axis,top,axis,iy,'#723820',2)+tag(axis,(top+iy)/2,gap())
  s+=line(r,t+height+17,r+width,t+height+17)+tag(320,t+height+17,W)
  q('Map').innerHTML=s
 }
 function paint(){
  const v=presets[curr], theme=themes[v.mode]
  ;['Main','Food','Store'].forEach((el,i)=>q(el).setAttribute('aria-hidden',v.mode!==Object.keys(themes)[i]))
  const [stamp,hour,minute]={sit:['08:30',255,180],cook:['18:05',542.5,390],storage:['20:15',607.5,450]}[v.mode]
  q('Time').value=stamp
  q('Hour').style.transform='rotate('+hour+'deg)'
  q('Minute').style.transform='rotate('+minute+'deg)'
  q('Life').textContent=theme[0];q('Hint').textContent=theme[1]
  all('[data-mi-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.miMode===v.mode))
  all('[data-mi-sk]').forEach((b,i)=>{b.setAttribute('aria-pressed',i===curr);q('Size'+i).textContent=presets[i].w+' × '+presets[i].d})
  q('Case').textContent=curr?'Второй эскиз':'Первый эскиз'
  q('W').value=v.w;q('D').value=v.d
  for(const id of ['W','D','RoomW','RoomD'])q(id).previousElementSibling.querySelector('output').value=q(id).value+' см'
  q('Gap').value=num(gap())
  const g=gap()-45
  q('Room').textContent='По бокам по '+num(side())+' см. '+(v.mode==='sit'?(g>0?'За стульями останется '+num(g)+' см.':'Для стульев нужна дополнительная глубина.'):v.mode==='cook'?'С обратной стороны ещё '+num(gap())+' см.':g>0?'С открытым ящиком в проходе останется '+num(g)+' см.':'У ящика не останется места для прохода.')
  const best=presets[0].d<=presets[1].d?0:1, diff=Math.abs(presets[0].d-presets[1].d)*.5
  const sideDiff=Math.abs(presets[0].w-presets[1].w)*.5
  q('Advantage').textContent=(diff?'В эскизе '+(best+1)+' проход у кухни шире на '+num(diff)+' см.':'Проход у кухни одинаковый.')+' '+(sideDiff?'По бокам на '+num(sideDiff)+' см свободнее в эскизе '+(presets[0].w<presets[1].w?1:2)+'.':'По бокам одинаково.')
  const both=q('Both').checked
  q('Next').firstChild.nodeValue=both?'Обсудить оба варианта ':'Обсудить эскиз '+(curr+1)+' '
  window.choice={'Кухня':q('RoomW').value+' × '+q('RoomD').value+' см'}
  presets.forEach((s,j)=>{if(both||curr===j)window.choice['Остров '+(j+1)]=s.w+' × '+s.d+' см, '+themes[s.mode][2].toLowerCase()+', до кухни '+num((+q('RoomD').value-60-s.d)*.5)+' см, по бокам по '+num((+q('RoomW').value-s.w)*.5)+' см'})
  window.choiceImage='img/'+theme[3]+'.webp';window.dispatchEvent(new Event('choice'))
  draw()
 }
 all('[data-mi-mode]').forEach(b=>b.onclick=()=>{presets[curr].mode=b.dataset.miMode;paint()})
 all('[data-mi-sk]').forEach((b,i)=>b.onclick=()=>{curr=i;paint()})
 all('input').forEach(el=>el.addEventListener('input',()=>{presets[curr].w=+q('W').value;presets[curr].d=+q('D').value;paint()}))
 paint()
})()
