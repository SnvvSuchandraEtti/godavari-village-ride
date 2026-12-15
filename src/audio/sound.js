function soundscape(){
 let ctx,out,bed,roadNoise,water,crowd,next=0,chime=0,tick=0;
 function noise(freq,type){
 let b=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate),a=b.getChannelData(0);let g=ctx.createGain(),f=ctx.createBiquadFilter(),s=ctx.createBufferSource();
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 s.buffer=b;s.loop=true;f.type=type;f.frequency.value=freq;g.gain.value=0;s.connect(f).connect(g).connect(out);s.start();return g.gain
 }
 function note(hz,end,dur,amp,wave='sine',wait=0){
 if(!ctx||ctx.state!=='running')return;
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+wait;o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(out);o.start(t);o.stop(t+dur+.03)
 }
 function start(){
 try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination);
 bed=noise(522,'lowpass');roadNoise=noise(820,'bandpass');water=noise(2450,'bandpass');crowd=noise(630,'bandpass')}
 ctx.resume().catch(()=>{})}catch{}
 }
 function bell(){start();for(let i=0;i<2;i++){note(1254,1231,.89,.19,'sine',i*.149);note(2781,2778,.37,.054,'sine',i*.149)}}
 function update(s,p,on){
 if(!ctx)return;
 let t=ctx.currentTime,near=s.z>1096,ambient=p.amb&&on?1:0;
 out.gain.setTargetAtTime(on&&!p.mute?p.vol:0,t,.043);
 bed.setTargetAtTime(ambient*(.174+.034*sin(t)),t,.3);
 water.setTargetAtTime(ambient*([4,6].includes(zone(s.z))?.106:.003),t,.4);
 roadNoise.setTargetAtTime(ambient*s.v*.013,t,.1);
 crowd.setTargetAtTime(ambient*(near?.154+.056*sin(t*6):s.gate>1&&s.gate<7?.369:0),t,.14);
 if(!on)return;
 if(t>chime&&ambient){chime=t+1.8+Math.random()*4;
 if(s.gate>=0&&s.gate<7){note(330,304,1.28,.125,'triangle');note(413,385,1.34,.072,'triangle')}
 else if(near){note(994,1650,.257,.038);note(1690,1320,.282,.034,'sine',.231)}
 else{let n=1490+Math.random()*690;for(let j=0;j<3;j++)note(n+j*119,n*1.57,.19,.041,'sine',j*.173)}
 }
 if(t>next){next=t+(near?.196:.413);let i=tick++%16;
 if(p.music){
 let v=[0,7,9,7,4,2,0,-3,0,4,7,12,9,7,4,2][i],hz=261.63*2**(v/12);
 if(i%3!==1||near){note(hz*.994,hz,.718,.07,'triangle');note(hz*2,hz*2,.41,.012)}
 if(i%4===0)note(130.81,130.81,1.864,.082);
 if(near||i%4===0)note(i%4?163:124,i%4?91:47,.232,near?.207:.092);
 if(near&&i%4===2)note(302,134,.106,.142,'triangle',.106)
 }}
 }
 return {start,bell,update,get state(){return ctx?.state||'off'}}
}
