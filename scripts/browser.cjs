const fs=require("node:fs")
const studio=process.env.STUDIO||"D:/AI_Creative_Studio"
const pw=()=>{try{return require('@playwright/test')}catch{return require(studio+'/11_Project_Templates/14-playwright-browser-qa/node_modules/playwright')}}
module.exports=async function(){
 let err
 for(const executablePath of [process.env.GAME_TEST_SHELL,process.env.BROWSER_EXE,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',studio+'/.playwright-browsers/chromium-1259/chrome-win64/chrome.exe',undefined]){
 if(executablePath!==undefined&&!fs.existsSync(executablePath))continue
 if(!executablePath&&!err&&process.platform==='win32')continue
 let browser
 try{browser=await pw().chromium.launch({executablePath,...(process.env.GAME_TEST_SHELL?{}:{chromiumSandbox:true,ignoreDefaultArgs:["--enable-unsafe-swiftshader"]}),headless:true,timeout:12000})
 const page=await browser.newPage()
 let info=await page.evaluate(()=>{let gl=document.createElement('canvas').getContext('webgl2');let ext=gl?.getExtension('WEBGL_debug_renderer_info');return [!!gl,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]})
 console.log(browser.version(),info)
 await page.close()
 if(info[0])return browser
 await browser.close()
 }catch(e){err=e;console.warn(e.message.slice(-1800));await browser?.close()}
 }
 throw err||Error('No WebGL2 browser')
}
if(require.main===module)module.exports().then(b=>b.close())
