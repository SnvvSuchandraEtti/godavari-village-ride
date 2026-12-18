function ring(x,y,z,R,w,color,n=26){
 let p;for(let i=0;i<=n;i++){let a=i*TAU/n,q=[x,y+R*cos(a),z+R*sin(a)];if(i)rod(p,q,w,color,5);p=q}
}
function fitBike(s,height){
 let dx=.53*sin(s.heading),dz=.53*cos(s.heading),y0=ground(s.x-dx,s.z-dz),y1=ground(s.x+dx,s.z+dz);
 frame([s.x,(y0+y1)/2+height,s.z],s.heading,height===.017?s.lean:0,atan2(y1-y0,1.06))
}
function rider(s,t,first=false){
 const {z,x,v,wheel,lean,dir}=s,bx=road(z)+x;
 if(s.explore)fitBike(s,.017);else frame(at(z,x,.017),atan2(slope(z),1)+(dir<0?PI:0)+s.angle,lean,atan2((grade(z+.5)-grade(z-.5))*dir,1));
 const paint=0x049292,rubber=0x22202a,steel=0xc5c8b3,skin=0x99512f,hair=0x261c26,shirt=0xd74427,denim=0x223751;
 const hub=[0,.327,0],head=[0,.88,.365],seat=[0,1,-.17];
 for(let Z of [-.53,.53]){
 ring(0,.352,Z,.32,.031,rubber);ring(0,.352,Z,.291,.012,steel);
 tube([-.08,.352,Z],[.08,.352,Z],.04,.04,iron);
 for(let i=0;i<16;i++){let a=i*TAU/16-wheel;rod([(i%2-.5)*.08,.352,Z],[0,.352+.289*cos(a),Z+.289*sin(a)],.004,steel,3)}
 for(let i=0;i<12;i++){let a=i*1.49/12-1.1,b=a+1.49/12;rod([0,.352+.38*cos(a),Z+.38*sin(a)],[0,.352+.38*cos(b),Z+.38*sin(b)],.025,paint)}
 }
 for(let sign of [-1,1]){
 let axle=[sign*.065,.352,-.53];rod(axle,hub,.016,paint);rod(axle,[0,.85,-.13],.017,paint);
 rod([sign*.066,.352,.53],head,.02,paint);rod(axle,[sign*.085,.76,-.71],.009,steel);
 rod([sign*.08,.76,-.79],[sign*.08,.76,-.29],.013,iron);
 rod([sign*.18,1.075,.348],[sign*.312,1.075,.31],.026,rubber)
 }
 for(let i=-3;i<4;i++)rod([-.09,.76,-.54+i*.075],[.09,.76,-.54+i*.075],.009,iron);
 box(0,.746,-.79,.106,.065,.025,0xef3321,6);
 rod(hub,seat,.027,paint);rod(hub,head,.029,paint);rod([0,.818,-.118],head,.025,paint);
 rod(head,[0,1.074,.348],.019,steel);rod([-.25,1.075,.348],[.25,1.075,.348],.016,steel);
 oval(.12,1.118,.348,.047,.038,.048,0xfacc72);
 oval(0,.986,-.17,.1,.047,.17,rubber);ring(.081,.327,0,.09,.009,steel,16);
 for(let u of [-1,1])rod([.085,.327+u*.09,0],[.085,.352+u*.046,-.53],.007,iron);
 let cycle=s.crank*.405,hipY=1.061+sin(cycle*2)*.009,rock=sin(cycle)*.021,br=s.braking?.075:0;
 for(let side of [-1,1]){
 let angle=cycle+side*PI*.5,py=.327+.166*cos(angle),pz=.166*sin(angle),
 ankle=[side*.135,py+.085,pz-.055],hip=[side*.094,hipY,-.168-br],
 D=sub(ankle,hip),len=hypot(...D),knee=add(blend(hip,ankle,.51),mul(unit([0,D[2],-D[1]]),sqrt(max(.002,.431**2-(len*.5)**2))));
 rod([side*.078,.327,0],[side*.078,py,pz],.015,steel);
 box(.136*side,py,pz,.125,.023,.07,iron);
 tube(hip,knee,.1,.067,denim,8);oval(...knee,.071,.078,.07,denim);tube(knee,ankle,.07,.046,0x2b455e,8);
 oval(ankle[0],py+.055,pz-.015,.065,.06,.131,0x4d2d25);box(ankle[0],py+.02,pz-.012,.115,.025,.22,cream)
 }
 if(first){for(let d of [-1,1]){
 let hand=[d*.242,1.096,.316];tube([d*.389,1.062,-.15],hand,.074,.046,skin,8);oval(...hand,.065,.053,.078,skin,8,5)
 }frame();return}
 let base=[rock,hipY,-.167-br],chest=[rock*.7,1.505+sin(t*2.7)*.006,.037-br];
 oval(...base,.181,.122,.142,denim,10,5);
 tube(base,chest,.155,.206,shirt,10);oval(...chest,.218,.133,.174,shirt,10);
 tube(chest,add(chest,[0,.155,.064]),.09,.086,skin);
 for(let sign of [-1,1]){
 let shoulder=add(chest,[sign*.175,.021,.0]),elbow=[sign*.274,1.284,.087-br],hand=[sign*.244,1.076,.329];
 tube(shoulder,blend(shoulder,elbow,.75),.089,.071,shirt,8);oval(...shoulder,.087,.093,.095,shirt);
 tube(blend(shoulder,elbow,.67),elbow,.066,.054,skin,7);tube(elbow,hand,.057,.036,skin,7);oval(...hand,.047,.049,.067,skin);
 rod(add(chest,[.14*sign,.096,0]),[sign*.18,1.303,-.175-br],.025,0x64372a)
 }
 let bagZ=-.228-br;
 box(rock,1.373,bagZ,.296,.334,.16,0xba6227);oval(rock,1.528,bagZ,.15,.064,.083,saffron);
 box(rock,1.385,bagZ-.052,.28,.29,.098,0xe09232);
 box(rock,1.302,bagZ-.117,.235,.105,.04,0xad4e21);box(rock,1.353,bagZ-.14,.23,.02,.01,cream);
 box(rock,1.451,bagZ-.105,.084,.041,.01,0xffda78);
 let X=chest[0],Y=chest[1]+.251,Z=chest[2]+.085;
 oval(X,Y,Z,.136,.174,.15,skin,11,7);oval(X,Y+.062,Z-.029,.15,.146,.16,hair,12,7);
 for(let i=0;i<8;i++)oval(X+.1*cos(i*.78),Y+.14+.021*sin(i*40),Z-.02+.095*sin(i*.78),.063,.059,.065,i%3?hair:0x362429,6,4);
 for(let sign of [-1,1]){oval(X+.127*sign,Y,Z,.024,.045,.032,skin);oval(X+.054*sign,Y+.008,Z+.134,.013,.012,.011,hair)}
 oval(X,Y-.027,Z+.142,.025,.032,.029,skin);
 tube([X,Y-.14,Z-.044],[X,Y-.107,Z-.04],.131,.117,0xffc65b,10);
 let scarf=[X-.046,Y-.128,Z-.139];
 for(let i=0;i<8;i++){let a=i/8,b=(i+1)/8,f=(u,w)=>add(scarf,[w+.043*sin(u*6-t*4)*u,-.065*u-.205*u*(1-clamp(v/5))+.032*sin(t*5-6*u)*u,-u*(.28+clamp(v/5)*.37)]);
 face(f(a,-.04),f(a,.04),f(b,.04),f(b,-.04),i===6?rust:0xffb523)}
 frame()
}
function bikeShadow(s){
 let {x,z}=s;if(s.explore)fitBike(s,.028);else frame(at(z,x,.022),atan2(slope(z),1),0,grade(z+.5)-grade(z-.5));disc(-.32,0,-.22,.398,.97,0x936644,14,0,.23);disc(-.09,.004,0,.19,.772,0x705440);frame()
}
