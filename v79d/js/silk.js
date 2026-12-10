/* Healing Childhood Wounds v79b: the v78 living silk (WebGL1) in the v5 hero colours, cream cloth, gold sheen, a teal + terra ribbon.
   Moved here unchanged from site.js. site.js loads this file only on screens over 768 px with motion on, so phones never fetch or parse it.
   Starts after load, low resolution, pauses off screen / hidden tab / pause button; a slow device keeps one still frame. */
window.HCWSilk = function (h) {
  'use strict';
  var d = document, $ = h.$, clamp = h.clamp, onScreen = h.onScreen, mobile = h.mobile, silk = h.silk;
  function R() { return h.reduce(); }
    var hero = silk.parentNode, pauseBtn = $('#silkPause'), gl, prog, U = {}, raf = 0, inView = true, userPaused = false, alive = false;
    var tS = 0, lastT = 0, avg = 16.7, slowN = 0, frames = 0, scale = mobile ? .5 : .55;
    var m = [.72, .5], mt = [.72, .5], rp = [.72, .5, 9], sc = 0, intro = 1;
    silk.__frames = 0;
    var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
    var FS = [
      '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif',
      'uniform vec2 R;uniform float T,S,I,RB;uniform vec2 M;uniform vec3 P;uniform vec4 C;',
      'vec2 sp(vec2 uv){vec2 p=vec2(uv.x*R.x/R.y,uv.y)*1.7;float c=.88,s=.47;return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}',
      'float H(vec2 p,vec2 m,vec3 rp){float a=T*.2+S*2.4+I*1.4;',
      ' vec2 q=p+(.3+.25*I)*vec2(sin(p.y*1.7+a*1.3),sin(p.x*1.3-a));',
      ' float h=sin(q.x*2.4+q.y*.8+a*1.6+1.4*sin(q.y*1.1-a*.7));',
      ' h+=.45*sin(q.x*4.7-q.y*1.6-a*1.1+2.*sin(q.x*.7+a*.5));',
      ' h+=.16*sin(q.x*9.1+q.y*3.+a*2.3);',
      ' vec2 d=p-rp.xy;float dd=length(d);h+=1.1*exp(-rp.z*.9)*exp(-dd*dd*1.6)*sin(dd*13.-rp.z*8.);',
      ' vec2 dm=p-m;h+=.5*exp(-dot(dm,dm)*5.);return h;}',
      'void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=sp(uv),m=sp(M),e=vec2(.012,0.);vec3 rp=vec3(sp(P.xy),P.z);',
      ' float h=H(p,m,rp),hx=H(p+e,m,rp),hy=H(p+e.yx,m,rp);',
      ' vec2 cd=(uv-C.xy)*vec2(R.x/R.y,1.);float calm=C.w*(1.-smoothstep(C.z*.35,C.z,length(cd)));',
      ' float k=(1.-calm*.75)*(1.+I*1.6+S*1.2)*.22;',
      ' vec3 n=normalize(vec3(-(hx-h)/e.x*k,-(hy-h)/e.x*k,1.));vec3 L=normalize(vec3(-.45,.55,.75));',
      ' float df=clamp(dot(n,L)*1.15-.05,0.,1.);vec3 rf=reflect(-L,n);float sh=pow(max(rf.z,0.),30.),br=pow(max(rf.z,0.),5.);',
      ' vec3 cream=vec3(.969,.941,.902),c2=vec3(.86,.76,.64),hi=vec3(1.,.992,.965),gl=vec3(.91,.77,.56);',
      ' vec3 col=mix(c2,cream,df);col=mix(col,hi,br*.35)+gl*sh*.22*(1.-calm*.6);',
      ' float y=.2+.42*uv.x+.07*sin(uv.x*5.+T*.25+S*3.);float rb=RB*(1.-smoothstep(.055,.075,abs(uv.y-y)))*smoothstep(.42,.62,uv.x);',
      ' float y2=y-.11;float rb2=RB*(1.-smoothstep(.018,.03,abs(uv.y-y2)))*smoothstep(.5,.72,uv.x);',
      ' vec3 teal=vec3(.137,.278,.298)*(.55+.75*df)+vec3(.91,.77,.56)*(sh*.9+br*.18);',
      ' vec3 terra=vec3(.69,.333,.224)*(.6+.6*df)+vec3(1.,.85,.6)*sh*.7;',
      ' col=mix(col,teal,rb);col=mix(col,terra,rb2*(1.-rb));',
      ' col=mix(col,vec3(.2,.36,.38),(1.-df)*(1.-df)*.45*(1.-calm));col=mix(col,cream,calm*.55);col=mix(col,col*vec3(1.,.97,.9),S*.5);',
      ' gl_FragColor=vec4(col,1.);}'
    ].join('\n');
    function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; }
    function init() {
      try { gl = silk.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); } catch (e) { gl = null; }
      if (!gl) { silk.dataset.state = 'css'; return false; }
      /* software GL (no real GPU) would stutter: keep the CSS still instead */
      var dbg = gl.getExtension('WEBGL_debug_renderer_info'), ren = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : '';
      if (/swiftshader|llvmpipe|software|basic render/i.test(ren)) { var lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); gl = null; silk.dataset.state = 'css'; return false; }
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
      return true;
    }
    /* link check without blocking the main thread where the browser compiles in parallel */
    function linked(done) {
      var par = gl.getExtension('KHR_parallel_shader_compile');
      (function poll() {
        if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) { setTimeout(poll, 32); return; }
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { silk.dataset.state = 'css'; gl = null; return; }
        done();
      })();
    }
    function setup() {
      gl.useProgram(prog);
      var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var loc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['R', 'T', 'S', 'I', 'RB', 'M', 'P', 'C'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
      size(); return true;
    }
    function size() {
      if (!gl) return;
      var r = hero.getBoundingClientRect();
      silk.width = Math.max(2, Math.round(r.width * scale)); silk.height = Math.max(2, Math.round(r.height * scale));
      gl.viewport(0, 0, silk.width, silk.height);
      var wide = r.width > 860;
      /* calm, readable cloth behind the words: left column on desktop, everywhere (softer) on phones */
      gl.uniform4f(U.C, wide ? .26 : .5, .5, wide ? .62 : 3, wide ? 1 : .3);
      gl.uniform1f(U.RB, wide ? 1 : 0);
    }
    function draw() {
      var s = tS;
      intro = Math.max(0, 1 - s / 2.6); intro = intro * intro * (3 - 2 * intro);
      var r = hero.getBoundingClientRect(); sc = clamp(-r.top / Math.max(r.height, 1), 0, 1);
      gl.uniform2f(U.R, silk.width, silk.height); gl.uniform1f(U.T, s % 600); gl.uniform1f(U.S, sc); gl.uniform1f(U.I, R() ? 0 : intro);
      gl.uniform2f(U.M, m[0], m[1]); gl.uniform3f(U.P, rp[0], rp[1], rp[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      silk.__frames = ++frames;
    }
    function tick(t) {
      raf = 0; if (!alive) return;
      if (lastT) { var dt = Math.min(t - lastT, 100); tS += Math.min(dt, 50) / 1000; avg += (dt - avg) * .05; slowN = avg > 26 ? slowN + 1 : 0; }
      lastT = t; m[0] += (mt[0] - m[0]) * .06; m[1] += (mt[1] - m[1]) * .06; rp[2] += 1 / 60; draw();
      /* a device that can't keep up (rolling average under ~38 fps for ~1.5 s): smaller first, then one still frame */
      if (slowN > 45) { slowN = 0; if (scale > .3) { scale = .3; size(); avg = 16.7; } else { silk.dataset.state = 'still'; alive = false; return; } }
      raf = requestAnimationFrame(tick);
    }
    function want() { return gl && !R() && inView && !userPaused && !d.hidden && silk.dataset.state !== 'still'; }
    function sync() {
      var go = want();
      if (go && !alive) { alive = true; lastT = 0; silk.dataset.state = 'running'; raf = requestAnimationFrame(tick); }
      else if (!go && alive) { alive = false; cancelAnimationFrame(raf); raf = 0; if (silk.dataset.state === 'running') silk.dataset.state = 'paused'; }
    }
    function boot() { if (init()) linked(function () { setup(); start(); }); }
    function start() {
      silk.classList.add('on');
      silk.addEventListener('webglcontextlost', function (e) { e.preventDefault(); alive = false; cancelAnimationFrame(raf); silk.classList.remove('on'); silk.dataset.state = 'css'; gl = null; });
      window.addEventListener('resize', function () { if (!gl) return; size(); if (!alive) draw(); });   // same frozen frame, new size
      h.setStill(function () { sync(); if (gl) { draw(); silk.dataset.state = 'still'; } });
      if (R()) { draw(); silk.dataset.state = 'still'; return; }   // calm: one still frame of cloth, nothing moves
      onScreen(hero, function (v) { inView = v; sync(); });
      d.addEventListener('visibilitychange', sync);
      if (pauseBtn) {
        pauseBtn.hidden = false;
        pauseBtn.addEventListener('click', function () {
          userPaused = !userPaused; pauseBtn.setAttribute('aria-pressed', String(userPaused));
          $('.sr-only', pauseBtn).textContent = userPaused ? 'Play the moving background' : 'Pause the moving background'; sync();
        });
      }
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = 1 - (e.clientY - r.top) / r.height;
        if (Math.abs(x - mt[0]) + Math.abs(y - mt[1]) > .12 && rp[2] > .8) { rp[0] = x; rp[1] = y; rp[2] = 0; }
        mt[0] = x; mt[1] = y;
      }, { passive: true });
      hero.addEventListener('pointerdown', function (e) {
        var r = hero.getBoundingClientRect(); rp[0] = (e.clientX - r.left) / r.width; rp[1] = 1 - (e.clientY - r.top) / r.height; rp[2] = 0;
      }, { passive: true });
      sync();
    }
    /* after the page has loaded and gone idle: the poster and the words paint first */
    function later() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(boot, { timeout: 1500 }); }
    if (d.readyState === 'complete') later(); else window.addEventListener('load', later);
};
