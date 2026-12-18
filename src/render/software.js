// CPU reference path for deterministic stills, trailer frames and fallback displays.
function raster(items,camera,time,P,w,h,tex,out){
 const {eye,f,right,u,scale}=camera,dist=h*.5*scale,D=new Float32Array(w*h),pixels=out||new Uint8ClampedArray(4*w*h);
 const sun=unit([.51,.198,1]),vf=dot(sun,f),vu=dot(sun,u),vr=dot(sun,right);
 let b=0;
 for(let y=0;y<h;y++){let a=(h/2-y)/dist;
 for(let x=0;x<w;x++){
 let l=(x-w/2)/dist,m=1/sqrt(1+l*l+a*a),q=clamp((f[1]+u[1]*a)*m*1.65),v=(vf+vu*a+vr*l)*m,
 glow=v>.9983?1:v>.62?clamp(pow(v,19)*.62+pow(v,230)*.31):0,sky=pow(q,.76);
 for(let j=0;j<3;j++)pixels[b++]=mix(mix(P[1][j],P[0][j],sky),P[2][j],glow);pixels[b++]=255
 }}
 let X=[0,0,0],Y=[0,0,0],Z=[0,0,0],U=[0,0,0],V=[0,0,0],C=[0,0,0],k;
 function draw(){
 let minx=max(0,Math.ceil(min(X[0],X[1],X[2]))),maxx=min(w-1,floor(max(X[0],X[1],X[2]))),miny=max(0,Math.ceil(min(Y[0],Y[1],Y[2]))),maxy=min(h-1,floor(max(Y[0],Y[1],Y[2])));
 if(minx>maxx||miny>maxy)return;
 let dx=X[1]-X[0],dy=Y[1]-Y[0],ex=X[2]-X[0],ey=Y[2]-Y[0],det=dx*ey-dy*ex;if(abs(det)<.001)return;
 let du=ey/det,dv=-dy/det;
 for(let y=miny;y<=maxy;y++){
 let p=((minx-X[0])*ey-(y-Y[0])*ex)/det,q=(dx*(y-Y[0])-dy*(minx-X[0]))/det;
 for(let x=minx,i=y*w+x;x<=maxx;x++,i++,p+=du,q+=dv){
 if(p<-.00001||q<-.00001||p+q>1.00001)continue;
 let a=1-p-q,d=Z[0]*a+Z[1]*p+Z[2]*q;if(d<D[i])continue;D[i]=d;let o=i*4;
 if(k===5&&tex){
 let tx=floor((a*U[0]+p*U[1]+q*U[2])/d*tex.width),ty=floor((a*V[0]+p*V[1]+q*V[2])/d*tex.height),j=(ty*tex.width+tx)*4;pixels[o]=tex.data[j];pixels[o+1]=tex.data[j+1];pixels[o+2]=tex.data[j+2]
 }else{
 let m=k===4?1+.085*sin(40/d+x*.09+time*2)+.06*cos(y*17+x*.033):k===1?1+.04*(((x*77+y*61+x*y*13)&255)/255-.5):1;
 pixels[o]=C[0]*m;pixels[o+1]=C[1]*m;pixels[o+2]=C[2]*m
 }
 }
 }}
 for(let ar of items)for(let i=0;i<ar.length;i+=27){
 k=ar[i+6];let depth=0,cut=false;
 for(let m=0;m<3;m++){let j=i+m*9;
 let x=ar[j]-((k===7||k===8)?0:eye[0]),y=ar[j+1]-((k===7||k===8)?0:eye[1]),z=ar[j+2]-((k===7||k===8)?0:eye[2]);
 if(k===2||k===3)x+=sin(time*1.94+ar[j+2]*.94+ar[j]*.39)*sin(ar[j+1]*1.7)*(k===2?.064:.086);
 let d=x*f[0]+y*f[1]+z*f[2];
 if(d<.045){cut=true;break}
 depth+=d;Z[m]=1/d;X[m]=.5*w+(x*right[0]+z*right[2])*dist/d;Y[m]=.5*h-(x*u[0]+y*u[1]+z*u[2])*dist/d;U[m]=ar[j+7]/d;V[m]=ar[j+8]/d
 }
 if(cut)continue;
 let fog=k===7?clamp(depth/960,.18,.68):k===8?.26:k===6?0:1-Math.exp(-((depth/282)**2));
 for(let j=0;j<3;j++)C[j]=mix(k===4?P[4][j]:ar[i+3+j]*(k===6?1:P[5][j]),P[1][j],fog);
 draw()
 }
 return pixels
}
