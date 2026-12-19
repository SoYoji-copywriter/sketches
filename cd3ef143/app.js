const brand='Тут Уют · Москва',tel='+7 904 092-05-43'
function writingPaper(height,paper,ink){
 const canvas=make('canvas')
 canvas.width=1080;canvas.height=height
 const g=canvas.getContext('2d')
 function block(x,y,w,h,bg){g.fillStyle=bg;g.fillRect(x,y,w,h)}
 block(0,0,1080,height,paper)
 function label(str,x,y,style,color=ink,width=940,h=43){
  g.font=style;g.fillStyle=color
  let row=''
  for(const word of str.split(' ')){
   if(g.measureText(row+word).width>width&&row){g.fillText(row.trim(),x,y,width);row='';y+=h}
   row+=word+' '
  }
  g.fillText(row.trim(),x,y,width)
  return y
 }
 function image(el,x,y,w,h){
  if(!el?.naturalWidth)return
  const factor=Math.max(w/el.naturalWidth,h/el.naturalHeight)
  g.drawImage(el,(el.naturalWidth-w/factor)/2,(el.naturalHeight-h/factor)/2,w/factor,h/factor,x,y,w,h)
 }
 function save(name){
  canvas.toBlob(file=>{
   if(!file)return
   const link=make('a')
   link.href=URL.createObjectURL(file);link.download=name+'.jpg';document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  },'image/jpeg',.94)
 }
 return {label,image,block,save,g}
}

const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)],make=(s,t)=>{const a=document.createElement(s);if(t)a.textContent=t;return a}
const clamp=v=>Math.min(1,Math.max(0,v)),mix=(a,b,t)=>a+(b-a)*t,ease=(v,a=0,b=1)=>{let x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,v=q=>Number($(q).value),press=(b,yes)=>b.setAttribute('aria-pressed',String(yes)),active=b=>b.getAttribute('aria-pressed')==='true'
function alpha(b,n){b.style.opacity=n;b.inert=n<.5}
function transition(seconds,draw,done){
 let start=0,id
 function run(t){if(!start)start=t
  const p=reduced?1:clamp((t-start)/(seconds*1000));draw(ease(p))
  if(p<1)id=requestAnimationFrame(run);else if(done)done()
 }
 id=requestAnimationFrame(run);return ()=>cancelAnimationFrame(id)
}
function refresh(){
 all('input[type=range][data-unit]').forEach(r=>$('#'+r.id+'Out').value=r.value+r.dataset.unit)
 sync()
 $('#text').value=message()+($('#note').value.trim()?'\n'+$('#note').value.trim():'')
 $('#copy').textContent='Скопировать текст'
}
$('#note').oninput=refresh
all('dialog').forEach(d=>{$('.x',d).onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>d.getBoundingClientRect().left&&e.clientX<d.getBoundingClientRect().right&&e.clientY>d.getBoundingClientRect().top&&e.clientY<d.getBoundingClientRect().bottom))d.close()})})
all('.view').forEach(b=>b.onclick=()=>{let img=$('img',b);$('#zoom img').src=img.src;$('#zoom img').alt=img.alt;$('#zoom p').textContent=img.alt;$('#zoom').showModal()})
all('.inquire').forEach(b=>b.onclick=()=>{refresh();$('#request').showModal();$('#request').scrollTop=0})
$('#copy').onclick=async()=>{
 let ok=false
 try{await navigator.clipboard.writeText($('#text').value);ok=true}catch{$('#text').select();ok=document.execCommand('copy')}
 $('#copy').textContent=ok?'Текст скопирован ✓':'Выделите и скопируйте текст'
}
const board=$('#board')
;['Заявка','Замер','Расчёт','Договор','Монтаж'].forEach((t,i)=>{
 const col=make('div',t);col.append(make('p',['Анна · Сайт\nКухня, 3 м','Сергей · ВК\nШкаф, 2 м','Лена · Чат\nТумба под ТВ','Иван · WhatsApp\nСпальня','Вера · Сайт\nШкаф в детскую'][i]));board.append(col)
})
function validate(x){
 const ok=/^[+()0-9 -]+$/.test(x.value)&&/^[78]?\d{10}$/.test(x.value.replace(/\D/g,''))
 x.setCustomValidity(ok?'':'Введите 10 цифр или 11 с семёркой или восьмёркой');x.oninput=()=>x.setCustomValidity('')
 return x.reportValidity()
}
function record(details){
 const c=board.firstElementChild;c.insertBefore(make('p',details+'\n'+$('#text').value+'\nЗадача · перезвонить'),$('p',c))
 $('dialog[open]').close();$('#crm').showModal();board.scrollLeft=0
}
$('#example').onsubmit=e=>{e.preventDefault();const f=e.target.elements;if(validate(f.phone))record(f.person.value+' · Сайт\n'+f.phone.value)}
let answers=[]
const qs=['Что хотите заказать?','Какие у вас размеры?','На какой бюджет ориентируетесь?','К какому сроку нужна мебель?','Когда удобен замер?','Как вас зовут?','Какой телефон указать для примера?']
const input=$('#answer')
function ask(){
 $('#botQuestion').textContent=qs[answers.length];$('#talk button').textContent=answers.length===6?'Посмотреть в демо':'Дальше'
 input.type=answers.length===6?'tel':'text';input.value='';input.setCustomValidity('');input.focus()
}
$('#chat').onclick=()=>{$('#bot').showModal();ask()}
$('#talk').onsubmit=e=>{
 e.preventDefault();if(!input.value.trim()||answers.length===6&&!validate(input))return
 $('#thread').append(make('p',qs[answers.length]+'\n'+input.value));$('#thread').scrollTop=1e5;answers.push(input.value.trim())
 if(answers.length<7)return ask()
 record(answers[5]+' · Чат\n'+answers[6]+'\n'+answers.slice(0,3).join(', ')+'\nСроки '+answers[3]+'\nЗамер '+answers[4]);answers=[];$('#thread').replaceChildren()
}
const obstacles=all('main button,main a,main input,main p,main h2,main label,main small,main figcaption,footer a,header a,#dimmers,#essential,#checklist,#textures,#chosenLight,.switchFooter')
let queued=false
function chatPos(){if(queued||document.body.classList.contains('onFilm'))return;queued=true;requestAnimationFrame(()=>{
 queued=false;const r=$('#chat').getBoundingClientRect()
 $('#chat').classList.toggle('away',obstacles.some(el=>{if(el.closest('[inert]'))return false;let b=el.getBoundingClientRect();return b.right>r.left-3&&b.left<r.right&&b.bottom>r.top-4&&b.top<r.bottom+4}))
})}
addEventListener('scroll',chatPos,{passive:true});addEventListener('resize',chatPos);chatPos()

function group(sel,onChange,first=0){
 const items=all(sel)
 const select=i=>{items.forEach((b,j)=>press(b,j===i));onChange(i);refresh()}
 items.forEach((b,i)=>b.onclick=()=>select(i))
 items.forEach((b,i)=>press(b,i===first))
 return select
}
function toggles(sel){all(sel).forEach(b=>b.onclick=()=>{press(b,!active(b));refresh()})}
function here(s){$(s).scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'})}
function updateImage(img,n,alt){
 img.alt=alt
 if(img.getAttribute('src')===('img/'+n+'.webp'))return
 img.src='img/'+n+'.webp'
 if(!reduced)img.animate([{opacity:.3},{opacity:1}],{duration:420})
}
function choose(s){return all(s).filter(active).map(b=>b.dataset.title||b.textContent.trim())}
function download(lines){
 const file=make('a')
 file.download=brand+'.txt';file.href=URL.createObjectURL(new Blob(['\uFEFF',brand+'\n'+tel+'\n\n'+lines],{type:'text/plain;charset=utf-8'}))
 file.click();setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}

function screenProgress(host,render){
 let id,prev
 const draw=()=>{id=0;const r=host.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)return
  const p=clamp(-r.top/Math.max(1,r.height-host.firstElementChild.offsetHeight))
  if(p!==prev){render(reduced?0:p);prev=p}}
 const frame=()=>{if(!id)id=requestAnimationFrame(draw)}
 const reset=()=>{prev=null;frame()}
 addEventListener('scroll',frame,{passive:true});addEventListener('resize',reset)
 new ResizeObserver(reset).observe(host);reset()
}
function replayable(host,action){
 const el=$(host)
 if(reduced)return
 const io=new IntersectionObserver(rows=>{
  for(const entry of rows)if(entry.isIntersecting){
   action(el)
   io.disconnect()
  }
 },{threshold:.18})
 io.observe(el)
}
function appear(){
 if(reduced||!('IntersectionObserver' in window))return
 const io=new IntersectionObserver(rows=>{for(const r of rows)if(r.isIntersecting){
  io.unobserve(r.target)
  if(r.boundingClientRect.top<innerHeight*.44)continue
  r.target.animate([{opacity:.3,transform:'translateY(25px)'},{opacity:1,transform:'translateY(0px)'}],{duration:670,easing:'cubic-bezier(.15,.55,.22,1)'})
 }},{threshold:.1})
 all('section:not(:first-child) h2,main .ribbon,main .memo,main .spec').forEach(e=>io.observe(e))
}

// The light plates are registered offline Cycles renders, encoded with a
// cube root. Add their radiance in linear space before the filmic curve.
const loupe=$('#enlarge'), cut=$('#cutaway'), photo=$('#proof')
const shade=$('#evening'),controls=$('#dimmers'), commit=$('#commitScene'), alertBox=$('#noPower')
const namesLight=['Бра','Подсветка','Ночник']
const lampPhrases=['бра над книгой','подсветку стены','ночник у кровати']
const settings=[
 {title:'Днём',values:[.79,0,0,0]},
 {title:'Чтение',values:[.012,1,.26,0]},
 {title:'Перед сном',values:[0,0,.32,.52]}
]
const intensity=settings[reduced?1:0].values.slice(),lastOn=[100,48,55]
const peak=[.66,2.4,2.25,2.25,1.56]
const tonemap=new Uint8ClampedArray(32768)
for(let i=0;i<tonemap.length;i++){
 const x=i/4096*1.12
 tonemap[i]=255*Math.pow(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),1/2.2)
}
let hold=null,fade=null,settle=0,sceneReady=false,preview=null,full=null,lightIndex=reduced?1:0
let requested=false,touched=false
const levelText=v=>Math.round(v*100)+'%'
// Each frame is a 3x2 atlas of five independent Cycles passes.
// Only flattened colour frames live in the sequence cache.
const cinema=$('#screen'),film=$('#living'),blade=$('#veil'),still=$('#understudy')
const copyFrame=$('#printFrame canvas'),copyPhoto=$('#printFrame img')
const scenes=[0,40,41,42],blobs=new Map(),plates=new Map(),failures=new Set()
const quietNetwork=reduced||navigator.connection?.saveData
let filmStarted=false,viewAngle=40,privacy=0,explicitPane=false,explicitLights=false
let sceneWanted=0,animating=false,revision=0,priorLight='',decoding=false,warmed=false
let locationOnPath=0,painted=-1,printed='',renderTimer=0,postcardView=null
const choicesGlass=['Прозрачное стекло','Рифлёное стекло','Штора у кровати']
const detailGlass=[
 'С кровати видны и стол, и лампа. Сравните, как меняется вид за стеклом.',
 'Стол почти скрылся. На рёбрах стекла всё ещё виден блик от бра.',
 'За шторой не видно лампы. Погасите бра и сравните, как меняется свет на ткани.'
]
const keyFor=()=>intensity.map(v=>Math.round(v*1000)).join('/')
const pictureAt=()=>viewAngle===0?0:40+privacy
const weightsForFrame=()=>[1,...intensity]
function blit(canvas,source){
 if(canvas.width!==source.width||canvas.height!==source.height){
  canvas.width=source.width;canvas.height=source.height
 }
 canvas.getContext('2d').drawImage(source,0,0)
}
const atlas=make('canvas')
const readAtlas=atlas.getContext('2d',{willReadFrequently:true})
const mobileFilm=matchMedia('(max-width:680px)').matches
let processor
function startProcessor(){
 if(!window.Worker||!window.OffscreenCanvas||!OffscreenCanvas.prototype.transferToImageBitmap)return
 // Use the identical mixer for the worker and the main-thread fallback.
 const body=`
 const peak=${JSON.stringify(peak)}
 const tonemap=new Uint8ClampedArray(32768)
 for(let i=0;i<tonemap.length;i++){
  const x=i/4096*1.12
  tonemap[i]=255*Math.pow(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),1/2.2)
 }
 const surface=(w,h)=>new OffscreenCanvas(w,h)
 const atlas=surface(1,1)
 const readAtlas=atlas.getContext('2d',{willReadFrequently:true})
 ${mixImage.toString()}
 self.onmessage=async e=>{
  try{
   const {data,values,limit}=e.data
   const c=mixImage(await createImageBitmap(data),values,limit)
   const image=c.transferToImageBitmap()
   self.postMessage(image,[image])
  }catch{self.postMessage(null)}
 }`
 const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}))
 try{processor=new Worker(url)}catch{}finally{URL.revokeObjectURL(url)}
}
const surface=(w,h)=>{const c=make('canvas');c.width=w;c.height=h;return c}
async function unpack(n,values,background=false){
 const data=await getFrame(n)
 const limit=mobileFilm?(scenes.includes(n)?1020:775):1410
 // Only the sequential preloader uses the worker. A print can run concurrently.
 if(background&&processor){
  const img=await new Promise(resolve=>{
   processor.onmessage=e=>resolve(e.data)
   processor.onerror=()=>resolve(null)
   processor.postMessage({data,values,limit})
  })
  if(img)return img
  processor.terminate();processor=null
 }
 return mixImage(await createImageBitmap(data),values,limit)
}

function mixImage(img,values,limit){
 const srcW=img.width/3,srcH=img.height/2
 const width=Math.min(srcW,limit)
 const height=Math.round(srcH*width/srcW)
 atlas.width=3*width;atlas.height=2*height
 readAtlas.drawImage(img,0,0,atlas.width,atlas.height);img.close()
 const pixels=readAtlas.getImageData(0,0,atlas.width,atlas.height).data
 const lut=peak.map((scale,i)=>{
  const table=new Uint16Array(256)
  for(let k=0;k<256;k++)table[k]=Math.round((k/255)**3*scale*values[i]*4096)
  return table
 })
 const c=surface(width,height)
 const g=c.getContext('2d'),out=g.createImageData(width,height)
 const [a,b,c1,d,e]=lut,r=out.data,dx=width*4,dy=height*3*dx
 for(let y=0,dst=0;y<height;y++){
  let first=y*3*dx,end=first+dx
  for(let src=first;src<end;src+=4,dst+=4){
   for(let j=0;j<3;j++){
    const p=src+j
    r[dst+j]=tonemap[Math.min(32767,a[pixels[p]]+b[pixels[p+dx]]+c1[pixels[p+dx+dx]]+d[pixels[p+dy]]+e[pixels[p+dy+dx]])]
   }
   r[dst+3]=255
  }
 }
 g.putImageData(out,0,0)
 return c
}
async function requestAtlas(n){
 const url='img/v'+String(n).padStart(2,'0')+'.webp?v=3'
 for(let attempt=0;attempt<2;attempt++){
  try{
   const response=await fetch(url,attempt?{cache:'reload'}:{})
   if(response.ok)return await response.blob()
   if(response.status<500&&response.status!==408)break
  }catch{}
  if(!attempt)await new Promise(resolve=>setTimeout(resolve,480+n%5*60))
 }
 throw Error('Frame unavailable')
}
function getFrame(n){
 if(!blobs.has(n))blobs.set(n,requestAtlas(n).catch(err=>{
  failures.add(n);throw err
 }))
 return blobs.get(n)
}
const route=Array.from({length:39},(_,i)=>i+1)
const priority=[20,10,30,1,39,4,36,...route.filter(x=>x%4===0),...route.filter(x=>x%2===0),...route]
const sequence=[...new Set(priority)]
function prepareFilm(){
 if(filmStarted)return
 filmStarted=true
 if(typeof createImageBitmap==='undefined'){
  scenes.forEach(n=>failures.add(n));paintMovie();return
 }
 startProcessor()
 prepareProjector()
 warmed=!quietNetwork
 let tasks=quietNetwork?[0,40]:[...scenes,...sequence]
 async function worker(){
  while(tasks.length){
   const n=tasks.shift()
   try{await getFrame(n)}catch{}
   if(failures.has(0)&&failures.has(40))break
  }
 }
 worker();worker();worker()
 scheduleFilm()
}
function lightUpdate(){
 const key=keyFor()
 if(key===priorLight)return
 priorLight=key;revision++
 // Keep the previous exposure available while the new one develops.
 if(filmStarted){
  clearTimeout(renderTimer)
  renderTimer=setTimeout(scheduleFilm,fade?150:35)
 }
}
function showCard(){
 const n=pictureAt(),source=plates.get(n)
 const key=[n,privacy,revisions.get(n),revisions.get(n?0:40+privacy)].join('/')
 const inset=$('#sibling'), reverse=plates.get(n?0:40+privacy)
 inset.hidden=!(reverse&&source)
 if(!inset.hidden&&inset.dataset.key!==key){
  blit($('canvas',inset),reverse);inset.dataset.key=key
 }
 if(printed===key)return
 if(!copyPhoto.src.endsWith('/view'+n+'.webp'))copyPhoto.src='img/view'+n+'.webp'
 copyPhoto.alt= n===0?'Книга под настенным бра':'Вид от кровати · '+choicesGlass[privacy]
 copyFrame.hidden=!source
 if(!source)return
 blit(copyFrame,source)
 printed=key
}
// The colour frames are baked by Cycles. Reproject them onto the room from
// both neighbouring cameras. The depth maps keep a foreground edge (a mullion,
// lamp or shelf) from dragging its colour over the wall behind it.
const flight=$('#flight'),dissolve=$('#dissolve')
let projector=null,flightPos=0,flightActive=false,lastBlend=null
function roomProjector(gl,bytes){
 const [vertices,count]=new Uint32Array(bytes,0,2)
 const cameras=Array.from({length:41},(_,i)=>new Float32Array(bytes,8+i*64,16))
 const start=8+41*64
 function loadBuffer(target,data){
  gl.bindBuffer(target,gl.createBuffer())
  gl.bufferData(target,data,gl.STATIC_DRAW)
 }
 loadBuffer(gl.ARRAY_BUFFER,new Int16Array(bytes,start,vertices*3))
 loadBuffer(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bytes,start+vertices*6,count))
 gl.enableVertexAttribArray(0)
 gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0)
 function link(vs,fs){
  const prog=gl.createProgram()
  for(const [type,body] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const shader=gl.createShader(type)
   gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+body)
   gl.compileShader(shader)
   gl.attachShader(prog,shader)
   gl.deleteShader(shader)
  }
  gl.linkProgram(prog)
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error('Camera projection unavailable')
  return prog
 }
 const zpass=link(
  `layout(location=0) in vec3 xyz;
   uniform mat4 camera;
   void main(){gl_Position=camera*vec4(xyz/4000.,1.);}`,
  'void main(){}')
 const draw=link(
  `layout(location=0) in vec3 xyz;
   uniform mat4 fromCamera,toCamera;
   uniform float amount;
   out vec4 a,b;
   void main(){
    vec4 point=vec4(xyz/4000.,1.);
    a=fromCamera*point;
    b=toCamera*point;
    gl_Position=mix(a,b,amount);
   }`,
  `in vec4 a,b;
   uniform highp sampler2D firstPhoto,secondPhoto,firstDepth,secondDepth;
   uniform float amount;
   out vec4 color;
   float visibility(vec3 p,float depth){
    vec2 bounds=min(p.xy,1.-p.xy);
    return step(0.,min(bounds.x,bounds.y))*(1.-smoothstep(.00017,.00065,p.z-depth));
   }
   void main(){
    vec3 u=a.xyz/a.w*.5+.5, v=b.xyz/b.w*.5+.5;
    float l=visibility(u,texture(firstDepth,u.xy).r);
    float r=visibility(v,texture(secondDepth,v.xy).r);
    vec3 c=texture(firstPhoto,vec2(u.x,1.-u.y)).rgb;
    vec3 d=texture(secondPhoto,vec2(v.x,1.-v.y)).rgb;
    float t=amount;
    float w=(r+.002)*t/((1.-t)*l+t*r+.002);
    color=vec4(mix(c,d,w),1.);
   }`)
 const camera=gl.getUniformLocation(zpass,'camera')
 const [from,to,amount]=['fromCamera','toCamera','amount'].map(s=>gl.getUniformLocation(draw,s))
 gl.useProgram(draw)
 ;['firstPhoto','secondPhoto','firstDepth','secondDepth'].forEach((s,i)=>gl.uniform1i(gl.getUniformLocation(draw,s),i))
 const T=gl.TEXTURE_2D,F=gl.FRAMEBUFFER
 function texture(filter){
  const tex=gl.createTexture()
  gl.bindTexture(T,tex)
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,filter)
  gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,filter)
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  return tex
 }
 function slot(){
  const photo=texture(gl.LINEAR),z=texture(gl.NEAREST),fb=gl.createFramebuffer()
  gl.texStorage2D(T,1,gl.DEPTH_COMPONENT24,flight.width,flight.height)
  gl.bindFramebuffer(F,fb)
  gl.framebufferTexture2D(F,gl.DEPTH_ATTACHMENT,T,z,0)
  gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)
  if(gl.checkFramebufferStatus(F)!==gl.FRAMEBUFFER_COMPLETE)throw Error('No depth texture')
  return {photo,z,fb,index:-1}
 }
 let A=slot(),B=slot(),last=-1,fence=null,retry=0
 gl.enable(gl.DEPTH_TEST)
 gl.depthFunc(gl.LEQUAL)
 gl.viewport(0,0,flight.width,flight.height)
 gl.clearColor(.16,.095,.07,1)
 function render(){gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)}
 function assign(s,n,src){
  gl.activeTexture(gl.TEXTURE0)
  if(s.source!==src){
   gl.bindTexture(T,s.photo)
   gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
   s.source=src
  }
  if(s.index===n)return
  gl.bindFramebuffer(F,s.fb)
  gl.useProgram(zpass)
  gl.uniformMatrix4fv(camera,false,cameras[n])
  gl.clear(gl.DEPTH_BUFFER_BIT)
  render()
  s.index=n
 }
 return (lo,hi,a,b,t)=>{
  // A fast touchpad can send updates faster than a slow GPU presents them.
  // Keep the latest position rather than queueing work that is already stale.
  if(fence){
   if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED&&flightActive){
    if(!retry)retry=requestAnimationFrame(()=>{retry=0;if(flightActive)paintMovie()})
    return
   }
   gl.deleteSync(fence);fence=null
  }
  if(A.index===hi||B.index===lo)[A,B]=[B,A]
  if(last===t&&A.source===a&&B.source===b&&flightActive)return
  assign(A,lo,a);assign(B,hi,b)
  gl.bindFramebuffer(F,null)
  gl.useProgram(draw)
  gl.uniformMatrix4fv(from,false,cameras[lo])
  gl.uniformMatrix4fv(to,false,cameras[hi])
  gl.uniform1f(amount,t)
  ;[A.photo,B.photo,A.z,B.z].forEach((tex,i)=>{
   gl.activeTexture(gl.TEXTURE0+i)
   gl.bindTexture(T,tex)
  })
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  render()
  fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  last=t
 }
}
function primeFlight(){
 if(projector&&!flightActive&&locationOnPath<1.31&&plates.has(0)&&plates.has(1)){
  projector(0,1,plates.get(0),plates.get(1),0)
 }
}
async function prepareProjector(){
 if(quietNetwork||!window.WebGL2RenderingContext)return
 try{
  const response=await fetch('img/walk.bin?v=3')
  if(!response.ok)return
  const mesh=await response.arrayBuffer()
  flight.width=mobileFilm?775:950
  flight.height=Math.round(flight.width*.68)
  const gl=flight.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'})
  if(gl){
   projector=roomProjector(gl,mesh)
   primeFlight()
  }
 }catch{projector=null}
}
flight.addEventListener('webglcontextlost',event=>{
 event.preventDefault();projector=null;flightActive=false;flight.style.opacity=0
 paintMovie()
})
flight.addEventListener('webglcontextrestored',prepareProjector)
function stopFlight(){
 if(!flightActive)return
 flightActive=false
 flight.style.opacity=dissolve.style.opacity=0
 lastBlend=null
}
function fly(n){
 let i=Math.floor(n),j=Math.ceil(n)
 // Avoid alternating between light presets on successive camera poses.
 const fresh=revisions.get(0)===revision&&revisions.get(40)===revision
 const valid=k=>fresh?revisions.get(k)===revision:plates.has(k)
 while(i>=0&&!valid(i))i--
 while(j<=40&&!valid(j))j++
 if(i<0||j>40)return false
 const a=plates.get(i),b=plates.get(j),t=i===j?0:(n-i)/(j-i)
 if(projector&&j-i<=6){
  projector(i,j,a,b,t)
  flight.style.opacity=1;dissolve.style.opacity=0
 }else{
  // Layer compositing also works if WebGL is unavailable or still loading.
  if(lastBlend?.a!==a){blit(film,a);painted=-1}
  if(lastBlend?.b!==b)blit(dissolve,b)
  lastBlend={a,b}
  film.style.opacity=1;flight.style.opacity=0;dissolve.style.opacity=t
 }
 flightActive=true
 return true
}

let lightFade=-1
const revisions=new Map()
function paintMovie(){
 if(locationOnPath<.04||locationOnPath>3.99){stopFlight();showCard();return}
 const n=sceneWanted
 if(!quietNetwork&&flightPos>0&&flightPos<40&&fly(flightPos))return
 stopFlight()
 showCard()
 const stillIndex=n===0||n>=40?n:n<22?0:40
 const target=plates.get(n)
 if(!target){
  if(painted===-1||failures.has(n)){
   if(!still.src.endsWith('/view'+stillIndex+'.webp'))still.src='img/view'+stillIndex+'.webp'
   film.style.opacity='0'
  }
 }else if(!animating&&(painted!==target||film.style.opacity==='0')){
  if(!reduced&&n>=40&&n===lightFade&&painted!==-1){
   blit(blade,film)
   blade.animate([{opacity:1,clipPath:'inset(0)'},{opacity:0,clipPath:'inset(0)'}],{duration:285,easing:'ease-out'})
   lightFade=-1
  }
  blit(film,target);film.style.opacity='1';painted=target
 }
 const missed=failures.has(stillIndex)
 const note=missed?'Показан пример освещения':''
 if($('#travelNote').textContent!==note)$('#travelNote').textContent=note
 $('#bra').disabled=failures.has(0)||!sceneReady
 $('#atPillow').disabled=failures.has(40+privacy)||!sceneReady
}
function scheduleFilm(){
 if(!filmStarted||decoding||fade)return
 const order=[sceneWanted,pictureAt(),0,40,...(quietNetwork?[]:[41,42]),...(quietNetwork||!warmed?[]:sequence)]
 const n=order.find(i=>revisions.get(i)!==revision&&!failures.has(i)&&(i===sceneWanted||i===pictureAt()||blobs.has(i)))
 if(n===undefined)return
 decoding=true
 const version=revision
 unpack(n,weightsForFrame(),true).then(img=>{
  if(revision!==version){img.close?.();return}
  const old=plates.get(n)
  plates.set(n,img);revisions.set(n,version)
  old?.close?.()
  if(n===0||n===1)primeFlight()
  if(scenes.includes(n)||flightActive||n===sceneWanted)paintMovie()
 }).catch(()=>{failures.add(n);paintMovie()}).finally(()=>{
  decoding=false
  if(processor)setTimeout(scheduleFilm,0)
  else requestAnimationFrame(scheduleFilm)
 })
}
function showFrame(n){
 if(n!==sceneWanted){
  sceneWanted=n;lightFade=-1;animating=false
  blade.getAnimations().forEach(a=>a.cancel())
  blade.style.clipPath='inset(0 100% 0 0)'
 }
 paintMovie()
 scheduleFilm()
}

function changePane(i){
 explicitPane=true
 const n=40+i
 privacy=i
 const next=plates.get(n)
 const prior=plates.get(sceneWanted)
 blade.getAnimations().forEach(a=>a.cancel());animating=false
 if(!reduced&&next&&prior&&sceneWanted!==n){
  animating=true;blit(film,next);blit(blade,prior)
  const wipe=blade.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:'inset(0 0 0 100%)'}],{duration:570,easing:'cubic-bezier(.27,.59,.22,1)'})
  wipe.onfinish=()=>{animating=false;paintMovie()}
 }
 sceneWanted=n;viewAngle=40
 updateStory();refresh();showFrame(n);trackFrame()
}
all('[data-pane]').forEach((el,i)=>el.onclick=()=>changePane(i))
$('#bra').oninput=e=>{
 explicitLights=true;adjust(0,+e.target.value)
 updateStory()
}
$('#bra').onchange=()=>{preserve();updateStory()}
$('#sibling').onclick=$('#changeAngle').onclick=()=>{
 viewAngle=viewAngle===0?40:0
 updateStory();showCard();scheduleFilm()
}
function lightPlate(images,width){
 const height=Math.round(width*.82),c=make('canvas')
 c.width=width;c.height=height
 const g=c.getContext('2d',{willReadFrequently:true})
 const pixels=images.map(img=>{
   g.clearRect(0,0,width,height);g.drawImage(img,0,0,width,height)
   return g.getImageData(0,0,width,height).data
 })
 const lookups=peak.map(()=>new Uint16Array(256))
 const frame=g.createImageData(width,height)
 function paint(weights){
  for(let k=0;k<5;k++){
   const mul=peak[k]*(k?weights[k-1]:1)*4096
   for(let i=0;i<256;i++)lookups[k][i]=Math.round((i/255)**3*mul)
  }
  const [a,b,c1,d,e]=pixels,[A,B,C,D,E]=lookups,out=frame.data
  for(let i=0,n=out.length;i<n;i+=4){
   out[i+3]=a[i+3]
   if(!a[i+3])continue
   for(let j=i;j<i+3;j++){
    out[j]=tonemap[Math.min(32767,A[a[j]]+B[b[j]]+C[c1[j]]+D[d[j]]+E[e[j]])]
   }
  }
  g.putImageData(frame,0,0)
  return c
 }
 return paint
}
function showLight(high=false){
 if(!sceneReady)return
 clearTimeout(settle)
 const canvas=(high?full:preview)(intensity)
 if(cut.width!==canvas.width){cut.width=canvas.width;cut.height=canvas.height}
 const context=cut.getContext('2d')
 context.clearRect(0,0,cut.width,cut.height);context.drawImage(canvas,0,0)
 if(!high)settle=setTimeout(()=>{showLight(true);preserve()},155)
}
async function ignite(){
 if(requested)return
 requested=true
 try{
  const images=await Promise.all(peak.map(async(_,i)=>{
   const im=new Image()
   im.src='img/l'+i+'.webp'
   await im.decode();return im
  }))
  const quality=Math.min(1500,Math.max(800,Math.round(cut.clientWidth*Math.max(1.5,devicePixelRatio))))
  full=lightPlate(images,quality)
  preview=lightPlate(images,Math.min(820,Math.round(Math.max(490,cut.clientWidth*.98))))
  sceneReady=true
  showLight(true)
  shade.classList.add('powered')
  alertBox.hidden=true
  usePanel(true)
  if(!reduced&&!touched)enter.observe(shade)
 }catch(err){
  sceneReady=false;requested=false;shade.classList.remove('powered')
  alertBox.hidden=false;alertBox.textContent='Показан пример для чтения. '
  const reload=make('button','Загрузить свет ещё раз')
  reload.onclick=ignite;alertBox.append(reload)
 }
}
function usePanel(enabled){
 for(const el of all('#evening button:not(#enlarge):not(#noPower button),#evening input'))el.disabled=!enabled
}
const approach=new IntersectionObserver(v=>{if(v[0].isIntersecting){approach.disconnect();ignite()}},{rootMargin:'900px'})
function sameArray(a,b){return a.every((v,i)=>Math.abs(v-b[i])<.0001)}
function syncKnobs(){
 all('.knob').forEach((el,i)=>{
  const pct=Math.round(intensity[i+1]*100)
  $('input',el).value=pct
  $('input',el).setAttribute('aria-valuetext',pct?pct+' процентов':'Выключен')
  $('.handle',el).style.transform='rotate('+(-138+pct*2.76)+'deg)'
  $('.sweep',el).style.setProperty('--arc',pct*2.76+'deg')
  $('output',el).textContent=pct+'%'
 })
 all('[data-setting]').forEach((el,i)=>press(el,i===lightIndex))
 lightUpdate()
 if(filmStarted&&(!fade||locationOnPath>.04))updateStory()
}
function stopTween(){if(fade){fade();fade=null}}
function moveToLight(i,automatic=false){
 stopTween()
 if(!automatic)touched=true
 const from=intensity.slice(),to=settings[i].values
 lightIndex=i
 fade=transition(automatic?1.52:(i===1?.67:.52),t=>{
  from.forEach((v,j)=>intensity[j]=mix(v,to[j],t))
  syncKnobs();showLight(t===1)
 },()=>{fade=null;updateStory();if(!automatic)preserve();scheduleFilm()})
}
function adjust(i,pct){
 stopTween();touched=true
 intensity[i+1]=Math.min(100,Math.max(0,Math.round(pct)))/100
 if(intensity[i+1])lastOn[i]=Math.round(intensity[i+1]*100)
 // Artificial lights are adjusted in the current daylight setting.
 lightIndex=settings.findIndex(setting=>sameArray(setting.values,intensity))
 syncKnobs();showLight()
}
namesLight.forEach((name,i)=>{
 const knob=make('div');knob.className='knob'
 knob.innerHTML='<div class="dial"><i class="sweep"></i><div class="barrel"><i class="handle"></i></div><input type="range" min="0" max="100" step="1" aria-label="'+name+', яркость"></div><button class="tap">'+name+'</button><output></output>'
 const dial=$('.dial',knob),slider=$('input',knob)
 controls.append(knob)
 let pressAt=null
 function clicked(){adjust(i,intensity[i+1]>.005?0:lastOn[i])}
 // Android may emit a native range input in between pointerdown and up.
 slider.addEventListener('touchstart',ev=>ev.preventDefault(),{passive:false})
 slider.oninput=()=>{if(!pressAt)adjust(i,Number(slider.value));else slider.value=Math.round(intensity[i+1]*100)}
 slider.onkeydown=e=>{
  if(e.key===' '||e.key==='Enter'){e.preventDefault();clicked()}
 }
 $('.tap',knob).onclick=()=>{clicked();preserve()}
 slider.onpointerdown=e=>{
  if(e.button!==0||slider.disabled)return
  e.preventDefault()
  if(fade&&lightIndex>=0){intensity.splice(0,4,...settings[lightIndex].values);syncKnobs();showLight()}
  stopTween();touched=true
  slider.setPointerCapture(e.pointerId)
  slider.focus({preventScroll:true})
  const r=dial.getBoundingClientRect()
  pressAt={x:e.clientX,y:e.clientY,cx:r.x+r.width/2,cy:r.y+r.height/2,changed:false,v:+slider.value}
 }
 slider.onpointermove=e=>{
  if(!pressAt||!slider.hasPointerCapture(e.pointerId))return
  const dx=e.clientX-pressAt.x,dy=e.clientY-pressAt.y
  if(!pressAt.changed&&Math.hypot(dx,dy)<4)return
  pressAt.changed=true
  if(Math.hypot(pressAt.x-pressAt.cx,pressAt.y-pressAt.cy)<dial.clientWidth*.24){
    adjust(i,pressAt.v+(Math.abs(dy)>Math.abs(dx)?-dy:dx)*1.12)
  }else{
    const a=Math.atan2(e.clientX-pressAt.cx,pressAt.cy-e.clientY)*180/Math.PI
    if(a<-138&&+slider.value>87||a>138&&+slider.value<13)return
    adjust(i,50+a/2.76)
  }
 }
 slider.onpointerup=e=>{
  if(!pressAt)return
  if(!pressAt.changed)clicked()
  pressAt=null;showLight(true);preserve()
 }
 slider.onlostpointercapture=()=>{pressAt=null}
})
all('[data-setting]').forEach((el,i)=>el.onclick=()=>moveToLight(i))
usePanel(false)
syncKnobs()
// A visitor can take away a checklist even before choosing a room.
const essentials=[
 ['План квартиры с высотой потолка','Размеры окон и дверных проёмов','Что должно поместиться в комнате'],
 ['Общий вид каждой комнаты','Фото розеток, труб и выводов света','Что уже сделали и что можно менять'],
 ['Фото комнат днём и вечером','Длина свободных стен','Размеры мебели, которую оставите']
]
const doneByStep=essentials.map(()=>new Set())
const stripPictures=['show.webp','morning.jpg','3.webp']
function packing(){
 const pack=$('#packing')
 const extra=!!hold||chosen.size>0
 pack.classList.toggle('hasChoices',extra)
 pack.hidden=extra&&!doneByStep.some(set=>set.size)
 if(pack.hidden||pack.dataset.step===String(phase))return
 pack.dataset.step=phase
 const idx=phase
 const scene=$('.fold img')
 scene.src='img/'+stripPictures[idx]
 scene.alt='Пример интерьера · визуализация студии «Тут Уют»'
 if(!reduced)scene.animate([{opacity:.42},{opacity:1}],{duration:270})
 $('#essential').replaceChildren(...essentials[idx].map((item,i)=>{
  const label=make('label'),check=make('input')
  check.type='checkbox';check.checked=doneByStep[idx].has(i)
  check.onchange=()=>{check.checked?doneByStep[idx].add(i):doneByStep[idx].delete(i)}
  label.append(check,make('span',item))
  return label
 }))
}
// The small screen loupe opens on the detail at the table. The image
// can be panned natively instead of being confined to the device width.
const detailZoom=$('#zoom')
const closeup=$('.panScene')
function focusTable(){
 closeup.scrollLeft=closeup.scrollWidth*.57-closeup.clientWidth*.5
 closeup.scrollTop=closeup.scrollHeight*.58-closeup.clientHeight*.5
}
detailZoom.addEventListener('close',()=>detailZoom.classList.remove('viewScene'))
function magnify(){
 const picture=$('#zoom img')
 if(sceneReady){
  const scene=full(intensity)
  picture.src=scene.toDataURL('image/png')
 }else picture.src=photo.src
 picture.alt=photo.alt
 detailZoom.classList.add('viewScene')
 const text='Эскиз освещения · '+(lightIndex<0?'Свой свет':settings[lightIndex].title)
 detailZoom.showModal()
 picture.decode().then(()=>{
  focusTable()
  $('#zoom p').textContent=closeup.scrollWidth>closeup.clientWidth+5?'Проведите по макету, чтобы рассмотреть детали':text
 }).catch(()=>$('#zoom p').textContent=text)
}
loupe.onclick=magnify
function preserve(){
 if(!sceneReady||fade)return
 explicitLights=true
 const info=markLights()
 const tile=make('canvas')
 tile.width=720;tile.height=590
 const g=tile.getContext('2d')
 g.fillStyle='#271b1e';g.fillRect(0,0,tile.width,tile.height)
 g.drawImage(full(info.vals),0,0,tile.width,tile.height)
 hold={...info,tile}
 refresh()
}
commit.onclick=()=>{
 if(!fade)preserve()
 move(1.08)
}
function keepResult(){
 updateStory()
 $('#privacySlip').textContent=explicitPane?'У кровати · '+choicesGlass[privacy]:''
}
async function exportSpread(){
 const n=pictureAt()
 if(revisions.get(n)!==revision&&!failures.has(n)){
  const ticket=revision
  try{
   const shot=await unpack(n,weightsForFrame())
   if(revision===ticket){plates.set(n,shot);revisions.set(n,ticket)}
  }catch{failures.add(n)}
 }
 showCard()
 if(!plates.has(n))await copyPhoto.decode().catch(()=>{})
 return {other:plates.get(n?0:40+privacy),shot:plates.get(n)||(copyPhoto.naturalWidth?copyPhoto:cut),caption:$('#printCaption').textContent,mode:markLights(),glass:choicesGlass[privacy]}
}
$('#takeCover').onclick=async()=>{
 const b=$('#takeCover')
 b.disabled=true
 try{await $('#take').onclick()}finally{b.disabled=false}
}
function restoreScene(){
 if(!hold)return
 touched=true;stopTween()
 intensity.splice(0,4,...hold.vals)
 lightIndex=settings.findIndex(s=>sameArray(s.values,intensity))
 syncKnobs();showLight(true);move(0)
}
function noteLight(){
 if(!hold)return ''
 return ['На плане отметьте, где хотите читать.','Сфотографируйте выводы под светильники.','Сделайте снимок комнаты вечером.'][phase]
}
function briefLight(){
 if(!hold)return ''
 const picks=lampPhrases.filter((name,i)=>hold.vals[i+1]>.001)
 const q=picks.length?'Хочу обсудить '+(picks.length>1?picks.slice(0,-1).join(', ')+' и ':'')+picks.at(-1)+'. ':''
 return 'В макете мне понравился вариант «'+hold.title+'». '+hold.detail+'. '+q+(picks.length>1?'Можно включать их отдельно? ':'')
}
function renderLightCard(){
 const card=$('#chosenLight')
 card.hidden=!hold
 if(!hold)return
 $('.smallRender',card).replaceChildren(hold.tile)
 $('.lightTitle',card).textContent=hold.title
 $('.summaryLight',card).textContent=hold.detail
 $('.helpLight',card).textContent=noteLight()
}
$('#changeLight').onclick=restoreScene
$('#forgetLight').onclick=()=>{explicitLights=false;hold=null;refresh();syncKnobs();$('#take').focus({preventScroll:true})}
const enter=new IntersectionObserver(events=>{
 if(!events[0].isIntersecting)return
 if(!touched&&sceneReady&&locationOnPath<.24)moveToLight(1,true)
 else if(!touched&&sceneReady){lightIndex=1;intensity.splice(0,4,...settings[1].values);syncKnobs();showLight(true)}
 enter.disconnect()
},{threshold:Math.min(.48,innerHeight/Math.max(1,shade.offsetHeight)*.75)})
approach.observe(shade)
const phases=[
 ['Пришлите план с размерами, высотой потолка и расположением окон и дверей.',['Положение мойки и список техники','Ширина кровати и сторона выключателя','Ширина прохода у входной двери','Габариты стиральной машины']],
 ['Сделайте общий снимок каждой комнаты. Отметьте, какие работы уже завершены.',['Фото выводов воды и розеток','Расстояние от розеток до изголовья','Фото щитка и дверного проёма','Фото труб и места для стиральной машины']],
 ['Пришлите фотографии при дневном свете и фактические размеры свободных стен.',['Какая техника останется на кухне','Где стоит кровать и сколько места рядом','Что нужно убрать с открытых полок','Размеры ниши и высота раковины']]
]
let phase=0,stop
function reveal(value){
 $('#view').dispatchEvent(new CustomEvent('glassmove',{detail:value}))
 $('#glass').style.setProperty('--edge',value+'%')
 $('#view').value=value
 all('.spread figcaption button').forEach((b,i)=>press(b,Number(value>=50)===i))
}
$('#view').oninput=e=>{stop?.();reveal(+e.target.value)}
all('.spread figcaption button').forEach((b,i)=>b.onclick=()=>{
 stop?.()
 const a=v('#view');stop=transition(1.05,p=>reveal(mix(a,100*i,p)))
})
reveal(0)

const spreads=[
 {zone:3,title:'Ванная',time:'07:30',photo:'morning.jpg',detail:5,lead:'Утро у зеркала',copy:'Слева от раковины стоит стиральная машина. Общая столешница объединяет её с тумбой.',ask:'Где поставить стиральную машину?',topic:'Стиральная машина',opts:['Под столешницей','Отдельно'],pos:'50% 56%'},
 {zone:0,title:'Кухня',time:'08:15',photo:'4.webp',detail:1,lead:'Первая чашка',copy:'На кухне всё рядом. Чашку можно сполоснуть у стены, повернуться и поставить на круглый стол.',ask:'Где вам удобнее мыть посуду?',topic:'Мойка',opts:['У стены','У окна'],pos:'38% 53%'},
 {zone:2,title:'Прихожая',time:'19:10',photo:'2.webp',detail:2,lead:'Пара у двери',copy:'Под правыми дверцами оставили нишу. Обувь на каждый день можно убрать, даже если руки заняты.',ask:'Где оставить обувь?',topic:'Обувь',opts:['В открытой нише','За дверцей'],pos:'70% 70%'},
 {zone:1,title:'Спальня',time:'23:00',photo:'3.webp',detail:0,lead:'Перед сном',copy:'Свет проходит вдоль изголовья. Осталось решить, куда вывести выключатель, чтобы не вставать с кровати.',ask:'С какой стороны выключать свет?',topic:'Выключатель у кровати',opts:['Слева','Справа','С двух сторон'],pos:'38% 66%'}
]
const samples=[
 ['Винная плитка','На фартуке кухни оттенок повторяет цвет пледа в спальне.',4,'47% 47%','винный фартук'],
 ['Тёплое дерево','Открытый стеллаж обрамляет изголовье и заменяет прикроватную тумбу.',3,'26% 47%','стеллаж под дерево'],
 ['Зелёная обивка','Вдоль дивана и изголовья тянется одна зелёная полоса. Комната кажется длиннее.',1,'85% 63%','зелёную обивку'],
 ['Рифлёное стекло','Перегородка рассеивает свет и прикрывает кровать со стороны стола.',0,'43% 43%','рифлёное стекло']
]
const chosen=new Set(),replies=['','','',''],fabric=new Set()
let current=0,fabricId=0
const days=all('.ribbon button'),paper=$('.spreadsheet'),folio=$('.folio')
function turn(old,forward){
 if(reduced)return
 const mobile=matchMedia('(max-width:880px)').matches
 const dir=forward?1:-1
 old.classList.add('ghost')
 old.setAttribute('aria-hidden','true')
 old.inert=true
 all('[id]',old).forEach(n=>{n.classList.add('copy-'+n.id);n.removeAttribute('id')})
 all('img',old).forEach(el=>{el.loading='eager'})
 folio.append(old)
 const from=forward?'.leaf':'.cover',to=forward?'.cover':'.leaf'
 const origin=forward?'left center':'right center'
 const spec={duration:770,easing:'cubic-bezier(.36,.03,.19,1)',fill:'both'}
 if(mobile){
  old.style.transformOrigin=origin
  const swap=old.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-83*dir)+'deg) translateZ(8px)',filter:'brightness(.76)',opacity:1,offset:.72},{transform:'rotateY('+(-92*dir)+'deg)',opacity:0}],{...spec,duration:575})
  swap.onfinish=()=>old.remove()
 }else{
  const front=$(from,old),back=$(to,paper).cloneNode(true)
  front.style.transformOrigin=origin
  all('[id]',back).forEach(n=>{n.classList.add('copy-'+n.id);n.removeAttribute('id')})
  Object.assign(back.style,{position:'absolute',top:'0',left:forward?'0':'50%',width:'50%',height:'100%',zIndex:'3'})
  old.append(back)
  front.animate([{transform:'rotateY(0deg)'},{transform:'rotateY('+(-90*dir)+'deg)',filter:'brightness(.65)',offset:.46},{transform:'rotateY('+(-90*dir)+'deg)',opacity:0}],spec).onfinish=()=>old.remove()
  back.animate([{transform:'rotateY('+(90*dir)+'deg)',filter:'brightness(.68)',opacity:0},{transform:'rotateY('+(90*dir)+'deg)',filter:'brightness(.68)',opacity:1,offset:.46},{transform:'rotateY(0deg)',filter:'brightness(1)'}],spec)
  back.style.transformOrigin=forward?'right center':'left center'
 }
}
function page(i,forward=i>current,init=false){
 if(!init&&i===current)return
 $('.ghost')?.remove()
 const copy=init?null:paper.cloneNode(true)
 current=i
 const s=spreads[i],photo=$('.cover img')
 photo.src='img/'+s.photo;photo.style.objectPosition=s.pos
 photo.alt=s.title+' · ЖК «Дмитровское небо». Визуализация студии «Тут Уют»'
 updateImage($('.pair img'),s.detail,['Раковина и стиральная машина','Стол у перегородки','Ручки на фасадах у входа','Перегородка у изголовья'][i]+'. Визуализация студии')
 $('.pair .view').classList.toggle('handles',i===2)
 $('.clock').replaceChildren(s.time.slice(0,2),make('em',s.time.slice(2)))
 $('#chapter').textContent=s.title
 $('#caption').textContent=s.lead
 $('#prose').textContent=s.copy
 $('#question').textContent=s.ask
 $('.choices').replaceChildren(...s.opts.map(t=>{
  const b=make('button',t)
  b.onclick=()=>{replies[i]=replies[i]===t?'':t;chosen.add(i);refresh()}
  return b
 }))
 $('#pageNo').textContent='0'+(i+1)+' / 04'
 $('#next').replaceChildren(i===3?'К палитре':'Листать',make('span',i===3?'↓':'→'))
 days.forEach((b,j)=>press(b,j===i))
 $('#bookmark').setAttribute('aria-label','Включить в памятку · '+s.title)
 if(copy){refresh();turn(copy,forward)}
}
days.forEach((b,i)=>b.onclick=()=>page(i))
$('#prev').onclick=()=>page((current+3)%4,false)
$('#next').onclick=()=>current===3?changeLeaf('palette'):page(current+1,true)
$('#rooms').onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const f=e.key==='ArrowRight';page((current+(f?1:3))%4,f)}}
let originX=null,swiped=false
$('.cover').addEventListener('pointerdown',e=>{originX=e.clientX;swiped=false})
$('.cover').addEventListener('pointercancel',()=>originX=null)
$('.cover').addEventListener('pointerup',e=>{
 if(originX===null||Math.abs(e.clientX-originX)<52)return
 const f=e.clientX<originX;swiped=true;originX=null;page((current+(f?1:3))%4,f)
})
$('.cover').addEventListener('click',e=>{if(swiped){e.stopPropagation();swiped=false}},true)
$('#bookmark').onclick=()=>{chosen.has(current)?chosen.delete(current):chosen.add(current);refresh()}
page(0,true,true)
function sample(i){
 fabricId=i
 const [title,desc,number,pos]=samples[i]
 $('.textiles small').textContent='Материалы · 0'+(i+1)+' / 04'
 $('.focus h3').textContent=title
 $('.focus p').textContent=desc
 updateImage($('.focus img'),number,title+' · Визуализация проекта студии')
 $('.focus img').style.objectPosition=pos
 if(!reduced)$('.focus .view').animate([{clipPath:'inset(0 90% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:480,easing:'cubic-bezier(.22,.62,.11,1)'})
}
group('.flatlay button',sample);sample(0)
$('.saveMat').onclick=()=>{fabric.has(fabricId)?fabric.delete(fabricId):fabric.add(fabricId);refresh()}
group('#phases button',i=>phase=i)
const picked=()=>spreads.map((s,i)=>i).filter(i=>chosen.has(i))
const instruction=i=>phases[phase][1][spreads[i].zone]
const decision=i=>replies[i]?spreads[i].topic+' '+replies[i].toLowerCase():'Решим со студией'
const cuts=[[.25,.25],[.67,.128],[.23,.77],[.78,.74]]
let briefRevision=0
function sync(){
 briefRevision++
 renderLightCard();packing();chatPos();keepResult()
 const selected=picked(),marked=chosen.has(current)
 days.forEach((b,j)=>b.classList.toggle('marked',chosen.has(j)))
 press($('#bookmark'),marked)
 $('#bookmark').textContent=marked?'В памятке':'В памятку'
 all('.choices button').forEach(b=>press(b,marked&&replies[current]===b.textContent))
 press($('.saveMat'),fabric.has(fabricId))
 $('.saveMat').textContent=fabric.has(fabricId)?'✓ В моей палитре':'＋ В мою палитру'
 all('.flatlay button').forEach((b,i)=>b.classList.toggle('selected',fabric.has(i)))
 $('#tally').textContent=selected.length+fabric.size+Number(!!hold)
 $('#tip').textContent=phases[phase][0]
 $('#phase').textContent=choose('#phases button')[0]
 $('#checklist').replaceChildren(...selected.map(i=>{
  const s=spreads[i],row=make('div'),image=make('img'),t=make('div')
  image.src='img/'+s.photo;image.alt=''
  t.append(make('strong',s.title),make('p',decision(i)),make('small',instruction(i)))
  row.append(image,t);return row
 }))

 $('#textures').replaceChildren(...[...fabric].map(i=>{
  const b=make('button',samples[i][0]+' ×')
  const chip=make('i')
  chip.style.backgroundPosition=cuts[i].map(n=>(n-.08)/.84*100+'%').join(' ')
  b.prepend(chip)
  b.setAttribute('aria-label','Убрать из палитры · '+samples[i][0])
  b.onclick=()=>{fabric.delete(i);refresh()}
  return b
 }))
}
function message(){
 const zones=['ванную','кухню','прихожую','спальню'],plan=picked()
 const detail=plan.filter(i=>replies[i]).map(i=>decision(i)+'. ')
 return 'Сергей, добрый день! Интересует интерьер и мебель. '+['У меня есть план квартиры. ','Сейчас идёт ремонт. ','Уже живём в квартире. '][phase]+(plan.length?'Планирую обустроить '+plan.map(i=>zones[i]).join(', ')+'. ':'')+detail.join('')+(fabric.size?'В проекте хочу '+[...fabric].map(i=>samples[i][4]).join(', ')+'. ':'')+briefLight()+(explicitPane?'У кровати мне подходит вариант «'+choicesGlass[privacy]+'». ':'')+(hold&&hold.detail.includes(' · ')?'':'С чего начнём?')
}

$('#take').onclick=async function exportBrief(){
 const sheet=$('.flatlay img'),images=all('#checklist img'),empty=!hold&&!picked().length,overview=$('.fold img')
 const extras=!$('#packing').hidden
 const revision=briefRevision
 const result=await exportSpread()
 if(empty){overview.loading='eager';await overview.decode().catch(()=>{})}
 if(fabric.size)await sheet.decode().catch(()=>{})
 await Promise.all([document.fonts.ready,...images.map(i=>i.decode().catch(()=>{}))])
 if(briefRevision!==revision)return exportBrief()
 const snapshot=hold,n=picked().length,h=570+n*228+(extras?220:0)+Math.ceil(fabric.size/2)*68+865
 const {label,image,block,save,g}=writingPaper(h,'#fff9ed','#333d29')
 const ink='#76203d'
 block(0,0,1080,171,'#2d3824')
 label('тут уют',60,110,'italic 500 102px Atelier','#fff7ed')
 label('Моя студия',690,83,'500 53px Atelier','#fff7ed')
 label($('#phase').textContent,690,130,'600 32px M','#f3dbe6')
 g.drawImage(result.shot,60,208,960,651)
 if(result.other){
  g.save()
  g.translate(101,605);g.rotate(-.05)
  g.fillStyle='#fffcf3';g.shadowColor='#210d0799';g.shadowBlur=15;g.shadowOffsetY=9
  g.fillRect(-10,-10,330,231);g.shadowColor='transparent'
  g.drawImage(result.other,0,0,310,211)
  g.restore()
 }
 label(result.caption,60,922,'italic 500 53px Atelier',ink,925)
 label(result.mode.detail,60,982,'630 30px M',undefined,940,36)
 label('У кровати · '+result.glass,60,1036,'530 31px M',ink,940)
 block(60,1060,960,2,'#d7cdb5')
 label('К встрече с Сергеем',60,1138,'500 68px Atelier')
 label($('#tip').textContent,62,1197,'500 30px M',undefined,948,40)
 let y=1260
 picked().forEach((i,j)=>{
  block(60,y,960,2,'#d7cdb5')
  image(images[j],60,y+16,197,196)
  label(spreads[i].time+'   '+spreads[i].title,287,y+59,'500 57px Atelier',ink)
  label(decision(i),287,y+113,'620 30px M',ink,728)
  label(instruction(i),287,y+161,'480 30px M',undefined,728,38)
  y+=228
 })
 if(extras){
  essentials[phase].forEach((item,i)=>{
   g.lineWidth=2;g.strokeStyle=ink
   g.strokeRect(63,y+15,28,28)
   if(doneByStep[phase].has(i)){
    g.beginPath();g.moveTo(69,y+24);g.lineTo(78,y+37);g.lineTo(99,y+5);g.lineWidth=4;g.stroke()
   }
   label(item,117,y+42,'520 32px M')
   y+=67
  })
  y+=19
 }
 ;[...fabric].forEach((i,j)=>{
  const x=60+(j%2)*480,top=y+Math.floor(j/2)*68
  block(x,top+8,45,43,['#791e30','#8c6047','#657042','#cbc7b9'][i])
  if(sheet.naturalWidth){
   const t=sheet.naturalWidth
   g.drawImage(sheet,(cuts[i][0]-.08)*t,(cuts[i][1]-.08)*t,.16*t,.16*t,x,top+6,47,47)
  }
  label(samples[i][0],x+62,top+42,'540 31px M')
 })
 block(60,h-130,960,2,'#d7cdb5')
 label('«Тут Уют» · эскиз для обсуждения',60,h-72,'500 28px M')
 label(tel,668,h-72,'650 33px M',ink)
 save('Тут Уют · Моя студия')
}

const track=$('#walk'),pin=$('#pin'),stage=$('#theatre'),ui=$('.movieUI')
const desk=$('#desk'),leaves=['jacket','rooms','palette','mine']
let leaf='jacket',stepY=1,pinTop=0,wake=0,lastMode=-1
function move(id){
 if(leaf!=='jacket')changeLeaf('jacket',false)
 if(id>0)prepareFilm()
 const y=track.getBoundingClientRect().top+scrollY-pinTop+id*stepY
 scrollTo({top:id===0?y+pinTop:y,behavior:reduced?'instant':'smooth'})
}
function bookAtTop(){
 const y=track.getBoundingClientRect().top+scrollY-pinTop+stepY*4
 return Math.max(0,y)
}
function changeLeaf(name,focus=true){
 if(!leaves.includes(name))return
 const before=leaf
 leaf=name
 all('#tabs button').forEach(el=>press(el,el.dataset.leaf===leaf))
 leaves.forEach(id=>{
  const section=$('#'+id)
  section.hidden=id!==leaf
  section.classList.toggle('openPage',id===leaf)
 })
 desk.dataset.leaf=name
 if(focus){
  const target=bookAtTop()
  if(Math.abs(scrollY-target)>8)scrollTo({top:target,behavior:Math.abs(scrollY-target)<650&&!reduced?'smooth':'instant'})
  if(!reduced&&before!==name){
   const forward=leaves.indexOf(name)>leaves.indexOf(before)
   const vol=$('#'+name)
   vol.animate([{transform:'perspective(1500px) rotateY('+(forward?-10:10)+'deg)',filter:'brightness(.76)',clipPath:forward?'inset(0 0 0 74%)':'inset(0 74% 0 0)'},{transform:'perspective(1500px) rotateY(0)',clipPath:'inset(0 0 0 0)',filter:'brightness(1)'}],{duration:450,easing:'cubic-bezier(.15,.55,.13,1)'})
  }
  $('#tabs [data-leaf="'+name+'"]').focus({preventScroll:true})
 }
 chatPos()
}
function markLights(){
 const vals=intensity.slice()
 const details=namesLight.map((n,i)=>vals[i+1]>.005?n+' '+levelText(vals[i+1]):'').filter(Boolean)
 return {vals,title:lightIndex>=0?settings[lightIndex].title:vals[0]>.4?'Днём со светом':'Мой вечер',
 detail:details.join(' · ')||(vals[0]>.4?'Только дневной свет':'Лампы выключены')}
}
function updateStory(){
 const info=markLights(),pct=Math.round(intensity[1]*100)
 $('#braOut').textContent=pct+'%'
 cinema.classList.toggle('draped',privacy===2)
 const on=pct>0
 press($('#atPillow'),on)
 $('#atPillow span').textContent=on?'Погасить бра':'Включить бра'
 $('#atPillow').disabled=failures.has(40+privacy)
 $('#bra').setAttribute('aria-valuetext',pct+' процентов')
 $('#bra').value=pct;$('#bra').style.setProperty('--beam',pct+'%')
 $('#seeThrough').textContent=privacy===1&&!pct?'Рифление размывает контуры. Зажгите бра и посмотрите, как изменится стекло.':privacy===2&&!pct?'Прямого света у кровати нет. Включите бра и посмотрите на ткань.':detailGlass[privacy]
 all('[data-pane]').forEach((el,i)=>press(el,i===privacy))
 $('#printCaption').textContent=viewAngle===0?'У стола · эскиз':'Вид от кровати · эскиз'
 $('#listedLights').textContent=info.detail
 $('#listedGlass').textContent=choicesGlass[privacy]
 const read=pct>0&&intensity[0]<.35
 const lead=read?'У книги горит бра. ':intensity[0]>.35?'Комната в дневном свете. ':intensity[3]>.005?'У кровати горит ночник. ':'У стола погасили бра. '
 $('#dedication').textContent=lead+['Из спальни видно, что происходит за столом.','Рифление смягчает очертания предметов за стеклом.','Штора отделяет спальное место от стола.'][privacy]
 $('#mySwatch').replaceChildren()
 const list=fabric.size?[...fabric]:[0,1,2,3]
 for(const i of list){
  const chip=make('i')
  chip.title=samples[i][0];chip.style.backgroundPosition=cuts[i].map(n=>(n-.08)/.84*100+'%').join(' ')
  $('#mySwatch').append(chip)
 }
 $('#mySwatch').setAttribute('aria-label',list.map(n=>samples[n][0]).join(', '))
 $('#moreRoom').textContent=chosen.size?'Мои комнаты ('+chosen.size+') →':'Листать комнаты →'
}
// Follow wheel and touch input with a bounded camera velocity. The document
// itself scrolls natively. Deep links, book jumps and reduced motion stay direct.
let lastTick=0
function cameraProgress(goal,time){
 const dt=lastTick?Math.min(34,Math.max(1,time-lastTick)):16
 lastTick=time
 if(reduced||goal<=.86||goal>=3.06||lastMode<0)return goal
 const here=Math.max(.86,Math.min(3.06,locationOnPath))
 const delta=goal-here
 if(Math.abs(delta)<.0006)return goal
 const cap=dt*(((here<1.28&&delta>0)||(here>2.42&&delta<0)) ? .0028 : .00104)
 const shift=Math.min(cap,Math.abs(delta)*(1-Math.exp(-dt/66)))
 trackFrame()
 return here+Math.sign(delta)*shift
}
function travelCurve(p){
 const x=clamp((p-1.31)/1.07),r=.13
 const end=Math.min(x,1-x)
 const y=(end<r?end*end/(2*r):end-r*.5)/(1-r)
 return x<=.5?y:1-y
}

function redraw(time){
 wake=0
 const r=track.getBoundingClientRect()
 const goal=clamp((pinTop-r.top)/(stepY*4))*4
 const p=cameraProgress(goal,time)
 const W=stage.clientWidth,H=stage.clientHeight
 locationOnPath=p
 if(r.top<innerHeight*1.52)prepareFilm()

 if(p<=.03||p>=3.99)stopFlight()
 if(p===4&&lastMode===4&&stage.style.visibility==='hidden'){showCard();return}
 const enter=reduced?+(p>.45):ease(p,.04,.86)
 const exit=reduced?+(p>3.51):ease(p,3.04,3.92)
 const pan=quietNetwork?+(p>1.91):travelCurve(p)
 flightPos=pan*40
 const mode=p<.43?0:p<1.88?1:p<3.51?2:p>3.97?4:3
 const focus=mode!==lastMode
 lastMode=mode
 const bookShot=leaf==='jacket'
 const imageOpacity=reduced?enter:ease(p,.24,.31)
 const reveal=reduced?enter:ease(p,.207,.688)
 stage.style.clipPath=reveal===1?'none':'inset(0 0 0 '+(100-100*reveal)+'%)'
 stage.style.setProperty('--divide',100-100*reveal+'%')
 stage.classList.toggle('cutting',reveal>0&&reveal<1)
 shade.style.opacity=reduced?(1-enter):1-ease(p,.665,.72)
 shade.inert=mode!==0
 const scale=reduced?1:1+enter*1.37
 $('.modelStage').style.transform='scale('+scale+')'
 for(const el of [$('.overleaf'),$('.lights'),$('#enlarge'),$('.modelStage figcaption')]){
  el.style.opacity=1-ease(enter,0,.4)
  el.style.transform=reduced?'none':'translateY('+(-37*enter)+'px)'
 }
 desk.style.transform='translate3d(0,'+((p-4)*stepY)+'px,0)'
 desk.style.opacity=ease(p,2.88,3.33)
 desk.inert=p<3.49
 desk.style.visibility=p<2.8?'hidden':'visible'
 stage.style.visibility=p>.055&&p<3.98?'visible':'hidden'
 stage.style.opacity=imageOpacity*(1-ease(p,3.89,3.98))
 ui.style.opacity=ease(enter,.72,1)*(1-ease(p,2.96,3.31))
 ui.inert=mode===0||mode>=3
 if(p>.03&&p<3.99){
  const readAlpha=1-ease(p,1.31,1.68)
  const bedAlpha=ease(p,2.01,2.33)
  // Keep the opposite caption rasterized under a sub-pixel alpha while in
  // the theatre, so text shadows and the switch don't first paint mid-turn.
  const layerAlpha=value=>!reduced&&p>.7&&p<3.31?Math.max(.001,value):value
  const place=(el,on,pos)=>{
   el.inert=on<.45;el.style.opacity=layerAlpha(on)
   el.style.transform=reduced?'none':'translateX('+pos*(1-on)+'px)'
  }
  place($('#readHere'),readAlpha,-85);place($('#bedHere'),bedAlpha,85)
  $('#reel').style.setProperty('--seen',clamp(p/3.76)*100+'%')
  if(focus)all('#reel button').forEach((b,i)=>press(b,mode===i))
  let target=pan<1?Math.round(pan*40):40+privacy
  if(p>3.18&&viewAngle===0)target=0
  showFrame(target)
  const portrait=W/H<.93
  const glide=reduced?0:ease(p,1.3,1.78)*(1-ease(p,1.95,2.38))
  const top=0,baseH=portrait?H*(.636+.327*glide):H
  let rect={top:0,left:0,width:W,height:baseH}
  if(exit>0&&bookShot)rect=$('#printFrame').getBoundingClientRect()
  const z=exit>0&&bookShot?exit:0
  const g=cinema.style
  g.width=mix(W,rect.width,z)+'px'
  g.height=mix(baseH,rect.height,z)+'px'
  g.left=rect.left*z+'px';g.top=mix(top,rect.top,z)+'px'
  g.setProperty('--sx',(reduced?1:1+(1-enter)*.165))
  g.setProperty('--sy',(reduced?1:1+(1-enter)*.165))

  g.setProperty('--edge',mix(.7,1,exit))
  $('#theatre').style.backgroundColor='rgba(28,15,17,'+(1-exit)+')'
  const handover=portrait?0:ease(p,1.58,2.1)
  $('.cinemaShade').style.opacity=(1-exit)*(1-handover)
  $('.bedShade').style.opacity=(1-exit)*handover
  const switchKey=$('#atPillow')
  const srcW=Math.max(baseH/.68,W),srcH=srcW*.68
  const side=portrait?(.357*srcW-W*.133)/Math.max(1,srcW-W):.91
  const sidePan=portrait?Math.max(.45,Math.min(.57,side)):.91
  const framing=mix(portrait?54:15,sidePan*100,pan)
  g.setProperty('--side',mix(framing,70,portrait&&privacy===2?ease(p,2.12,2.37):0)+'%')
  const x=srcW*.359-(srcW-W)*sidePan
  const y=srcH*.181-(srcH-baseH)*.5
  switchKey.style.left=Math.max(W*.04,x-(portrait?27:33))+'px'
  switchKey.style.top=Math.max((portrait?.107:.135)*H,y+23)+'px'
  switchKey.style.opacity=layerAlpha(bedAlpha)
  switchKey.inert=bedAlpha<.7
  cinema.classList.toggle('bedside',p>1.84)
  cinema.classList.toggle('portrait',portrait)
  cinema.style.opacity=bookShot?1:1-exit
 }
 if(focus){document.body.classList.toggle('onFilm',mode>0&&mode<3);chatPos()}
}
function trackFrame(){
 if(!wake)wake=requestAnimationFrame(redraw)
}
function measureWalk(){
 const h=stage.offsetHeight
 pinTop=Math.min(0,h-pin.offsetHeight)
 stepY=Math.round(h*(reduced?.65:1))
 pin.style.top=pinTop+'px'
 track.style.height=(pin.offsetHeight+4*stepY)+'px'
 track.dataset.step=stepY
 desk.style.marginTop=(-h)+'px'
 trackFrame()
}
$('#atPillow').onclick=()=>{
 if(!sceneReady)return
 const prev=Math.round(intensity[1]*100)
 if(prev)lastOn[0]=prev
 lightFade=40+privacy
 adjust(0,prev?0:lastOn[0])
 preserve()
}
all('[data-pos]').forEach(el=>el.onclick=()=>move(+el.dataset.pos))
all('[data-leaf]').filter(el=>el.tagName==='BUTTON').forEach(el=>el.onclick=()=>changeLeaf(el.dataset.leaf))
all('[data-room]').forEach(el=>el.onclick=()=>{changeLeaf('rooms');page(+el.dataset.room)})
all('a[href^="#"]').forEach(el=>{
 const id=el.getAttribute('href').slice(1)
 if(leaves.includes(id)||id==='desk'||id==='evening'){
  el.onclick=e=>{
   e.preventDefault()
   if(id==='evening')move(0)
   else changeLeaf(id==='desk'?'jacket':id)
  }
 }
})
function enterAtHash(){
 const name=location.hash.slice(1)
 if(leaves.includes(name)||name==='desk')changeLeaf(name==='desk'?'jacket':name)
 if(name==='book'||name==='bed')move(name==='book'?1.08:2.64)
}
changeLeaf('jacket',false)
measureWalk()
new ResizeObserver(measureWalk).observe(pin)
addEventListener('resize',measureWalk)
addEventListener('scroll',trackFrame,{passive:true})
addEventListener('hashchange',enterAtHash)
document.fonts.ready.then(()=>{measureWalk();enterAtHash()})

// Swipe along the print or a page margin. The room photos retain
// their own, finer-grained page-turn gesture.
let sheetSwipe
const album=$('#volume')
album.addEventListener('pointerdown',e=>{
 if(e.pointerType!=='touch'||!e.isPrimary||e.target.closest('button,a,input,label,.cover'))return
 sheetSwipe={x:e.clientX,y:e.clientY,id:e.pointerId}
})
album.addEventListener('pointercancel',()=>sheetSwipe=null)
album.addEventListener('pointerup',e=>{
 if(!sheetSwipe||e.pointerId!==sheetSwipe.id)return
 const dx=e.clientX-sheetSwipe.x,dy=e.clientY-sheetSwipe.y
 sheetSwipe=null
 const dest=leaves.indexOf(leaf)+Math.sign(-dx)
 if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.8&&leaves[dest])changeLeaf(leaves[dest])
})
refresh()
// The stationary image and lettering are sampled through each cylindrical flute.
{
 const host=$('#glass'),cv=$('#flutes'),ctx=cv.getContext('2d',{alpha:false}),imgs=all('#glass img')
 const plates=imgs.map(()=>make('canvas'))
 let width=0,height=0,dpr=1,cursor=0,armed=false,built=false,frame=0,autoplay
 const draw=()=>{
  frame=0;if(!built)return
  const p=cursor/100,w=cv.width,h=cv.height
  const glass=Math.min(.32*w,Math.max(.15*w,133*dpr)),mid=mix(.88*w,.12*w,p)
  const l=Math.round(mid-glass*.5),r=Math.round(mid+glass*.5)
  host.style.setProperty('--at',mid/w*100+'%')
  ctx.drawImage(plates[1],0,0)
  ctx.drawImage(plates[0],0,0,Math.round(mid),h,0,0,Math.round(mid),h)
  const pitch=Math.round((width>750?15:11)*dpr)
  ctx.save()
  ctx.beginPath();ctx.rect(l,0,r-l,h);ctx.clip()
  for(let base=l;base<r;base+=pitch){
   const image=plates[base<mid?0:1]
   const step=Math.max(1,Math.floor(dpr*1.7))
   for(let j=0;j<pitch;j+=step){
    const u=j/pitch-.5
    const sx=Math.max(0,Math.min(w-step,base+pitch*(.5+u*.44+.23*Math.sin(u*3.14))))
    ctx.drawImage(image,Math.round(sx),0,step,h,base+j,0,step,h)
   }
   const shine=ctx.createLinearGradient(base,0,base+pitch,0)
   ;[[0,'#1d0f0b88'],[.13,'#fff2dc77'],[.24,'#fffffc2b'],[.72,'#e1baac24'],[1,'#0c050657']].forEach(([p,c])=>shine.addColorStop(p,c))
   ctx.fillStyle=shine;ctx.fillRect(base,0,pitch,h)
  }
  ctx.restore()
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(draw)}
 const compose=()=>{
  width=host.clientWidth;height=host.clientHeight
  if(!width||!height)return
  dpr=Math.min(devicePixelRatio,1.65,2160/width)
  cv.width=width*dpr;cv.height=height*dpr
  plates.forEach((plate,i)=>{
   const pic=imgs[i],w=plate.width=cv.width,h=plate.height=cv.height
   const c=plate.getContext('2d',{alpha:false}),k=Math.max(w/pic.naturalWidth,h/pic.naturalHeight)
   c.drawImage(pic,(w-pic.naturalWidth*k)/2,(h-pic.naturalHeight*k)/2,pic.naturalWidth*k,pic.naturalHeight*k)
   c.fillStyle='#19090521';c.fillRect(0,0,w,h)
   const size=Math.min(.277*w,.423*h)
   c.font='500 '+size+'px Atelier'
   c.letterSpacing=-size*.063+'px'
   const first=c.measureText('тут').width
   c.font='italic 500 '+size+'px Atelier'
   const second=c.measureText('уют').width
   const gap=size*.23
   let x=(w-first-second-gap)*.5
   const y=h*(width<760?.375:.46)
   c.shadowColor='#220b0455';c.shadowBlur=22;c.fillStyle='#fff5ea'
   c.fillText('уют',x+first+gap,y)
   c.font='500 '+size+'px Atelier'
   c.fillText('тут',x,y)
  })
  built=true;draw();$('.spread').classList.add('readyGlass')
 }
 $('#view').style.pointerEvents='none'
 host.style.cursor='ew-resize'
 let swiping=false
 host.addEventListener('pointerdown',e=>{e.preventDefault();$('#view').focus({preventScroll:true});stop?.();armed=true;autoplay?.();swiping=true;moveGlass(e);$('#view').setPointerCapture(e.pointerId)})
 function moveGlass(e){const rect=host.getBoundingClientRect();reveal(clamp((.88-(e.clientX-rect.left)/rect.width)/.76)*100)}
 host.addEventListener('pointermove',e=>{if(swiping)moveGlass(e)})
 $('#view').addEventListener('lostpointercapture',()=>swiping=false)
 $('#view').addEventListener('glassmove',e=>{cursor=e.detail;queue()})
 $('.spread').addEventListener('pointerdown',()=>{armed=true;autoplay?.()})
 $('.spread').addEventListener('keydown',()=>{armed=true;autoplay?.()})
 Promise.all([document.fonts.load('500 120px Atelier','тут'),document.fonts.load('italic 500 120px Atelier','уют'),...imgs.map(i=>i.decode())]).then(()=>{
  compose();new ResizeObserver(compose).observe(host)
  if(!reduced&&!armed)autoplay=transition(2.45,t=>{cursor=.96*(1-t)*100;draw()})
 }).catch(()=>{cv.hidden=true})
}
