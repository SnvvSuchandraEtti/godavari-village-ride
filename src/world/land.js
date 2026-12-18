function palm(x,y,z,H,detail=true){
 let dx=r(-1.6,1.6),dz=r(-1.3,1.3),pt=t=>[x+dx*t*(1.7-.7*t),y+t*H,z+dz*t*t],N=detail?10:3;
 for(let i=0;i<N;i++){let a=i/N,b=(i+1)/N;tube(pt(a),pt(b),.23-.11*a,.204-.11*b,i%2?0x93704f:0xaf865d,detail?7:4,false)}
 let tip=pt(1);
 for(let f=0;f<(detail?15:10);f++){
 let a=2.4*f,reach=r(2.2,3.9)*min(H/6,1.2),drop=f<4?-1.25:f<10?-.2:1.3,L=f<4?reach*.72:reach,
 F=[cos(a),0,sin(a)],S=[-sin(a),0,cos(a)],c=pick(leaves),n=detail?10:4,
 b=t=>add(tip,add(mul(F,L*t),[0,t*(2.95-(3+drop)*t),0]));
 for(let j=0;j<n;j++){let t=j/n,u=(j+1)/n,A=b(t),B=b(u),w=(.13+.37*sin(t*PI))*(1-.38*t);
 for(let sign of [-1,1]){let C=add(b(min(1,u+.055)),add(mul(S,sign*w),[0,-w*.65,0]));tri(A,B,C,tone(c,r(.89,1.26)*(sign<0?.86:1)),3);
 if(j&&j<n-1)tri(A,add(b(t+.025),add(mul(S,sign*w*.96),[0,-w*.76,0])),C,tone(c,sign<0?.91:1.12),3)}
 }}
 if(detail)for(let i=0;i<5;i++)oval(tip[0]+.24*cos(i*1.2),tip[1]-.18,tip[2]+.23*sin(i*1.2),.135,.19,.14,0x8f9935,5,3)
}
function tree(x,y,z,h,big=false){
 tube([x,y,z],[x,y+h*.68,z],.35*(big?2:1),.23,0x6f5338,7,false);
 for(let i=0;i<(big?15:7);i++){let a=i*2.4,d=r(.12,.38)*h,X=x+cos(a)*d,Z=z+sin(a)*d,Y=y+h-r(.05,.27)*h;
 rod([x,y+h*.36,z],[X,Y,Z],.13,wood);
 oval(X,Y,Z,h*.28,h*.225,h*.28,pick(leaves),7,4,3);
 if(big&&i%2===0)rod([X,Y,Z],[X,y,Z],.045,wood)}
}
function grass(x,y,z,h,c,n=5){
 for(let i=0;i<n;i++){let w=h*r(.08,.22),X=x+r(-.21,.21),Z=z+r(-.18,.18);
 tri([X-w,y,Z],[X+w,y,Z],[X+r(-h*.63,h*.63),y+h*r(.65,1.4),Z+.04],tone(c,r(.8,1.24)),2)}
}
function panels(start,end,x1,x2,y,c,k=0){
 let pt=(z,x)=>at(z,x,y);quad(pt(start,x1),pt(start,x2),pt(end,x2),pt(end,x1),c,k)
}
function directionBoard(z,side,id,w=2.85,h=1.55){
 // Point the painted face towards the approaching rider.
 frame(at(z,side*4.35),atan2(slope(z),1)+side*.24);
 if(id===0||id===1||id>=10){
  w*=1.09;h*=1.09;
  // Saffron caps distinguish route markers from the cinema posters.
  box(0,2.11+h/2+.13,0,w+.22,.13,.18,0xffb839);
  for(let j of [-1,1])box(j*w*.41,.93,0,.125,.21,.13,0xffbf3c)
 }
 for(let j of [-1,1]){box(j*w*.41,1.23,0,.104,2.62,.113,0x4b4432);box(j*w*.41,.36,0,.18,.74,.2,cream)}
 box(0,2.11,0,w+.13,h+.13,.12,cream);box(0,2.11,0,w+.045,h+.046,.14,0x105859);
 printArt([-w/2,2.11+h/2,-.074],[w/2,2.11+h/2,-.074],[w/2,2.11-h/2,-.074],[-w/2,2.11-h/2,-.074],id);frame()
}
function cable(z,side){
 let p=at(z,side*4.84,-.28);frame(p);tube([0,0,0],[0,6.8,0],.114,.072,0x897965);
 for(let y of [5.7,6.35]){box(0,y,0,1.44,.087,.105,iron);for(let x of [-.57,.57])tube([x,y,0],[x,y+.18,0],.065,.044,0x404445)}
 for(let height of [.7,1,1.3])box(0,height,0,.219,.145,.217,height===1?iron:cream);
 frame();if(z>=704&&z<800||z===608||z===1120)return;
 for(let x of [-.57,.57]){let a=add(p,[x,6.5,0]),b=at(z+32,side*4.84+x,6.22),pt=t=>add(blend(a,b,t),[0,-.68*sin(t*PI),0]);for(let i=0;i<8;i++)rod(pt(i/8),pt((i+1)/8),.013,iron,3)}
}
function flowering(z,side){
 let p=at(z,side*r(2.58,3.3),-.026),c=pick([cream,0xffb52b,0xff7232]);
 for(let j=0;j<6;j++){let q=add(p,[r(-.19,.19),r(.19,.42),r(-.22,.22)]);tri(add(q,[-.052,0,0]),add(q,[.037,.045,0]),add(q,[.034,-.058,.01]),c,2);tri(p,add(p,[.04,0,0]),q,0x678430,2)}
}
function terrain(index,detail){
 rand=rng(index*37281+16035);let from=index*32,to=from+32;
 for(let z=from;z<to;z+=2){
 let i=zone(z),canal=i===4,bridge=z>=648&&z<672,river=i===6,street=i===3||i===7;
 let edges=[-2.34,-2.03,-1.15,-.71,.71,1.15,2.03,2.34],tones=[0xba8350,0xd49a5f,0xe8b679,0xdba569,0xe8b679,0xd49a5f,0xba8350];
 if(bridge)panels(z,z+2,-2.64,2.64,0,0xc6a37c,1);
 else for(let j=0;j<7;j++)panels(z,z+2,edges[j],edges[j+1],0,tones[j],1);
 for(let S of [-1,1]){
 if(bridge){
 panels(z,z+2,S*2.54,S*120,-1.52,0x248995,4);
 let a=at(z,S*2.41),b=at(z+2,S*2.41);tube(a,add(a,[0,1.04,0]),.12,.103,cream,5);
 for(let h of [.36,.85])rod(add(a,[0,h,0]),add(b,[0,h,0]),.069,cream);continue}
 let water=canal&&((z<BRIDGE&&S===1)||(z>=BRIDGE&&S===-1))||river&&S===1;
 let paddy=!street&&!water&&i!==2,waterEdge=river?5.8:4.35;
 panels(z,z+2,2.34*S,waterEdge*S,-.027,street?0xb7895b:0x93a33d,1);
 if(water){
 let limit=river?165:20;
 for(let d=waterEdge;d<limit;d+=8)panels(z,z+2,d*S,min(d+8,limit)*S,-.48,0x288b98,4);
 quad(at(z,waterEdge*S,-.026),at(z+2,waterEdge*S,-.026),at(z+2,waterEdge*S,-.55),at(z,waterEdge*S,-.55),0x715f35);
 if(!river)panels(z,z+2,20*S,112*S,-.23,0x90a331,1)
 }else{
 panels(z,z+2,waterEdge*S,180*S,-.11,street?0xb18c63:i===2?0x628032:0x919f32,1);
 if(paddy){
 let shades=[0x92b437,0x749c2b,0xc0bc3b,0x93ad2f,0x789c31,0xc5bd4b];
 for(let j=0;j<4;j++){
 let d=4.35+j*9,c=shades[((floor(z/26)+j*3+S*2)%6+6)%6];
 panels(z,z+2,d*S,(d+.41)*S,-.063,0x526e31);
 panels(z,z+2,(d+.41)*S,(d+9)*S,-.059,c,1);
 if(z%26===0)panels(z,z+.52,d*S,(d+9)*S,-.028,0x6d6c32);
 let count=detail?(j===0?60:j===1?19:8):6;
 for(let b=0;b<count;b++){let X=d+.48+(b%10)*.83+r(0,.3),Z=z+r(0,2),p=at(Z,X*S,-.085);grass(...p,r(.28,.58),tone(c,r(.82,1.36)),detail&&j===0?4:2)}
 }
 if(i===1&&S===-1)panels(z,z+2,-5.94,-4.34,-.021,0x51a0a3,4)
 }}
 if(detail&&!street&&abs(z-GATE)>5){
 for(let j=0;j<33;j++){let Z=z+r(0,2),p=at(Z,S*r(2.39,4.3),-.038);grass(...p,r(.13,.52),pick([0x577827,0xa7b633,0x6f903c,0xb8b947]),4)}
 if(rand()<.68)flowering(z,S);
 for(let j=0;j<8;j++){let Z=z+r(0,2),p=at(Z,S*r(1.5,2.32),.01);disc(...p,r(.028,.09),r(.025,.17),pick([0xc48852,0xf9c684,0x916031]),5)}
 }
 }}
 for(let z=from;z<to;z+=4){
 let i=zone(z);if(abs(z-GATE)<8||abs(z-BRIDGE)<13||z>1150)continue;
 for(let side of [-1,1]){
 rand=rng(z*719+13291+side*45143);
 let wet=(side===1&&i===6)||(i===4&&(z<660?side===1:side===-1));
 if(!wet){
 if((i===2||z%16===0&&i!==3&&i!==7)&&!(z===16&&side===1)){
 let p=at(z+r(-.55,.55),side*r(5.9,8.8),-.21);palm(...p,r(6.5,11),detail);
 if(side>0&&i!==4){for(let j=0;j<7;j++){let Z=z-j*.73;disc(...at(Z,max(-1.85,2.1-j*.57),.012),r(.85,1.98),.38,0xaa7746,9,0,-.21)}}}
 if(i===2||(z%12===0&&i!==3&&i!==7)){
 let Z=z+r(0,3);for(let j=0;j<3;j++){let p=at(Z+j*.63,side*r(3.79,4.32),-.082);oval(...p,r(.48,1.2),r(.42,1.04),.9,pick(leaves),6,3,3)}
 }
 if(i===2&&z%8===0)tree(...at(z,side*13,-.3),r(5,9))
 }
 rand=rng(z*347+917+side*26513);
 if(z%8===0){
 let D=wet?(i===6?110:26):r(24,61);
 if(i!==6||side<0){if(z%16===0)palm(...at(z,side*D,-.42),r(9,15),false);tree(...at(z,side*(D+8),-.43),r(6,12))}
 }
 }}
 if(from<1130&&![736,768,640,672].includes(from))cable(from,-1);
 rand=rng(index*719+13291);
 if(index===0){directionBoard(16,1,0);palm(...at(8,-4.8,-.1),8.1,true);tree(...at(36,10,-.25),8);palm(...at(23,6,-.12),9.6,true)}
 if(index===4)directionBoard(149,1,1,2.4,1.2);
 scenery(index,detail);
 return finish()
}
function skyLayer(){
 rand=rng(5723);let colors=[0x95a39a,0x517e74,0x417467];
 for(let j=0;j<3;j++){let last,base;
 for(let i=0;i<=140;i++){let a=i*TAU/140,D=205-45*j,H=8+(2-j)*6+sin(7*a+j*3)*4+cos(a*15+j*7)*3+r(-2,2),X=D*cos(a),Z=D*sin(a),top=[X,H,Z],bottom=[X,-18,Z];
 if(i)quad(last,base,bottom,top,colors[j],7);last=top;base=bottom}}
 rand=rng(345);
 for(let j=0;j<52;j++){
 let a=TAU*j/52,y=r(20,83),w=r(7,32);
 frame([sin(a)*171,y,cos(a)*171],a);
 for(let i=0;i<8;i++){let x=i/8-.5;oval(x*w,y*.002+(1-abs(x)*2)*w*.038,0,r(.08,.22)*w,r(.05,.16)*w*(1.21-abs(x)*1.8),2,i%2?0xffe4b6:0xffedc9,6,4,8)}
 }return finish()
}
