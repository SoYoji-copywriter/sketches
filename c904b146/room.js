import * as T from './three.module.min.js'
import {point} from './railway.js'
const {cos,sin,PI}=Math

async function loadRoom(){
 const res=await fetch('./img/room.gz')
 if(!res.ok)throw Error('Room '+res.status)
 const data=await res.arrayBuffer()
 const raw=new Uint8Array(data,0,2)[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data
 const [vCount,iCount]=new Uint32Array(raw,0,2)
 const rawData=new Uint16Array(raw,8,vCount*5)
 const pos=new Float32Array(vCount*3),uv=new Float32Array(vCount*2)
 for(let i=0;i<vCount;i++){
   for(let j=0;j<3;j++)pos[i*3+j]=rawData[i*5+j]*6/65535-3
   uv[i*2]=rawData[i*5+3]/65535;uv[i*2+1]=rawData[i*5+4]/65535
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(pos,3))
 geom.setAttribute('uv',new T.BufferAttribute(uv,2))
 geom.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(8+vCount*10),0,iCount),1))
 return geom
}
function trainCar(engine){
 const root=new T.Group()
 const red=0xf44321,gold=0xf6a827,cream=0xffefb4,blue=0x2353ae,coal=0x1d2541,jade=0x008164
 const wheels=[]
 function add(geo,c,x,y,z,rot){
   const mat=new T.MeshPhongMaterial({color:c,shininess:27,specular:0x282625})
   const o=new T.Mesh(geo,mat)
   root.add(o);o.position.set(x,y,z)
   if(rot)o.rotation.set(...rot)
   return o
 }
 function box(c,x,y,z,w,d,h){return add(new T.BoxGeometry(w,d,h),c,x,y,z)}
 function pipe(c,x,y,z,w,h,top=w,a=PI/2,b=0){return add(new T.CylinderGeometry(top,w,h,22),c,x,y,z,[a,0,b])}
 function oval(c,x,y,z,w,d,h){
  const m=add(new T.SphereGeometry(1,18,14),c,x,y,z)
  m.scale.set(w,d,h);return m
 }
 box(red,0,0,.108,.328,.151,.06)
 for(let x of [-.102,.102])for(let s of [-1,1]){
  pipe(coal,x,.079*s,.062,.066,.029,.066,0)
  pipe(red,x,.101*s,.062,.048,.022,.048,0)
  pipe(gold,x,.118*s,.062,.019,.016,.019,0)
  wheels.push(box(cream,x,.12*s,.062,.082,.009,.009))
 }
 if(engine){
  box(red,-.095,0,.231,.151,.159,.228)
  for(const s of [-1,1])box(coal,-.102,.08*s,.249,.086,.011,.085)
  box(blue,-.1,0,.353,.197,.206,.038)
  pipe(jade,.069,0,.209,.081,.178,.081,0,-PI/2)
  pipe(gold,.167,0,.209,.065,.028,.065,0,-PI/2)
  oval(cream,.187,0,.209,.022,.053,.053).material.emissive.set(0xffc858)
  pipe(red,.107,0,.313,.031,.083,.045)
  pipe(coal,.107,0,.367,.053,.034)
  oval(gold,.012,0,.293,.038,.038,.051)
 }else{
  box(gold,0,0,.163,.325,.167,.138)
  for(let x of [-.106,0,.106])for(let s of [-1,1])box(red,x,.083*s,.165,.062,.017,.087)
  oval(gold,-.006,0,.248,.127,.097,.083)
  oval(gold,.064,0,.328,.075,.069,.076)
  for(let s of [-1,1]){
   oval(coal,.098,.054*s,.335,.014,.014,.014)
   oval(cream,-.014,.078*s,.264,.063,.029,.04)
  }
  oval(red,.138,0,.308,.05,.05,.023)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(.5,.26),new T.ShaderMaterial({
  transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 p;void main(){gl_FragColor=vec4(.05,.025,.02,.57*(1.-smoothstep(.0,.51,length(p-.5))));}'
 }))
 shade.position.z=-.064;root.add(shade)
 return {root,wheels}
}
export async function build(el){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!gl||!('DecompressionStream' in window))return
 const r=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,39)
 const maps=new T.TextureLoader()
 const [geom,blue]=await Promise.all([loadRoom(),maps.loadAsync('img/indigo.webp')])
 function prepare(tex){
  tex.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
  tex.generateMipmaps=true
 }
 prepare(blue)
 const uniform={blue:{value:blue},gold:{value:blue},sun:{value:0}}
 let morning
 render.day=()=>morning??=maps.loadAsync('img/milk.webp').then(tex=>{
   prepare(tex);uniform.gold.value=tex
 })
 const room=new T.Mesh(geom,new T.ShaderMaterial({uniforms:uniform,side:T.DoubleSide,
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D gold,blue;uniform float sun;varying vec2 p;void main(){vec3 c=mix(texture2D(blue,p).rgb,texture2D(gold,p).rgb,sun); gl_FragColor=vec4(c,1.);}'
 }))
 scene.add(room)
 const key=new T.DirectionalLight(0xffecc5,2.1),ambient=new T.HemisphereLight(0xfff9c8,0xacc5ff,1.61)
 key.position.set(-1.6,-1.7,3)
 scene.add(key,ambient)
 const cars=[trainCar(true),trainCar(false)]
 for(const car of cars)scene.add(car.root)
 const link=new T.Mesh(new T.BoxGeometry(.172,.028,.031),new T.MeshBasicMaterial({color:0x653c27}))
 scene.add(link)
 const puffs=Array.from({length:6},()=>{
  const ball=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xfff4da}))
  scene.add(ball);return ball
 })
 let W,H
 function render({w,h,dpr=1,yaw=-.597,pitch=.494,span=5.16,x=0,y=0,z=1.16,sun=0,s=4.46,burst=0}){
   const ww=Math.round(w*dpr),hh=Math.round(h*dpr)
   if(W!==ww||H!==hh){W=ww;H=hh;r.setSize(ww,hh,false)}
   camera.left=-span/2;camera.right=span/2
   camera.top=span*h/w/2;camera.bottom=-camera.top
   camera.up.set(0,0,1)
   camera.position.set(x+sin(yaw)*cos(pitch)*9,y-cos(yaw)*cos(pitch)*9,z+sin(pitch)*9)
   camera.lookAt(x,y,z);camera.updateProjectionMatrix()
   uniform.sun.value=sun;ambient.intensity=1.25+.77*sun
   const pair=[point(s),point(s-.397)]
   for(let i=0;i<2;i++){
    const p=pair[i]
    cars[i].root.position.set(p.x,p.y,.094)
    cars[i].root.rotation.z=p.a
    for(const wheel of cars[i].wheels)wheel.rotation.y=s/.066
   }
   link.position.set((pair[0].x+pair[1].x)/2,(pair[0].y+pair[1].y)/2,.19)
   link.rotation.z=Math.atan2(pair[0].y-pair[1].y,pair[0].x-pair[1].x)
   for(let i=0;i<puffs.length;i++){
    const t=(s*1.76+i/puffs.length)%1
    const a=point(s-.16*t)
    const p=puffs[i];p.position.set(a.x+.105*cos(a.a)-t*t*.085,a.y+.105*sin(a.a),.48+t*(.26+burst*.15))
    p.scale.setScalar(.018+t*.04);p.material.opacity=.86*(1-t)
   }
   r.render(scene,camera)
 }
 canvas.addEventListener('webglcontextlost',()=>{el.classList.remove('live');canvas.remove()})
 el.append(canvas);return render
}
