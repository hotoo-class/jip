// 지도 자료(칸) → 건물 · 땅 · 나무 · 차 · 다리. 건물 겉면은 셰이더로 창 · 층 · 간판을 그린다.
import * as THREE from 'three'
export const LOW = matchMedia('(pointer:coarse)').matches || innerWidth < 700
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) }
export const sunDir = new THREE.Vector3(-0.62, 0.62, 0.5).normalize(), uni = { uT: { value: 0 } }

const FACADE = /* glsl */`
varying vec4 vA; varying vec2 vB; float gRough, gMetal;
float h1(float n){ return fract(sin(n*127.1)*43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453); }
vec3 pick5(float s, vec3 a, vec3 b, vec3 c, vec3 d, vec3 e){ return s<.2?a:s<.4?b:s<.6?c:s<.8?d:e; }
// 칸 안 네모(창). 멀면 평균으로 흐려서 깜박임을 막는다
float box(vec2 f, vec2 lo, vec2 hi, vec2 w){ vec2 a=smoothstep(lo-w,lo+w,f)*(1.-smoothstep(hi-w,hi+w,f)); return a.x*a.y; }
vec3 facade0(){
  float k=floor(vB.x+.5), s=floor(vB.y*4096.+.5)/4096., u=vA.x, v=vA.y, L=vA.z, H=vA.w; gRough=.85; gMetal=0.;
  if(k>14.5) return vec3(.10,.24,.42)*(.8+.3*h1(s*8.)); if(k>13.5) return vec3(.62,.45,.09)*(.75+.3*h1(s*8.)); if(k>12.5) return vec3(.62,.62,.60)*(.75+.3*step(.5,fract(v*4.)));
  if(k>9.5){ // 옥상
    float g=h2(floor(vA.xy*.9)); vec3 c;
    if(k<10.5) c=mix(vec3(.40,.41,.41),vec3(.33,.36,.35),h1(s));
    else if(k<11.5) c=vec3(.42,.42,.41); else c=h1(s*3.1)<.30?mix(vec3(.12,.30,.21),vec3(.24,.36,.27),h1(s*6.3)):pick5(h1(s*7.7),vec3(.45,.44,.42),vec3(.36,.37,.38),vec3(.50,.47,.42),vec3(.32,.22,.18),vec3(.40,.42,.44));
    vec2 q=vA.xy*.23; vec2 qi=floor(q),qf=fract(q); qf=qf*qf*(3.-2.*qf); float m=mix(mix(h2(qi),h2(qi+vec2(1.,0.)),qf.x),mix(h2(qi+vec2(0.,1.)),h2(qi+vec2(1.,1.)),qf.x),qf.y); return c*(.74+.36*m+.10*g); }
  if(k>8.5) return vec3(.105,.115,.12)*(.75+.35*step(.45,fract((vA.x+vA.y)*1.6))*(1.-smoothstep(.2,.8,fwidth((vA.x+vA.y)*1.6)))+.12*h2(floor(vA.xy)));
  if(k>6.5){ float b=fract(u/2.6); vec3 a=mix(vec3(.36,.12,.07),vec3(.12,.26,.20),step(H-1.1,v)); return v<.8?vec3(.50,.47,.42):mix(a,vec3(.60,.52,.38),step(.16,b)*step(b,.84)*step(v,H-1.3)*.55); } // 궁 · 한옥
  vec3 wall, glass=vec3(.10,.14,.17); float r=h1(s*3.7), win=0., avg=0., id=0.; vec2 n,c,f,w;
  if(k<.5){ // 아파트
    wall=pick5(r,vec3(.70,.68,.63),vec3(.66,.63,.56),vec3(.72,.72,.71),vec3(.60,.58,.54),vec3(.68,.64,.60)); vec3 acc=pick5(h1(s*9.3),vec3(.30,.34,.40),vec3(.45,.34,.25),vec3(.24,.30,.38),vec3(.42,.40,.37),vec3(.36,.24,.20));
    bool front=L>15.; float bay=front?4.3:5.5; n=vec2(max(1.,floor(L/bay+.5)),max(1.,floor(H/2.9+.5))); c=vec2(u/L*n.x,v/H*n.y); f=fract(c); w=fwidth(c)*.7;
    float bi=floor(c.x), core=step(.86,h1(bi+floor(s*50.)));
    if(front){ vec2 lo=mix(vec2(.07,.30),vec2(.34,.40),core), hi=mix(vec2(.93,.93),vec2(.66,.80),core); win=box(f,lo,hi,w); avg=mix(.50,.13,core); win*=1.-.75*box(vec2(fract(f.x*2.+.5),.5),vec2(.46,0.),vec2(.54,1.),vec2(w.x*2.,.01)); wall=mix(wall,wall*.80,step(f.y,.28)*(1.-core)*(1.-smoothstep(.3,.8,w.y))); wall=mix(wall,acc,core*.55); }
    else { win=box(f,vec2(.36,.42),vec2(.64,.82),w)*step(.5,mod(bi,2.)+step(n.x,1.5)); avg=.07; wall=mix(wall,acc,step(abs(u/L-.5),.17)*.75); }
    wall=mix(wall,acc,smoothstep(H-6.,H-5.7,v)*.8); if(v<4.) { wall=vec3(.42,.39,.35); }
    glass=vec3(.13,.17,.20);
  } else if(k<1.5||(k>5.5&&H>27.)){ // 업무 · 상업
    bool curt=r<.55||H>90.; n=vec2(max(1.,floor(L/(curt?1.7:3.4)+.5)),max(1.,floor(H/3.9+.5))); c=vec2(u/L*n.x,v/H*n.y); f=fract(c); w=fwidth(c)*.7;
    if(curt){ glass=pick5(h1(s*5.3),vec3(.10,.17,.22),vec3(.08,.14,.17),vec3(.15,.19,.22),vec3(.11,.18,.17),vec3(.17,.17,.16)); wall=mix(glass*1.7,vec3(.45,.47,.49),.45); win=box(f,vec2(.05,.24),vec2(.95,.98),w); avg=.68; }
    else { wall=pick5(h1(s*4.1),vec3(.58,.55,.50),vec3(.48,.46,.44),vec3(.66,.65,.63),vec3(.42,.34,.29),vec3(.54,.55,.56)); win=box(f,vec2(.10,.30),vec2(.90,.84),w); avg=.43; }
  } else if(k>3.5&&k<4.5){ // 공장 · 창고
    wall=pick5(r,vec3(.60,.63,.66),vec3(.42,.50,.58),vec3(.70,.69,.66),vec3(.55,.56,.56),vec3(.62,.60,.54)); n=vec2(max(1.,floor(L/6.)),1.); c=vec2(u/L*n.x,v/H); f=fract(c); w=fwidth(c)*.7; win=box(f,vec2(.15,.62),vec2(.85,.80),w); avg=.12; wall*=.95+.07*sin(u*9.)*(1.-smoothstep(.3,1.,fwidth(u*9.)));
  } else { // 빌라 · 상가 · 주택 · 학교
    wall=k<2.5&&k>1.5?pick5(r,vec3(.46,.27,.20),vec3(.62,.57,.50),vec3(.52,.33,.25),vec3(.66,.64,.60),vec3(.40,.24,.19)):pick5(r,vec3(.48,.30,.23),vec3(.64,.61,.56),vec3(.55,.54,.52),vec3(.70,.68,.64),vec3(.56,.47,.38));
    if(k>2.5&&k<3.5) wall=vec3(.68,.60,.50);
    n=vec2(max(1.,floor(L/3.5+.5)),max(1.,floor(H/3.1+.5))); c=vec2(u/L*n.x,v/H*n.y); f=fract(c); w=fwidth(c)*.7; float on=step(.22,h2(floor(c)*vec2(1.,0.)+s)); win=box(f,vec2(.20,.34),vec2(.80,.82),w)*on; avg=.22;
    if(L<6.) { win*=.0; avg=0.; }
    float shop=step(5.5,k)*step(.45,h1(s*2.3))*step(7.,L); // 1층 가게와 간판
    if(shop>.5&&v<3.9){ float b=floor(u/L*max(1.,floor(L/5.))); if(v>2.8){ vec3 sg=pick5(h1(b*3.+s*77.),vec3(.62,.12,.10),vec3(.08,.24,.50),vec3(.70,.70,.68),vec3(.75,.52,.08),vec3(.10,.38,.24)); float lod=1.-smoothstep(.4,1.6,fwidth(v)); return mix(wall*.8,sg,.35+.5*lod); } win=1.; w=vec2(0.); glass=vec3(.16,.17,.17); }
  }
  float far=smoothstep(.22,.75,max(w.x,w.y)); id=h2(floor(c)+s*91.); vec3 gl=glass*(.65+.8*id); gl=mix(gl,vec3(.50,.47,.40),step(.86,id)*.55);
  win=mix(win,avg,far); gl=mix(gl,glass*1.1,far); gRough=mix(.85,.13,win); gMetal=win*.55;
  float grime=.93+.07*h2(floor(vec2(u*.4,v*.25))); return mix(wall*grime,gl*1.5,win)*(.64+.36*smoothstep(0.,11.,v));
}
vec3 facade(){ return facade0(); }
`
function patch(m, decl, body, vtx = '') {
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, uni)
    s.vertexShader = vtx + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (vtx ? 'vA=aA; vB=aB;' : ''))
    s.fragmentShader = decl + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + body).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=gMetal;')
    if (m.userData.norm) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + m.userData.norm).replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\nvarying vec3 vW; uniform float uT;'), s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;') }
  return m
}
const bMat = patch(new THREE.MeshStandardMaterial({ envMapIntensity: 1.0 }), FACADE, 'diffuseColor.rgb=facade();', 'attribute vec4 aA; attribute vec2 aB; varying vec4 vA; varying vec2 vB;\n')
// 땅: 그림의 파란 정도로 물을 알아낸다
const gWater = 'float gRough, gMetal, gW;\n', gBody = 'gW=smoothstep(.10,.17,diffuseColor.b-diffuseColor.r); gRough=mix(.95,.07,gW); gMetal=gW*.35; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.10,.115),gW);'
const gNorm = 'if(gW>.01){ vec2 q=vW.xz; float d=1.-smoothstep(400.,3500.,length(vViewPosition)); vec3 wn=vec3(sin(q.x*.17+q.y*.05+uT+2.*sin(q.y*.021))+sin(q.y*.33-uT*1.3+q.x*.13+3.*sin(q.x*.013))+.6*sin(q.x*.9+q.y*.7+uT*2.),0.,cos(q.y*.24+uT*.8)+sin(q.x*.29+q.y*.17+uT*1.1)+.6*cos(q.y*1.1-q.x*.5+uT*2.2)); normal=normalize(normal+(viewMatrix*vec4(wn*.011*d*gW,0.)).xyz); }'

const treeBlob = () => { // 줄기 + 잎덩이 둘
  const parts = [[new THREE.CylinderGeometry(.12, .2, 1.6, 5, 1, true), 0, .8, 0, [.20, .15, .11]], [new THREE.IcosahedronGeometry(1.55, LOW ? 0 : 1), 0, 2.9, 0, [1, 1, 1]], [new THREE.IcosahedronGeometry(1.1, 0), .7, 4.1, .3, [1.12, 1.12, 1.05]]], P = [], N = [], C = []
  for (const [g0, x, y, z, c] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal
    for (let i = 0; i < p.count; i++) { const j = 1 + .22 * (hash(Math.round(p.getX(i) * 9) + Math.round(p.getY(i) * 9) * 7 + Math.round(p.getZ(i) * 9) * 13) - .5); P.push(p.getX(i) * j + x, p.getY(i) * j * 1.08 + y, p.getZ(i) * j + z); N.push(n.getX(i), n.getY(i) * .8 + .2, n.getZ(i)); const s = .72 + .28 * (p.getY(i) + 1.5) / 3; C.push(c[0] * s, c[1] * s, c[2] * s) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g }
// 영상 컷용(?film=1, web/flyover.mjs): 잎 무리를 그린 얇은 판을 둥글게 붙인 나무. 사이트에서는 쓰지 않는다
const FILM = /[?&]film=1/.test(location.search), leafy = () => {
  let q = 7; const r = () => (q = q * 16807 % 2147483647) / 2147483647, P = [], N = [], U = [], C = [], tri = (a, b, c, n, uv, col) => { for (const [v, t] of [[a, uv[0]], [b, uv[1]], [c, uv[2]]]) { P.push(...v); N.push(...n(v)); U.push(...t); C.push(...col(v)) } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283, A = [Math.cos(a) * .2, 0, Math.sin(a) * .2], B = [Math.cos(b) * .2, 0, Math.sin(b) * .2], A2 = [A[0] * .5, 2.6, A[2] * .5], B2 = [B[0] * .5, 2.6, B[2] * .5], n = (v) => [v[0] * 5, 0, v[2] * 5], w = [[.99, .99], [.99, .99], [.99, .99]], k = () => [.20, .15, .11]; tri(A, A2, B, n, w, k); tri(B, A2, B2, n, w, k) }
  for (let i = 0; i < 64; i++) { const y = 1 - 2 * (i + .5) / 64, a = i * 2.39996, h = Math.sqrt(1 - y * y), R = .68 + .32 * r(), c = [Math.cos(a) * h * 1.55 * R, 3.3 + y * 1.75 * R, Math.sin(a) * h * 1.55 * R], s = .62 + .3 * r(), e = r() * 6.283, f = r() * 6.283, g = (r() - .5) * 1.9, u = [Math.cos(e), 0, Math.sin(e)], v = [-Math.sin(e) * Math.sin(g), Math.cos(g), Math.cos(e) * Math.sin(g)], at = (x, z) => { const X = x * Math.cos(f) - z * Math.sin(f), Z = x * Math.sin(f) + z * Math.cos(f); return [0, 1, 2].map((k) => c[k] + s * (u[k] * X + v[k] * Z)) }
    const n = (p) => { const d = [p[0], p[1] - 2.7, p[2]], l = Math.hypot(...d) || 1; return d.map((k) => k / l) }, col = (p) => { const k = .42 + .62 * Math.min(1, Math.max(0, (p[1] - 1.5) / 3.4)) * (.55 + .45 * R); return [k * 1.05, k, k * .92] }, [a1, a2, a3, a4] = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]
    tri(a1, a2, a3, n, [[0, 0], [.94, 0], [.94, .94]], col); tri(a1, a3, a4, n, [[0, 0], [.94, .94], [0, .94]], col) }
  const G = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) G.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); return G }
const leafTex = () => { let q = 3; const r = () => (q = q * 16807 % 2147483647) / 2147483647, c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')
  for (let i = 0; i < 210; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 102, k = 175 + r() * 80 | 0; g.save(); g.translate(120 + Math.cos(a) * d, 136 + Math.sin(a) * d); g.rotate(r() * 6.283); g.fillStyle = `rgb(${k},${k},${k * .9 | 0})`; g.beginPath(); g.ellipse(0, 0, 13 + r() * 6, 5 + r() * 3, 0, 0, 6.283); g.fill(); g.restore() }
  g.fillStyle = '#fff'; g.fillRect(246, 0, 10, 10); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const treeGeo = FILM ? leafy() : treeBlob()
const treeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .6 })
if (FILM) { Object.assign(treeMat, { map: leafTex(), alphaTest: .45, side: THREE.DoubleSide, envMapIntensity: 1.1 }); treeMat.onBeforeCompile = (m) => { m.fragmentShader = m.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')) } }   // 판 뒷면도 바깥쪽 빛을 받게
const carGeo = (() => { const P = [], N = [], C = []; for (const [w, h, d, y, x, c] of [[4.5, .75, 1.85, .72, 0, 1], [2.5, .6, 1.6, 1.38, -.2, .12]]) { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i)); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); C.push(c, c, c) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g })()
const carMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .2 }), deckMat = new THREE.MeshStandardMaterial({ color: 0x8f918f, roughness: .85 }), roadMat = new THREE.MeshStandardMaterial({ color: 0x3b3c3f, roughness: .9 })

const area = (g) => { let s = 0; for (let i = 0, n = g.length; i < n; i += 2) { const j = (i + 2) % n; s += g[i] * g[j + 1] - g[j] * g[i + 1] } return s / 200 }
export function groundAt(t, x, y) { const c = Math.min(19.999, Math.max(0, x / 50)), r = Math.min(19.999, Math.max(0, y / 50)), i = c | 0, j = r | 0, a = c - i, b = r - j, z = t.z, k = j * 21 + i; return (z[k] * (1 - a) + z[k + 1] * a) * (1 - b) + (z[k + 21] * (1 - a) + z[k + 22] * a) * b }

function buildings(t, key) {
  const P = [], N = [], A = [], B = [], seedT = hash(key[0] * 13 + key[1] * 7)
  const quad = (x0, y0, x1, y1, z0, z1, base, H, k, s) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < .05) return; const nx = dy / L, ny = -dx / L
    for (const [x, y, z, u] of [[x0, y0, z0, 0], [x1, y1, z0, L], [x1, y1, z1, L], [x0, y0, z0, 0], [x1, y1, z1, L], [x0, y0, z1, 0]]) { P.push(x, z, -y); N.push(nx, 0, -ny); A.push(u, z - base, L, H); B.push(k, s) } }
  const cap = (pts, z, k, s) => { for (const f of THREE.ShapeUtils.triangulateShape(pts, [])) { let [a, b, c] = f.map((i) => pts[i]); if ((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y) < 0) [b, c] = [c, b]; for (const p of [a, b, c]) { P.push(p.x, z, -p.y); N.push(0, 1, 0); A.push(p.x, p.y, 1, 1); B.push(k, s) } } }
  t.b.forEach(([k, h10, f], i) => {
    let g = f; if (g[0] === g[g.length - 2] && g[1] === g[g.length - 1]) g = g.slice(0, -2); if (g.length < 6) return
    const ar = area(g); if (Math.abs(ar) < 6) return
    const pts = []; for (let j = 0; j < g.length; j += 2) pts.push(new THREE.Vector2(g[j] / 10, g[j + 1] / 10)); if (ar < 0) pts.reverse()
    let H = h10 / 10, s = hash(i * 1.7 + seedT * 100), S = Math.abs(ar); if (k === 5) H = Math.min(H, 5)
    if (H === 10 && k > 1.5) H = S < 45 ? 3.4 + 3 * s : S < 700 ? 6.2 + Math.floor(s * 4) * 3.1 : 10 // 높이 기록 없음(추정)
    let cx = 0, cy = 0, z0 = 1e9; for (const p of pts) { cx += p.x; cy += p.y; z0 = Math.min(z0, groundAt(t, p.x, p.y)) } cx /= pts.length; cy /= pts.length
    if (k === 0) s = hash(Math.floor(cx / 260) * 3 + Math.floor(cy / 260) * 11 + seedT * 50) // 같은 단지는 같은 색
    const base = z0, z1 = z0 + H; for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length]; const pz = z1 + (H > 12 ? 1.1 : .6); quad(a.x, a.y, b.x, b.y, z0 - 4, pz, base, H, k, s); if (!LOW && k !== 7 && k !== 5 && S > 60) quad(b.x, b.y, a.x, a.y, z1, pz, z1, H, 11, s) }
    if (k === 7) { const sx = Math.min(.55, 5 / Math.sqrt(S)), top = pts.map((p) => new THREE.Vector2(p.x + (cx - p.x) * (.35 + sx * .6), p.y + (cy - p.y) * (.35 + sx * .6))), eav = pts.map((p) => { const L = Math.hypot(p.x - cx, p.y - cy) || 1; return new THREE.Vector2(p.x + (p.x - cx) / L * 1.6, p.y + (p.y - cy) / L * 1.6) }), rh = Math.min(5, 1.5 + Math.sqrt(S) * .13)
      for (let j = 0; j < pts.length; j++) { const q = (j + 1) % pts.length, V = [[eav[j], z1 - .3], [eav[q], z1 - .3], [top[q], z1 + rh], [eav[j], z1 - .3], [top[q], z1 + rh], [top[j], z1 + rh]], nx = eav[q].y - eav[j].y, ny = -(eav[q].x - eav[j].x), l = Math.hypot(nx, ny) || 1; for (const [p, z] of V) { P.push(p.x, z, -p.y); N.push(nx / l * .6, .8, -ny / l * .6); A.push(p.x, p.y, 1, 1); B.push(9, s) } } cap(top, z1 + rh, 9, s); return }
    cap(pts, z1, k === 0 ? 10 : H > 27 ? 11 : 12, s)
    // 낮은 건물 옥상의 물탱크(노랑 · 파랑) · 실외기
    if (!LOW && k !== 0 && k !== 5 && S > 55 && S < 900 && H < 27) for (let q = 0; q < 2 + (S > 200 ? 1 : 0); q++) { const f = hash(s * 31 + q * 7.7), e = hash(s * 53 + q * 3.1), v = pts[(q * 2 + (s * 9 | 0)) % pts.length], o = .42 + .3 * f, x = cx + (v.x - cx) * o, y = cy + (v.y - cy) * o, w = q ? .5 + .3 * e : .9, hh = q ? .9 : 1.7; if ((!q && e < .45) || !inside(pts, x, y)) continue; const c = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([a, b]) => new THREE.Vector2(x + a, y + b)), kk = q ? 13 : e < .75 ? 14 : 15; for (let j = 0; j < 4; j++) quad(c[j].x, c[j].y, c[(j + 1) % 4].x, c[(j + 1) % 4].y, z1, z1 + hh, z1, 5.9, kk, s); cap(c, z1 + hh, kk, s) }
    // 옥상 구조물: 아파트는 긴 쪽을 따라 승강기탑, 나머지는 계단실 하나
    if (S > 90 && H > 9) { let L = 0, ux = 1, uy = 0; for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length], l = a.distanceTo(b); if (l > L) { L = l; ux = (b.x - a.x) / l; uy = (b.y - a.y) / l } }
      const n = k === 0 ? Math.max(1, Math.round(L / 26)) : 1, w = k === 0 ? 3.4 : Math.min(5, Math.sqrt(S) * .16), hh = k === 0 ? 4.2 : H > 27 ? 4.5 : 2.8
      for (let q = 0; q < n; q++) { const o = (q - (n - 1) / 2) * L / n, x = cx + ux * o, y = cy + uy * o, c = [[-w, -w * .7], [w, -w * .7], [w, w * .7], [-w, w * .7]].map(([a, b]) => new THREE.Vector2(x + ux * a - uy * b, y + uy * a + ux * b)); if (!inside(pts, x, y)) continue
        for (let j = 0; j < 4; j++) quad(c[j].x, c[j].y, c[(j + 1) % 4].x, c[(j + 1) % 4].y, z1, z1 + hh, z1 - 20, 5.9, 5, s); cap(c, z1 + hh, 11, s) } }
  })
  const g = new THREE.BufferGeometry(); for (const [n, a, c] of [['position', P, 3], ['normal', N, 3], ['aA', A, 4], ['aB', B, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, c))
  const m = new THREE.Mesh(g, bMat); m.castShadow = m.receiveShadow = true; return m
}
function inside(p, x, y) { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) r = !r; return r }

// 건물 없는 땅: 둘레가 한적하면 밭(두둑 방향이 같은 띠 여러 장), 시내면 흙 · 자갈 공터와 주차장
function plots(c, t, key, crowd) {
  const FIELD = ['#7d7c50', '#8a8258', '#6f7746', '#94875f', '#7f6e50', '#8d8f63', '#65703f', '#9a8f6c'], YARD = ['#97948a', '#8b8a84', '#a19a88', '#7e7f7c', '#9c9382']
  const cx = (x, y) => (x - key[0] * 20) * 500 + 330 * (hash(x * 1.37 + y * 7.11) - .5), cy = (x, y) => (y - key[1] * 20) * 500 + 330 * (hash(x * 5.21 + y * 2.93) - .5) // 칸 모서리를 흔들어 바둑판처럼 보이지 않게(옆 칸과 같은 점)
  const quad = (x, y) => { c.beginPath(); c.moveTo(cx(x, y), cy(x, y)); c.lineTo(cx(x + 1, y), cy(x + 1, y)); c.lineTo(cx(x + 1, y + 1), cy(x + 1, y + 1)); c.lineTo(cx(x, y + 1), cy(x, y + 1)); c.closePath() }
  for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { if (t.c[j * 20 + i] !== '0') continue; const near = crowd(i, j, 1), wide = crowd(i, j, 3), a0 = i * 500, b0 = j * 500, gx = key[0] * 20 + i, gy = key[1] * 20 + j
    if (wide < 26 && near < 7) { const th = hash(Math.floor(gx / 5) * 3.7 + Math.floor(gy / 5) * 9.1) * 3.14, n = 2 + (hash(gx * 1.9 + gy * 5.3) * 3 | 0), up = hash(gx * 7.7 + gy) < .5; c.save(); quad(gx, gy); c.clip(); c.translate(a0 + 250, b0 + 250); c.rotate(Math.round(th / .26) * .26)
      for (let k = 0; k < n; k++) { const w = 840 / n, f = FIELD[hash(gx * 3.1 + gy * 1.7 + k * 5.9) * 8 | 0]; c.fillStyle = f; const x = -420 + k * w; up ? c.fillRect(x, -420, w, 840) : c.fillRect(-420, x, 840, w); c.strokeStyle = 'rgba(45,45,28,.20)'; c.lineWidth = 5; c.beginPath(); for (let q = x + 12; q < x + w - 6; q += 22) { if (up) { c.moveTo(q, -420); c.lineTo(q, 420) } else { c.moveTo(-420, q); c.lineTo(420, q) } } c.stroke(); c.strokeStyle = 'rgba(70,66,48,.75)'; c.lineWidth = 12; up ? c.strokeRect(x, -440, w, 880) : c.strokeRect(-440, x, 880, w) } c.restore() }
    else { quad(gx, gy); c.fillStyle = YARD[hash(Math.floor(gx / 2) * 2.3 + Math.floor(gy / 3) * 4.9) * 5 | 0]; c.globalAlpha = .5; c.fill(); c.globalAlpha = 1
      if (near < 1.5 && hash(gx * 1.1 + gy * 6.1) < .45) { c.fillStyle = '#75756f'; c.fillRect(a0 + 40, b0 + 40, 420, 420); c.strokeStyle = 'rgba(225,225,218,.55)'; c.lineWidth = 3; c.beginPath(); for (const y of [60, 250]) for (let x = 60; x <= 440; x += 25) { c.moveTo(a0 + x, b0 + y); c.lineTo(a0 + x, b0 + y + 50) } c.stroke() } } }
}
function paint(t, key, big) {
  const S = big ? 2048 : LOW ? 512 : 1024, q = S / 10000, cv = Object.assign(document.createElement('canvas'), { width: S, height: S }), c = cv.getContext('2d'), M = 250, mk = Object.assign(document.createElement('canvas'), { width: M, height: M }), m = mk.getContext('2d', { willReadFrequently: true })
  c.setTransform(q, 0, 0, -q, 0, S); m.setTransform(M / 10000, 0, 0, -M / 10000, 0, M); c.lineJoin = c.lineCap = m.lineJoin = m.lineCap = 'round'
  const poly = (x, g) => { x.moveTo(g[0], g[1]); for (let i = 2; i < g.length; i += 2) x.lineTo(g[i], g[i + 1]); x.closePath() }, fill = (x, L, col) => { if (!L.length) return; x.fillStyle = col; for (const g of L) { x.beginPath(); poly(x, g); x.fill() } }, line = (x, L, w, col, dash = []) => { x.strokeStyle = col; x.lineWidth = w; x.setLineDash(dash); for (const [, g] of L) { x.beginPath(); x.moveTo(g[0], g[1]); for (let i = 2; i < g.length; i += 2) x.lineTo(g[i], g[i + 1]); x.stroke() } x.setLineDash([]) }
  c.fillStyle = '#8d8a80'; c.fillRect(0, 0, 10000, 10000)
  for (let i = 0; i < 900; i++) { const a = hash(i + key[0] * 3.1 + key[1]), b = hash(i * 1.3 + key[1] * 5.7); c.fillStyle = `rgba(${a > .5 ? '120,124,98' : '165,160,150'},.16)`; c.beginPath(); c.arc(a * 10000, b * 10000, 100 + 300 * hash(i * 2.1), 0, 7); c.fill() }
  // 덮개(50m 칸): 1 숲, 2 풀밭, 3 바다
  const wood = [], grass = [], sea = []; for (let k = 0; k < 400; k++) { const q = [k % 20, k / 20 | 0]; if (t.c[k] === '1') wood.push(q); else if (t.c[k] === '2') grass.push(q); else if (t.c[k] === '3') sea.push(q) }
  const blob = (L, col, r) => { c.fillStyle = col; c.beginPath(); for (const [i, j] of L) { c.rect(i * 500 - 60, j * 500 - 60, 620, 620); const x = i * 500 + 250 + 160 * (hash(i + j * 31) - .5), y = j * 500 + 250 + 160 * (hash(i * 3 + j * 17) - .5); c.moveTo(x + r, y); c.arc(x, y, r, 0, 6.2832) } c.fill('nonzero') }
  const cell = new Float32Array(400), lots = t.b.map((b) => { let a = 1e9, d = 1e9, e = -1e9, f = -1e9; const g = b[2]; for (let i = 0; i < g.length; i += 2) { a = Math.min(a, g[i]); e = Math.max(e, g[i]); d = Math.min(d, g[i + 1]); f = Math.max(f, g[i + 1]) } const S = (e - a) * (f - d) / 100, x = Math.min(19, Math.max(0, (a + e) / 1000 | 0)), y = Math.min(19, Math.max(0, (d + f) / 1000 | 0)); cell[y * 20 + x] += 1 + S / 700; return [b, S, (a + e) / 2, (d + f) / 2] })
  const crowd = (i, j, r) => { let n = 0; for (let y = Math.max(0, j - r); y <= Math.min(19, j + r); y++) for (let x = Math.max(0, i - r); x <= Math.min(19, i + r); x++) n += cell[y * 20 + x]; return n * (2 * r + 1) ** 2 / ((Math.min(19, i + r) - Math.max(0, i - r) + 1) * (Math.min(19, j + r) - Math.max(0, j - r) + 1)) }
  plots(c, t, key, crowd)
  blob(grass, '#77824f', 380); blob(wood, '#3f4e2e', 420)
  fill(c, t.a.map((a) => a[1]), 'rgba(106,116,84,.75)'); fill(c, t.p, '#6b7d4a')
  // 필지: 건물 둘레 땅은 집마다 색이 다르다(콘크리트 · 보도블록 · 아스팔트 · 마당). 큰 아파트는 화단 띠와 단지 안 길 · 주차장
  { const pen = (g, w, col, dash) => { c.beginPath(); poly(c, g); c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.stroke() }, LOT = ['#a3a097', '#96938b', '#ada692', '#84847f', '#9f917d', '#8b8f86', '#b0aca1', '#7b7c79']
    lots.sort((a, b) => b[1] - a[1]); for (const [b, S, x, y] of lots) { const q = hash(x * .013 + y * .0071); if (b[0] === 0 && b[1] > 200) { pen(b[2], 330, '#77766f'); if (big) pen(b[2], 300, '#a9a9a2', [3, 22]); pen(b[2], 190, '#6d6d68') } }
    for (const [b, S, x, y] of lots) { const q = hash(x * .013 + y * .0071); if (b[0] === 0 && b[1] > 200) { pen(b[2], 105, '#5f6d43'); pen(b[2], 26, '#9a978d') } else pen(b[2], S < 160 ? 64 : S < 700 ? 90 : 130, S < 200 && q > .86 ? '#6e7850' : LOT[q * 97 % 8 | 0]) } c.setLineDash([]) }
  c.fillStyle = 'rgb(38,86,120)'; m.fillStyle = '#00f'; for (const x of [c, m]) if (t.w.length) { for (const g of t.w) { x.beginPath(); poly(x, g); x.fill() } } fill(c, t.i, '#70804f'); fill(m, t.i, '#000'); blob(sea, 'rgb(38,86,120)', 330); m.fillStyle = '#00f'; for (const [i, j] of sea) m.fillRect(i * 500 - 40, j * 500 - 40, 580, 580)
  const water = m.getImageData(0, 0, M, M).data.slice(), wet = (x, y) => { const i = Math.min(M - 1, x * M / 1000 | 0), j = Math.min(M - 1, (1000 - y) * M / 1000 | 0); return water[(j * M + i) * 4 + 2] > 128 }
  // 다리: 물 위를 지나는 넓은 길은 띄운다
  const decks = [], land = []
  for (const r of t.r) { const g = r[1], pts = []; for (let i = 0; i + 3 < g.length; i += 2) { const L = Math.hypot(g[i + 2] - g[i], g[i + 3] - g[i + 1]) / 10, n = Math.max(1, Math.ceil(L / 12)); for (let s = 0; s < n; s++) pts.push([(g[i] + (g[i + 2] - g[i]) * s / n) / 10, (g[i + 1] + (g[i + 3] - g[i + 1]) * s / n) / 10]) } pts.push([g[g.length - 2] / 10, g[g.length - 1] / 10])
    const on = pts.map((p) => wet(p[0], p[1])); let a = -1, any = false; for (let i = 0; i <= pts.length; i++) { if (i < pts.length && on[i]) { if (a < 0) a = i } else if (a >= 0) { if ((i - a) * 12 > 90 || ((a === 0 || i === pts.length) && r[0] >= 14)) { any = true; decks.push({ w: r[0], pts: pts.slice(Math.max(0, a - 7), Math.min(pts.length, i + 7)), a: Math.min(a, 7), b: Math.min(pts.length - i, 7) }) } a = -1 } }
    land.push(any ? [r[0], pts.flatMap((p, i) => on[i] ? [] : [p[0] * 10, p[1] * 10])] : r) }
  const rs = [6, 10, 14, 18, 22, 24].map((w) => [w, land.filter((r) => r[0] === w && r[1].length > 3)]), dry = (L) => L
  for (const [w, L] of rs) if (w >= 10) line(c, dry(L), w * 10 + 70, '#a5a197'); for (const [w, L] of rs) { line(c, L, w * 10, w > 6 ? '#47484b' : '#5b5b5c'); line(m, L, w * 10 + 20, '#f00') }
  if (!LOW) for (const [w, L] of rs) { if (w >= 14) { line(c, L, w * 10 - 14, '#c9c9c5'); line(c, L, w * 10 - 18, '#47484b'); for (const o of w >= 18 ? [.62, .30] : [.45]) { line(c, L, w * 10 * o + 2, '#b9b9b6', [30, 50]); line(c, L, w * 10 * o - 2, '#47484b') } } if (w >= 10) line(c, L, w >= 14 ? 5 : 3, '#b98f2c') }
  for (const [, , g] of t.b) { m.fillStyle = '#f00'; m.beginPath(); poly(m, g); m.fill(); c.beginPath(); poly(c, g); c.fillStyle = 'rgba(40,40,42,.35)'; c.fill(); for (const [w, a] of [[64, .10], [36, .14], [16, .22]]) { c.lineWidth = w; c.strokeStyle = `rgba(28,28,32,${a})`; c.stroke() } }
  return { cv, wood, grass, decks, land, mask: m.getImageData(0, 0, M, M).data, M }
}
export function build(t, key, big) {
  const G = new THREE.Group(), pt = paint(t, key, big), zf = (x, y) => groundAt(t, x, y); G.add(buildings(t, key))
  const g = new THREE.PlaneGeometry(1000, 1000, 20, 20); g.rotateX(-Math.PI / 2); g.translate(500, 0, -500); const p = g.attributes.position; for (let j = 0; j <= 20; j++) for (let i = 0; i <= 20; i++) p.setY(j * 21 + i, t.z[(20 - j) * 21 + i]); g.computeVertexNormals()
  const tex = new THREE.CanvasTexture(pt.cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const gm = new THREE.MeshStandardMaterial({ map: tex, envMapIntensity: .8 }); gm.userData.norm = gNorm; patch(gm, gWater, gBody); const gr = new THREE.Mesh(g, gm); gr.receiveShadow = true; G.add(gr); G.userData.own = [tex, gm]
  // 나무
  const T = [], free = (x, y) => { if (x < 1 || y < 1 || x > 999 || y > 999) return false; const k = ((Math.min(pt.M - 1, (1000 - y) / 4 | 0)) * pt.M + (x / 4 | 0)) * 4; return pt.mask[k] < 90 && pt.mask[k + 2] < 90 }, cap = (LOW ? 500 : 2200) * (FILM ? 3 : 1); let sd = key[0] * 7.3 + key[1] * 3.1; const rnd = () => hash(sd += 1.37)
  for (const r of pt.land) if (r[0] >= 14) { const f = r[1]; for (let i = 0; i + 3 < f.length; i += 2) { const x0 = f[i] / 10, y0 = f[i + 1] / 10, dx = f[i + 2] / 10 - x0, dy = f[i + 3] / 10 - y0, L = Math.hypot(dx, dy); if (L > 400) continue; for (let d = 4; d < L; d += LOW ? 22 : 11) for (const s of [-1, 1]) { const o = s * (r[0] / 2 + 2.6), x = x0 + dx * d / L - dy / L * o, y = y0 + dy * d / L + dx / L * o; if (free(x, y)) T.push([x, y, 1.5]) } } }
  const scatter = (g, den) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const P = []; for (let i = 0; i < g.length; i += 2) { const x = g[i] / 10, y = g[i + 1] / 10; P.push({ x, y }); a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y) } for (let i = 0, n = Math.min(900, (c - a) * (d - b) / den); i < n; i++) { const x = a + rnd() * (c - a), y = b + rnd() * (d - b); if (free(x, y) && inside(P, x, y)) T.push([x, y, 1.3]) } }
  for (const q of t.p) scatter(q, 150); for (const q of t.i) scatter(q, 200); for (const q of t.a) scatter(q[1], 130); for (const [i, j] of pt.grass) for (let k = 0; k < (LOW ? 1 : 3); k++) { const x = i * 50 + rnd() * 50, y = j * 50 + rnd() * 50; if (free(x, y)) T.push([x, y, 1.2]) }
  for (const [i, j] of pt.wood) for (let k = 0; k < (LOW ? 5 : FILM ? 44 : 16); k++) { const x = i * 50 + rnd() * 50, y = j * 50 + rnd() * 50; if (free(x, y)) T.push([x, y, 2.1]) }
  if (T.length > cap) { for (let i = T.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [T[i], T[j]] = [T[j], T[i]] } T.length = cap }
  const o = new THREE.Object3D(), col = new THREE.Color(); if (T.length) { const im = new THREE.InstancedMesh(treeGeo, treeMat, T.length); T.forEach(([x, y, s], i) => { const k = s * (.8 + .5 * rnd()); o.position.set(x, zf(x, y) - .2, -y); o.rotation.set(0, rnd() * 6.28, 0); o.scale.set(k, k * (.9 + .3 * rnd()), k); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.setHSL(.22 + .07 * rnd(), .36 + .12 * rnd(), .15 + .07 * rnd())) }); im.castShadow = !LOW; im.receiveShadow = true; im.computeBoundingSphere(); G.add(im) }
  // 다리 상판 · 교각
  const C = [], D = [], R = []; const put = (A, ...v) => { for (const q of v) A.push(q[0], q[1], -q[2]) }
  for (const d of pt.decks) { const n = d.pts.length, wz = Math.min(...d.pts.map((p) => zf(p[0], p[1]))), z = d.pts.map((p, i) => { const e = i < d.a ? i / d.a : i >= n - d.b ? (n - 1 - i) / d.b : 1, gz = zf(p[0], p[1]); return Math.max(gz + .3, gz + (wz + 13 - gz) * Math.min(1, e * e * (3 - 2 * e))) })
    for (let i = 0; i + 1 < n; i++) { const a = d.pts[i], b = d.pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, q = (p, z, o, h) => [p[0] + nx * o, z + h, p[1] + ny * o], w = d.w / 2 + 1; put(R, q(a, z[i], -w, 0), q(b, z[i + 1], -w, 0), q(b, z[i + 1], w, 0), q(a, z[i], -w, 0), q(b, z[i + 1], w, 0), q(a, z[i], w, 0))
      for (const s of [-1, 1]) put(D, q(a, z[i], w * s, -2.6), q(b, z[i + 1], w * s, -2.6), q(b, z[i + 1], w * s, 1), q(a, z[i], w * s, -2.6), q(b, z[i + 1], w * s, 1), q(a, z[i], w * s, 1)); put(D, q(a, z[i], -w, -2.6), q(b, z[i + 1], w, -2.6), q(b, z[i + 1], -w, -2.6), q(a, z[i], -w, -2.6), q(a, z[i], w, -2.6), q(b, z[i + 1], w, -2.6))
      if (i % 4 === 2) for (const [e, f, u, v] of [[-w * .7, 1.4, w * .7, 1.4], [w * .7, -1.4, -w * .7, -1.4], [-w * .7, -1.4, -w * .7, 1.4], [w * .7, 1.4, w * .7, -1.4]]) { const k = (o, t, h) => [a[0] + nx * o + ny * t, h, a[1] + ny * o - nx * t]; put(D, k(e, f, wz - 3), k(u, v, wz - 3), k(u, v, z[i] - 2.5), k(e, f, wz - 3), k(u, v, z[i] - 2.5), k(e, f, z[i] - 2.5)) }
      if (d.w >= 14 && rnd() < .5) C.push([a[0] + nx * w * .4, a[1] + ny * w * .4, Math.atan2(b[1] - a[1], b[0] - a[0]), z[i]]) } }
  for (const [A, m] of [[R, roadMat], [D, deckMat]]) if (A.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); g.computeVertexNormals(); const h = new THREE.Mesh(g, m); m.side = THREE.DoubleSide; h.castShadow = h.receiveShadow = true; G.add(h) }
  // 차
  if (!LOW) for (const r of pt.land) if (r[0] >= 10) { const f = r[1]; for (let i = 0; i + 3 < f.length; i += 2) { const x0 = f[i] / 10, y0 = f[i + 1] / 10, dx = f[i + 2] / 10 - x0, dy = f[i + 3] / 10 - y0, L = Math.hypot(dx, dy); if (L > 400) continue; for (let d = 8 + rnd() * 20; d < L; d += 14 + rnd() * 50) { const s = rnd() < .5 ? -1 : 1, o = s * r[0] * (r[0] > 13 && rnd() < .5 ? .36 : .18), x = x0 + dx * d / L - dy / L * o, y = y0 + dy * d / L + dx / L * o; C.push([x, y, Math.atan2(dy, dx), zf(x, y)]) } } }
  if (C.length) { const im = new THREE.InstancedMesh(carGeo, carMat, C.length), cs = [0xe8e8e6, 0xe8e8e6, 0x1b1c1e, 0x1b1c1e, 0x8a8d90, 0x8a8d90, 0x27374f, 0x7a1f1c, 0xd98a1c]; C.forEach(([x, y, a, z], i) => { o.position.set(x, z + .05, -y); o.rotation.set(0, a, 0); o.scale.setScalar(1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, col.setHex(cs[rnd() * 9 | 0])) }); im.computeBoundingSphere(); G.add(im) }
  return G
}
export function dispose(G) { G.traverse((m) => { if (m.isMesh && m.geometry !== treeGeo && m.geometry !== carGeo) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose() }); G.userData.own?.forEach((x) => x.dispose()) }
