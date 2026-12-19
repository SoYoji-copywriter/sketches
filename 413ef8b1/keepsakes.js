import {design, surface, inks, sample} from './surface.js'

const $=q=>document.querySelector(q)
function text(c,s,x,y,n,f='Golos',color='#24231f',weight=400){
 c.fillStyle=color;c.font=weight+' '+n+'px '+f;c.fillText(s,x,y)
}
export function souvenir(stage){
 const {line,length,width,span,tint}=design
 const c=$('#sheet').getContext('2d')
 c.fillStyle='#f7f4e9';c.fillRect(0,0,1260,1620)
 c.fillStyle='#302c25';c.fillRect(68,138,1124,2)
 text(c,'Туймаада мебель',68,94,44,'Golos','#24231f',550)
 text(c,'ЯКУТСК',1032,91,36)
 text(c,'Своё русло',58,295,136,'Corm')
 text(c,'Эскиз стола',928,280,42)
 const photo=stage.render(1124,640,1,-.595,.595,-.135,1,1.08)
 c.drawImage(photo,68,353,1124,640)
 text(c,length+' × '+width+' см',68,1073,54)
 c.textAlign='right';text(c,inks[tint][0]+'   /   русло ≈ '+Math.round(span*width/100)+' см',1192,1073,44)
 c.textAlign='left'
 const h=Math.min(328,1124*width/length),w=h*length/width
 c.drawImage(surface,630-w/2,1127,w,h)
 c.fillStyle='#302c25';c.fillRect(68,1505,1124,2)
 text(c,'Визуализация',68,1572,36)
 text(c,'+7 914 271-14-42',878,1572,36)
 const wall=$('#wall').getContext('2d')
 wall.save();wall.setTransform(0,1.17,-1.17,0,1125,0);wall.drawImage(surface,0,0);wall.restore()
 const beam=wall.createLinearGradient(0,0,1100,2200)
 for(const [t,col] of [[0,'#11050094'],[.46,'#fff6d605'],[.52,'#fff6d61a'],[.54,'#fff6d605'],[1,'#13080590']])beam.addColorStop(t,col)
 wall.fillStyle=beam;wall.fillRect(0,0,1080,2340)
 const strip=$('#strip').getContext('2d')
 strip.drawImage(surface,0,0,800,136)
}
export function file(kind){
 const link=document.createElement('a')
 link.href=$('#'+kind).toDataURL('image/jpeg',.965)
 link.download=kind==='wall'?'ruslo-phone.jpg':'ruslo-'+design.length+'x'+design.width+'.jpg'
 document.body.append(link);link.click();link.remove()
 $('#fileStatus').textContent=kind==='wall'?'Обои готовы к сохранению':'Эскиз готов к сохранению'
}
// Encoding only the 201 heights, shape and dimensions keeps private notes off the link.
const alphabet='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_'
export function encode(){
 const {length,width,span,tint,line}=design
 return [length,width,span,tint,line.map(x=>alphabet[Math.floor(Math.round(x*4095)/64)]+alphabet[Math.round(x*4095)%64]).join('')].join('.')
}
export function restore(value){
 const [length,width,span,tint,pattern]=value.split('.')
 if(!/^\d+$/.test(length)||!/^\d+$/.test(width)||!/^\d+$/.test(span)||!/^\d$/.test(tint)||!pattern||pattern.length!==402||!/^[a-zA-Z0-9_-]+$/.test(pattern))return false
 if(length<120||length>260||length%5||width<70||width>105||width%5||span<12||span>36||tint>3)return false
 const line=Array.from({length:201},(_,i)=>(alphabet.indexOf(pattern[i*2])*64+alphabet.indexOf(pattern[i*2+1]))/4095)
 if(line.some(n=>n<.22||n>.78))return false
 Object.assign(design,{length:+length,width:+width,span:+span,tint:+tint,line})
 return true
}
