import * as T from './three.module.min.js'
const {cos,sin,PI}=Math

async function loadDrop(){
 const res=await fetch('./img/drop.gz')
 if(!res.ok)throw Error('Archive '+res.status)
 const data=await res.arrayBuffer()
 const raw=new Uint8Array(data,0,2)[0]===31?await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():data
 const [vCount,iCount]=new Uint32Array(raw,0,2)
 const rawData=new Uint16Array(raw,8,vCount*5)
 const pos=new Float32Array(vCount*3),uv=new Float32Array(vCount*2)
 for(let i=0;i<vCount;i++){
   for(let j=0;j<3;j++)pos[i*3+j]=rawData[i*5+j]*8/65535-4
   uv[i*2]=rawData[i*5+3]/65535;uv[i*2+1]=rawData[i*5+4]/65535
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.BufferAttribute(pos,3))
 geom.setAttribute('uv',new T.BufferAttribute(uv,2))
 geom.setIndex(new T.BufferAttribute(new Uint32Array(raw.slice(8+vCount*10),0,iCount),1))
 return geom
}
export async function build(el,failed){
 if(!('DecompressionStream' in window))return
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
 if(!context)return
 const rend=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,45)
 camera.up.set(0,0,1)
 const loader=new T.TextureLoader()
 const [geo,oak,cloth]=await Promise.all([loadDrop(),loader.loadAsync('img/oak.webp'),loader.loadAsync('img/stage.webp')])
 for(const tex of [oak,cloth])tex.anisotropy=Math.min(6,rend.capabilities.getMaxAnisotropy())
 const base='varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
 const paper=new T.Mesh(new T.PlaneGeometry(10,10),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{red:{value:cloth}},vertexShader:base,
  fragmentShader:'varying vec2 p;uniform sampler2D red;void main(){vec3 c=texture2D(red,p).rgb;vec2 q=abs(p-.5);float a=1.-smoothstep(.20,.492,max(q.x,q.y));gl_FragColor=vec4(c,a);}'
 }))
 const board=new T.Mesh(geo,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{oak:{value:oak}},vertexShader:base,
  fragmentShader:'varying vec2 p;uniform sampler2D oak;void main(){vec3 c=texture2D(oak,p).rgb;gl_FragColor=vec4(c,1.);}'
 }))
 scene.add(paper,board)
 let W,H
 const render=({w,h,cx,cy,scale,yaw=-.485,pitch=.307,x=.17,y=-.34,z=1.383,dpr=1})=>{
  const ww=Math.round(w*dpr),hh=Math.round(h*dpr)
  if(ww!==W||hh!==H){W=ww;H=hh;rend.setSize(ww,hh,false)}
  camera.left=-cx/scale;camera.right=(w-cx)/scale
  camera.top=cy/scale;camera.bottom=(cy-h)/scale
  camera.position.set(x+sin(yaw)*cos(pitch)*10,y-cos(yaw)*cos(pitch)*10,z+sin(pitch)*10)
  camera.lookAt(x,y,z);camera.updateProjectionMatrix()
  rend.render(scene,camera)
 }
 canvas.addEventListener('webglcontextlost',()=>{canvas.remove();failed()})
 el.append(canvas);return render
}
