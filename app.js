const $=id=>document.getElementById(id),video=$('vid'),canvas=$('shot'),msg=t=>$('status').textContent=t
const liveLabel=$('live').innerHTML,recLabel=$('rec').innerHTML
const labels=['disikat','menunggu makanan','bersendirian di tempat asing'],lines=['“Kau tengah sikat bulu aku ke?”','“Dah sampai waktu makan ke?”','“Ada sesiapa dekat sini?”']
let stream,mr,url,timeout,phrase
function busy(b){document.querySelectorAll('button').forEach(e=>e.disabled=b)}
function reset(){
 busy(true);window.speechSynthesis?.cancel();$('out').hidden=true;canvas.hidden=true;video.pause();video.hidden=true;video.srcObject=null;video.removeAttribute('src');$('clip').pause();if(url)URL.revokeObjectURL(url)
 $('art').style.display='';msg('Sedang menganalisis…')
}
function waitFor(ev){return new Promise((resolve,reject)=>{
 let timer=setTimeout(()=>end(false),5000)
 function done(){end(true)}function fail(){end(false)}
 function end(ok){clearTimeout(timer);video.removeEventListener(ev,done);video.removeEventListener('error',fail);ok?resolve():reject(Error())}
 video.addEventListener(ev,done);video.addEventListener('error',fail)
})}
async function look(times){
 let prev=null,n=0,mouth=0,eyes=0,pairs=0,last=-1
 for(let t of times){
  if(t-last<.115||t>=video.duration)continue
  last=t;let ready=waitFor('seeked');video.currentTime=t;await ready
  let r=observe(video,prev&&t-prev.t<.28&&prev.age<3?prev:null)
  if(!r){prev=null;continue}
  n++
  let {x,y,s}=r,c=canvas.getContext('2d');c.drawImage(surface,0,0)
  c.strokeStyle='white';c.strokeRect(x,y,s,s)
  c.strokeStyle='#ff9746';c.strokeRect(x+.32*s,y+.65*s,.36*s,.25*s)
  c.strokeStyle='#70ffbf';c.strokeRect(x+.14*s,y+.32*s,.72*s,.23*s)
  canvas.hidden=false;$('art').style.display='none'
  if(prev&&t-prev.t<.28&&Math.abs(x-prev.x)+Math.abs(y-prev.y)+Math.abs(s-prev.s)<.18*s){
   const delta=k=>r[k].reduce((a,v,i)=>a+Math.abs(v-prev[k][i]),0)/r[k].length
   let base=delta('base')
   if(base<32){pairs++;if(delta('mouth')>base+6)mouth++;if(delta('eyes')>base+6)eyes++}
  }
  prev={...r,t,age:prev&&prev.age<3?prev.age+1:0}
 }
 if(!n)return 'Muka tak dikesan. Cuba rakam dari depan.'
 if(pairs<2)return 'Muka dikesan sekejap sahaja. Gerakan tak dapat disahkan.'
 return 'Semasa bunyi aktif, kawasan mulut berubah dalam '+mouth+'/'+pairs+' perbandingan bingkai dan kawasan mata dalam '+eyes+'/'+pairs+'. Gerakan kepala boleh mempengaruhi bacaan.'
}
async function analyse(blob,isVideo){
 reset()
 try{
  if(blob.size>32e6)throw 'Had fail 32 MB.'
  url=URL.createObjectURL(blob)
  let ctx=new OfflineAudioContext(1,1,8000),buf=await ctx.decodeAudioData(await blob.arrayBuffer())
  if(buf.duration>15)throw 'Pilih klip maksimum 15 saat.'
  let f=features(buf.getChannelData(0))
  if(!f)throw 'Nada kurang jelas. Cuba rakam satu meow lagi.'
  let {sure,k}=classify(f)
  phrase=sure?lines[k]:'Belum pasti'
  $('line').textContent=phrase;$('say').hidden=!sure||!window.speechSynthesis
  $('context').textContent=sure?'Bunyi paling mirip kucing yang sedang '+labels[k]+'.':'Padanan bunyi lemah. Cuba klip lain.'
  $('replay').hidden=true;$('vis').textContent='Audio sahaja. Tiada reaksi muka untuk dinilai.'
  if(isVideo)try{
   msg('Memeriksa muka semasa bunyi aktif…')
   let ready=waitFor('loadeddata');video.src=url;video.preload='auto';await ready
   $('vis').textContent=await look(f.times);$('replay').hidden=false
  }catch{$('vis').textContent='Video tak dapat dianalisis. Hasil audio sahaja.'}
  $('clip').src=url;$('out').hidden=false;$('out').scrollIntoView({block:'nearest'});msg('Analisis selesai ↓')
 }catch(e){msg(typeof e==='string'?e:'Audio tidak dapat dibaca. Cuba WebM dengan audio atau WAV.')}finally{busy(false)}
}
$('rec').onclick=async()=>{
 if(mr?.state==='recording'){mr.stop();return}
 reset()
 try{
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:640}},audio:true})
  video.srcObject=stream;video.hidden=false;$('art').style.display='none';await video.play()
  let parts=[];mr=new MediaRecorder(stream);mr.ondataavailable=e=>parts.push(e.data)
  mr.onstop=()=>{clearTimeout(timeout);stream.getTracks().forEach(t=>t.stop());$('rec').innerHTML=recLabel;analyse(new Blob(parts,{type:mr.mimeType}),true)}
  mr.start();msg('Merakam… berhenti automatik selepas 6 saat.');$('rec').disabled=false;$('rec').textContent='■ Berhenti'
  timeout=setTimeout(()=>{if(mr.state==='recording')mr.stop()},6000)
 }catch{stream?.getTracks().forEach(t=>t.stop());busy(false);msg('Semak izin kamera dan mikrofon di HTTPS atau pilih fail.')}
}
$('upload').onclick=()=>$('pick').click()
$('pick').onchange=e=>{let b=e.target.files[0];if(b)analyse(b,b.type.startsWith('video/')||/\.(mp4|mov|webm)$/i.test(b.name));e.target.value=''}
$('replay').onclick=()=>{canvas.hidden=true;$('art').style.display='none';video.hidden=false;video.currentTime=0;video.play();$('clip').currentTime=0;$('clip').play()}
$('say').onclick=()=>{let u=new SpeechSynthesisUtterance(phrase);u.lang='ms-MY';u.onerror=()=>msg('Suara BM tidak tersedia. Baca teks di bawah.');speechSynthesis.cancel();speechSynthesis.speak(u)}
document.querySelectorAll('article:last-of-type button').forEach((e,i)=>e.onclick=()=>analyse(new Blob([Uint8Array.from(atob(samples[i]),x=>x.charCodeAt(0))],{type:'audio/wav'}),false))

function classify(f){
  let scores=[0,0,0]
  for(let tree of forest){
   while(tree.length===4)tree=tree[f.v[tree[0]]<=tree[1]?2:3]
   tree.forEach((a,i)=>scores[i]+=a/forest.length)
  }
  let [k,j]=[0,1,2].sort((a,b)=>scores[b]-scores[a])
  let sure=scores[k]>=.48&&scores[k]-scores[j]>.13
  return {sure,k}
}
let session=null
function stopLive(note='Live dihentikan.'){
 const s=session;if(!s)return
 $('faceBox').hidden=$('bodyBox').hidden=true;$('silent').hidden=false;session=null;clearTimeout(s.limit);clearTimeout(s.responseTimer);clearTimeout(s.readTimer);s.sourceVoice?.stop();$('dialogue').textContent='';$('words').value='';clearInterval(s.interval);window.speechSynthesis?.cancel()
 s.media?.getTracks().forEach(t=>t.stop())
 if(s.node){s.node.disconnect();if(s.node.port)s.node.port.onmessage=null}
 s.ctx?.close().catch(()=>{})
 video.pause();video.srcObject=null;video.hidden=true
 $('art').style.display=''
 document.body.classList.remove('on');$('panel').hidden=true;$('live').innerHTML=liveLabel;busy(false);msg(note)
}
function feed(s,x){
 if(session===s&&s.turn==='record')return captureReply(s,x)
 if(session!==s||s.talking||performance.now()<s.muteUntil)return
 let rms=Math.sqrt(x.reduce((a,b)=>a+b*b,0)/x.length)
 $('meter').value=Math.min(1,rms*12)
 const active=rms>Math.max(.006,s.floor*3)
 if(!s.blocks.length&&!active){
  s.floor=.94*s.floor+.06*rms;s.pre=x;return
 }
 if(!s.blocks.length){if(s.pre)s.blocks.push(s.pre);s.pre=null;msg('Bunyi dikesan…')}
 s.blocks.push(x);s.quiet=active?0:s.quiet+1
 if(s.quiet<4&&s.blocks.length<48)return
 const data=new Float32Array(s.blocks.length*512)
 s.blocks.forEach((block,i)=>data.set(block,i*512))
 s.blocks=[];s.quiet=0;msg('● Live · Mendengar…')
 const f=features(data)
 if(!f)return
 const {sure,k}=classify(f)
 $('heard').textContent='TEKAAN AUDIO TERAKHIR · '+new Date().toLocaleTimeString('ms-MY')
 $('caption').textContent=sure?lines[k]:'Belum pasti'
 if(s.listenUntil>performance.now())s.responded=true
 logTurn('Tekaan audio',sure?lines[k]:'Belum pasti')
 if(sure&&$('voice').checked&&window.speechSynthesis){
  const u=new SpeechSynthesisUtterance(lines[k]);u.lang='ms-MY';s.talking=true;replyUI(s)
  msg('Membaca • Mikrofon dijeda')
  function resume(){if(session===s&&s.talking&&!s.turn){s.talking=false;replyUI(s);s.muteUntil=performance.now()+400;msg('● Live · Mendengar…')}}
  u.onend=u.onerror=()=>{clearTimeout(s.readTimer);resume()};s.readTimer=setTimeout(()=>{if(session===s&&s.talking&&!s.turn){speechSynthesis.cancel();resume()}},8000);speechSynthesis.speak(u)
 }
}
// Send mono 64 ms windows to the classifier. No MediaRecorder in Live.
const processor=`class Mic extends AudioWorkletProcessor{
 constructor(){super();this.buf=new Float32Array(512);this.i=0}
 process(inputs){const a=inputs[0][0];if(a)for(const v of a){
 this.buf[this.i++]=v;if(this.i===512){this.port.postMessage(this.buf);this.i=0}
 }return true}
}registerProcessor('mic',Mic)`
$('live').onclick=async()=>{
 if(session){stopLive();return}
 reset();const silent=$('cameraOnly').checked;$('silent').hidden=true;const s=session={events:[],blocks:[],floor:.001,count:0,muteUntil:0}
 $('live').disabled=false;$('live').textContent='■ Hentikan Live';msg(silent?'Benarkan kamera…':'Benarkan kamera dan mikrofon…')
 try{
  if(!silent)s.ctx=new AudioContext({sampleRate:8000})
  const running=s.ctx?.resume()||Promise.resolve();running.catch(()=>{})
  const media=await navigator.mediaDevices.getUserMedia({audio:silent?false:{echoCancellation:true,autoGainControl:false,noiseSuppression:false},video:{facingMode:{ideal:'environment'},width:{ideal:640}}})
  if(session!==s){media.getTracks().forEach(t=>t.stop());return}
  s.media=media;media.getTracks().forEach(t=>t.onended=()=>{if(session===s)stopLive('Kamera atau mikrofon terputus.')})
  video.srcObject=media;video.hidden=false;$('art').style.display='none'
  await Promise.all([running,video.play()]);if(session!==s)return
  if(!silent){
  s.source=s.ctx.createMediaStreamSource(media)
  const link=URL.createObjectURL(new Blob([processor],{type:'text/javascript'}))
  try{
   await s.ctx.audioWorklet.addModule(link)
   if(session!==s)return
   s.node=new AudioWorkletNode(s.ctx,'mic');s.node.port.onmessage=e=>feed(s,e.data)
  }catch{
   if(session!==s)return
   s.node=s.ctx.createScriptProcessor(512,1,1);s.node.onaudioprocess=e=>feed(s,e.inputBuffer.getChannelData(0).slice())
  }finally{URL.revokeObjectURL(link)}
  s.source.connect(s.node);s.node.connect(s.ctx.destination)
  }
  $('signal').textContent='Mencari gerakan…';$('caption').hidden=$('meter').hidden=$('voice').parentElement.hidden=silent
  $('panel').hidden=false;$('caption').textContent='Menunggu meow…';$('heard').textContent='';$('faceStatus').textContent='Mencari muka…'
  document.body.classList.add('on');msg(silent?'● Live · Kamera sahaja':'● Live · Mendengar…')
  initReply(s)
  s.interval=setInterval(()=>trackFace(s),220)
 }catch(e){if(session===s)stopLive('Live gagal. Buka di HTTPS atau localhost dan benarkan kamera serta mikrofon.')}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLive('Live dijeda. Tekan Mula Live untuk sambung.')})
window.addEventListener('pagehide',()=>stopLive())
