const assert=require('node:assert/strict')
;(async()=>{
 const browser=await require('../scripts/browser.cjs')()
 try{for(const [width,height,hasTouch] of [[1280,720,false],[390,844,true],[844,390,true]]){
 const context=await browser.newContext({viewport:{width,height},hasTouch})
 const page=await context.newPage(),errors=[]
 page.on('requestfailed',req=>errors.push(req.failure()?.errorText))
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
 await page.goto(require('node:url').pathToFileURL('preview/index.html').href)
 await page.locator('#loading').waitFor({state:'hidden',timeout:15000})
 console.log(width,await page.locator('#screen').evaluate(c=>[c.width,c.height,!!c.getContext('webgl2')]))
 await page.click('[data-act=play]')
 if(!hasTouch){
   // A released key must not cancel a second key bound to the same action.
   await page.keyboard.down('w');await page.keyboard.down('ArrowUp');await page.keyboard.up('w')
   await page.waitForFunction(()=>parseFloat(document.getElementById('speed').textContent)>=3)
   await page.keyboard.up('ArrowUp')
   await page.keyboard.down('w');await page.keyboard.press('Escape')
   await page.click('#panel [data-act=restart]');await page.keyboard.press('Escape')
   await page.click('[data-act=resume]');await page.keyboard.down('w')
   await page.waitForTimeout(750);await page.keyboard.up('w')
   assert.equal(await page.locator('#speed').textContent(),'0 km/h')
 }
 if(hasTouch){await page.tap('[data-act=cruise]');assert(await page.isVisible('#touch'))}
 else await page.keyboard.down('w')
 await page.waitForFunction(()=>parseFloat(document.getElementById('progress').style.width)>.25)
 await page.keyboard.up('w')
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
 assert(await page.isVisible('#panel [data-act=resume]'))
 await page.click('#panel [data-act=resume]')
 await page.click('[data-act=cam]');await page.click('[data-act=photo]')
 assert(await page.isVisible('#photo'));await page.click('#photo [data-act=back]')
 await page.keyboard.press('Escape');await page.click('#panel [data-act=settings]')
 await page.selectOption('[data-value=quality]','0');await page.click('#close')
 await page.click('#panel [data-act=restart]');await page.keyboard.press('j')
 await page.screenshot({path:'test-'+width+'.png'})
 assert.deepEqual(errors,[]);await context.close()
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
