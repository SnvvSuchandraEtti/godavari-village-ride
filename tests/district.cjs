// Test-only offline copy. Drive the actual handlers and fixed steps, rendering
// checkpoints instead of waiting 3.5 real minutes for every theatre replay.
const assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const output=process.env.SHOTS||'preview'
const probe='preview/journey-test.html'
const inspect=`
 window.inspectRide=()=>({...s,mode,dialog,held:held.size,edge:verge(s.x,s.z),wet:bank(s.x,s.z),triangles})
 window.tickRide=(dt,paint)=>{
   for(let time=dt;time>1e-7;time-=.1)step(Math.min(.1,time))
   if(paint){draw();if(mode==='ride')hud()}
   return window.inspectRide()
 }
`
async function journey(browser,width,height,touch){
 const ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('requestfailed',r=>errors.push(r.url().slice(0,100)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto(pathToFileURL(probe).href)
 await p.waitForSelector('#loading',{state:'hidden'})
 assert(await p.evaluate(()=>!!document.querySelector('#screen').getContext('webgl2')))
 const tick=(dt=0,paint=false)=>p.evaluate(([dt,paint])=>tickRide(dt,paint),[dt,paint])
 const shot=async name=>{
  const s=await tick(0,true);console.log(width,name,s.x.toFixed(1),s.z.toFixed(1),s.triangles)
  await p.screenshot({path:output+'/'+name+'.jpg',quality:93})
 }
 const click=a=>p.locator('[data-act="'+a+'"]:visible').first().click()
 const checkLayout=async()=>assert.deepEqual(await p.evaluate(()=>{
  let b=Array.from(document.querySelectorAll('button')).filter(x=>x.offsetWidth).map(x=>[x.dataset.act||x.dataset.key,x.getBoundingClientRect()])
  return b.filter(([a,r],i)=>r.left<0||r.right>innerWidth+.5||r.top<0||r.bottom>innerHeight+.5||b.slice(i+1).some(([,q])=>q.left<r.right-1&&q.right>r.left+1&&q.top<r.bottom-1&&q.bottom>r.top+1)).map(x=>x[0])
 }),[])
 await checkLayout();await click('explore');await tick(0,true);await checkLayout()
 if(touch){
  let session=await ctx.newCDPSession(p),pts=[]
  async function finger(type,key,id){
   if(type==='touchStart'){
    let r=await p.locator('[data-key="'+key+'"]').boundingBox()
    pts.push({id,x:r.x+r.width/2,y:r.y+r.height/2})
   }else pts=type==='touchCancel'?[]:pts.filter(o=>o.id!==id)
   await session.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
  }
  await finger('touchStart','up',1);await tick(2,true);await checkLayout()
  await shot(width>height?'MobileLane':'Portrait')
  await finger('touchStart','right',2);let s=await tick(.45,true)
  assert(s.x>.25&&s.held===2);await finger('touchEnd','right',2)
  assert.equal((await tick()).held,1)
  await finger('touchCancel');assert.equal((await tick()).held,0)
  await click('safe');await finger('touchStart','up',1)
  await tick(7.32,true);await shot(width>height?'MobileRiver':'PortraitRiver')
  await finger('touchEnd','up',1);await finger('touchStart','down',2)
  await finger('touchStart','left',3);s=await tick(2.2,true)
  assert(s.v<0&&s.held===2);await finger('touchCancel')
  await click('cruise');assert.equal((await tick()).v,0)
  await click('pause');await click('restart');assert.equal((await tick()).held,0)
  await click('pause');await click('home');await click('play');await click('cruise')
  await tick(217,true);assert.equal((await tick()).mode,'end')
  await click('restart');assert.equal((await tick()).z,1)
 }else{
  const keys=p.keyboard
  await shot('Village')
  await keys.down('w');await tick(2)
  await keys.press('Escape');let paused=await tick(1)
  assert.equal(paused.held,0);await keys.up('w')
  await click('resume');await keys.down('w');await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
  assert.equal((await tick()).dialog,'pause');await keys.up('w')
  await click('settings');await p.selectOption('[data-value=quality]','2')
  await p.check('[data-value=calm]');await p.click('#close');await click('restart')
  await keys.down('w');await tick(5.2);await shot('UnderPalms')
  await tick(2.07);await shot('RiverReveal')
  let s=await tick(7,true);assert(s.impact>0&&s.wet>=1.61&&s.z<83)
  await keys.up('w');await keys.down('s');s=await tick(1.6,true);assert(s.v<0)
  await keys.up('s');await keys.press('u');await tick(.8,true)
  await keys.down('w');s=await tick(2.65,true);assert(s.z<73);await keys.up('w')
  await click('safe');assert.equal((await tick()).x,0)
  // Aim by tapping actual steer keys. No test writes to the game state.
  const drive=async(X,Z,dist=2.3)=>{
   let q=await tick(),n=0,steer=''
   await keys.down('w')
   while(Math.hypot(q.x-X,q.z-Z)>dist){
    let a=Math.atan2(X-q.x,Z-q.z)-q.heading-q.yawRate/12
    let err=Math.atan2(Math.sin(a),Math.cos(a))
    let key=Math.abs(err)<.055?'':err>0?'d':'a'
    if(steer!==key){if(steer)await keys.up(steer);if(key)await keys.down(key);steer=key}
    q=await tick(.085,n%24===0)
    if(++n>120)throw Error('Missed '+X+','+Z+' from '+JSON.stringify(q))
   }
   if(steer)await keys.up(steer);await keys.up('w')
   return q
  }
  await drive(0,13,4);await drive(-11,14);await drive(-32,14,4)
  await drive(-34,31);await drive(-32,55);await shot('WindPump')
  await drive(-27,70,4);await drive(0,77,3);await shot('Ferry')
  await drive(29,71,4);await drive(36,55,4)
  s=await drive(24,34,1);assert(s.edge>1)
  s=await drive(34,27,1.5);assert(s.edge<0)
  await drive(33,14);await shot('Temple');assert.equal((await tick()).found,15)
  await click('visit');await click('resume')
  await drive(18,14);await drive(0,14)
  await click('safe');await keys.down('a');await tick(1.07);await keys.up('a')
  await keys.down('w');s=await tick(4,true);await keys.up('w')
  assert(s.impact&&s.x> -5.2)
  await keys.press('r');await keys.down('d');s=await tick(.4);await keys.up('d');assert(s.heading>.3)
  await keys.press('h');assert(!await p.isVisible('#loc'));await keys.press('h')
  await click('pause');await click('home');await click('play')
  await click('cruise');await tick(137,true);await shot('Train')
  for(let i=0;i<40;i++){if((await tick(2.25,true)).mode==='end')break}
  assert.equal((await tick()).mode,'end');await shot('FirstShow')
  await click('restart');s=await tick(0,true);assert.equal(s.z,1);assert.equal(s.held,0)
  await p.reload();await p.waitForSelector('#loading',{state:'hidden'})
  await click('settings');assert.equal(await p.inputValue('[data-value=quality]'),'2');assert(await p.isChecked('[data-value=calm]'))
 }
 assert.deepEqual(errors,[]);console.log(width,'passed');await ctx.close()
}
;(async()=>{
 const html=fs.readFileSync('preview/index.html','utf8')
 fs.writeFileSync(probe,html.replaceAll('requestAnimationFrame(loop)','void 0').replace('tex=new Image();',()=>inspect+'\ntex=new Image();'))
 let b
 try{
  b=await require('../scripts/browser.cjs')()
  for(let size of [[1152,648,false],[844,390,true],[390,844,true]])if(!process.env.WIDTH||size[0]===+process.env.WIDTH)await journey(b,...size)
 }finally{if(b)await b.close();fs.unlinkSync(probe)}
})().catch(e=>{console.error(e);process.exitCode=1})
