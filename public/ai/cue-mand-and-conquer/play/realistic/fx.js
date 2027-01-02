/* Cue-mand and Conquer, realistic look: Babylon.js renderer for the balls and all visual effects.
   Loaded only when the Realistic table is switched on. Needs babylon.js (same folder) first.
   World space: x right, y up, centred on the table; height above the cloth is -z (the camera looks down). */
window.CCFX = { create(canvas) {
  const B = window.BABYLON_CC, W = 400, H = 720, CAM = 1500, LAMP = 330;
  const engine = new B.Engine(canvas, true, { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: false, stencil: false, audioEngine: false }, false);
  let lost = false; canvas.addEventListener('webglcontextlost', () => { lost = true; });
  const mkScene = () => { const s = new B.Scene(engine); s.clearColor = new B.Color4(0, 0, 0, 0); s.skipPointerMovePicking = true; s.detachControl && s.detachControl();
    const c = new B.FreeCamera('c', new B.Vector3(0, 0, -CAM), s); c.setTarget(new B.Vector3(0, 0, 0)); c.minZ = 100; c.maxZ = 3000; s._cam = c; return s; };
  const SB = mkScene(), SF = mkScene(), SH = B.Effect.ShadersStore;

  SH.ccVertexShader = `precision highp float;
attribute vec3 position;attribute vec2 uv;attribute vec4 color;attribute vec4 ex;attribute vec4 qt;
uniform mat4 viewProjection;varying vec2 vU;varying vec4 vC;varying vec4 vE;varying vec4 vQ;
void main(){vU=uv;vC=color;vE=ex;vQ=qt;gl_Position=viewProjection*vec4(position,1.);}`;

  /* ---- balls: a sphere solved per pixel, lit by the three shades of a billiard lamp ---- */
  SH.ccballFragmentShader = `precision highp float;
varying vec2 vU;varying vec4 vC;varying vec4 vE;varying vec4 vQ;uniform sampler2D glyphs;uniform vec3 cloth;uniform float aa;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
float shade(vec2 p,vec2 c){vec2 d=abs(p-c)-vec2(62.,58.);float o=length(max(d,0.))+min(max(d.x,d.y),0.);return smoothstep(22.,-14.,o);}
void main(){float r=length(vU);if(r>1.)discard;vec3 n=vec3(vU,sqrt(max(0.,1.-r*r)));
 vec3 o=rot(vec4(-vQ.xyz,vQ.w),n),a=abs(o);float m=max(a.x,max(a.y,a.z));
 vec2 p=a.z>=m?o.xy*vec2(sign(o.z),1.):a.x>=m?o.zy*vec2(-sign(o.x),1.):vec2(o.x,-o.z*sign(o.y));
 vec3 ivory=vec3(.93,.89,.79),alb=vC.rgb;float mode=vC.a,e=aa*1.5;
 if(mode<1.5){alb=ivory;if(mode>.5){float b=smoothstep(.36+e,.36-e,a.y);alb=mix(alb,vC.rgb,b);}
   if(mode<.5)alb=mix(alb,vec3(.62,.03,.04),smoothstep(.978-e*.2,.978+e*.2,m));}
 if(mode>1.5){if(mode>2.5)alb=mix(ivory,vC.rgb,smoothstep(.62+e,.62-e,a.y));
   float d=length(p)/.52;vec4 g=texture2D(glyphs,vec2((vE.z+.5+p.x/.52*.5*.98)/6.,.5+p.y/.52*.49));
   float k=smoothstep(1.+e*2.,1.-e*2.,d);alb=mix(alb,mix(ivory,pow(g.rgb,vec3(2.2)),g.a),k);}
 vec3 P=vec3(vE.xy,12.)+n*12.;float dif=0.,sp=0.;vec3 R=2.*n.z*n-vec3(0.,0.,1.);
 for(int i=0;i<3;i++){vec2 L=vec2(-95.,float(i-1)*230.+95.);vec3 l=vec3(L,${LAMP}.)-P;float q=dot(l,l);dif+=max(dot(n,normalize(l)),0.)*${LAMP * LAMP}./q;
   if(R.z>.04)sp+=shade(P.xy+R.xy/R.z*(${LAMP}.-P.z),L);}
 float F=.045+.955*pow(1.-n.z,5.),low=1.-n.z;
 vec3 light=vec3(1.,.93,.82)*dif*.6+vec3(.055,.05,.055)+cloth*low*low*.9;
 vec3 env=R.z>.0?mix(cloth*.22,vec3(.10,.075,.06),smoothstep(0.,.5,R.z)):cloth*.55*(1.+R.z*.6);
 vec3 col=alb*light*(1.-F)+env*F*1.4+vec3(1.,.95,.86)*sp*F*30.;
 col*=mix(.42,1.,smoothstep(0.,.62,n.z));col=1.-exp(-col*1.35);col=pow(col,vec3(.4545));
 float al=smoothstep(1.,1.-aa*1.6,r);gl_FragColor=vec4(col*al,al);}`;

  /* ---- effects: every spark, flame, bolt and shockwave ---- */
  SH.ccfxFragmentShader = `precision highp float;
varying vec2 vU;varying vec4 vC;varying vec4 vE;varying vec4 vQ;uniform float time;uniform float cover;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+3.)*.3+ns(p*4.3+7.)*.15;}
float whirl(vec2 p,float s){float r=max(length(p),.03),l=log(r),th=2.7*l+time*1.9+s,c=cos(th),d=sin(th);vec2 q=mat2(c,-d,d,c)*p/r;
 float arm=.5+.5*sin(3.*atan(p.y,p.x)+8.5*l+time*4.2+s);float n=fb(q*1.7+vec2(l*2.4+time*1.1,s*3.)),m=ns(q*4.+vec2(l*7.+time*2.6,s));return clamp(arm*.42+n*.62+m*.2-.12,0.,1.);}
vec3 heat(float t){return vec3(1.6,.55,.12)*smoothstep(0.,.45,t)+vec3(.3,.75,.25)*smoothstep(.4,.85,t)+vec3(0.,.3,.7)*smoothstep(.75,1.2,t);}
void main(){float k=vE.x,s=vE.y,t=vE.z,r=length(vU);vec3 c=vC.rgb;float a=vC.a;vec4 o=vec4(0.);
 if(k<.5){float g=exp(-r*r*7.)-.001;g=max(g,0.);float core=smoothstep(.22,.05,r);o=vec4((c*g*.9+(c+.6)*core)*a,0.);}
 else if(k<1.5){if(r>1.)discard;vec3 n=vec3(vU,sqrt(1.-r*r));float d=.35+.65*max(dot(n,normalize(vec3(-.3,.45,.8))),0.),sp=pow(max(dot(n,normalize(vec3(-.25,.4,.95))),0.),40.);float al=a*smoothstep(1.,.86,r);o=vec4((c*d+sp*.8)*al,al);}
 else if(k<2.5){float w=vE.w,d=(r-.8)/w,e=exp(-d*d*3.),in_=smoothstep(0.,.8,r)*step(r,.8)*.13,q=.75+.5*fb(vec2(atan(vU.y,vU.x)*2.5+s,time*2.));o=vec4((c*e*q+vec3(1.)*exp(-d*d*22.)*.75+c*in_)*a,e*a*.12);}
 else if(k<3.5){vec2 p=vec2(vU.x,vU.y*.5+.5);float n=fb(vec2(p.x*2.2+s,p.y*2.4-time*3.4+s*7.));float w=(1.-p.y)*.75+.1;float b=1.-abs(p.x+(n-.5)*.9*p.y)/w;float f=clamp(b*1.35-p.y*.75+(n-.45)*1.1,0.,1.35)*smoothstep(0.,.1,p.y)*smoothstep(1.,.75,p.y)*step(r,1.6);o=vec4(heat(f)*f*a,f*a*.35);}
 else if(k<4.5){float n=fb(vU*1.7+s+time*.25);float d=smoothstep(1.,.15,r+(n-.5)*.9)*a*(.45+n*.7);o=vec4(c*d*(.6+.5*n+.2*vU.y),d);}
 else if(k<5.5){float d=abs(vU.y),g=exp(-d*d*5.)-.007;g=max(g,0.);float e=smoothstep(1.,.6,abs(vU.x));o=vec4(c*g*a*mix(1.,e,vE.w),0.);}
 else if(k<6.5){float g=max(0.,1.-r);o=vec4(c*g*g*a,0.);}
 else if(k<7.5){if(r>1.)discard;float z=sqrt(1.-r*r),f=pow(1.-z,2.2);vec2 p=vU/(z*.6+.4)*5.+vec2(time*.3,0.);vec2 q=vec2(1.,1.732),hh=q*.5,u=mod(p,q)-hh,v=mod(p-hh,q)-hh,g=dot(u,u)<dot(v,v)?u:v;g=abs(g);float hx=max(dot(g,normalize(q)),g.x);float ln=smoothstep(.42,.5,hx);
   float sw=pow(.5+.5*sin(r*9.-time*4.),6.);float sp=pow(max(dot(vec3(vU,z),normalize(vec3(-.35,.5,.75))),0.),60.);float ed=smoothstep(1.,.96,r);o=vec4((c*(f*1.1+ln*(.16+.35*sw+t*.9)+t*.35)+sp*.8)*ed*a,f*.25*a*ed);}
 else if(k<8.5){float n=fb(vU*2.2+vec2(s,-time*2.6)),f=clamp(1.25-r*1.25+(n-.5)*.9,0.,1.4);float cr=smoothstep(.42,.6,n)*step(r,.6);vec3 q=heat(f*1.1)*f;q=mix(q,vec3(.25,.05,.02),cr*.55*step(.35,f));o=vec4(q*a*1.2,clamp(f*1.4,0.,1.)*a*.85);}
 else if(k>9.5){if(r>1.)discard;/* pocket vortex: a lit spiral funnel falling into black; t = flare when something is potted */
  float b=whirl(vU,s),lx=whirl(vU+vec2(-.05,.06),s);float dep=smoothstep(.08,.95,r),ridge=clamp((b-lx)*3.2+.35,0.,1.6);
  vec3 deep=vec3(.05,.012,.13),mid=vec3(.30,.10,.72),hot=vec3(.45,.75,1.25);
  vec3 q=mix(deep,mid,smoothstep(.3,.8,b))*(.35+ridge*1.15)+hot*pow(max(b,0.),5.)*(.9+ridge)*(.7+t*1.6);
  q*=dep*(1.+t*1.4);q+=vec3(.55,.35,1.2)*exp(-pow((r-.26)*9.,2.))*(.35+b*.5+t);q*=smoothstep(.08,.33,r);
  for(int i=0;i<7;i++){float f=float(i),ph=fract(time*.42+f*.1428+s*.37),an=f*2.4+s+ph*7.5+time*.5,rr=(1.-ph)*.95;vec2 w=vU-vec2(cos(an),sin(an))*rr;q+=vec3(.75,.7,1.3)*exp(-dot(w,w)*(300.+900.*ph))*(1.-ph)*1.1;}
  q*=mix(1.,.28,smoothstep(.78,1.,r+vU.y*.12-vU.x*.06));float al=smoothstep(1.,.93,r);o=vec4(q*al,al);}
 else{if(r>1.)discard;float z=sqrt(1.-r*r);vec2 p=vU*3.2+s,i=floor(p);float d1=9.,d2=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 g=i+vec2(float(x),float(y));vec2 w=g+vec2(h(g),h(g+9.))-p;float d=dot(w,w);if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);}
   float ln=smoothstep(.09,0.,sqrt(d2)-sqrt(d1)),f=pow(1.-z,1.6),sp=pow(max(dot(vec3(vU,z),normalize(vec3(-.35,.5,.75))),0.),30.);float al=(.2+f*.4+ln*.4)*a*smoothstep(1.,.94,r);o=vec4((c*(.55+ln*.7)+sp)*al+sp*.5*a,al);}
 /* on bright grass pure light washes out: let glows cover the ground a little so their colours stay true */
 if(k<9.5)o.a=max(o.a,min(1.,max(o.r,max(o.g,o.b)))*cover*(k>5.5&&k<6.5?.45:1.));gl_FragColor=o;}`;

  /* one growable quad mesh per scene, refilled every frame = one draw call */
  function batch(scene, frag, max, uniforms, samplers, order) {
    const m = new B.Mesh('q', scene), n = max * 4, pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 4), ex = new Float32Array(n * 4), qt = new Float32Array(n * 4), idx = new Uint32Array(max * 6);
    for (let i = 0; i < max; i++) { uv.set([-1, -1, 1, -1, 1, 1, -1, 1], i * 8); idx.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6); }
    const VD = new B.VertexData(); VD.positions = pos; VD.uvs = uv; VD.indices = idx; VD.applyToMesh(m, true);
    m.setVerticesData('color', col, true, 4); m.setVerticesData('ex', ex, true, 4); m.setVerticesData('qt', qt, true, 4);
    m.alwaysSelectAsActiveMesh = true; m.isPickable = false; m.alphaIndex = order || 0; { const bi = new B.BoundingInfo(new B.Vector3(-900, -900, -700), new B.Vector3(900, 900, 10)); m.setBoundingInfo(bi); m.subMeshes[0].setBoundingInfo(bi); m.doNotSyncBoundingInfo = true; }
    const mat = new B.ShaderMaterial('m', scene, { vertex: 'cc', fragment: frag }, { attributes: ['position', 'uv', 'color', 'ex', 'qt'], uniforms: ['viewProjection', ...uniforms], samplers: samplers || [], needAlphaBlending: true });
    mat.backFaceCulling = false; mat.alphaMode = 7; mat.disableDepthWrite = true; mat.depthFunction = 519; m.material = mat;
    const b = { m, mat, i: 0, max,
      quad(p, c, ca, e0, e1, e2, e3, q) { if (b.i >= max) return; const k = b.i++, v = k * 4; pos.set(p, v * 3);
        for (let j = 0; j < 4; j++) { const w = (v + j) * 4; col[w] = c[0]; col[w + 1] = c[1]; col[w + 2] = c[2]; col[w + 3] = ca; ex[w] = e0; ex[w + 1] = e1; ex[w + 2] = e2; ex[w + 3] = e3; if (q) { qt[w] = q[0]; qt[w + 1] = q[1]; qt[w + 2] = q[2]; qt[w + 3] = q[3]; } } },
      flush() { m.setEnabled(b.i > 0); if (b.i) { m.updateVerticesData('position', pos, false); m.updateVerticesData('color', col); m.updateVerticesData('ex', ex); m.updateVerticesData('qt', qt); m.subMeshes[0].indexCount = b.i * 6; } } };
    return b;
  }
  const BB = batch(SB, 'ccball', 40, ['cloth', 'aa'], ['glyphs'], 2), VB = batch(SB, 'ccfx', 8, ['time', 'cover'], [], 1), FB = batch(SF, 'ccfx', 1600, ['time', 'cover']);

  /* number discs for the spell balls */
  const GT = new B.DynamicTexture('g', { width: 6 * 128, height: 128 }, SB, true), G = GT.getContext(), GI = { fire: 0, ice: 1, bolt: 2, hero: 3, seal: 4, bot: 5 };
  (() => { const g = G; g.clearRect(0, 0, 768, 128); g.lineJoin = g.lineCap = 'round';
    const at = (i, f) => { g.save(); g.translate(i * 128 + 64, 64); g.scale(7.6, 7.6); g.beginPath(); f(); g.restore(); };
    at(0, () => { g.fillStyle = '#d8430f'; g.moveTo(0, -6.2); g.bezierCurveTo(4.8, -1.5, 5, 2.2, 0, 6); g.bezierCurveTo(-5, 2.2, -4.2, -1.2, -1.4, -3.2); g.quadraticCurveTo(-.6, -.6, 0, -6.2); g.fill(); g.fillStyle = '#ffb52e'; g.beginPath(); g.moveTo(0, -.5); g.bezierCurveTo(2.4, 1.6, 2.2, 3.6, 0, 4.8); g.bezierCurveTo(-2.2, 3.6, -2, 1.6, 0, -.5); g.fill(); });
    at(1, () => { g.strokeStyle = '#145f9c'; g.lineWidth = 1.5; for (let n = 0; n < 3; n++) { const a = n * 1.047, c = Math.cos(a), s = Math.sin(a); g.moveTo(c * 6, s * 6); g.lineTo(-c * 6, -s * 6); for (const d of [1, -1]) for (const e of [.5, -.5]) { g.moveTo(c * 3.6 * d, s * 3.6 * d); g.lineTo((c * 5.4 - s * e * 4) * d, (s * 5.4 + c * e * 4) * d); } } g.stroke(); });
    at(2, () => { g.fillStyle = '#e89a00'; g.moveTo(1.6, -6.6); g.lineTo(-3.6, .8); g.lineTo(-.2, .8); g.lineTo(-1.6, 6.6); g.lineTo(3.8, -1); g.lineTo(.4, -1); g.closePath(); g.fill(); g.strokeStyle = '#4a2c00'; g.lineWidth = .7; g.stroke(); });
    at(3, () => { g.fillStyle = '#8f9cab'; g.moveTo(0, -7); g.lineTo(1.6, -5); g.lineTo(1.4, 2.4); g.lineTo(-1.4, 2.4); g.lineTo(-1.6, -5); g.closePath(); g.fill(); g.strokeStyle = '#2a1d08'; g.lineWidth = .7; g.stroke(); g.fillStyle = '#b98310'; g.fillRect(-4.4, 2.2, 8.8, 1.8); g.fillStyle = '#5c360b'; g.fillRect(-1, 4, 2, 2.8); });
    at(4, () => { g.fillStyle = '#0c4a66'; g.moveTo(0, -6.5); g.lineTo(5, 0); g.lineTo(0, 6.5); g.lineTo(-5, 0); g.closePath(); g.fill(); g.fillStyle = '#25b9d0'; g.beginPath(); g.moveTo(0, -3.2); g.lineTo(2.4, 0); g.lineTo(0, 3.2); g.lineTo(-2.4, 0); g.fill(); });
    at(5, () => { g.fillStyle = '#2a1405'; g.font = '800 6px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOT', 0, .4); });
    GT.update(true); })();
  BB.mat.setTexture('glyphs', GT);

  const CC = {}, lin = v => Math.pow(v, 2.2);
  function rgb(s) { if (Array.isArray(s)) return s; let c = CC[s]; if (c) return c; if (s[0] === '#') { let x = s.slice(1); if (x.length === 3) x = [...x].map(q => q + q).join(''); const n = parseInt(x.slice(0, 6), 16); c = [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; } else c = (s.match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map(v => v / 255); return CC[s] = c; }
  const X = x => x - W / 2, Y = y => H / 2 - y, R = Math.random;
  function view(scene, v) { const c = scene._cam; c.position.set((v.w / 2 - v.e) / v.a - W / 2, H / 2 - (v.h / 2 - v.f) / v.a, -CAM); c.fov = 2 * Math.atan(v.h / 2 / v.a / CAM); }
  function size(v) { if (canvas.width !== v.w || canvas.height !== v.h) engine.setSize(v.w, v.h); }

  /* balls really roll: turn each one by how far it moved since the last frame */
  function roll(b) { const s = b._r || (b._r = { x: b.x, y: b.y, q: (() => { const a = R() * 6.28, t = .28; return [Math.sin(t / 2) * Math.cos(a), Math.sin(t / 2) * Math.sin(a), 0, Math.cos(t / 2)]; })() });
    const dx = b.x - s.x, dy = -(b.y - s.y), d = Math.hypot(dx, dy); s.x = b.x; s.y = b.y;
    if (d > .01 && d < 90) { const a = d / b.r / 2, k = Math.sin(a) / d, x = -dy * k, y = dx * k, w = Math.cos(a), [p, q, r, u] = s.q; const n = [w * p + x * u + y * r, w * q + y * u - x * r, w * r + x * q - y * p, w * u - x * p - y * q], l = Math.hypot(...n); s.q = n.map(v => v / l); }
    return s.q; }
  /* balls and pocket vortexes are drawn first, then copied under the characters */
  function balls(v, list, cloth, holes) {
    size(v); view(SB, v); BB.i = VB.i = 0;
    for (const h of holes) { const x = X(h.x), y = Y(h.y), r = h.r; VB.quad([x - r, y - r, 0, x + r, y - r, 0, x + r, y + r, 0, x - r, y + r, 0], [1, 1, 1], 1, 10, h.s, h.f, 0); }
    VB.mat.setFloat('time', time % 600); VB.mat.setFloat('cover', 0); VB.flush(); const pr = 1 / (v.a * 12);
    for (const { b, mode, col, glyph } of list) { const f = 1 - b.r / CAM, x = X(b.x) * f, y = Y(b.y) * f, r = b.r * f, z = -b.r, q = roll(b), c = rgb(col).map(lin);
      BB.quad([x - r, y - r, z, x + r, y - r, z, x + r, y + r, z, x - r, y + r, z], c, mode, X(b.x), Y(b.y), GI[glyph] || 0, 0, q); }
    BB.mat.setFloat('aa', pr); BB.mat.setVector3('cloth', new B.Vector3(...cloth)); BB.flush(); SB.render();
  }

  /* ---- effect helpers (h = height above the cloth) ---- */
  const own = []; let time = 0;
  const spr = (k, x, y, h, rx, ry, c, a, s, t, w) => { x = X(x); y = Y(y); FB.quad([x - rx, y - ry, -h, x + rx, y - ry, -h, x + rx, y + ry, -h, x - rx, y + ry, -h], c, a, k, s || 0, t || 0, w || 0); };
  function line(x0, y0, h0, x1, y1, h1, w, c, a, taper) { const ax = X(x0), ay = Y(y0), bx = X(x1), by = Y(y1); let nx = -(by - ay), ny = bx - ax; const l = Math.hypot(nx, ny) || 1; nx *= w / l; ny *= w / l;
    FB.quad([ax - nx, ay - ny, -h0, bx - nx, by - ny, -h1, bx + nx, by + ny, -h1, ax + nx, ay + ny, -h0], c, a, 5, 0, 0, taper ? 1 : 0); }
  const light = (x, y, r, c, a) => spr(6, x, y, 1, r, r, c, a);
  function bounce(vz, t) { const g = 620; for (let i = 0; i < 4; i++) { const P = 2 * vz / g; if (t < P) return vz * t - g * t * t / 2; t -= P; vz *= .45; } return 0; }
  const spark = (x, y, c, sp, up, life) => own.push({ k: 0, x, y, a: R() * 6.28, sp: sp * (.35 + R() * .65), up: up * (.4 + R() * .6), c, t: 0, life: life * (.6 + R() * .5) });
  const smoke = (x, y, sz, c, life, a) => own.push({ k: 4, x, y, a: R() * 6.28, sp: 14 + R() * 26, up: 20 + R() * 30, c, t: 0, life: life * (.7 + R() * .6), sz, s: R() * 50, al: a });
  function zig(pts, w, c, a, seed) { for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i]; line(...p, ...q, w * 6, c, a * .4); line(...p, ...q, w * 2, c, a * .9); line(...p, ...q, w * .8, [1, 1, 1], a); } }
  function rnd(n) { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); }
  function arc(a, b, h0, h1, j, seed) { const n = 12, o = []; for (let i = 0; i <= n; i++) { const f = i / n, e = i && i < n ? 1 : 0; o.push([a.x + (b.x - a.x) * f + (rnd(seed + i) - .5) * j * e, a.y + (b.y - a.y) * f + (rnd(seed + i + 40) - .5) * j * e, h0 + (h1 - h0) * f + (h0 === h1 ? Math.sin(f * 3.14) * 34 : 0) + 3]); } return o; }

  function effects(v, S, dt) {
    size(v); view(SF, v); FB.i = 0; time += dt; const Tq = Math.floor(time * 22);
    /* light first, then solid things, then glow */
    for (const r of S.rings) { const c = rgb(r.col), a = Math.min(1, r.life * 2.2); if (r.R > 40) light(r.x, r.y, r.R * 1.7, c, a * .42);
      if (!r._f) { r._f = 1; if (r.R >= 55 && r.r < r.R) { const n = Math.min(34, r.R / 3 | 0); for (let i = 0; i < n; i++) spark(r.x, r.y, c, r.R * 2.6, 210, .75); if (r.R >= 90) for (let i = 0; i < 7; i++) smoke(r.x + (R() - .5) * 30, r.y + (R() - .5) * 30, 20 + r.R * .14, [.3, .26, .25], 1, .32); } } }
    /* fire trail and lava flames */
    for (const f of S.fires) { const k = Math.min(1, f.life / 1.5); light(f.x, f.y, 34, [1, .38, .08], .2 * k); }
    for (const f of S.fires) { const k = Math.min(1, f.life / 1.5); spr(3, f.x + Math.sin(f.s * 9) * 3, f.y - 11 * k, 8, 17 * (.5 + .5 * k), 22 * (.35 + .65 * k), [1, 1, 1], .85 * k, f.s * 3); if (R() < dt * .8) own.push({ k: 0, x: f.x, y: f.y, a: -1.57 + (R() - .5), sp: 20, up: 90, c: [1, .6, .2], t: 0, life: .7, fl: 1 }); }
    /* ball trails */
    for (const [tr, c, r] of S.trails) for (let i = 1; i < tr.length; i++) { const f = i / tr.length, p = tr[i - 1], q = tr[i]; if (Math.hypot(p.x - q.x, p.y - q.y) > 90) continue; line(p.x, p.y, 4, q.x, q.y, 4, r * 1.5 * f, c, .34 * f); line(p.x, p.y, 5, q.x, q.y, 5, r * .5 * f, [1, 1, 1], .22 * f); }
    /* glass shields and ice */
    for (const m of S.shields) { light(m.x, m.y, m.r * 1.9, [.15, .75, .95], .22); spr(7, m.x, m.y, 14, m.r, m.r, [.35, .9, 1], 1, 0, m.f); }
    for (const m of S.ice) spr(9, m.x, m.y, 14, m.r, m.r, [.72, .92, 1], .95, m.s);
    /* shockwaves: a ring on the cloth plus a second one lifting off it */
    for (const r of S.rings) { const c = rgb(r.col), a = Math.min(1, r.life * 2.4), q = r.r / .8, w = Math.min(.16, 4.5 / Math.max(6, r.r)); if (r.r < 1) continue; spr(2, r.x, r.y, 2, q, q, c, a, r.x, 0, w); if (r.R > 50) spr(2, r.x, r.y, 26 + r.r * .35, q * .82, q * .82, c, a * .45, r.y, 0, w * 1.6); }
    /* particles from the game, given height, gravity and a bounce */
    for (const p of S.parts) { const c = rgb(p.col); let s = p._f; if (!s) s = p._f = { L: p.life, up: 70 + R() * 190, s: R() * 9, blood: S.blood.has(p.col) };
      const t = s.L - p.life, h = bounce(s.up, t), a = Math.min(1, p.life * 2.6);
      if (s.blood) { spr(1, p.x, p.y, h + 1, p.sz * .55, p.sz * .55, [c[0] * .75, c[1] * .6, c[2] * .6], a); continue; }
      if (c[0] + c[1] + c[2] < 1.15) { spr(4, p.x, p.y, h, p.sz * 2.4, p.sz * 2.4, c, a * .5, s.s); continue; }
      line(p.x - p.vx * .035, p.y - p.vy * .035, Math.max(1, h - 4), p.x, p.y, h + 1, p.sz * .55, c, a, 0); spr(0, p.x, p.y, h + 1, p.sz * 2.1, p.sz * 2.1, c, a * .95); }
    /* extra sparks, embers and smoke */
    for (let i = own.length - 1; i >= 0; i--) { const o = own[i]; o.t += dt; const u = o.t / o.life; if (u >= 1) { own.splice(i, 1); continue; } const d = o.sp * (o.k ? o.t : (1 - Math.exp(-3 * o.t)) / 3 * 1.4), x = o.x + Math.cos(o.a) * d, y = o.y + Math.sin(o.a) * d;
      if (o.k === 4) { const z = o.sz * (.6 + u * 1.3); spr(4, x, y - u * 14, o.up * u + 8, z, z, o.c, o.al * Math.sin(Math.min(1, u * 5) * 1.57) * (1 - u), o.s); }
      else { const h = o.fl ? o.up * o.t : bounce(o.up, o.t), a = 1 - u * u; line(x - Math.cos(o.a) * 7 * (1 - u), y - Math.sin(o.a) * 7 * (1 - u), h, x, y, h + 1, 1.1, o.c, a); spr(0, x, y, h + 1, 5, 5, o.c, a * .9); } }
    /* lightning */
    for (const b of S.bolts) { const a = Math.min(1, b.life * 3) * (.65 + .35 * rnd(Tq)), sky = b.a.y < -10, sd = Tq * 7 + b.b.x; light(b.b.x, b.b.y, 95, [.75, .7, 1], .6 * a);
      if (!b._f) { b._f = 1; for (let i = 0; i < 14; i++) spark(b.b.x, b.b.y, [.8, .85, 1], 170, 230, .6); }
      const p = arc(b.a, b.b, sky ? 420 : 14, sky ? 4 : 14, sky ? 34 : 18, sd); zig(p, 1.5, [.55, .5, 1], a);
      for (let k = 0; k < 2; k++) { const s = p[3 + (rnd(sd + k) * 6 | 0)]; zig(arc({ x: s[0], y: s[1] }, { x: s[0] + (rnd(sd + k + 5) - .5) * 90, y: s[1] + rnd(sd + k + 6) * 60 }, s[2], Math.max(4, s[2] - 60), 14, sd + k * 9).filter((_, i) => i % 2 === 0), .7, [.5, .45, 1], a * .7); } }
    if (S.storm) { const a = S.storm.a, p = S.storm.pts.map((q, i, l) => [q[0], q[1], 260 * (1 - i / l.length) + 4]), e = p[p.length - 1]; light(e[0], e[1], 190, [.6, .35, 1], .7 * a); zig(p, 2.2, [.62, .35, 1], a * (.7 + .3 * rnd(Tq))); }
    /* arcane lance */
    for (const b of S.beams) { const k = b.life / b.dur, A = b.a, D = b.b; if (!b._f) { b._f = 1; for (let i = 0; i < 46; i++) { const f = R(); spark(A.x + (D.x - A.x) * f, A.y + (D.y - A.y) * f, [.75, .5, 1], 130, 190, .8); } }
      line(A.x, A.y, 2, D.x, D.y, 2, 95 * k, [.42, .16, .9], .55 * k); line(A.x, A.y, 14, D.x, D.y, 14, 26 * (.5 + .5 * k), [.6, .35, 1], k); line(A.x, A.y, 16, D.x, D.y, 16, 9 * (.4 + .6 * k), [1, .95, 1], 1.2 * k);
      for (let j = 0; j < 2; j++) zig(arc(A, D, 18, 18, 34, Tq * 3 + j * 17), .8, [.7, .45, 1], k * .8); }
    /* meteors fall from the lamp to the cloth */
    for (const m of S.meteors) { const q = Math.max(0, m.t / m.dur), big = !!m.big; light(m.x, m.y, (big ? 130 : 45) * (.4 + .6 * q), [1, .35, .08], .15 + .6 * q * q); if (m.t <= 0) continue;
      const u = 1 - q, dx = big ? 70 : 60, dy = big ? -230 : -190, hh = 620 * u + 14, x = m.x + dx * u, y = m.y + dy * u, z = big ? 25 : 9;
      for (let i = 9; i > 0; i--) { const f = i / 9 * .28, g = Math.max(.25, 1 - i / 11); spr(8, m.x + dx * (u + f), m.y + dy * (u + f), hh + 620 * f, z * g * .9, z * g * .9, [1, 1, 1], g * .55, i * 3.1 + m.x); }
      spr(8, x, y, hh, z * 1.5, z * 1.5, [1, 1, 1], 1, m.x); if (R() < dt * (big ? 70 : 20)) own.push({ k: 0, x, y, a: R() * 6.28, sp: 70, up: 40, c: [1, .6, .2], t: 0, life: .8 }); }
    if (S.blast) { const { x, y, r } = S.blast; for (let i = 0; i < 16; i++) { const a = R() * 6.28, d = R() * r * .7; smoke(x + Math.cos(a) * d, y + Math.sin(a) * d, 24 + R() * 20, i % 3 ? [.2, .17, .16] : [.6, .24, .07], 1.5, .55); } for (let i = 0; i < 60; i++) spark(x, y, i % 3 ? [1, .55, .15] : [1, .9, .55], 320, 420, 1.1); }
    /* pockets draw things in with a faint swirl of light */
    for (const g of S.glows) light(g.x, g.y, g.r, rgb(g.c), g.a);
    FB.mat.setFloat('time', time % 600); FB.mat.setFloat('cover', S.cover || 0); FB.flush(); SF.render();
  }
  return { balls, effects, clear() { own.length = 0; }, get ok() { return !lost; }, get quads() { return FB.i; }, ready: () => BB.mat.isReady(BB.m) && VB.mat.isReady(VB.m) && FB.mat.isReady(FB.m) };
} };
