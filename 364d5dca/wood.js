// Adapted from the joinery and backrest profiles in the original Bes Mas demo.
import * as T from './three.module.min.js'
const SW=.42,SD=.42,SY=.46,ST=.03,SL=.034,BH=.93
const cache=new Map(),gCyl=new T.CylinderGeometry(1,1,1,20)
const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  function wbox(w,h,d,r=.003,ax='x',seed=1){
    const key=[w,h,d,r,ax,seed].join('/')
    if(cache.has(key))return cache.get(key)
    r=Math.min(r,w/2.05,h/2.05,d/2.05);
    const a=w/2-r,b=h/2-r,s=new T.Shape(),cr=Math.min(r*.9,a,b);
    if(cr>.0004){s.moveTo(-a+cr,-b);s.lineTo(a-cr,-b);s.quadraticCurveTo(a,-b,a,-b+cr);s.lineTo(a,b-cr);s.quadraticCurveTo(a,b,a-cr,b);s.lineTo(-a+cr,b);s.quadraticCurveTo(-a,b,-a,b-cr);s.lineTo(-a,-b+cr);s.quadraticCurveTo(-a,-b,-a+cr,-b)}
    else{s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b)}
    const g=new T.ExtrudeGeometry(s,{depth:Math.max(.0004,d-2*r),bevelEnabled:r>.0004,bevelThickness:r,bevelSize:r,bevelSegments:2,curveSegments:2});
    g.translate(0,0,-(d-2*r)/2);g.computeVertexNormals();woodUV(g,ax,seed);cache.set(key,g);return g}
  function woodUV(g,ax,seed){const p=g.attributes.position,n=g.attributes.normal,uv=new Float32Array(p.count*2),r=rng(seed*97+3),ou=r()*3,ov=r()*3,A='xyz'.indexOf(ax);
    for(let i=0;i<p.count;i++){const c=[p.getX(i),p.getY(i),p.getZ(i)],nn=[Math.abs(n.getX(i)),Math.abs(n.getY(i)),Math.abs(n.getZ(i))];
      const dom=nn[0]>nn[1]&&nn[0]>nn[2]?0:nn[1]>nn[2]?1:2;let u,v;
      if(dom===A){const o=[0,1,2].filter(k=>k!==A);u=c[o[0]]*1.6;v=c[o[1]]*4}
      else{const o=3-A-dom;u=c[A];v=c[o]*4}
      uv[i*2]=u+ou;uv[i*2+1]=v+ov}
    g.setAttribute('uv',new T.BufferAttribute(uv,2))}
  // A shaped pine top rail, with a shallower arc on its front face.
  const plug=new T.SphereGeometry(.005,12,8)
  const pin=new T.MeshStandardMaterial({color:'#bb8040',roughness:.36,metalness:.18})
  function topRail(){
    if(cache.has('top'))return cache.get('top')
    const s=new T.Shape()
    s.moveTo(-.205,0);s.quadraticCurveTo(0,.044,.205,0)
    s.lineTo(.205,.023);s.quadraticCurveTo(0,.07,-.205,.023);s.closePath()
    const g=new T.ExtrudeGeometry(s,{depth:.059,curveSegments:26,bevelSegments:5,bevelThickness:.006,bevelSize:.006})
    g.rotateX(-Math.PI/2);woodUV(g,'x',95)
    cache.set('top',g);return g
  }
  function chair(par,{model='vertikal',mat,seed=1}){
    const g=new T.Group();par.add(g);const P=o=>o;
    const fx=SW/2-SL/2-.004,fz=SD/2-SL/2-.004,LH=SY-ST;
    /* сиденье */
    P(mesh(g,wbox(SW,ST,SD,.008,'x',seed),mat,0,SY-ST/2,.0));
    /* ножки: передние до сиденья, задние до верха спинки */
    for(const sx of[-1,1]){P(mesh(g,wbox(SL,LH,SL,.003,'y',seed+1+sx),mat,sx*fx,LH/2,fz));
      P(mesh(g,wbox(SL,BH-(model==='sajdam'?.049:0),SL,.004,'y',seed+3+sx),mat,sx*fx,(BH-(model==='sajdam'?.049:0))/2,-fz))}
    /* царги под сиденьем и проножки */
    const ra=(w,d,x,y,z,ex,ax)=>P(mesh(g,wbox(w,.05,d,.003,ax,seed+7),mat,x,y,z),{ex,d:.06});
    ra(2*fx-SL,.02,0,LH-.03,fz,[0,-.05,.22],'x');ra(2*fx-SL,.02,0,LH-.03,-fz,[0,-.05,-.22],'x');
    ra(.02,2*fz-SL,-fx,LH-.03,0,[-.22,-.05,0],'z');ra(.02,2*fz-SL,fx,LH-.03,0,[.22,-.05,0],'z');
    for(const sx of[-1,1])P(mesh(g,wbox(.018,.026,2*fz-SL,.003,'z',seed+9),mat,sx*fx,.17,0));
    ra(2*fx-SL,.021,0,.159,-fz,[0,0,0],'x');
    /* спинка */
    const by0=SY+.07,by1=BH-.003,bw=2*fx-SL,bz=-fz,B=(o,k=0)=>P(o);
    const rail=(y,h=.05,t=.02)=>mesh(g,wbox(bw,h,t,.004,'x',seed+11),mat,0,y,bz);
    if(model==='gorizontal'){for(let i=0;i<3;i++)B(rail(by1-.03-i*.12,.06),i)}
    else if(model==='vertikal'){B(rail(by1-.035,.07));B(rail(by0+.02,.04),1);const n=5;for(let i=0;i<n;i++)B(mesh(g,wbox(.032,by1-by0-.11,.016,.003,'y',seed+12+i),mat,-bw/2+(i+.5)*bw/n,(by0+by1)/2-.015,bz),2)}
    else if(model==='ingolf'){B(rail(by1-.04,.08,.024));B(rail(by0+.02,.035),1);for(let i=0;i<4;i++){const c=mesh(g,gCyl,mat,-bw/2+(i+.5)*bw/4,(by0+by1)/2-.02,bz);c.scale.set(.009,by1-by0-.12,.009);B(c,2)}}
    else if(model==='klassik'){const tr=mesh(g,wbox(bw+.02,.09,.026,.012,'x',seed+13),mat,0,by1-.045,bz);B(tr);B(mesh(g,wbox(.13,by1-by0-.1,.016,.006,'y',seed+14),mat,0,(by0+by1)/2-.04,bz),1);B(rail(by0+.015,.03),2)}
    else{/* sajdam: X-спинка, как на их белых стульях */
      mesh(g,topRail(),mat,0,by1-.061,bz+.006)
      for(const sign of [-1,1])for(const dy of [.014,.051]){
       const p=mesh(g,plug,pin,fx*sign,by1-dy,bz+.01)
       p.scale.z=.28
      }
      mesh(g,plug,pin,0,(by0+by1)/2-.015,bz+.009)
      B(rail(by0+.02,.04),1);const hh=by1-by0-.109,len=Math.hypot(bw-.008,hh),ang=Math.atan2(hh,bw-.008);
      for(const s of[-1,1]){const x=mesh(g,wbox(len,.034,.016,.003,'x',seed+15+s),mat,0,(by0+by1)/2-.015,bz);x.rotation.z=s*ang;B(x,2)}}
    return g
  }
export {chair,woodUV,wbox,mesh}
