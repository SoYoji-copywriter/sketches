'use strict'
// Local recording. The input stream only exists while this dialog is recording.
const pop=$('#voiceDialog'),micStatus=$('#micStatus'),preview=$('#listenVoice')
const scope=$('#scope'),graph=scope.getContext('2d')
let session=null,clip=null,captureTick=0
function bars(levels){
 graph.clearRect(0,0,960,154)
 for(let n=0;n<96;n++){
  let h=3+Math.min(150,(levels[n]||0)*300)
  graph.fillStyle=n===95?'#ff4924':'#181916'
  graph.fillRect(n*10+2,77-h/2,6,h)
 }
}
function release(s){
 clearTimeout(s.limit);cancelAnimationFrame(captureTick)
 if(s.rec&&s.rec.state!=='inactive')s.rec.stop()
 if(s.stream)for(const track of s.stream.getTracks())track.stop()
 if(s.context&&s.context.state!=='closed')s.context.close().catch(()=>{})
}
function clearVoice(){
 if(session){const past=session;session=null;release(past)}
 preview.pause();preview.removeAttribute('src');preview.load()
 if(clip){URL.revokeObjectURL(clip.url);clip=null}
 $('#downloadVoice').removeAttribute('href')
 $('#voiceClock').textContent='0:00';bars([])
 $('#previewAudio').hidden=$('#stopMic').hidden=true
 $('#startMic').hidden=$('#instead').hidden=false
 $('#startMic').disabled=false
 micStatus.textContent=''
 const supported=!!(navigator.mediaDevices?.getUserMedia&&window.MediaRecorder)
 $('#startMic').hidden=!supported
 $('#voiceExplain').textContent=supported?'До одной минуты. Доступ к микрофону нужен только для записи. Звук остаётся в этом браузере.':'В этом браузере запись недоступна. Выбери готовый аудиофайл.'
}
function halt(){
 if(!session||session.closed)return
 const s=session
 s.closed=true
 s.seconds=Math.min(60,(performance.now()-s.began)/1000)
 release(s);$('#stopMic').hidden=true
}
function failed(s,why){
 if(s!==session)return
 clearVoice()
 micStatus.textContent=why
}
function clockVoice(s){
 if(s!==session||s.closed)return
 const elapsed=performance.now()-s.began
 $('#voiceClock').textContent=time(Math.floor(elapsed/1000))
 if(s.meter&&elapsed-s.at>55){
  s.meter.getByteTimeDomainData(s.buf)
  let rms=0
  for(const n of s.buf)rms+=((n-128)/128)**2
  s.line.shift();s.line.push(Math.sqrt(rms/s.buf.length))
  if(!prefersStill())bars(s.line)
  s.at=elapsed
 }
 if(elapsed>=60000)halt()
 else captureTick=requestAnimationFrame(()=>clockVoice(s))
}
function finishVoice(s){
 if(s!==session)return
 if(!s.closed)halt()
 if(!s.chunks.length||s.seconds<.45){failed(s,'Запись слишком короткая. Попробуй ещё раз.');return}
 const mime=s.chunks[0].type||s.rec.mimeType
 const blob=new Blob(s.chunks,{type:mime})
 const type=mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm'
 const url=URL.createObjectURL(blob)
 clip={name:'Моё послание',url,time:s.seconds,sample:false,recorded:true,extension:type}
 session=null
 $('#voiceClock').textContent=time(s.seconds)
 $('#voiceExplain').textContent='Послушай запись. Скачай звук отдельно, если хочешь сохранить и его.'
 micStatus.textContent=state.demo?'Первая своя запись заменит примеры на обеих сторонах.':''
 $('#previewAudio').hidden=false
 $('#voiceLabel').value=clip.name
 preview.src=url
 $('#downloadVoice').href=url;$('#downloadVoice').download='LENTO-voice.'+type
 waveFile(blob,clip).then(()=>{if(state.sides.flat().some(t=>t.url===url))updateArt()})
}
async function recordVoice(){
 if(session)return
 stop()
 const s={closed:false,chunks:[],line:Array(96).fill(0),at:0}
 session=s
 $('#startMic').disabled=true;micStatus.textContent='Разреши доступ к микрофону в браузере.'
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false})
  if(s!==session||!pop.open){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream
  s.rec=new MediaRecorder(stream)
  s.rec.ondataavailable=e=>{if(e.data.size)s.chunks.push(e.data)}
  s.rec.onstop=()=>finishVoice(s)
  s.rec.onerror=()=>failed(s,'Запись прервалась. Попробуй ещё раз или выбери файл.')
  try{
   s.context=new AudioContext()
   s.meter=s.context.createAnalyser();s.meter.fftSize=1024
   s.context.createMediaStreamSource(stream).connect(s.meter)
   s.buf=new Uint8Array(s.meter.fftSize)
  }catch{s.meter=null}
  s.rec.start();s.began=performance.now();s.limit=setTimeout(halt,60000)
  $('#startMic').hidden=$('#instead').hidden=true;$('#stopMic').hidden=false
  $('#stopMic').focus();micStatus.textContent='Идёт запись. Скажи несколько слов.'
  clockVoice(s)
 }catch(e){failed(s,e.name==='NotAllowedError'?'Нет доступа к микрофону. Разреши его в браузере или загрузи файл.':'Не удалось включить микрофон. Попробуй выбрать готовый файл.')}
}
$('#mic').onclick=()=>{
 if(audioBusy)return
 stop();clearVoice();pop.showModal()
}
$('#startMic').onclick=recordVoice
$('#again').onclick=()=>{clearVoice();$('#startMic').focus()}
$('#stopMic').onclick=halt
$('#instead').onclick=()=>{pop.close();$('[data-add="1"]').click()}
$('#insert').onclick=()=>{
 if(!clip)return
 if(!state.demo&&state.sides[1].length>=6){micStatus.textContent='На этой стороне уже шесть записей.';return}
 preview.pause()
 if(state.demo){state.sides=[[],[]];state.demo=false}
 const saved=clip;clip=null
 saved.name=$('#voiceLabel').value.trim()||saved.name
 state.sides[1].push(saved)
 choose(1,saved)
 pop.close();renderTracks()
 $('#filesStatus').textContent='Голос добавлен на сторону Б.'
}
pop.addEventListener('close',clearVoice)
pop.addEventListener('cancel',clearVoice)
window.addEventListener('pagehide',clearVoice)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session?.rec?.state==='recording')halt()})
