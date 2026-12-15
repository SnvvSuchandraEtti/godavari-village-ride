const {source,engine}=require('./source.cjs'),cp=require('node:child_process'),fs=require('node:fs')
const ff=(args,input)=>{let r=cp.spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{maxBuffer:64*1024*1024,input});if(r.status!==0)throw Error(r.error||r.stderr.toString());return r.stdout}
const tex={width:2048,height:1024,data:ff(['-i','public/signs.png','-f','rawvideo','-pix_fmt','rgba','-'])}
const {startState,pose,raster,advance,sceneStream,palettes}=new Function(source([...engine,'src/render/software.js'])+'\nreturn {startState,pose,raster,advance,sceneStream,palettes}')()
let stream=sceneStream()
function shot(z,phase,t=8){
 let s=startState();s.z=z;s.time=t;s.v=5;s.crank=s.wheel=z/.35;s.cam=phase==='high'?2:phase==='first'?1:0;s.gate=phase==='rail'?3.48:z>786?11:-1;
 s.finish=phase==='cinema'?5.82:-1;s.tour=phase==='river'||phase==='tour';return s
}
function frame(s,phase,w,h,light=1){
 const cam=pose(s,phase==='menu'?'menu':'ride',{},w/h)
 const items=stream(s,s.time,1,cam)
 return Buffer.from(raster(items,cam,s.time,palettes[light],w,h,tex).buffer)
}
const pix=(w,h)=>['-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h]
if(require.main===module){
 fs.mkdirSync('screenshots',{recursive:true})
 for(let [z,p,name] of [[1,'menu','00-Opening'],[6,'ride','01-Gate'],[293,'ride','02-Grove'],[465,'ride','03-Bazaar'],[654,'ride','04-Bridge'],[959,'river','05-River'],[779,'rail','06-Local'],[1152,'cinema','07-Velugu'],[427,'first','08-Handlebar']]){
 let w=2560,h=1440
 ff([...pix(w,h),'-i','-','-vf','scale=1600:900:flags=lanczos','-frames:v','1','-q:v','2','screenshots/'+name+'.jpg'],frame(shot(z,p),p,w,h));console.log(name)
 }}
module.exports={frame,shot,pix,ff,advance}
