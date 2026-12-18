// Integral images and 24x24 frontal cat cascade at multiple scales.
const surface=document.createElement('canvas'),g=surface.getContext('2d',{willReadFrequently:true})
function observe(video,prior){
 const W=240,H=240,S=W+1
 surface.width=W;surface.height=H
 let side=Math.min(video.videoWidth,video.videoHeight)
 g.drawImage(video,(video.videoWidth-side)/2,(video.videoHeight-side)/2,side,side,0,0,W,H)
 let pixels=g.getImageData(0,0,W,H).data,A=new Float64Array(S*S),B=new Float64Array(S*S)
 for(let y=1,k=0;y<=H;y++){
  let a=0,b=0
  for(let x=1;x<=W;x++,k+=4){
   let u=(pixels[k]+2*pixels[k+1]+pixels[k+2])/4,i=y*S+x
   A[i]=A[i-S]+(a+=u);B[i]=B[i-S]+(b+=u*u)
  }
 }
 function sum(m,i,w,h){return m[i]+m[i+h*S+w]-m[i+w]-m[i+h*S]}
 let hits=[]
 for(let d=2;!prior&&d<=10;d++){
  let size=24*d,n=22*d
  for(let y=0;y<=H-size;y+=d) scan:for(let x=0;x<=W-size;x+=d){
   let i=y*S+x,j=i+d*S+d,z=Math.sqrt(Math.max(0,n*n*sum(B,j,n,n)-sum(A,j,n,n)**2))
   if(z<5*n*n)continue
   for(let [limit,weak] of stages){
    let score=0
    for(let [rect,t,l,r] of weak){
     let v=0
     for(let [a,b,w,h,m] of rect)v+=sum(A,i+(a+b*S)*d,w*d,h*d)*m
     score+=v<t*z?l:r
    }
    if(score<limit)continue scan
   }
   hits.push([x,y,size])
  }
 }
 let group=[]
 for(let [x,y,s] of hits){
  let close=hits.filter(([a,b,c])=>Math.abs(a-x)+Math.abs(b-y)+Math.abs(s-c)<s*.34)
  if(close.length>group.length)group=close
 }
 if(group.length<2&&!prior)return null
 let [x,y,s]=prior?[prior.x,prior.y,prior.s]:[0,1,2].map(i=>Math.round(group.reduce((a,h)=>a+h[i],0)/group.length))
 function patch(a,b,w,h){
  let v=[]
  for(let j=0;j<10;j++)for(let i=0;i<16;i++){
   let k=4*(Math.floor(y+s*(b+j*h/10))*W+Math.floor(x+s*(a+i*w/16)))
   v.push((pixels[k]+pixels[k+1]*2+pixels[k+2])/4)
  }
  return v
 }
 return {x,y,s,mouth:patch(.32,.65,.36,.25),eyes:patch(.14,.32,.72,.23),base:patch(.15,.55,.7,.1)}
}
