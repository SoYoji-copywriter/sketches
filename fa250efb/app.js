let qty=[2,0,0,0,0],led=true,view=2,personal=false
function begin(countDesk=false){if(!personal&&!countDesk)qty[0]=0;personal=true}
const names=['Рабочий стол','Шкаф с замком','Витрина','Тумба под раковину','Комплект для салона']
const photos=['tables','locker','light','sink','hose']
$('#contents').innerHTML='<h3>Клиника</h3>'+names.map((s,i)=>(i===4?'<h3>Парикмахерская</h3>':'')+'<div data-counter="'+i+'"></div>').join('')
all('[data-counter]').forEach(n=>{
 const i=+n.dataset.counter,tag=names[i]
 n.innerHTML='<strong>'+tag+'</strong><div><button aria-label="Уменьшить количество. '+tag+'">−</button><output></output><button aria-label="Увеличить количество. '+tag+'">+</button></div>'
 all('button',n).forEach((b,j)=>b.onclick=()=>{
  begin(i===0);qty[i]=cap(qty[i]+(j?1:-1),0,99)
  if(i===0&&qty[0])view=qty[0]===1?1:2
  personal=true;update()
 })
})
function notes(){
 return [qty[2]?'Витрина '+(led?'с подсветкой.':'без подсветки, обсудить возможность.'):'',
 qty[3]?'Мойка. '+$('#where').value+'.':'',
 qty[4]?'Нужны секция с вырезом для шланга и скос у прохода.':'',$('#comment').value.trim().replace(/\s+/g,' ')].filter(Boolean).join('\n')
}
function summary(){
 const line=i=>qty[i]?names[i]+' × '+qty[i]:''
 return ['Здравствуйте! '+(!qty.some(Boolean)?'Помогите подобрать мебель для бизнеса.':'Хочу обсудить такой комплект.'),!personal?'Пока это пример.':'',qty.slice(0,4).some(Boolean)?'\nКлиника':'',...[0,1,2,3].map(line),qty[4]?'\nПарикмахерская':'',line(4),notes()].filter(Boolean).join('\n')
}
function update(){
 resetStatus();playChange()
 const side=$('#where').selectedIndex
 const point=['справа','слева','справа','по центру'][side]
 const imgName=['right','left','right','mid'][side]+'-wash'
 replaceFrame($('#tapView'),'img/'+imgName+'.webp','Визуализация. Мойка '+point)
 $('#whereLabel').textContent=side?'Ваш выбор · мойка '+point+' · эскиз':'Пример · мойка справа'
 setButtons('[data-side]',el=>+el.dataset.side===side)
 document.body.classList.toggle('isOne',view===1)
 setButtons('[data-seats]',b=>+b.dataset.seats===view&&qty[0]===view)
 $('#intro').textContent=view===1?'Один стол с закруглённым вырезом и тумбой под рукой.':'Два стола для клиники с зеркальными вырезами. У каждого специалиста своя тумба под рукой.'
 all('[data-counter]').forEach(n=>{
  const i=+n.dataset.counter
  $('output',n).textContent=qty[i]
  $('button',n).disabled=!qty[i];$('button:last-child',n).disabled=qty[i]>=99
 })
 $('#led').setAttribute('aria-pressed',led);$('#led').textContent=led?'Выключить свет':'Включить свет'
 const count=qty.slice(0,4).reduce((a,b)=>a+b,0)
 $('#total').textContent=qty.some(Boolean)?[count?'Клиника · '+count+' шт.':'',qty[4]?'Салон · '+qty[4]+' компл.':''].filter(Boolean).join(' / '):'Состав пока не выбран'
 $('#detail').textContent=(personal?'':'Для примера выбраны два стола. ')+notes()
}
bind('[data-seats]',b=>{qty[0]=view=+b.dataset.seats;personal=true;update()})
bind('[data-door]',b=>{setButtons('[data-door]',x=>x===b);replaceFrame($('#locker'),'img/'+b.dataset.door+'.webp',b.textContent+' · шкаф в кабинете')})
$('#move').onclick=()=>{$('#move').textContent=$('.cut').classList.toggle('slid')?'Вернуть дверцу':'Сдвинуть дверцу'}
$('#led').onclick=()=>{led=!led;update()}
$('#where').onchange=()=>{begin();if(!qty[3])qty[3]=1;personal=true;update()}
$('#comment').oninput=()=>{begin();update()}
$('#clear').onclick=()=>{qty.fill(0);personal=true;$('#where').selectedIndex=0;$('#comment').value='';update()}
function chosenPhoto(i){
 if(i===0)return qty[0]===1?'solo':'duo'
 if(i===2)return led?'lit':'dark'
 const side=$('#where').selectedIndex
 if(i===3&&side)return ['right','left','right','mid'][side]+'-wash'
 return photos[i]
}
let shot=2,sequence=0
function playChange(){
 $('#pieces').textContent=qty.reduce((x,y)=>x+y)
 $('#how').textContent=view===1?'одного':'двоих'
 const show=$('#rack')
 show.replaceChildren()
 for(const [i,num] of qty.entries())if(num){
  const fig=document.createElement('figure')
  const pic=chosenPhoto(i)
  fig.innerHTML='<img class="pic'+i+'" alt="'+names[i]+'" src="img/'+pic+'.webp"><figcaption>'+num+' × '+names[i]+'</figcaption>'
  show.appendChild(fig)
 }
 show.hidden=!qty.some(Boolean)
 if(shot===view)return
 shot=view
 const movie=$('#switch'),poster=$('#pairPoster'),v=++sequence
 movie.onended=movie.onerror=movie.onplaying=null
 movie.pause()
 movie.hidden=true
 poster.alt=view===1?'Визуализация одного рабочего места':'Визуализация двух рабочих мест'
 const done=()=>{
  if(sequence!==v)return
  poster.src='img/'+(shot===1?'solo':'duo')+'.webp'
  poster.decode().catch(()=>{}).then(()=>{if(sequence===v)movie.hidden=true})
 }
 if(motion.matches||!$('.render').getBoundingClientRect().bottom||$('.render').getBoundingClientRect().bottom<0){done();return}
 const src='img/to-'+(view===1?'one':'two')+'.mp4'
 if(src!==movie.getAttribute('src'))movie.src=src
 movie.currentTime=0
 movie.onplaying=()=>{if(v===sequence)movie.hidden=false}
 movie.onended=movie.onerror=done
 movie.play().catch(done)
}
update()
finish('БЮРО+ · Ведомость','#193eb8',summary,async c=>{
 const ids=[0,1,2,3,4].filter(i=>qty[i])
 for(const [j,i] of ids.entries()){
  const y=207+j*222
  const im=await loadPicture('img/'+chosenPhoto(i)+'.webp')
  if(i===0||i===2||i===3)scaled(c,im,62,y,242,202)
  else photo(c,im,62,y,242,196,.52,.5)
  word(c,names[i],350,y+89,51,'#163675',650)
  word(c,qty[i]+' шт.',1518,y+89,43,'#163675',550,'right')
  line(c,344,y+193,1528,y+193,'#bfc9e3')
 }
 return 224+ids.length*222
})
bind('[data-side]',b=>{$('#where').selectedIndex=+b.dataset.side;$('#where').onchange()})
