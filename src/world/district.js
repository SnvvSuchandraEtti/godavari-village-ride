// A painted ground map is generated once, entirely offline. Paths and contact
// shadows share one texture, so there are no floating decals on the slope.
function paintDelta(){
 const map=document.createElement('canvas');map.width=map.height=2048;
 const g=map.getContext('2d');g.scale(16,16);g.translate(64,32);
 rand=rng(105);
 g.fillStyle='#87ad51';g.fillRect(-64,-32,128,128);
 for(let i=0;i<2800;i++){
  g.fillStyle=pick(['#cad75528','#44744727','#53794528']);
  g.beginPath();g.ellipse(r(-64,64),r(-24,84),r(.3,5),r(.2,2),0,0,TAU);g.fill()
 }
 for(let i=-55;i<55;i+=11)for(let j=21;j<72;j+=13){
  if(abs(i+5)<11&&j<46)continue;
  g.fillStyle=pick(['#bdc634','#9ebe32','#cfcb4b','#78af3c']);g.fillRect(i,j,10.73,12.7);
  g.fillStyle='#536c2542';for(let a=0;a<10;a++)g.fillRect(i+a*1.08,j,.28,12.7)
 }
 for(let [x,z] of houses){
  g.fillStyle='#d1a469';g.fillRect(x-5,z-5,10,10)
 }
 function stroke(offset,width,color){
  g.lineCap=g.lineJoin='round';g.strokeStyle=color;
  for(let {X,Z,dx,dz,l,w} of segments){
   let x=X+offset*w*dz/sqrt(l),z=Z-offset*w*dx/sqrt(l);
   g.lineWidth=width*w;g.beginPath();g.moveTo(x,z);g.lineTo(x+dx,z+dz);g.stroke()
  }
 }
 stroke(0,2.23,'#87913f');stroke(0,2,'#b98753');stroke(0,1.87,'#d7a467');
 for(let d of [-1,1]){stroke(.42*d,.32,'#eaba7c');stroke(.56*d,.037,'#b7804a')}
 for(let i=0;i<33000;i++){
  let x=r(-62,62),z=r(-24,84),a=r(.025,.18);
  g.fillStyle=pick(['#ffefb044','#5935192e','#ffefb03c']);g.fillRect(x,z,a,a*.7)
 }
 for(let i=-64;i<64;i+=.1){
  g.fillStyle='#e2b775';g.fillRect(i,shore(i)-1.65,.11,4);
  g.fillRect(i,-27,.11,4.6-2*sin(i*.13))
 }
 for(let [x,z] of houses){g.fillStyle='#422a2f66';g.fillRect(x-5.6,z-6,9.2,10)}
 for(let [x,z,h,t] of woods){
  let X=x-h*.4,Z=z-h*.64;
  g.strokeStyle='#1a372855';g.lineWidth=.35;
  g.beginPath();g.moveTo(x,z);g.lineTo(X,Z);g.stroke();
  for(let i=0;i<16;i++){
   let a=i*2.4;
   g.fillStyle=t?'#19362a2d':'#23352851';
   g.beginPath();g.ellipse(X+cos(a)*1.48,Z+sin(a)*1.48,t?r(.9,2.3):r(1,2),t?1.4:.34,a,0,TAU);g.fill()
  }
 }
 return map
}
const deltaPalette=[[40,148,207],[255,225,171],[255,251,208],[88,142,134],[26,143,157],[1.04,1.015,.96]];
function floodplain(){
 frame();
 for(let x=-64;x<64;x+=2)for(let z=-28;z<88;z+=2){
  if(bank(x,z)<-3)continue;
  const node=(X,Z)=>[X,ground(X,Z),Z],A=node(x,z),B=node(x+2,z),C=node(x+2,z+2),D=node(x,z+2);
  let shade=fields(x,z)?0xacbc39:0x86b34d;
  if(verge(x+.5,z+.5)<0)shade=0xdaa361;
  for(let p of [A,B,C,A,C,D])vertex(p,rgb(shade),9,(p[0]+64)/128,(p[2]+32)/128)
 }
 for(let x=-160;x<160;x+=10)for(let z=-130;z<170;z+=10){
  if(bank(x,z)>21)continue;
  quad([x,-.46,z],[x+10,-.46,z],[x+10,-.46,z+10],[x,-.46,z+10],teal,4)
 }
 // Reeds and silhouettes across the channel give the river a far bank.
 rand=rng(125);
 for(let side of [-1,1])for(let j=-15;j<16;j++){
  let x=j*8,z=side>0?134+4*sin(j*.63):-52+cos(j)*4;
  oval(x,-.56,z,12,1.8,6,0x627a40,6,3);
  oval(x,1,z,8,r(2,6),4,0x376e48,6,3);
  if(j%2)palm(x,0,z,r(7,13),false)
 }
 for(let x of [-84,84])for(let z=-55;z<130;z+=9){
  oval(x,-1,z,8,2,14,0x709445,6,3);oval(x,1,z,5,r(3,6),7,0x497445,6,3)
 }
 return finish()
}
function shrine(){
 frame([40,ground(40,15),15],PI/2);
 box(0,.23,0,6.5,.65,6.5,0xc57643);box(0,1.9,0,5.6,3.1,5.5,cream);
 for(let i=-4;i<=4;i++)box(i*.64,1.87,-2.78,.29,3,.06,0xbf422c);
 box(0,1.56,-2.9,1.74,2.4,.2,0x532537);
 for(let i=0;i<5;i++){
  let y=3.32+i*1.15,w=6.7-i*1.04;
  box(0,y,0,w,.25,w*.9,0xb4412e);box(0,y+.24,0,w+.18,.24,w*.9+.13,saffron);
  box(0,y+.73,0,w-.64,.76,w*.8,cream);
  for(let d of [-1,1])for(let j=-2;j<=2;j++){
   oval(j*w*.169,y+.74,d*w*.39,.24,.39,.25,j%2?teal:rust,6,3);
   oval(j*w*.169,y+.98,d*w*.39,.13,.19,.14,saffron,5,3)
  }
 }
 tube([0,9,0],[0,10,0],1.5,.3,rust,10);oval(0,10,0,.32,.45,.32,saffron);
 rod([0,10,0],[0,12,0],.035,wood);tri(W([0,12,0]),W([1.9,11.7,0]),W([0,11.22,0]),0xff641b,3);
 frame()
}
function landing(){
 // The top of the stone stair is flush with the bank. Water stays below it.
 for(let i=0;i<9;i++){
  box(0,-.48-i*.083,82+i*.54,8.6,.98,.58,i%2?0xb68464:0xc99770);
  for(let d of [-1,1])box(d*4.18,-.36-i*.083,82+i*.54,.28,1.12,.56,cream)
 }
 for(let z of [78,81]){
  for(let d of [-1,1]){
   box(d*4,2,z,.25,4.3,.25,teal);
   for(let i=0;i<9;i++)box(d*4,.12+i*.47,z,.27,.18,.27,cream);
   oval(d*4,4.3,z,.23,.29,.23,saffron)
  }
  bunting([-4,4.1,z],[4,4.1,z],.56,z===81)
 }
 for(let d of [-1,1]){
  for(let i=0;i<4;i++)box(d*4.58,.24,78+i,.74,.57,.92,rust);
  for(let j=0;j<4;j++)blossoms(d*5,78+j,0xff8220);
  for(let i=0;i<4;i++)tube([d*5,.45,78+i],[d*5,.9,78+i],.18,.32,0xb94c2b,8);
 }
 frame()
}
function mill(t,base=false){
 frame([-38,ground(-38,55),55],1);
 if(base){
  for(let d of [-1,1])for(let e of [-1,1]){
   rod([1.2*d,0,1.2*e],[.21*d,7,.21*e],.072,iron);
   rod([1.2*d,0,1.2*e],[-.6*d,4,.6*e],.036,iron)
  }
  box(0,7,0,.85,.64,1,rust)
 }else{
  for(let i=0;i<12;i++){
   let a=i*TAU/12+t*.65,pt=(u,h)=>[cos(a+u)*h,7+sin(a+u)*h,-.58];
   rod(pt(0,0),pt(0,2.3),.023,iron,3);
   face(pt(0,1),pt(.17,1),pt(.35,2.34),pt(0,2.34),i%3?cream:rust)
  }
  oval(0,7,-.66,.26,.26,.18,rust)
 }
 frame()
}
function villageBlock(){
 rand=rng(541);
 for(let [x,z,id] of houses)home(z,Math.sign(x),id,[x,ground(x,z)-.09,z],Math.sign(x)*PI/2);
 for(let z of [0,9.7,18]){
  bunting([-5,4.5,z],[5,4.5,z],.88);
  for(let x of [-5,5])rod([x,0,z],[x,4.55,z],.048,wood)
 }
 for(let z of [-3,5,12.8])muggu(0,ground(0,z)+.043,z);
 person(-3.14,ground(-3,4),4,0xc93453,0,true);person(3.12,ground(3,6),6,teal);
 shrine();
 return finish()
}
function blossoms(x,z,c){
 let y=ground(x,z);
 for(let j=0;j<6;j++){
  let X=x+r(-.44,.44),Z=z+r(-.32,.32),h=y+r(.28,.72),p=[X,h,Z];
  tri([X-.09,y-.12,Z],[X+.07,y-.12,Z],p,0x347346,2);
  for(let i=0;i<5;i++){
   let a=i*TAU/5,q=u=>[X+cos(u)*.112,h+sin(u)*.093+.03,Z+.045*cos(u)];
   tri(p,q(a-.51),q(a+.51),i%2?c:tone(c,1.26),2)
  }
  tri([X-.05,h-.03,Z-.04],[X+.05,h-.03,Z-.04],[X,h+.052,Z-.05],0xffcb32,2)
 }
}
function patchDelta(X,Z,detail){
 rand=rng(773+X*5323+Z*873);
 for(let [x,z,h,type] of woods)if(x>=X&&x<X+16&&z>=Z&&z<Z+16){
  if(type)tree(x,ground(x,z)-.16,z,h);else palm(x,ground(x,z)-.15,z,h,detail)
 }
 rand=rng(941+X*225+Z*713);
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  let x=X+i+.5,z=Z+j+.5,d=bank(x,z),edge=verge(x,z);
  if(d<1.45||edge<.32||z>76&&abs(x)<3.3)continue;
  let field=fields(x,z),y=ground(x,z);
  if(field){
   let green=sin(x*.3+z*.21)>.25;
   let col=green?0x96bf28:0xd4cd3c;
   for(let n=0;n<(detail?7:1);n++){
    let u=x+r(-.41,.41),v=z+r(-.48,.48),h=r(.36,.68),w=detail?.095:.36;
    let head=[u+.14,y+h,v+.02];
    tri([u-w,y-.1,v-.07],[u+w,y-.1,v+.08],head,tone(col,r(.7,1.24)),2);
    if(detail&&n%2===0)tri(head,[u+.23,y+h+.11,v],[u+.17,y+h+.175,v],green?0xe6eb64:0xffe177,2)
   }
  }else if(rand()<.32)grass(x,y-.046,z,r(.16,.48),pick(leaves),detail?6:2);
  if(detail&&(d<3.8||edge<1.08||z>73&&abs(x)<9&&abs(x)>4)&&rand()<.51)
   blossoms(x,z,pick([0xff493e,0xe62b78,0xff9b0e,cream]))
 }
 return finish()
}
function movingDelta(s,t){
 frame();mill(t);
 for(let j=0;j<3;j++){
  let x=[-8,9,18][j]+.31*sin(t*.5+j),z=shore(x)+4+j;
  boat(x,-.45+.055*sin(t*1.68+j),z,1.4+j*.35,[rust,teal,0x244868][j])
 }
 let ferry=-46+88*(.5+.5*sin(t*.048));
 frame([ferry,-.33,104],PI/2);
 box(0,.14,0,2.6,.67,10,0x1a5356);box(0,.49,0,2.64,.12,10,cream);
 for(let d of [-1,1])for(let i=-3;i<=3;i++)rod([d,0,i],[d,2.44,i],.045,wood);
 box(0,2.4,0,2.57,.21,7.54,rust);box(0,1.28,2,2,1.61,1.62,cream);frame();
 for(let i=0;i<14;i++){
  let a=.25*t+i*1.72,x=-24+cos(a)*12+i*2,z=63+sin(a)*10,h=4.8+2*sin(a*.7)+i*.37;
  let flap=sin(i+t*5)*.36;
  for(let d of [-1,1]){
   tri([x,h,z],[x+d*.34,h+flap*.62+.11,z],[x,h,z-.24],cream);
   tri([x+d*.34,h+flap*.62+.11,z],[x+d*.71,h+flap,z-.16],[x,h,z-.24],cream)
  }
 }
 bikeShadow(s);rider(s,t);return finish()
}
// Static batches are split once so turning away from town also removes its
// roof tiles and porch details from the vertex workload.
function tiles(data,width,sky=false){
 const chunks=new Map();
 for(let j=0;j<data.length;j+=27){
  let x=floor(data[j]/width),z=floor(data[j+2]/width),key=x+':'+z;
  if(!chunks.has(key))chunks.set(key,{x:(x+.5)*width,z:(z+.5)*width,r:width*.74,values:[],sky});
  let tile=chunks.get(key);
  for(let k=j;k<j+27;k+=9)tile.r=max(tile.r,hypot(data[k]-tile.x,data[k+2]-tile.z));
  for(let k=j;k<j+27;k++)tile.values.push(data[k])
 }
 return [...chunks.values()].map(({values,...meta})=>({...meta,data:new Float32Array(values)}))
}
function deltaStream(){
 const fixed=[...tiles(skyLayer(),96,true),...tiles(floodplain(),48),...tiles(villageBlock(),16)];
 landing();mill(0,true);fixed.push(...tiles(finish(),32));
 const cache=new Map();
 return (s,t,q,c)=>{
  let list=[],used=new Set();
  const tan=c.aspect/c.scale,sep=sqrt(1+tan*tan);
  function visible(x,z,r){
   let along=x*c.f[0]+z*c.f[2],lateral=abs(x*c.right[0]+z*c.right[2]);
   // Expand the cone for the top of a palm and the angled high view.
   return along>=-r-abs(c.f[1])*18&&lateral<=tan*(along+abs(c.f[1])*22)+sep*r
  }
  for(let o of fixed)if(visible(o.x-(o.sky?0:c.eye[0]),o.z-(o.sky?0:c.eye[2]),o.r+(o.sky?12:0)))list.push(o.data);
  for(let X=-64;X<64;X+=16)for(let Z=-32;Z<96;Z+=16){
   let x=X+8-c.eye[0],z=Z+8-c.eye[2],d=hypot(x,z);
   if(d>65+q*14||!visible(x,z,16))continue;
   let high=d<19+q*7,key=X+','+Z+','+high;
   if(!cache.has(key))cache.set(key,patchDelta(X,Z,high));
   used.add(key);list.push(cache.get(key))
  }
  if(cache.size>88)for(let key of cache.keys())if(!used.has(key))cache.delete(key);
  list.push(movingDelta(s,t));return list
 }
}
