const $=id=>document.getElementById(id)
const pics=[[29,'Угловая кухня'],[31,'Фасады со стеклом'],[27,'Рисунок фартука'],[26,'Рабочая зона'],[12,'Кухня под дерево'],[13,'Шкаф в прихожей'],[36,'Хранение за фасадом'],[33,'Светлая кухня'],[30,'Верхние шкафы']]
let n=0,g=0
function slide(delta){
 n=(n+delta+4)%4
 $('slide').src='img/'+pics[n][0]+'.jpg';$('slide').alt=pics[n][1];$('count').textContent='0'+(n+1)+' / 04'
}
$('prev').onclick=()=>slide(-1);$('next').onclick=()=>slide(1)
function show(i){
 g=(i+pics.length)%pics.length
 $('enlarge').src='img/'+pics[g][0]+'.jpg'
 $('enlarge').alt=$('caption').textContent=pics[g][1]
 if(!$('light').open)$('light').showModal()
}
for(const [i,index] of [4,7,5].entries()){
 let b=document.createElement('button')
 b.innerHTML='<img loading="lazy" src="img/'+pics[index][0]+'.jpg" alt=""><b>0'+(i+1)+'</b>'+pics[index][1]
 b.onclick=()=>show(index);$('gallery').append(b)
}
$('back').onclick=()=>show(g-1);$('ahead').onclick=()=>show(g+1)
$('light').onkeydown=e=>{if(e.key==='ArrowRight')show(g+1);if(e.key==='ArrowLeft')show(g-1)}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let manual=null,p=0
function draw(){
 const r=$('detail').getBoundingClientRect()
 if(r.bottom<0||r.top>innerHeight)manual=null
 p=manual??(reduced.matches?0:Math.min(1,Math.max(0,-r.top/Math.max(1,r.height-innerHeight)*1.3)))
 $('detail').style.setProperty('--p',p)
 $('toggleDoor').textContent=p>.5?'Закрыть дверцы':'Открыть дверцы'
 $('toggleDoor').setAttribute('aria-expanded',String(p>.5))
}
$('toggleDoor').onclick=()=>{
 manual=p>.5?0:1
 document.querySelectorAll('.door').forEach(x=>x.style.transition=reduced.matches?'none':'transform .55s ease')
 draw()
}
addEventListener('scroll',()=>{if(manual===null)document.querySelectorAll('.door').forEach(x=>x.style.transition='');draw()},{passive:true})
addEventListener('resize',draw);draw()
const money=x=>(Math.round(x/1000)*1000).toLocaleString('ru-RU')
function calculate(){
 const total=+$('length').value*+$('shape').value*(45000+Number($('facade').value)+Number($('top').value)+Number($('hardware').value))
 $('meters').textContent=$('length').value.replace('.',',')+' м'
 $('cost').textContent=money(total*.92)+' – '+money(total*1.14)+' ₽'
 $('estimate').textContent=$('cost').textContent
 $('summary').textContent='Кухня, '+document.querySelector('.toneName').textContent+', '+$('meters').textContent+', '+['shape','facade','top','hardware'].map(id=>$(id).selectedOptions[0].textContent).join(', ')+'. Пример расчёта '+$('cost').textContent
}
$('options').oninput=calculate;calculate()
$('request').onclick=()=>$('lead').showModal()
$('photoBtn').onclick=()=>{$('lead').showModal();$('file').click()}
let photo=''
$('file').onchange=()=>{
 if(photo)URL.revokeObjectURL(photo)
 const file=$('file').files[0]
 photo=file?URL.createObjectURL(file):''
 $('preview').hidden=!photo
 if(photo)$('preview').src=photo
}
const stages=['Заявка','Замер','Расчёт','Договор','Монтаж']
const samples=['Алёна · ВК\nШкаф 2 м · 95 тыс. ₽\nПерезвонить','Игорь · Сайт\nКухня 3 м · 210 тыс. ₽\nУточнить адрес','Наталья · Чат\nШкаф 2,4 м · 150 тыс. ₽\nСогласовать цвет','Дмитрий · ВК\nКухня 5 м · 370 тыс. ₽\nПодписать договор','Инна · WhatsApp\nШкаф 3 м · 190 тыс. ₽\nСогласовать монтаж']
stages.forEach((s,i)=>{
 const col=document.createElement('div');col.className='col';col.textContent=s
 const card=document.createElement('div');card.className='card';card.textContent=samples[i]
 col.append(card);$('board').append(col)
})
function addLead(content,url){
 const card=document.createElement('div');card.className='card new';card.textContent=content+'\nЗадача: перезвонить'
 if(url){const img=new Image();img.src=url;img.alt='Фото помещения';img.style.width='100%';card.append(img)}
 const col=$('board').firstElementChild;col.insertBefore(card,col.firstElementChild)
 $('manager').open=true;$('board').scrollLeft=0;$('crm').scrollIntoView()
}
$('form').onsubmit=e=>{
 e.preventDefault();$('lead').close()
 addLead($('client').value+' · Сайт\n'+$('phone').value+'\n'+$('summary').textContent+'\n'+$('note').value,photo)
 photo='';$('preview').hidden=true;$('form').reset()
}
const questions=['Что планируете заказать?','Какие примерные размеры?','Что важно оставить доступным?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобно принять замерщика?','Как вас зовут?','Какой номер указать для звонка?']
const examples=['Кухня, шкаф или гардеробная','3,5 м','Батарея или трубы','250 тысяч','К марту','Суббота после 12','Имя','+7 999 000-00-00']
let answers=[]
function ask(){
 const i=answers.length
 $('ask').textContent=questions[i];$('step').textContent=(i+1)+' из 8'
 $('answer').value='';$('answer').placeholder=examples[i];$('answer').type=i===7?'tel':'text'
 $('answer').pattern=i===7?$('phone').pattern:$('client').pattern
 $('forward').textContent=i===7?'Показать заявку':'Дальше';$('answer').focus()
}
$('bot').onclick=()=>{$('chat').showModal();ask()}
$('chatForm').onsubmit=e=>{
 e.preventDefault();answers.push($('answer').value.trim())
 if(answers.length<8)return ask()
 $('chat').close()
 addLead(answers[6]+' · Чат\n'+answers[7]+'\n'+answers.slice(0,3).join(', ')+'\nБюджет: '+answers[3]+'\nСрок: '+answers[4]+'\nЗамер: '+answers[5])
 answers=[]
}