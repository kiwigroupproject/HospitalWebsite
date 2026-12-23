/* The body and eye made of light. Plain WebGL, no library.
   <div class="scene3d" data-shape="body|eye"> holds the canvas; links with data-at="x,y,z" follow the model. */
(function () {
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var R = Math.random, PI = Math.PI;
  function hyp(a, b, c) { return Math.sqrt(a * a + b * b + c * c); }
  function ell(p, c, r) {
    var x = (p[0] - c[0]) / r[0], y = (p[1] - c[1]) / r[1], z = (p[2] - c[2]) / r[2], k0 = hyp(x, y, z), k1 = hyp(x / r[0], y / r[1], z / r[2]);
    return k0 * (k0 - 1) / (k1 || 1e-6);
  }
  function cap(p, a, b, r, s) {
    var bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
    var h = Math.max(0, Math.min(1, (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)));
    return hyp(px - bx * h, py - by * h, pz - bz * h) - (r + (s - r) * h);
  }
  function smin(a, b, k) { var h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; }
  function skin(q) {
    var p = [Math.abs(q[0]), q[1], q[2]];
    var d = ell(p, [0, .42, 0], [.37, .44, .22]);
    d = smin(d, cap(p, [0, .66, -.02], [.4, .6, -.02], .12, .125), .16);
    d = smin(d, ell(p, [.15, .47, .13], [.18, .15, .1]), .1);
    d = smin(d, ell(p, [0, -.05, 0], [.3, .45, .19]), .14);
    d = smin(d, ell(p, [0, -.46, -.01], [.37, .27, .22]), .16);
    d = smin(d, cap(p, [.19, -.55, 0], [.2, -1.36, 0], .175, .105), .06);
    var leg = smin(cap(p, [.2, -1.36, 0], [.21, -2.22, -.04], .1, .055), ell(p, [.205, -1.62, -.045], [.095, .27, .095]), .08);
    d = smin(d, smin(leg, ell(p, [.225, -2.33, .06], [.068, .055, .17]), .07), .05);
    var arm = cap(p, [.47, .57, -.02], [.61, .06, -.03], .105, .078);
    arm = smin(arm, cap(p, [.61, .06, -.03], [.68, -.42, .08], .076, .048), .05);
    arm = smin(arm, ell(p, [.695, -.57, .12], [.045, .125, .055]), .05);
    d = smin(d, arm, .07);
    var head = smin(ell(p, [0, 1.17, .01], [.17, .23, .2]), ell(p, [0, 1.04, .06], [.12, .16, .13]), .08);
    head = smin(head, cap(p, [0, 1.02, -.02], [0, .7, -.03], .092, .115), .07);
    return smin(d, head, .12);
  }
  function onSkin() {
    for (;;) {
      var p = [(R() - .5) * 1.7, -2.42 + R() * 3.92, (R() - .5) * .7], g, d, i;
      for (i = 0; i < 6; i++) {
        d = skin(p); var e = .004;
        g = [skin([p[0] + e, p[1], p[2]]) - d, skin([p[0], p[1] + e, p[2]]) - d, skin([p[0], p[1], p[2] + e]) - d];
        var l = hyp(g[0], g[1], g[2]) || 1; g = [g[0] / l, g[1] / l, g[2] / l];
        p = [p[0] - g[0] * d, p[1] - g[1] * d, p[2] - g[2] * d];
      }
      if (Math.abs(skin(p)) < .01) return { p: p, n: g };
    }
  }
  function onEll(c, r) {
    var u = R() * 2 - 1, a = R() * 2 * PI, s = Math.sqrt(1 - u * u), n = [s * Math.cos(a), u, s * Math.sin(a)];
    return { p: [c[0] + n[0] * r[0], c[1] + n[1] * r[1], c[2] + n[2] * r[2]], n: n };
  }
  function along(path, t) {
    var k = t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(k)), f = k - i;
    var P = function (j) { return path[Math.max(0, Math.min(path.length - 1, j))]; }, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    return [0, 1, 2].map(function (m) { return .5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f); });
  }
  function onTube(path, r, ripple) {
    var t = R(), a = along(path, t), b = along(path, Math.min(1, t + .01)), th = R() * 2 * PI;
    var d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = hyp(d[0], d[1], d[2]) || 1, u = [-d[1] / l, d[0] / l, 0];
    var q = r * (1 + (ripple ? .22 * Math.abs(Math.sin(t * ripple)) : 0));
    var n = [u[0] * Math.cos(th), u[1] * Math.cos(th), Math.sin(th)];
    return { p: [a[0] + n[0] * q, a[1] + n[1] * q, a[2] + n[2] * q], n: n };
  }
  var COLON = [[-.19, -.4, .06], [-.21, -.2, .07], [-.2, -.03, .08], [-.05, -.08, .12], [.08, -.07, .12], [.2, .02, .06], [.21, -.2, .05], [.19, -.38, .04], [.07, -.43, .04], [.02, -.56, -.05]];
  var BOWEL = []; (function () { for (var i = 0; i < 44; i++) { var r = Math.floor(i / 4), s = i % 4 / 3; BOWEL.push([(r % 2 ? 1 - s : s) * .24 - .12 + Math.sin(i) * .012, -.14 - r * .022, .1 + .035 * Math.sin(i * 1.7)]); } })();
  function bodyPoint(u) {
    var o, c;
    if (u < .62) { o = onSkin(); c = [.32, .86, .84]; return { p: o.p, n: o.n, c: c, g: -1, f: 0 }; }
    if (u < .69) {
      var k = Math.floor(R() * 9), a = R() * 2 * PI, y = .62 - k * .062, w = .2 + .13 * Math.sin((k + 1.6) / 9 * PI * .8);
      if (k > 5 && Math.sin(a) > .75) a = -a;
      return { p: [Math.cos(a) * w, y - .1 * Math.max(0, Math.sin(a)) + (R() - .5) * .012, Math.sin(a) * .15], n: [0, 0, 0], c: [.62, .85, .95], g: .3, f: 0 };
    }
    if (u < .72) { var v = R(); return { p: [(R() - .5) * .05, .72 - v * 1.2 + .008 * Math.sin(v * 130), -.12 + (R() - .5) * .05 + .04 * Math.sin(v * 5)], n: [0, 0, 0], c: [.62, .85, .95], g: .32, f: 0 }; }
    if (u < .79) { o = onEll([-.11, .16, .04], [.19, .1, .11]); if (o.p[0] > -.05) o.p[1] += (o.p[0] + .05) * .25; return { p: o.p, n: o.n, c: [1, .42, .3], g: .5, f: 0 }; }
    if (u < .81) { o = onEll([-.12, .05, .14], [.032, .058, .032]); return { p: o.p, n: o.n, c: [1, .8, .3], g: 1.1, f: 0 }; }
    if (u < .85) { o = onTube([[.03, .3, .02], [.11, .25, .05], [.15, .14, .07], [.08, .06, .1], [-.02, .06, .1]], .055, 0); return { p: o.p, n: o.n, c: [1, .55, .5], g: .45, f: 0 }; }
    if (u < .93) { o = onTube(COLON, .036, 95); return { p: o.p, n: o.n, c: [1, .58, .36], g: .62, f: 0 }; }
    if (u < .985) { o = onTube(BOWEL, .015, 0); return { p: o.p, n: o.n, c: [1, .5, .45], g: .42, f: 0 }; }
    o = onTube([[-.19, -.41, .07], [-.16, -.45, .1], [-.12, -.46, .12]], .011, 0); return { p: o.p, n: o.n, c: [1, .85, .35], g: 1.2, f: 0 };
  }
  var VEINS = []; (function () {
    for (var i = 0; i < 26; i++) {
      var th = i / 26 * 2 * PI, a = .24, L = [];
      for (var s = 0; s < 34; s++) { L.push([Math.sin(a) * Math.cos(th), Math.sin(a) * Math.sin(th), -Math.cos(a)]); a += .042; th += (R() - .5) * .16; }
      VEINS.push(L);
    }
  })();
  function eyePoint(u) {
    if (u < .5) {
      var r = Math.pow(R(), .8), n = Math.floor(R() * 230), a = n / 230 * 2 * PI + (R() - .5) * .012 + .05 * Math.sin(r * 7 + n * 1.7);
      var band = .5 + .5 * Math.sin(n * 12.9898), inner = Math.max(0, 1 - Math.abs(r - .28) * 7), rim = r > .93 ? 1 : 0;
      var c = rim ? [.16, .5, .62] : [1, .5 + .2 * band + .22 * inner, .14 + .14 * band + .3 * inner], q = .19 + r * .31;
      return { p: [Math.cos(a) * q, Math.sin(a) * q, .885 - r * .03 + .012 * band], n: [0, 0, 0], c: c, g: .1 + .3 * band + .22 * inner, f: 1 };
    }
    if (u < .8) {
      for (;;) { var o = onEll([0, 0, 0], [1, 1, 1]); if (o.p[2] < .84) return { p: o.p, n: o.n, c: [.5, .72, 1], g: -1, f: 0 }; }
    }
    if (u < .86) { var k = Math.sqrt(R()) * .53, b = R() * 2 * PI; var z = .85 + .22 * Math.sqrt(1 - k * k / .281); return { p: [Math.cos(b) * k, Math.sin(b) * k, z], n: [Math.cos(b) * k * 1.6, Math.sin(b) * k * 1.6, .6], c: [.7, .9, 1], g: -.9, f: 0 }; }
    { var v = VEINS[Math.floor(R() * VEINS.length)], s = v[Math.floor(R() * v.length)]; return { p: [s[0] * .985 + (R() - .5) * .014, s[1] * .985 + (R() - .5) * .014, s[2] * .985], n: [0, 0, 0], c: [1, .36, .3], g: .5, f: 0 }; }
  }

  var VS = "attribute vec3 a,na,ca,b,nb,cb;attribute vec4 e;attribute vec3 s;uniform float m,intro,asp,px,pupil,time;uniform vec2 ra,rb;uniform vec3 fa,fb;varying vec4 v;" +
    "mat3 rot(vec2 r){float c=cos(r.x),s=sin(r.x),d=cos(r.y),t=sin(r.y);return mat3(1.,0.,0.,0.,d,t,0.,-t,d)*mat3(c,0.,-s,0.,1.,0.,s,0.,c);}" +
    "float lit(vec3 n,float g){float r=pow(1.-min(1.,abs(n.z)),1.7);return g<0.?-g*(.1+1.05*r):g;}" +
    "void main(){float k=smoothstep(e.z*.45,e.z*.45+.55,m);vec3 q=b;if(e.w>.5){float r=length(q.xy);float w=(r-.19)/.31;q.xy*=mix(pupil,.5,w)/r;}" +
    "mat3 A=rot(ra),B=rot(rb);vec3 p=mix(A*(a-vec3(0.,fa.y,0.))*fa.x,B*q*fb.x,k);float mid=sin(k*3.14159);p+=s*mid*.45;" +
    "float i=smoothstep(e.z*.5,e.z*.5+.5,intro);p=mix(s*2.6+vec3(0.,0.,-1.),p,i);p+=s*.004*sin(time*1.3+e.z*40.);" +
    "float z=4.2-p.z;gl_Position=vec4(p.x*3.6/asp,p.y*3.6,z*.1,z);" +
    "float l=mix(lit(A*na,e.x),lit(B*nb,e.y),k);v=vec4(mix(ca,cb,k),l*(.35+.65*i)*clamp(1.25-(z-4.2)*.45,.25,1.6));gl_PointSize=px*(4.2/z)*(.8+.7*e.z);}";
  var FS = "precision mediump float;varying vec4 v;uniform float gain;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;if(r>1.)discard;gl_FragColor=vec4(v.rgb*v.a*(1.-r)*gain,0.);}";
  var DATA = {};
  function data(N) {
    if (DATA[N]) return DATA[N];
    var A = new Float32Array(N * 25), k = 0;
    for (var i = 0; i < N; i++) {
      var x = bodyPoint((i + R()) / N), y = eyePoint(((i * 0.61803) % 1)), th = R() * 2 * PI, u = R() * 2 - 1, w = Math.sqrt(1 - u * u);
      [x.p, x.n, x.c, y.p, y.n, y.c, [x.g, y.g, R(), y.f], [w * Math.cos(th), u, w * Math.sin(th)]].forEach(function (g) { for (var j = 0; j < g.length; j++) A[k++] = g[j]; });
    }
    return DATA[N] = A;
  }

  function start(box) {
    var cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); box.insertBefore(cv, box.firstChild);
    var gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) { box.classList.add("nogl"); return; }
    var N = innerWidth < 800 ? 18000 : 36000;
    var pr = gl.createProgram();
    [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { box.classList.add("nogl"); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data(N), gl.STATIC_DRAW);
    var off = 0; [["a", 3], ["na", 3], ["ca", 3], ["b", 3], ["nb", 3], ["cb", 3], ["e", 4], ["s", 3]].forEach(function (x) {
      var l = gl.getAttribLocation(pr, x[0]); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, x[1], gl.FLOAT, false, 100, off); } off += x[1] * 4;
    });
    var U = {}; ["m", "intro", "asp", "px", "pupil", "time", "ra", "rb", "fa", "fb", "gain"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    var W = 0, H = 0, m = box.dataset.shape === "eye" ? 1 : 0, intro = still ? 1 : 0, mx = 0, my = 0, tx = 0, ty = 0, pupil = .19, clock = 0, last = 0, on = false, paused = still, raf = 0;
    var spots = [].slice.call(box.querySelectorAll("[data-at]")).map(function (a) { return { el: a, at: a.dataset.at.split(",").map(Number) }; });
    var big = parseFloat(box.dataset.zoom || 1), cy = parseFloat(box.dataset.cy || .08), eye = parseFloat(box.dataset.eye || big);
    // Part names stand in a column on each side, with a line to the part as the model turns
    var leads = box.querySelector(".leads"), sets = [].slice.call(box.querySelectorAll(".calls")).map(function (u) {
      return { el: u, eye: u.dataset.for === "eye", items: [].slice.call(u.children).map(function (li) {
        var l = document.createElementNS("http://www.w3.org/2000/svg", "path"), d = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        d.setAttribute("r", 4); leads.appendChild(l); leads.appendChild(d);
        return { el: li, at: li.dataset.pt.split(",").map(Number), left: li.className === "l", line: l, dot: d };
      }) };
    });
    function scale() {
      var asp = W / H, room = !sets.length || W >= 620 ? 1 : W < 340 ? .64 : .74;
      return { asp: asp, body: .83 * big * Math.min(1, asp / (.72 * big)), eye: .86 * eye * Math.min(1, asp / .92) * room };
    }
    function spin(p, r, f) {
      var c = Math.cos(r[0]), n = Math.sin(r[0]), d = Math.cos(r[1]), t = Math.sin(r[1]);
      var X = p[0] * c + p[2] * n, Z = -p[0] * n + p[2] * c, Y = p[1] * d - Z * t; Z = p[1] * t + Z * d;
      var q = 3.6 / (4.2 - Z * f) * f; return [W / 2 + X * q * H / 2, H / 2 - Y * q * H / 2];
    }
    function place() {
      var k = scale();
      sets.forEach(function (s) {
        var f = s.eye ? k.eye : k.body, half = s.eye ? H / 2 * 3.6 * f / Math.sqrt(17.64 - f * f) : .8 * f * 3.6 / 4.2 * H / 2;
        var gap = Math.min(34, Math.max(10, W * .03)), col = W / 2 - half - gap;
        s.el.style.setProperty("--w", Math.max(56, Math.min(col - 6, 190)) + "px");
        [true, false].forEach(function (left) {
          var L = s.items.filter(function (i) { return i.left === left; });
          L.forEach(function (i) { i.h = i.el.offsetHeight; i.y = spin(s.eye ? i.at : [i.at[0], i.at[1] - cy, i.at[2]], s.eye ? [-.42, .06] : [0, 0], f)[1]; i.x = left ? col : W - col; });
          L.sort(function (a, b) { return a.y - b.y; });
          var mid = L.reduce(function (a, i) { return a + i.y; }, 0) / (L.length || 1), pad = 8;
          for (var j = 1; j < L.length; j++) L[j].y = Math.max(L[j].y, L[j - 1].y + (L[j - 1].h + L[j].h) / 2 + pad);
          var shift = mid - L.reduce(function (a, i) { return a + i.y; }, 0) / (L.length || 1);
          L.forEach(function (i) { i.y += shift; i.el.style.transform = "translate(" + i.x.toFixed(1) + "px," + (i.y - i.h / 2).toFixed(1) + "px)" + (left ? " translateX(-100%)" : ""); });
        });
      });
    }
    function size() { var d = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); place(); }
    function draw() {
      if (!W || !H) return;
      var asp = W / H, k = scale(), sway = Math.sin(clock * .35) * .28;
      var ra = [sway + mx * .5, my * .12], rb = [-.42 + sway * .5 + mx * .55, .06 + my * .3], fa = k.body, fb = k.eye;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.m, m); gl.uniform1f(U.intro, intro); gl.uniform1f(U.asp, asp); gl.uniform1f(U.px, Math.max(1.5, Math.min(W, H) / 330) * cv.width / W * Math.sqrt(big)); gl.uniform1f(U.pupil, pupil); gl.uniform1f(U.time, clock);
      gl.uniform2f(U.ra, ra[0], ra[1]); gl.uniform2f(U.rb, rb[0], rb[1]); gl.uniform3f(U.fa, fa, cy, 0); gl.uniform3f(U.fb, fb, 0, 0); gl.uniform1f(U.gain, (N < 20000 ? 1.05 : .8) * Math.max(.6, Math.min(1, Math.min(W, H) / 650)));
      gl.drawArrays(gl.POINTS, 0, N);
      sets.forEach(function (s) {
        var o = Math.max(0, Math.min(1, ((s.eye ? m : 1 - m) - .8) * 5)) * Math.max(0, (intro - .8) * 5);
        s.el.style.opacity = o; s.el.style.visibility = o ? "visible" : "hidden";
        s.items.forEach(function (i) {
          var p = spin(s.eye ? i.at : [i.at[0], i.at[1] - cy, i.at[2]], s.eye ? rb : ra, s.eye ? fb : fa), x = i.x + (i.left ? 6 : -6);
          i.line.setAttribute("d", "M" + x.toFixed(1) + " " + i.y.toFixed(1) + "L" + (x + (i.left ? 12 : -12)).toFixed(1) + " " + i.y.toFixed(1) + "L" + p[0].toFixed(1) + " " + p[1].toFixed(1));
          i.dot.setAttribute("cx", p[0]); i.dot.setAttribute("cy", p[1]); i.line.style.opacity = i.dot.style.opacity = o;
        });
      });
      spots.forEach(function (s) {
        var c = Math.cos(ra[0]), n = Math.sin(ra[0]), x = s.at[0], y = s.at[1] - cy, z = s.at[2], X = x * c + z * n, Z = -x * n + z * c, d = Math.cos(ra[1]), t = Math.sin(ra[1]), Y = y * d - Z * t; Z = y * t + Z * d;
        var q = 3.6 / (4.2 - Z * fa) * fa;
        s.el.style.transform = "translate(" + ((X * q / asp + 1) / 2 * W).toFixed(1) + "px," + ((1 - Y * q) / 2 * H).toFixed(1) + "px)";
      });
    }
    function frame(t) {
      raf = 0; var dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      var goal = box.dataset.shape === "eye" ? 1 : 0;
      if (still) { m = goal; intro = 1; } else {
        if (!paused) clock += dt; intro = Math.min(1, intro + dt / 2.2); m += Math.max(-dt / 1.7, Math.min(dt / 1.7, goal - m));
        mx += (tx - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
        var want = .19 - .055 * Math.max(0, 1 - Math.hypot(tx, ty) * 1.5) + .012 * Math.sin(clock * .9); pupil += (want - pupil) * Math.min(1, dt * 3);
      }
      draw();
      if (on && !document.hidden && !still && !(paused && intro === 1 && m === goal && Math.abs(tx - mx) + Math.abs(ty - my) < .002)) wake();
    }
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }
    box.scene = { show: function (s) { box.dataset.shape = s; wake(); }, pause: function (p) { paused = p; wake(); } };
    if (!still) box.closest("section").addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var r = box.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, (e.clientX - r.left - W / 2) / W)); ty = Math.max(-1, Math.min(1, (e.clientY - r.top - H / 2) / H)); wake();
    });
    new ResizeObserver(function () { size(); draw(); wake(); }).observe(box);
    new IntersectionObserver(function (x) { on = x[0].isIntersecting; last = performance.now(); if (on) wake(); }).observe(box);
    document.addEventListener("visibilitychange", wake);
    size(); box.classList.add("ready"); wake();
    if (document.fonts && sets.length) document.fonts.ready.then(function () { place(); wake(); });
  }
  var io = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); start(x.target); } }); });
  document.querySelectorAll(".scene3d").forEach(function (b) { io.observe(b); });
})();
