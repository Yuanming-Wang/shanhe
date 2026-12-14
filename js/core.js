/* 山河 · 中国 — core: namespace, math, seeded random, CPU noise */
(function () {
  'use strict';
  const SH = window.SH = window.SH || {};

  SH.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  SH.lerp = (a, b, t) => a + (b - a) * t;
  SH.smooth = t => t * t * (3 - 2 * t);
  SH.sstep = (a, b, x) => { let t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  SH.rad = d => d * Math.PI / 180;
  SH.mulberry = function (a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  };
  /* linear-space colour from an sRGB hex / css string */
  SH.c = v => { const k = new THREE.Color(v); if (typeof v === 'string' && v[0] === '#' && (!THREE.ColorManagement || THREE.ColorManagement.legacyMode !== false)) k.convertSRGBToLinear(); return k; };

  /* ---------- integer hash ---------- */
  function h2(ix, iy) {
    let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  SH.h2 = h2;
  function h3(ix, iy, iz) {
    let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(iz, 1440662683)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  SH.h3 = h3;

  /* ---------- simplex 2D ---------- */
  const F2 = 0.5 * (Math.sqrt(3) - 1), G2 = (3 - Math.sqrt(3)) / 6;
  const perm = new Uint8Array(512), perm12 = new Uint8Array(512);
  (function () {
    const p = new Uint8Array(256), r = SH.mulberry(20261118);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
    for (let i = 0; i < 512; i++) { perm[i] = p[i & 255]; perm12[i] = perm[i] % 12; }
  })();
  const g3 = new Float32Array([1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1]);
  function simplex(xin, yin) {
    let n0 = 0, n1 = 0, n2 = 0;
    const s = (xin + yin) * F2, i = Math.floor(xin + s), j = Math.floor(yin + s);
    const t = (i + j) * G2, x0 = xin - (i - t), y0 = yin - (j - t);
    const i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
    const x1 = x0 - i1 + G2, y1 = y0 - j1 + G2, x2 = x0 - 1 + 2 * G2, y2 = y0 - 1 + 2 * G2;
    const ii = i & 255, jj = j & 255;
    let t0 = 0.5 - x0 * x0 - y0 * y0;
    if (t0 > 0) { const g = perm12[ii + perm[jj]] * 3; t0 *= t0; n0 = t0 * t0 * (g3[g] * x0 + g3[g + 1] * y0); }
    let t1 = 0.5 - x1 * x1 - y1 * y1;
    if (t1 > 0) { const g = perm12[ii + i1 + perm[jj + j1]] * 3; t1 *= t1; n1 = t1 * t1 * (g3[g] * x1 + g3[g + 1] * y1); }
    let t2 = 0.5 - x2 * x2 - y2 * y2;
    if (t2 > 0) { const g = perm12[ii + 1 + perm[jj + 1]] * 3; t2 *= t2; n2 = t2 * t2 * (g3[g] * x2 + g3[g + 1] * y2); }
    return 70 * (n0 + n1 + n2);
  }

  /* value noise with analytic derivatives: out = [value 0..1, d/dx, d/dy] */
  const T = new Float64Array(3);
  function vnoised(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
    const du = 30 * fx * fx * (fx * (fx - 2) + 1), dv = 30 * fy * fy * (fy * (fy - 2) + 1);
    const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
    const k1 = b - a, k2 = c - a, k4 = a - b - c + d;
    T[0] = a + k1 * u + k2 * v + k4 * u * v;
    T[1] = du * (k1 + k4 * v);
    T[2] = dv * (k2 + k4 * u);
  }
  function vnoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const N = SH.n = {
    simplex, vnoise, h2,
    /* fractal sums, normalised to roughly [-1, 1] */
    fbm(x, y, oct = 5, lac = 2.02, gain = 0.5) {
      let a = 1, s = 0, n = 0;
      for (let i = 0; i < oct; i++) { s += a * simplex(x, y); n += a; x = x * lac + 31.7; y = y * lac + 17.3; a *= gain; }
      return s / n;
    },
    /* ridged multifractal in [0, 1] */
    ridged(x, y, oct = 5, lac = 2.02, gain = 0.5) {
      let a = 1, s = 0, n = 0, prev = 1;
      for (let i = 0; i < oct; i++) {
        let v = 1 - Math.abs(simplex(x, y)); v *= v;
        s += v * a * prev; prev = v; n += a;
        x = x * lac + 11.3; y = y * lac + 47.9; a *= gain;
      }
      return s / n;
    },
    /* derivative-damped fbm (Quilez): eroded-looking ridges, output roughly [0, 1] */
    erode(x, y, oct = 9) {
      let a = 0, b = 1, dx = 0, dy = 0;
      for (let i = 0; i < oct; i++) {
        vnoised(x, y);
        dx += T[1]; dy += T[2];
        a += b * T[0] / (1 + dx * dx + dy * dy);
        b *= 0.5;
        const nx = 1.6 * x - 1.2 * y, ny = 1.2 * x + 1.6 * y;
        x = nx + 7.31; y = ny + 3.17;
      }
      return a * 0.62;
    },
    /* cellular noise: returns [F1, F2] in cell units */
    worley(x, y, out) {
      const ix = Math.floor(x), iy = Math.floor(y);
      let f1 = 9, f2 = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const cx = ix + i, cy = iy + j;
        const px = cx + h2(cx, cy), py = cy + h2(cx + 57, cy - 113);
        const dx = px - x, dy = py - y, d = dx * dx + dy * dy;
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
      out = out || [0, 0]; out[0] = Math.sqrt(f1); out[1] = Math.sqrt(f2);
      return out;
    },
    /* domain warp helper */
    warp(x, y, f, amp) { return [x + amp * simplex(x * f + 5.2, y * f + 1.3), y + amp * simplex(x * f - 9.7, y * f + 4.1)]; }
  };

  /* ---------- geometry accumulation (merge into one draw call) ---------- */
  SH.Geo = class {
    constructor() { this.isGeo = true; this.p = []; this.n = []; this.uv = []; this.c = []; this.m = []; this.i = []; this.count = 0; }
    /* add a THREE.BufferGeometry (or another Geo) transformed by matrix, with colour + material params */
    add(src, matrix, col, mat) {
      const g = src.isGeo ? src : null;
      const P = g ? g.p : src.attributes.position.array;
      const Nn = g ? g.n : src.attributes.normal.array;
      const UV = g ? g.uv : (src.attributes.uv ? src.attributes.uv.array : null);
      const I = g ? g.i : src.index ? src.index.array : null;
      const base = this.count, e = matrix ? matrix.elements : null;
      const cr = col ? col.r : 1, cg = col ? col.g : 1, cb = col ? col.b : 1;
      const m0 = mat ? mat[0] : 0, m1 = mat ? mat[1] : 0.8, m2 = mat ? mat[2] : 0, m3 = mat ? mat[3] : 0;
      const v = P.length / 3;
      const srcC = g ? g.c : null;
      for (let k = 0; k < v; k++) {
        let x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2];
        let nx = Nn[k * 3], ny = Nn[k * 3 + 1], nz = Nn[k * 3 + 2];
        if (e) {
          const tx = e[0] * x + e[4] * y + e[8] * z + e[12], ty = e[1] * x + e[5] * y + e[9] * z + e[13], tz = e[2] * x + e[6] * y + e[10] * z + e[14];
          x = tx; y = ty; z = tz;
          const mx = e[0] * nx + e[4] * ny + e[8] * nz, my = e[1] * nx + e[5] * ny + e[9] * nz, mz = e[2] * nx + e[6] * ny + e[10] * nz;
          const l = Math.hypot(mx, my, mz) || 1; nx = mx / l; ny = my / l; nz = mz / l;
        }
        this.p.push(x, y, z); this.n.push(nx, ny, nz);
        if (UV) this.uv.push(UV[k * 2], UV[k * 2 + 1]); else this.uv.push(0, 0);
        if (srcC) this.c.push(srcC[k * 3] * cr, srcC[k * 3 + 1] * cg, srcC[k * 3 + 2] * cb); else this.c.push(cr, cg, cb);
        this.m.push(m0, m1, m2, m3);
      }
      if (I) for (let k = 0; k < I.length; k++) this.i.push(I[k] + base);
      else for (let k = 0; k < v; k++) this.i.push(base + k);
      this.count += v;
      return this;
    }
    /* add a Geo with per-vertex colour taken from the source (multiplied by col) */
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
      g.setAttribute('aCol', new THREE.Float32BufferAttribute(this.c, 3));
      g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.m, 4));
      g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
      g.computeBoundingSphere(); g.computeBoundingBox();
      return g;
    }
  };

  /* matrix helper: translate, rotateY (radians), scale */
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
  SH.xf = function (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) {
    _e.set(rx, ry, rz, 'YXZ'); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    return new THREE.Matrix4().compose(_p, _q, _s);
  };
})();
