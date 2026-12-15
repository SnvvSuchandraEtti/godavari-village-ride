function boat(x,y,z,a,c){
 frame([x,y,z],a);
 for(let d of [-1,1]){let pt=(t,h)=>[d*(.046+sin(PI*t)*(.48+h*.214)),h+.52*pow(abs(t*2-1),3),t*5.8-2.9];
 for(let i=0;i<12;i++){let t=i/12,u=(i+1)/12;
 face(pt(t,0),pt(t,.522),pt(u,.522),pt(u,0),c);rod(pt(t,.525),pt(u,.525),.054,0xffbd54,5)}
 }
 for(let i=-1;i<=1;i++)box(0,.424,i,1.01,.068,.286,wood);
 rod([-.688,.528,-1.174],[.714,.516,.881],.039,cream);frame()
}
function railway(){
 frame(at(GATE,0,.022));
 box(0,-.2,0,181,.278,4.48,0x6c6259);
 for(let j=-50;j<50;j++)box(j*.78,-.045,0,.21,.101,2.8,wood);
 for(let j of [-1,1]){
 box(0,.038,j*.849,181,.088,.098,0x68676b);
 for(let d of [-1,1]){
 box(j*3.069,.6,d*3.225,.279,1.27,.389,saffron);
 box(j*3.069,1.58,d*3.225,.084,2.18,.098,iron);
 box(j*3.069,2.31,d*3.225,1.015,.591,.15,iron);
 for(let a of [-1,1])oval(j*3.069+a*.244,2.322,d*3.225-.085,.171,.171,.073,0x782826,7,4)
 }}
 frame()
}
function train(s){
 const g=s.gate;frame(at(GATE,0,.022));
 for(let d of [1,-1]){
 let t=g<0?0:ease(0,1.3,g)*(1-ease(7.06,8.16,g)),a=(1-t)*1.499;
 let pt=k=>[d*(-3.07+6.15*k*cos(a)),1.044+6.15*k*sin(a),-d*3.225];
 for(let i=0;i<16;i++)rod(pt(i/16),pt((i+1)/16),.081,i%2?iron:saffron,6);
 for(let j of [-1,1])oval(j*3.069+.244*(floor(s.time*4)%2?1:-1),2.322,d*3.225-.113,.149,.149,.08,t>.02?0xff3e22:0x5be28a,7,4,6)
 }
 if(g>0&&g<8.2)for(let j=0;j<7;j++){
 let x=(g-2.56)*22-j*13.5;
 box(x,.626,0,13,.64,2.73,iron);box(x,2.29,0,13,2.83,2.86,j?0x237194:0xc34b25);
 box(x,3.87,0,13.08,.32,2.96,0xa39c84);box(x,1.763,0,13.04,.287,2.92,cream);
 for(let d of [-1,1]){
 for(let i=-4;i<=4;i++){
 let X=x+1.286*i;box(X,2.729,d*1.441,1.009,.87,.06,cream);box(X,2.741,d*1.486,.902,.765,.06,j?0x132f3b:0x323035);
 box(X,2.681,d*1.53,.95,.048,.022,iron)}
 for(let k of [-1,1])for(let u of [-1,1])tube([x+k*4.31+u*.674,.482,d*1.15],[x+k*4.31+u*.674,.482,d*1.381],.445,.445,0x242329,9)
 }
 if(!j){box(x+6.546,2.711,0,.151,.943,2.554,iron);oval(x+6.625,3.419,0,.15,.171,.186,cream,8,4,6)}
 }
 frame()
}
function scenery(n){
 extrasVillage(n);
 for(let [z,d,i] of [[317,1,10],[393,1,11],[583,-1,12],[758,1,13],[887,-1,14],[1064,1,15]])if(floor(z/32)===n)directionBoard(z,d,i);
 if(n===24)railway();
 if(n===30){
 frame(at(966,0,-.096));for(let j=0;j<21;j++)box(5.631+.47*j,.01,0,.439,.13,2.56,0x95542c);
 for(let j=0;j<4;j++)for(let d of [-1,1])tube([5.9+j*2.994,-1.156,d*1.28],[5.9+j*2.994,.686,d*1.28],.11,.1,wood);
 frame()
 }
 if(n>=26&&n<=32){let z=clamp(n*32+12,849,1053);
 for(let i=0;i<5;i++)grass(...at(z+i*2.65,5.23,-.23),1.14,0x70813a,12);
 for(let i=0;i<8;i++)oval(...at(z,72+i*6,-1.44),10,3.65,16,0x5d8658,7,4)
 }
 if(n>=3&&n<=6)for(let i=0;i<6;i++){
 let z=n*32+r(0,29);frame(at(z,r(5.43,11.04),.29));
 oval(0,.297,0,.13,.111,.263,cream);rod([0,.27,.16],[0,.537,.218],.034,cream);oval(0,.575,.23,.066,.064,.081,cream);tube([0,.57,.29],[0,.56,.454],.035,.002,saffron,4);
 for(let d of [-1,1])rod([d*.044,-.271,0],[d*.044,.311,0],.011,iron);frame()
 }
}
function actors(s,t){
 if(abs(s.z-GATE)<145)train(s);
 if(s.z>756&&s.z<1147)for(let j=0;j<8;j++){
 let z=866+j*24,x=road(z)+(j===4?17.13:9.43+2.75*sin(j*3.743));
 boat(x,grade(z)-.545+.048*sin(t*1.781+j),z,.334*sin(j*7.83),j%2?0x994326:teal)
 }
 if(s.z>1061){frame(at(END));for(let i=0;i<132;i++){
 let h=(r(0,9)-t*1.74%9+9)%9,X=r(-8,8)+.652*sin(t+i),Z=r(1.02,10);
 let a=i+t*6;face([X,h,Z],[X+.097*cos(a),h+.025,Z+.123*sin(a)],[X+.082*cos(a),h+.21,Z+.04],[X,h+.164,Z],pick([saffron,cream,0xe83c38,teal,0xfc83a2]),6)}
 frame()}
}
