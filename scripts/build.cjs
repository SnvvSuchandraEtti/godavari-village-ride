const {source,read,engine}=require('./source.cjs'),fs=require('node:fs')
const paths=[...engine,'src/render/software.js','src/render/webgl.js','src/audio/sound.js','src/ui/menu.js','src/main.js']
const art='data:image/png;base64,'+fs.readFileSync('public/signs.png').toString('base64')
const script="(function(){\n'use strict';\nconst ART='"+art+"';\n"+source(paths)+"\n})();"
new Function(script)
const html=read('src/template.html').replace('__STYLE__',()=>read('src/ui/ride.css')).replace('__CODE__',()=>script)
fs.mkdirSync('preview',{recursive:true});fs.writeFileSync('preview/index.html',html)
console.log('Built preview/index.html',Buffer.byteLength(html),'bytes')
