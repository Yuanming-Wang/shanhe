/* 山河 · 中国 — life: vegetation, particles, mist, birds, prayer flags */
(function () {
  'use strict';
  const SH = window.SH, G = SH.G, U = SH.U, N = SH.n, W = SH.W, X = SH.xf, Geo = SH.Geo, c = SH.c;

  /* ---------- geometry helpers (flora convention: aMat.y = sway weight) ---------- */
  function cyl(rt, rb, h, seg = 6, open = true) { const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open); g.translate(0, h / 2, 0); return g; }
  function tinted(src, col, shade, sway) {
    const out = new Geo(), P = src.attributes.position.array, Nn = src.attributes.normal.array, I = src.index ? src.index.array : null;
    for (let k = 0; k < P.length; k += 3) {
      const s = shade ? shade(P[k], P[k + 1], P[k + 2]) : 1;
      out.p.push(P[k], P[k + 1], P[k + 2]); out.n.push(Nn[k], Nn[k + 1], Nn[k + 2]); out.uv.push(0, 0);
      out.c.push(col.r * s, col.g * s, col.b * s); out.m.push(0, sway ? sway(P[k], P[k + 1], P[k + 2]) : 0, 0, 0);
    }
    if (I) for (const i of I) out.i.push(i); else for (let k = 0; k < P.length / 3; k++) out.i.push(k);
    out.count = P.length / 3; return out;
  }
  function addF(g, src, m, sway) { g.add(src, m || null, null, [0, sway || 0, 0, 0]); }
  function blob(g, r, x, y, z, col, sx = 1, sy = 1, sz = 1, detail = 1, lo = 0.45, hi = 1, seed = 0, rough = 0.22, sway = 0.4) {
    const src = new THREE.IcosahedronGeometry(1, detail), P = src.attributes.position.array, base = g.count;
    for (let k = 0; k < P.length; k += 3) {
      let px = P[k], py = P[k + 1], pz = P[k + 2];
      const d = 1 + rough * N.simplex(px * 1.9 + seed, py * 1.9 + pz * 1.4 - seed);
      px *= d; py *= d; pz *= d;
      g.p.push(x + px * r * sx, y + py * r * sy, z + pz * r * sz);
      let nx = px / sx, ny = py / sy, nz = pz / sz; const l = Math.hypot(nx, ny, nz) || 1; g.n.push(nx / l, ny / l, nz / l);
      g.uv.push(0, 0);
      const s = lo + (hi - lo) * (py * 0.5 + 0.5);
      g.c.push(col.r * s, col.g * s, col.b * s); g.m.push(0, sway, 0, 0);
    }
    for (let k = 0; k < P.length / 3; k++) g.i.push(base + k);
    g.count += P.length / 3; src.dispose();
  }
  function frond(L, col) {
    const g = new Geo(), n = 5, pts = []; let x = 0, y = 0;
    for (let i = 0; i <= n; i++) { const t = i / n, th = SH.lerp(0.55, -1.25, t); pts.push([x, y, th]); x += Math.cos(th) * L / n; y += Math.sin(th) * L / n; }
    for (let i = 0; i <= n; i++) {
      const t = i / n, w = 0.085 * Math.sin(Math.PI * (0.12 + 0.88 * t)) + 0.006, p = pts[i], nx = -Math.sin(p[2]), ny = Math.cos(p[2]), s = 0.5 + 0.55 * (1 - t);
      for (const sd of [-1, 1]) { g.p.push(p[0] - nx * 0.012, p[1] - ny * 0.012, sd * w); g.n.push(nx, ny, 0); g.uv.push(0, 0); g.c.push(col.r * s, col.g * s, col.b * s); g.m.push(0, t * t, 0, 0); }
    }
    for (let i = 0; i < n; i++) { const k = i * 2; g.i.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    g.count = (n + 1) * 2; return g;
  }
  function strand(g, x, y, z, len, w, col, sway) {
    const base = g.count, n = 3;
    for (let i = 0; i <= n; i++) {
      const t = i / n, yy = y - t * len, ww = w * (1 - t * 0.7), s = 0.55 + 0.45 * (1 - t);
      g.p.push(x - ww, yy, z, x + ww, yy, z); g.n.push(0, 0.3, 1, 0, 0.3, 1); g.uv.push(0, 0, 0, 0);
      g.c.push(col.r * s, col.g * s, col.b * s, col.r * s, col.g * s, col.b * s); g.m.push(0, t * t * sway, 0, 0, 0, t * t * sway, 0, 0);
    }
    for (let i = 0; i < n; i++) { const k = base + i * 2; g.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    g.count += (n + 1) * 2;
  }
  function leafQuad(l, w, col) {
    const g = new Geo();
    g.p = [0, 0, -w, 0, 0, w, l, -l * 0.3, 0]; g.n = [0, 1, 0, 0, 1, 0, 0, 1, 0]; g.uv = [0, 0, 0, 0, 0, 0];
    g.c = [col.r * .65, col.g * .65, col.b * .65, col.r * .65, col.g * .65, col.b * .65, col.r, col.g, col.b]; g.m = new Array(12).fill(0); g.i = [0, 1, 2]; g.count = 3;
    return g;
  }
  function disc(g, x, y, z, rad, col, sway, cup, seg = 10) {
    const base = g.count;
    g.p.push(x, y - cup, z); g.n.push(0, 1, 0); g.uv.push(0, 0); g.c.push(col.r * 0.7, col.g * 0.7, col.b * 0.7); g.m.push(0, sway * 0.6, 0, 0);
    for (let i = 0; i < seg; i++) { const a = i / seg * 6.2832; g.p.push(x + Math.cos(a) * rad, y, z + Math.sin(a) * rad); g.n.push(-Math.cos(a) * cup, 1, -Math.sin(a) * cup); g.uv.push(0, 0); g.c.push(col.r, col.g, col.b); g.m.push(0, sway, 0, 0); }
    for (let i = 0; i < seg; i++) g.i.push(base, base + 1 + i, base + 1 + (i + 1) % seg);
    g.count += seg + 1;
  }

  function tier(g, y0, r, h, col, rot, sway, seg = 10, seed = 1) {
    const base = g.count, rnd = SH.mulberry(seed * 131 + 7);
    g.p.push(0, y0 + h, 0); g.n.push(0, 1, 0); g.uv.push(0, 0); g.c.push(col.r * 0.55, col.g * 0.55, col.b * 0.55); g.m.push(0, sway * 0.6, 0, 0);
    for (let i = 0; i < seg; i++) {
      const a = rot + i / seg * 6.2832, rr = r * (i % 2 ? 0.7 : 1) * (0.86 + 0.28 * rnd()), yy = y0 - (i % 2 ? 0.03 : 0.1) * h * 3, nx = Math.cos(a), nz = Math.sin(a);
      g.p.push(nx * rr, yy, nz * rr); g.n.push(nx * 0.78, 0.62, nz * 0.78); g.uv.push(0, 0); g.c.push(col.r * (i % 2 ? 0.9 : 1.08), col.g * (i % 2 ? 0.9 : 1.08), col.b * (i % 2 ? 0.9 : 1.08)); g.m.push(0, sway, 0, 0);
    }
    for (let i = 0; i < seg; i++) g.i.push(base, base + 1 + (i + 1) % seg, base + 1 + i);
    g.count += seg + 1;
  }

  /* ---------- plant library: each returns a Geo of unit height ---------- */
  const fl = SH.fl = {
    conifer(n = 5, col = '#274a30') {
      const g = new Geo(), bark = c('#4a3524'), leaf = c(col), m = Math.max(n, 8);
      addF(g, tinted(cyl(0.026, 0.045, 0.5, 6), bark));
      for (let t = 0; t < m; t++) {
        const f = t / m, r = 0.27 * (1 - f * 0.8), h = 0.3 - 0.11 * f;
        tier(g, 0.12 + f * 0.74, r, h, leaf, t * 0.7, f * 0.6, 10, t + 1);
      }
      return g;
    },
    broadleaf(seed = 1, col = '#3f6b2c') {
      const g = new Geo(), bark = c('#4a3a2a'), leaf = c(col), r = SH.mulberry(seed * 977 + 13);
      addF(g, tinted(cyl(0.03, 0.06, 0.5, 6), bark), null, 0.1);
      addF(g, tinted(cyl(0.014, 0.026, 0.26, 5), bark), X(0.05, 0.36, 0, 0.5, 1, 1, 1, 0, -0.75), 0.15);
      addF(g, tinted(cyl(0.014, 0.026, 0.24, 5), bark), X(-0.05, 0.38, 0.03, 3.4, 1, 1, 1, 0, -0.8), 0.15);
      blob(g, 0.27, 0, 0.74, 0, leaf, 1.05, 0.8, 1.05, 1, 0.28, 1, seed, 0.34);
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * 6.283 + r() * 0.8, rr = 0.17 + r() * 0.1, t = 0.84 + r() * 0.3;
        const lc = new THREE.Color(leaf.r * t * (0.94 + r() * 0.12), leaf.g * t, leaf.b * t * (0.88 + r() * 0.2));
        blob(g, 0.13 + r() * 0.07, Math.cos(a) * rr, 0.64 + (k % 2 ? 0.13 : -0.05) + r() * 0.06, Math.sin(a) * rr, lc, 1.1, 0.72, 1.1, 1, 0.28, 1.06, seed + 3 + k * 7, 0.36);
      }
      blob(g, 0.15, 0.03, 0.93, 0.02, leaf, 1.1, 0.7, 1.1, 1, 0.4, 1.08, seed + 61, 0.34);
      return g;
    },
    pine(col = '#2a4c2e') {
      const g = new Geo(), bark = c('#4b3626'), leaf = c(col);
      addF(g, tinted(cyl(0.02, 0.04, 0.72, 6), bark), X(0, 0, 0, 0, 1, 1, 1, 0, -0.2), 0.1);
      addF(g, tinted(cyl(0.01, 0.016, 0.3, 5), bark), X(0.11, 0.6, 0, 0, 1, 1, 1, 0, -1.25), 0.2);
      addF(g, tinted(cyl(0.01, 0.016, 0.24, 5), bark), X(0.1, 0.5, 0, 2.4, 1, 1, 1, 0, -1.3), 0.2);
      blob(g, 0.24, 0.24, 0.72, 0, leaf, 1.3, 0.3, 1.1, 1, 0.5, 1, 2, 0.3, 0.5);
      blob(g, 0.19, -0.06, 0.6, 0.16, leaf, 1.25, 0.28, 1, 1, 0.5, 1, 5, 0.3, 0.5);
      blob(g, 0.17, 0.14, 0.9, -0.06, leaf, 1.15, 0.3, 1, 1, 0.55, 1.05, 8, 0.3, 0.5);
      return g;
    },
    cypress(col = '#2c4a2c') {
      const g = new Geo(), bark = c('#4a3a2a'), leaf = c(col);
      addF(g, tinted(cyl(0.02, 0.03, 0.25, 6), bark));
      blob(g, 0.14, 0, 0.56, 0, leaf, 1, 3.3, 1, 1, 0.4, 1, 3, 0.12, 0.25);
      return g;
    },
    poplar(col = '#7a9a3a') {
      const g = new Geo(), bark = c('#5a4a3a'), leaf = c(col);
      addF(g, tinted(cyl(0.018, 0.03, 0.4, 6), bark));
      blob(g, 0.12, 0, 0.6, 0, leaf, 1, 4.4, 1, 1, 0.45, 1, 4, 0.16, 0.5);
      return g;
    },
    birch(col = '#d8a032') {
      const g = new Geo(), bark = c('#d9d6cc'), leaf = c(col);
      addF(g, tinted(cyl(0.014, 0.026, 0.6, 6), bark, (x, y) => 0.6 + 0.4 * ((y * 14) % 1)));
      blob(g, 0.2, 0, 0.7, 0, leaf, 1, 1.1, 1, 1, 0.5, 1.05, 6);
      blob(g, 0.15, 0.1, 0.56, 0.06, leaf, 1, 0.9, 1, 1, 0.45, 1, 9);
      blob(g, 0.14, -0.1, 0.6, -0.05, leaf, 1, 0.9, 1, 1, 0.45, 1, 12);
      return g;
    },
    palm() {
      const g = new Geo(), bark = c('#6b5a45'), leaf = c('#3c6b2e'), segs = 5;
      let px = 0, py = 0;
      for (let i = 0; i < segs; i++) {
        const t = i / segs, h = 0.17, lean = 0.04 + t * 0.13;
        addF(g, tinted(cyl(0.02 - t * 0.006, 0.025 - t * 0.006, h * 1.05, 6), bark, (x, y) => 0.7 + 0.3 * (i + y / h) / segs), X(px, py, 0, 0, 1, 1, 1, 0, -lean), t * 0.3);
        px += Math.sin(lean) * h; py += Math.cos(lean) * h;
      }
      for (let k = 0; k < 9; k++) addF(g, frond(0.4 + (k % 3) * 0.04, leaf), X(px, py, 0, k / 9 * 6.2832 + 0.3, 1, 1, 1, 0, (k % 2) * 0.25 - 0.1), 0.8);
      return g;
    },
    willow() {
      const g = new Geo(), bark = c('#4a3b2c'), leaf = c('#56762c'), leaf2 = c('#486828'), r = SH.mulberry(9);
      addF(g, tinted(cyl(0.028, 0.055, 0.5, 7), bark), X(0, 0, 0, 0, 1, 1, 1, 0, 0.08), 0.1);
      addF(g, tinted(cyl(0.012, 0.022, 0.3, 5), bark), X(0.02, 0.36, 0, 0.6, 1, 1, 1, 0, -0.7), 0.15);
      addF(g, tinted(cyl(0.012, 0.022, 0.3, 5), bark), X(-0.02, 0.38, 0, 3.4, 1, 1, 1, 0, -0.75), 0.15);
      blob(g, 0.22, 0.03, 0.66, 0, leaf, 1.2, 0.8, 1.2, 2, 0.45, 1, 5, 0.3, 0.4);
      blob(g, 0.16, 0.2, 0.58, 0.06, leaf2, 1.2, 0.75, 1.1, 1, 0.45, 0.95, 8, 0.3, 0.4);
      blob(g, 0.16, -0.18, 0.6, -0.1, leaf2, 1.2, 0.75, 1.1, 1, 0.45, 0.95, 11, 0.3, 0.4);
      blob(g, 0.14, 0.04, 0.82, -0.04, leaf, 1.1, 0.8, 1.1, 1, 0.5, 1.05, 14, 0.3, 0.4);
      for (let k = 0; k < 70; k++) { const a = r() * 6.283, rr = 0.1 + r() * 0.32; strand(g, Math.cos(a) * rr, 0.56 + r() * 0.14 - rr * 0.2, Math.sin(a) * rr, 0.26 + r() * 0.3, 0.005, k % 3 ? leaf : leaf2, 1.3); }
      return g;
    },
    bamboo() {
      const g = new Geo(), stalk = c('#5f8a3c'), leaf = c('#4f8a34'), r = SH.mulberry(21);
      for (let s = 0; s < 4; s++) {
        const a = r() * 6.283, d = r() * 0.07, h = 0.75 + r() * 0.25, lean = 0.04 + r() * 0.08, bx = Math.cos(a) * d, bz = Math.sin(a) * d;
        addF(g, tinted(cyl(0.008, 0.012, h, 5), stalk, (x, y) => 0.7 + 0.3 * y / h, (x, y) => (y / h) * (y / h) * 0.8), X(bx, 0, bz, a, 1, 1, 1, 0, -lean));
        for (let k = 0; k < 9; k++) {
          const y = h * (0.45 + 0.55 * r()), la = r() * 6.283;
          addF(g, leafQuad(0.11, 0.022, leaf), X(bx + Math.sin(lean) * y + Math.cos(la) * 0.03, y, bz + Math.sin(la) * 0.03, la, 1, 1, 1, 0, -0.5 - r() * 0.6), y / h * 0.9);
        }
      }
      return g;
    },
    bush(seed = 2, col = '#3d5f2a') {
      const g = new Geo(), leaf = c(col);
      blob(g, 0.3, 0, 0.22, 0, leaf, 1.2, 0.75, 1.1, 1, 0.4, 1, seed, 0.25, 0.3);
      blob(g, 0.2, 0.22, 0.17, 0.1, leaf, 1, 0.7, 1, 0, 0.4, 0.95, seed + 4, 0.25, 0.3);
      return g;
    },
    grass(n = 7, col = '#6b8a3a') {
      const g = new Geo(), cc = c(col), r = SH.mulberry(5);
      for (let k = 0; k < n; k++) {
        const a = r() * 6.283, d = r() * 0.08, h = 0.22 + r() * 0.22, w = 0.012 + r() * 0.01, b = r() * 6.283, lean = 0.2 + r() * 0.5;
        const bx = Math.cos(a) * d, bz = Math.sin(a) * d, dx = Math.cos(b), dz = Math.sin(b), px = -dz, pz = dx, base = g.count;
        for (const q of [[0, 0, 1, 0.55], [0.5 * lean, h * 0.55, 0.7, 0.8], [lean, h, 0, 1.05]]) {
          for (const s of [-1, 1]) {
            g.p.push(bx + dx * q[0] * h + px * w * q[2] * s, q[1], bz + dz * q[0] * h + pz * w * q[2] * s); g.n.push(dx * 0.4, 0.9, dz * 0.4); g.uv.push(0, 0);
            g.c.push(cc.r * q[3], cc.g * q[3], cc.b * q[3]); g.m.push(0, q[1] / h, 0, 0);
          }
        }
        for (let i = 0; i < 2; i++) { const q = base + i * 2; g.i.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
        g.count += 6;
      }
      return g;
    },
    reed() {
      const g = new Geo(), stalk = c('#8a8a4a'), tuft = c('#6a5234'), r = SH.mulberry(17);
      for (let k = 0; k < 5; k++) {
        const a = r() * 6.283, d = r() * 0.1, h = 0.7 + r() * 0.3, lean = (r() - 0.5) * 0.3;
        addF(g, tinted(cyl(0.006, 0.01, h, 4), stalk, (x, y) => 0.6 + 0.4 * y / h, (x, y) => y / h * 0.7), X(Math.cos(a) * d, 0, Math.sin(a) * d, a, 1, 1, 1, 0, lean));
        blob(g, 0.022, Math.cos(a) * d - Math.sin(lean) * h, h, Math.sin(a) * d, tuft, 1, 3.2, 1, 0, 0.6, 1, k, 0.1, 0.7);
      }
      return g;
    },
    lotus(flower = true) {
      const g = new Geo(), leaf = c('#3f7a3a'), stem = c('#4a6a34'), petal = c('#f0a0b8'), r = SH.mulberry(13);
      const L = (x, z, rad, y) => { addF(g, tinted(cyl(0.008, 0.01, y, 4), stem), X(x, 0, z), 0.3); disc(g, x, y, z, rad, leaf, 0.5, 0.03); };
      L(0, 0, 0.3, 0.2); L(0.34, 0.12, 0.24, 0.14); L(-0.22, 0.3, 0.22, 0.17); L(0.1, -0.34, 0.2, 0.1);
      if (flower) {
        addF(g, tinted(cyl(0.007, 0.009, 0.36, 4), stem), X(0.16, 0, -0.12), 0.4);
        for (let k = 0; k < 7; k++) addF(g, leafQuad(0.09, 0.03, petal), X(0.16, 0.36, -0.12, k / 7 * 6.283, 1, 1, 1, 0, 0.95), 0.4);
        blob(g, 0.022, 0.16, 0.38, -0.12, c('#e8c860'), 1, 1.2, 1, 0, 0.7, 1, 0, 0, 0.4);
      }
      return g;
    }
  };

  /* ---------- flora material ---------- */
  const FLORA_VS = G.head + `attribute vec3 aCol; attribute vec4 aMat;
    #ifdef USE_INSTANCING
    attribute float aI;
    #endif
    varying vec3 vW, vN, vCol; varying float vShade; varying vec4 vMat; varying vec2 vUv;
    uniform float uSway;
    void main(){
      #ifdef USE_INSTANCING
        mat4 im = instanceMatrix; float sc = length(im[1].xyz);
      #else
        mat4 im = mat4(1.0); float sc = 1.0;
      #endif
      vec4 wp = modelMatrix * im * vec4(position, 1.0);
      vec3 n = normalize(mat3(modelMatrix) * (mat3(im) * normal));
      float ph = dot(wp.xz, vec2(0.071, 0.053));
      float sw = (sin(uTime * 1.1 + ph) * 0.6 + sin(uTime * 2.7 + ph * 2.9) * 0.4) * uWind.z;
      float gust = 0.6 + 0.4 * sin(uTime * 0.31 + ph * 0.13);
      wp.xz += uWind.xy * sw * gust * aMat.y * uSway * sc;
      vW = wp.xyz; vN = n; vMat = aMat; vUv = uv;
      #ifdef USE_INSTANCING_COLOR
        vCol = aCol * instanceColor;
      #else
        vCol = aCol;
      #endif
      #ifdef USE_INSTANCING
        vShade = aI;
      #else
        vShade = 1.0;
      #endif
      gl_Position = projectionMatrix * viewMatrix * wp;
    }`;
  const FLORA_FS = G.head + G.noise + G.atmo + `
    varying vec3 vW, vN, vCol; varying float vShade; varying vec4 vMat; varying vec2 vUv;
    uniform float uTrans; uniform sampler2D uLeaf, uLeafD; uniform vec2 uLeafK;
    void main(){
      if (uClip.x > 0.5 && vW.y < uClip.y) discard;
      vec3 N = normalize(vN); if (!gl_FrontFacing && vMat.z < 0.5) N = -N;
      vec3 V = normalize(cameraPosition - vW);
      float fn = vnoise(vW.xz * 2.3 + vW.y * 1.7), fn2 = vnoise(vW.xz * 9.0 + vW.y * 6.0);
      vec3 alb = vCol * (0.7 + 0.42 * fn + 0.2 * (fn2 - 0.5));
      if (vMat.z > 0.5) {
        /* leaf cards: alpha-tested atlas, coverage is boosted with distance so far crowns do not thin out */
        vec4 t = texture2D(uLeaf, vUv);
        if (t.a * (1.0 + length(cameraPosition - vW) * 0.012) < 0.5) discard;
        alb = vCol * max(t.rgb / max(t.a, 0.05), vec3(0.62)) * (0.92 + 0.3 * fn);
      }
      if (uLeafK.x > 0.5) {
        /* photo-scanned foliage detail breaks up the flat crown colour */
        vec3 pd = texture2D(uLeafD, (vW.xz + vW.y * 0.7) * 0.85).rgb;
        alb *= mix(vec3(1.0), clamp(mix(vec3(1.0), pd / max(uLeafK.y, 0.05), 1.3), 0.45, 1.75), 0.75);
      }
      float sn = uSnow * smoothstep(0.3, 0.7, N.y + (fn2 - 0.5) * 0.3);
      alb = mix(alb, vec3(0.84, 0.89, 0.95), sn * 0.9);
      float ndl = dot(N, uSunDir);
      float diff = clamp(ndl * 0.7 + 0.3, 0.0, 1.0);
      float sh = min(shadowAt(vW, N), vShade);
      vec3 col = alb * (uSunCol * diff * sh + mix(hemi(N), uAmbSky, 0.6) * (0.8 + 0.2 * vShade) * (0.8 + 0.2 * fn2)) + alb * uAmbSky * 0.42;
      float back = pow(clamp(dot(V, -uSunDir), 0.0, 1.0), 4.0) * uTrans;
      col += alb * uSunCol * back * 0.5 * sh;
      float rim = pow(1.0 - abs(dot(N, V)), 3.0);
      col += alb * uAmbSky * rim * 0.3 * vShade;
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
    }`;
  function floraMat(env, o) {
    o = o || {};
    const key = (o.sway ?? 0.03) + '|' + (o.trans ?? 0.3);
    const cache = env._fm || (env._fm = {});
    if (!cache[key]) {
      const lk = { value: new THREE.Vector2(0, 0.5) };
      if (SH.pbr) { lk.value.y = SH.pbr.mean('leafy_grass'); SH.pbr.load('leafy_grass', 'd', () => { lk.value.x = 1; }); }
      cache[key] = SH.mat(FLORA_VS, FLORA_FS, { uSway: { value: o.sway ?? 0.03 }, uTrans: { value: o.trans ?? 0.3 }, uLeaf: { value: SH.leafTex }, uLeafD: { value: SH.pbr ? SH.pbr.load('leafy_grass', 'd') : null }, uLeafK: lk }, { side: THREE.DoubleSide }); cache[key].userData.leaf = true;
    }
    return cache[key];
  }
  SH.floraMat = floraMat;

  /* ---------- instanced scatter ----------
     place(x, z, rnd) -> [x, y, z, scale, ry, r, g, b, shade, sy?] | null */
  W.scatter = function (env, o) {
    const count = Math.max(1, Math.round(o.count * (o.fixed ? 1 : env.q.flora)));
    const rnd = SH.mulberry(o.seed || 11), b = o.bounds || [-2000, -2000, 2000, 2000], items = [];
    let tries = 0; const maxT = count * (o.tries || 24);
    while (items.length < count && tries++ < maxT) { const r = o.place(b[0] + (b[2] - b[0]) * rnd(), b[1] + (b[3] - b[1]) * rnd(), rnd); if (r) items.push(r); }
    if (!items.length) return 0;
    const src = o.geo.isGeo ? o.geo.build() : o.geo; src.userData.shared = true;
    const gr = src.boundingSphere.radius, cells = o.cells || 6, cw = (b[2] - b[0]) / cells, ch = (b[3] - b[1]) / cells, buckets = new Map();
    for (const it of items) {
      const ci = Math.min(cells - 1, Math.max(0, Math.floor((it[0] - b[0]) / cw))), cj = Math.min(cells - 1, Math.max(0, Math.floor((it[1] - b[1]) / ch))), k = cj * cells + ci;
      let l = buckets.get(k); if (!l) buckets.set(k, l = []); l.push(it);
    }
    const mat = floraMat(env, o.mat);
    const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), ee = new THREE.Euler(), pp = new THREE.Vector3(), ss = new THREE.Vector3(), cc = new THREE.Color();
    for (const list of buckets.values()) {
      const g = new THREE.BufferGeometry();
      for (const nme in src.attributes) g.setAttribute(nme, src.attributes[nme]);
      g.setIndex(src.index);
      const mesh = new THREE.InstancedMesh(g, mat, list.length), sh = new Float32Array(list.length);
      let cx = 0, cy = 0, cz = 0;
      list.forEach((it, i) => {
        ee.set(0, it[4] || 0, 0); qq.setFromEuler(ee); pp.set(it[0], it[1], it[2]); ss.set(it[3], it[3] * (it[9] || 1), it[3]);
        mesh.setMatrixAt(i, m4.compose(pp, qq, ss));
        mesh.setColorAt(i, cc.setRGB(it[5] === undefined ? 1 : it[5], it[6] === undefined ? 1 : it[6], it[7] === undefined ? 1 : it[7]));
        sh[i] = it[8] === undefined ? 1 : it[8];
        cx += it[0]; cy += it[1]; cz += it[2];
      });
      g.setAttribute('aI', new THREE.InstancedBufferAttribute(sh, 1));
      cx /= list.length; cy /= list.length; cz /= list.length;
      let R = 0;
      for (const it of list) R = Math.max(R, Math.hypot(it[0] - cx, it[1] - cy, it[2] - cz) + it[3] * Math.max(1, it[9] || 1) * gr * 1.25);
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), R);
      mesh.frustumCulled = true; mesh.matrixAutoUpdate = false;
      if (o.cast !== false) mesh.layers.enable(4);
      env.add(mesh, 0);
    }
    return items.length;
  };

  /* ---------- particles: kind 0 rain, 1 snow/dust, 2 petal/leaf, 3 glow ---------- */
  const PART_VS = G.head + `attribute vec4 aSeed;
    uniform vec3 uBox, uVel; uniform float uSize, uStretch, uSwirl; uniform vec2 uNear;
    varying vec2 vUv; varying float vA, vZ;
    void main(){
      vec3 seed = aSeed.xyz;
      vec3 p = seed * uBox + uVel * uTime * (0.75 + 0.5 * aSeed.w);
      float a1 = uTime * (0.5 + aSeed.w * 0.7) + seed.y * 40.0, a2 = uTime * (0.4 + aSeed.x * 0.6) + seed.z * 40.0;
      p.x += sin(a1) * uSwirl; p.z += cos(a2) * uSwirl;
      p = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5 + cameraPosition;
      float size = uSize * (0.6 + 0.8 * aSeed.w);
      float zc = -(viewMatrix * vec4(p, 1.0)).z;
      float wpx = max(size, zc * uPx * 1.25);
      float nearFade = smoothstep(uNear.x, uNear.y, zc) * (size / wpx);
      #ifdef BILLBOARD
        float ang = uTime * (0.6 + aSeed.x * 1.6) + aSeed.y * 30.0;
        float cs = cos(ang), sn = sin(ang);
        vec2 q = vec2(position.x * cs - position.y * sn, position.x * sn + position.y * cs) * vec2(wpx, max(size * uStretch, wpx));
        vec3 cr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 wp = p + cr * q.x + cu * q.y;
      #else
        vec3 vel = uVel + vec3(cos(a1), 0.0, -sin(a2)) * uSwirl * 0.8;
        vec3 dir = normalize(vel + 1e-5);
        vec3 right = normalize(cross(dir, normalize(cameraPosition - p)));
        vec3 wp = p + right * position.x * wpx + dir * position.y * size * uStretch;
      #endif
      vec4 mv = viewMatrix * vec4(wp, 1.0);
      vZ = -mv.z; vUv = uv;
      vec3 qd = abs(p - cameraPosition) / (uBox * 0.5);
      vA = (1.0 - smoothstep(0.7, 1.0, max(qd.x, max(qd.y, qd.z)))) * nearFade;
      gl_Position = projectionMatrix * mv;
    }`;
  const PART_FS = `uniform sampler2D tSceneDepth; uniform vec4 uScreen; uniform vec2 uNearFar;
    uniform vec3 uColor; uniform float uOpacity, uSoft; uniform int uKind;
    varying vec2 vUv; varying float vA, vZ;
    void main(){
      float d = texture2D(tSceneDepth, gl_FragCoord.xy * uScreen.zw).x;
      float z = uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
      float a = vA * uOpacity * smoothstep(0.0, uSoft, z - vZ);
      vec2 c = vUv * 2.0 - 1.0; float s;
      if (uKind == 0) s = (1.0 - abs(c.x)) * smoothstep(1.0, 0.5, abs(c.y));
      else if (uKind == 1) s = smoothstep(1.0, 0.15, length(c));
      else if (uKind == 3) s = pow(smoothstep(1.0, 0.0, length(c)), 2.0);
      else s = smoothstep(1.0, 0.7, length(c * vec2(1.0, 1.7)));
      a *= s;
      if (a < 0.004) discard;
      gl_FragColor = vec4(uColor, a);
    }`;
  W.particles = function (env, o) {
    const kind = o.kind || 0, cnt = Math.max(8, Math.round(o.count * (o.fixed ? 1 : env.q.flora)));
    const quad = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
    geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
    const seed = new Float32Array(cnt * 4), r = SH.mulberry(o.seed || 3);
    for (let i = 0; i < seed.length; i++) seed[i] = r();
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 4)); geo.instanceCount = cnt;
    const box = o.box || [60, 40, 60], vel = o.vel || [0, -1, 0], base = SH.c(o.color || '#ffffff');
    const uniforms = {
      uBox: { value: new THREE.Vector3(box[0], box[1], box[2]) }, uVel: { value: new THREE.Vector3(vel[0], vel[1], vel[2]) },
      uSize: { value: o.size || 0.05 }, uStretch: { value: o.stretch || 1 }, uSwirl: { value: o.swirl || 0 }, uNear: { value: kind === 2 ? new THREE.Vector2(4, 11) : new THREE.Vector2(0.7, 3.5) },
      uColor: { value: new THREE.Color(1, 1, 1) }, uOpacity: { value: o.opacity ?? 0.6 }, uSoft: { value: o.soft ?? 1.5 }, uKind: { value: kind }
    };
    const mat = SH.mat(PART_VS, PART_FS, uniforms, { transparent: true, depthTest: false, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending });
    if (kind !== 0) mat.defines = { BILLBOARD: 1 };
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = o.order || 10;
    env.add(mesh, 2);
    env.onEnter(() => {
      const light = kind === 3 ? new THREE.Color(1, 1, 1) : U.uAmbSky.value.clone().multiplyScalar(1.25).add(U.uSunCol.value.clone().multiplyScalar(0.28));
      uniforms.uColor.value.copy(base).multiply(light);
    });
    return mesh;
  };

  /* ---------- drifting mist puffs (world anchored, soft depth) ---------- */
  const MIST_VS = G.head + `attribute vec4 aP; attribute float aSeed; uniform vec3 uDrift;
    varying vec2 vUv; varying float vZ, vSeed, vSize;
    void main(){
      vec3 cp = aP.xyz + uDrift * uTime * (0.5 + aSeed);
      vec3 cr = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), cu = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
      vec3 wp = cp + (cr * position.x + cu * position.y * 0.5) * aP.w;
      vec4 mv = viewMatrix * vec4(wp, 1.0);
      vZ = -mv.z; vUv = uv; vSeed = aSeed; vSize = aP.w;
      gl_Position = projectionMatrix * mv;
    }`;
  const MIST_FS = G.noise + `uniform sampler2D tSceneDepth; uniform vec4 uScreen; uniform vec2 uNearFar; uniform float uTime, uOpacity; uniform vec3 uColor;
    varying vec2 vUv; varying float vZ, vSeed, vSize;
    void main(){
      float d = texture2D(tSceneDepth, gl_FragCoord.xy * uScreen.zw).x;
      float z = uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
      float sd = smoothstep(0.0, vSize * 0.35, z - vZ);
      float r = length(vUv * 2.0 - 1.0);
      float n = fbm2(vUv * 2.6 + vSeed * 17.0 + vec2(uTime * 0.015, 0.0));
      float a = smoothstep(1.0, 0.15, r) * smoothstep(0.2, 0.8, n + 0.25) * sd * smoothstep(0.0, 1.0, (vZ - vSize * 0.3) / vSize) * uOpacity;
      if (a < 0.003) discard;
      gl_FragColor = vec4(uColor, a);
    }`;
  W.mist = function (env, o) {
    const cnt = Math.max(1, Math.round(o.count * (o.fixed ? 1 : env.q.flora))), r = SH.mulberry(o.seed || 19), b = o.bounds || [-2000, -2000, 2000, 2000];
    const quad = new THREE.PlaneGeometry(1, 1), geo = new THREE.InstancedBufferGeometry();
    geo.index = quad.index; geo.setAttribute('position', quad.attributes.position); geo.setAttribute('uv', quad.attributes.uv);
    const P = new Float32Array(cnt * 4), S = new Float32Array(cnt);
    for (let i = 0; i < cnt; i++) {
      const x = b[0] + (b[2] - b[0]) * r(), z = b[1] + (b[3] - b[1]) * r(), y = typeof o.y === 'function' ? o.y(x, z, r) : (o.y || 0) + (r() - 0.5) * (o.jitter || 0);
      P[i * 4] = x; P[i * 4 + 1] = y; P[i * 4 + 2] = z; P[i * 4 + 3] = SH.lerp(o.size[0], o.size[1], r()); S[i] = r();
    }
    geo.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4)); geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(S, 1)); geo.instanceCount = cnt;
    const dr = o.drift || [0.6, 0.2];
    const uniforms = { uDrift: { value: new THREE.Vector3(dr[0], 0, dr[1]) }, uColor: { value: new THREE.Color(1, 1, 1) }, uOpacity: { value: (o.opacity ?? 0.35) * 0.5 } };
    const mat = SH.mat(MIST_VS, MIST_FS, uniforms, { transparent: true, depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 5;
    env.add(mesh, 2);
    const base = o.color ? SH.c(o.color) : null;
    env.onEnter(() => {
      if (base) uniforms.uColor.value.copy(base).multiply(U.uAmbSky.value.clone().multiplyScalar(1.1).add(U.uSunCol.value.clone().multiplyScalar(0.1)));
      else uniforms.uColor.value.copy(U.uAmbSky.value).multiplyScalar(1.0).add(U.uSunCol.value.clone().multiplyScalar(0.08));
    });
    return mesh;
  };

  /* ---------- birds ---------- */
  const BIRD_VS = G.head + `attribute vec4 aSeed; uniform vec3 uCenter; uniform vec4 uOrbit; uniform float uSize;
    varying float vZ; varying vec3 vW;
    void main(){
      float dirn = aSeed.w > 0.5 ? 1.0 : -1.0;
      float ang = aSeed.x * 6.2831 + uTime * uOrbit.z * (0.75 + 0.5 * aSeed.y) * dirn;
      float rad = uOrbit.x * (0.55 + 0.9 * aSeed.z);
      vec3 cp = uCenter + vec3(cos(ang) * rad, uOrbit.y * (aSeed.w - 0.5) + sin(uTime * 0.37 + aSeed.x * 31.0) * uOrbit.y * 0.15, sin(ang) * rad);
      vec3 fwd = normalize(vec3(-sin(ang), 0.0, cos(ang))) * dirn;
      vec3 right = vec3(fwd.z, 0.0, -fwd.x);
      float flap = sin(uTime * (5.5 + aSeed.y * 3.0) + aSeed.z * 40.0);
      float wing = abs(position.x);
      vec3 lp = position;
      lp.y += wing * (0.25 + 0.75 * wing) * flap * 0.6; lp.x *= 1.0 - 0.12 * flap * flap * wing;
      vec3 wp = cp + (right * lp.x + vec3(0.0, 1.0, 0.0) * lp.y + fwd * lp.z) * uSize;
      vec4 mv = viewMatrix * vec4(wp, 1.0);
      vZ = -mv.z; vW = wp;
      gl_Position = projectionMatrix * mv;
    }`;
  const BIRD_FS = G.head + G.atmo + `uniform sampler2D tSceneDepth; uniform vec4 uScreen; uniform vec2 uNearFar; uniform vec3 uColor;
    varying float vZ; varying vec3 vW;
    void main(){
      float d = texture2D(tSceneDepth, gl_FragCoord.xy * uScreen.zw).x;
      float z = uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
      if (z < vZ) discard;
      vec3 col = uColor * (uSunCol * 0.3 + uAmbSky);
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
    }`;
  W.birds = function (env, o) {
    const cnt = Math.max(1, Math.round((o.count || 24) * (o.fixed ? 1 : env.q.flora))), r = SH.mulberry(o.seed || 29);
    const pos = [0, 0, 0.4, 0, 0, -0.3, 0.5, 0, 0.1, 1, 0, -0.1, 0, 0, 0.4, 0, 0, -0.3, -0.5, 0, 0.1, -1, 0, -0.1];
    const idx = [0, 1, 2, 1, 3, 2, 4, 6, 5, 5, 6, 7];
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
    const S = new Float32Array(cnt * 4); for (let i = 0; i < S.length; i++) S[i] = r();
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(S, 4)); geo.instanceCount = cnt;
    const cc = o.center || [0, 80, 0];
    const uniforms = {
      uCenter: { value: new THREE.Vector3(cc[0], cc[1], cc[2]) }, uOrbit: { value: new THREE.Vector4(o.radius || 120, o.height || 30, o.speed || 0.08, 0) },
      uSize: { value: o.size || 1.4 }, uColor: { value: SH.c(o.color || '#15171a') }
    };
    const mat = SH.mat(BIRD_VS, BIRD_FS, uniforms, { side: THREE.DoubleSide, depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
    env.add(mesh, 2);
    return mesh;
  };

  /* ---------- prayer flags strung between two points ---------- */
  W.flags = function (env, o) {
    const g = new Geo(), cols = (o.colors || ['#2f5fb0', '#f2f0e6', '#c23a2b', '#2f8a4a', '#e8c02a']).map(c);
    const a = new THREE.Vector3(o.from[0], o.from[1], o.from[2]), b = new THREE.Vector3(o.to[0], o.to[1], o.to[2]), n = o.count || 24, w = o.size || 0.34, h = w * 1.25, sag = o.sag ?? 2;
    const dir = b.clone().sub(a).normalize(), side = new THREE.Vector3(dir.z, 0, -dir.x).normalize();
    let prev = null;
    const dark = c('#2a2622');
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = a.clone().lerp(b, t); p.y -= sag * 4 * t * (1 - t);
      if (prev) {
        const sb = g.count;
        for (const s of [-1, 1]) { g.p.push(prev.x, prev.y, prev.z, p.x, p.y, p.z); g.n.push(side.x, 0.2, side.z, side.x, 0.2, side.z); g.uv.push(0, 0, 0, 0); g.c.push(dark.r, dark.g, dark.b, dark.r, dark.g, dark.b); g.m.push(0, 0, 0, 0, 0, 0, 0, 0); }
        g.p.push(prev.x + side.x * 0.012, prev.y + 0.012, prev.z + side.z * 0.012, p.x + side.x * 0.012, p.y + 0.012, p.z + side.z * 0.012);
        g.n.push(side.x, 0.2, side.z, side.x, 0.2, side.z); g.uv.push(0, 0, 0, 0); g.c.push(dark.r, dark.g, dark.b, dark.r, dark.g, dark.b); g.m.push(0, 0, 0, 0, 0, 0, 0, 0);
        g.i.push(sb, sb + 2, sb + 1, sb + 1, sb + 2, sb + 3); g.count += 4;
        const base = g.count, col = cols[i % cols.length], q0 = prev.clone().lerp(p, 0.12), q1 = prev.clone().lerp(p, 0.88);
        for (let rr = 0; rr <= 2; rr++) {
          const k = rr / 2;
          for (const q of [q0, q1]) { g.p.push(q.x, q.y - k * h, q.z); g.n.push(side.x, 0.15, side.z); g.uv.push(0, 0); g.c.push(col.r, col.g, col.b); g.m.push(0, k * k, 0, 0); }
        }
        for (let rr = 0; rr < 2; rr++) { const k = base + rr * 2; g.i.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
        g.count += 6;
      }
      prev = p;
    }
    const mesh = new THREE.Mesh(g.build(), floraMat(env, { sway: o.sway ?? 0.14, trans: 0.7 }));
    env.add(mesh, 0);
    return mesh;
  };
})();
