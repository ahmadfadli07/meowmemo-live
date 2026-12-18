// 32 ms frames, 16 ms hop, 8 kHz. Goertzel spectral bands and periodicity.
function features(x){
 let frames=[],peak=0
 for(let a=0;a+256<=x.length;a+=128){
  let e=0;for(let j=a;j<a+256;j++)e+=x[j]**2
  peak=Math.max(e,peak);frames.push([a,e])
 }
 if(peak<.001)return
 let rows=[],times=[],voiced=0
 for(let [a,e] of frames){
  if(e<peak*.025)continue
  let y=x.slice(a,a+256),p=0,f=0
  for(let l=6;l<=50;l++){
   let r=0,d=0;for(let j=l;j<256;j++){r+=2*y[j]*y[j-l];d+=y[j]**2+y[j-l]**2}
   if(r/d>p+.015){p=r/d;f=8000/l}
  }
  if(p>.5)voiced++
  for(let j=0;j<256;j++)y[j]*=.5-.5*Math.cos(j*Math.PI/128)
  let bands=Array(16).fill(0)
  for(let k=2;k<128;k+=2){
   let c=2*Math.cos(Math.PI*k/128),s=0,t=0
   for(let u of y){let z=u+c*s-t;t=s;s=z}
   bands[k>>3]+=s*s+t*t-c*s*t
  }
  rows.push([p,f,e/peak,...bands.map(b=>Math.log(.01+b/e))]);times.push(a/8000+.016)
 }
 if(rows.length<4||voiced<3)return
 let v=[rows.length,times.at(-1)-times[0]]
 for(let i=0;i<rows[0].length;i++){
  let b=rows.map(r=>r[i]),n=b.length,m=b.reduce((s,x)=>s+x,0)/n
  v.push(m,Math.sqrt(b.reduce((s,x)=>s+(x-m)**2,0)/n),b.reduce((s,x,j)=>s+x*(j/n-.5),0)/n)
 }
 return {v,times}
}
