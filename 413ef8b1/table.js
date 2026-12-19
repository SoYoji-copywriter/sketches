import * as T from './three.module.min.js'
import {design,surface,mix,clamp,sample} from './surface.js'

const vert='varying vec3 world,norm;void main(){world=(modelMatrix*vec4(position,1.)).xyz;norm=normal;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}'
const shared='varying vec3 world,norm;uniform vec2 size;uniform sampler2D topMap;uniform float glint;'
const floorFS=shared+`
float rect(vec2 p,vec2 s){
 vec2 a=abs(p)-s;
 return length(max(a,0.))+min(max(a.x,a.y),0.);
}
void main(){
 vec2 x=world.xz;
 float angle=dot(x,vec2(.73,.65));
 float beam=smoothstep(-1.85,-.37,angle)-smoothstep(.42,.86,angle);
 float rim=smoothstep(.86,1.,angle)-smoothstep(1.37,1.61,angle);
 float day=.84+beam*.118+rim*.09-.058*min(length(x),3.)-.035*clamp(x.y,-2.,2.);
 vec3 tint=vec3(1.,.967,.903);
 vec3 c=tint*day;
 float d=rect(x+vec2(.29,-.23),size*.52);
 c*=.555+.445*smoothstep(-.32,.42,d);
 c*=.77+.23*smoothstep(-.36,.63,rect(x,size*.49));
 vec2 feet=vec2(abs(x.x)-size.x*.344,x.y);
 c*=.71+.29*smoothstep(-.064,.206,rect(feet,vec2(.05,size.y*.411)));
 c*=.4+.6*smoothstep(.0,.032,rect(feet,vec2(.051,size.y*.40)));
 c*=.81+.19*smoothstep(.0,.14,rect(vec2(abs(x.x+.077)-size.x*.344,x.y-.063),vec2(.063,size.y*.42)));
 c+=(fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
 gl_FragColor=vec4(clamp(c,.0,1.),1.);
}
`
const materialFS=shared+`
uniform float metal;
float band(float x,float a,float b,float w){
 return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));
}
void main(){
 vec3 n=normalize(norm);
 vec3 v=normalize(cameraPosition-world);
 vec3 r=reflect(-v,n);
 float fresnel=pow(1.-max(.0,dot(n,v)),3.);
 float day=dot(world,vec3(.87,0.,.49))+.08*glint;
 float light=band(day,-.56,.37,.14)+.73*band(day,.5,.94,.13);
 float side=abs(n.x),up=max(0.,n.y);
 vec2 p=world.xz/size+.5;
 float rim=clamp(1.-up,.0,1.);
 p+=rim*(.76-world.y)*vec2(.27*sign(-n.x),.39*sign(-n.z))*abs(n.xz)/size;
 vec3 pigment=texture2D(topMap,vec2(p.x,1.-p.y)).rgb;
 vec3 base=pigment*(.58+.44*light+.055*glint);
 base*=.53+.47*up+.15*side;
 float stripe=dot(r,vec3(.82,.0,.58))+.12*glint;
 float edge=band(stripe,.52,.78,.045)+.82*band(stripe,.82,.99,.035);
 float loose=band(stripe,-.85,-.23,.22);
 float pane=band(r.z-.19*r.x,-.84,-.37,.024);
 vec3 sky=vec3(.97,.98,1.)*(edge*(.22+.78*pane)+.16*loose);
 float lip=pow(1.-abs(n.y-.65),9.);
 float box=dot(r,vec3(-.44,0.,-.90))+.12*glint;
 float reflection=band(box,.32,.49,.012)+.54*band(box,.511,.571,.011);
 reflection*=band(r.x-r.z*.3,.05,.62,.085);
 vec3 c=base+sky*(.16+.32*fresnel)+vec3(.86,.95,1.)*(.029+fresnel*.14+lip*.22);
 c+=vec3(.86,.95,1.)*reflection*(.22+fresnel*.15);
 c+=vec3(.93,.88,.79)*(.042+.041*glint)*band(day,.17,.415,.13)*up;
 if(metal>.5){
   float glow=pow(max(.0,dot(r,normalize(vec3(.4,.6,-.85)))),4.);
   c=vec3(.063,.061,.059)+(.09*light+.04)*(.32+.45*side+.94*up)+
      sky*.096+glow*.23+lip*.083+.04*fresnel;
   c*=.53+.47*smoothstep(.0,.20,world.y);
   c*=.64+.36*(1.-smoothstep(.48,.72,world.y));
 }
 gl_FragColor=vec4(c,1.);
}
`

// Round the arrises in object coordinates, retaining the flat faces between bevels.
function block(a,b,c,r){
 const mesh=new T.BoxGeometry(a,b,c,8,8,8)
 const {position,normal}=mesh.attributes
 const p=new T.Vector3(),o=new T.Vector3(),vec=new T.Vector3()
 const max=new T.Vector3(a,b,c).multiplyScalar(.5)
 const min=max.clone().negate()
 for(let i=0;i<position.count;i++){
   p.fromBufferAttribute(position,i)
   for(let axis of ['x','y','z']){
     let d=max[axis],f=p[axis]/d
     p[axis]=Math.sign(f)*(Math.abs(f)>.16?d-r*(1-Math.abs(f))*1.97:0)
   }
   o.copy(p).clamp(min.clone().addScalar(r),max.clone().addScalar(-r))
   vec.subVectors(p,o).normalize()
   p.copy(o).addScaledVector(vec,r)
   position.setXYZ(i,p.x,p.y,p.z);normal.setXYZ(i,vec.x,vec.y,vec.z)
 }
 return mesh
}
export function cameraFrame(width,height,progress,a,e,zoom=1){
 const l=design.length*.01,b=design.width*.01
 const ar=width/height
 const f=clamp((ar-.55)/.88)
 const tilt=mix(mix(-1.29,-.445,f),a,progress),rise=mix(1.28,e,progress)
 const ang=new T.Vector3(Math.sin(tilt)*Math.cos(rise),Math.sin(rise),Math.cos(tilt)*Math.cos(rise))
 const pos=new T.Vector3(-l*.035,.76,clamp(sample(design.line,.465)-.5,-.083,.061)*b).lerp(new T.Vector3(0,.395+.333*Math.pow(Math.sin(e),8),0),progress)
 const right=new T.Vector3(Math.cos(tilt),0,-Math.sin(tilt))
 const up=new T.Vector3().crossVectors(ang,right)
 const tan=.31
 let dist=0
 for(const x of [-l/2,l/2])for(const z of [-b/2,b/2])for(const y of [0,.76]){
  let v=new T.Vector3(x,y,z).sub(pos)
  let pad=zoom*(ar>.92?.835:.91)
  dist=Math.max(dist,v.dot(ang)+Math.max(Math.abs(v.dot(right))/(ar*pad),Math.abs(v.dot(up))/(.78*zoom))/tan)
 }
 const detail=Math.min(b*mix(.595,.455,f)*Math.min(1,1.6/ar),l*.575/Math.max(ar,1))
 const radius=Math.exp(mix(Math.log(detail*.56/tan),Math.log(dist),progress))
 return {pos,ang,right,up,radius,tan}
}
export function stage(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.03,66)
 scene.background=new T.Color(0xd5cabc)
 const view=document.createElement('canvas')
 let renderer
 try {
   const gl=view.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'})
   if(gl)renderer=new T.WebGLRenderer({canvas:view,context:gl,alpha:false,antialias:true,preserveDrawingBuffer:true})
 }catch{}
 const texture=new T.CanvasTexture(surface);texture.anisotropy=renderer?Math.min(4,renderer.capabilities.getMaxAnisotropy()):1
 const common={topMap:{value:texture},size:{value:new T.Vector2()},glint:{value:0}}
 function material(fs,metal=0){return new T.ShaderMaterial({vertexShader:vert,fragmentShader:fs,uniforms:{...common,metal:{value:metal}}})}
 const floor=new T.Mesh(new T.PlaneGeometry(90,90),material(floorFS))
 floor.rotation.x=-Math.PI*.5;scene.add(floor)
 const steel=material(materialFS,1),slab=material(materialFS)
 const furniture=new T.Group();scene.add(furniture)
 let parts=[]
 function rebuild(){
   const l=design.length*.01,b=design.width*.01
   common.size.value.set(l,b)
   for(const node of furniture.children)node.geometry.dispose()
   furniture.clear()
   parts=[]
   function part(mat,x,y,z,w,h,d,r=.004){
    parts.push({x,y,z,w,h,d,mat})
    if(!renderer)return
    const box=new T.Mesh(block(w,h,d,r),mat)
    box.position.set(x,y,z);furniture.add(box)
   }
   for(let s of [-1,1]){
     let x=l*s*.344
     part(steel,x,.018,0,.098,.036,b*.8)
     part(steel,x,.68,0,.099,.034,b*.846)
     for(let t of [-1,1])part(steel,x,.3495,t*(b*.4-.023),.098,.629,.046)
   }
   part(steel,0,.646,0,l*.688,.036,.051)
   part(slab,0,.7285,0,l,.063,b,.011)
 }
 const backup=renderer?document.createElement('canvas'):view
 function ortho(F){
  const c=backup.getContext('2d'),W=backup.width,H=backup.height
  const factor=H/(2*F.radius*F.tan),q=F.ang
  const pt=(x,y,z)=>{
    const delta=new T.Vector3(x,y,z).sub(F.pos)
    return [W/2+factor*delta.dot(F.right),H/2-factor*delta.dot(F.up)]
  }
  c.setTransform(1,0,0,1,0,0)
  c.fillStyle='#cec5b7';c.fillRect(0,0,W,H)
  function poly(points,color){
    c.beginPath()
    for(const p of points)c.lineTo(...pt(...p))
    c.closePath();c.fillStyle=color;c.fill()
  }
  for(const p of parts){
    const {x,z,w,d,mat}=p
    if(p.y<.035||mat===slab){
      const offset=mat===slab?-.13:0
      c.filter='blur('+Math.max(2,factor*(offset?.104:.026))+'px)'
      poly([[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,k])=>[x+offset+i*w/2,0,z+k*d/2-offset]),'#291a0d4f')
      c.filter='none'
    }
  }
  for(const {x,y,z,w,h,d,mat} of [...parts].sort((a,b)=>a.mat!==b.mat?(a.mat===slab?1:-1):q.dot(new T.Vector3(a.x-b.x,a.y-b.y,a.z-b.z)))){
    const a=x-w/2,b=x+w/2,i=z-d/2,k=z+d/2,u=y+h/2,v=y-h/2
    const l=q.x>0?b:a,m=q.z>0?k:i
    poly([[l,v,i],[l,v,k],[l,u,k],[l,u,i]],mat===slab?'#64361e':'#171614')
    poly([[a,v,m],[b,v,m],[b,u,m],[a,u,m]],mat===slab?'#512c19':'#302c29')
    if(mat!==slab)poly([[a,u,i],[b,u,i],[b,u,k],[a,u,k]],'#46403e')
    else{
      const [x0,y0]=pt(a,u,i),[x1,y1]=pt(b,u,i),[x2,y2]=pt(a,u,k)
      c.setTransform(x1-x0,y1-y0,x2-x0,y2-y0,x0,y0)
      c.drawImage(surface,0,0,1,1)
      c.setTransform(1,0,0,1,0,0)
    }
  }
 }
 let lost=false,last
 view.addEventListener('webglcontextlost',event=>{
  event.preventDefault();lost=true
  backup.width=view.width;backup.height=view.height
  view.replaceWith(backup);if(last)ortho(last)
 })
 view.addEventListener('webglcontextrestored',()=>{
   lost=false;backup.replaceWith(view);texture.needsUpdate=true
   if(last)renderer.render(scene,camera)
 })
 function render(w,h,progress,a,e,light=0,dpr=1,zoom=1){
  const F=last=cameraFrame(w,h,progress,a,e,zoom)
  const W=Math.round(w*dpr),H=Math.round(h*dpr)
  if(renderer&&!lost){
    if(view.width!==W||view.height!==H)renderer.setSize(W,H,false)
    camera.position.copy(F.pos).addScaledVector(F.ang,F.radius)
    camera.up.copy(F.up);camera.lookAt(F.pos)
    camera.aspect=w/h;camera.fov=360*Math.atan(F.tan)/Math.PI;camera.updateProjectionMatrix()
    common.glint.value=light
    renderer.render(scene,camera)
  }else{
    if(backup.width!==W||backup.height!==H){backup.width=W;backup.height=H}
    ortho(F)
  }
  return lost?backup:view
 }
 rebuild()
 return {render,rebuild,change(){texture.needsUpdate=true},get element(){return lost?backup:view},get gl(){return !!renderer&&!lost}}
}
