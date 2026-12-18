function startState(){return {z:1,x:0,v:0,crank:0,wheel:0,lean:0,angle:0,dir:1,braking:false,time:0,gate:-1,finish:-1,cruise:false,found:0,tour:false,cam:0}}
function advance(s,dt,k={}){
 // The arrival camera can keep moving, but the bicycle stays at the theatre.
 if(s.finish>=0){s.finish+=dt;return}
 let {dir,z}=s; s.time+=dt;
 if(s.gate<0&&z>=GATE-29)s.gate=0;
 if(s.gate>=0)s.gate+=dt;
 const gateClosed=s.gate>=0&&s.gate<8.2,
 brake=!!k.down||gateClosed&&z>=GATE-8&&z<GATE&&dir>0,
 gas=k.up||s.cruise||s.tour;
 if(k.down&&!s.tour)s.cruise=false;
 let drag=.35+.026*s.v*s.v+(abs(s.x)>2.3?1.2:0),gradeLoss=dir*(grade(z+.5)-grade(z-.5))*5.2;
 s.braking=brake;
 let cap=s.tour?8.6:5.8;
 s.v=clamp(s.v+dt*(brake?-5.4:(gas?2.45:0)-drag-gradeLoss),0,cap);
 let input=Number(!!k.right)-Number(!!k.left);
 if(s.tour||s.cruise)input=clamp(-s.x*dir*.7,-1,1);
 let a=atan2(slope(z),1);
 s.angle=mix(s.angle,input*.42,1-Math.exp(-dt*6.4));
 s.lean=mix(s.lean,clamp(-s.angle*.52+dir*.7*(slope(z+2)-slope(z-2)),-.31,.31)*s.v/6,1-Math.exp(-dt*6));
 if(dir>0&&brake&&gateClosed&&z>=GATE-8&&z<GATE)s.v=min(s.v,Math.sqrt(max(0,(GATE-4.71-z)*9)));
 let dz=dir*dt*s.v*cos(a+s.angle),next=clamp(z+dz,0,END);
 if(gateClosed&&z<GATE&&next>=GATE-4.7){next=GATE-4.7;s.v=0}
 if(next===END||next===0)s.v=0;
 let bound=abs(next-BRIDGE)<14?1.94:abs(next-GATE)<9?2.01:zone(next)===3?2.55:zone(next)===7?2.4:3.02;
 let lateral=s.x+dir*dt*s.v*sin(s.angle)/cos(a);
 if(abs(lateral)>bound)s.v=max(0,s.v-dt*4);
 s.x=clamp(lateral,-bound,bound);s.z=next;
 s.wheel+=abs(next-z)/(.35*cos(a+s.angle));if(gas&&!brake)s.crank+=abs(next-z)/(.35*cos(a+s.angle));
 for(let i=0;i<spots.length;i++)if(abs(spots[i][0]-next)<(i===7?2:8))s.found|=1<<i;
 if(next>=END-.4&&s.finish<0&&dir===1){s.z=END;s.finish=0;s.cruise=false;s.v=s.lean=s.angle=0}
 if(s.finish>=0)s.finish+=dt;
}
function pose(s,mode='ride',photo={},aspect=1.78){
 let {z,x,dir,time:t}=s,az=atan2(slope(z),1)+(dir<0?PI:0),base=at(z,x),fov=aspect<.85?66:56;
 let F=[sin(az),0,cos(az)],R=[cos(az),0,-sin(az)],rel=(side,h,back)=>add(add(add(base,mul(R,side)),[0,h,0]),mul(F,-back));
 let eye=rel(.04,2.03,4.05),aim=rel(0,1.24,-2.55);
 if(mode==='menu'){
 let a=aspect<1;eye=rel(a?.26:-1.94,a?1.76:1.64,a?5.1:4.68);aim=rel(a?0:-1.38,a?1.93:1.32,-1.04);fov=a?68:52
 }else if(mode==='photo'){
 let q=az+photo.a,d=photo.d;aim=rel(photo.pan,photo.y,photo.forward);
 eye=add(aim,[-sin(q)*d*cos(photo.b),d*sin(photo.b),-cos(q)*d*cos(photo.b)]);eye[1]=max(grade(eye[2])+.38,eye[1]);fov=photo.fov
 }else if(s.finish>=0){
 let u=ease(0,4,s.finish);eye=add(at(END),[-3.5*sin(PI*u),2+u*2.48,-5-u*4.18]);aim=add(at(END),[0,3.39,12]);fov=aspect<1?72:61
 }else if(s.tour){
 let u=1-ease(0,9,t),high=.5+.5*sin(.215*t),river=ease(852,900,z)*(1-ease(989,1046,z));
 eye=rel((1-river)*1.88*sin(.277*t)-river*1.78,2.18+high*2.02+5.1*u,4.72+2*high+4*u);aim=rel(4.4*river,1.31,-4.3);fov=60
 }else if(s.cam===1){eye=rel(0,1.49,.305);aim=rel(.9*s.angle,.315,-5);fov=72}
 else if(s.cam===2){eye=rel(1.42,6.4,7.35);aim=rel(0,1.18,-4);fov=53}
 let f=unit(sub(aim,eye)),right=unit(cross(up,f)),u=cross(f,right);
 return {eye,f,right,u,scale:1/Math.tan(PI*fov/360),aspect}
}
function dynamic(s,t){
 frame();rand=rng(730);let z=s.z;
 for(let j=0;j<11;j++){
 let q=t*.53+j*1.58,X=road(z)+sin(q*.28)*25,Y=7+j*.56+sin(q)*1.35,Z=z+24+j*3+cos(q*.33)*7;
 let f=sin(4*q)*.26;for(let d of [-1,1])tri([X,Y,Z],[X+.48*d,Y+f,Z-.12],[X+.21*d,Y+.086,Z+.15],j%2?cream:0x453f34)
 }
 actors(s,t);bikeShadow(s);rider(s,t,s.cam===1&&!s.tour&&!s.photograph&&s.finish<0);return finish()
}
function sceneStream(){
 const sky=skyLayer(),cache=new Map();
 return function(s,t,quality,view){
 let i=floor(s.z/32),range=[3,4,5][quality],items=[sky];
 for(let q=i-range;q<=i+range;q++){
 if(q< -5||q>41)continue;
 if(abs(q-i)>1&&(q-i)*view.f[2]<-1.4&&abs(view.f[2])>.65)continue;
 let detail=abs(q-i)<=(quality===2?2:1),key=q*2+Number(detail);
 if(!cache.has(key))cache.set(key,terrain(q,detail));
 items.push(cache.get(key))
 }
 for(let [key] of cache)if(abs(floor(key/2)-i)>range+1)cache.delete(key);
 items.push(dynamic(s,t));return items
 }
}
