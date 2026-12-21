'use strict'
const $=(s,el=document)=>el.querySelector(s),all=(s,el=document)=>[...el.querySelectorAll(s)]
const cap=(v,l=0,h=1)=>Math.max(l,Math.min(v,h)),lerp=(x,y,t)=>x+(y-x)*t
const ease=(t,a=0,b=1)=>{t=cap((t-a)/(b-a));return t*t*(3-2*t)}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const mm=n=>Math.round(n).toLocaleString('ru-RU')+' мм'
function bind(q,fn){all(q).forEach(b=>b.addEventListener('click',()=>fn(b)))}
function setButtons(q,match){all(q).forEach(el=>el.setAttribute('aria-pressed',String(!!match(el))))}
function replaceFrame(el,src,desc){
 if(el.getAttribute('src')===src)return
 el.src=src;el.alt=desc
 if(!motion.matches)el.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:420,easing:'cubic-bezier(.15,.55,.3,1)'})
}
function follow(sel,draw,sticky=false,still=1){
 const el=$(sel)
 let busy=false,prev=-100,lastH=0
 function paint(){
  busy=false
  const b=el.getBoundingClientRect(),h=innerHeight
  const t=motion.matches?still:sticky?cap(-b.top/Math.max(1,b.height-el.firstElementChild.offsetHeight)):cap((h-b.top)/(b.height+h))
  if(t===prev&&lastH===h)return
  prev=t;lastH=h;draw(t)
 }
 function tick(){if(!busy){busy=true;requestAnimationFrame(paint)}}
 window.addEventListener('scroll',tick,{passive:true})
 window.addEventListener('resize',()=>{prev=-1;tick()})
 window.addEventListener('pageshow',tick)
 motion.addEventListener('change',tick)
 new ResizeObserver(()=>{prev=-1;tick()}).observe(el)
 paint()
}
function ctxFit(canvas,w=950,h=620){
 if(canvas.width!==w)canvas.width=w
 if(canvas.height!==h)canvas.height=h
 const c=canvas.getContext('2d')
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);return c
}
function fill(c,x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
function line(c,a,b,x,y,t='#191b18',w=2){
 c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineWidth=w;c.strokeStyle=t;c.stroke()
}
function word(c,t,x,y,size,color='#20201e',weight=550,align='left',max=1300){
 c.font=weight+' '+size+'px Main,Arial,sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle'
 c.fillText(t,x,y,max)
}
function photo(c,img,x,y,w,h,fx=.5,fy=.5){
 const a=img.naturalWidth||img.width,b=img.naturalHeight||img.height,r=Math.max(w/a,h/b)
 if(!a||!b)return
 c.drawImage(img,(a-w/r)*fx,(b-h/r)*fy,w/r,h/r,x,y,w,h)
}
function scaled(c,el,x,y,w,maxH=Infinity){
 const r=Math.min(w/el.width,maxH/el.height)
 c.drawImage(el,x+(w-r*el.width)/2,y,r*el.width,r*el.height)
 return el.height*r
}
async function loadPicture(src){
 const o=new Image();o.src=src;await o.decode();return o
}
async function exportNote(name,color,text,art){
 await document.fonts.ready
 const page=document.createElement('canvas'),c=ctxFit(page,1600,5400)
 fill(c,0,0,1600,5400,'#faf9f5');fill(c,0,0,1600,170,color)
 word(c,name,66,85,57,'white',590,'left',1450)
 let y=await art(c)+65
 c.font='480 38px Main,Arial,sans-serif'
 for(const raw of text.split('\n')){
  if(!raw){y+=19;continue}
  let l=''
  for(const s of raw.split(' ')){
   if(c.measureText(l+' '+s).width>1430){word(c,l,72,y,38,'#151616',480,'left',1430);l='';y+=51}
   l+=(l?' ':'')+s
  }
  word(c,l,72,y,38,'#151616',480,'left',1430);y+=54
 }
 line(c,74,y+12,1526,y+12,color,3)
 word(c,'Пример для обсуждения. Детали и размеры нужно уточнить.',74,y+68,30,color,500)
 const out=document.createElement('canvas');ctxFit(out,1600,Math.ceil(y+130)).drawImage(page,0,0)
 const blob=await new Promise(r=>out.toBlob(r,'image/jpeg',.946))
 if(!blob)throw Error('export')
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'.jpg'
 a.textContent='Скачать ещё раз';a.style.textDecoration='underline'
 a.style.textUnderlineOffset='.24em'
 return a
}
let downloadVersion=0
function resetStatus(){
 downloadVersion++
 const old=$('.feedback a')
 if(old){const url=old.href;setTimeout(()=>URL.revokeObjectURL(url),60000)}
 $('.feedback').textContent='';$('#manual').hidden=true
}
function finish(name,color,summary,art){
 bind('[data-assist]',()=>$('#helper').showModal())
 bind('dialog .quit,dialog a',b=>b.closest('dialog').close())
 all('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()}}))
 $('#inspect').onclick=()=>{$('#crmText').textContent=summary();$('#desk').showModal()}
 $('#copy').onclick=async()=>{
  const txt=summary();resetStatus()
  try{await navigator.clipboard.writeText(txt);$('.feedback').textContent='Скопировано. Откройте ВК и вставьте текст в диалог.'}
  catch{const f=$('#manual');f.hidden=false;f.value=txt;f.focus();f.select();$('.feedback').textContent='Скопируйте выделенный текст.'}
 }
 $('#save').onclick=async function(){
  this.disabled=true;resetStatus()
  const version=downloadVersion
  $('.feedback').textContent='Готовим JPG…'
  try{
   const a=await exportNote(name,color,summary(),art)
   if(version!==downloadVersion){URL.revokeObjectURL(a.href);return}
   $('.feedback').replaceChildren('Файл готов. ',a)
   a.click()
  }
  catch{$('.feedback').textContent='Не удалось сохранить файл. Можно скопировать текст.'}
  finally{this.disabled=false}
 }
}

document.addEventListener('DOMContentLoaded',()=>{
 const pics=all('[data-image]')
 if(!pics.length)return
 const d=document.createElement('dialog')
 d.className='portrait'
 d.innerHTML='<div><img alt=""><small></small></div><button aria-label="Закрыть фото">×</button>'
 document.body.appendChild(d)
 for(const el of pics)el.addEventListener('click',()=>{
  const text=el.dataset.caption||$('img',el)?.alt||'Материалы компании'
  $('img',d).src='img/'+el.dataset.image+'.webp'
  $('img',d).alt=$('small',d).textContent=text
  d.setAttribute('aria-label',text)
  d.showModal()
 })
 d.onclick=()=>d.close()
})
