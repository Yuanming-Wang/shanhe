/* 山河 · 中国 — scenes C: 华中 · 华南 (桂林 / 张家界 / 凤凰 / 元阳 / 丹霞 / 黄果树 / 梵净山) */
(function () {
  'use strict';
  const SH = window.SH, W = SH.W, N = SH.n, fl = SH.fl, c = SH.c, X = SH.xf, M = SH.M, A = SH.atmo, PI = Math.PI, H = SH.h, white = new THREE.Color(1, 1, 1);

  /* ============ 11 桂林 · 漓江 ============ */
  SH.scn({
    id: 'guilin', name: '桂林', sub: '漓江', region: '广西 · 桂林', lat: 25.27, lon: 110.29,
    poem: '江作青罗带，山如碧玉簪', prose: '千峰环野立，一水抱城流。竹筏划开青罗带一样的江面，鸬鹚立在筏头，晨雾从峰林间缓缓升起。',
    atmo: A('morning', { sun: [14, 21], fog: [0.0003, 0.005, 0, 0.00003], cover: 0.3, rays: 0.6, grade: { contrast: 1.06, sat: 1.0, tint: '#f4f8ee' } }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 2.6, ao: 4,
    path: [[-640, 26, 30, -200, 22, 0, 46], [-360, 9, -8, 0, 24, 10, 46], [-120, 5, 14, 200, 30, -10, 48], [140, 7, 4, 420, 36, -30, 48], [420, 60, -40, 0, 20, 0, 52]],
    build: function* (env) {
      const zc = x => 60 * Math.sin(x * 0.0035), rnd = H.rng(181), hills = [];
      for (let k = 0; k < 170; k++) { const x = -1500 + rnd() * 3000, z = -1500 + rnd() * 3000; if (Math.abs(z - zc(x)) < 130) continue; hills.push([x, z, 60 + rnd() * 110, 70 + rnd() * 170]); }
      const height = (x, z) => {
        let h = 1.5 + 0.8 * N.fbm(x * 0.01, z * 0.01, 2);
        for (let k = 0; k < hills.length; k++) { const q = hills[k], d = Math.hypot(x - q[0], z - q[1]); if (d < q[2]) h = Math.max(h, 1.5 + q[3] * Math.pow(1 - Math.pow(d / q[2], 2.2), 0.8) * (0.62 + 0.76 * N.fbm(x * 0.02, z * 0.02, 4))); }
        return SH.lerp(-3, h, SH.sstep(40, 62, Math.abs(z - zc(x))));
      };
      const grass = H.rgb('#3a5a2a'), dark = H.rgb('#28431f'), rock = H.rgb('#a9a89c'), sand = H.rgb('#b9b08a'), pad = H.rgb('#8a9a48'), mud = H.rgb('#4d4a3c'), f1 = H.rgb('#b7ad55'), f2 = H.rgb('#7f9440'), f3 = H.rgb('#5d7a36');
      yield* W.terrain(env, {
        size: 3200, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.01, 1.3],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, mud, 0.85 + 0.3 * N.vnoise(x * 0.06, z * 0.06));
          else if (h < 3) { const fx = Math.floor(x / 46 + 0.3 * N.vnoise(x * 0.004, z * 0.004)), fz = Math.floor(z / 34), fv = N.vnoise(fx * 3.7 + 1.3, fz * 5.1 + 2.1); H.lerp3(o, pad, fv > 0.62 ? f1 : fv > 0.3 ? f2 : f3, 0.85); H.lerp3(o, o, sand, SH.sstep(0.55, 0.75, N.vnoise(x * 0.02, z * 0.02)) * 0.6); }
          else { H.lerp3(o, grass, dark, SH.sstep(0.3, 0.7, N.fbm(x * 0.01, z * 0.01, 3) * 0.5 + 0.5)); H.lerp3(o, o, rock, SH.sstep(0.56, 0.8, sl)); }
          const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = SH.sstep(0.45, 0.85, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#2f5a4a', absorb: [0.34, 0.12, 0.18], scale: 1 / 26, chop: 0.1, flow: 0.02 });
      W.sky(env, { cirrus: 0.4 });
      W.clouds(env, { base: 1100, top: 2600, scale: 4600, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt;
      for (let k = 0; k < 12; k++) { const x = -520 + k * 90 + (k % 3) * 14, z = zc(x) + (k % 2 ? 66 : -66); K.at(x, Hf(x, z) - 0.2, z, rnd() * 6.28).house({ w: 8 + rnd() * 4, d: 6.5, h: 3.4 + rnd() * 1.4, roofH: 1.8, steps: 3 }).end(); }
      const b1 = W.boat(env, { len: 7, beam: 1.6, awning: '#6a5a34', lamp: '#ff8a3a' }), b2 = W.boat(env, { len: 6.5, beam: 1.5, awning: '#4a3a26' });
      b2.position.set(190, 0, zc(190) + 16); b2.rotation.y = 0.2;
      env.onUpdate(t => { const x = -420 + ((t * 1.5) % 300); b1.position.set(x, 0.03 * Math.sin(t * 1.2), zc(x) - 12); b1.rotation.y = Math.atan2(zc(x + 5) - zc(x - 5), 10); });
      W.scatter(env, {
        geo: fl.broadleaf(4, '#2f5224'), count: 12000, bounds: [-1500, -1500, 1500, 1500], cells: 16, seed: 182,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 3 || H.slope(Hf, x, z, 4) > 1.7) return null; return [x, h - 0.4, z, 6 + r() * 7, r() * 6.28, ...H.vary(r, 0.14), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bamboo(), count: 500, bounds: [-800, -300, 800, 300], cells: 8, seed: 183, mat: { sway: 0.07, trans: 0.5 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 50 || d > 84) return null; return [x, Hf(x, z) - 0.2, z, 8 + r() * 6, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.mist(env, { count: 50, bounds: [-1100, -900, 1100, 900], y: 34, jitter: 26, size: [80, 190], opacity: 0.3, drift: [1, 0.3] });
      W.birds(env, { count: 14, center: [0, 80, 0], radius: 320, height: 40, speed: 0.1, size: 1.8 });
    }
  });

  /* ============ 12 张家界 · 奇峰 ============ */
  SH.scn({
    id: 'zhangjiajie', name: '张家界', sub: '奇峰', region: '湖南 · 张家界', lat: 29.32, lon: 110.43,
    poem: '三千奇峰拔地起，八百秀水绕山流', prose: '石英砂岩的峰林像刀剑一样从谷底刺向天空，峰顶的松树悬在云雾之上。风吹过峡谷，雾海在石柱之间翻涌。',
    atmo: A('morning', { sun: [41, 24], fog: [0.00022, 0.003, 200, 0.00002], cover: 0.6, rays: 0.5, grade: { contrast: 1.06, sat: 0.96, tint: '#f2f4f0' } }),
    shadowC: [0, 200, 0], shadowR: 1000, drift: 1.0, clear: 9, ao: 5, aoK: 0.8,
    path: [[-640, 300, 440, 0, 230, 0, 46], [-320, 250, 280, 60, 240, -40, 48], [-60, 215, 140, 140, 260, -120, 50], [200, 270, -60, 300, 250, -260, 50], [540, 400, -320, 0, 230, 0, 54]],
    build: function* (env) {
      const height = (x, z) => 24 + 110 * N.ridged(x * 0.0009 + 2, z * 0.0009 + 4, 5) + 16 * N.fbm(x * 0.004, z * 0.004, 3) - 26 * SH.sstep(60, 10, Math.abs(x - 80 * Math.sin(z * 0.003)));
      const rock = H.rgb('#857c6c'), veg = H.rgb('#2f4a26');
      yield* W.terrain(env, {
        size: 3000, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 1, 0.012, 1.4], shadowSteps: 56,
        paint: (x, z, h, sl, nx, ny, nz, o) => { H.lerp3(o, rock, veg, SH.sstep(0.62, 0.34, sl) * (0.65 + 0.35 * N.fbm(x * 0.01, z * 0.01, 3))); const k = 0.78 + 0.44 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 1; o[4] = 0; o[5] = 0; }
      });
      W.water(env, { level: 0, color: '#2f5a4a', absorb: [0.34, 0.14, 0.2], scale: 1 / 20, chop: 0.12, flow: 0.03 });
      W.sky(env, { cirrus: 0.35 });
      W.clouds(env, { base: 50, top: 150, scale: 3600, density: 0.03, fog: 0.00003, bright: 1.25, cover: 0.7, relief: 0.85 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(191), cp = env.def.path;
      const nearPath = (x, z, m) => { for (let i = 0; i + 1 < cp.length; i++) { const a = cp[i], b = cp[i + 1], dx = b[0] - a[0], dz = b[2] - a[2], L2 = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[2]) * dz) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t; if (Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < m) return true; } return false; };
      for (let k = 0; k < 240; k++) {
        const x = -1150 + rnd() * 2300, z = -1150 + rnd() * 2300, r = 14 + rnd() * 30, h = 120 + Math.pow(rnd(), 1.5) * 280;
        if (Math.abs(x - 80 * Math.sin(z * 0.003)) < 70 || Math.hypot(x, z) < 90 || nearPath(x, z, r + 110)) continue;
        const y = Hf(x, z) - 6, P = { x, y, z, r, h, seed: k * 1.7, col: ['#857a66', '#776d5c', '#8f8572', '#6c6456'][k % 4], lean: (rnd() - 0.5) * 0.05 };
        K.pillar(P);
        for (let t = 0; t < 7; t++) { const a = rnd() * 6.28, p = K.pillarAt(P, a, 1, rnd() * 0.85); K.add(fl.pine(), white, M.plain, X(p[0], p[1] - 0.4, p[2], rnd() * 6.28, 6 + rnd() * 7)); }
        for (let t = 0; t < 6; t++) { const a = rnd() * 6.28, p = K.pillarAt(P, a, 0.28 + rnd() * 0.64, 0.97); K.add(fl.pine(), white, M.plain, X(p[0], p[1], p[2], rnd() * 6.28, 4 + rnd() * 4)); }
        for (let t = 0; t < 5; t++) { const a = rnd() * 6.28, p = K.pillarAt(P, a, 0.2 + rnd() * 0.72, 0.95); K.add(fl.bush(5, '#3f5f30'), white, M.plain, X(p[0], p[1], p[2], rnd() * 6.28, 3 + rnd() * 3)); }
      }
      W.scatter(env, {
        geo: fl.pine(), count: 5000, bounds: [-1400, -1400, 1400, 1400], cells: 14, seed: 192,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 6 || H.slope(Hf, x, z, 4) > 1.5) return null; return [x, h - 0.4, z, 6 + r() * 7, r() * 6.28, ...H.vary(r, 0.12), env.shadeAt(x, z)]; }
      });
      W.mist(env, { count: 46, bounds: [-1200, -1200, 1200, 1200], y: 105, jitter: 40, size: [110, 240], opacity: 0.28, drift: [2, 0.6], fixed: true });
      W.birds(env, { count: 16, center: [0, 420, 0], radius: 500, height: 120, speed: 0.06, size: 3 });
    }
  });

  /* ============ 13 凤凰古城 ============ */
  SH.scn({
    id: 'fenghuang', name: '凤凰', sub: '古城', region: '湖南 · 湘西', lat: 27.95, lon: 109.6,
    poem: '月色下的沱江，流过千年的城', prose: '吊脚楼依着沱江的木桩而立，虹桥把两岸连成一体。暮色四合时红灯笼一盏盏亮起，水里便多了一座摇晃的城。',
    atmo: A('dusk', { sun: [28, 9], night: 0.45, stars: 0.3, fog: [0.00016, 0.004, 0, 0.00002], cover: 0.3, exposure: 1.45, bloom: 0.1, zenith: '#1c2c5a', horizon: '#c98a6a', horizonSun: '#ff9a5a', grade: { contrast: 1.08, sat: 1.12, tint: '#f4f0ff' }, fade: '#141828' }),
    shadowC: [0, 0, 0], shadowR: 320, drift: 0.5, clear: 2.3, ao: 3,
    path: [[-330, 40, 70, -80, 6, 0, 46], [-210, 12, -9, -60, 8, -5, 46], [-120, 10, -9, -60, 10, -5, 44], [-40, 30, -6, 60, 8, -6, 48], [150, 40, -20, 0, 8, 0, 52]],
    build: function* (env) {
      const zc = x => 20 * Math.sin(x * 0.004);
      const height = (x, z) => {
        const d = z - zc(x), ad = Math.abs(d), bank = SH.sstep(24, 34, ad);
        const hill = d < 0 ? SH.sstep(50, 380, -d) * (60 + 190 * N.ridged(x * 0.0014 + 3, z * 0.0014, 5)) : SH.sstep(90, 460, d) * (30 + 120 * N.ridged(x * 0.0014, z * 0.0014 + 6, 5));
        return SH.lerp(-3.2, 2.4 + 0.5 * N.fbm(x * 0.02, z * 0.02, 2), bank) + hill;
      };
      const mud = H.rgb('#4d4a3c'), pave = H.rgb('#77746c'), grass = H.rgb('#4a6a34'), rock = H.rgb('#8b8778');
      yield* W.terrain(env, {
        size: 2000, res: 384, mesh: 320, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.014, 1.2],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const d = Math.abs(z - zc(x));
          if (h < 0.3) H.set(o, mud, 0.85 + 0.3 * N.vnoise(x * 0.06, z * 0.06));
          else if (d < 60 && h < 6) H.set(o, pave, 0.85 + 0.3 * N.vnoise(x * 0.2, z * 0.2));
          else { H.lerp3(o, grass, rock, SH.sstep(0.4, 0.8, sl)); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.4, 0.8, sl); o[4] = 0; o[5] = d < 60 && h < 6 ? 1 : 0;
        }
      });
      W.water(env, { level: 0, color: '#2c4a48', absorb: [0.36, 0.16, 0.2], scale: 1 / 22, chop: 0.1, flow: 0.02 });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 1300, top: 2800, scale: 5000, density: 0.01, fog: 0.00003, bright: 0.8 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(201), wood = '#94765a';
      for (const side of [-1, 1]) {
        let x = -330;
        while (x < 330) {
          const w = 7 + rnd() * 4, two = rnd() < 0.5, d = side < 0 ? 30 + rnd() * 4 : 31 + rnd() * 6, z = zc(x) + side * d;
          K.at(x, Hf(x, z) + 2.6, z, side < 0 ? 0 : PI).house({ w, d: 6.5, h: two ? 5.4 : 3.3, roofH: 1.8, wall: wood, roof: '#33363a', steps: 1 });
          for (let i = 0; i < 4; i++) K.cyl(0.13, 0.15, 5.4, -w / 2 + 0.5 + i * (w - 1) / 3, -5.4, 3.6, c('#3a2a1e'), M.wood, 5);
          K.box(w, 0.3, 1.4, 0, 0, 3.9, c('#4a3828'), M.wood).lantern(-w * 0.3, 2.3, 3.6, '#ff3a1a', 0.22).lantern(w * 0.3, 2.3, 3.6, '#ff3a1a', 0.22).end();
          x += w + 0.8 + rnd() * 2;
        }
        for (let k = 0; k < 30; k++) { const x2 = -420 + rnd() * 840, z2 = zc(x2) + side * (52 + rnd() * 50); if (Hf(x2, z2) < 12) K.at(x2, Hf(x2, z2) - 0.15, z2, rnd() * 6.28).house({ w: 8 + rnd() * 5, d: 6.5, h: 3.3 + rnd() * 2.4, roofH: 1.8, wall: wood, roof: '#33363a', steps: 1 }).end(); }
      }
      K.at(-60, 0.4, zc(-60), PI / 2).bridge({ span: 66, width: 8, rise: 7, col: '#8a7a66' }).end();
      K.at(-60, 7.2, zc(-60), 0).hall({ w: 8, d: 30, h: 4.2, roofH: 2.8, base: 0.2, tiers: 2, cols: '#7a1f16', wall: '#8a3a26', roof: '#33363a' });
      /* the covered bridge reads from the river: a row of lit lattice windows and red posts along both long sides */
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { K.box(0.12, 1.5, 1.7, s * 4.06, 2.0, -12.8 + i * 3.2, c('#9a7440'), M.win); K.cyl(0.2, 0.2, 4.2, s * 4.7, 0.2, -14.4 + i * 3.6, c('#7a1f16'), M.plain, 8); }
      K.end();
      K.at(96, Hf(96, zc(96) + 48) - 0.3, zc(96) + 48).pagoda({ n: 8, tiers: 5, r: 3.2, h0: 3.8, shrink: 0.9, wall: '#8a7a66', roof: '#3a3a3c' }).end();
      K.at(-150, Hf(-150, zc(-150) + 78) - 0.3, zc(-150) + 78, PI).gate({ w: 56, h: 9, d: 10, col: '#7d766a', wall: '#8a3a26' }).end();
      for (let k = 0; k < 26; k++) { const x = -400 + k * 32, zz = zc(x) + 28; K.cyl(0.1, 0.14, 4.5, x, Hf(x, zz), zz, c('#3a2a1e'), M.wood, 6); K.lantern(x, Hf(x, zz) + 4.8, zz, '#ff5a22', 0.3); }
      const b1 = W.boat(env, { len: 7, beam: 1.7, awning: '#3a2a1e', lamp: '#ff6a2a' }), b2 = W.boat(env, { len: 6.5, beam: 1.6, awning: '#2a3a3a', lamp: '#ff6a2a' });
      b2.position.set(40, 0, zc(40) - 10); b2.rotation.y = 0.3;
      env.onUpdate(t => { const x = -300 + ((t * 1.2) % 220); b1.position.set(x, 0.03 * Math.sin(t * 1.2), zc(x) + 8); b1.rotation.y = Math.atan2(zc(x + 5) - zc(x - 5), 10); });
      W.scatter(env, {
        geo: fl.willow(), count: 70, bounds: [-400, -50, 400, 50], cells: 8, seed: 202, mat: { sway: 0.05, trans: 0.5 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 25 || d > 29) return null; return [x, Hf(x, z) - 0.1, z, 6 + r() * 3, r() * 6.28, ...H.vary(r, 0.16), 1]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(6, '#3f6b2c'), count: 1500, bounds: [-900, -900, 900, 900], cells: 9, seed: 203,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 8) return null; return [x, h - 0.4, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 3, count: 260, box: [700, 16, 200], vel: [0, 0.04, 0], size: 1.1, swirl: 1, color: '#ffb070', opacity: 0.45, soft: 3, add: true });
    }
  });

  /* ============ 14 元阳 · 梯田 ============ */
  SH.scn({
    id: 'yuanyang', name: '元阳', sub: '梯田', region: '云南 · 红河', lat: 23.11, lon: 102.75,
    poem: '云上梯田，镜里人间', prose: '哈尼人把山切成一千面镜子。日落时分，每一级水田都盛着天空的颜色，从山脚一直铺到云端。',
    atmo: A('dusk', { sun: [206, 6], fog: [0.0001, 0.003, 0, 0.000012], cover: 0.4, rays: 0.7, exposure: 1.15, grade: { contrast: 1.1, sat: 1.1, tint: '#fff0e0' } }),
    shadowC: [0, 200, 0], shadowR: 800, drift: 0.8, clear: 6, ao: 3,
    path: [[-560, 330, 520, -100, 190, 0, 46], [-320, 300, 300, -60, 200, -60, 46], [-100, 250, 160, 40, 210, -120, 48], [120, 270, 20, 220, 220, -200, 48], [380, 360, -160, 0, 200, -100, 54]],
    build: function* (env) {
      const ST = 7;
      const base = (x, z) => { const s = z + 170 * Math.sin(x * 0.0021) + 90 * N.fbm(x * 0.0015, z * 0.0015, 2); return 30 + 470 * SH.sstep(-560, 520, s) * (0.62 + 0.55 * N.ridged(x * 0.0008 + 1, z * 0.0008 + 3, 4)); };
      const height = (x, z) => { const b = base(x, z), k = SH.sstep(26, 50, b) * SH.sstep(520, 440, b); return b - 0.6 * k; };
      const earth = H.rgb('#4a3f30'), grass = H.rgb('#55702f');
      yield* W.terrain(env, {
        size: 1800, res: 512, mesh: 512, warp: 0.2, height, sun: H.sun(env.def.atmo), surf: [0, 0.4, 0.02, 0.6], surf2: [1, ST, 0, 0],
        paint: (x, z, h, sl, nx, ny, nz, o) => { H.lerp3(o, earth, grass, SH.sstep(0.3, 0.6, N.fbm(x * 0.01, z * 0.01, 3) * 0.5 + 0.5)); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 0; o[4] = 0; o[5] = 0; }
      });
      W.sky(env, { cirrus: 0.5, sunSize: 1.1, diskGain: 70 });
      W.clouds(env, { base: 40, top: 150, scale: 3000, density: 0.02, fog: 0.00004, bright: 1.2, cover: 0.7, relief: 1 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(211);
      for (let k = 0; k < 16; k++) { const x = -120 + rnd() * 300, z = -260 + rnd() * 160, h = Hf(x, z); if (h < 120) continue; K.at(x, h - 0.2, z, rnd() * 6.28).house({ w: 7 + rnd() * 3, d: 5.5, h: 2.8, roofH: 2.4, wall: '#b08a5a', roof: '#8a7a4a', steps: 1 }).end(); }
      W.scatter(env, {
        geo: fl.broadleaf(3, '#3f6b2c'), count: 900, bounds: [-800, -800, 800, 800], cells: 9, seed: 212,
        place: (x, z, r) => { const b = base(x, z); if (b < 24 || (b > 60 && b < 470 && r() < 0.86)) return null; return [x, Hf(x, z) - 0.4, z, 8 + r() * 8, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 14, center: [0, 330, 0], radius: 300, height: 60, speed: 0.09, size: 2 });
    }
  });

  /* ============ 15 丹霞山 ============ */
  SH.scn({
    id: 'danxia', name: '丹霞', sub: '红崖', region: '广东 · 韶关', lat: 25.03, lon: 113.74,
    poem: '色如渥丹，灿若明霞', prose: '红色砂砾岩被流水与风切成一座座赤壁丹崖。锦江绕着群峰流过，崖顶的绿树与脚下的红岩，在夕阳里烧成一片霞光。',
    atmo: A('afternoon', { sun: [211, 32], fog: [0.0001, 0.003, 0, 0.000012], cover: 0.3, rays: 0.5, grade: { contrast: 1.1, sat: 1.08, tint: '#fff4e6' } }),
    shadowC: [0, 100, 0], shadowR: 700, drift: 0.7, clear: 3.5, ao: 4,
    path: [[-520, 60, 100, -160, 40, 0, 46], [-300, 14, -12, -60, 40, -10, 46], [-100, 6, -12, 80, 46, -20, 48], [90, 9, 26, 260, 50, -60, 48], [330, 90, -90, 0, 40, 0, 54]],
    build: function* (env) {
      const zc = x => 70 * Math.sin(x * 0.0042);
      const height = (x, z) => {
        const d = Math.abs(z - zc(x)), wall = SH.sstep(34, 70, d);
        const r = N.ridged(x * 0.0012 + 6, z * 0.0012 + 2, 5), e = N.erode(x * 0.0022, z * 0.0022, 6);
        const top = 40 + 260 * Math.pow(r, 1.3) * (0.55 + 0.5 * e);
        const stepped = Math.floor(top / 26) * 26 + SH.sstep(0.2, 0.8, (top / 26) % 1) * 26;
        return SH.lerp(-3, 2 + 0.3 * top, wall) + SH.sstep(60, 110, d) * SH.lerp(top, stepped, 0.7);
      };
      const red = H.rgb('#b04a2a'), dark = H.rgb('#7a3220'), veg = H.rgb('#4a6a30'), sand = H.rgb('#c09a70'), mud = H.rgb('#5a4a3a'), pale = H.rgb('#c9a58a');
      yield* W.terrain(env, {
        size: 2400, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 1, 0.012, 1.5], shadowSteps: 56,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, mud, 0.85 + 0.3 * N.vnoise(x * 0.06, z * 0.06));
          else if (h < 3) H.set(o, sand, 0.85 + 0.3 * N.vnoise(x * 0.1, z * 0.1));
          else { H.lerp3(o, red, dark, SH.sstep(0.3, 0.7, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5)); const bd = Math.abs(Math.sin(h * 0.21 + 2.5 * N.fbm(x * 0.004, z * 0.004, 2))); H.lerp3(o, o, pale, SH.sstep(0.82, 0.97, bd) * 0.7); H.lerp3(o, o, veg, SH.sstep(0.5, 0.2, sl) * (0.55 + 0.45 * SH.sstep(0.25, 0.6, N.fbm(x * 0.02, z * 0.02, 2) * 0.5 + 0.5))); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.25, 0.5, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#3a5a4a', absorb: [0.34, 0.16, 0.2], scale: 1 / 22, chop: 0.12, flow: 0.03 });
      W.sky(env, { cirrus: 0.4 });
      W.clouds(env, { base: 1300, top: 2800, scale: 5000, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(241);
      for (const x of [-140, 60, 240]) K.at(x, 0.4, zc(x), PI / 2).bridge({ span: 76, width: 5, rise: 7, col: '#7a6a58' }).end();
      K.at(150, Hf(150, zc(150) + 54) - 0.3, zc(150) + 54).pavilion({ r: 2.8, h: 3.4, roofH: 2.6, cols: '#7a1f16' }).end();
      const b1 = W.boat(env, { len: 7, beam: 1.7, awning: '#6a5a34', lamp: '#ff8a3a' });
      env.onUpdate(t => { const x = -380 + ((t * 1.4) % 300); b1.position.set(x, 0.03 * Math.sin(t * 1.2), zc(x) + 6); b1.rotation.y = Math.atan2(zc(x + 5) - zc(x - 5), 10); });
      W.scatter(env, {
        geo: fl.broadleaf(5, '#3f6b2c'), count: 4200, bounds: [-1100, -1100, 1100, 1100], cells: 12, seed: 242,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 3 || H.slope(Hf, x, z, 4) > 1.15) return null; return [x, h - 0.4, z, 10 + r() * 11, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bamboo(), count: 300, bounds: [-600, -200, 600, 200], cells: 8, seed: 243, mat: { sway: 0.07, trans: 0.5 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 43 || d > 53) return null; return [x, Hf(x, z) - 0.2, z, 7 + r() * 5, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 14, center: [0, 120, 0], radius: 320, height: 60, speed: 0.09, size: 2 });
    }
  });

  /* ============ 16 黄果树 · 瀑布 ============ */
  SH.scn({
    id: 'huangguoshu', name: '黄果树', sub: '瀑布', region: '贵州 · 安顺', lat: 25.99, lon: 105.67,
    poem: '白水如棉不用弓弹花自散', prose: '七十七米落差，一百米宽的水幕。犀牛潭上水雾如雨，轰鸣声数里可闻，喀斯特的峰丛在四周层层叠叠地绿着。',
    atmo: A('morning', { sun: [120, 40], fog: [0.00016, 0.004, 0, 0.00002], cover: 0.55, rays: 0.45, grade: { contrast: 1.1, sat: 1.05, tint: '#f4f8f2' } }),
    shadowC: [60, 0, 0], shadowR: 460, drift: 0.5, clear: 2.5, free: true, ao: 4,
    path: [[360, 150, 220, 0, 34, 0, 46], [260, 80, 150, 0, 36, 0, 46], [190, 40, 100, 0, 36, 0, 48], [150, 14, 60, 0, 40, 0, 52], [220, 70, -130, 0, 36, 0, 54]],
    build: function* (env) {
      const zc = x => 30 * Math.sin(x * 0.003);
      /* the cliff foot wanders, rocks at the lip split the river into separate chutes, and a ledge halfway down catches part of the water */
      const height = (x, z) => {
        const d = Math.abs(z - zc(x)), foot = 9 + 6 * N.vnoise(z * 0.05, 7.7);
        const ledge = 34 * SH.sstep(3, 6, x) * SH.sstep(13, 10, x) * SH.sstep(44, 32, Math.abs(z + 4));
        const lip = 2.6 * SH.sstep(-7, -1.5, x) * SH.sstep(0.6, -0.4, x) * SH.sstep(0.56, 0.78, N.vnoise(z * 0.07, 1.9));
        const drop = 78 - 82 * SH.sstep(0, foot, x);
        const upper = x < 0 ? 78 - 2.5 * SH.sstep(66, 40, d) + lip : (ledge > 0.01 ? Math.max(drop, ledge) : drop);
        const low = -9 + 3 * SH.sstep(30, 90, d) + 2 * N.fbm(x * 0.02, z * 0.02, 2);
        const karst = SH.sstep(95, 260, d) * (40 + 190 * Math.pow(N.ridged(x * 0.0014 + 4, z * 0.0014, 5), 1.4));
        /* the travertine weir crosses the river and fades out beside a low islet that carries the pavilion */
        const sill = 6.4 * SH.sstep(86, 92, x) * SH.sstep(101, 96, x) * SH.sstep(120, 95, d) * SH.sstep(70, 52, z);
        const shoal = 9.5 * Math.exp(-Math.pow((x - 104) / 26, 2) - Math.pow((z - 84) / 24, 2));
        return SH.lerp(low, upper, SH.sstep(70, 58, d)) + sill + shoal + karst;
      };
      const rock = H.rgb('#a58d66'), veg = H.rgb('#3f6a30'), grass = H.rgb('#557a36'), mud = H.rgb('#4a4638'), trav = H.rgb('#cfc9b6');
      yield* W.terrain(env, {
        size: 1800, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.9, 0.014, 1.4], shadowSteps: 56,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, mud, 0.85 + 0.3 * N.vnoise(x * 0.06, z * 0.06));
          else { const cl = SH.sstep(0.35, 0.75, sl); H.lerp3(o, grass, rock, cl); H.lerp3(o, o, veg, SH.sstep(0.5, 0.25, sl) * SH.sstep(0.35, 0.65, N.fbm(x * 0.012, z * 0.012, 3) * 0.5 + 0.5)); H.lerp3(o, o, veg, cl * 0.8 * SH.sstep(0.5, 0.72, N.vnoise(x * 0.07 + 3, z * 0.07))); const k = (0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3)) * (1 - 0.4 * cl * SH.sstep(20, 6, x) * SH.sstep(-3, 1, x)); o[0] *= k; o[1] *= k; o[2] *= k; if (x > 87 && x < 100 && h > 0.1 && h < 2.7) H.lerp3(o, o, trav, 0.6); }
          o[3] = SH.sstep(0.3, 0.7, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 78, size: 320, sizeZ: 108, cx: -166, cz: -8, color: '#4a8a70', absorb: [0.22, 0.08, 0.1], scale: 1 / 24, chop: 0.16, flow: 0.05, foam: 0.6 });
      W.water(env, { level: 0, size: 1200, cx: 610, refl: true, color: '#4a8a70', absorb: [0.22, 0.08, 0.1], scale: 1 / 20, chop: 0.26, flow: 0.06, foam: 0.12 });
      W.sky(env, { cirrus: 0.35 });
      W.clouds(env, { base: 1300, top: 2800, scale: 5000, density: 0.01, fog: 0.00003 });
      /* the main curtain, a thicker front layer of jets, thin side veils, the second drop off the ledge and the low travertine cascade downstream */
      W.fall(env, { a: [0.5, -46], b: [0.5, 42], top: 78.2, bottom: -0.6, run: 8, dx: 1, dz: 0, color: '#c4d6d8', foam: '#ffffff', repeat: 7, flow: 0.75, wide: 1.06, opacity: 0.95, soft: 3 });
      W.fall(env, { a: [2.5, -30], b: [2.5, 18], top: 78.0, bottom: -0.6, run: 9.5, dx: 1, dz: 0, color: '#d4e2e4', foam: '#ffffff', repeat: 10, flow: 1.05, wide: 1.1, opacity: 0.8, soft: 3, cols: 20, seg: 12 });
      W.fall(env, { a: [0.8, -57], b: [0.8, -48], top: 77.8, bottom: -0.6, run: 9, dx: 1, dz: 0, color: '#b8ccd0', foam: '#f4f8fa', repeat: 2.5, flow: 0.6, wide: 1.2, opacity: 0.7, soft: 2.5 });
      W.fall(env, { a: [1.2, 44], b: [1.2, 53], top: 77.6, bottom: -0.6, run: 10, dx: 1, dz: 0, color: '#b8ccd0', foam: '#f4f8fa', repeat: 2.5, flow: 0.66, wide: 1.2, opacity: 0.7, soft: 2.5 });
      W.fall(env, { a: [10, -30], b: [10, 22], top: 34.4, bottom: -0.6, run: 5, dx: 1, dz: 0, color: '#c8d8dc', foam: '#ffffff', repeat: 9, flow: 0.9, wide: 1.12, opacity: 0.85, soft: 3 });
      W.fall(env, { a: [97.5, -84], b: [97.5, 50], top: 2.5, bottom: -0.3, run: 2.6, dx: 1, dz: 0, color: '#c8d8dc', foam: '#ffffff', repeat: 11, flow: 0.5, wide: 1.0, opacity: 0.8, soft: 2.5 });
      /* the travertine weir is painted pale in the terrain pass, and stepping stones on piers lead from the islet across the pool */
      const K = W.kit(env), Hf = env.heightAt;
      K.at(96, Hf(96, 70) - 0.3, 70).pavilion({ r: 2.8, h: 3.4, roofH: 2.6 }).end();
      for (let i = 0; i <= 10; i++) { const t = i / 10, px = 98 + 20 * t, pz = 62 - 48 * t, y0 = Hf(px, pz) - 0.3; K.at(px, y0, pz, t * 0.9).box(1.9, Math.max(0.5, 0.2 - y0), 1.9, 0, 0, 0, c('#a39d8f'), M.stone).end(); }
      for (const [x, z, r] of [[26, 44, 6], [34, -50, 7], [60, 62, 5], [16, -30, 4]]) K.rock({ x, y: Hf(x, z) + r * 0.2, z, r, sx: 1.2, sy: 0.8, sz: 1, seed: x, col: '#6a665c', rough: 0.4 });
      W.scatter(env, {
        geo: fl.broadleaf(4, '#2e5224'), count: 3600, bounds: [-850, -850, 850, 850], cells: 10, seed: 251,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 2 || H.slope(Hf, x, z, 4) > 1.2) return null; return [x, h - 0.4, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      /* shrubs clinging to the cliff face, the ledge and the lip */
      W.scatter(env, {
        geo: fl.bush(7, '#27481f'), count: 1100, bounds: [-40, -90, 40, 90], cells: 6, seed: 252,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.5 || h > 80 || (x > -3 && x < 14 && z > -58 && z < 55)) return null; return [x, h - 0.2, z, 2.2 + r() * 3.6, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.mist(env, { count: 70, bounds: [-6, -80, 60, 80], y: 9, jitter: 16, size: [16, 40], opacity: 0.42, color: '#f4f8fa', drift: [1.4, 0.2] });
      W.particles(env, { kind: 1, count: 3500, box: [90, 60, 90], vel: [0.6, -1.2, 0], size: 0.2, swirl: 2, color: '#f4f8fa', opacity: 0.22, soft: 4, fixed: true });
      W.birds(env, { count: 12, center: [40, 110, 0], radius: 240, height: 40, speed: 0.1, size: 1.8 });
    }
  });

  /* ============ 17 梵净山 ============ */
  SH.scn({
    id: 'fanjingshan', name: '梵净山', sub: '金顶', region: '贵州 · 铜仁', lat: 27.91, lon: 108.7,
    poem: '红云瑞气绕金顶，蘑菇石立万古', prose: '武陵主峰之巅，两座殿宇分立在一道石缝两侧，一桥相连。脚下云海翻涌，蘑菇石在风里站了亿万年。',
    atmo: A('morning', { sun: [48, 16], fog: [0.00007, 0.002, 1500, 0.00001], cover: 0.85, rays: 0.9, grade: { contrast: 1.1, sat: 1.1, tint: '#fff4e4' } }),
    shadowC: [0, 2000, 0], shadowR: 900, drift: 1.0, clear: 10, ao: 5, aoK: 0.8,
    path: [[-560, 2420, 520, 0, 2260, 0, 46], [-300, 2380, 300, 0, 2280, 0, 44], [-120, 2330, 130, 10, 2300, 0, 44], [70, 2320, 60, 0, 2290, 0, 46], [300, 2400, -140, 0, 2280, 0, 52]],
    build: function* (env) {
      const side = [[-520, -260, 170, 2120], [-180, -640, 190, 2090], [320, -520, 180, 2170], [640, -140, 210, 2130], [560, 380, 170, 2070], [-700, 160, 200, 2100], [-380, -900, 220, 2150], [120, -1000, 210, 2110], [900, -700, 230, 2160], [-900, -500, 220, 2120]];
      const height = (x, z) => {
        const d = Math.hypot(x * 0.8, z), m = Math.exp(-Math.pow(d / 760, 1.5));
        const r = N.ridged(x * 0.0011 + 7, z * 0.0011 + 3, 6);
        let h = 300 + 1900 * m * (0.7 + 0.42 * r) + 40 * N.fbm(x * 0.004, z * 0.004, 3) * m + 150 * Math.exp(-Math.pow(d / 110, 2));
        /* neighbouring summits: only their caps stand clear of the cloud sea */
        for (let k = 0; k < side.length; k++) { const q = side[k], e = Math.hypot(x - q[0], z - q[1]) / q[2]; if (e < 2.2) h = Math.max(h, (q[3] + 150 * N.ridged(x * 0.004 + k * 3.1, z * 0.004, 4) + 30 * N.fbm(x * 0.012, z * 0.012, 3)) * Math.exp(-e * e * e)); }
        return h;
      };
      const rock = H.rgb('#8a8078'), dark = H.rgb('#5a5248'), veg = H.rgb('#3f5f30');
      yield* W.terrain(env, {
        size: 3000, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.8, 0.008, 1.5], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => { H.lerp3(o, rock, dark, SH.sstep(0.3, 0.7, N.fbm(x * 0.008, z * 0.008, 3) * 0.5 + 0.5)); H.lerp3(o, o, veg, SH.sstep(0.6, 0.3, sl) * SH.sstep(0.35, 0.65, N.fbm(x * 0.015, z * 0.015, 3) * 0.5 + 0.5) * SH.sstep(2250, 2050, h)); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 1; o[4] = 0; o[5] = 0; }
      });
      W.sky(env, { cirrus: 0.3, sunSize: 1.1, diskGain: 70 });
      W.clouds(env, { base: 1500, top: 1900, scale: 4000, density: 0.022, fog: 0.00004, bright: 1.3, cover: 0.6, relief: 1 });
      const K = W.kit(env), Hf = env.heightAt, pk = H.peak(Hf, 0, 0, 70, 8), ty = pk[2] + 96;
      env.def.path = [[-420, ty + 170, 400, 0, ty - 20, 0, 46], [-200, ty + 100, 210, 0, ty + 4, 0, 44], [-34, ty + 22, 76, 0, ty + 16, 0, 44], [40, ty + 18, 80, 0, ty + 14, 0, 46], [220, ty + 130, -130, 0, ty - 10, 0, 52]];
      for (const s of [-1, 1]) {
        K.pillar({ x: pk[0] + s * 10, y: pk[2] - 10, z: pk[1], r: 12, h: 106, seed: 3 + s, col: '#6f665c' });
        K.at(pk[0] + s * 10, ty, pk[1]).box(9, 1.2, 11, 0, -0.4, 0, c('#8a8880'), M.brick).hall({ w: 6.5, d: 6, h: 3.2, roofH: 2.4, base: 0.6, cols: '#7a1f16', wall: '#9c2a1c', roof: '#3a3a3c' }).end();
      }
      K.at(pk[0], ty + 0.6, pk[1], 0).bridge({ span: 9, width: 2.4, rise: 2.6, col: '#8a8880' }).end();
      H.ribbon(K, Hf, [[pk[0] - 6, pk[1] + 20], [pk[0] - 50, pk[1] + 70], [pk[0] - 120, pk[1] + 120], [pk[0] - 230, pk[1] + 190]], { w: 2.6, h: 0.5, col: '#9a968c', lift: 0.25, step: 4, rail: true });
      K.rock({ x: 62, y: Hf(62, 46) + 9, z: 46, r: 9, sx: 1.25, sy: 1.5, sz: 1, top: 1.3, bottom: 0.42, seed: 9, col: '#8a8078', rough: 0.22 });
      W.scatter(env, {
        geo: fl.pine(), count: 900, bounds: [-700, -700, 700, 700], cells: 9, seed: 261,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1900 || h > 2260 || H.slope(Hf, x, z, 4) > 1) return null; return [x, h - 0.4, z, 7 + r() * 7, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(5, '#3f6b2c'), count: 1500, bounds: [-1400, -1400, 1400, 1400], cells: 10, seed: 262,
        place: (x, z, r) => { const h = Hf(x, z); if (h > 1900 || H.slope(Hf, x, z, 4) > 1.1) return null; return [x, h - 0.4, z, 10 + r() * 9, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 14, center: [0, 2380, 0], radius: 300, height: 80, speed: 0.08, size: 2.4 });
    }
  });
})();
