const motionCut=$('.cut'),film=$('#film'),still=$('#still')
function adjustMovie(){
 const rect=$('#model').getBoundingClientRect()
 const t=motion.matches?1:cap(-rect.top/Math.max(1,rect.height-$('.hinge').offsetHeight))
 $('.hinge').style.setProperty('--load',(100*t)+'%')
 motionCut.style.setProperty('--base-alpha',1-t)
 motionCut.style.setProperty('--topfade',cap((t-.155)*13,0,1)*cap((.46-t)*10,0,1)*13+'%')
 if(motion.matches){
  still.src="img/under.webp";motionCut.classList.remove('playing');return
 }
 if(!film.dataset.status&&rect.top<innerHeight*1.53&&!navigator.connection?.saveData){
  film.dataset.status='loading'
  fetch(film.dataset.src).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{
   film.src=URL.createObjectURL(b);film.preload='auto';film.load()
  }).catch(()=>{film.dataset.status='error'})
 }
 if(film.readyState>0&&Number.isFinite(film.duration)){
  if(!film.seeking&&Math.abs(film.currentTime-t*2)>.011)film.currentTime=t*2
  if(film.readyState>=2)motionCut.classList.add('playing')
 }else if(t>.31&&still.getAttribute('src')!=='img/under.webp')still.src='img/under.webp'
 else if(t<=.31&&still.getAttribute('src')!=='img/model.webp')still.src='img/model.webp'
}
film.addEventListener('loadeddata',adjustMovie)
film.addEventListener('seeked',adjustMovie)
film.addEventListener('error',()=>motionCut.classList.remove('playing'))
motion.addEventListener('change',adjustMovie)
for(const name of ['scroll','resize','pageshow'])window.addEventListener(name,adjustMovie,{passive:true})
adjustMovie()
let house=62,section='night',role='work',deck=new Set(),messages=new Set(),entrance=false,decided=false,wantRole=false
const roles={sleep:'Спальня',kid:'Детская',work:'Кабинет'}
const plans={
 41:{n:2,des:'Две спальни',k:21,room:'8',night:[['8,4',3.51,.163,3.3,2.81],['8',4.62,3.12,2.2,3.745]],family:'M.18 1.59H3.38V3.13H4.48V6.87H.18Z',height:7,span:11.59,mid:1.53},
 62:{n:3,des:'Три спальни',k:31,room:'6,49',night:[['9,88',.18,.16,3.245,3.31],['9,88',3.55,.16,3.28,3.31],['6,49',4.64,7.23,2.19,3.115]],family:'M.18 3.6H6.84V5.26H4.49V10.34H.18Z',height:10.5,span:15.06,mid:3.18}
}
function footprint(num){return role==='sleep'?'plan'+num:'alt'+num+'_'+role}
function diagram(num,mini=false){
 const p=plans[num],h=p.height,d=10.72-h
 const shapes=p.night.map(([name,x,y,w,l],j)=>'<g class="night '+(j===p.night.length-1?'corner':'')+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+l+'"/></g>').join('')
 const labels=p.night.map(([name,x,y,w,l])=>'<b class="night" style="left:'+((x+w/2+.15)/8.8*100)+'%;top:'+((y+l/2+d)/15.06*100)+'%">'+name+'</b>').join('')
 return '<div class="diagram model'+num+'"><img src="img/'+(mini?footprint(num):'plan'+num)+'.webp" loading="lazy" alt="Вид сверху. Хвоя-'+num+', '+p.des.toLowerCase()+'"><svg viewBox="-.15 0 8.8 15.06" aria-hidden="true"><g transform="translate(0 '+d+')">'+shapes+'<path class="family" d="'+p.family+'"/><rect class="deck" x=".02" y="'+h+'" width="6.96" height="3"/></g></svg>'+(mini?'':labels+'<b class="family">≈ '+p.k+' м²</b><b class="deck">21 м²</b>')+'</div>'
}
for(const n of [41,62]){
 $('#compare'+n).innerHTML='<div class="planName"><button data-model="'+n+'">Хвоя-'+n+'</button><output></output></div>'+diagram(n)+'<button class="draft" data-image="source'+n+'" data-caption="Хвоя-'+n+' · чертёж TODA HOUSE">Открыть чертёж <span>↗</span></button>'
}
function compare(){
 const [gain,proof,n1,n2]={
 night:['Ещё одна комната','В «Хвое-62» две большие спальни в глубине дома. Третья комната площадью 6,49 м² выходит к террасе.','2 спальни','3 спальни'],
 family:['Больше места за столом','У компактной кухни стол стоит у стены. В большом доме круглый стол у панорамного окна отделён от рабочей зоны диваном.','21 м²','31 м²'],
 deck:['Те же 21 м²','Обеденный стол или место для отдыха поместятся на обеих террасах. У большого дома сбоку есть ещё одна площадка на 3 м².','21 м²','21 м²']
 }[section]
 $('#gain').textContent=house===41&&section==='night'?'Обе спальни справа':gain
 $('#proof').textContent=house===41&&section==='night'?'У «Хвои-41» обе комнаты выходят в кухню-гостиную. Если нужны две спальни и отдельный кабинет, посмотрите «Хвою-62».':proof;$('#compare41 output').textContent=n1;$('#compare62 output').textContent=n2
 $('#plans').dataset.area=section;setButtons('[data-area]',b=>b.dataset.area===section)
}
function result(){
 const n=plans[house].n
 return role==='sleep'?plans[house].des:(role==='kid'?'Детская':'Кабинет')+' и '+(n===3?'две спальни':'одна спальня')
}
function clean(sel){return $(sel).value.trim().replace(/\s+/g,' ')}
function summary(){
 return ['Здравствуйте! '+(decided?'Хочу обсудить проект «Хвоя-'+house+'».':'Сравниваю «Хвою-41» и «Хвою-62».'),
  wantRole?'Планирую, чтобы в доме были '+result().toLowerCase()+'.':'Пока рассматриваю вариант на '+house+' м² ('+result().toLowerCase()+').',
  deck.size?'На террасе хочу разместить '+[...deck].join(' и ').toLowerCase()+'.':'',
  entrance?'Хочу обсудить вход со стороны участка.':'',
  clean('#where')?'Место строительства ('+clean('#where')+').':'',clean('#wishes'),
  'Какая сейчас стоимость дома с доставкой и монтажом? Что входит в комплект?',...messages].filter(Boolean).join('\n')
}
function deckView(){return 'img/deck'+(deck.has('Обеденный стол')?'t':'')+(deck.has('Кресла для отдыха')?'c':'')+'.webp'}
function recap(){
 resetStatus()
 const src=deckView()
 if($('#arrange').getAttribute('src')!==src){
  const pic=$('#arrange')
  pic.src=src;pic.alt=deck.size?'Терраса. '+[...deck].join(', '):'Терраса без мебели'
  if(!motion.matches)pic.animate([{opacity:.76,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
 }
 $('#lastDeck').hidden=!deck.size
 $('#lastDeck').src=src
 $('#message').textContent=summary()
 $('#paperTag').textContent=(decided?'Хвоя-':'Пример · Хвоя-')+house
 $('#tagline').textContent=result()
 $('#facts').textContent='Кухня-гостиная '+plans[house].k+' м². Терраса 21 м².'
}
function updateHome(){
 document.body.classList.toggle('smallhouse',house===41)
 const p=plans[house],name='Хвоя-'+house
 all('[data-house],#coverTitle').forEach(el=>el.textContent=name)
 $('.wide').setAttribute('aria-hidden',house===41);$('.compact').setAttribute('aria-hidden',house!==41)
 $('#stat').textContent=p.des+' · Терраса 21 м²'
 setButtons('[data-model]',b=>+b.dataset.model===house)
 setButtons('[data-role]',b=>b.dataset.role===role)
 const file='img/room_'+house+'_'+role+'.webp'
 replaceFrame($('#roomImg'),file,roles[role]+' · пример расстановки')
 $('#lastRoom').src=file
 $('#amount').textContent=p.room+' м²'
 $('#rooms').textContent=result()+'. '+(role==='sleep'?'В комнате у террасы оставляем спальное место.':role==='kid'?'У окна будет место для игр.':'Рабочее место можно отделить от кухни-гостиной.')
 $('.swap').textContent='Сравнить с «Хвоей-'+(house===62?41:62)+'»'
 replaceFrame($('#viewSite'),'img/outside'+house+'.webp','Вход · '+name)
 replaceFrame($('#otherView'),'img/back'+house+'.webp','Вид со стороны участка · '+name)
 $('.back').dataset.image='back'+house
 $('.back').dataset.caption=name+' со стороны участка · TODA HOUSE'
 $('.spot span').textContent=house===62?'Боковое крыльцо':'Вход с террасы'
 $('.spot').setAttribute('aria-pressed','false');$('#site').classList.remove('closer')
 $('#doorHead').textContent=house===62?'Второй вход':'Через террасу'
 $('#sideStory').textContent=house===62?'У «Хвои-62» сбоку есть отдельное крыльцо площадью 3 м². Представьте, куда будет удобнее заносить вещи из машины.':'У «Хвои-41» по проекту один вход. От калитки дорожку можно вывести прямо к террасе.'
 $('#lastPlan').innerHTML=diagram(house,true);compare();recap()
}
bind('[data-area]',b=>{section=b.dataset.area;compare()})
bind('[data-model]',b=>{house=+b.dataset.model;decided=true;updateHome()})
bind('[data-role]',b=>{role=b.dataset.role;wantRole=true;decided=true;updateHome()})
$('.swap').onclick=()=>{house=house===62?41:62;decided=true;updateHome()}
for(const [attr,set] of [['deck',deck],['q',messages]]){
 for(const b of all('[data-'+attr+']')){
  b.setAttribute('aria-pressed',false)
  b.onclick=()=>{const v=b.dataset[attr];set.has(v)?set.delete(v):set.add(v);b.setAttribute('aria-pressed',set.has(v));recap()}
 }
}
$('.spot').onclick=()=>$('.spot').setAttribute('aria-pressed',$('#site').classList.toggle('closer'))
$('#entrance').setAttribute('aria-pressed',false)
$('#entrance').onclick=()=>{$('#entrance').setAttribute('aria-pressed',entrance=!entrance);recap()}
all('#where,#wishes').forEach(el=>el.oninput=recap)
updateHome()
finish('TODA HOUSE · Хвоя','#182a21',summary,async c=>{
 const p=plans[house],usedHouse=house,usedRole=role
 const [map,room,terrace]=await Promise.all([loadPicture('img/'+footprint(house)+'.webp'),loadPicture($('#lastRoom').src),deck.size?loadPicture(deckView()):null])
 const w=1020,h=w*map.height/map.width,y=222,u=h/p.span
 c.drawImage(map,-126,y,w,h)
 const [,x,z,sw,sh]=p.night.at(-1),xx=-126+w/2+(x-3.8)*u,zz=y+h/2+(p.mid-p.height+z)*u
 c.strokeStyle='#e65d1d';c.lineWidth=7;c.strokeRect(xx,zz,sw*u,sh*u)
 word(c,'Хвоя-'+usedHouse,862,282,87,'#182a21',610)
 word(c,'Кухня-гостиная '+p.k+' м²',862,392,46)
 word(c,'Терраса 21 м²',862,452,46)
 line(c,862,534,1516,534,'#182a21')
 word(c,roles[usedRole]+' · '+p.room+' м²',862,598,46,'#ac491d')
 scaled(c,room,876,654,615,599)
 if(terrace){
  line(c,74,y+h+23,1526,y+h+23,'#182a21')
  word(c,'Терраса',74,y+h+147,67,'#182a21')
  word(c,'Пример расстановки',74,y+h+224,35,'#182a21')
  scaled(c,terrace,560,y+h+50,950,568)
  return y+h+640
 }
 return y+h+23
})
