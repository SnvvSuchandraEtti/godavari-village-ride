const fs=require('node:fs')
const host='127.0.0.1',port=4186
require('node:http').createServer((req,res)=>{
 let path=req.url.split('?')[0]
 if(!['/','/index.html'].includes(path)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 res.end(fs.readFileSync('preview/index.html'))
}).listen(port,host,()=>console.log('http://'+host+':'+port+'/'))
