// Triangle stream. Each vertex: world xyz, painted sRGB, material, atlas uv.
const {sin,cos,abs,sqrt,min,max,pow,PI,floor,atan2,hypot}=Math,TAU=PI*2;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t,
smooth=t=>clamp(t)**2*(3-2*clamp(t)),ease=(a,b,t)=>smooth((t-a)/(b-a)),
blend=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)],
add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],
mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
unit=a=>mul(a,1/(hypot(...a)||1)),up=[0,1,0];
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
let rand=rng(369),r=(a,b)=>mix(a,b,rand()),pick=a=>a[floor(rand()*a.length)];
const END=1152,GATE=786,BRIDGE=660,road=z=>9*sin(z*.027)+4*sin(z*.051)-3*sin(z*.012),
grade=z=>.53*sin(z*.039)+.28*sin(z*.078)+1.3*ease(611,653,z)*(1-ease(667,711,z)),
slope=z=>(road(z+.1)-road(z-.1))*5,at=(z,x=0,y=0)=>[road(z)+x,grade(z)+y,z],
stops=[[0,'Velugupalli','వెలుగుపల్లి'],[90,'Paddy fields','వరి పొలాలు'],[258,'Coconut grove','కొబ్బరి తోట'],[401,'Market street','సంత వీధి'],[565,'Canal road','కాలువ గట్టు'],[727,'Level crossing','రైల్వే గేటు'],[844,'Godavari bank','గోదావరి తీరం'],[1060,'Sri Lakshmi Theatre','శ్రీ లక్ష్మి థియేటర్']];
function zone(z){let i=0;while(i<7&&z>=stops[i+1][0])i++;return i}
const spots=[[16,'Village gate','ఊరి ప్రవేశం'],[139,'Egrets in the rice','వరి పొలంలో కొంగలు'],[315,'Coconut lane','కొబ్బరి తోట'],[475,'Tea under the banyan','మర్రి చెట్టు కింద టీ'],[660,'Canal bridge','కాలువ వంతెన'],[777,'The local train','ప్యాసింజర్ రైలు'],[967,'Sunset landing','రేవు'],[1149,'First day, first show','తొలి ఆట']];
const palettes=[
[[62,155,203],[255,238,193],[255,250,201],[94,153,150],[31,144,165],[1.04,1.07,1.09]],
[[56,137,182],[255,198,134],[255,251,183],[103,127,121],[35,131,140],[1.064,1,.90]],
[[36,47,98],[234,121,104],[255,209,139],[82,76,113],[44,88,123],[.66,.69,.87]]
];
const rgb=c=>Array.isArray(c)?c:[c>>16&255,c>>8&255,c&255],tone=(c,m)=>mul(rgb(c),m);
let batch=new Float32Array(1024*1024),size=0,origin=[0,0,0],yaw=0,roll=0,pitch=0;
function frame(o=[0,0,0],a=0,b=0,c=0){origin=o;yaw=a;roll=b;pitch=c}
function W([x,y,z]){
 if(roll)[x,y]=[x*cos(roll)-y*sin(roll),x*sin(roll)+y*cos(roll)];
 if(pitch)[y,z]=[y*cos(pitch)+z*sin(pitch),-y*sin(pitch)+z*cos(pitch)];
 return [origin[0]+x*cos(yaw)+z*sin(yaw),origin[1]+y,origin[2]-x*sin(yaw)+z*cos(yaw)]
}
function vertex(p,c,k,u=0,v=0){
 if(size+9>batch.length){let temp=new Float32Array(batch.length*2);temp.set(batch);batch=temp}
 batch[size++]=p[0];batch[size++]=p[1];batch[size++]=p[2];
 batch[size++]=c[0];batch[size++]=c[1];batch[size++]=c[2];batch[size++]=k;batch[size++]=u;batch[size++]=v
}
function tri(a,b,d,col,k=0){let c=rgb(col);vertex(a,c,k);vertex(b,c,k);vertex(d,c,k)}
function quad(a,b,c,d,col,k=0){tri(a,b,c,col,k);tri(a,c,d,col,k)}
function face(a,b,c,d,col,k=0){quad(W(a),W(b),W(c),W(d),col,k)}
function printArt(a,b,c,d,id){let f=(p,u,v)=>vertex(W(p),[255,255,255],5,(id%4+u*.994+.003)/4,(floor(id/4)+v*.99+.005)/4);
 f(a,0,0);f(b,1,0);f(c,1,1);f(a,0,0);f(c,1,1);f(d,0,1)}
function box(x,y,z,w,h,l,c,k=0){
 let a=x-w/2,b=x+w/2,d=y-h/2,e=y+h/2,f=z-l/2,g=z+l/2;
 let A=W([a,d,f]),B=W([b,d,f]),C=W([b,e,f]),D=W([a,e,f]),E=W([a,d,g]),F=W([b,d,g]),G=W([b,e,g]),H=W([a,e,g]);
 quad(A,B,C,D,tone(c,.87),k);quad(E,F,G,H,tone(c,1.05),k);quad(A,D,H,E,tone(c,.72),k);quad(B,C,G,F,tone(c,.96),k);quad(D,C,G,H,tone(c,1.17),k);quad(A,B,F,E,tone(c,.55),k)
}
function tube(a,b,ra,rb,c,n=6,caps=true,k=0){
 let dir=unit(sub(b,a)),s=unit(cross(dir,abs(dir[1])>.93?[1,0,0]:up)),t=cross(dir,s),u,v;
 for(let i=0;i<=n;i++){let h=i*TAU/n,N=add(mul(s,cos(h)),mul(t,sin(h))),p=W(add(a,mul(N,ra))),q=W(add(b,mul(N,rb)));
 if(i){quad(u,v,q,p,tone(c,.88+.16*N[0]+.18*N[1]+.07*N[2]),k);
 if(caps){tri(W(a),u,p,tone(c,.7),k);tri(W(b),v,q,tone(c,1.09),k)}}u=p;v=q}
}
const rod=(a,b,d,c,n=5)=>tube(a,b,d,d,c,n,false);
function oval(x,y,z,w,h,l,c,n=7,m=4,k=0){
 let prev;
 for(let j=0;j<=m;j++){let a=PI*(j/m-.5),row=[];
 for(let i=0;i<=n;i++){let b=i*TAU/n,p=W([x+w*cos(b)*cos(a),y+h*sin(a),z+l*sin(b)*cos(a)]);row.push(p);
 if(j&&i){let col=tone(c,.89+.22*sin(a-1.3/m)+.12*cos(b-1)*cos(a));
 if(j!==1)tri(prev[i-1],prev[i],p,col,k);if(j!==m)tri(prev[i-1],p,row[i-1],col,k)}}
 prev=row}
}
function disc(x,y,z,w,l,c,n=12,k=0,skew=0){let p=W([x,y,z]),q;
 for(let i=0;i<=n;i++){let a=i*TAU/n,v=W([x+w*cos(a)+skew*sin(a),y,z+l*sin(a)]);if(i)tri(p,q,v,c,k);q=v}}
function finish(){let out=batch.slice(0,size);size=0;frame();return out}
const iron=0x27343a,cream=0xffedbd,teal=0x127979,saffron=0xf9ad33,rust=0xc55330,wood=0x7a4931,leaves=[0x507532,0x749133,0x2e6743,0x427934,0x729e47],ink=0x242032;
