import * as T from './three.module.min.js'
async function loadRoom(){
 const res=await fetch('./img/room.gz')
 if(!res.ok)throw Error('Room '+res.status)
 const data=await res.arrayBuffer()
 const raw=new Uint8Array(data,0,2)[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data
 const [vCount,iCount]=new Uint32Array(raw,0,2)
 const rawData=new Uint16Array(raw,8,vCount*5)
 const pos=new Float32Array(vCount*3),uv=new Float32Array(vCount*2)
 for(let i=0;i<vCount;i++){
   for(let j=0;j<3;j++)pos[i*3+j]=rawData[i*5+j]*12/65535-6
   uv[i*2]=rawData[i*5+3]/65535;uv[i*2+1]=rawData[i*5+4]/65535
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(pos,3))
 geom.setAttribute('uv',new T.BufferAttribute(uv,2))
 // The two narrow window mullions and curtain act as light blockers outside the room.
 const idx=new Uint32Array(raw.slice(8+vCount*10),0,iCount)
 let j=0
 const outside=i=>pos[3*i]<-1.91&&pos[3*i]>-2.32
 for(let k=0;k<idx.length;k+=3){
  if(outside(idx[k])&&outside(idx[k+1])&&outside(idx[k+2]))continue
  idx[j++]=idx[k];idx[j++]=idx[k+1];idx[j++]=idx[k+2]
 }
 geom.setIndex(new T.BufferAttribute(idx.subarray(0,j),1))
 return geom
}
export async function scene(host,lost) {
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
 const canvas=renderer.domElement
 const room=new T.Scene()
 const camera=new T.PerspectiveCamera(42,1,.08,41)
 camera.up.set(0,0,1)
 const loader=new T.TextureLoader()
 const [geo,day,night]=await Promise.all([loadRoom(),loader.loadAsync('img/evening.webp'),loader.loadAsync('img/blue.webp')])
 for(const tex of [day,night])tex.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy())
 const material=new T.ShaderMaterial({
  uniforms:{day:{value:day},night:{value:night},k:{value:0}},side:T.DoubleSide,
  vertexShader:'varying vec3 loc;varying vec2 v;void main(){loc=position;v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 loc;varying vec2 v;uniform sampler2D day,night;uniform float k;
   void main(){
    vec3 col=mix(texture2D(day,v).rgb,texture2D(night,v).rgb,k);
    vec2 gap=max(abs(loc.xy)-vec2(.765,.98),vec2(0.));
    float glow=exp(-dot(gap,gap)*6.8);
    if(loc.z<.002)col+=k*glow*vec3(.066,.082,.39);
    if(loc.z>.005&&loc.z<.198&&loc.y<-.4&&abs(loc.x)<.65)col*=.44;
    float grain=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
    gl_FragColor=vec4(col+grain*.015,1.);
   }`
 })
 room.add(new T.Mesh(geo,material))
 host.appendChild(canvas)
 canvas.addEventListener('webglcontextlost',lost,{once:true})
 let lw=0,lh=0
 const mix=(a,b,t)=>a+(b-a)*t
 return function render(w,h,m,t,light,offset) {
  const ratio=w/h
  const d=Math.min(2.15,devicePixelRatio,2050/w,2020/h)
  const rw=Math.round(w*d),rh=Math.round(h*d)
  if(lw!==rw||lh!==rh){lw=rw;lh=rh;renderer.setSize(lw,lh,false)}
  material.uniforms.k.value=light
  let a=m?.221:.398
  let r=m?4.79:4.676
  let sweep=(m?.418:-.323)*t+offset*(1-t)
  let yaw=a+sweep
  let dist=mix(r,m?3.57:3.37,t)
  const x=-Math.sin(yaw)*dist,y=-Math.cos(yaw)*dist
  const z=mix(m?1.07:1.235,m?.675:.756,t)+.192*Math.sin(Math.PI*t)
  let hf=m?Math.max(.728,Math.min(1.19,1.36*ratio)):Math.max(1.064,Math.min(1.56,ratio*.59))
  const f=mix(hf,m?.936:Math.max(1.12,Math.min(1.55,ratio*.57)),t)
  const camAngle=yaw+mix(m?-.055:.156,m?-.05:-.238,t)
  camera.position.set(x,y,z);camera.lookAt(x+Math.sin(camAngle),y+Math.cos(camAngle),z)
  camera.aspect=ratio;camera.fov=360/Math.PI*Math.atan(Math.tan(f/2)/ratio)
  camera.updateProjectionMatrix()
  let dy=m?Math.min(.165,.227*ratio):-.019*ratio
  camera.projectionMatrix.elements[9]=2*mix(dy,m?.085:-.042,t)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  renderer.render(room,camera)
 }
}
