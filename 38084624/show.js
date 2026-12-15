function props({T,scene,info}){
const group=new T.Group();scene.add(group)
const make=(geometry,material,x,y,z,parent=group)=>{
 const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj
}
const box=(x,y,z,w,h,d,m,parent)=>make(new T.BoxGeometry(w,h,d),m,x,y,z,parent)
const cyl=(x,y,z,r,h,m,parent)=>make(new T.CylinderGeometry(r,r,h,40),m,x,y,z,parent)
const mat=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
const wood=mat(0x935d3d),edge=mat(0x67432a),black=mat(0x211c19),inside=mat(0xb3895e),brass=mat(0xc4935a,.23,.88),chrome=mat(0xdcc8ab,.12,.95),sink=mat(0x35312e,.3,.45),stone=mat(0xf0e9d8,.33)
let seed=17
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const bend=new T.CurvePath(),v=(y,z)=>new T.Vector3(-.72,y,z)
bend.add(new T.LineCurve3(v(1.03,-.456),v(1.421,-.456)))
bend.add(new T.CubicBezierCurve3(v(1.421,-.456),v(1.75,-.456),v(1.75,-.038),v(1.421,-.038)))
make(new T.TubeGeometry(bend,64,.021,18),chrome,0,0,0)
cyl(-.72,1.136,-.456,.038,.2,brass);cyl(-.72,1.395,-.038,.029,.085,chrome)
cyl(-.648,1.181,-.456,.011,.148,chrome)
box(-.68,1.122,-.456,.08,.019,.02,chrome)
// Turned ceramics and fruit
function lathe(x,z,points,m){
 return make(new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),52),m,x,1.036,z)
}
const pottery=mat(0x48342a),cream=mat(0xffefd7)
lathe(.85,-.26,[[.001,0],[.112,0],[.153,.14],[.145,.23],[.067,.31],[.05,.41],[.039,.41],[.04,.30]],pottery)
for(let j=0;j<5;j++){
 const x=.85+rand()*.53-.25,y=1.67+rand()*.34,z=-.26+rand()*.32-.16
 const branch=new T.QuadraticBezierCurve3(new T.Vector3(.85,1.34,-.26),new T.Vector3(.84,1.58,-.26),new T.Vector3(x,y,z))
 make(new T.TubeGeometry(branch,10,.003,6),edge,0,0,0)
 for(let i=0;i<9;i++){
 const pos=branch.getPoint(.31+i*.086),ang=i*2.39
 const leaf=make(new T.SphereGeometry(1,10,6),mat(i%2?0x61714a:0x39462c),pos.x+.047*Math.cos(ang),pos.y+.038,pos.z+.047*Math.sin(ang))
 leaf.scale.set(.026,.085,.008);leaf.rotation.order='YXZ';leaf.rotation.y=1.57-ang;leaf.rotation.x=.96
 }}

box(-.67,1.043,.01,.88,.014,.65,chrome)
box(-.67,1.052,.01,.82,.014,.59,black)
cyl(-.67,1.062,.01,.057,.006,sink)
group.scale.setScalar(.68)
return {late(){
 const island=info().kit?.children.find(x=>Math.abs(x.rotation.y-Math.PI)<.001&&Math.abs(x.position.z-2.658)<.01)
 group.visible=!!island
 if(island)group.position.set(island.position.x-.9,.89-.68*1.036,island.position.z-.45)
}}
}
const story=$('story'),stage=$('stage'),island=$('island')
let progress=0,scheduled=false,spin=0,roomT=0
function roomCamera(){
 if(!roomApi)return
 const compact=innerWidth<800
 roomApi.blend({target:[plans[3][2][0]/200+.3,.84,2.28],az:.29,el:.26,d:compact?1.9:1.55,fov:35},{at:'mid',ty:1.05,az:compact?.23:.37,eyeY:1.62,zm:compact?.64:.84,fov:42},reduced.matches?1:roomT)
}
function renderStory(){
 scheduled=false
 const r=story.getBoundingClientRect()
 const t=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-stage.offsetHeight)))
 const ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
 progress=t
 const chapter=t<.18?0:t<.42?1:2
 if(stage.dataset.step!==String(chapter))stage.dataset.step=chapter
 const move=ramp(.36,.51)-ramp(.59,.7),transform=ramp(.59,.73),cross=ramp(.665,.76)
 stage.style.setProperty('--shift',move)
 const state={angle:-.55+ramp(0,.24)*.84-ramp(.34,.58)*.71+spin,open:ramp(.14,.28)-ramp(.34,.43),lift:1.75+2.85*(ramp(.06,.27)-ramp(.33,.51)),color:colors[choice]}
 if(reduced.matches)Object.assign(state,{angle:-.42,open:chapter===1?1:0,lift:chapter===1?4:2})
 window.islandState=state
 island.style.scale=1+(reduced.matches?0:transform*.82)
 island.style.opacity=cross===1?0:1
 const cut=reduced.matches?+(cross>=.5):cross*cross*(3-2*cross)
 $('space').style.opacity=cut>0?1:0
 $('space').style.clipPath='inset('+(100*(1-cut))+'% 0 0 0)'
 $('space').style.setProperty('--cut',100*(1-cut)+'%')
 $('space').classList.toggle('live',cross>.7)
 $('space').inert=cross<.7
 document.querySelectorAll('.chapter').forEach((el,i)=>el.inert=chapter!==i||t>.63)
 const opacity=ramp(.88,.95)
 for(const el of document.querySelectorAll('.roomTitle,.roomTools'))el.style.opacity=opacity
 document.querySelector('.third').style.opacity=chapter===2?1-ramp(.58,.65):0
 document.querySelector('.bigword').style.opacity=1-transform
 if(!window.paintIsland){
 const src='img/view'+(chapter===1?3:choice===3?4:choice)+'.webp'
 if($('poster').getAttribute('src')!==src)$('poster').src=src
 }
 if(r.bottom>=0&&r.top<innerHeight&&cross<1)window.paintIsland?.()
 const k=ramp(.68,.95)
 if(roomT!==k){roomT=k;roomCamera()}
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(renderStory)}}
window.scheduleStory=schedule
const sections=['works','calc','result']
if(!reduced.matches){
 const showSection=new IntersectionObserver(items=>{
 for(const item of items)if(item.isIntersecting){
 const heading=item.target.querySelector('h2')
 heading.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(15px)'},{clipPath:'inset(0)',transform:'none'}],{duration:570,easing:'cubic-bezier(.15,.6,.35,1)'})
 showSection.unobserve(item.target)
 }
 },{threshold:.05})
 sections.forEach(id=>showSection.observe($(id)))
}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{schedule();roomCamera();photograph()})
window.trackRoom=roomCamera
let start
island.onpointerdown=e=>{island.setPointerCapture(e.pointerId);start=e.clientX}
island.onpointermove=e=>{if(start!=null){spin=Math.max(-.8,Math.min(.8,spin+(e.clientX-start)*.006));start=e.clientX;schedule()}}
island.onpointerup=island.onpointercancel=()=>{start=null;spin=0;schedule()}
$('goNext').onclick=()=>scrollTo(0,story.offsetTop+(story.offsetHeight-stage.offsetHeight)*(progress<.18?.28:.535))
renderStory()
if(location.protocol!=='file:')import('./island.js').catch(()=>{})
const fallback=which=>{
 if(which==='room'){
 $('space').classList.add('still');$('roomCanvas').hidden=true
 $('roomOpen').hidden=true;document.querySelector('.roomTools .lamp').hidden=true
 }else{
 kitchen=null;$('designCanvas').hidden=true;document.querySelector('.controls').hidden=true;drawPlan()
 }
}
async function loadModel(which){
 try{
 const {mount}=await import('./kitchen3d.js')
 const api=await mount($(which+'Canvas'),{extra:props,wheel:'never',maxDpr:innerWidth<800?1.55:1.3,taps:false,fitPortrait:which==='room'?false:undefined,onFail:()=>fallback(which)})
 if(!api)throw Error('WebGL unavailable')
 if(which==='room'){
 roomApi=api;api.set(config(3),true);api.night(night);api.open(roomOpen);roomCamera()
 }else{
 kitchen=api;api.set(config(),true);api.night(night);api.open(doors);api.view(planView?'top':'corner',true);drawPlan();photograph()
 }
 $(which+'Canvas').classList.add('started')
 }catch(e){fallback(which)}
}
function preload(id,which){
 const observer=new IntersectionObserver(entries=>{
 if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadModel(which)}
 },{rootMargin:'1400px 0px'})
 observer.observe($(id))
}
preload('room','room');preload('calc','design')
