function observeReply(){}
// Run with node test-motion.cjs. Synthetic movement only.
const assert=require('node:assert/strict')
const $=()=>({style:{},addEventListener(){}})
eval(require('fs').readFileSync('motion.js','utf8'))
const image=(dx=0,dy=0)=>Uint8Array.from({length:240*240*4},(_,i)=>{
 const x=(i>>2)%240-dx,y=Math.floor(i/960)-dy
 return (13*x+5*y+17*x*y)%251
})
const a=image(),b=image(4,3),p=matchPatch(a,b,100,100,16)
assert.deepEqual([p.u,p.v],[4,3])
assert.equal(backgroundMoved(a,b),true)
assert.equal(backgroundMoved(a,a),false)
const sample=(e,m)=>({x:50,y:40,s:80,eyes:Array(160).fill(e),mouth:Array(160).fill(m),base:Array(160).fill(0)})
assert.equal(regionChange(sample(0,0),sample(0,30)),'mouth')
assert.equal(regionChange(sample(0,0),sample(25,0)),'both eyes')
assert.equal(regionChange(sample(0,0),sample(0,0)),'')
console.log('Motion checks passed')
const ui={},video={readyState:4},session={events:[],count:0}
let frame=a,face=sample(0,0)
const g={getImageData:()=>({data:frame})},observe=()=>face
const code=require('fs').readFileSync('motion.js','utf8')
eval(code.slice(code.indexOf('function trackFace')).replaceAll('$(', 'element('))
function element(id){return ui[id]??={style:{}}}
trackFace(session)
frame=a.slice()
for(let y=127;y<176;y++)for(let x=65;x<116;x++){
 const i=4*(240*y+x);frame[i+1]=b[i+1]
}
face=sample(25,0)
trackFace(session)
assert.match(ui.signal.textContent,/simultaneously/)
console.log(ui.signal.textContent)
