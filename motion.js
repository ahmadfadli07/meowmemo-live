// Observe the central square, in the same coordinates as the frontal cascade.
// Follow a small textured patch by searching for the smallest photometric error.
function matchPatch(a,b,x,y,r){
 function cost(dx,dy){
  let d=0,n=0
  for(let j=y-r;j<=y+r;j+=3)for(let i=x-r;i<=x+r;i+=3){
   if(i<10||j<10||i>=230||j>=230)continue
   const p=4*(j*240+i)
   d+=Math.abs(a[p+1]-b[p+1+4*(dy*240+dx)]);n++
  }
  return n?d/n:255
 }
 let raw=cost(0,0),err=raw,u=0,v=0
 if(raw>4)for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){
  const d=cost(i,j)+.25*Math.hypot(i,j)
  if(d<err){err=d;u=i;v=j}
 }
 return {raw,err,u,v}
}
function backgroundMoved(a,b){
 const corners=[[22,22],[218,22],[22,218],[218,218],[120,20],[120,220]]
 const m=corners.map(([x,y])=>matchPatch(a,b,x,y,12))
 return m.filter(p=>p.raw>17).length>=4||m.some(p=>Math.hypot(p.u,p.v)>=2&&m.filter(q=>q.raw>6&&Math.hypot(q.u-p.u,q.v-p.v)<1.5).length>=3)
}
function regionChange(prev,r){
 if(!prev||!r||Math.abs(prev.x-r.x)+Math.abs(prev.y-r.y)+Math.abs(prev.s-r.s)>.12*r.s)return ''
 function change(key,side=-1){
  let d=0,n=0
  r[key].forEach((v,i)=>{if(side<0||Math.floor(i%16/8)===side){d+=Math.abs(v-prev[key][i]);n++}})
  return d/n
 }
 let base=change('base')
 if(base>20)return ''
 const eyes=Math.min(change('eyes',0),change('eyes',1))>base+8,mouth=change('mouth')>base+9
 return eyes&&mouth?'mata dan mulut':eyes?'kedua-dua mata':mouth?'mulut':''
}
function markRegion(id,x,y,w,h){
 let e=$(id);e.hidden=false
 Object.assign(e.style,{left:x/2.4+'%',top:y/2.4+'%',width:w/2.4+'%',height:h/2.4+'%'})
}
function newTarget(x,y,manual){
 return {x:Math.max(26,Math.min(214,Math.round(x))),y:Math.max(26,Math.min(214,Math.round(y))),manual,miss:0}
}
$('vid').addEventListener('click',e=>{
 if(!session||!document.body.classList.contains('on'))return
 const b=video.getBoundingClientRect()
 session.body=newTarget(240*(e.clientX-b.left)/b.width,240*(e.clientY-b.top)/b.height,true)
 session.events=[];session.frame=null
})
function trackFace(s){
 if(video.readyState<2||session!==s)return
 const now=performance.now(),prev=s.face
 const r=observe(video,s.count++%4?prev:null)
 const a=s.frame,b=g.getImageData(0,0,240,240).data
 s.frame=b;s.face=r
 if(r)markRegion('faceBox',r.x,r.y,r.s,r.s)
 else $('faceBox').hidden=true
 const shake=a&&backgroundMoved(a,b)
 if(shake||now-s.lastFrame>800){
  s.events=[];s.body=null;s.face=null
 }
 s.lastFrame=now
 if(!s.body&&r&&r.y+r.s+34<240&&!shake)s.body=newTarget(r.x+r.s/2,r.y+1.38*r.s,false)
 let q=s.body
 if(q&&!q.manual&&!r)q=s.body=null
 let moved=false
 if(q&&a&&!shake){
  const t=matchPatch(a,b,q.x,q.y,16)
  if(t.err>23)q.miss++
  else{
   q.miss=0
   if(t.raw-t.err>3&&Math.hypot(t.u,t.v)>=2){
    q.x+=t.u;q.y+=t.v;moved=true
   }
  }
  if(q.miss>=2||Math.min(q.x,q.y,240-q.x,240-q.y)<23){q=s.body=null;moved=false}
 }
 if(q)markRegion('bodyBox',q.x-22,q.y-22,44,44)
 else $('bodyBox').hidden=true
 const region=shake?'':regionChange(prev,r)
 if(region)s.events.push({time:now,region})
 if(moved)s.events.push({time:now,body:true})
 s.events=s.events.filter(e=>now-e.time<2000)
 const face=s.events.filter(e=>e.region),body=s.events.filter(e=>e.body)
 const pair=face.some(f=>body.some(m=>Math.abs(m.time-f.time)<1100))
 if(!shake)observeReply(s,now,pair,face,body)
 let cue='Perhatikan si bulus…'
 if(shake)cue='Kamera atau latar bergerak. Stabilkan telefon.'
 else if(pair)cue='Muka dan badan bergerak hampir serentak. Mungkin ada isyarat.'
 else if(face.length>=2)cue='Gerakan berulang di kawasan '+face.at(-1).region+'.'
 else if(body.length>=2)cue='Gerakan badan berulang. Perhatikan konteks.'
 else if(face.length)cue='Perubahan di kawasan '+face[0].region+'.'
 else if(body.length)cue='Kawasan badan bergerak.'
 $('signal').textContent=cue
 $('faceStatus').textContent=(r?'Muka dikesan':'Muka belum jelas')+' · '+(q?(q.manual?'Badan dipilih':'Badan dianggarkan'):'Sentuh badan kucing')
}
