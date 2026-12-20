import * as T from './three.module.min.js'
const mix=(x,y,n)=>x+(y-x)*n
async function meshData(name){
 const response=await fetch('./img/'+name+'.gz')
 if(!response.ok)throw Error('Missing '+name)
 const data=await response.arrayBuffer()
 const raw=new Uint8Array(data)[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data
 const [nv,ni]=new Uint32Array(raw,0,2),buf=new Uint16Array(raw,8,nv*6)
 const geo=new T.BufferGeometry(),pos=new Float32Array(nv*3),uv=new Float32Array(nv*2),fabric=new Float32Array(nv)
 for(let i=0;i<nv;i++){
  for(let j=0;j<3;j++)pos[3*i+j]=buf[6*i+j]*(12/65535)-6
  // The near drape casts shadows in the bake, but would intersect the orbit on phones.
  const x=pos[i*3],y=pos[i*3+1]
  if(x> -2.72&&x< -2.37&&y< -3&&y> -4.1)pos[i*3+1]-=4
  uv[i*2]=buf[i*6+3]/65535;uv[i*2+1]=buf[i*6+4]/65535;fabric[i]=pos[i*3]<-2.32&&pos[i*3]>-2.93?-1:buf[i*6+5]/65535
 }
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.BufferAttribute(uv,2))
 geo.setAttribute('fabric',new T.BufferAttribute(fabric,1))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(raw,8+nv*12,ni),1))
 return geo
}
const vertexShader=`
 attribute float fabric;
 varying float cloth;
 varying vec2 v;
 varying vec3 point;
 void main(){
  v=uv;point=position;cloth=fabric;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader=`
 varying float cloth;varying vec3 point;varying vec2 v;
 uniform vec3 tone;uniform float k,kind,top,blue;
 uniform sampler2D dawn,night;
 void main(){
  vec3 am=texture2D(dawn,v).rgb,pm=texture2D(night,v).rgb;
  vec3 col=mix(am,pm,k);
  float grain=fract(52.982*.999*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  if(cloth<-.95){
   float folds=clamp((point.x+2.805)*3.3,0.,1.);
   float lit=.48+.51*folds+.09*sin(point.y*11.);
   col=mix(vec3(.86,.76,.615),vec3(.294,.312,.418),k)*lit+
        .037*grain;
  }else if(cloth>.5){
   vec2 uv=vec2(point.x+point.y,point.z);
   float tex=.034*grain+.027*sin(point.z*15.0+sin(point.x*15.0))+.025*sin(uv.x*13.+uv.y*8.);
   if(kind>.5 && kind<1.5){
    vec2 weave=sin(uv*592.);
    tex=.052*grain+.042*weave.x*weave.y-.026;
   }else if(kind>1.5){
    vec2 cell=uv*132.;
    vec2 origin=floor(cell);
    float noise=fract(sin(dot(origin,vec2(12.9898,78.233)))*43758.5453)-.5;
    float loop=length(fract(cell)-.5);
    tex=.166*grain+.111*noise+.062*cos(loop*10.)+.044;
   }
   vec3 tint=mix(tone,vec3(1.),.14*pow(col.r,4.));
   col*=tint*(1.+tex);
   if(kind>1.5)col+=vec3(.039,.032,.024);
  }else if(point.y>1.22 && point.y<1.244){
   float sep=max(abs(point.x-.056)-.901,point.z-top+.05);
   col*=.69+.31*smoothstep(-.074,.095,sep);
  }
  if(point.z<.023){
   vec2 under=max(abs(point.xy)-vec2(.788,.98),vec2(0.));
   col+=k*blue*exp(-dot(under,under)*5.8)*vec3(.034,.1,.275);
  }
  gl_FragColor=vec4(col+grain*.021,1.);
 }`
export async function scene(host,lost){
 const camera=new T.PerspectiveCamera(42,1,.05,30)
 camera.up.set(0,0,1)
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'})
 const canvas=renderer.domElement,world=new T.Scene(),loader=new T.TextureLoader()
 canvas.addEventListener('webglcontextlost',lost,{once:true})
 const common={k:{value:0},kind:{value:0},tone:{value:new T.Vector3(1,1,1)},top:{value:1.393},blue:{value:0}}
 async function part(key){
  const [mesh,dawn,night]=await Promise.all([meshData(key),loader.loadAsync('img/'+key+'-sun.webp'),loader.loadAsync('img/'+key+'-moon.webp')])
  for(const tex of [dawn,night])tex.anisotropy=Math.min(6,renderer.capabilities.getMaxAnisotropy())
  const material=new T.ShaderMaterial({uniforms:{...common,dawn:{value:dawn},night:{value:night}},side:T.DoubleSide,vertexShader,fragmentShader})
  const obj=new T.Mesh(mesh,material)
  world.add(obj)
  return obj
 }
 const [base,...heads]=await Promise.all(['room','style1','style2','style3'].map(part))
 host.appendChild(canvas)
 world.background=new T.Color(0xffecc8)
 let lw=0,lh=0
 function render(w,h,m,t,k,yaw,index,tone,kind,rise=1,poster=false){
  const ratio=w/h
  const d=poster?1:Math.min(2.15,devicePixelRatio,2100/w,2100/h)
  const rw=Math.round(w*d),rh=Math.round(h*d)
  if(lw!==rw||lh!==rh){lw=rw;lh=rh;renderer.setSize(lw,lh,false)}
  world.background.setRGB(mix(.92,.082,k),mix(.797,.119,k),mix(.64,.202,k));common.k.value=k;common.kind.value=kind;common.blue.value=index===1?1:0
  common.tone.value.set(...tone)
  const ht=[1.393,2.953,1.51][index]
  const height=.3+(ht-.3)*rise
  common.top.value=height
  heads.forEach((head,i)=>{head.visible=i===index;if(i===index){head.scale.z=height/ht}})
  const a=poster?-.195:mix(.117,m?.326:.449,t)+yaw
  const dist=poster?4.89:mix(m?5.82:4.96,m?4.7:4.31,t)
  const cx=-Math.sin(a)*dist,cy=-Math.cos(a)*dist
  const cz=poster?1.084:mix(1.088,1.282,t)+.081*Math.sin(Math.PI*t)
  let hf=m?Math.max(.516,Math.min(1.182,1.143*ratio)):Math.max(1.061,Math.min(1.634,ratio*.614))
  let f=poster?1.10:mix(hf,Math.max(.804,Math.min(1.535,.934*ratio)),t)
  const ang=a+(poster?-.065:.014)
  camera.position.set(cx,cy,cz);camera.lookAt(cx+Math.sin(ang),cy+Math.cos(ang),cz)
  camera.aspect=ratio;camera.fov=360/Math.PI*Math.atan(Math.tan(f/2)/ratio)
  camera.updateProjectionMatrix()
  let dy=m?.075:-.044
  camera.projectionMatrix.elements[9]=2*(poster?-.044:mix(dy,-.02,t))
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  renderer.render(world,camera)
  return canvas
 }
 return render
}
