const assets=['guests','bench'].map(name=>loadPicture('img/'+name+'.webp'))
let pose='lie',chosen=false,locked=false,tone='dark',style='',extra=new Set(),guests,plank,ready=false
const bench=$('#bench'),height=$('#height')
const labels={ceiling:'панно из спилов',stove:'рельефная отделка вокруг печи',water:'душ в парной',broom:'доступ для парения веником'}
const kind={light:'Светлая классика',dark:'В стиле «Леший»'}
const sitting=()=>pose==='sit'
const setScale=()=>Math.min(1,244/Math.max(+bench.value,+height.value))
function stats(){
 const length=+bench.value,tall=+height.value,rest=length-tall,part=length/3
 return {length,tall,rest,part,am:sitting()?Math.round(part*10)/10:Math.abs(rest),verb:sitting()?'на каждого, если разделить длину поровну':rest===0?'впритык, без запаса':rest>0?'остаётся по длине':'не хватает, чтобы лечь в полный рост'}
}
function scene(page,compact=false){
 if(!ready)return
 const {length,tall,rest}=stats(),sit=sitting()
 const W=1380,H=sit?950:718
 const c=ctxFit(page,W,H)
 const m=Math.min(W*.882/Math.max(length,sit?165:tall),sit?4.95:5.74),L=length*m,start=(W-L)/2
 const bodyY=H-(compact?66:76)-68*m
 c.save();c.translate(W/2,bodyY);c.scale(m,m)
 const shade=(x,y,r,d,alpha)=>{
  c.save();c.translate(x,y);c.scale(r,d);const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,'rgba(61,27,10,'+alpha+')');g.addColorStop(1,'#37130600');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 shade(1,66,length*.56,6,.22)
 // Orthographic timber lengths. Only the continuous centre boards repeat.
 const k=plank.naturalWidth/216,full=plank.naturalHeight/k
 const put=(sx,wd,dx,dw=wd)=>c.drawImage(plank,(sx+8)*k,0,k*wd,plank.naturalHeight,dx,-23.6,dw,full)
 const wing=30
 put(-3,wing+3,-length/2-3)
 put(200-wing,wing+3,length/2-wing)
 put(30,140,-length/2+wing-.22,length-2*wing+.44)
 if(!sit){
  shade(0,.1,Math.min(length,tall)*.52,5.1,.64)
  const q=tall/1198
  c.drawImage(guests,27,1023,1212,222,-tall/2-6*q,-210*q,1212*q,222*q)
 }else if(length<176){
  for(let i=0;i<3;i++){
   const off=(i-1)*length/3
   shade(off,1,length/6,6,.45)
   fill(c,off-length/6+.9,-5,length/3-1.8,11,'#edd0a0')
   fill(c,off-length/6+.9,3,length/3-1.8,3,'#9b642d')
   line(c,off,-32,off,-7,'#795134',.5)
   word(c,(Math.round(length/3*10)/10).toLocaleString('ru-RU')+' см',off,-42,10.5,'#602f1c',540,'center',length/3-2)
  }
 }else{
  const people=[[17,422,0],[449,359,0],[835,407,0]]
  for(const [j,[x,w]] of people.entries()){
   const pos=(j-1)*length/3
   const q=.148
   shade(pos,2.4,23,4,.5)
   shade(pos,60.5,19,3.8,.47)
   c.drawImage(guests,x,0,w,957,pos-w*q/2,61.1-936*q,w*q,957*q)
  }
 }
 c.restore()
 const y=H-(compact?30:37),col=rest<0&&!sit?'#a43418':'#6f3a1c'
 if(rest<0&&!sit){
  const over=(tall-length)*m/2
  c.fillStyle='#b231132e';for(const x of [start-over,start+L])c.fillRect(x,bodyY-175,over,y-bodyY+175)
 }
 line(c,start,y,start+L,y,col,3)
 for(let j=0;j<=(sit?3:1);j++){
  const x=start+L*j/(sit?3:1)
  line(c,x,y-18,x,y+18,col,4)
 }
}
function drawBoth(){
 scene($('#scene'));scene($('#receipt'),true)
}
const artReady=Promise.all(assets).then(pics=>{[guests,plank]=pics;ready=true;drawBoth()}).catch(()=>{$('#scene').hidden=true;$('#receipt').hidden=true})
function fit(){
 const {length,tall,rest,am,verb}=stats()
 setButtons('[data-pose]',b=>b.dataset.pose===pose)
 $('#bodySize').hidden=sitting()
 for(const input of [bench,height]){
  const n=+input.value
  input.style.setProperty('--pos',(n-input.min)/(input.max-input.min)*100+'%')
  input.setAttribute('aria-valuetext',n+' см')
 }
 $('#blabel').textContent=length+' см';$('#hlabel').textContent=tall+' см'
 $('#benchNumber').textContent='Полок '+length+' см'
 $('#answer').textContent=(sitting()&&length%3?'≈ ':'')+am.toLocaleString('ru-RU')+' см'
 $('#verdict').textContent=verb
 $('.answer').classList.toggle('loss',!sitting()&&rest<=0)
 $('#scaleInfo').textContent=sitting()&&length<176?'На схеме три равных места. Для такой длины обсудите с мастером посадку и угловой вариант.':(chosen?'Эскиз для обсуждения. ':'Показаны примерные размеры. ')+(sitting()?'Положение людей условное. Ширину мест и проход лучше обсудить с мастером.':'Сравниваем только длину. Глубину и проход мастер проверит отдельно.')
 $('#scene').setAttribute('aria-label',(sitting()?'Три равных места. ':'Вид сбоку, рост '+tall+' см. ')+'Полок '+length+' см. '+$('#answer').textContent+' '+verb)
 $('#agree').setAttribute('aria-pressed',locked)
 $('#agree').textContent=locked?'В запросе ✓':'Добавить размеры'
 drawBoth()
 refresh()
}
bind('[data-pose]',b=>{
 const change=pose!==b.dataset.pose
 pose=b.dataset.pose;interacted=true
 if(change&&!motion.matches)$('#scene').animate([{opacity:.23,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:380,easing:'ease-out'})
 fit()
})
bench.oninput=height.oninput=()=>{chosen=locked=true;fit()}
$('#restart').onclick=()=>{bench.value=200;height.value=178;chosen=locked=false;fit()}
$('#agree').onclick=()=>{locked=!locked;fit()}


let interacted=false
const grain=$('#blades')
const bands=12
for(let j=0;j<bands;j++){
 const b=document.createElement('span')
 b.innerHTML='<i></i><i></i>'
 b.style.setProperty('--pos',j*100/(bands-1)+'%')
 b.style.setProperty('--n',j)
 b.addEventListener('transitionend',e=>{if(e.propertyName==='transform'&&j===bands-1)grain.classList.remove('moving')})
 grain.appendChild(b)
}
const wood={dark:'char',light:'sand'}
function setWood(next){
 tone=next
 setButtons('[data-wood]',b=>b.dataset.wood===tone)
 $('#style').classList.toggle('dark',tone==='dark')
 $('#largeWood').dataset.image=wood[tone]
 $('#largeWood').dataset.caption=kind[tone]+' · Банный Мастер'
 $('#baseWood').src='img/'+wood[tone]+'.webp'
 $('#baseWood').alt=kind[tone]+' · работа мастера'
 $('#woodinfo').textContent=tone==='light'?'Светлая обшивка, тёмная спинка и узкая полоска света между досками.':'Тёмные стены, широкие доски полка и светлые вставки. На потолке этой парной целая мозаика из спилов.'
 all('[data-wood]').forEach(b=>b.classList.toggle('chosen',style===b.dataset.wood))
 $('#include').setAttribute('aria-pressed',style===tone)
 $('#include').textContent=style===tone?'Отделка в запросе':style?'Заменить отделку':'Выбрать эту отделку'
}
bind('[data-wood]',b=>{
 if(tone!==b.dataset.wood){grain.classList.add('moving');setWood(b.dataset.wood)}
})
$('#include').onclick=()=>{style=style===tone?'':tone;setWood(tone);refresh()}
bind('[data-option]',b=>{
 const k=b.dataset.option
 extra.has(k)?extra.delete(k):extra.add(k)
 b.setAttribute('aria-pressed',extra.has(k))
 refresh()
})
all('[data-option]').forEach(b=>b.setAttribute('aria-pressed','false'))
follow('#lines',t=>$('.broom').style.transform='rotate('+(-18+t*25)+'deg) translateY('+(7-t*18)+'%)')
follow('.bigCut',t=>$('.bigCut img').style.transform='scale('+(1+t*.085)+')')
function room(){
 const lengths=['depth','width','ceiling'].map(id=>{
  const e=$('#'+id),v=e.valueAsNumber,ok=!e.validity.badInput&&(!e.value||e.checkValidity()&&Number.isInteger(v))
  e.setAttribute('aria-invalid',!ok)
  return ok?v||null:null
 })
 const [a,b,h]=lengths
 const bad=!!$('.fields [aria-invalid=true]')
 let msg=bad?'Укажите целое число сантиметров от 1 до 9999. Некорректное значение в запрос не попадёт.':''
 const tooShort=!!(a&&b&&Math.max(a,b)<+bench.value)
 if(tooShort&&!bad)msg='Обе стены короче '+(locked?'выбранного полка':'полка из примера')+'. '+(locked?'Добавили вопрос о компоновке.':'Можно изменить длину в примерке.')
 $('#hint').textContent=msg||'Схема замеров. Точные отступы и проходы уточнит мастер.'
 $('#hint').classList.toggle('warn',!!msg)
 const pa=cap((a||250)/(b||230),.64,1.66)
 const u=162*Math.sqrt(pa),v=162/Math.sqrt(pa)
 const high=cap(163*(h||220)/Math.sqrt((a||250)*(b||230)),104,228)
 const z=(x,y,j)=>[320+(v-u)/2+x*u-y*v,264-(u+v)*.19+(x*u+y*v)*.38-j*high+high*.35]
 function line(points,css='',close=false){return '<path d="M'+points.map(t=>z(...t).join(' ')).join('L')+(close?'Z':'')+'" class="'+css+'"/>'}
 function label(x,y,j,s,active,angle){
  const [X,Y]=z(x,y,j)
  return '<text transform="translate('+X+' '+Y+') rotate('+angle+')" class="'+(active?'active':'')+'">'+s+'</text>'
 }
 const wall1=[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],wall2=[[0,0,1],[1,0,1],[1,0,0],[0,0,0]]
 let svg=line(wall1,'facea',true)+line(wall2,'faceb',true)+line([[0,0,0],[1,0,0],[1,1,0],[0,1,0]],'floor',true)
 for(let n=1;n<9;n++){
  let t=n/9
  svg+=line([[0,1,t],[0,0,t],[1,0,t]],'grainLine')+line([[t,0,0],[t,1,0]],'grainLine')
 }
 svg+=line([[0,1,1],[1,1,1],[1,0,1]],'dash')+line([[1,1,1],[1,1,0]],'dash')
 svg+=line([[0,0,0],[0,0,1]],'')
 svg+=line([[0,1.08,0],[0,1.18,0],[0,1.13,0],[1,1.13,0],[1,1.08,0],[1,1.18,0]],'dim')
 svg+=line([[1.08,0,0],[1.18,0,0],[1.13,0,0],[1.13,1,0],[1.08,1,0],[1.18,1,0]],'dim')
 svg+=line([[1.17,0,1],[1.17,0,0]],'dim')
 svg+=label(.61,1.32,0,a?a+' см':'Длина',a,20.8)+label(1.34,.57,0,b?b+' см':'Ширина',b,-20.8)+label(1.35,0,.62,h?h+' см':'Высота',h,-90)
 $('#box').innerHTML=svg
 $('#box').setAttribute('aria-label','Схема замеров. '+lengths.map((v,i)=>['Длина','ширина','высота'][i]+(v?' '+v+' см':' без замера')).join(', '))
 return {lengths,tooShort}
}
const value=s=>$(s).value.trim().replace(/\s+/g,' ')
function summary(){
 const {length,tall,verb,am}=stats(),{lengths,tooShort}=room()
 const named=lengths.map((q,i)=>q?['длина','ширина','высота'][i]+' '+q+' см':'').filter(Boolean)
 const intro=interacted||locked||chosen?(sitting()?'Планируем сидеть втроём.':'Хочу лежать в полный рост.'):null
 return ['Здравствуйте! Хочу обсудить отделку парной.',value('#where')?'Объект ('+value('#where')+').':'',named.length?'Размеры помещения ('+named.join(', ')+').':'',
 intro,locked?((chosen?'Планирую полок длиной ':'Для примера взял полок длиной ')+length+' см'+(sitting()?'. По '+am.toLocaleString('ru-RU')+' см на человека.':'. Рост '+tall+' см. '+(am?am+' см '+verb+'.':'Запаса по длине нет.'))):'',
 locked&&tooShort?'Обе стены короче полка. Какую компоновку предложите?':'',
 style?'Нравится отделка «'+kind[style].replace('В стиле «Леший»','Леший')+'».':'',
 extra.size?'Хочу обсудить '+[...extra].map(x=>labels[x]).join(', ')+'.':'',
 value('#wish'),'Что понадобится для предварительного расчёта?'].filter(Boolean).join('\n')
}
function refresh(){
 resetStatus()
 const v=stats()
 $('#sample').src='img/'+(style?wood[style]:'par')+'.webp'
 $('#sample').alt=style?kind[style]:'Полки с трёх сторон. Пример работы.'
 $('#what').textContent=(sitting()?'Втроём':'Лёжа')+' · '+v.length+' см'
 $('#tone').textContent=(locked?chosen?'Размеры в запросе. ':'Размеры для примера. ':'Примерка без замеров. ')+(style?kind[style]:'Отделка пока не выбрана.')
 $('#request').textContent=summary()
}
all('.fields input,#where,#wish').forEach(el=>el.oninput=refresh)
setWood('dark');fit()
finish('Банный Мастер · Парная','#40251b',summary,async c=>{
 await artReady
 const pic=await loadPicture($('#sample').src)
 const {length,tall,am,verb}=stats()
 photo(c,pic,1124,220,410,594,.53,.45)
 const tmp=document.createElement('canvas')
 if(ready){scene(tmp,true);scaled(c,tmp,51,257,1050,555)}
 word(c,(locked&&chosen?'Пожелания':'Пример')+' · '+(sitting()?'втроём':'лёжа')+' · '+length+' см',65,232,44,'#743f28')
 word(c,style?kind[style]:'Пример отделки',1124,865,35,'#713919',500,'left',410)
 word(c,am.toLocaleString('ru-RU')+' см '+verb,65,864,39,'#40251b',500,'left',988)
 return 926
})
