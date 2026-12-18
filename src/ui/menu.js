const el=id=>document.getElementById(id),all=selector=>Array.from(document.querySelectorAll(selector)),button=action=>document.querySelector('[data-act="'+action+'"]');
const icons={
 play:'M7 4L20 12L7 20Z',film:'M3 5H21V19H3ZM7 5V19M17 5V19M3 10H7M3 14H7M17 10H21M17 14H21',
 settings:'M3 6H11M15 6H21M3 12H6M10 12H21M3 18H14M18 18H21M11 4V8H15V4ZM6 10V14H10V10ZM14 16V20H18V16Z',
 on:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',
 pause:'M8 5V19H9V5ZM15 5V19H16V5Z',cam:'M3 6H16V18H3ZM16 10L22 6V18L16 14Z',
 photo:'M3 7H7L9 4H15L17 7H21V20H3ZM16 13A4 4 0 1 0 8 13A4 4 0 1 0 16 13Z',
 bell:'M3 16H21M5 16Q5 6 12 6T19 16M10 19H14M12 3V6M18 5L20 3'};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[name]+'"/></svg>'}
let canvas=el('screen');const touch='ontouchstart' in window||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
let s=startState(),mode='menu',keys={},dialog='',backTo='',photo={},notice='',noticeUntil=0,clock=0,prev=0,frames=0,watch=0,fps=0,adapt=1,slow=0,triangles=0,draws=0,stored=true,dirty=true,ready=false;
const pref={lang:0,quality:touch?0:1,light:1,vol:.6,mute:false,music:true,amb:true,visits:0,photos:0,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,stats:false,hints:true};
try{let data=JSON.parse(localStorage.getItem('369.godavari.1')||'{}');for(let k of Object.keys(pref))if(typeof data[k]===typeof pref[k])pref[k]=data[k]}catch{stored=false}
for(let k of ['quality','light','lang'])pref[k]=floor(clamp(pref[k],0,k==='lang'?1:2));
pref.vol=clamp(pref.vol);
function save(){try{localStorage.setItem('369.godavari.1',JSON.stringify(pref))}catch{stored=false}}
const lang=(en,te)=>pref.lang?te:en;
const audio=soundscape(),itemsFor=sceneStream();let district,render,tex,soft,software=false;
function resize(){
 let ratio=software?min(1,560/innerWidth,360/innerHeight):min(devicePixelRatio||1,[.85,1.1,1.5][pref.quality])*adapt;
 let maxW=[1024,1536,2048][pref.quality],limit=maxW/max(innerWidth,innerHeight);
 ratio=min(limit,ratio);
 canvas.width=max(1,Math.round(innerWidth*ratio));canvas.height=max(1,Math.round(innerHeight*ratio));dirty=true
}
function draw(state=s,phase=mode,T=clock){
 let c=(state.explore?districtPose:pose)(state,phase,photo,canvas.width/canvas.height),q=software?0:pref.quality;
 let list=state.explore?(district??=deltaStream())(state,T,q,c):itemsFor(state,T,q,c);
 triangles=list.reduce((n,b)=>n+b.length/27,0);draws=list.length+1;
 render(list,c,T,state.explore?deltaPalette:palettes[pref.light],q);dirty=false
}
function localize(){
 document.documentElement.lang=pref.lang?'te':'en';
 all('[data-en]').forEach(e=>e.textContent=lang(e.dataset.en,e.dataset.te));button('lang').textContent=lang('తెలుగు','English');
 for(let e of all('[data-act="mute"]'))e.innerHTML=icon(pref.mute?'mute':'on');
 button('cruise').textContent=s.explore?lang('Turn','వెనక్కి'):lang('Cruise','ఆటో');
}
function views(){
 document.body.classList.toggle('roam',!!s.explore);
 document.body.classList.toggle('clear',!!s.hiddenHUD&&!dialog&&mode==='ride');
 button('safe').hidden=!s.explore;el('freeHint').hidden=!s.explore;el('roadHint').hidden=!!s.explore;
 for(let [id,ok] of Object.entries({home:mode==='menu',hud:mode==='ride',veil:!!dialog,photo:mode==='photo',end:mode==='end',touch:touch&&!s.tour,hint:pref.hints&&!touch&&s.time<8&&!s.tour,info:pref.stats,quick:!s.tour,loc:!s.tour})){el(id).hidden=!ok}
 for(let a of ['cam','bell'])button(a).hidden=s.tour;
 if(mode==='end')el('result').textContent=lang('Balcony • Seat 369  /  '+count(s.found)+' of 8 memories','బాల్కనీ • సీటు 369  /  '+count(s.found)+' జ్ఞాపకాలు');
 dirty=true;localize();if(mode==='ride')hud()
}
function count(n){return(n&255).toString(2).split('1').length-1}
// Track the physical input, so releasing W cannot cancel an arrow or a finger.
const held=new Map();
function holdInput(id,key){held.set(id,key);keys[key]=true}
function releaseInput(id){
 const key=held.get(id);
 if(!key)return;
 held.delete(id);
 keys[key]=Array.from(held.values()).includes(key);
 if(id.startsWith('p')&&![...held].some(([i,k])=>k===key&&i.startsWith('p')))
   el('touch').querySelector('[data-key="'+key+'"]').classList.remove('live')
}
function resetKeys(){held.clear();keys={};all('[data-key]').forEach(e=>e.classList.remove('live'))}
function tell(t,len=2.65){notice=t;noticeUntil=clock+len}
function ride(tour=false,free=false){resetKeys();s=free?districtState():startState();s.tour=tour;mode='ride';dialog='';clock=prev=watch=frames=0;noticeUntil=0;audio.start();views()}
function pause(){if(mode==='ride'&&!dialog&&s.finish<0)show('pause')}
function exitPanel(){
 if(dialog){if(backTo&&dialog!=='pause'){show(backTo);return}
 dialog='';resetKeys()}else if(mode==='photo'){s.photograph=false;mode='ride'}
 views()
}
function row(a,b){return '<div class="item"><span>'+a+'</span><span>'+b+'</span></div>'}
const btn=(a,name,cl='')=>'<button data-act="'+a+'" class="'+cl+'">'+name+'</button>';
const wrap=(...a)=>'<div class="row">'+a.join('')+'</div>';
function input(key,label,opts){
 return '<label class="item">'+label+(opts?'<select data-value="'+key+'">'+opts.map((o,i)=>'<option value="'+i+'" '+(pref[key]===i?'selected':'')+'>'+o+'</option>').join('')+'</select>':key==='vol'?'<input data-value="vol" type="range" min="0" max="1" step=".02" value="'+pref.vol+'">':'<input type="checkbox" data-value="'+key+'" '+(pref[key]?'checked':'')+'>')+'</label>'
}
function show(id){
 resetKeys();backTo=dialog==='pause'?'pause':'';dialog=id;let title='',body='';
 if(id==='pause'){
 title=lang('Ride paused','విరామం');body=wrap(btn('resume',lang('Resume','కొనసాగించండి'),'primary'),btn('turn','Turn around'),btn('reset',s.explore?'Safe ground':'Back to road'))+
 wrap(btn('settings','Settings'),btn('controls','Controls'),btn('journal','Journal'))+
 wrap(s.explore?btn('hide',s.hiddenHUD?'Show HUD':'Hide HUD'):btn('toggleTour',s.tour?'Ride myself':'Tour from here'),btn('restart','Restart'),btn('home','Title screen'))+wrap(btn('full','Fullscreen'))
 }else if(id==='controls'){
 title='Controls';body='<p>Explore · Pedal anywhere. Hold the brake to reverse, or tap Turn. Reset returns you to the village. H hides the display. Press H or tap the scene to restore it.</p><p>Theatre Ride · Cruise follows the lane to the cinema.</p>'+[['Pedal / brake','W S · ↑ ↓'],['Steer','A D · ← →'],['Cruise / turn in Explore','Space'],['Camera / photo','C / P'],['Bell / mute','B / M'],['Turn around / centre bike','U / R'],['Visit / journal','E / N'],['Tour / pause','J / Esc']].map(x=>row(...x)).join('')
 }else if(id==='settings'){
 title=lang('Ride settings','సెట్టింగులు');
 body=input('quality','Graphics',['Low','Medium','High'])+input('calm','Reduced camera motion')+(s.explore?'':input('light','Theatre light',['Morning','Golden hour','Evening']))+input('vol','Volume')+input('music','Music')+input('amb','Ambience')+input('mute','Mute all')+input('lang','Language',['English','తెలుగు'])+input('stats','Show frame rate')+input('hints','Start hints')+'<small>'+(software?'Software preview · Use a WebGL 2 browser for smoother riding.':'WebGL 2 · Resolution adjusts to sustain motion.')+'</small>'
 }else if(id==='journal'&&s.explore){
 title=count(s.found)+' / 4 · '+lang('Village stops','ప్రదేశాలు');
 body=finds.map((a,i)=>row(a[2+pref.lang],s.found>>i&1?'✓':'…')).join('')+'<p>Each new outing starts a fresh journal.</p>'
 }else if(id==='visit'&&s.explore){
 let a=finds[nearby()];if(!a){dialog='';views();return}
 title=a[2+pref.lang];body='<p>'+a[4]+'</p>'+wrap(btn('look','Look around','primary'),btn('resume','Keep riding'))
 }else if(id==='journal'){
 title=count(pref.visits)+' / 8 '+lang('memories','జ్ఞాపకాలు');
 body=spots.map((a,i)=>row((pref.visits>>i&1?'✓　':'·　')+a[pref.lang+1],a[0]+' m')).join('')+'<p>'+pref.photos+' photos taken</p><small>'+(stored?'Progress stays on this browser.':'Browser storage unavailable. Progress lasts until you close this view.')+'</small>'
 }else if(id==='credits'){
 title='Suchandra';body='<p><strong>Creator: Suchandra</strong></p><p>Contact: <a href="https://x.com/snvvs369" target="_blank" rel="noopener noreferrer" style="color:#ffd47b">X / @snvvs369</a></p><p>Godavari — The Village Ride</p><p>A ride through an imagined corner of Andhra Pradesh. Velugupalli, the theatre and the film are fictional.</p><p>Original code-built scenery, bicycle, characters, poster art and synthesised score. Made with JavaScript, WebGL 2 and Web Audio.</p>'
 }else if(id==='visit'){
 let i=nearby();if(i<0){dialog='';views();return}
 title=spots[i][1];body='<p>'+['Keep the ticket in your shirt pocket. Sri Lakshmi is just over a kilometre down this road.','Stand still for a moment. Look for white egrets between the rows of rice.','The sunlight shifts across the road as the fronds move. Ring your bell and listen.','One glass of tea, a shady seat and a rumour that the balcony is already full.','Water runs between the fields. The road crosses to the opposite bank here.','Wait for the last coach. The barrier will lift on its own.','A pair of wooden boats drifts by the landing. Turn the camera towards the sun.','The crowd is already here. Your balcony seat is waiting.'][i]+'</p>'+wrap(btn('look','Look around','primary'),btn('resume','Keep riding'))
 }
 el('panel').classList.toggle('controls-help',id==='controls');
 el('panel').innerHTML='<h2>'+title+'</h2>'+body;
 el('panel').parentElement.scrollTop=0;views()
}
function nearby(){return s.explore?finds.findIndex(([x,z])=>hypot(s.x-x,s.z-z)<6):spots.findIndex(a=>abs(a[0]-s.z)<12)}
function hud(){
 let arrived=s.finish>=0;
 el('hud').classList.toggle('arriving',arrived);
 if(s.explore){freeHud();return}
 const step=zone(s.z);
 el('stage').textContent=String(step+1).padStart(2,'0')+' / 08';
 let name=stops[step][1+pref.lang],dist=s.dir>0?END-s.z:s.z;
 el('where').textContent=name;el('speed').textContent=Math.round(s.v*3.6)+' km/h';
 el('distance').textContent=Math.ceil(dist)+' m '+(s.dir===1?lang('to theatre','థియేటర్‌కి'):lang('to village','ఊరికి'));
 el('progress').style.width=(s.z/END*100)+'%';
 el('hint').hidden=touch||s.tour||!pref.hints||s.time>=8;
 let visit=button('visit'),i=nearby();visit.hidden=i<0||s.tour||s.finish>=0;
 if(!visit.hidden)visit.textContent=(i===3?'Tea stop':i===6?'River view':'Explore')+(touch?'':' · E');
 button('cruise').classList.toggle('live',s.cruise);
 button('cruise').setAttribute('aria-pressed',String(s.cruise));
 let wait=s.gate>=0&&s.gate<8.2&&abs(s.z-GATE)<28;
 let msg=wait?lang('Train crossing · Please wait','రైలు వస్తోంది · ఆగండి'):clock<noticeUntil?notice:'';
 if(wait)msg+=' · '+Math.ceil(8.2-s.gate)+' s';
 else if(s.dir<0&&s.z<1)msg=lang(touch?'At the gate · Pause → Turn around':'At the gate · U to turn around','ఊరి గేటు · వెనక్కి తిరగండి');
 else if(!msg&&s.dir>0&&s.z>END-55)msg=lang('Sri Lakshmi Theatre · Straight ahead','శ్రీ లక్ష్మి థియేటర్ · ఎదురుగా');
 else if(!msg&&touch&&s.z<4&&!s.cruise&&pref.hints)msg=lang('Hold ▲ to pedal or tap Cruise','▲ నొక్కి ఉంచండి లేదా ఆటో నొక్కండి');
 if(s.tour)msg='';
 if(arrived)msg=lang('You made it to the first show!','మొదటి ఆటకు చేరుకున్నారు!');
 el('msg').hidden=!msg;el('msg').textContent=msg;
 if(pref.stats)el('info').textContent=fps+' fps · '+Math.round(triangles/1000)+'k tris · '+(software?'CPU':draws+' draws')+' · '+canvas.width+'×'+canvas.height
}
function freeHud(){
 let n=count(s.found),i=nearby(),v=button('visit');
 el('where').textContent=i>=0?finds[i][2+pref.lang]:place(s.x,s.z);
 el('stage').textContent=n+' / 4';
 el('distance').textContent=Math.round(s.metres)+' m';
 el('speed').textContent=(s.v<0?'R ':'')+Math.round(abs(s.v)*3.6)+' km/h';
 el('hint').hidden=touch||!pref.hints||s.time>=8;
 v.hidden=i<0;v.textContent=lang('Visit','చూడండి')+(touch?'':' · E');
 button('cruise').classList.remove('live');button('cruise').removeAttribute('aria-pressed');
 let msg=s.impact?(bank(s.x,s.z)<2?'Riverbank · Turn or reverse':'Blocked · Turn or reverse'):clock<noticeUntil?notice:touch&&pref.hints&&s.time<4?'Hold Brake to reverse':'';
 el('msg').hidden=!msg;el('msg').textContent=msg;
 if(pref.stats)el('info').textContent=fps+' fps · '+Math.round(triangles/1000)+'k tris · '+(software?'CPU':draws+' draws')+' · '+canvas.width+'×'+canvas.height
}
function photograph(){
 if(mode==='photo'){exitPanel();return}
 if(mode!=='ride')return;dialog='';mode='photo';s.photograph=true;resetKeys();
 photo={a:-.45,b:.19,d:5.48,pan:0,y:1.23,forward:0,fov:54};
 if(zone(s.z)===6){photo.a=.85;photo.d=5.1;photo.b=.23}
 views()
}
function action(a){
 if(mode==='ride'&&s.finish>=0)return;
 if(a==='explore'||a==='restart'&&s.explore)ride(false,true);
 else if(a==='play'||a==='restart')ride();
 else if(s.explore&&a==='toggleTour')return;
 else if(a==='hide'){if(s.explore){s.hiddenHUD=!s.hiddenHUD;dialog='';resetKeys();views()}}
 else if(s.explore&&(a==='reset'||a==='safe')){
  let {metres,found,time}=s;s={...districtState(),metres,found,time};
  resetKeys();dialog='';views();tell('Velugupalli · Safe ground')
 }
 else if(s.explore&&(a==='turn'||a==='cruise')){
  s.heading+=PI;if(pref.calm)s.follow=s.heading;s.yawRate=s.v=s.lean=s.reverse=0;
  resetKeys();dialog='';views()
 }
 else if(s.explore&&a==='cam'){s.cam=1-s.cam;tell(s.cam?'High view':'Follow')}

 else if(a==='tour')ride(true);
 else if(a==='home'){mode='menu';dialog='';s=startState();resetKeys();views()}
 else if(a==='back')exitPanel();
 else if(a==='resume'){dialog='';views()}
 else if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 else if(a==='lang'){pref.lang=1-pref.lang;localize();save()}
 else if(a==='mute'){pref.mute=!pref.mute;if(!pref.mute)audio.start();localize();save()}
 else if(a==='dismiss'){pref.hints=false;save();views()}
 else if(a==='bell')audio.bell();
 else if(a==='pause')pause();
 else if(a==='toggleTour'){resetKeys();s.tour=!s.tour;s.dir=1;s.cruise=false;dialog='';views()}
 else if(a==='cruise'){resetKeys();s.tour=false;s.cruise=!s.cruise;views();tell(s.cruise?lang('Following the road','ఆటో ప్రయాణం'):lang('Manual riding','మీరే తొక్కండి'))}
 else if(a==='reset'){s.x=0;s.v=s.lean=s.angle=0;s.tour=s.cruise=false;dialog='';resetKeys();views();tell('Back on the road')}
 else if(a==='turn'||a==='return'){resetKeys();s.dir=a==='return'?-1:-s.dir;s.v=s.angle=s.lean=0;s.tour=false;s.cruise=false;s.finish=-1;if(s.z>END-1)s.z=END-2;dialog='';mode='ride';views();tell(s.dir<0?'Back to Velugupalli':'To the cinema')}
 else if(a==='cam'){s.cam=(s.cam+1)%3;tell(['Follow','Handlebar','High view'][s.cam])}
 else if(a==='photo'||a==='look')photograph();
 else if(['in','out','rise','fall','panL','panR','snap'].includes(a)){
 photo.d=clamp(photo.d+(a==='in'?-.67:a==='out'?.67:0),1.32,15);
 photo.y=clamp(photo.y+(a==='rise'?.48:a==='fall'?-.48:0),.34,9);
 photo.pan=clamp(photo.pan+(a==='panR'?.49:a==='panL'?-.49:0),-6,6);
 dirty=true;if(a==='snap'){draw();canvas.toBlob(blob=>{if(!blob)return;const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='Godavari-'+Math.round(s.z)+'m.png';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);pref.photos++;save()})}
 }
 else show(a)
}
