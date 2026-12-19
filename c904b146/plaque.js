const ink='#162f66', butter='#ffce46', milk='#fff2ca'
export function plaque(canvas,bear,rabbit,first,second){
 const c=canvas.getContext('2d')
 c.save();c.scale(1.98,1.98);c.clearRect(0,0,1000,551)
 function rect(d,r,fill,line,width){
  c.beginPath();c.roundRect(d,d,1000-d*2,550-d*2,r)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
 }
 rect(1,111,'#fff6dc')
 rect(12,101,'#e95128')
 rect(25,92,ink)
 c.setLineDash([6,11]);c.lineCap='round';rect(43,75,null,milk,3);c.setLineDash([])
 for(const x of [90,910]){
  for(const [color,r] of [['#bd8236',20],['#ffcd67',17],['#703817',10]]){
   c.fillStyle=color;c.beginPath();c.arc(x,81,r,0,2*Math.PI);c.fill()
  }
  c.save();c.globalCompositeOperation='destination-out';c.beginPath()
  c.arc(x,81,8,0,Math.PI*2);c.fill();c.restore()
 }
 function star(x,y,r,rot=0,col=butter){
  c.beginPath();c.fillStyle=col
  for(let i=0;i<10;i++){
   let t=i*Math.PI/5+rot,p=i%2?r*.48:r
   c.lineTo(x+p*Math.sin(t),y-p*Math.cos(t))
  }
  c.closePath();c.fill()
 }
 star(211,143,39,-.24);star(788,138,33,.31)
 star(258,433,24,.33,'#f59673');star(744,440,29,.28,'#a8ddd0')
 star(132,187,12,.55,milk);star(875,174,16,-.3,milk)
 star(674,461,10,0,milk);star(330,456,11,0,milk)
 function line(value,y,size,max,col,type='Pencil',weight=680){
  const setFont=()=>c.font=weight+' '+size+'px '+type
  setFont();size*=Math.min(1,max/c.measureText(value).width);setFont()
  c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
  c.fillText(value,500,y)
 }
 line('ЗДЕСЬ ЖИВУТ',104,31,410,'#ffeacc','Golos',720)
 line(first,220,128,429,milk)
 line('и',286,57,90,butter)
 line(second,368,124,428,milk)
 line('ДВА МЕЧТАТЕЛЯ',466,23,344,butter,'Golos',690)
 if(bear.naturalWidth)c.drawImage(bear,28,186,273,273)
 if(rabbit.naturalWidth)c.drawImage(rabbit,700,160,262,283)
 c.restore()
}
