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
 resetStatus()
 document.body.classList.toggle('isOne',view===1)
 setButtons('[data-seats]',b=>+b.dataset.seats===view&&qty[0]===view)
 $('#intro').textContent=view===1?'Один стол с закруглённым вырезом и тумбой под рукой.':'Два стола для клиники. У каждого своё место для посадки.'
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
follow('.buro',t=>{
 const p=ease(t,.47,.86)
 $('.render').style.translate='0 '+p*8+'%'
 $('.render').style.scale=1+.09*p
},false,0)
update()
finish('БЮРО+ · Ведомость','#193eb8',summary,async c=>{
 const ids=[0,1,2,3,4].filter(i=>qty[i])
 for(const [j,i] of ids.entries()){
  const y=207+j*222
  const im=await loadPicture('img/'+(i===2?led?'lit':'dark':i===0&&qty[0]===1?'left':photos[i])+'.webp')
  if(i===2)scaled(c,im,62,y,242,202)
  else if(i===0&&qty[0]===1)c.drawImage(im,im.width*.15,im.height*.074,im.width*.47,im.height*.78,62,y,205,196)
  else photo(c,im,62,y,242,196,.52,.5)
  word(c,names[i],350,y+89,51,'#163675',650)
  word(c,qty[i]+' шт.',1518,y+89,43,'#163675',550,'right')
  line(c,344,y+193,1528,y+193,'#bfc9e3')
 }
 return 224+ids.length*222
})
