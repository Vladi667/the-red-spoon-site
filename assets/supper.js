// Dinner by candlelight, drawn in code: two plates, wine, one candle. eat 0..1 empties the plates and burns the candle down; px moves the candle.
window.Supper = (host, { calm }) => {
  const api = { eat: 0.12, px: 0, on: false, ready: false }; let gl, u, W, H, x = 0, raf = 0, scale = 0, last = 0, n = 0, spent = 0;
  const FS = `precision highp float;uniform vec2 R,O;uniform float T,E,X,Z;
float h1(float n){return fract(sin(n)*43758.5453);}float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float caps(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float ell(vec3 p,vec3 r){float k=length(p/r);return k*(k-1.)/max(length(p/(r*r)),1e-3);}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec3 q0(vec3 p){return p.z>-.45?p-vec3(0.,0.,1.2):vec3(-p.x,p.y,-2.1-p.z);}
float gone(float i){return 1.-smoothstep(i,i+.06,E);}
float candleH(){return 1.55-.55*E;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 food(vec3 p){vec2 d=vec2(9.,0.);float l=length(p-vec3(0.,.3,0.));if(l>1.4||p.y>.95)return vec2(max(l-1.15,p.y-.82),0.);
  float s=gone(.62);if(s>.02){vec3 q=p-vec3(-.04,.13+.24*s,-.03);float b=ell(q,vec3(.45,.33,.42)*s)+.012*sin(q.x*13.+q.z*7.)*sin(q.z*11.);b=sm(b,length(q-vec3(.04,.29,.0)*s)-.085*s,.16);d=U(d,vec2(b,3.));}
  for(int i=0;i<8;i++){float f=float(i),k=gone(.10+.105*mod(f*3.,8.)*.75);if(k<.02)continue;float a=f*.785+.35*h1(f+2.),r=.62+.12*h1(f+5.);vec3 q=p-vec3(cos(a)*r,.10+.10*k,sin(a)*r);float R0=(.17+.07*h1(f+9.))*k;
    vec3 c=normalize(vec3(cos(a)*.5,.9,sin(a)*.4+.25));float t=length(q)-R0;if(mod(f,2.)<.5)t=max(t,dot(q,c)-.03)-.012;d=U(d,vec2(t,mod(f,2.)<.5?4.:5.));}
  for(int i=0;i<5;i++){float f=float(i),k=gone(.2+.13*f);if(k<.02)continue;float a=f*1.31+.5,r=.40+.16*h1(f+3.);vec3 q=p-vec3(cos(a)*r,.36+.16*h1(f)*k,sin(a)*r);float b=a+1.+f;q.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*q.xz;q.y+=q.x*q.x*1.6-q.z*q.z*1.8-.02;d=U(d,vec2(ell(q,vec3(.23,.026,.125)*k)*.6,6.));}
  return d;}
vec2 map(vec3 p){vec2 d=vec2(9.,0.);vec3 q=q0(p);float r=length(q.xz);
  if(q.y<.6){float h=.05+.13*smoothstep(.86,1.36,r)-.03*smoothstep(.95,.80,r);d=U(d,vec2((length(vec2(max(r-1.38,0.),max(abs(q.y-h)-.022,0.)))-.016)*.75,2.));}
  d=U(d,food(q));
  // cutlery
  vec3 c=vec3(q.x+1.72,q.y-.05,q.z);float f=caps(c,vec3(0.,0.,-.05),vec3(0.,.0,1.05),.035);f=sm(f,ell(c-vec3(0.,.02,-.28),vec3(.115,.032,.2)),.09);for(int i=0;i<4;i++)f=min(f,caps(c,vec3((float(i)-1.5)*.06,.02,-.35),vec3((float(i)-1.5)*.06,.05,-.82),.014));
  c.x-=3.44;f=min(f,caps(c,vec3(0.,0.,.2),vec3(0.,0.,1.05),.042));f=min(f,ell(c-vec3(.0,.0,-.32),vec3(.085,.02,.58)));d=U(d,vec2(f*.8,7.));
  d.x=min(d.x,abs(p.z+.45)+.24);
  // candle and its dish
  vec3 k=p-vec3(X,0.,-.45);float kr=length(k.xz),H=candleH();if(kr<1.2){d=U(d,vec2(max(kr-.125-.012*sin(atan(k.z,k.x)*3.+k.y*5.),abs(k.y-H*.5)-H*.5)*.85,8.));d=U(d,vec2(length(vec2(max(kr-.23,0.),max(abs(k.y-.05)-.03,0.)))-.02,9.));}else d.x=min(d.x,kr-.6);
  return d;}
vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float glass(vec3 p){float r=length(p.xz);float d=length(vec2(max(r-.40,0.),p.y-.025))-.018;d=sm(d,max(r-.035,abs(p.y-.5)-.5),.12);float b=abs(ell(p-vec3(0.,1.45,0.),vec3(.47,.58,.47)))-.012;b=max(b,p.y-1.83);return min(d,b)*.8;}
float shadow(vec3 p,vec3 l){vec3 d=l-p;float m=length(d),s=1.,t=.05+.07*hs(gl_FragCoord.xy);d/=m;for(int i=0;i<24;i++){vec3 q=p+d*t;if(length(q.xz-vec2(X,-.45))<.27)break;float h=map(q).x;s=min(s,.12+7.*h/t);if(h<.0005&&t>.12){s=0.;break;}t+=clamp(h*.85,.04,.34);if(t>m)break;}s=clamp((s-.12)/.88,0.,1.);return s*s*(3.-2.*s);}
vec3 room(vec3 d){vec3 c=vec3(.020,.010,.007)+vec3(.05,.022,.01)*exp(-abs(d.y+.12)*7.);vec2 a=vec2(atan(d.x,-d.z),d.y);for(int i=0;i<16;i++){float f=float(i);vec2 o=vec2(h1(f+1.)*3.4-1.7,-.36+h1(f+31.)*.30);float r=.020+.034*h1(f+7.),l=length(a-o);c+=mix(vec3(1.,.50,.17),vec3(1.,.08,.05),step(.78,h1(f+13.)))*smoothstep(r,r*.80,l)*(.05+.13*h1(f+3.))*(.7+.4*l/r)*(.9+.1*sin(T*.7+f));}return c;}
void main(){vec2 v=(gl_FragCoord.xy-.5*R)/R.y-O;vec3 eye=vec3(.25+X*.06,3.35-.25*Z,5.4-.7*Z),at=vec3(0.,.42,-.25);vec3 w=normalize(at-eye),s=normalize(cross(w,vec3(0,1,0))),up=cross(s,w);vec3 d=normalize(w*1.55+s*v.x+up*v.y);
  float fl=1.+.05*sin(T*9.)*sin(T*5.3)+.04*sin(T*2.1);vec3 L=vec3(X+.02*sin(T*3.1),candleH()+.24,-.45+.015*sin(T*4.3));
  float far=d.y<-.02?min(16.,-eye.y/d.y):16.,t=max(1.5,(1.75-eye.y)/min(d.y,-.02)),m=0.;if(d.y<0.)for(int i=0;i<72;i++){vec2 h=map(eye+d*t);if(h.x<.0009*t){m=h.y;break;}t+=h.x*.95;if(t>far)break;}if(m<.5){t=far;m=far<16.?1.:0.;}
  vec3 c,p=eye+d*t;if(m<.5||p.z<-4.1||t>16.){c=room(d);t=16.;}else{
    vec3 n=m<1.5?vec3(0.,1.,0.):nor(p),l=L-p;float D=length(l);l/=D;float df=max(dot(n,l),0.),wr=max((dot(n,l)+.45)/1.45,0.),at2=5.2*fl/(1.+D*D*.85),sh=df>0.||(m>2.5&&m<6.5)?shadow(p+n*.045,L):0.;vec3 hv=normalize(l-d);float sp=max(dot(n,hv),0.),fr=pow(1.-max(dot(n,-d),0.),5.);vec3 q=q0(p);float ao=clamp(.30+min(map(p+n*.16).x,p.y+n.y*.16)*4.4,0.,1.);
    vec3 a=vec3(.5),sc=vec3(0.);float g=30.,k=.2;
    if(m<1.5){vec2 wd=vec2(p.x+.10*sin(p.z*.55+1.)+.05*sin(p.z*1.3),p.z+37.*floor(p.x*.42+.21));float gr=ns(vec2(wd.x*7.,wd.y*.28))*.45+ns(vec2(wd.x*23.,wd.y*.7))*.33+ns(vec2(wd.x*70.,wd.y*2.))*.22;a=mix(vec3(.105,.045,.022),vec3(.23,.108,.050),gr);a*=.55+.45*smoothstep(.0,.03,abs(fract(p.x*.42+.21)-.5)*2.);n=normalize(n+vec3((gr-.5)*.07,0.,0.));g=38.;k=.34;}
    else if(m<2.5){float r=length(q.xz);a=vec3(.86,.82,.76);float st=smoothstep(.80,.45,r+.35*ns(q.xz*4.+3.))*smoothstep(.12,.7,E);a=mix(a,vec3(.55,.13,.04),st*.75*ns(q.xz*7.+vec2(q.x*4.,0.)));a=mix(a,vec3(.42,.02,.05),smoothstep(.018,.008,abs(r-1.29)));g=90.;k=.5;}
    else if(m<3.5){a=vec3(.93,.89,.80);sc=vec3(.55,.42,.27)*.35;g=26.;k=.25;}
    else if(m<4.5){float r=ns(q.xz*24.);a=mix(vec3(.72,.060,.025),vec3(.88,.27,.08),smoothstep(.55,.85,r)*step(.55,n.y));sc=vec3(.5,.05,.015)*.6;g=70.;k=.8;}
    else if(m<5.5){a=vec3(.62,.022,.018);sc=vec3(.45,.03,.01)*.5;g=120.;k=1.1;}
    else if(m<6.5){a=mix(vec3(.05,.17,.025),vec3(.13,.30,.05),ns(q.xz*16.));sc=vec3(.06,.16,.01)*.5;g=28.;k=.35;}
    else if(m<7.5){a=vec3(.10,.09,.08);g=60.;k=2.2;}
    else if(m<8.5){a=vec3(.90,.80,.62);sc=vec3(1.,.52,.20)*1.1*exp(-(candleH()-p.y)*3.2);g=30.;k=.2;}
    else{a=vec3(.20,.12,.05);g=50.;k=1.2;}
    vec3 warm=vec3(1.,.60,.27);if(m>7.5)sh=max(sh,.35);c=a*warm*df*sh*at2+sc*warm*wr*at2*(.4+.6*sh)+warm*pow(sp,g)*k*sh*at2*.55;
    c+=a*ao*(vec3(.085,.046,.030)*(.6+.4*max(dot(n,-d),0.))+vec3(.030,.034,.052)*max(n.y,0.));vec3 rf=reflect(d,n);c+=room(vec3(rf.x,abs(rf.y)*.5,-abs(rf.z)))*(fr+.03)*k*2.2*ao;if(m>7.5&&m<8.5)c+=vec3(1.,.42,.12)*exp(-(candleH()-p.y)*5.)*1.2;
    if(p.z<-3.)c=mix(c,room(d),smoothstep(-3.,-4.1,p.z));}
  // wine glasses, seen through
  for(int i=0;i<2;i++){vec3 o=i==0?vec3(1.62,0.,.0):vec3(-1.62,0.,-1.35);o.z+=i==0?.22:.0;vec3 b=eye-o-vec3(0.,.92,0.);float B=dot(b,d),C=dot(b,b)-1.08,q=B*B-C;if(q<0.)continue;float z=-B-sqrt(q),e=min(t,-B+sqrt(q));bool hit=false;for(int j=0;j<44;j++){float h=glass(eye+d*z-o);if(h<.002){hit=true;break;}z+=h;if(z>e)break;}
    if(hit&&z<t){vec3 p=eye+d*z-o;vec2 x=vec2(.004,0.);vec3 n=normalize(vec3(glass(p+x.xyy)-glass(p-x.xyy),glass(p+x.yxy)-glass(p-x.yxy),glass(p+x.yyx)-glass(p-x.yyx)));float lv=1.52-.42*E*(i==0?1.:.8);float rim=pow(1.-abs(dot(n,d)),2.6);vec3 l=normalize(L-o-p);
      vec3 mid=p+d*.32;if(p.y>.88&&(p.y<lv||mid.y<lv)){float th=smoothstep(.0,.25,lv-mid.y+.1);c=mix(c,c*vec3(.42,.02,.03)+vec3(.30,.006,.014)*(.25+1.6*pow(max(dot(d,l),0.),3.))*fl,.55+.4*th);if(p.y>lv&&mid.y<lv)c+=vec3(.16,.02,.02);}
      c=c*.95+vec3(1.,.62,.32)*rim*.20+vec3(1.,.72,.42)*(pow(max(dot(n,normalize(l-d)),0.),180.)*2.6+pow(max(dot(-n,normalize(l-d)),0.),90.)*.7)*fl;}}
  // flame
  {vec3 b=L-vec3(0.,.02,0.)-eye;float z=dot(b,d);if(z<t+.15){vec3 q=eye+d*z-L;vec2 f=vec2(dot(q,s),q.y);f.x+=.03*sin(T*3.7+f.y*7.)*(f.y+.15);float wd=.074*smoothstep(-.17,-.04,f.y)*smoothstep(.31,.0,f.y)+.004;float k=smoothstep(1.,.25,abs(f.x)/wd)*smoothstep(-.17,-.10,f.y)*smoothstep(.31,.2,f.y);c+=vec3(1.,.62,.22)*k*3.2*fl+vec3(1.,.42,.12)*(.30*exp(-dot(q,q)*5.)+.09*exp(-dot(q,q)*.7))*fl;}}
  c=c*1.25;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);vec2 g=gl_FragCoord.xy/R-.5;c*=1.-dot(g,g)*.8;c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(hs(gl_FragCoord.xy+fract(T)*91.)-.5)*.018;gl_FragColor=vec4(c,1.);}`;
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  const size = () => { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale); if (calm) draw(0); };
  const draw = now => { if (!gl || !W) return; const w = canvas.width, h = canvas.height, wide = W > 860; gl.viewport(0, 0, w, h); gl.uniform2f(u.R, w, h); gl.uniform2f(u.O, wide ? 0.2 * W / H * 0.75 : 0, wide ? -0.02 : -0.2); gl.uniform1f(u.T, calm ? 3 : now / 1000 % 600); gl.uniform1f(u.E, api.eat); gl.uniform1f(u.X, x); gl.uniform1f(u.Z, wide ? api.eat : -3.4 + api.eat * 0.6); gl.drawArrays(gl.TRIANGLES, 0, 3); if (!api.ready) { api.ready = true; canvas.classList.add('on'); } };
  // Same rule as the city: when frames are late, draw fewer pixels.
  const loop = t => { raf = 0; if (!api.on) return; const gap = Math.min(200, t - last); last = t; x += (Math.max(-1, Math.min(1, api.px)) * 1.15 - x) * (1 - Math.exp(-gap / 1000 * 4)); draw(t); if (n >= 0) spent += gap; if (++n === 24) { if (spent / 24 > 26 && scale > 0.32) { scale *= 0.8; size(); } n = spent = 0; } raf = requestAnimationFrame(loop); };
  api.load = () => {
    if (gl !== undefined) return; gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true }); if (!gl) return;
    const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); const f = sh(gl.FRAGMENT_SHADER, FS); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    // The graphics driver prepares the scene in the background; asking too early would freeze the page.
    const par = gl.getExtension('KHR_parallel_shader_compile'), g = gl; gl = null; const wait = () => { if (par && !g.isContextLost() && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return setTimeout(wait, 60); gl = g; start(p, f); }; wait();
  };
  const start = (p, f) => {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('The dinner stays a still picture:', gl.getShaderInfoLog(f)); gl = null; return; }
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    u = {}; for (const k of 'ROTEXZ') u[k] = gl.getUniformLocation(p, k); scale = calm ? 1 : Math.min(devicePixelRatio || 1, 1.5) * (Math.min(innerWidth, innerHeight) < 700 ? 0.65 : 0.75);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.classList.remove('on'); gl = null; }); host.append(canvas); size(); if (!calm) { draw(0); gl.flush(); } /* first frame early, unseen: it is the slow one */ new ResizeObserver(size).observe(host); if (api.on && !raf) { last = performance.now(); n = -20; raf = requestAnimationFrame(loop); }
  };
  api.show = on => { if (on === api.on) return; api.on = on; if (on) { api.load(); last = performance.now(); n = -20; spent = 0; if (gl && !raf) raf = requestAnimationFrame(loop); } };
  return api;
};
