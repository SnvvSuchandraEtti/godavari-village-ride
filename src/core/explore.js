// World metres. North is +z. Nothing in the integrator steers towards a road.
const lanes=[
 [5.6,[[0,-15],[0,14]]],
 [3.6,[[0,14],[0,43],[0,59],[0,78]]],
 [4.6,[[-49,14],[0,14],[33,14],[48,9]]],
 [3.4,[[-32,14],[-35,31],[-32,56],[-27,70],[0,78],[29,71],[36,55],[33,14]]],
 [2.5,[[-32,56],[0,59],[36,55]]],
 [2.1,[[0,36],[16,42],[34.9,40]]],
 [3.2,[[-49,14],[-51,-11],[0,-15],[48,-12],[48,9]]]
];
const segments=lanes.flatMap(([w,a])=>a.slice(1).map(([x,z],i)=>{
 const [X,Z]=a[i],dx=x-X,dz=z-Z;
 return {X,Z,dx,dz,l:dx*dx+dz*dz,w:w/2}
}));
function verge(x,z){
 let dist=Infinity;
 for(let a of segments){
  let u=x-a.X,v=z-a.Z,t=clamp((u*a.dx+v*a.dz)/a.l);
  dist=min(dist,sqrt((u-t*a.dx)**2+(v-t*a.dz)**2)-a.w)
 }
 return dist
}
const shore=x=>84-7*(x/62)**2+1.6*sin(x*.15),
bank=(x,z)=>min(shore(x)-z,62-abs(x)+1.6*sin(.16*z),z+24+2*sin(.13*x)),
hill=(x,z)=>1.67*Math.exp(-((x/14)**2+((z-44)/12)**2))+.16*sin(.14*x)*sin(.13*z),
ground=(x,z)=>hill(x,z)+.79*ease(-.45,1.25,bank(x,z))-.79,
fields=(x,z)=>z>21&&z<72&&(abs(x)>11||z>46)&&abs(x)<55,
place=(x,z)=>z>70?'Godavari Ghat':abs(x)<11&&z>20&&z<46?'Coconut grove':z>21?'Paddy bund':'Velugupalli';
const finds=[
 [0,5,'Tea stall','టీ దుకాణం','The kettle is already on. From the lane, take the opening between the coconut trees or follow the roofs west.'],
 [-32,56,'Egret bund','కొంగల గట్టు','Wait by the old wind pump. White wings lift out of the rice and turn towards the river.'],
 [0,78,'Ferry steps','రేవు మెట్లు','The last crossing before supper. Look for the painted boats below the garlands.'],
 [33,14,'Temple square','గుడి కూడలి','Marigolds hang across the shrine. A narrow track behind the fields leads back through the grove.']
];
const houses=[[-9,-6,null],[9,-6,null],[-9,5,2],[9,5,3],[-22,5,null],[-34,5,null],[21,5,null],[34,5,null],[-46,23,null],[21,23,null]];
const woods=[],solids=[];
function wall(x,z,w,d,h=5){solids.push({x,z,w,d,h})}
for(let [x,z,id] of houses){
 wall(x,z,3.55,4.48);
 if(id)wall(x-Math.sign(x)*4.35,z,.92,2.4,2.45)
}
wall(40,15,3.25,3.3,10);wall(-38,55,1.34,1.34,8);
for(let side of [-1,1]){
 wall(side*4,78,.25,.25);wall(side*4,81,.25,.25)
}
for(let x of [-5,5])for(let z of [0,9.7,18])wall(x,z,.06,.06);
for(let x of [-4.7,4.7])wall(x,79.5,.53,2,.95);
wall(-3.14,4,.21,.21,1.75);wall(3.12,6,.21,.21,1.75);
function plantings(){
 const roll=rng(817);
 function plant(x,z,h,type){
  if(bank(x,z)<2||verge(x,z)<1||blocked(x,z,1.2))return;
  woods.push([x,z,h,type]);wall(x,z,type?.29:.19,type?.29:.19,type?h*.62:h)
 }
 for(let side of [-1,1]){
  for(let j=0;j<8;j++){
   plant(side*(3.4+roll()*1.3),20+j*3.38,5.8+roll()*2.2,j%3===1);
   plant(side*(7+roll()*2),20+j*3.3,6+roll()*3,j%2===0)
  }
  for(let j=0;j<16;j++)plant(side*(55+roll()*4),-18+j*6,5+roll()*6,j%4===1);
  for(let j=0;j<9;j++)plant(side*(6+roll()*47),-21+roll()*4,5+roll()*5,j%2);
  for(let j=0;j<7;j++)plant(side*(9+j*7+roll()*2),shore(side*(9+j*7))-4,5+roll()*5,false);
  for(let [x,z] of [[4,0],[5,10],[13,19],[28,19],[42,10],[46,-5],[26,47],[22,62],[40,66],[44,34]])plant(side*x,z,6+roll()*3,false)
 }
}
function blocked(x,z,pad=.62,clearance=0){
 return bank(x,z)<1+pad||solids.some(a=>a.h>clearance&&abs(x-a.x)<a.w+pad&&abs(z-a.z)<a.d+pad)
}
plantings();
const districtState=()=>({...startState(),explore:true,z:-3,heading:0,follow:0,elevation:ground(0,-3),yawRate:0,reverse:0,metres:0,impact:0});
function rideDistrict(s,dt,k){
 s.time+=dt;s.impact=max(0,s.impact-dt);
 let road=verge(s.x,s.z),rough=ease(-.22,.55,road),paddy=fields(s.x,s.z);
 let drive=k.up||s.cruise,brake=k.down;
 if(brake)s.cruise=false;
 let speed=abs(s.v),target=drive?mix(7.5,paddy?3.6:4.9,rough):0;
 if(brake){
  s.reverse=s.v>.01||k.up?0:s.reverse+dt;
  target=s.reverse>.43?-2.55:0
 }else s.reverse=0;
 s.braking=!!brake&&s.v>0;
 let accel=(s.braking||s.v<0&&drive)?7:target===0?1.25+rough:abs(target)<speed?3.1:3.4-rough*.85;
 s.v+=clamp(target-s.v,-dt*accel,dt*accel);
 let axis=Number(!!k.right)-Number(!!k.left);
 let rate=axis*(s.calm?.82:1)*(s.v<0?-1:1)*mix(1.78,1.1,ease(2,7.5,speed));
 s.yawRate=mix(s.yawRate,rate,1-Math.exp(-12*dt));s.heading+=dt*s.yawRate;
 s.lean=mix(s.lean,-s.yawRate*s.v*.034,1-Math.exp(-8*dt));
 let x=s.x,z=s.z,dx=sin(s.heading)*s.v*dt,dz=cos(s.heading)*s.v*dt;
 if(!blocked(x+dx,z+dz)){s.x+=dx;s.z+=dz}
 else{
  if(!blocked(x+dx,z))s.x+=dx;
  else if(!blocked(x,z+dz))s.z+=dz;
  s.v*=Math.exp(-10*dt);s.impact=.42
 }
 let metres=hypot(s.x-x,s.z-z),turn=metres*Math.sign(s.v)/.35;
 s.metres+=metres;s.wheel+=turn;
 if(drive&&!brake||s.v<0)s.crank+=turn;
 s.follow=mix(s.follow,s.heading,1-Math.exp(-(s.calm?5.4:8.2)*dt));
 s.elevation=mix(s.elevation,ground(s.x,s.z),1-Math.exp(-dt*8));
 finds.forEach(([X,Z],i)=>{if(hypot(s.x-X,s.z-Z)<6)s.found|=1<<i})
}
function districtPose(s,mode,photo,aspect){
 let portrait=aspect<.86,a=s.follow,dist=portrait?6.65:5.32,y=2.48,look=1.12,pan=0,front=2.3,fov=portrait?67:57;
 if(s.cam===1){dist=7.2;y=5.6;front=3.6}
 if(mode==='photo'){a+=photo.a;dist=photo.d*cos(photo.b);front=photo.forward;pan=photo.pan;look=photo.y;y=look+photo.d*sin(photo.b);fov=photo.fov}

 if(mode==='ride'){
  let limit=dist;
  // A soft shoulder around the collision shape leads into and out of a close view.
  for(let o of solids){
   let dx=s.x-o.x,dz=s.z-o.z,d=dx*sin(a)+dz*cos(a);
   let breadth=abs(cos(a))*o.w+abs(sin(a))*o.d,depth=abs(sin(a))*o.w+abs(cos(a))*o.d;
   if(d+depth<.08||d-depth>dist||o.h<1.45+(y-1.45)*max(0,d-depth)/dist)continue;
   let gap=abs(dx*cos(a)-dz*sin(a))-breadth;
   if(gap>1.25)continue;
   limit=min(limit,mix(max(.65,d-depth-.32),dist,ease(.24,1.25,gap)))
  }
  let delta=max(0,s.time-(s.boomTime??s.time));s.boomTime=s.time;
  s.boom=min(limit,(s.boom??limit)+delta*5);
  let close=1-s.boom/dist;dist=s.boom;front*=1-close;y+=close*.68
 }
 let F=[sin(a),0,cos(a)],side=[cos(a),0,-sin(a)],base=[s.x,s.elevation,s.z];
 let aim=add(add(add(base,mul(side,pan)),mul(F,front)),[0,look,0]);
 let eye=add(add(base,mul(F,-dist)),[0,y,0]);
 if(mode==='photo')eye=add(eye,add(mul(side,pan),mul(F,front)));
 eye[1]=max(ground(eye[0],eye[2])+.4,eye[1]);
 let f=unit(sub(aim,eye)),right=unit(cross(up,f));
 return {eye,f,right,u:cross(f,right),scale:1/Math.tan(PI*fov/360),aspect}
}
