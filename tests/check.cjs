const {source,engine}=require('../scripts/source.cjs')
const assert=require('node:assert/strict')
function check(){
 let s=startState()
 advance(s,1/60,{up:true});assert(s.v>0)
 for(let i=0;i<180;i++)advance(s,1/60,{up:true,right:true})
 assert(s.x>1&&s.x<=3.02)
 for(let i=0;i<100;i++)advance(s,1/60,{down:true})
 assert.equal(s.v,0)
 for(let tour of [false,true]){
 let q=startState();q.tour=tour;q.cruise=!tour
 let held=false
 for(let i=0;i<60*320&&q.finish<0;i++){
 advance(q,1/60)
 if(q.gate>0&&q.gate<8.2){assert(q.z<=GATE-4.699);if(q.v===0)held=true}
 assert(q.z>=0&&q.z<=END)
 }
 assert(q.found===255&&held&&q.finish>=0)
 console.log(tour?'tour':'cruise',q.time.toFixed(2),'s')
 // A held pedal or steering input must not disturb the final camera.
 const parked=[q.z,q.x,q.angle,q.lean,q.wheel,q.crank]
 for(let i=0;i<270;i++)advance(q,1/60,{up:true,left:true})
 assert.deepEqual([q.z,q.x,q.angle,q.lean,q.wheel,q.crank],parked)
 assert.equal(q.v,0)
 q.dir=-1;q.finish=-1;q.z=END-2;q.cruise=true;q.tour=false
 for(let i=0;i<60*240;i++)advance(q,1/60)
 assert.equal(q.z,0)
 }
 let high=0,verts=0
 for(let i=-4;i<=40;i++)for(let b of [true,false]){
 let a=terrain(i,b);assert(a.length%27===0&&a.every(Number.isFinite))
 high=max(high,a.length/27);verts+=a.length/9
 }
 let a=terrain(2,true);assert(terrain(2,true).every((v,i)=>a[i]===v))
 console.log({high,verts})
 for(let cam of [0,1,2])for(let aspect of [16/9,9/16,4/3]){
 s.cam=cam;let p=pose(s,'ride',{},aspect)
 assert(abs(dot(p.u,p.f))<.00001&&abs(hypot(...p.right)-1)<.00001)
 }
 let stream=sceneStream();s=startState();
 for(let z of [1,152,315,475,656,778,961,1148]){
 s.z=z;s.gate=z===778?3.6:-1;let camera=pose(s),d=stream(s,9,1,camera)
 console.log(z,d.length+1,d.reduce((sum,q)=>sum+q.length/27,0),d.reduce((sum,q)=>sum+q.byteLength,0))
 }
 console.log('Route, return, brakes, shoulders, rail, discovery, geometry and cameras passed.')
}
new Function('assert',source(engine)+'\n('+check.toString()+')()')(assert)
