/* 山河 · 中国 — kit: procedural architecture (aMat = pattern, roughness, emission, _) */
(function () {
  'use strict';
  const SH = window.SH, G = SH.G, U = SH.U, N = SH.n, W = SH.W, X = SH.xf, Geo = SH.Geo, c = SH.c;
  const PI = Math.PI;

  /* ---------- material ---------- */
  const KIT_VS = `attribute vec3 aCol; attribute vec4 aMat;
    varying vec3 vW, vN, vCol; varying vec4 vMat; varying vec2 vUv;
    void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vN = normalize(mat3(modelMatrix) * normal); vCol = aCol; vMat = aMat; vUv = uv; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const KIT_FS = G.head + G.noise + G.atmo + `
    varying vec3 vW, vN, vCol; varying vec4 vMat; varying vec2 vUv;
    uniform sampler2D tKitD, tKitN; uniform vec4 uKitPbr;
    void main(){
      if (uClip.x > 0.5 && vW.y < uClip.y) discard;
      vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
      vec3 V = normalize(cameraPosition - vW);
      vec3 alb = vCol; float rough = vMat.y, emis = vMat.z, spec = 0.0; int pat = int(vMat.x + 0.5);
      vec3 glow = vec3(1.0, 0.62, 0.28);
      vec3 glass = vec3(0.0); float glassK = 0.0;
      if (pat == 1) {
        float s = fract(vUv.x / 0.3), row = fract(vUv.y / 0.42);
        float ridge = smoothstep(0.0, 0.3, s) * smoothstep(1.0, 0.7, s);
        alb *= mix(0.5, 1.1, ridge) * (0.84 + 0.16 * smoothstep(0.0, 0.12, row)) * (0.86 + 0.28 * hash12(floor(vec2(vUv.x / 0.3, vUv.y / 0.42))));
        spec = 0.22 * ridge; rough = 0.5;
      } else if (pat == 2) {
        vec2 q = vUv / vec2(0.55, 0.26); q.x += mod(floor(q.y), 2.0) * 0.5;
        vec2 f = fract(q);
        float m = smoothstep(0.0, 0.07, f.x) * smoothstep(1.0, 0.93, f.x) * smoothstep(0.0, 0.12, f.y) * smoothstep(1.0, 0.88, f.y);
        alb *= mix(0.6, 1.0, m) * (0.82 + 0.36 * hash12(floor(q)));
      } else if (pat == 3) {
        float s = fract(vUv.x / 0.24);
        alb *= 0.74 + 0.28 * smoothstep(0.0, 0.12, s) * smoothstep(1.0, 0.88, s) + 0.12 * vnoise(vUv * vec2(4.0, 26.0));
      } else if (pat == 4) {
        float streak = smoothstep(0.5, 0.92, vnoise(vec2(vUv.x * 2.4, vUv.y * 0.22))) * 0.22;
        float base = smoothstep(1.9, 0.0, vUv.y) * smoothstep(0.3, 0.75, vnoise(vUv * 1.7 + 3.0));
        alb *= 1.0 - streak; alb = mix(alb, alb * vec3(0.62, 0.72, 0.6), base * 0.55);
      } else if (pat == 5) {
        vec2 q = vUv / vec2(1.5, 1.9); vec2 id = floor(q), f = fract(q);
        float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.22, f.y) * step(f.y, 0.8);
        float lit = step(0.48, hash12(id + 3.1));
        alb = mix(alb, vec3(0.045, 0.05, 0.06), win);
        emis = win * lit * (0.05 + uNight * 0.55);
      } else if (pat == 6) {
        spec = 0.9; rough = 0.22;
      } else if (pat == 7) {
        alb *= 0.72 + 0.5 * fbm2(vUv * 1.3) + 0.12 * vnoise(vUv * 9.0);
      } else if (pat == 10) {
        vec2 q = vUv / vec2(2.6, 3.5); vec2 id = floor(q), f = fract(q);
        float win = step(0.16, f.x) * step(f.x, 0.84) * step(0.24, f.y) * step(f.y, 0.84);
        float hsh = hash12(id + 7.7), row = hash12(vec2(id.y, floor(id.x / 4.0)) + 2.3), lit = step(0.82 - uNight * 0.1, hsh) * step(0.3, row);
        glass = skyColor(reflect(-V, N)) * 0.6 + vec3(0.015, 0.02, 0.03); glassK = win * (0.86 - 0.5 * lit * uNight);
        alb = mix(alb, vec3(0.04, 0.05, 0.06), win);
        glow = mix(vec3(1.0, 0.7, 0.36), vec3(0.62, 0.8, 1.0), step(0.8, hash12(id + 1.3)));
        emis = win * lit * uNight * (0.14 + 0.5 * hash12(id + 5.5)); spec = 0.5; rough = 0.2;
      } else if (pat == 11) {
        float band = smoothstep(0.42, 0.5, fract(vUv.y / 1.6));
        alb *= 0.9 + 0.1 * band + 0.16 * (vnoise(vUv * 0.8) - 0.5);
      } else if (pat == 12) {
        alb *= 0.7 + 0.5 * vnoise(vec2(vUv.x * 14.0, vUv.y * 2.0));
      } else if (pat == 9) {
        float fz = fbm3(vW * 0.8);
        alb = mix(alb, vec3(0.8, 0.92, 1.0), fz * 0.35);
        spec = 0.6; rough = 0.12;
      }
      if (uKitPbr.x > 0.5) {
        /* photo-scanned stone detail in world space, so every wall, plinth and embankment weathers the same way whatever its UVs */
        vec3 bw = pow(abs(N), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        float ks = uKitPbr.y, ks2 = ks * 0.23;
        vec3 kd = texture2D(tKitD, vW.zy * ks).rgb * bw.x + texture2D(tKitD, vW.xz * ks).rgb * bw.y + texture2D(tKitD, vW.xy * ks).rgb * bw.z;
        kd = mix(kd, texture2D(tKitD, vW.zy * ks2 + 0.37).rgb * bw.x + texture2D(tKitD, vW.xz * ks2 + 0.37).rgb * bw.y + texture2D(tKitD, vW.xy * ks2 + 0.37).rgb * bw.z, 0.35);
        vec3 kx = texture2D(tKitN, vW.zy * ks).xyz * 2.0 - 1.0, ky = texture2D(tKitN, vW.xz * ks).xyz * 2.0 - 1.0, kz = texture2D(tKitN, vW.xy * ks).xyz * 2.0 - 1.0;
        vec3 kn = bw.x * vec3(0.0, kx.y, kx.x) + bw.y * vec3(ky.x, 0.0, ky.y) + bw.z * vec3(kz.x, kz.y, 0.0);
        float kw = (pat == 7 || pat == 2) ? 0.9 : (pat == 4 || pat == 11 || pat == 0) ? 0.62 : (pat == 1 || pat == 3 || pat == 12) ? 0.45 : 0.0;
        alb *= mix(vec3(1.0), clamp(mix(vec3(1.0), kd / max(uKitPbr.w, 0.05), 1.35), 0.3, 1.9), kw);
        N = normalize(N + kn * uKitPbr.z * kw);
        rough = mix(rough, 0.95, kw * 0.5);
      }
      float sn = uSnow * smoothstep(0.42, 0.72, N.y + (vnoise(vW.xz * 0.9) - 0.5) * 0.35);
      alb = mix(alb, vec3(0.86, 0.9, 0.95), sn); rough = mix(rough, 0.7, sn); spec = mix(spec, 0.2, sn); emis *= 1.0 - sn;
      if (uWet > 0.0) { alb *= 1.0 - 0.22 * uWet; rough = mix(rough, 0.25, uWet * 0.8); spec += 0.3 * uWet; }
      vec3 col;
      if (pat == 8) col = vCol * (0.45 + uNight * 2.4) * (0.5 + emis);
      else {
        col = lit(alb, N, vW, shadowAt(vW, N), 1.0, rough, spec);
        if (pat == 9) col += alb * (uAmbSky * 0.5 + uSunCol * 0.08) + vCol * uNight * 1.1 * (0.6 + 0.4 * vnoise(vW.xy * 0.7));
        if (pat == 6) col += skyColor(reflect(-V, N)) * 0.12;
        col = mix(col, glass, glassK);
        if (pat == 10) col += alb * vec3(0.16, 0.17, 0.21) * uNight * (0.45 + 0.55 * vnoise(vW.xy * 0.05));
        col += glow * emis * 1.7;
      }
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
    }`;
  function kitMat(env) {
    if (!env._kitMat) {
      const pu = { value: new THREE.Vector4(0, 1 / 3.2, 1.3, 0.3) }; let n = 0;
      const tick = () => { if (++n >= 2) pu.value.x = 1; };
      const kd = SH.pbr ? SH.pbr.load('rock_face', 'd', tick) : null, kn = SH.pbr ? SH.pbr.load('rock_face', 'n', tick) : null;
      if (SH.pbr) pu.value.w = SH.pbr.mean('rock_face');
      env._kitMat = SH.mat(KIT_VS, KIT_FS, { tKitD: { value: kd }, tKitN: { value: kn }, uKitPbr: pu }, { side: THREE.DoubleSide });
    }
    return env._kitMat;
  }

  /* ---------- primitives ---------- */
  const M = SH.M = { plain: [0, 0.8, 0, 0], tile: [1, 0.5, 0, 0], brick: [2, 0.9, 0, 0], wood: [3, 0.7, 0, 0], plaster: [4, 0.9, 0, 0], win: [5, 0.6, 0, 0], gold: [6, 0.25, 0, 0], stone: [7, 0.9, 0, 0], lamp: [8, 0.5, 1, 0], ice: [9, 0.15, 0, 0], city: [10, 0.3, 0, 0], palace: [11, 0.85, 0, 0], thatch: [12, 0.95, 0, 0] };
  function boxGeo(w, h, d) {
    const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0);
    const uv = g.attributes.uv.array, Nn = g.attributes.normal.array;
    for (let i = 0; i < uv.length / 2; i++) {
      if (Math.abs(Nn[i * 3]) > 0.5) { uv[i * 2] *= d; uv[i * 2 + 1] *= h; }
      else if (Math.abs(Nn[i * 3 + 1]) > 0.5) { uv[i * 2] *= w; uv[i * 2 + 1] *= d; }
      else { uv[i * 2] *= w; uv[i * 2 + 1] *= h; }
    }
    return g;
  }
  function cylGeo(rt, rb, h, seg = 10, open = false) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open); g.translate(0, h / 2, 0);
    const uv = g.attributes.uv.array, r = Math.max(rt, rb);
    for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] *= 6.2832 * r; uv[i * 2 + 1] *= h; }
    return g;
  }
  function finish(pos, uv, idx) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
  function pillarR(o, a, t) {
    const seed = o.seed || 0, ca = Math.cos(a), sa = Math.sin(a);
    const prof = (0.75 + 0.25 * Math.sin(t * 3.1 + seed)) * (1 - 0.35 * Math.pow(t, 3)) * (t < 0.06 ? 0.75 + t * 4 : 1);
    const crk = Math.pow(1 - Math.abs(N.simplex(ca * 3.4 + seed * 1.3, sa * 3.4 + t * 0.9)), 5), bed = 0.035 * Math.sin(t * 46 + seed * 3);
    const nz = 1 + 0.32 * N.simplex(ca * 1.3 + seed, sa * 1.3 + t * 2.6) + 0.14 * N.simplex(ca * 4 + seed, sa * 4 + t * 7) + 0.07 * N.simplex(ca * 9 + seed * 2, sa * 9 + t * 24) + bed - 0.2 * crk;
    return (o.r || 20) * prof * nz;
  }
  function pillarPoint(o, a, t, k = 1) {
    const h = o.h || 160, rr = pillarR(o, a, t) * k, lx = Math.cos(a) * rr, ly = t >= 1 ? h * (1 + 0.01 * (1 - k)) : t * h, lz = Math.sin(a) * rr, lean = o.lean || 0, cl = Math.cos(lean), sl = Math.sin(lean);
    return [(o.x || 0) + lx * cl - ly * sl, (o.y || 0) + lx * sl + ly * cl, o.z || 0];
  }
  /* rectangular hip / gable roof with concave curve and upturned corners. hip: 1 = hipped, 0 = gable. s0 > 0 = open ring */
  function roofRect(o) {
    const w = o.w, d = o.d, h = o.h, ov = o.ov ?? 0.7, up = o.up ?? 0.3, curve = o.curve ?? 0.3, hip = o.hip ?? 1, s0 = o.s0 ?? 0, segU = o.segU || 10, segV = o.segV || 6;
    const W = w / 2 + ov, D = d / 2 + ov, R = hip > 0 ? Math.max(0, W - D) * hip : W;
    const pos = [], uv = [], idx = [];
    const H = (x, z) => {
      const ax = Math.abs(x), az = Math.abs(z), sx = ax <= R ? 0 : (ax - R) / (W - R || 1), sz = az / D, s = Math.max(sx, sz), cc = hip > 0 ? Math.min(sx, sz) : 0;
      return h * Math.pow(1 - s, 1 + curve) + up * cc * cc * cc * s * s * s * s;
    };
    for (let side = 0; side < 4; side++) {
      if (hip <= 0 && side >= 2) continue;
      const base = pos.length / 3, sl = side < 2 ? Math.hypot(D, h) : Math.hypot(W - R, h);
      for (let j = 0; j <= segV; j++) {
        const s = s0 + (1 - s0) * j / segV;
        for (let i = 0; i <= segU; i++) {
          const a = i / segU * 2 - 1; let x, z;
          if (side < 2) { x = a * (R + (W - R) * s); z = (side === 0 ? 1 : -1) * s * D; } else { z = a * D * s; x = (side === 2 ? 1 : -1) * (R + (W - R) * s); }
          pos.push(x, H(x, z), z); uv.push(side < 2 ? x : z, s * sl);
        }
      }
      for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) {
        const p = base + j * (segU + 1) + i, q = p + 1, r = p + segU + 1, t = r + 1;
        if (side === 0 || side === 3) idx.push(p, r, q, q, r, t); else idx.push(p, q, r, q, t, r);
      }
    }
    return finish(pos, uv, idx);
  }
  /* n-sided pavilion / pagoda roof */
  function roofN(o) {
    const n = o.n, r = o.r, h = o.h, up = o.up || 0, curve = o.curve || 0, s0 = o.s0 || 0, rot = o.rot || 0, segU = o.segU || 4, segV = o.segV || 5;
    const pos = [], uv = [], idx = [], slope = Math.hypot(r, h);
    for (let k = 0; k < n; k++) {
      const a0 = rot + k * 6.2832 / n, a1 = a0 + 6.2832 / n, c0x = Math.cos(a0) * r, c0z = Math.sin(a0) * r, c1x = Math.cos(a1) * r, c1z = Math.sin(a1) * r;
      const edge = Math.hypot(c1x - c0x, c1z - c0z), base = pos.length / 3;
      for (let j = 0; j <= segV; j++) {
        const s = s0 + (1 - s0) * j / segV;
        for (let i = 0; i <= segU; i++) {
          const a = i / segU, cf = Math.abs(2 * a - 1), x = (c0x + (c1x - c0x) * a) * s, z = (c0z + (c1z - c0z) * a) * s;
          pos.push(x, h * Math.pow(1 - s, 1 + curve) + up * cf * cf * cf * s * s * s * s, z); uv.push(a * edge, s * slope);
        }
      }
      for (let j = 0; j < segV; j++) for (let i = 0; i < segU; i++) { const p = base + j * (segU + 1) + i, q = p + 1, rr = p + segU + 1, t = rr + 1; idx.push(p, q, rr, q, t, rr); }
    }
    return finish(pos, uv, idx);
  }
  SH.prim = { boxGeo, cylGeo, roofRect, roofN };

  /* ---------- builder ---------- */
  class Kit {
    constructor(env) { this.env = env; this.geo = new Geo(); this.m = new THREE.Matrix4(); this.stack = []; }
    at(x, y, z, ry = 0, s = 1, sy = s) { this.stack.push(this.m.clone()); this.m.multiply(X(x, y, z, ry, s, sy, s)); return this; }
    end() { this.m.copy(this.stack.pop()); return this; }
    add(src, col, mat, local) { this.geo.add(src, local ? new THREE.Matrix4().multiplyMatrices(this.m, local) : this.m, col, mat || M.stone); return this; }
    box(w, h, d, x, y, z, col, mat, ry) { return this.add(boxGeo(w, h, d), col, mat, X(x, y, z, ry || 0)); }
    cyl(rt, rb, h, x, y, z, col, mat, seg) { return this.add(cylGeo(rt, rb, h, seg || 10), col, mat, X(x, y, z)); }
    /* free quad (a,b,c,d counter-clockwise seen from the front) */
    quad(a, b, cc, d, col, mat) {
      const g = this.geo, base = g.count, e = this.m.elements;
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const tx = e[0] * nx + e[4] * ny + e[8] * nz, ty = e[1] * nx + e[5] * ny + e[9] * nz, tz = e[2] * nx + e[6] * ny + e[10] * nz, tl = Math.hypot(tx, ty, tz) || 1;
      const lu = Math.hypot(ux, uy, uz), lv = Math.hypot(vx, vy, vz), pts = [a, b, cc, d], uvs = [[0, 0], [lu, 0], [lu, lv], [0, lv]];
      const mt = mat || M.stone;
      for (let i = 0; i < 4; i++) {
        const p = pts[i];
        g.p.push(e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]);
        g.n.push(tx / tl, ty / tl, tz / tl); g.uv.push(uvs[i][0], uvs[i][1]); g.c.push(col.r, col.g, col.b); g.m.push(mt[0], mt[1], mt[2], mt[3]);
      }
      g.i.push(base, base + 1, base + 2, base, base + 2, base + 3); g.count += 4; return this;
    }
    build(o) {
      o = o || {};
      this.built = true;
      const mesh = new THREE.Mesh(this.geo.build(), kitMat(this.env));
      mesh.frustumCulled = o.cull !== false;
      if (o.cast !== false) mesh.layers.enable(4);
      this.env.add(mesh, o.layer || 0);
      return mesh;
    }

    /* ---- Chinese hall with hip-and-gable style roof, optional double eaves ---- */
    hall(o) {
      const w = o.w, d = o.d, h = o.h || 5, rh = o.roofH || 3, bh = o.base ?? 0.8, wall = c(o.wall || '#9c2a1c'), roof = c(o.roof || '#2b3036'), trim = c(o.trim || '#1f5a7a');
      if (bh > 0) this.box(w + 2.6, bh, d + 2.6, 0, 0, 0, c(o.baseCol || '#8a8880'), M.brick);
      this.box(w, h, d, 0, bh, 0, wall, o.wallPat === undefined ? M.palace : o.wallPat);
      this.box(w * 0.2, h * 0.72, 0.14, 0, bh, d / 2, c('#3a1a12'), M.wood);
      for (const s of [-1, 1]) this.box(w * 0.15, h * 0.3, 0.1, s * w * 0.32, bh + h * 0.36, d / 2, c('#2a1a14'), M.win);
      this.box(w + 0.3, 0.5, d + 0.3, 0, bh + h - 0.5, 0, trim, M.plain);
      if (o.cols) { const n = Math.max(2, Math.round(w / 3.2)), col = c(o.cols); for (let i = 0; i <= n; i++) for (const sz of [1, -1]) this.cyl(0.22, 0.22, h, -w / 2 + i * w / n, bh, sz * (d / 2 + 0.6), col, M.plain, 8); }
      let top = bh + h, rw = w, rd = d;
      if (o.tiers === 2) {
        this.add(roofRect({ w: w + 2.6, d: d + 2.6, h: rh * 0.5, ov: o.ov ?? 1.0, up: o.up ?? 0.45, curve: 0.25, s0: 0.4 }), roof, M.tile, X(0, top - 0.1, 0));
        this.box(w * 0.78, h * 0.42, d * 0.72, 0, top + rh * 0.3, 0, wall, M.palace);
        top += rh * 0.3 + h * 0.42; rw = w * 0.8; rd = d * 0.76;
      }
      const hip = o.hip ?? 1, ov = o.ov ?? 0.9;
      this.add(roofRect({ w: rw, d: rd, h: rh, ov, up: o.up ?? 0.45, curve: o.curve ?? 0.35, hip }), roof, M.tile, X(0, top, 0));
      const R = hip > 0 ? Math.max(0.3, (rw - rd) / 2) : rw / 2 + ov;
      this.box(R * 2 + 0.4, 0.34, 0.3, 0, top + rh - 0.08, 0, roof, M.plain);
      for (const s of [-1, 1]) this.box(0.3, 0.75, 0.36, s * R, top + rh - 0.05, 0, c(o.ridgeCol || '#b8922e'), M.gold);
      return this;
    }
    /* ---- Jiangnan house: white walls, dark gable roof, stepped horse-head gables ---- */
    house(o) {
      const w = o.w, d = o.d, h = o.h || 3.4, rh = o.roofH || 1.8, wall = c(o.wall || '#d6d3c8'), roof = c(o.roof || '#3b4046');
      const wood = c('#4a3626'), stone = c(o.base || '#8a867c'), win = c('#2a1c14');
      this.box(w + 0.2, 0.5, d + 0.2, 0, 0, 0, stone, M.stone);
      this.box(w, h, d, 0, 0, 0, wall, M.plaster);
      this.box(w + 0.08, 0.2, d + 0.08, 0, h - 0.24, 0, wood, M.wood);
      this.add(roofRect({ w, d, h: rh, ov: o.ov ?? 0.45, up: 0.1, curve: 0.15, hip: 0 }), roof, M.tile, X(0, h, 0));
      if (o.gable === false) this.box(w + 0.5, 0.16, d + 0.5, 0, h + rh - 0.02, 0, roof, M.plain);
      if (o.gable !== false) {
        const st = o.steps || 3;
        for (const sx of [-1, 1]) for (let i = 0; i < st; i++) {
          const k = st > 1 ? Math.abs(i - (st - 1) / 2) / ((st - 1) / 2) : 0, ww = d / st, zc = (i - (st - 1) / 2) * ww, hh = h + rh * (1 - k) + 0.45;
          this.box(0.28, hh, ww + 0.02, sx * (w / 2 + 0.02), 0, zc, wall, M.plaster);
          this.box(0.46, 0.14, ww + 0.22, sx * (w / 2 + 0.02), hh, zc, roof, M.plain);
        }
      }
      this.box(1.1, 2.1, 0.1, o.doorX || 0, 0, d / 2, c('#3b2418'), M.wood);
      this.box(1.6, 0.12, 0.5, o.doorX || 0, 2.22, d / 2 + 0.2, wood, M.wood);
      for (const sz of [1, -1]) for (const sx of [-1, 1]) {
        this.box(0.9, 0.9, 0.08, sx * w * 0.3, 1.2, sz * (d / 2 + 0.01), win, M.win);
        this.box(1.1, 0.1, 0.12, sx * w * 0.3, 0.68, sz * (d / 2 + 0.02), wood, M.wood);
        if (h > 4.6) this.box(0.8, 0.8, 0.08, sx * w * 0.3, h - 1.5, sz * (d / 2 + 0.01), win, M.win);
      }
      return this;
    }
    pagoda(o) {
      const n = o.n || 8, tiers = o.tiers || 7, h0 = o.h0 || 3.4, shrink = o.shrink || 0.9, wall = c(o.wall || '#8a2a1c'), roof = c(o.roof || '#2b3036'), wood = c('#5a3a24');
      let r = o.r || 4, y = 0;
      if (o.base) { this.cyl(r * 1.5, r * 1.6, o.base, 0, 0, 0, c('#8a8880'), M.brick, n); y = o.base; }
      for (let t = 0; t < tiers; t++) {
        const h = h0 * Math.pow(0.93, t);
        this.add(cylGeo(r, r, h, n), wall, M.palace, X(0, y, 0, PI / n));
        this.add(cylGeo(r * 1.14, r * 1.14, 0.2, n), wood, M.wood, X(0, y + h - 0.25, 0, PI / n));
        this.add(roofN({ n, r: r * 1.8, h: h * 0.45, up: o.up ?? 0.55, curve: 0.45, s0: 0.5, rot: PI / n }), roof, M.tile, X(0, y + h, 0));
        y += h * 1.1; r *= shrink;
      }
      this.add(roofN({ n, r: r * 2.3, h: r * 2.6, up: 0.25, curve: 0.7, rot: PI / n }), roof, M.tile, X(0, y, 0));
      const gold = c('#c9a23a');
      this.cyl(0.1, 0.26, r * 2.2, 0, y + r * 2.5, 0, gold, M.gold, 8);
      for (let k = 0; k < 3; k++) this.add(new THREE.SphereGeometry(0.32 - k * 0.07, 8, 6), gold, M.gold, X(0, y + r * 2.5 + r * 0.5 + k * r * 0.55, 0));
      return this;
    }
    pavilion(o) {
      const n = o.n || 6, r = o.r || 2.6, h = o.h || 3.2, rh = o.roofH || 2.2, col = c(o.cols || '#7a1f16'), roof = c(o.roof || '#2b3036');
      this.add(cylGeo(r * 1.25, r * 1.3, 0.5, n), c('#8a8880'), M.brick, X(0, 0, 0, PI / n));
      for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + PI / n; this.cyl(0.16, 0.16, h, Math.cos(a) * r, 0.5, Math.sin(a) * r, col, M.plain, 6); }
      this.add(cylGeo(r * 1.05, r * 1.05, 0.3, n, true), c(o.trim || '#1f5a7a'), M.plain, X(0, 0.5 + h - 0.3, 0, PI / n));
      this.add(roofN({ n, r: r * 1.8, h: rh, up: o.up ?? 0.75, curve: o.curve ?? 0.6, rot: PI / n }), roof, M.tile, X(0, 0.5 + h, 0));
      this.cyl(0.05, 0.2, 0.9, 0, 0.5 + h + rh - 0.1, 0, c('#c9a23a'), M.gold, 6);
      return this;
    }
    /* ---- city gate: brick base with arched tunnel + hall on top ---- */
    gate(o) {
      const w = o.w || 40, h = o.h || 12, d = o.d || 18, brick = c(o.col || '#6f6a62');
      this.box(w, h, d, 0, 0, 0, brick, M.brick);
      for (const sz of [1, -1]) {
        this.box(5.5, 6.5, 0.5, 0, 0, sz * (d / 2 + 0.02), c('#16110e'), M.plain);
        this.add(cylGeo(2.75, 2.75, 0.5, 16, false), c('#16110e'), M.plain, X(0, 6.5, sz * (d / 2 + 0.02) - (sz > 0 ? 0 : 0.5), 0, 1, 1, 1, PI / 2));
      }
      const m = Math.round(w / 1.6);
      for (let i = 0; i < m; i++) for (const sz of [1, -1]) this.box(0.9, 1.1, 0.6, -w / 2 + (i + 0.5) * w / m, h, sz * (d / 2 - 0.3), brick, M.brick);
      for (const sx of [-1, 1]) for (let i = 0; i < Math.round(d / 1.6); i++) this.box(0.6, 1.1, 0.9, sx * (w / 2 - 0.3), h, -d / 2 + (i + 0.5) * d / Math.round(d / 1.6), brick, M.brick);
      this.at(0, h, 0).hall({ w: w * 0.62, d: d * 0.5, h: 5, roofH: 3, tiers: 2, base: 0.3, cols: '#7a1f16', wall: o.wall || '#9c2a1c', roof: o.roof || '#2b3036' }).end();
      return this;
    }
    /* ---- stone arch bridge (moon bridge) ---- */
    bridge(o) {
      const span = o.span || 16, w = o.width || 4, rise = o.rise || 4.2, col = c(o.col || '#8f8d86');
      /* long bridges become a row of arches on piers; short ones a single moon arch whose crown stays under the deck */
      const na = Math.max(1, Math.round(span / (rise * 2.6))), bw = span / na, R = Math.min(bw / 2 - 0.5, (rise - 0.7) / 0.92), n = 16 * na;
      const dy = t => rise * (1 - Math.pow(2 * t - 1, 2));
      const ay = x => { const k = ((x + span / 2) % bw) - bw / 2; return Math.abs(k) < R ? Math.sqrt(R * R - k * k) * 0.92 : -1.5; };
      for (let i = 0; i < n; i++) {
        const t0 = i / n, t1 = (i + 1) / n, x0 = (t0 - 0.5) * span, x1 = (t1 - 0.5) * span, y0 = dy(t0), y1 = dy(t1), len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
        this.add(boxGeo(len * 1.05, 0.45, w), col, M.stone, X((x0 + x1) / 2, (y0 + y1) / 2 - 0.25, 0, 0, 1, 1, 1, 0, ang));
        for (const s of [-1, 1]) this.add(boxGeo(len * 1.05, 0.62, 0.16), col, M.stone, X((x0 + x1) / 2, (y0 + y1) / 2 + 0.15, s * (w / 2 - 0.1), 0, 1, 1, 1, 0, ang));
        const a0 = ay(x0), a1 = ay(x1);
        if (a0 > -1.4 || a1 > -1.4) {
          this.quad([x0, a0, w / 2], [x1, a1, w / 2], [x1, y1 - 0.3, w / 2], [x0, y0 - 0.3, w / 2], col, M.brick);
          this.quad([x1, a1, -w / 2], [x0, a0, -w / 2], [x0, y0 - 0.3, -w / 2], [x1, y1 - 0.3, -w / 2], col, M.brick);
          this.quad([x1, a1, w / 2], [x0, a0, w / 2], [x0, a0, -w / 2], [x1, a1, -w / 2], c('#6c6a64'), M.stone);
        }
      }
      const pw = Math.max(0.5, bw - 2 * R);
      for (let i = 1; i < na; i++) { const x = -span / 2 + i * bw, hgt = dy(i / na) - 0.25; if (hgt > 0.3) { this.box(pw, hgt, w, x - pw / 2, -0.6, 0, col, M.brick); this.box(pw + 0.5, 0.35, w + 0.5, x - pw / 2 - 0.25, -0.6, 0, col, M.stone); } }
      return this;
    }
    /* ---- Great Wall along a polyline, following the terrain ---- */
    wall(pts, o) {
      o = o || {};
      const H = this.env.heightAt, w = o.w || 5.5, h = o.h || 6.5, ds = o.step || 3, brick = c(o.col || '#7d766a'), towerEvery = o.towerEvery || 180, tf = o.towerFrom ?? 0.25;
      const P = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / ds));
        for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
      }
      P.push(pts[pts.length - 1]);
      let acc = 0, next = towerEvery * tf;
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[0] - a[0], b[1] - a[1]);
        const ha = H(a[0], a[1]) + (o.lift || 0), hb = H(b[0], b[1]) + (o.lift || 0), lo = Math.min(ha, hb) - 2.5, top = Math.max(ha, hb) + h;
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        this.at(mx, lo, mz, ang).box(w, top - lo, L * 1.06, 0, 0, 0, brick, M.brick);
        for (const s of [-1, 1]) { this.box(0.5, 1.0, L * 1.06, s * (w / 2 - 0.25), top - lo, 0, brick, M.brick); this.box(0.5, 0.9, L * 0.5, s * (w / 2 - 0.25), top - lo + 1.0, 0, brick, M.brick); }
        this.end();
        acc += L;
        if (acc >= next) {
          next += towerEvery;
          const th = (o.towerH || 6) + h, tw = w + 3.5;
          this.at(mx, lo, mz, ang).box(tw, top - lo + th, tw, 0, 0, 0, brick, M.brick);
          for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { this.box(1.0, 1.1, 0.6, -tw / 2 + (k + 0.5) * tw / 5, top - lo + th, s * (tw / 2 - 0.3), brick, M.brick); this.box(0.6, 1.1, 1.0, s * (tw / 2 - 0.3), top - lo + th, -tw / 2 + (k + 0.5) * tw / 5, brick, M.brick); }
          for (const s of [-1, 1]) this.box(1.2, 1.6, 0.3, 0, top - lo + th * 0.45, s * (tw / 2 + 0.02), c('#17130f'), M.plain);
          this.end();
        }
      }
      return this;
    }
    yurt(o) {
      const r = o.r || 4, h = o.h || 2.6, white = c(o.col || '#e6e2d6');
      this.cyl(r, r, h, 0, 0, 0, white, M.plaster, 16);
      this.add(cylGeo(r * 1.01, r * 1.01, 0.35, 16, true), c('#2f5f9a'), M.plain, X(0, h - 0.5, 0));
      this.add(roofN({ n: 16, r: r * 1.12, h: r * 0.42, up: 0, curve: 0.2 }), c('#d8d4c8'), M.thatch, X(0, h, 0));
      this.add(cylGeo(0.5, 0.6, 0.4, 10), c('#7a2a1c'), M.plain, X(0, h + r * 0.4, 0));
      this.box(1.2, 1.9, 0.2, 0, 0, r - 0.05, c('#8a2a1c'), M.wood);
      return this;
    }
    /* ---- Tibetan white stupa ---- */
    stupa(o) {
      const r = o.r || 5, white = c(o.col || '#ece8de'), gold = c('#c9a23a'), red = c('#9c2a1c');
      for (let i = 0; i < 3; i++) this.box(r * (2.6 - i * 0.34), r * 0.3, r * (2.6 - i * 0.34), 0, i * r * 0.3, 0, white, M.plaster);
      this.box(r * 1.7, r * 0.4, r * 1.7, 0, r * 0.9, 0, red, M.palace);
      this.box(r * 1.76, r * 0.08, r * 1.76, 0, r * 1.22, 0, gold, M.gold);
      this.add(new THREE.SphereGeometry(r * 0.85, 20, 12), white, M.plaster, X(0, r * 1.8, 0, 0, 1, 0.9, 1));
      this.box(r * 0.56, r * 0.42, r * 0.56, 0, r * 2.4, 0, white, M.plaster).box(r * 0.64, r * 0.08, r * 0.64, 0, r * 2.74, 0, gold, M.gold);
      for (let i = 0; i < 13; i++) this.cyl(r * (0.3 - i * 0.014), r * (0.32 - i * 0.014), r * 0.07, 0, r * (2.9 + i * 0.075), 0, gold, M.gold, 12);
      this.cyl(r * 0.36, r * 0.36, r * 0.05, 0, r * 3.92, 0, gold, M.gold, 14);
      this.cyl(r * 0.04, r * 0.12, r * 0.26, 0, r * 4.0, 0, gold, M.gold, 8);
      return this;
    }
    /* ---- Fujian tulou: round earthen building ---- */
    tulou(o) {
      const r = o.r || 26, h = o.h || 12, earth = c(o.col || '#b08a5a'), roof = c(o.roof || '#3a3a3c');
      this.add(cylGeo(r, r * 0.97, h, 40, true), earth, M.plaster, X(0, 0, 0));
      this.add(cylGeo(r * 0.72, r * 0.72, h * 0.9, 32, true), earth, M.plaster, X(0, 0, 0));
      this.add(cylGeo(r * 0.999, r * 0.999, h * 0.42, 40, true), earth, M.win, X(0, h * 0.52, 0));
      this.add(roofN({ n: 40, r: r * 1.2, h: h * 0.3, up: 0, curve: 0.1, s0: 0.5, segU: 1, segV: 3 }), roof, M.tile, X(0, h, 0));
      this.add(roofN({ n: 32, r: r * 0.9, h: h * 0.22, up: 0, curve: 0.1, s0: 0.55, segU: 1, segV: 3 }), roof, M.tile, X(0, h * 0.9, 0));
      this.cyl(r * 0.72, r * 0.72, 0.3, 0, 0, 0, c('#8a8478'), M.stone, 32);
      this.box(3.2, 3.6, 1.2, 0, 0, r - 0.2, c('#4a2a1a'), M.wood);
      return this;
    }
    /* ---- modern tower with lit facade ---- */
    tower(o) {
      const w = o.w || 30, d = o.d || 30, h = o.h || 120, col = c(o.col || '#5a6672'), mat = M.city;
      if (o.style === 'taper') { for (let i = 0; i < 4; i++) { const k = 1 - i * 0.13; this.box(w * k, h / 4 * 1.02, d * k, 0, i * h / 4, 0, col, mat); } }
      else if (o.style === 'round') this.cyl(w * 0.4, w * 0.5, h, 0, 0, 0, col, mat, 20);
      else if (o.style === 'step') { this.box(w, h * 0.6, d, 0, 0, 0, col, mat); this.box(w * 0.75, h * 0.25, d * 0.75, 0, h * 0.6, 0, col, mat); this.box(w * 0.5, h * 0.15, d * 0.5, 0, h * 0.85, 0, col, mat); }
      else this.box(w, h, d, 0, 0, 0, col, mat);
      if (o.crown === 'spire') this.cyl(0.3, 2.4, h * 0.14, 0, h, 0, col, M.plain, 6);
      else if (o.crown === 'pyramid') this.add(cylGeo(0.01, w * 0.5, w * 0.75, 4), col, mat, X(0, h, 0, PI / 4));
      else if (o.crown === 'slab') this.box(w * 0.8, h * 0.05, d * 0.3, 0, h, 0, col, mat);
      return this;
    }
    /* ---- rock / karst pillar ---- */
    rock(o) {
      const src = new THREE.IcosahedronGeometry(1, o.detail ?? 2), P = src.attributes.position.array, g = new Geo();
      for (let k = 0; k < P.length; k += 3) {
        let x = P[k], y = P[k + 1], z = P[k + 2];
        const d = 1 + (o.rough ?? 0.3) * N.simplex(x * 1.6 + (o.seed || 0), y * 1.6 + z * 1.2 - (o.seed || 0)) + 0.12 * N.simplex(x * 5 + z * 3, y * 5 - z * 2);
        const sy = y > 0 ? (o.top ?? 1) : (o.bottom ?? 1);
        x *= d * (o.sx ?? 1); y *= d * sy; z *= d * (o.sz ?? 1);
        if (y < -(o.floor ?? 0)) y = -(o.floor ?? 0);
        g.p.push(x, y, z); g.n.push(P[k], P[k + 1], P[k + 2]); g.uv.push(x * 3 + z * 2, y * 3); g.count++;
      }
      for (let k = 0; k < g.count; k++) g.i.push(k);
      const geo = g.build(); geo.computeVertexNormals();
      return this.add(geo, c(o.col || '#77736a'), o.mat || M.stone, X(o.x || 0, o.y || 0, o.z || 0, o.ry || 0, o.r || 1));
    }
    /* ---- tall karst pillar with flat-ish top (zhangjiajie / guilin) ---- */
    pillar(o) {
      const r = o.r || 20, h = o.h || 160, rings = 34, seg = 30, pos = [], uv = [], idx = [];
      for (let j = 0; j <= rings; j++) {
        const t = j / rings;
        for (let i = 0; i <= seg; i++) {
          const a = i / seg * 6.2832, rr = pillarR(o, a, t);
          pos.push(Math.cos(a) * rr, t * h, Math.sin(a) * rr); uv.push(a * r, t * h * 0.6);
        }
      }
      for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const p = j * (seg + 1) + i, q = p + 1, rr = p + seg + 1, t = rr + 1; idx.push(p, rr, q, q, rr, t); }
      const top = pos.length / 3; pos.push(0, h * 1.01, 0); uv.push(0, 0);
      for (let i = 0; i < seg; i++) idx.push(top, rings * (seg + 1) + i, rings * (seg + 1) + i + 1);
      const geo = finish(pos, uv, idx);
      return this.add(geo, c(o.col || '#8a857a'), M.stone, X(o.x || 0, o.y || 0, o.z || 0, o.ry || 0, 1, 1, 1, 0, (o.lean || 0)));
    }
    pillarAt(o, a, t, k) { return pillarPoint(o, a, t, k); }
    lantern(x, y, z, col, s = 0.3) { return this.add(new THREE.SphereGeometry(s, 8, 6), c(col || '#ff5a2a'), M.lamp, X(x, y, z, 0, 1, 1.25, 1)); }
  }
  W.kit = env => { const k = new Kit(env); env.onFinal(() => { if (!k.built && k.geo.count) k.build(); }); return k; };

  /* ---------- standalone props (own mesh, local coordinates) ---------- */
  W.boat = function (env, o) {
    o = o || {};
    const k = new Kit(env), L = o.len || 6.5, B = o.beam || 1.5, hull = c(o.col || '#2a221c'), st = 7, pos = [], uv = [], idx = [];
    for (let i = 0; i <= st; i++) {
      const t = i / st, x = (t - 0.5) * L, wd = B * Math.pow(Math.sin(PI * (0.08 + 0.84 * t)), 0.7), lift = Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.55;
      pos.push(x, 0.45 + lift, -wd / 2, x, lift, -wd * 0.3, x, lift - 0.05, 0, x, lift, wd * 0.3, x, 0.45 + lift, wd / 2); uv.push(t * L, 0, t * L, 0.5, t * L, 1, t * L, 1.5, t * L, 2);
    }
    for (let i = 0; i < st; i++) for (let j = 0; j < 4; j++) { const p = i * 5 + j, q = p + 1, r = p + 5, s = r + 1; idx.push(p, q, r, q, s, r); }
    const hg = finish(pos, uv, idx);
    k.add(hg, hull, M.wood);
    const aw = new THREE.CylinderGeometry(B * 0.52, B * 0.52, L * 0.36, 10, 1, true, 0, PI); aw.rotateZ(PI / 2); aw.rotateX(-PI / 2); aw.translate(-L * 0.05, 0.42, 0);
    k.add(aw, c(o.awning || '#1c1b1a'), M.thatch);
    if (o.lamp) { k.cyl(0.02, 0.02, 1.0, L * 0.42, 0.5, 0, c('#2a221c'), M.plain, 4); k.lantern(L * 0.42, 1.4, 0, o.lamp, 0.16); }
    return k.build({ cast: true });
  };
})();
