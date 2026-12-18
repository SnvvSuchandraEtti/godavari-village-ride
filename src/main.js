function bind(){
 for(let e of all('[data-icon]'))e.innerHTML=icon(e.dataset.icon);
 for(let name of ['settings','cam','photo','bell','pause'])button(name).innerHTML=icon(name);
 document.body.classList.toggle('touch',touch);
 document.addEventListener('click',e=>{
 if(s.hiddenHUD&&e.target===canvas&&mode==='ride'&&!dialog){action('hide');return}
 let b=e.target.closest('button[data-act]');if(b){b.blur();action(b.dataset.act)}
 else if(e.target===el('veil'))exitPanel()
 });
 document.addEventListener('input',e=>{let a=e.target.dataset.value;if(!a)return;pref[a]=e.target.type==='checkbox'?e.target.checked:Number(e.target.value);if(a==='quality'){adapt=1;resize()}localize();dirty=true;save()});
 for(let b of all('[data-key]')){
 let key=b.dataset.key;
 b.onpointerdown=e=>{e.preventDefault();if(mode!=='ride'||dialog||s.finish>=0)return;holdInput('p'+e.pointerId,key);s.cruise=false;b.setPointerCapture(e.pointerId);b.classList.add('live')};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>releaseInput('p'+e.pointerId)
 }
 let drag=null;
 canvas.onpointerdown=e=>{if(mode==='photo'){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}};
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 canvas.onpointermove=e=>{if(!drag||mode!=='photo')return;photo.a-=(e.clientX-drag[0])*.008;photo.b=clamp(photo.b+(e.clientY-drag[1])*.006,-.26,1.35);dirty=true;drag=[e.clientX,e.clientY]};
 canvas.onwheel=e=>{if(mode==='photo'){e.preventDefault();photo.d=clamp(photo.d+e.deltaY*.009,1.32,15);dirty=true}};
 const move={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 let key=e.code;
 if(key==='Escape'){e.preventDefault();if(!e.repeat)action(dialog||mode==='photo'?'back':'pause');return}
 if(!dialog&&mode==='end'&&!e.repeat&&(key==='KeyR'||key==='Enter'&&e.target.tagName!=='BUTTON')){e.preventDefault();ride();return}
 if(dialog||mode==='end'||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName))return;
 if(mode==='menu'){if(!e.repeat&&['Enter','KeyW','ArrowUp','KeyJ'].includes(key)){e.preventDefault();ride(key==='KeyJ',key!=='KeyJ');if(move[key])holdInput(key,'up')}return}
 if(mode==='photo'){
 if(['KeyP','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)){
 e.preventDefault();if(key==='KeyP'){if(!e.repeat)exitPanel();return}
 let v=move[key];if(v==='left'||v==='right')photo.pan=clamp(photo.pan+(v==='left'?-.3:.3),-6,6);else photo.forward=clamp(photo.forward+(v==='up'?.4:-.4),-8,8);dirty=true}return
 }
 if(move[key]){e.preventDefault();if(e.repeat||s.finish>=0)return;if(s.tour){s.tour=false;views()}s.cruise=false;holdInput(key,move[key]);return}
 let a={Space:'cruise',KeyC:'cam',KeyB:'bell',KeyR:'reset',KeyM:'mute',KeyP:'photo',KeyN:'journal',KeyJ:'toggleTour',KeyU:'turn',KeyE:'visit',KeyH:'hide'}[key];
 if(a){e.preventDefault();if(!e.repeat)action(a)}
 });
 window.addEventListener('keyup',e=>{if(move[e.code])releaseInput(e.code)});
 window.addEventListener('blur',()=>{resetKeys();pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){resetKeys();pause();audio.update(s,pref,false)}prev=watch=0;frames=0});
 window.addEventListener('resize',resize);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();resetKeys();pause();ready=false;el('loading').hidden=false;el('loading').textContent='Graphics paused. Waiting for the browser to restore the view…'});
 canvas.addEventListener('webglcontextrestored',()=>{render=gpuRenderer(canvas,tex);ready=true;dirty=true;el('loading').hidden=true})
}
function step(dt){
 if(dialog||mode==='end'||mode==='photo')return;
 clock+=dt;
 if(mode!=='ride')return;
 let old=s.found,arriving=s.finish<0;
 if(s.explore)s.calm=pref.calm;
 for(let t=dt;t>0;t-=1/60)(s.explore?rideDistrict:advance)(s,min(1/60,t),keys);
 if(s.found!==old){let places=s.explore?finds:spots,i=places.findIndex((_,j)=>(s.found^old)&1<<j);
 tell(places[i][(s.explore?2:1)+pref.lang]);if(!s.explore)pref.visits|=s.found;save()}
 if(arriving&&s.finish>=0){resetKeys();views()}
 if(s.finish>=4.6){mode='end';views();resetKeys();el('end').querySelector('[data-act=restart]').focus({preventScroll:true})}
}
function loop(now){
 if(!ready||document.hidden){requestAnimationFrame(loop);return}
 let idle=!!dialog||mode==='photo'||mode==='end',ms=now-prev;
 if(!dirty&&ms<(idle?155:mode==='menu'?48:software?38:10)){requestAnimationFrame(loop);return}
 let dt=prev?clamp(ms*.001,0,.30):0;prev=now;
 try{
 step(dt);
 if(!idle||dirty)draw();
 audio.update(s,pref,mode==='ride'&&!dialog);
 if(mode==='ride'&&!dialog){
 if(!watch)watch=now;frames++;
 if(now-watch>=1250){
 fps=Math.round(frames*1000/(now-watch));frames=0;watch=now;
 if(!software){
 slow=fps<26?slow+1:0;
 if(slow>=2&&adapt>.68){adapt=max(.67,adapt-.12);slow=0;resize()}
 else if(fps>49&&adapt<1){adapt=min(1,adapt+.055);resize()}}
 }
 hud()
 }else{watch=0;frames=0}
 }catch(e){fail(e);return}
 requestAnimationFrame(loop)
}
function fail(e){console.error(e);el('loading').hidden=false;el('loading').textContent='Unable to draw the ride. Try a current WebGL 2 browser. '+e.message}
function boot(){
 try{
 try{render=gpuRenderer(canvas,tex)}catch(err){console.warn(err)}
 if(!render){
 software=true;
 if(!canvas.getContext('2d')){let replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);canvas=replacement}
 soft=canvas.getContext('2d');let atlas=document.createElement('canvas');atlas.width=tex.width;atlas.height=tex.height;let g=atlas.getContext('2d');g.drawImage(tex,0,0);
 let pixels=g.getImageData(0,0,tex.width,tex.height);
 render=(list,view,t,P)=>{let out=soft.createImageData(canvas.width,canvas.height);raster(list,view,t,P,canvas.width,canvas.height,pixels,out.data);soft.putImageData(out,0,0)};
 }
 resize();bind();views();draw();ready=true;el('loading').hidden=true;requestAnimationFrame(loop)
 }catch(e){fail(e)}
}
tex=new Image();tex.onload=boot;tex.onerror=()=>fail(new Error('Sign artwork failed to load.'));tex.src=ART;
