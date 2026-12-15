const {frame,shot,advance,pix,ff}=require('./capture.cjs')
const fs=require('node:fs'),{spawn}=require('node:child_process'),{once}=require('node:events')
fs.mkdirSync('trailers',{recursive:true})
const rate=48000,dur=18,fps=24
function music(){
 let data=Buffer.alloc(rate*dur*2),phase=0,a=0,seed=369
 const notes=[0,4,7,9,7,4,2,-3,0,2,4,7,12,9,7,4]
 const wave=f=>Math.sin(6.2831853*f)
 for(let i=0;i<rate*dur;i++){
 let t=i/rate,b=Math.floor(t*3),x=t-b/3,f=261.625*2**(notes[b%16]/12)
 let noise=((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296-.5
 a=.94*a+.06*noise;phase+=f*(1+.003*wave(t*5))/rate
 let v=.225*(wave(phase)+.215*wave(phase*2)+.1*wave(phase*3))*Math.exp(-4*x)*Math.min(1,x*89)
 v+=.085*wave(130.8125*t)+.068*wave(196*t)+.105*a
 v+=(b%3?.13:.39)*wave((b%3?119:62)*x+2*(1-Math.exp(-59*x)))*Math.exp(-18*x)
 v+=.04*noise*Math.exp(-24*x)+(t>13?.083*wave(170*x)*Math.exp(-16*x):0)
 for(let mark of [1.25,1.41,14.1,14.27])if(t>mark&&t<mark+1)v+=.115*wave((t-mark)*1254)*Math.exp(-4*(t-mark))
 if(t>9&&t<11.6)v+=.55*a+.09*(wave(t*330)+wave(t*413))*Math.max(0,1-(t-9)*1.8)
 data.writeInt16LE(Math.round(30000*Math.tanh(v)*Math.min(1,t*3,(dur-t)*1.3)),i*2)
 }
 return data
}
async function render(kind){
 const tall=kind==='tall',w=tall?720:1280,h=tall?1280:720
 const out='trailers/Godavari-'+(tall?'Vertical':'Teaser')+'.mp4'
 let proc=spawn('ffmpeg',['-y','-loglevel','error',...pix(w,h),'-framerate','24','-i','-','-f','s16le','-ar','48000','-ac','1','-i','trailers/music.tmp','-i','public/'+kind+'.png','-filter_complex',"[0:v][2:v]overlay=enable='lt(t,2.9)',fade=t=in:d=0.32,fade=t=out:st=17.35:d=0.65,format=yuv420p[out]",'-map','[out]','-map','1:a','-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-c:a','aac','-b:a','160k','-movflags','+faststart',out],{stdio:['pipe','ignore','inherit']})
 const done=once(proc,'close')
 for(let [z,phase,seconds] of [[1,'menu',3],[283,'ride',2],[451,'ride',2],[646,'ride',2],[777,'rail',2],[947,'river',3],[1152,'cinema',4]]){
 let s=shot(z,phase);s.cruise=true;s.gate=phase==='rail'?2.35:s.gate
 if(phase==='cinema'){s.finish=.5;s.v=0}
 if(phase==='menu'){s.v=1.65;s.cruise=false}
 for(let i=0;i<seconds*fps;i++){
 if(!proc.stdin.write(frame(s,phase,w,h)))await once(proc.stdin,'drain')
 if(phase==='rail'){s.gate+=1/fps;s.time+=1/fps}
 else if(phase==='cinema'){s.finish+=1.57/fps;s.time+=1/fps}
 else if(phase==='menu'){s.z+=.089;s.wheel+=.253;s.crank+=.253;s.time+=1/fps}
 else for(let j=0;j<3;j++)advance(s,1/(fps*3))
 }
 console.log(kind,z)
 }
 proc.stdin.end();let [code]=await done;if(code)throw Error('ffmpeg '+code)
}
;(async()=>{
 fs.writeFileSync('trailers/music.tmp',music())
 for(let kind of ['wide','thumb'])ff(['-i','screenshots/00-Opening.jpg','-i','public/'+kind+'.png','-filter_complex','[0:v]scale=1280:720[b];[b][1:v]overlay','-frames:v','1','-q:v','2','screenshots/'+(kind==='wide'?'Cover':'Thumbnail')+'.jpg'])
 for(let kind of ['wide','tall'])await render(kind)
 fs.unlinkSync('trailers/music.tmp')
})().catch(e=>{console.error(e);process.exitCode=1})
