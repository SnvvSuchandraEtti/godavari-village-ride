const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8').trim()
const engine=['core/geometry','world/land','characters/bike','world/village','world/landmarks','core/ride','core/explore','world/district'].map(k=>'src/'+k+'.js')
const source=paths=>paths.map(p=>'// '+p+'\n'+read(p)).join('\n')
module.exports={read,engine,source}
