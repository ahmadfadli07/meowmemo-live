// A short local voice turn. The synthetic call follows the speaker's pitch and pauses.
function meow(samples){
 const out=new Float32Array(samples.length),frames=[]
 let peak=0
 for(let i=0;i+240<=samples.length;i+=120){
  let e=0,best=.4,hz=0
  for(let j=0;j<240;j++)e+=samples[i+j]**2
  e=Math.sqrt(e/240);peak=Math.max(peak,e)
  if(e>.002)for(let lag=17;lag<=106;lag++){
   let num=0,den=0
   for(let j=lag;j<240;j++){
    const a=samples[i+j],b=samples[i+j-lag]
    num+=2*a*b;den+=a*a+b*b
   }
   if(num/den>best+.02){hz=8000/lag;best=num/den}
  }
  frames.push({e,hz})
 }
 const pitches=frames.filter(f=>f.hz&&f.e>peak*.07).map(f=>f.hz).sort((a,b)=>a-b)
 if(pitches.length<3||peak<.003)return null
 const mid=pitches[Math.floor(pitches.length/2)]
 let phase=0,amp=0,pitch=420,age=0
 frames.forEach(({e,hz},i)=>{
  const active=e>Math.max(.002,peak*.055)
  age=active?age+1:0
  const target=active?.28*Math.sqrt(e/peak):0
  const freq=Math.max(280,Math.min(880,440*((hz||mid)/mid)**.68+95*Math.sin(Math.min(4,age*.14))))
  for(let j=0;j<120;j++){
   pitch+=(freq-pitch)*.009;amp+=(target-amp)*.014
   phase+=Math.PI*2*pitch/8000
   const k=i*120+j
   out[k]=amp*(Math.sin(phase)+.47*Math.sin(2*phase)+.28*Math.sin(3*phase)+.12*Math.sin(4*phase))*Math.min(1,(frames.length*120-k)/240)
  }
 })
 return out
}
function clearInput(s){
 s.blocks=[];s.pre=null;s.quiet=0;$('meter').value=0
}
function replyUI(s){
 const recording=s.turn==='record'
 $('talk').textContent=recording?'■ Tamat & main':'● Cakap'
 $('talk').disabled=!!s.talking&&!recording
 $('mode').disabled=$('send').disabled=$('words').disabled=!!s.talking
 $('words').disabled=$('send').disabled=!!s.talking||!window.speechSynthesis
}
function initReply(s){
 $('reply').hidden=!s.ctx
 $('dialogue').textContent='';$('words').value=''
 $('cue').textContent='Cakap hingga 4 saat. Meow meniru nada sahaja. Guna volume rendah.'
 replyUI(s)
}
function logTurn(name,value){
 const p=document.createElement('p')
 p.className=name==='Kau'?'mine':'theirs'
 p.textContent=name+' · '+value
 const log=$('dialogue');log.append(p)
 while(log.children.length>4)log.firstChild.remove()
 log.scrollTop=log.scrollHeight
}
function suspend(s,turn){
 clearTimeout(s.responseTimer);s.turn=turn;s.talking=true;s.listenUntil=0
 clearInput(s);replyUI(s)
 $('caption').textContent='';$('heard').textContent=''
}
function listenAgain(s,error){
 if(session!==s)return
 clearTimeout(s.limit);s.turn=null;s.talking=false;s.sourceVoice=null;s.parts=null
 clearInput(s);s.muteUntil=performance.now()+550;s.events=[];s.frame=null
 s.listenUntil=error?0:s.muteUntil+8000
 $('cue').textContent=error||'Memerhati gerakan dan bunyi selama 8 saat…'
 msg('● Live · Mendengar…');replyUI(s)
 clearTimeout(s.responseTimer)
 if(!error)s.responseTimer=setTimeout(()=>{
  if(session===s&&!s.turn&&s.listenUntil){
   $('cue').textContent=s.responded?'Boleh balas lagi.':'Tiada isyarat jelas. Boleh cuba lagi.'
   s.listenUntil=0
  }
 },8600)
 s.responded=false;s.movement=false
}
function captureReply(s,x){
 s.parts.push(x.slice());$('meter').value=Math.min(1,Math.max(...x.map(Math.abs))*3)
 $('cue').textContent='Cakap sekarang · '+Math.min(4,s.parts.length*.064).toFixed(1)+' s'
 if(s.parts.length>=63)playTurn(s)
}
function playTurn(s){
 if(s.turn!=='record'||s!==session)return
 clearTimeout(s.limit)
 const raw=new Float32Array(Math.min(32000,s.parts.length*512))
 s.parts.forEach((x,i)=>raw.set(x.subarray(0,raw.length-i*512),i*512))
 const synth=$('mode').value==='cat'
 const audio=synth?meow(raw):raw
 if(!audio||audio.length<1200||!audio.some(v=>Math.abs(v)>.004))return listenAgain(s,'Suara kurang jelas. Cuba cakap lebih dekat.')
 suspend(s,'play')
 try{
  const buf=s.ctx.createBuffer(1,audio.length,8000);buf.copyToChannel(audio,0)
  const source=s.sourceVoice=s.ctx.createBufferSource();source.buffer=buf
  const gain=s.ctx.createGain();gain.gain.value=synth?.65:.85
  source.connect(gain);gain.connect(s.ctx.destination)
  source.onended=()=>listenAgain(s);source.start()
  logTurn('Kau',synth?'Meow sintetik':'Suara sendiri')
  $('cue').textContent='Sedang dimainkan…';msg('Analisis audio dijeda')
 }catch{listenAgain(s,'Audio gagal dimainkan.')}
}
$('talk').onclick=()=>{
 const s=session;if(!s?.ctx)return
 if(s.turn==='record')return playTurn(s)
 if(s.talking)return
 s.ctx.resume().catch(()=>{})
 suspend(s,'record');s.parts=[]
 msg('● Giliran kau');$('cue').textContent='Cakap sekarang…'
 s.limit=setTimeout(()=>playTurn(s),4300)
}
$('phrase').onsubmit=e=>{
 e.preventDefault()
 const s=session,text=$('words').value.trim()
 if(!s?.ctx||s.talking||!text||!window.speechSynthesis)return
 suspend(s,'speech')
 const u=new SpeechSynthesisUtterance(text);u.lang='ms-MY';u.volume=.7
 let done=false
 function finish(error){if(done)return;done=true;listenAgain(s,error)}
 u.onend=()=>finish();u.onerror=()=>finish('Bacaan suara gagal. Cuba butang Cakap.')
 u.onstart=()=>{if(s===session&&!done){logTurn('Kau',text);$('words').value=''}}
 s.limit=setTimeout(()=>{finish('Bacaan tamat masa.');speechSynthesis.cancel()},16000)
 msg('Analisis audio dijeda');$('cue').textContent='Membacakan mesej…'
 try{speechSynthesis.speak(u)}catch{finish('Suara tidak tersedia.')}
}
function observeReply(s,now,pair,face,body){
 if(!s.listenUntil||now<s.muteUntil||now>s.listenUntil||s.movement)return
 if(pair||face.length>=2||body.length>=2){
  s.responded=s.movement=true
  logTurn('Pemerhatian',pair?'Muka dan badan bergerak':body.length>=2?'Badan bergerak berulang':'Kawasan muka berubah berulang')
 }
}
