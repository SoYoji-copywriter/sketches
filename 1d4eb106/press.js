'use strict'
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q))
const clamp=(t,min=0,max=1)=>Math.min(max,Math.max(min,t)),mix=(a,b,t)=>a+(b-a)*t
const ease=(t,a=0,b=1)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)}
const two=v=>String(v).padStart(2,'0')
const time=v=>{v=Math.round(v||0);return Math.floor(v/60)+':'+two(v%60)}
const tags=['А','Б']
const state={art:0,photo:null,sides:[[],[]],demo:true}
const title=()=>$('#title').value.trim(),artist=()=>$('#artist').value.trim()
const dedication=()=>$('#note').value.trim().replace(/\s+/g,' ')
const runOf=side=>state.sides[side].reduce((sum,song)=>sum+song.time,0)
const trackInfo=()=>tags.map((letter,i)=>letter+'  '+time(runOf(i))).join('   /   ')
function surface(n){
 const cv=document.createElement('canvas');cv.width=cv.height=n;return cv
}
function ink(c,col){c.fillStyle=col}
function circle(c,x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);ink(c,col);c.fill()
}
function font(c,size,w=580,f='Golos'){
 c.font=w+' '+size+'px '+f+', Arial, sans-serif'
 c.letterSpacing=(-size*.037)+'px'
}
function textAt(c,t,x,y,size,max,col,weight=550,align='left',f){
 c.save();font(c,size,weight,f);c.textAlign=align;ink(c,col)
 c.fillText(t,x,y,max);c.restore()
}
const carbon='#171814',stock='#f6edd6'
const editions=[
 {bg:'#f5481a',ink:carbon,base:'#f9eacf'},
 {bg:'#143ad7',ink:'#f7f3e8',base:'#cdd8f6'},
 {bg:'#ffaccc',ink:'#12193a',base:'#f9dbe5'},
 {bg:'#ffd954',ink:'#181810',base:'#eeeae1'}
]
function waveArt(canvas){
 const c=canvas.getContext('2d')
 c.save();c.scale(canvas.width/1000,canvas.width/1000)
 ink(c,'#f8bcd7');c.fillRect(0,0,1000,1000)
 circle(c,735,196,138,'#ff401d')
 for(let j=0;j<39;j++){
  const t=j/38
  c.beginPath();c.moveTo(-26,656+320*t)
  c.bezierCurveTo(277,371-240*t,357,976+165*t,584,475+316*t)
  c.bezierCurveTo(756,131+72*t,1026,801+93*t,1165,185+327*t)
  c.strokeStyle='#101b85';c.lineWidth=7.6;c.stroke()
 }
 c.restore()
}
const artPaper=surface(1420);waveArt(artPaper);waveArt($('#ripple'))
// Tiny paper flecks repeat at print resolution, including in the saved file.
const pulp=surface(206)
{
 let k=121
 const c=pulp.getContext('2d')
 for(let n=0;n<23040;n++){
  k=k*16807%2147483647;const x=k%206;k=k*16807%2147483647
  c.fillStyle=k%2?'#ffffff10':'#100e0b0c';c.fillRect(x,k%206,1,1)
 }
}
function grain(c,w,h=w){ink(c,c.createPattern(pulp,'repeat'));c.fillRect(0,0,w,h)}
function trimLine(c,t,w){
 if(c.measureText(t).width<w)return t
 const a=Array.from(t)
 while(a.length&&c.measureText(a.join('')+'…').width>w)a.pop()
 return a.join('')+'…'
}
function lines(c,t,w){
 let out=[],row=''
 for(const word of t.split(/\s+/)){
  let next=row+word
  if(c.measureText(next).width>w&&row){out.push(row);row=''}
  for(const letter of Array.from(word)){
   if(c.measureText(row+letter).width>w&&row){out.push(row);row=''}
   row+=letter
  }
  row+=' '
 }
 if(row.trim())out.push(row.trim())
 return out.map(l=>l.trim())
}
function fitBlock(c,txt,x,y,w,maxH,size,col,weight=650,center=false){
 if(!txt)return 0
 c.save()
 let rows
 do{
  font(c,size,weight);rows=lines(c,txt.replace(/\s+/g,' '),w)
  if(rows.length*size*.99<maxH)break
  size*=.94
 }while(size>15)
 c.textAlign=center?'center':'left';c.textBaseline='top';ink(c,col)
 rows.forEach((v,n)=>c.fillText(v,x,y+n*size*.99,w))
 c.restore()
 return rows.length*size*.99
}
function facePrint(c){
 const art=state.art,src=art===3?state.photo:art===2?artPaper:$$('[data-art] img')[art]
 const size=src.naturalWidth??src.width,H=src.naturalHeight??src.height
 const len=Math.min(size,H)/(art===3?+$('#zoom').value/100:1)
 const x=(size-len)*(art===3?+$('#offsetX').value/100:.5),y=(H-len)*(art===3?+$('#offsetY').value/100:.5)
 if(size&&H)c.drawImage(src,x,y,len,len,0,0,1000,1000)
 else {c.drawImage(artPaper,0,0,1000,1000)}
 const dark=art===1||art===3
 const color=dark?'#fff':carbon
 if(art===3){
  const scrim=c.createLinearGradient(0,0,0,1000)
  ;['#090908cc','#07080755','#00000000','#00000000','#06060688'].forEach((col,i)=>scrim.addColorStop(i/4,col))
  ink(c,scrim);c.fillRect(0,0,1000,1000)
 }
 let h=fitBlock(c,title(),48,42,art===0?467:719,299,art===0?146:152,color,740)
 if(artist())textAt(c,artist(),54,h+91,34,467,color,550)
 // Small interlocking stereo rings, set in the corner of the jacket.
 const bottom=art===2?'#111961':'#fff4d8'
 for(let i=0;i<2;i++){
  c.beginPath();c.arc(76+i*22,926,21,0,Math.PI*2);c.strokeStyle=bottom;c.lineWidth=5;c.stroke()
 }
 textAt(c,'STEREO',138,936,28,155,bottom,680,'left','Public Sans')
 textAt(c,'LENTO',942,940,42,230,bottom,830,'right','Public Sans')
 if(art===3||art===2)grain(c,1000)
}
function discPrint(c,side){
 const p=editions[state.art],col=p.ink
 circle(c,500,500,499,p.bg)
 grain(c,1000)
 c.strokeStyle=col;c.lineWidth=1.65
 for(let r of [467,478,128]){
  c.beginPath();c.arc(500,500,r,0,Math.PI*2);c.stroke()
 }
 textAt(c,'LENTO',500,184,81,471,col,810,'center','Public Sans')
 textAt(c,title(),500,284,78,691,col,650,'center')
 textAt(c,artist()!==title()?artist():'',500,344,41,544,col,440,'center')
 textAt(c,side?'B':'A',226,543,123,136,col,760,'center','Public Sans')
 textAt(c,time(runOf(side)),778,520,50,189,col,540,'center')
 const note=dedication()
 if(note)fitBlock(c,note,500,675,620,157,58,col,570,true)
 else textAt(c,'STEREO',500,741,50,340,col,670,'center','Public Sans')
 textAt(c,'33 ⅓',500,893,46,220,col,540,'center')
 circle(c,500,500,35,'#171815')
}
function imprint(c,side,top){
 // The voice is pressed into the artwork as a miniature of its waveform.
 const list=state.sides[side]
 const signature=list.find(t=>t.recorded&&t.peaks)||list.find(t=>t.peaks)
 if(!signature)return
 const wave=signature.peaks
 c.save();ink(c,carbon)
 for(let j=0;j<wave.length;j++){
  const h=4+wave[j]*.56
  c.fillRect(51+j*(887/wave.length),top-h/2,4.14,h)
 }
 c.restore()
}
function backPrint(c){
 const p=editions[state.art]
 ink(c,p.base);c.fillRect(0,0,1000,1000)
 const col=carbon
 const short=Math.max(...state.sides.map(t=>t.length))<=3
 textAt(c,title(),50,112,85,716,col,690)
 textAt(c,artist(),54,168,34,665,col,480)
 circle(c,878,104,64,p.bg);circle(c,878,104,6,p.ink)
 for(let j=0;j<2;j++){
  const x=52+j*461
  textAt(c,j?'B':'A',x,320,131,150,col,800,'left','Public Sans')
  textAt(c,time(runOf(j)),x+421,320,38,151,col,510,'right')
  c.fillRect(x,351,421,3)
  const list=state.sides[j]
  if(!list.length)textAt(c,'Без записи',x,413,32,368,col,480)
  list.forEach((item,i)=>{
   const y=short?416+i*92:390+i*63
   textAt(c,(i+1).toString(),x,y+3,short?29:23,25,col)
   const size=short?(item.name.length>22?25:38):item.name.length>20?21:28
   font(c,size,570)
   const rows=lines(c,item.name,302)
   if(rows.length>1){
    textAt(c,rows[0],x+31,y-7,short?29:21,302,col,550)
    textAt(c,rows.slice(1).join(' '),x+31,y+(short?23:16),short?29:21,302,col,550)
   }else textAt(c,item.name,x+31,y+4,size,303,col,570)
   textAt(c,time(item.time),x+421,y+3,short?31:24,76,col,510,'right')
  })
 }
 if(Math.max(...state.sides.map(t=>t.length))<=5)imprint(c,state.sides[1].some(t=>t.peaks)?1:0,718)
 c.fillRect(52,774,882,2)
 fitBlock(c,dedication(),52,808,712,133,44,col,580)
 textAt(c,'LENTO',942,944,40,138,col,850,'right','Public Sans')
 grain(c,1000)
}
function drawPrint(cv,fn,n){
 const c=cv.getContext('2d'),scale=cv.width/1000
 c.save();c.clearRect(0,0,cv.width,cv.height);c.scale(scale,scale)
 fn(c,n);c.restore()
}
function copies(q,fn){
 const [first,...rest]=$$(q)
 drawPrint(first,fn)
 for(const copy of rest)copy.getContext('2d').drawImage(first,0,0,copy.width,copy.height)
}
let pressFrame=0
function press(){
 pressFrame=0
 copies('.front',facePrint)
 copies('.back',backPrint)
 drawPrint($('.rotor .round'),discPrint,activeSide)
 drawPrint($('.pool .round'),discPrint,0)
 $('#recordTitle').textContent=title()||'Без названия'
 $('#runTime').textContent=trackInfo()
 $('#overview').textContent=trackInfo()
 $('#trackView').textContent=trackText()
 $('#chars').textContent=Array.from($('#note').value).length+' / 74'
 $('#saveStatus').textContent='';$('#copyField').hidden=true
 for(const el of $$('.front'))el.setAttribute('aria-label','Обложка «'+(title()||'Без названия')+'»')
 for(const el of $$('.back'))el.setAttribute('aria-label',trackText())
}
function updateArt(){
 if(!pressFrame)pressFrame=requestAnimationFrame(press)
}
function trackText(){
 const lines=[title()||'Без названия',artist(),dedication()].filter(Boolean)
 for(let j=0;j<2;j++){
  lines.push('','Сторона '+tags[j]+' · '+time(runOf(j)))
  if(!state.sides[j].length)lines.push('Без записи')
  state.sides[j].forEach((s,i)=>lines.push((i+1)+'. '+s.name+'  '+time(s.time)))
 }
 return lines.join('\n')
}
function setArt(a){
 if(a===3&&!state.photo)return
 state.art=a
 $$('[data-art]').forEach((b,j)=>b.setAttribute('aria-pressed',j===a))
 $('#crop').hidden=!state.photo;$('#axes').hidden=a!==3;$('#usePhoto').hidden=a===3
 $('#photo span').textContent=state.photo?'Другое фото':'Загрузить фото'
 $('#imageStatus').textContent=''
 $('#proof').classList.remove('changing')
 requestAnimationFrame(()=>$('#proof').classList.add('changing'))
 updateArt()
}
$$('[data-art]').forEach(b=>b.onclick=()=>setArt(+b.dataset.art))
$('#photo').onclick=()=>$('#imageFile').click()
$('#imageFile').onchange=async function(){
 const file=this.files[0];this.value=''
 if(!file)return
 const url=URL.createObjectURL(file)
 try{
  if(!/^image\/(png|jpeg|webp)$/.test(file.type))throw Error()
  const src=new Image();src.src=url;await src.decode()
  state.photo=src;$('#zoom').value=100;$('#offsetX').value=$('#offsetY').value=50
  setArt(3)
  $('#imageStatus').textContent='Фото загружено только в браузер.'
  if($('#cropShot').clientWidth)$('#axes').scrollIntoView({block:'center',behavior:'instant'})
 }catch{$('#imageStatus').textContent='Не удалось открыть фото. Выбери JPG, PNG или WebP.'}
 finally{URL.revokeObjectURL(url)}
}
$('#removePhoto').onclick=()=>{state.photo=null;setArt(state.art===3?0:state.art);$('#photo').focus({preventScroll:true})}
$('#usePhoto').onclick=()=>setArt(3)
$$('#axes input,#title,#artist,#note').forEach(el=>el.oninput=updateArt)
$('#copy').onclick=async()=>{
 const txt=trackText()
 try{await navigator.clipboard.writeText(txt);$('#saveStatus').textContent='Треклист скопирован.'}
 catch{const field=$('#copyField');field.value=txt;field.hidden=false;field.focus();field.select();$('#saveStatus').textContent='Скопируй выделенный текст.'}
}
$('#save').onclick=function(){
 this.disabled=true
 press()
 try{
  const sheet=surface(3200);sheet.height=1650
  const c=sheet.getContext('2d')
  ink(c,'#f6f4ed');c.fillRect(0,0,3200,1650)
  c.drawImage($('.front'),50,50,1550,1550)
  c.drawImage($('.back'),1600,50,1550,1550)
  const a=document.createElement('a');a.download='LENTO.jpg';a.href=sheet.toDataURL('image/jpeg',.965)
  document.body.appendChild(a);a.click();a.remove()
  $('#saveStatus').textContent='Макет подготовлен в формате JPG.'
 }catch{$('#saveStatus').textContent='Не удалось собрать макет. Попробуй другое фото.'}
 finally{this.disabled=false}
}
