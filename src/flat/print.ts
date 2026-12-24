// Turns the drawing into a finished picture. Each style has its own process.
import { STYLES, type Style } from './styles';
const FRAG = `precision highp float; out vec4 o; uniform sampler2D uS,uG; uniform vec2 uR,uCam,uHero; uniform float uK,uT,uPx,uFlash,uEdge; uniform int uN; uniform vec3 uPal[128],uRoad,uFace[40]; uniform int uFaces;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec3 S(vec2 p){ return texture(uS,clamp(p/uR,.001,.999)).rgb; } vec4 G(vec2 p){ return texture(uG,clamp(p/uR,.001,.999)); }
// The picture. Only the bare water or road carries a reflection, so plants and petals on top of it stay clean.
vec3 pic(vec2 p,vec3 c,out vec4 g){
  g=G(p); vec2 w=p/uK+uCam; float d=w.y-uEdge; if(d<=0.) return c; float open=1.-smoothstep(.07,.16,distance(c,uRoad)); if(open<=0.) return c;
  float st=uId==3?floor(uT*8.)/8.:uId==4?floor(uT*6.)/6.*.12:uT, wx=w.x, r=(vn(vec2(wx*.022+st*.25,d*.30-st*.9))-.5)*(5.+d*.20)+(vn(vec2(wx*.09,d*.9+st*1.4))-.5)*3.5; if(uId==4) r=floor(r/3.+.5)*2.;
  float pud=smoothstep(.34,.58,vn(vec2(wx*.0042+3.,d*.035))), k=uId==0?.52+.16*pud:uId==1?.30+.42*pud:uId==2?.34+.12*pud:uId==3?.46+.34*pud:.20+.30*pud; k*=(1.-smoothstep(90.,240.,d)*.45)*open;
  vec2 q=(vec2(wx+r,30.-d*1.6)-uCam)*uK; vec3 m=S(q); vec4 mg=G(q); c=mix(c,m,k); g=mix(g,max(g,mg),k*1.1);
  if(uId==0||uId==2){ float b=vn(vec2(wx*.020+st*.35,d*.42-st*.55)), l=smoothstep(.70,.74,b)*open; c+=l*(uId==2?vec3(.20,.24,.20):vec3(.30,.13,.15))*(1.-smoothstep(60.,230.,d)*.5); float gl=step(.93,vn(vec2(wx*.11+st*1.3,d*.8-st*.5)))*open; c=mix(c,uId==2?vec3(1.):vec3(1.,.80,.72),gl*.75); }
  if(uId==4){ float cr=1.-smoothstep(.0,.035,abs(vn(vec2(wx*.013,d*.05))-.5)); c=mix(c,vec3(.86,.93,1.),cr*.35*open); }
  return c; }
// Bristle marks in two directions, changing over from patch to patch
float bristle(vec2 p,float a){ float c=cos(a),s=sin(a); p=vec2(c*p.x+s*p.y,c*p.y-s*p.x); return vn(p*vec2(.040,.40))*.65+vn(p*vec2(.095,.92)+5.)*.35; }
// Each surface has its own hand: sky and ground sweep across, leaves are short dabs, walls and wood run down
float strokes(vec2 p,vec3 k){ float a=0.,b=0.,d=0.; if(k.y<1.){ if(k.x>0.) a=bristle(p,.07); if(k.x<1.) d=bristle(p,1.47); } if(k.y>0.) b=vn(mat2(.62,.78,-.78,.62)*p*vec2(.13,.34)); return mix(mix(d,a,k.x),b,k.y); }
float onFace(vec2 p){ float f=0.; for(int i=0;i<uFaces;i++) f=max(f,1.-smoothstep(.82,1.12,length((p-uFace[i].xy)*vec2(1.,.94))/uFace[i].z)); return f; }
// Lettering stays crisp
float box(vec2 w,vec4 b){ return step(b.x,w.x)*step(w.x,b.z)*step(b.y,w.y)*step(w.y,b.w); }
float letters(vec2 w){ return uEdge>9e4||w.y>-44.||w.y<-732.?0.: min(1.,box(w,vec4(1144.,-338.,1536.,-206.))+box(w,vec4(956.,-732.,1006.,-406.))+box(w,vec4(2700.,-530.,3250.,-434.))+box(w,vec4(4188.,-570.,4712.,-446.))+box(w,vec4(4584.,-250.,4710.,-202.))+box(w,vec4(448.,-330.,700.,-282.))+box(w,vec4(5258.,-330.,5634.,-232.))+box(w,vec4(2124.,-250.,2286.,-206.))+box(w,vec4(6094.,-250.,6256.,-206.))+box(w,vec4(796.,-84.,850.,-44.))+box(w,vec4(3385.,-182.,3453.,-156.))+box(w,vec4(-114.,-149.,-52.,-123.))); }
// Brushwork: each point takes the calmest patch of colour beside it, along a stroke direction that wanders over the wall
void calm(vec3 s,vec3 q,inout vec3 best,inout float sum){ s/=16.; vec3 v=abs(q/16.-s*s); float w=1./(1e-5+pow((v.r+v.g+v.b)*60.,4.)); best+=s*w; sum+=w; }
vec3 paint(vec2 p,vec2 lock,float face){ float a=vn(lock/uPx*.012)*4.5, near=max(1.-smoothstep(.55,1.,length((p-uHero)/(uK*vec2(95.,150.)))),letters(p/uK+uCam)), z=uPx*mix(.86,.34,near); mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a)); vec3 best=vec3(0.); float sum=0.;
  // Four patches of 4 by 4 that share their edges: 49 looks at the picture instead of 64
  vec2 X=m*vec2(1.5,0.)*z,Y=m*vec2(0.,.9)*z; vec3 o=S(p),o2=o*o,s0=o,s1=o,s2=o,s3=o,q0=o2,q1=o2,q2=o2,q3=o2;
  for(int i=1;i<4;i++){ vec3 c=S(p+X*float(i)),d=c*c; s0+=c; q0+=d; s3+=c; q3+=d; }
  for(int i=1;i<4;i++){ vec3 c=S(p+X*float(-i)),d=c*c; s1+=c; q1+=d; s2+=c; q2+=d; }
  for(int i=1;i<4;i++){ vec3 c=S(p+Y*float(i)),d=c*c; s0+=c; q0+=d; s1+=c; q1+=d; }
  for(int i=1;i<4;i++){ vec3 c=S(p+Y*float(-i)),d=c*c; s2+=c; q2+=d; s3+=c; q3+=d; }
  for(int j=1;j<4;j++) for(int i=1;i<4;i++){ vec3 c=S(p+X*float(i)+Y*float(j)); s0+=c; q0+=c*c; }
  for(int j=1;j<4;j++) for(int i=1;i<4;i++){ vec3 c=S(p+X*float(-i)+Y*float(j)); s1+=c; q1+=c*c; }
  for(int j=1;j<4;j++) for(int i=1;i<4;i++){ vec3 c=S(p+X*float(-i)+Y*float(-j)); s2+=c; q2+=c*c; }
  for(int j=1;j<4;j++) for(int i=1;i<4;i++){ vec3 c=S(p+X*float(i)+Y*float(-j)); s3+=c; q3+=c*c; }
  calm(s0,q0,best,sum); calm(s1,q1,best,sum); calm(s2,q2,best,sum); calm(s3,q3,best,sum); best/=sum; return mix(best,o,face); }
float bayer(vec2 p){ ivec2 i=ivec2(mod(p,4.)); int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(m[i.y*4+i.x])+.5)/16.; }
void main(){ vec2 p=vec2(gl_FragCoord.x,uR.y-gl_FragCoord.y),lock=p+uCam*uK,uv=p/uR; vec4 g; vec3 c; float v=length((uv-.5)*vec2(1.,.9));
  if(uId==0){ c=pic(p,S(p),g); vec4 b=vec4(0.); for(int i=0;i<8;i++){ float a=float(i)*.785; b+=G(p+vec2(cos(a),sin(a))*26.*uPx); } g=max(g,b/8.*1.05); c=1.-(1.-c)*(1.-min(g.rgb*.74,vec3(.9))); c=mix(c,c*c*(3.-2.*c),.34); float l=dot(c,vec3(.3,.6,.1)); c=mix(vec3(l),c,1.12); c+=vec3(.10,.03,.02)*smoothstep(.75,.0,distance(uv,vec2(.72,.42))); c*=1.-.26*smoothstep(.45,.82,v); c+=(h(p+fract(uT))-.5)*.014; }
  else if(uId==1){ float jit=floor(uT*5.); float crisp=max(letters(p/uK+uCam),onFace(p)); vec2 off=vec2(1.5,-1.1)*uPx*(1.-.8*crisp); float gr=.5*h(floor(lock/uPx)+.5)+.5*vn(lock/uPx*.62); vec3 cov; for(int i=0;i<3;i++){ vec2 q=p+off*(i==0?1.:i==1?-.15:-1.)+vec2(h(vec2(jit,float(i)))-.5,h(vec2(float(i),jit))-.5)*.5*uPx; vec3 z=pic(q,S(q),g); float a=min(1.,g.a*.9); cov[i]=z[i]*(1.-a)+min(1.,g[i])*a; } gr=mix(gr,.5,.55*crisp);
    vec3 mid=4.*cov*(1.-cov), k=clamp(cov+(gr-.5)*(.06+.21*mid),0.,1.); k*=.95+.05*vn(lock/uPx*.2); c=vec3(.972,.948,.885)*(.985+.03*vn(lock/uPx*.4)); c*=mix(vec3(1.),vec3(.998,.80,.12),k.z); c*=mix(vec3(1.),vec3(1.,.33,.50),k.x); c*=mix(vec3(1.),vec3(.05,.45,.55),k.y); }
  else if(uId==2){ float d=p.y/uK+uCam.y-uEdge; float face=onFace(p); if(d>0.) c=S(p+(vec2(vn(lock/uPx*.12),vn(lock/uPx*.12+7.))-.5)*4.*uPx); else c=paint(p,lock,face); c=pic(p,c,g); vec2 L=lock/uPx; float low=step(0.,p.y/uK+uCam.y-(uEdge>9e4?34.:-6.)); vec3 k=vec3(max(low,smoothstep(.02,.16,c.b-c.r)),smoothstep(.03,.12,c.g-max(c.r,c.b)),0.); float hush=1.-.9*face, s=strokes(L,k), s2=strokes(L+vec2(.7,1.),k); c*=1.+(.13*s-.065)*hush; c+=(s-s2)*.13*hush; c+=(vn(lock/uPx*.018)-.5)*vec3(.055,.012,-.05); c=1.-(1.-c)*(1.-min(g.rgb*.8,vec3(.7)));
    float ray=smoothstep(.52,.80,vn(vec2((uv.x*uR.x/uR.y+uv.y*.55)*5.+uCam.x*.0006,uT*.04)))*(1.-uv.y); c+=ray*vec3(.10,.085,.04); c=mix(c,c*c*(3.-2.*c),.16); c*=1.-.13*smoothstep(.48,.85,v); }
  else if(uId==3){ c=pic(p,S(p),g); float b=mix(.5,bayer(lock),.5); vec3 l=min(g.rgb*.8,vec3(1.))*(1.-letters(p/uK+uCam)); float m=max(l.r,max(l.g,l.b)), q=floor(m*9.+b)/9.; l*=m>0.?q/max(m,.001):0.; c=1.-(1.-c)*(1.-min(l,vec3(.9))); c+=(b-.5)*.022; float best=9.; vec3 bc=c; for(int i=0;i<uN;i++){ vec3 e=(c-uPal[i])*vec3(.95,1.2,.85); float z=dot(e,e); if(z<best){best=z;bc=uPal[i];} } c=bc; }
  else { c=pic(p,S(p),g); float f=vn(lock/uPx*vec2(.9,.22))*.5+vn(lock/uPx*vec2(.25,1.1)+7.)*.5; c=1.-(1.-c)*(1.-min(g.rgb*.62,vec3(.8))); c*=.945+.11*f; c+=(h(floor(lock/uPx))-.5)*.024; c*=1.05-.30*smoothstep(.40,.88,v); c*=mix(vec3(1.04,1.01,.95),vec3(.96,.98,1.04),uv.x); }
  c=mix(c,vec3(1.,.98,.94),uFlash); o=vec4(c,1.); }`;

export function createPrinter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('No WebGL2');
  const sh = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o; };
  type Prog = { pr: WebGLProgram; parts: WebGLShader[]; u?: Record<string, WebGLUniformLocation | null> };
  /** Every look has its own small program. Starting one never waits; only the first use does. */
  const progs = new Map<number, Prog>(), start = (id: number) => { let q = progs.get(id); if (!q) { const pr = gl.createProgram()!, parts = [sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }'), sh(gl.FRAGMENT_SHADER, `#version 300 es\n#define uId ${id}\n${FRAG}`)]; for (const s of parts) gl.attachShader(pr, s); gl.linkProgram(pr); progs.set(id, (q = { pr, parts })); } return q; };
  const NAMES = { R: 'uR', Cam: 'uCam', K: 'uK', T: 'uT', Px: 'uPx', F: 'uFlash', Road: 'uRoad', Edge: 'uEdge', Hero: 'uHero', N: 'uN', Pal: 'uPal', Face: 'uFace', Faces: 'uFaces' }, use = (id: number) => { const q = start(id); if (!q.u) { if (!gl.getProgramParameter(q.pr, gl.LINK_STATUS)) throw new Error(q.parts.map((s) => gl.getShaderInfoLog(s)).join() || gl.getProgramInfoLog(q.pr) || 'link'); gl.useProgram(q.pr); q.u = Object.fromEntries(Object.entries(NAMES).map(([k, n]) => [k, gl.getUniformLocation(q.pr, n)])); gl.uniform1i(gl.getUniformLocation(q.pr, 'uS'), 0); gl.uniform1i(gl.getUniformLocation(q.pr, 'uG'), 1); } gl.useProgram(q.pr); return q.u!; };
  const ready = () => { gl.bindVertexArray(gl.createVertexArray()); for (const i of [0, 1]) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); } };
  let u: Record<string, WebGLUniformLocation | null> = {}, last: Style | undefined, brink = 0; ready();
  // Phones drop the graphics context when they need the memory. Take it back and carry on.
  canvas.addEventListener('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { const was = brink; progs.clear(); ready(); if (last) me.style(last); me.edge(was); });
  const me = {
    /** Get the other looks ready in the background. */
    warm(id: number) { if (!gl.isContextLost()) start(id); },
    /** Rooms have no water in them. */
    edge(v: number) { brink = v; gl.uniform1f(u.Edge, v); },
    style(s: Style) { last = s; brink = s.edge; if (gl.isContextLost()) return; u = use(s.id); gl.uniform3f(u.Road, s.pal.road[0] / 255, s.pal.road[1] / 255, s.pal.road[2] / 255); gl.uniform1f(u.Edge, s.edge); if (s.pixel) { const v: number[] = [], seen = new Set<string>(), put = (c: number[]) => { const k = c.map((x) => Math.round(x / 6)).join(); if (!seen.has(k) && v.length < 384) { seen.add(k); v.push(c[0] / 255, c[1] / 255, c[2] / 255); } }; for (const k of ['#130f33', '#19143f', '#201a4e', '#28215f', '#32296f', '#3f3480', '#503f8e', '#664a96', '#3a3078', '#54459a', '#7a62b4', '#fff2c4']) put([1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16))); for (const c of Object.values(s.pal)) put(c); for (const c of Object.values(s.pal)) put(s.shade(c)); gl.uniform1i(u.N, v.length / 3); const a = new Float32Array(384); a.set(v); gl.uniform3fv(u.Pal, a); } const f = s.pixel ? gl.NEAREST : gl.LINEAR; gl.activeTexture(gl.TEXTURE0); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); },
    print(scene: HTMLCanvasElement, glow: HTMLCanvasElement, cx: number, cy: number, k: number, t: number, px: number, flash: number, hx: number, hy: number, faces: number[] = []) {
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene); gl.activeTexture(gl.TEXTURE1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glow);
      gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(u.R, canvas.width, canvas.height); gl.uniform2f(u.Cam, cx, cy); gl.uniform1f(u.K, k); gl.uniform1f(u.T, t % 1000); gl.uniform1f(u.Px, px); gl.uniform1f(u.F, flash); gl.uniform2f(u.Hero, hx, hy); gl.uniform1i(u.Faces, faces.length / 3); if (faces.length) gl.uniform3fv(u.Face, faces); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
  return me;
}
export { STYLES };
