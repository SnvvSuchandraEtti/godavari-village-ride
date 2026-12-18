// WebGL 2. One opaque draw per visible section plus the sky and moving actors.
function gpuRenderer(canvas,tex){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(!gl)return null;
 const common=`#version 300 es
 precision highp float;
 precision highp int;
 uniform vec3 eye,fore,side,vert,zenith,horizon,sun,sea,tint;
 uniform float aspect,zoom,clock,reach;
 `;
 function program(vertex,fragment){
 const p=gl.createProgram();
 for(let [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
 let sh=gl.createShader(type);gl.shaderSource(sh,common+source);gl.compileShader(sh);
 if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
 gl.attachShader(p,sh);gl.deleteShader(sh)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 const background=program(`out vec2 st;
 void main(){st=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(st,0.,1.);}`,
 `in vec2 st;out vec4 frag;
 void main(){
 vec3 ray=normalize(fore+(side*st.x*aspect+vert*st.y)/zoom);
 float h=clamp(ray.y*1.65,0.,1.);
 float r=max(0.,dot(ray,normalize(vec3(.51,.198,1.))));
 vec3 col=mix(horizon,zenith,pow(h,.76));
 col=mix(col,sun,clamp(.62*pow(r,19.)+.31*pow(r,230.)+smoothstep(.99822,.9984,r),0.,1.));
 frag=vec4(col,1.);
 }`);
 const scene=program(`
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 col;
 layout(location=2) in float mode;
 layout(location=3) in vec2 tex;
 out vec3 color; out vec3 world;out vec2 uv;flat out int k;
 void main(){
 k=int(mode+.1);world=pos;uv=tex;
 if(k==2||k==3)world.x+=sin(clock*1.94+pos.z*.94+pos.x*.39)*sin(pos.y*1.7)*(k==2?.064:.086);
 if(k==8)world.x+=sin(clock*.034)*5.;
 vec3 d=world-((k==7||k==8)?vec3(0.):eye);float z=dot(d,fore);
 gl_Position=vec4(dot(d,side)*zoom/aspect,dot(d,vert)*zoom,1.00036*z-.096,z);
 color=col/255.*(k==6?vec3(1.):tint);
 }`,`
 in vec3 color; in vec3 world; in vec2 uv;flat in int k;
 uniform sampler2D art,delta;
 out vec4 frag;
 float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
 void main(){
 float d=1./gl_FragCoord.w;vec3 c=color;
 float fog=1.-exp(-d*d/(reach*reach));
 if(k==9){
 c=texture(delta,uv).rgb*tint;
 float shade=sin(world.x*.18+clock*.22)+sin(world.z*.33+world.x*.08+clock*.28);
 c*=1.-.13*smoothstep(.3,1.88,shade);
}
 if(k==1||k==9){
 vec2 p=world.xz;
 float grain=hash(floor(p*33.))-.5;
 c*=1.+(.076*grain+.035*sin(p.x*6.+sin(p.y*.38))+.029*(hash(floor(p*3.))-.5))*max(0.,1.-d*.03);
 }
 if(k==4){
 vec2 p=world.xz;
 float w=sin(dot(p,vec2(1.8,6.4))+clock*1.56+sin(p.x*3.3+clock))+sin(dot(p,vec2(1.,11.))-clock*1.02);
 vec3 ray=normalize(world-eye);
 float glint=pow(max(0.,dot(normalize(vec3(.51,-.17,1.)),ray)),15.);
 c=mix(sea,horizon,.16+.11*w+.21*glint);
 c+=vec3(.84,.74,.43)*smoothstep(1.39,1.94,w)*(.13+.58*glint);
 }
 if(k==5)c=texture(art,uv).rgb;
 if(k==6)fog*=.32;
 if(k==7)fog=clamp(d/320.,.18,.68);
 if(k==8)fog=.26;
 frag=vec4(mix(c,horizon,fog),1.);
 }`);
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,tex);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 let deltaTexture;
 gl.useProgram(scene);gl.uniform1i(gl.getUniformLocation(scene,'delta'),1);
 let generation=0;const buffers=new Map(),stream=gl.createBuffer(),locs=new Map(),vao=gl.createVertexArray();
 for(let p of [background,scene]){let dict={};for(let name of 'eye fore side vert aspect zoom clock reach zenith horizon sun sea tint'.split(' '))dict[name]=gl.getUniformLocation(p,name);locs.set(p,dict)}
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 return (items,c,t,P,Q)=>{
 if(P===deltaPalette&&!deltaTexture){
  gl.activeTexture(gl.TEXTURE1);deltaTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,deltaTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paintDelta());gl.generateMipmap(gl.TEXTURE_2D);
  gl.activeTexture(gl.TEXTURE0)
 }
 function set(p){
 gl.useProgram(p);let L=locs.get(p);
 for(let [name,v] of Object.entries({eye:c.eye,fore:c.f,side:c.right,vert:c.u,zenith:mul(P[0],1/255),horizon:mul(P[1],1/255),sun:mul(P[2],1/255),sea:mul(P[4],1/255),tint:P[5]}))if(L[name])gl.uniform3fv(L[name],v);
 for(let [name,v] of Object.entries({aspect:c.aspect,zoom:c.scale,clock:t,reach:[64,84,99][Q]}))if(L[name])gl.uniform1f(L[name],v)
 }
 gl.viewport(0,0,canvas.width,canvas.height);gl.bindVertexArray(null);
 gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);set(background);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);set(scene);gl.bindVertexArray(vao);
 generation++;
 for(let [data,record] of buffers)if(record.used<generation-12){gl.deleteBuffer(record.buffer);buffers.delete(data)}
 for(let i=0;i<items.length;i++){
 let data=items[i],live=i===items.length-1,record=buffers.get(data),buf=record?.buffer;
 if(record)record.used=generation;
 let binding=live?stream:(buf||gl.createBuffer());gl.bindBuffer(gl.ARRAY_BUFFER,binding);
 if(!buf){gl.bufferData(gl.ARRAY_BUFFER,data,live?gl.STREAM_DRAW:gl.STATIC_DRAW);if(!live)buffers.set(data,{buffer:binding,used:generation})}
 for(let [j,count,offset] of [[0,3,0],[1,3,12],[2,1,24],[3,2,28]]){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,count,gl.FLOAT,false,36,offset)}
 gl.drawArrays(gl.TRIANGLES,0,data.length/9)
 }
 }
}
