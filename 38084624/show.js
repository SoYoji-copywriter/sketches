const story=$('story'),stage=$('stage'),island=$('island')
const colors=['#a0613c','#623821','#849374'],names=['Дуб','Орех','Шалфей']
let choice=0,progress=0,scheduled=false,spin=0
function renderStory(){
 scheduled=false
 const r=story.getBoundingClientRect()
 const t=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-stage.offsetHeight)))
 const ramp=(a,b)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
 progress=t
 const chapter=t<.29?0:t<.68?1:2
 if(stage.dataset.step!==String(chapter))stage.dataset.step=chapter
 const move=ramp(.57,.84)
 stage.style.setProperty('--shift',move)
 stage.style.setProperty('--mood',ramp(.18,.37)-ramp(.56,.79))
 const state={angle:-.55+ramp(0,.39)*.84-ramp(.56,.92)*.71+spin,open:ramp(.23,.44)-ramp(.55,.72),lift:1.75+2.85*(ramp(.1,.45)-ramp(.53,.8)),color:colors[choice]}
 if(reduced.matches)Object.assign(state,{angle:-.42,open:chapter===1?1:0,lift:chapter===1?4:2})
 window.islandState=state
 if(!window.paintIsland){
 const src='img/view'+(chapter===1?3:choice)+'.webp'
 if($('poster').getAttribute('src')!==src)$('poster').src=src
 }
 if(r.bottom>=0&&r.top<innerHeight)window.paintIsland?.()
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(renderStory)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule)
function pick(i){
 choice=i
 $("finishView").src="img/view"+i+".webp"
 document.querySelectorAll('[data-tone]').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.tone===i)))
 document.querySelectorAll('.toneName').forEach(x=>x.textContent=names[i])
 document.documentElement.style.setProperty('--finish',['#ede1cf','#e4d7cc','#dce3d6'][i])
 calculate();renderStory()
}
document.querySelectorAll('[data-tone]').forEach(x=>x.onclick=()=>pick(+x.dataset.tone))
$('options').addEventListener('input',()=>{$('estimate').textContent=$('cost').textContent})
let start
island.onpointerdown=e=>{island.setPointerCapture(e.pointerId);start=e.clientX}
island.onpointermove=e=>{if(start!=null){spin=Math.max(-.8,Math.min(.8,spin+(e.clientX-start)*.006));start=e.clientX;schedule()}}
island.onpointerup=island.onpointercancel=()=>{start=null;spin=0;schedule()}
$('goNext').onclick=()=>scrollTo(0,story.offsetTop+(story.offsetHeight-stage.offsetHeight)*(progress<.29?.46:.93))
pick(0)
if(location.protocol!=='file:')import('./island.js').catch(()=>{})
