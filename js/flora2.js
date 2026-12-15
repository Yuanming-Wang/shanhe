/* 山河 · 中国 — leaf-card vegetation: procedural leaf atlas + card-based crowns
   (replaces the low-poly blob trees; same fl.* API, so scenes and the auto-dresser are untouched) */
(function () {
  'use strict';
  const SH = window.SH, Geo = SH.Geo, c = SH.c, X = SH.xf, fl = SH.fl, rnd = SH.mulberry;

  /* ---------- atlas: 2x2 cells of 512 px. 0 broadleaf, 1 conifer fan, 2 shrub, 3 hanging strands ---------- */
  const CELL = [[0, 0.5, 0.5, 1], [0.5, 0.5, 1, 1], [0, 0, 0.5, 0.5], [0.5, 0, 1, 0.5]];
  function atlas() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024;
    const g = cv.getContext('2d'), r = rnd(20261);
    const leaf = (x, y, rot, l, w, s) => {
      g.save(); g.translate(x, y); g.rotate(rot);
      const v = Math.min(255, Math.round(255 * s)), gr = g.createLinearGradient(-l / 2, 0, l / 2, 0);
      gr.addColorStop(0, 'rgb(' + (v * 0.6 | 0) + ',' + (v * 0.64 | 0) + ',' + (v * 0.58 | 0) + ')');
      gr.addColorStop(1, 'rgb(' + v + ',' + v + ',' + (v * 0.93 | 0) + ')');
      g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, l / 2, w / 2, 0, 0, 6.2832); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.3)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-l / 2, 0); g.lineTo(l / 2, 0); g.stroke();
      g.restore();
    };
    const cluster = (ox, oy, n, len, wid, spread) => {
      const L = [];
      for (let i = 0; i < n; i++) { const a = r() * 6.2832, d = Math.sqrt(r()) * spread; L.push([ox + 256 + Math.cos(a) * d, oy + 256 + Math.sin(a) * d, r() * 6.2832, len * (0.7 + r() * 0.6), wid * (0.75 + r() * 0.5), 0.42 + 0.3 * (d / spread) + r() * 0.3]); }
      L.sort((a, b) => a[5] - b[5]);
      for (const q of L) leaf(q[0], q[1], q[2], q[3], q[4], q[5]);
    };
    /* conifer branch: trunk at the left edge of the cell, tip at the right, side twigs with needles */
    const twig = (x0, y0, ang, len, w, depth) => {
      const x1 = x0 + Math.cos(ang) * len, y1 = y0 + Math.sin(ang) * len, n = Math.floor(len / 4.5);
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, v = (110 + r() * 135) | 0;
        g.strokeStyle = 'rgb(' + (v * 0.84 | 0) + ',' + v + ',' + (v * 0.9 | 0) + ')'; g.lineWidth = 3.4;
        for (const s of [-1, 1]) { const a = ang + s * (0.7 + r() * 0.4), l = (15 + r() * 11) * (1 - t * 0.3); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      }
      g.strokeStyle = 'rgb(74,60,46)'; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      if (depth > 0) { const m = Math.floor(len / 30); for (let i = 1; i <= m; i++) { const t = i / (m + 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, l2 = len * (1 - t) * 0.5 + 16; for (const s of [-1, 1]) twig(x, y, ang + s * (0.6 + r() * 0.22), l2, w * 0.55, depth - 1); } }
    };
    cluster(0, 0, 300, 50, 21, 232);
    twig(522, 256, 0, 478, 5, 1);
    cluster(0, 512, 520, 24, 11, 236);
    for (let i = 0; i < 17; i++) {
      const x = 548 + r() * 440, y0 = 520, sw = (r() - 0.5) * 46, len = 330 + r() * 160;
      g.strokeStyle = 'rgb(150,168,112)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, y0);
      for (let t = 0; t <= 1.001; t += 0.05) g.lineTo(x + sw * t * t, y0 + len * t);
      g.stroke();
      for (let t = 0.03; t < 1; t += 0.02) {
        const v = (150 + r() * 100) | 0;
        g.save(); g.translate(x + sw * t * t, y0 + len * t); g.rotate(1.15 + (r() - 0.5) * 0.8 + (r() < 0.5 ? 0 : Math.PI));
        g.fillStyle = 'rgb(' + (v * 0.9 | 0) + ',' + v + ',' + (v * 0.78 | 0) + ')'; g.beginPath(); g.ellipse(9, 0, 11, 3.3, 0, 0, 6.2832); g.fill(); g.restore();
      }
    }
    const t = new THREE.CanvasTexture(cv);
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
    return t;
  }
  SH.leafTex = atlas();

  /* ---------- helpers ---------- */
  function cyl(rt, rb, h, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 6, 1, true); g.translate(0, h / 2, 0); return g; }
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
  const addF = (g, src, m, sway) => g.add(src, m || null, null, [0, sway || 0, 0, 0]);
  const n3 = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  /* one alpha-tested quad; aMat.z = 1 marks a card, aMat.w picks the atlas cell */
  function card(g, ctr, a, b, cell, col, s, nrm, sway, swayTop) {
    const base = g.count, uv = CELL[cell];
    for (let k = 0; k < 4; k++) {
      const i = k === 0 || k === 3 ? -1 : 1, j = k < 2 ? -1 : 1;
      g.p.push(ctr[0] + a[0] * i + b[0] * j, ctr[1] + a[1] * i + b[1] * j, ctr[2] + a[2] * i + b[2] * j);
      g.n.push(nrm[0], nrm[1], nrm[2]);
      g.uv.push(i < 0 ? uv[0] : uv[2], j < 0 ? uv[1] : uv[3]);
      g.c.push(col.r * s, col.g * s, col.b * s); g.m.push(0, j < 0 ? sway : (swayTop === undefined ? sway : swayTop), 1, cell);
    }
    g.i.push(base, base + 1, base + 2, base, base + 2, base + 3); g.count += 4;
  }
  /* cloud of leaf cards filling an ellipsoid; normals point away from the crown centre for soft, volumetric shading */
  function crown(g, r, cx, cy, cz, rx, ry, rz, n, hs, cell, col, sway) {
    for (let k = 0; k < n; k++) {
      const th = r() * 6.2832, ph = Math.acos(1 - r() * 1.5), rad = 0.32 + 0.68 * Math.cbrt(r());
      const dx = Math.sin(ph) * Math.cos(th), dy = Math.cos(ph), dz = Math.sin(ph) * Math.sin(th);
      const s = hs * (0.8 + r() * 0.45);
      const nrm = n3(dx, dy * 0.7 + 0.5, dz), f = n3(nrm[0] + (r() - 0.5) * 0.9, nrm[1] + (r() - 0.5) * 0.7, nrm[2] + (r() - 0.5) * 0.9);
      const t1 = Math.hypot(f[0], f[2]) < 0.05 ? [1, 0, 0] : n3(-f[2], 0, f[0]);
      const t2 = [f[1] * t1[2] - f[2] * t1[1], f[2] * t1[0] - f[0] * t1[2], f[0] * t1[1] - f[1] * t1[0]];
      const ca = Math.cos(r() * 6.2832), sa = Math.sin(r() * 6.2832);
      card(g, [cx + dx * rx * rad, cy + dy * ry * rad, cz + dz * rz * rad],
        [(t1[0] * ca + t2[0] * sa) * s, (t1[1] * ca + t2[1] * sa) * s, (t1[2] * ca + t2[2] * sa) * s],
        [(t2[0] * ca - t1[0] * sa) * s, (t2[1] * ca - t1[1] * sa) * s, (t2[2] * ca - t1[2] * sa) * s],
        cell, col, (0.5 + 0.5 * rad) * (0.82 + r() * 0.36), nrm, sway * rad);
    }
  }
  /* ring of drooping branch fans; each branch is a horizontal and a vertical card crossed */
  function whorl(g, r, y, rad, droop, nb, col, cell, shade, sway, rot) {
    for (let k = 0; k < nb; k++) {
      const a = rot + k / nb * 6.2832 + r() * 0.5, ca = Math.cos(a), sa = Math.sin(a), L = rad * (0.82 + r() * 0.36);
      const bx = ca * L, by = -droop * L, bz = sa * L, s = shade * (0.8 + r() * 0.4), nrm = n3(ca * 0.7, 0.72, sa * 0.7);
      card(g, [bx / 2, y + by / 2, bz / 2], [bx / 2, by / 2, bz / 2], [-sa * L * 0.5, 0, ca * L * 0.5], cell, col, s, nrm, sway);
      card(g, [bx / 2, y + by / 2, bz / 2], [bx / 2, by / 2, bz / 2], [0, L * 0.42, 0], cell, col, s * 0.92, nrm, sway);
    }
  }
  function column(r, col, rad, y0, y1, n, bark) {
    const g = new Geo(), leaf = c(col);
    addF(g, tinted(cyl(0.018, 0.03, y1, 6), c(bark)));
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1), y = y0 + (y1 - y0) * t, rr = rad * Math.pow(Math.sin(Math.PI * (0.08 + 0.9 * t)), 0.6), a = r() * 6.2832, s = 0.09 + r() * 0.05;
      const ca = Math.cos(a), sa = Math.sin(a);
      card(g, [ca * rr * 0.55, y, sa * rr * 0.55], [-sa * s, 0, ca * s], [0, s, 0], 0, leaf, (0.7 + 0.35 * r()) * (0.75 + 0.25 * t), n3(ca, 0.35, sa), 0.25 + 0.4 * t);
    }
    return g;
  }

  /* ---------- plant library overrides (unit height, same signatures as life.js) ---------- */
  fl.conifer = function (n = 5, col = '#4a7a50') {
    const g = new Geo(), bark = c('#6a4f36'), leaf = c(col), r = rnd(31 + n), m = Math.max(n + 3, 10);
    addF(g, tinted(cyl(0.018, 0.045, 0.97, 6), bark));
    for (let t = 0; t < m; t++) {
      const f = t / (m - 1), y = 0.13 + f * 0.8, rad = 0.31 * (1 - f * 0.88) + 0.012;
      whorl(g, r, y, rad, 0.3 + 0.35 * (1 - f), f > 0.82 ? 4 : 6, leaf, 1, 0.8 + 0.2 * (1 - f) * (0.7 + 0.3 * r()), 0.15 + f * 0.55, t * 1.1);
    }
    return g;
  };
  fl.broadleaf = function (seed = 1, col = '#3f6b2c') {
    const g = new Geo(), bark = c('#4a3a2a'), leaf = c(col), r = rnd(seed * 977 + 13);
    addF(g, tinted(cyl(0.03, 0.06, 0.52, 6), bark), null, 0.1);
    addF(g, tinted(cyl(0.014, 0.026, 0.26, 5), bark), X(0.05, 0.36, 0, 0.5, 1, 1, 1, 0, -0.75), 0.15);
    addF(g, tinted(cyl(0.014, 0.026, 0.24, 5), bark), X(-0.05, 0.38, 0.03, 3.4, 1, 1, 1, 0, -0.8), 0.15);
    crown(g, r, 0, 0.73, 0, 0.3, 0.22, 0.3, 44, 0.16, 0, leaf, 0.45);
    crown(g, r, 0.17, 0.6, 0.06, 0.2, 0.16, 0.2, 16, 0.15, 0, leaf, 0.45);
    crown(g, r, -0.16, 0.63, -0.07, 0.2, 0.15, 0.2, 16, 0.15, 0, leaf, 0.45);
    return g;
  };
  fl.pine = function (col = '#3c6740') {
    const g = new Geo(), bark = c('#4b3626'), leaf = c(col), r = rnd(77);
    addF(g, tinted(cyl(0.02, 0.04, 0.74, 6), bark), X(0, 0, 0, 0, 1, 1, 1, 0, -0.2), 0.1);
    addF(g, tinted(cyl(0.01, 0.016, 0.3, 5), bark), X(0.11, 0.6, 0, 0, 1, 1, 1, 0, -1.25), 0.2);
    addF(g, tinted(cyl(0.01, 0.016, 0.24, 5), bark), X(0.1, 0.5, 0, 2.4, 1, 1, 1, 0, -1.3), 0.2);
    whorl(g, r, 0.74, 0.34, 0.06, 8, leaf, 1, 0.95, 0.5, 0.3);
    whorl(g, r, 0.62, 0.27, 0.08, 7, leaf, 1, 0.82, 0.45, 1.4);
    whorl(g, r, 0.9, 0.2, 0.05, 6, leaf, 1, 1.05, 0.55, 2.2);
    return g;
  };
  fl.cypress = function (col = '#2c4a2c') { return column(rnd(5), col, 0.11, 0.15, 0.95, 30, '#4a3a2a'); };
  fl.poplar = function (col = '#7a9a3a') { return column(rnd(6), col, 0.1, 0.2, 0.93, 30, '#5a4a3a'); };
  fl.birch = function (col = '#d8a032') {
    const g = new Geo(), bark = c('#d9d6cc'), leaf = c(col), r = rnd(41);
    addF(g, tinted(cyl(0.014, 0.026, 0.62, 6), bark, (x, y) => 0.6 + 0.4 * ((y * 14) % 1)));
    crown(g, r, 0, 0.68, 0, 0.2, 0.25, 0.2, 38, 0.14, 0, leaf, 0.5);
    return g;
  };
  fl.willow = function () {
    const g = new Geo(), bark = c('#4a3b2c'), leaf = c('#56762c'), leaf2 = c('#486828'), r = rnd(9);
    addF(g, tinted(cyl(0.028, 0.055, 0.5, 7), bark), X(0, 0, 0, 0, 1, 1, 1, 0, 0.08), 0.1);
    addF(g, tinted(cyl(0.012, 0.022, 0.3, 5), bark), X(0.02, 0.36, 0, 0.6, 1, 1, 1, 0, -0.7), 0.15);
    addF(g, tinted(cyl(0.012, 0.022, 0.3, 5), bark), X(-0.02, 0.38, 0, 3.4, 1, 1, 1, 0, -0.75), 0.15);
    crown(g, r, 0, 0.68, 0, 0.28, 0.17, 0.28, 30, 0.15, 0, leaf, 0.4);
    for (let k = 0; k < 22; k++) {
      const a = r() * 6.2832, rr = 0.1 + r() * 0.3, top = 0.66 + r() * 0.1 - rr * 0.2, len = 0.3 + r() * 0.26, w = 0.09 + r() * 0.05, ca = Math.cos(a), sa = Math.sin(a);
      card(g, [ca * rr, top - len / 2, sa * rr], [-sa * w, 0, ca * w], [0, len / 2, 0], 3, k % 3 ? leaf : leaf2, 0.8 + r() * 0.3, n3(ca, 0.25, sa), 1.3, 0.15);
    }
    return g;
  };
  fl.bush = function (seed = 2, col = '#3d5f2a') {
    const g = new Geo(), leaf = c(col), r = rnd(seed * 131 + 5);
    crown(g, r, 0, 0.17, 0, 0.3, 0.16, 0.3, 11, 0.19, 2, leaf, 0.3);
    return g;
  };
})();
