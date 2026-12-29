// Dinner by candlelight: a few pictures of one evening, traced from real scans (tools/table), and their depth.
// The depth lets the camera really move between the glasses; the flames are live. eat 0..1 runs the evening, px leans the view.
window.Supper = (host, { calm, base }) => {
  const api = { eat: 0, px: 0, py: 0, on: false, ready: false }, tall = innerWidth / innerHeight < 1, F = window.TABLE[tall ? 'tall' : 'wide'], N = F.flames.length, dir = `${base}table/${tall ? 'tall' : 'wide'}`;
  const canvas = document.createElement('canvas'), tex = Array(N), queue = []; canvas.setAttribute('aria-hidden', 'true'); let gl, u, cur = 0, W = 0, H = 0, raf = 0, last = 0, at = 0, x = 0, y = 0, woke = false, depth, res = 1, spent = 0, n = 0;
  const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B,D;uniform float M,T,Z,K,G,E;uniform vec2 S,P,C;uniform vec4 L[5];
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*17.13)*4375.5),fract(sin((i+1.)*17.13)*4375.5),f);}
// Walk along the line of sight until it meets the depth of the picture: near things slide more than far ones.
vec2 look(vec2 c){vec2 s=C;float a=1.,st=1./14.;vec2 q=c+s*(a-G);float d=texture2D(D,q).r,pa=a,pd=d;for(int i=0;i<14;i++){if(d>=a)break;pa=a;pd=d;a-=st;q=c+s*(a-G);d=texture2D(D,q).r;}float t=(pa-pd)/max(pa-pd+d-a,1e-4);a=mix(pa,a,clamp(t,0.,1.));return c+s*(a-G);}
vec3 flame(vec2 q,float h,float s,float soft){float t=T+s*3.7;vec2 f=vec2(q.x,-q.y)/h;float up=max(f.y,0.);f.x+=(n1(t*1.6)-.5)*.20*up*up+sin(t*7.+f.y*4.5)*.010*up;f.y/=1.+(n1(t*4.6)-.5)*.12;
  float y=clamp(f.y,0.,1.),w=.30*pow(y+.012,.46)*pow(max(1.-y,0.),.78)+.003,d=abs(f.x)/w,e=soft/w*.12+.10,in_=smoothstep(-.03,.03+soft,f.y)*(1.-smoothstep(1.-soft-.02,1.,f.y));
  float body=in_*smoothstep(1.+e,1.-e*2.6,d),core=in_*smoothstep(1.05,.05,d)*smoothstep(.12,.42,y)*smoothstep(1.05,.45,y),base_=in_*smoothstep(1.,.4,d)*smoothstep(.24,.02,y);
  vec2 g=vec2(f.x,f.y-.45);float r=dot(g,g);return vec3(1.,.50,.12)*body*smoothstep(.02,.34,y)*.95+vec3(1.,.84,.52)*core*1.15+vec3(.10,.20,.62)*base_*.30+vec3(1.,.47,.15)*(exp(-r*2.4)*.30+exp(-r*.42)*.10+exp(-r*.07)*.035);}
void main(){vec2 c=(v-.5)*S*Z+.5+P;vec2 p=look(c);vec3 a=mix(texture2D(A,p).rgb,texture2D(B,p).rgb,M);
  float fl=0.;vec3 add=vec3(0.);for(int i=0;i<5;i++){float s=float(i);vec2 at_=L[i].xy-C*(L[i].w-G),q=(c-at_)*vec2(K,1.);float k=(n1((T+s*3.7)*6.5)-.5)*.12+(n1((T+s*3.7)*2.1)-.5)*.10;fl+=k*exp(-dot(q,q)*5.)*(i<3?.8:.5);if(abs(q.x)<L[i].z*9.&&abs(q.y)<L[i].z*9.)add+=flame(q,L[i].z,s,i<3?.03:.16)*(1.+k)*(i<3?1.:.75);}
  a*=1.+fl*vec3(.85,1.,1.1);a=mix(a,mix(vec3(.035,.016,.008),a,smoothstep(0.,.30,p.x)),E);a=1.-(1.-a)*(1.-min(add,vec3(1.)));gl_FragColor=vec4(a,1.);}`;
  const pic = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), no); i.onerror = no; i.src = f; });
  const put = i => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const soft = t => t * t * (3 - 2 * t), near = i => { for (let d = 0; d < N; d++) { if (tex[i - d]) return i - d; if (tex[i + d]) return i + d; } return -1; };
  const draw = now => {
    if (!gl || !W || !depth) return; if (queue.length) { const [i, m] = queue.shift(); tex[i] = put(m); } // one picture per frame, so nothing stalls
    const i = Math.min(N - 2, Math.floor(cur)), a = near(i), b = tex[i + 1] ? i + 1 : a; if (a < 0) return;
    const k = soft(cur - i), ar = F.w / F.h, view = W / H, e = soft(at), wide = !tall && view > ar, z = wide ? 0.92 + 0.05 * e : F.zoom[0] + (F.zoom[1] - F.zoom[0]) * e; const sy = wide ? Math.max(0.97, ar / view) : Math.min(1, ar / view), sx = wide ? sy * view / ar : Math.min(1, view / ar);
    // A window wider than the picture keeps the plates in view: the picture stands on its lower right corner and the room fades into the dark on the left. A shorter one never cuts the front plate.
    const px = wide ? 0.5 - sx * z / 2 - 0.012 - 0.03 * (1 - e) : F.look[0] * (1 - e) + (1 - sx) * (F.mid - 0.5), py = wide || view > ar ? 0.5 - sy * z / 2 - 0.008 : F.look[1] * (1 - e) + F.up;
    gl.viewport(0, 0, canvas.width, canvas.height); [[tex[a]], [tex[b]], [depth]].forEach(([t], j) => { gl.activeTexture(gl.TEXTURE0 + j); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform1i(u.A, 0); gl.uniform1i(u.B, 1); gl.uniform1i(u.D, 2); gl.uniform1f(u.M, a === b ? 0 : k); gl.uniform1f(u.T, calm ? 3 : now / 1000 % 900); gl.uniform1f(u.Z, z); gl.uniform1f(u.K, ar); gl.uniform1f(u.G, 0.42); gl.uniform2f(u.S, sx, sy);
    const cx = (e - 0.5) * 0.020 + x * 0.011, cy = (0.5 - e) * 0.010 + y * 0.006; gl.uniform2f(u.C, cx, cy); gl.uniform2f(u.P, px, py); gl.uniform1f(u.E, wide ? Math.min(1, (sx * z - 0.9) * 5) : 0);
    const m = F.flames[i], q = F.flames[i + 1], L = new Float32Array(20); for (let j = 0; j < 5; j++) for (let c = 0; c < 4; c++) L[j * 4 + c] = m[j][c] + (q[j][c] - m[j][c]) * k; gl.uniform4fv(u.L, L); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!api.ready) { api.ready = true; canvas.classList.add('on'); }
  };
  // The scroll decides which bite is next; the bite itself always finishes, so no stop shows two at once.
  const bite = () => Math.round(Math.max(0, Math.min(1, (api.eat - 0.12) / 0.78)) * (N - 1));
  const loop = t => { raf = 0; if (!api.on) return; const dt = Math.min(100, t - last); last = t; const lean = 1 - Math.exp(-dt / 420), lim = v => Math.max(-1, Math.min(1, v)); at += (api.eat - at) * (1 - Math.exp(-dt / 90)); const go = bite() - cur; cur += Math.sign(go) * Math.min(Math.abs(go), dt / 300 * Math.max(1, Math.abs(go))); x += (lim(api.px) - x) * lean; y += (lim(api.py) - y) * lean; draw(t);
    if (n >= 0) spent += dt; if (++n === 30) { if (spent / 30 > 20 && res > 0.6) { res *= 0.8; size(); } n = spent = 0; } raf = requestAnimationFrame(loop); };
  const size = () => { W = host.clientWidth; H = host.clientHeight; if (!W || !H) return; const r = Math.min(devicePixelRatio || 1, Math.sqrt(2e6 / (W * H))) * res; canvas.width = Math.round(W * r); canvas.height = Math.round(H * r); if (!raf) draw(performance.now()); };
  api.load = async () => {
    if (woke) return; woke = true;
    try {
      gl = canvas.getContext('webgl', { antialias: false, alpha: false, failIfMajorPerformanceCaveat: true }); if (!gl) return;
      const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); if (k === gl.FRAGMENT_SHADER) api.log = () => gl.getShaderInfoLog(o); }
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); const g = gl, par = gl.getExtension('KHR_parallel_shader_compile'); while (par && !g.isContextLost() && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 40));
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('shader ' + api.log()); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      u = {}; for (const k of 'ABDMTZKGESPCL') u[k] = gl.getUniformLocation(p, k); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.classList.remove('on'); gl = null; });
      host.append(canvas); size(); new ResizeObserver(size).observe(host); const [d, first] = await Promise.all([pic(`${dir}-depth.webp`), pic(`${dir}-0.webp`)]); depth = put(d); tex[0] = put(first); at = api.eat; draw(performance.now()); if (calm) return;
      await Promise.all(Array.from({ length: N - 1 }, (_, j) => pic(`${dir}-${j + 1}.webp`).then(m => { queue.push([j + 1, m]); if (!raf) draw(performance.now()); })));
    } catch (e) { gl = null; console.warn('The dinner stays a still picture:', e.message); }
  };
  api.show = on => { if (on === api.on) return; api.on = on; if (on) { api.load(); last = performance.now(); at = api.eat; cur = bite(); n = -20; spent = 0; if (!raf) raf = requestAnimationFrame(loop); } };
  return api;
};
