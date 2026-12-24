/* The moving satin behind the opening and the contact section. Drawn live, no picture and no library.
   Colours are in LOOKS: shadow, middle, light, and the warm glint. If it cannot run, a still gradient from style.css shows instead. */
(() => {
  const LOOKS = {
    light: [[.60, .73, .945], [.80, .885, .985], [.975, .988, 1], [1, .955, .90]],
    dark: [[.04, .07, .165], [.07, .135, .33], [.15, .275, .60], [.42, .50, .72]]
  };
  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `precision highp float;uniform vec2 r,m;uniform float t;uniform vec3 a,b,c,w;
float cloth(vec2 p){
  vec2 d=p-m;float pull=exp(-dot(d,d)*3.2);
  float s=.90*p.x+.44*p.y,q=-.44*p.x+.90*p.y;
  q+=.30*sin(s*1.25+t*.16)+.13*sin(s*2.7-t*.21+1.3)+pull*.13;
  float h=sin(q*3.1+.9*sin(s*.8+t*.11));
  h+=.46*sin(q*6.3+1.6*sin(s*.9-t*.09)+2.);
  h+=.17*sin(q*12.7+2.2*sin(s*1.4+t*.07)+.6);
  return h*.16;}
void main(){
  vec2 p=(gl_FragCoord.xy*2.-r)/min(r.x,r.y)*.72;float e=.004,h=cloth(p);
  vec3 n=normalize(vec3((h-cloth(p+vec2(e,0.)))/e,(h-cloth(p+vec2(0.,e)))/e,1.05));
  vec3 l=normalize(vec3(-.45,.62,.64));float k=dot(n,l)*.5+.5,g=pow(max(dot(reflect(-l,n),vec3(0.,0.,1.)),0.),9.);
  vec3 o=mix(a,b,smoothstep(.22,.68,k));o=mix(o,c,smoothstep(.62,.97,k));o=mix(o,w,g*.42);
  o+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.014;
  gl_FragColor=vec4(o,1.);}`;
  const covered = () => document.querySelector('dialog[open]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('canvas.satin').forEach((cv, n) => {
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' }); if (!gl) return cv.remove();
    const make = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return cv.remove();
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const u = k => gl.getUniformLocation(prog, k); LOOKS[cv.dataset.look].forEach((c, i) => gl.uniform3fv(u('abcw'[i]), c));
    const R = u('r'), M = u('m'), T = u('t'); let seen = false, on = false, mx = .6, my = .2, tx = .6, ty = .2, clock = 14 + n * 9, last = 0;
    function size() { const k = Math.min(1, 900 / Math.max(cv.clientWidth, cv.clientHeight, 1)), w = Math.max(2, Math.round(cv.clientWidth * k)), h = Math.max(2, Math.round(cv.clientHeight * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); } }
    function draw(now) {
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!still.matches) clock += dt; mx += (tx - mx) * .045; my += (ty - my) * .045;
      size(); gl.uniform2f(R, cv.width, cv.height); gl.uniform2f(M, mx, my); gl.uniform1f(T, clock); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (seen && !still.matches && !document.hidden && !covered()) requestAnimationFrame(draw); else on = false;
    }
    const go = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(draw); } };
    cv.parentElement.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(), s = Math.min(b.width, b.height); tx = ((e.clientX - b.left) * 2 - b.width) / s * .72; ty = -((e.clientY - b.top) * 2 - b.height) / s * .72; }, { passive: true });
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) go(); }).observe(cv);
    addEventListener('resize', go); document.addEventListener('visibilitychange', () => { if (seen && !document.hidden) go(); });
    document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => { if (seen) go(); }));
    cv.addEventListener('webglcontextlost', () => cv.remove()); go();
  });
})();
