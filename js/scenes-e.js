/* 山河 · 中国 — scenes E: 西北 (敦煌 / 张掖 / 喀纳斯 / 火焰山 / 青海湖 / 嘉峪关) */
(function () {
  'use strict';
  const SH = window.SH, W = SH.W, N = SH.n, fl = SH.fl, c = SH.c, X = SH.xf, M = SH.M, A = SH.atmo, PI = Math.PI, H = SH.h, white = new THREE.Color(1, 1, 1);
  const P = (Hf, x, z, dy, tx, ty, tz, fov) => [x, Hf(x, z) + dy, z, tx, ty, tz, fov];

  /* two-humped Bactrian camel, built from boxes and spheres */
  function camel(K, x, y, z, ry, s, col) {
    K.at(x, y, z, ry, s);
    K.box(2.2, 1.0, 0.8, 0, 1.3, 0, c(col), M.plaster);
    for (const hx of [-0.5, 0.5]) K.add(new THREE.SphereGeometry(0.46, 10, 8), c(col), M.plaster, X(hx, 2.3, 0, 0, 1, 1.2, 0.8));
    for (const [lx, lz] of [[-0.8, -0.28], [-0.8, 0.28], [0.8, -0.28], [0.8, 0.28]]) K.box(0.18, 1.3, 0.18, lx, 0, lz, c(col), M.plaster);
    K.box(0.3, 1.3, 0.3, 1.25, 1.7, 0, c(col), M.plaster).box(0.7, 0.32, 0.3, 1.7, 2.75, 0, c(col), M.plaster);
    K.box(0.5, 0.6, 0.6, -0.1, 2.5, 0, c('#7a2a1c'), M.plaster).add(new THREE.SphereGeometry(0.26, 8, 6), c('#c8a078'), M.plaster, X(-0.1, 3.3, 0));
    K.end();
  }

  /* ============ 26 敦煌 · 鸣沙山 ============ */
  SH.scn({
    id: 'dunhuang', name: '敦煌', sub: '鸣沙山', region: '甘肃 · 酒泉', lat: 40.09, lon: 94.67,
    poem: '沙泉共生，千年不涸', prose: '鸣沙山的沙脊被风削成刀刃，月牙泉像一弯新月躺在沙山环抱里。驼铃声从沙脊上传来，夕阳把每一道沙纹都染成金色。',
    atmo: A('dusk', { sun: [243, 9], fog: [0.00007, 0.003, 0, 0.00001], cover: 0.18, rays: 0.7, exposure: 1.08, skyK: 7, grade: { contrast: 1.1, sat: 1.12, tint: '#fff0d8' } }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 6, ao: 4, aoK: 0.8,
    path: [[-420, 120, 420, 0, 0, 0, 46], [-200, 70, 220, 0, -4, 0, 46], [0, 30, 110, 0, -4, -10, 48], [180, 50, 60, 300, 20, -200, 50], [420, 140, 200, 0, 0, 0, 54]],
    build: function* (env) {
      const dune = (x, z) => 70 * Math.pow(N.ridged(x * 0.0016 + 1, z * 0.0016 + 4, 4), 1.2) * (0.6 + 0.4 * N.fbm(x * 0.003, z * 0.003, 2) * 0.5 + 0.2) + 4 * N.fbm(x * 0.01, z * 0.01, 3);
      const hb = dune(0, 0), height = (x, z) => dune(x, z) - (hb + 7) * SH.sstep(120, 34, Math.hypot(x * 0.75, z));
      const s1 = H.rgb('#d2a85c'), s2 = H.rgb('#b9843c'), s3 = H.rgb('#e0bc78'), bed = H.rgb('#3a6a5a'), grass = H.rgb('#5a7a3a');
      yield* W.terrain(env, {
        size: 2600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0.8, 0, 0.02, 1.3], shadowSteps: 48,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 2.6) H.set(o, grass, 0.8 + 0.4 * N.vnoise(x * 0.1, z * 0.1));
          else { H.lerp3(o, s1, s2, SH.sstep(0.25, 0.7, sl)); H.lerp3(o, o, s3, SH.sstep(0.4, 0.8, N.fbm(x * 0.006, z * 0.006, 2) * 0.5 + 0.5) * 0.6); const k = 0.86 + 0.28 * N.fbm(x * 0.02, z * 0.02, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = 0; o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, size: 400, color: '#2a6a6a', absorb: [0.3, 0.1, 0.12], scale: 1 / 20, chop: 0.06, flow: 0.005 });
      W.sky(env, { cirrus: 0.3, sunSize: 1.1, diskGain: 70 });
      W.clouds(env, { base: 2000, top: 3400, scale: 6000, density: 0.007, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(371);
      K.at(34, Hf(34, -6) - 0.3, -6).pavilion({ n: 4, r: 2.6, h: 3.2, roofH: 2.6, cols: '#7a1f16', roof: '#3a3a3c' }).end();
      for (let k = 0; k < 4; k++) { const x = -62 + k * 5, z = 22 + k * 7; K.at(x, Hf(x, z) - 0.15, z, 0.6).house({ w: 7, d: 5, h: 3, roofH: 1.8, wall: '#b89a6a', roof: '#6a5a3a', steps: 1 }).end(); }
      for (let k = 0; k < 9; k++) { const t = k / 8, x = -260 + t * 300, z = 150 + 40 * Math.sin(t * 3); camel(K, x, Hf(x, z) - 0.05, z, 0.25, 1.1, k % 3 ? '#b88a52' : '#a87a48'); }
      env.def.path = [P(Hf, -420, 420, 70, 0, 0, 0, 46), P(Hf, -200, 220, 46, 0, -4, 0, 46), P(Hf, 0, 120, 30, 0, -4, -10, 48), P(Hf, 180, 60, 40, 300, 20, -200, 50), P(Hf, 420, 200, 90, 0, 0, 0, 54)];
      W.scatter(env, {
        geo: fl.bush(4, '#6a7a3a'), count: 300, bounds: [-120, -60, 120, 60], cells: 6, seed: 372, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 0.8 || h > 6) return null; return [x, h - 0.2, z, 1.6 + r() * 2, r() * 6.28, ...H.vary(r, 0.2), 1]; }
      });
      W.particles(env, { kind: 1, count: 1800, box: [120, 30, 120], vel: [3.2, 0.1, 0.8], size: 0.09, swirl: 1.5, color: '#e8c890', opacity: 0.4, soft: 0.8, fixed: true });
      W.birds(env, { count: 10, center: [0, 120, 0], radius: 340, height: 50, speed: 0.08, size: 2 });
    }
  });

  /* ============ 27 张掖 · 丹霞 ============ */
  SH.scn({
    id: 'zhangye', name: '张掖', sub: '七彩丹霞', region: '甘肃 · 张掖', lat: 38.96, lon: 100.06,
    poem: '上帝打翻了调色盘', prose: '祁连山的红色砂砾岩被风与水切成一道道彩色条带。红、黄、白、青、灰层层叠叠，像大地披上了一件织锦。',
    atmo: A('afternoon', { sun: [248, 28], fog: [0.00005, 0.002, 0, 0.000006], cover: 0.15, rays: 0.5, skyK: 8, zenith: '#1f5cb4', grade: { contrast: 1.08, sat: 1.1, tint: '#fff4e0' } }),
    shadowC: [0, 100, 0], shadowR: 800, drift: 0.7, clear: 8, ao: 4, aoK: 0.8,
    path: [[-480, 160, 420, 0, 60, 0, 46], [-240, 110, 220, 0, 70, -40, 46], [0, 80, 120, 60, 70, -80, 48], [220, 110, 40, 200, 60, -160, 50], [460, 200, 160, 0, 60, 0, 54]],
    build: function* (env) {
      const height = (x, z) => 16 + 170 * (0.3 + 0.7 * N.ridged(x * 0.0012 + 3, z * 0.0012 + 8, 4)) * (0.7 + 0.3 * N.erode(x * 0.0024, z * 0.0024, 5)) + 8 * N.fbm(x * 0.005, z * 0.005, 3);
      const cols = ['#a8523a', '#c47a3e', '#d6b468', '#cfc6b4', '#7f8a78', '#8f4a34'].map(H.rgb);
      yield* W.terrain(env, {
        size: 2600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.35, 0.012, 1.2], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const b = (h * 0.105 + x * 0.006 + z * 0.004 + 3 * N.fbm(x * 0.004, z * 0.004, 3) + 100) * cols.length, i = Math.floor(b), f = b - i;
          H.lerp3(o, cols[i % cols.length], cols[(i + 1) % cols.length], SH.sstep(0.25, 0.75, f));
          H.lerp3(o, o, [0.5, 0.42, 0.36], SH.sstep(0.5, 0.9, sl) * 0.5);
          const k = 0.82 + 0.36 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 0.3; o[4] = 0; o[5] = 0;
        }
      });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 2000, top: 3400, scale: 6000, density: 0.007, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt;
      H.ribbon(K, Hf, [[-200, 160], [-120, 90], [-40, 60], [40, 20], [120, -40], [220, -120]], { w: 3.2, h: 0.4, col: '#b8a078', lift: 0.25, step: 5, rail: true });
      K.at(-60, Hf(-60, 84) - 0.3, 84).pavilion({ r: 2.8, h: 3.4, roofH: 2.6, cols: '#7a1f16' }).end();
      env.def.path = [P(Hf, -480, 420, 90, 0, 60, 0, 46), P(Hf, -240, 220, 64, 0, 70, -40, 46), P(Hf, 0, 120, 50, 60, 70, -80, 48), P(Hf, 220, 40, 64, 200, 60, -160, 50), P(Hf, 460, 160, 110, 0, 60, 0, 54)];
      W.scatter(env, {
        geo: fl.bush(4, '#7a8a4a'), count: 900, bounds: [-1200, -1200, 1200, 1200], cells: 10, seed: 381, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h > 110 || H.slope(Hf, x, z, 4) > 0.7) return null; return [x, h - 0.2, z, 1.8 + r() * 2.6, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 12, center: [0, 260, 0], radius: 380, height: 80, speed: 0.07, size: 2.4 });
    }
  });

  /* ============ 28 喀纳斯 · 秋湖 ============ */
  SH.scn({
    id: 'kanas', name: '喀纳斯', sub: '秋湖', region: '新疆 · 阿勒泰', lat: 48.71, lon: 87.01,
    poem: '神的后花园', prose: '阿尔泰的松林在九月变成金黄，喀纳斯湖碧绿如玉。晨雾从湖面升起，木屋的炊烟与雪峰一起倒映在水里。',
    atmo: A('morning', { sun: [127, 20], fog: [0.00014, 0.005, 0, 0.00002], cover: 0.25, rays: 0.7, skyK: 8, zenith: '#1f5cb4', grade: { contrast: 1.08, sat: 1.16, tint: '#fff8ea' } }),
    shadowC: [0, 0, 0], shadowR: 800, drift: 0.7, clear: 4, ao: 4,
    path: [[420, 40, 360, -100, 20, 0, 46], [200, 14, 200, -140, 16, -40, 46], [40, 6, 110, -200, 14, -80, 48], [-140, 16, 40, -260, 30, -300, 50], [-380, 80, -100, 0, 40, -900, 54]],
    build: function* (env) {
      const zc = x => 120 * Math.sin(x * 0.0022);
      const height = (x, z) => {
        const d = Math.abs(z - zc(x)), bed = -14 * SH.sstep(230, 120, d) + 2.4;
        return bed + SH.sstep(200, 1000, d) * (200 + 620 * N.ridged(x * 0.0011 + 2, z * 0.0011 + 6, 5)) + SH.sstep(900, 1900, -z) * 520 * N.ridged(x * 0.001, z * 0.001 + 3, 4) + 3 * N.fbm(x * 0.01, z * 0.01, 3);
      };
      const grass = H.rgb('#3c5528'), gold = H.rgb('#7d6426'), rock = H.rgb('#5f5b56'), bed = H.rgb('#2a6a5a');
      yield* W.terrain(env, {
        size: 3800, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.7, 0.008, 1.4], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else { H.lerp3(o, grass, gold, SH.sstep(0.35, 0.65, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5)); H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl)); H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(640, 760, h + 60 * N.fbm(x * 0.005, z * 0.005, 2))); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.5, 0.85, sl); o[4] = SH.sstep(640, 760, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)); o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#1f7a6a', absorb: [0.32, 0.08, 0.12], scale: 1 / 30, chop: 0.1, flow: 0.01 });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 1700, top: 3200, scale: 6000, density: 0.009, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(391);
      for (let k = 0; k < 9; k++) { const x = -240 + k * 46 + rnd() * 14, z = zc(x) + 250 + rnd() * 40, y = Hf(x, z); if (y < 2) continue; K.at(x, y - 0.15, z, rnd() * 6.28).house({ w: 8 + rnd() * 3, d: 6, h: 3.2, roofH: 2.6, wall: '#7a5a3a', roof: '#5a3a2a', steps: 2 }).end(); }
      K.at(-40, 0.4, zc(-40) + 236, PI / 2).bridge({ span: 30, width: 4, rise: 3.6, col: '#7a5a3a' }).end();
      const mk = (geo, count, seed, k, tint) => W.scatter(env, {
        geo, count, bounds: [-1500, -1500, 1500, 1300], cells: 12, seed,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.4 || h > 520 || H.slope(Hf, x, z, 4) > 1.1) return null; const v = H.vary(r, k); return [x, h - 0.4, z, 8 + r() * 8, r() * 6.28, v[0] * tint[0], v[1] * tint[1], v[2] * tint[2], env.shadeAt(x, z)]; }
      });
      mk(fl.broadleaf(1, '#d9a233'), 9000, 392, 0.09, [1.0, 0.98, 0.9]); mk(fl.broadleaf(2, '#b96a2a'), 4500, 393, 0.09, [1.0, 1, 1]); mk(fl.conifer(8), 8000, 394, 0.09, [1, 1, 1]); mk(fl.pine(), 1500, 395, 0.09, [1, 1, 1]);
      W.mist(env, { count: 16, bounds: [-1200, -500, 1200, 500], y: 16, jitter: 14, size: [90, 180], opacity: 0.18, drift: [1, 0.3] });
      W.particles(env, { kind: 2, count: 700, box: [160, 40, 160], vel: [0.5, -0.6, 0.2], size: 0.24, swirl: 1.6, color: '#e0a030', opacity: 0.8, soft: 0.5, fixed: true });
      W.birds(env, { count: 12, center: [0, 60, 0], radius: 320, height: 30, speed: 0.09, size: 1.8 });
    }
  });

  /* ============ 29 火焰山 ============ */
  SH.scn({
    id: 'huoyanshan', name: '火焰山', sub: '赤壁', region: '新疆 · 吐鲁番', lat: 42.95, lon: 89.19,
    poem: '八百里火焰，寸草不生', prose: '吐鲁番盆地的红色砂岩被风刻出无数道冲沟。正午的太阳把山体烤得发烫，空气在热浪里扭曲，葡萄沟的绿荫是唯一的清凉。',
    atmo: A('noon', { sun: [40, 58], fog: [0.00005, 0.003, 0, 0.00001], cover: 0.08, exposure: 0.84, rays: 0.2, skyK: 9, zenith: '#1c58b0', grade: { contrast: 1.14, sat: 1.0, tint: '#fff6ea' } }),
    shadowC: [0, 100, 0], shadowR: 800, drift: 0.7, clear: 8, ao: 4, aoK: 0.8,
    path: [[-440, 140, 420, 0, 60, 0, 46], [-220, 90, 220, 0, 70, -40, 46], [0, 60, 130, 60, 80, -80, 48], [220, 90, 40, 200, 70, -160, 50], [440, 180, 160, 0, 60, 0, 54]],
    build: function* (env) {
      const height = (x, z) => {
        const r = N.ridged(x * 0.0009 + 4, z * 0.0034 + 1, 6), e = N.erode(x * 0.012, z * 0.012, 6), m = 250 * Math.pow(r, 1.3) * (0.45 + 0.95 * e), g = N.ridged(x * 0.021 + 3, z * 0.0032, 3);
        return 18 + m - 26 * (1 - g) * SH.sstep(25, 150, m) + 8 * N.fbm(x * 0.006, z * 0.006, 3) + 13 * N.erode(x * 0.03 + 9, z * 0.03 + 4, 4) - 24 * SH.sstep(60, 20, Math.abs(x - 40 * Math.sin(z * 0.004)));
      };
      const r1 = H.rgb('#a8442a'), r2 = H.rgb('#c98a52'), r3 = H.rgb('#6e2c1c'), gr = H.rgb('#5a7a3a'), sand = H.rgb('#c2a888');
      yield* W.terrain(env, {
        size: 2600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 1, 0.03, 2.6], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const v = Math.abs(x - 40 * Math.sin(z * 0.004)), g = N.ridged(x * 0.021 + 3, z * 0.0032, 3), b = h * 0.085 + 0.6 * N.fbm(x * 0.003, z * 0.003, 3), fr = b - Math.floor(b);
          H.lerp3(o, r1, r2, SH.sstep(0.3, 0.7, fr)); H.lerp3(o, o, r3, SH.sstep(0.36, 0.5, Math.abs((b * 3) - Math.floor(b * 3) - 0.5)) * 0.42); H.lerp3(o, o, r3, SH.sstep(0.55, 0.9, sl) * 0.5 + (1 - g) * SH.sstep(25, 150, h) * 0.7); H.lerp3(o, o, sand, SH.sstep(40, 8, h) * 0.8);
          if (v < 40 && h < 14) H.lerp3(o, o, gr, SH.sstep(40, 18, v) * 0.7);
          const k = (0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3)) * (0.7 + 0.5 * N.ridged(x * 0.07, z * 0.07, 2)) * (0.86 + 0.28 * N.vnoise(x * 0.31, z * 0.31)); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 1; o[4] = 0; o[5] = 0;
        }
      });
      W.sky(env, { cirrus: 0.15 });
      W.clouds(env, { base: 2200, top: 3600, scale: 7000, density: 0.006, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt;
      W.scatter(env, {
        geo: fl.poplar(), count: 260, bounds: [-400, -800, 400, 800], cells: 8, seed: 412,
        place: (x, z, r) => { const v = Math.abs(x - 40 * Math.sin(z * 0.004)), h = Hf(x, z); if (v > 32 || h > 8 || h < -4) return null; return [x, h - 0.3, z, 8 + r() * 6, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      env.def.path = [P(Hf, -440, 420, 70, 0, 60, 0, 46), P(Hf, -220, 220, 60, 0, 70, -40, 46), P(Hf, 0, 130, 54, 60, 80, -80, 48), P(Hf, 220, 40, 60, 200, 70, -160, 50), P(Hf, 440, 160, 100, 0, 60, 0, 54)];
      W.particles(env, { kind: 1, count: 1600, box: [140, 30, 140], vel: [2.4, 0.5, 0.6], size: 0.08, swirl: 2, color: '#e8b070', opacity: 0.3, soft: 1, fixed: true });
      W.birds(env, { count: 8, center: [0, 320, 0], radius: 360, height: 80, speed: 0.06, size: 2.4 });
    }
  });

  /* ============ 30 青海湖 · 油菜花 ============ */
  SH.scn({
    id: 'qinghaihu', name: '青海湖', sub: '油菜花', region: '青海 · 海北', lat: 36.89, lon: 100.18,
    poem: '高原蓝宝石，金色花海', prose: '七月的青海湖，湖水蓝得像天空的倒影。湖岸的油菜花从脚下一直铺到天边，远处是祁连山的雪峰。',
    atmo: A('noon', { sun: [55, 56], fog: [0.00011, 0.002, 0, 0.000008], cover: 0.25, zenith: '#1a52a8', skyK: 9, grade: { contrast: 1.08, sat: 1.04, tint: '#fffbee' } }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 3, ao: 3,
    path: [[-380, 60, 380, -100, 90, -900, 46], [-160, 36, 220, -120, 100, -900, 46], [20, 24, 130, -140, 110, -900, 48], [200, 30, 150, -160, 120, -900, 50], [420, 80, 300, -100, 90, -900, 54]],
    build: function* (env) {
      const sh = x => 50 * Math.sin(x * 0.002);
      const height = (x, z) => {
        const s = z - sh(x), isle = 52 * Math.exp(-Math.pow(Math.hypot(x + 200, z + 520) / 70, 2)), far = SH.sstep(-1000, -2100, s) * (380 + 520 * N.ridged(x * 0.0011 + 2, z * 0.0011 + 9, 5));
        return (s < 0 ? -(6 + 40 * SH.sstep(-30, -600, s)) * SH.sstep(0, -30, s) * SH.sstep(-1000, -880, s) : 2.3 * SH.sstep(0, 30, s) + 1.4 * N.fbm(x * 0.02, z * 0.02, 2) * SH.sstep(6, 40, s) + SH.sstep(400, 1400, s) * 240 * N.ridged(x * 0.0012, z * 0.0012, 4)) + isle + far;
      };
      const yel = H.rgb('#d2ae2c'), gr = H.rgb('#55733a'), rock = H.rgb('#6f6a64'), bed = H.rgb('#2a7a8a'), sand = H.rgb('#b8b08a');
      yield* W.terrain(env, {
        size: 4800, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.5, 0.01, 1.2], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < -9) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 0.3) H.set(o, sand, 0.85 + 0.3 * N.vnoise(x * 0.3, z * 0.3));
          else {
            const strip = (x * 0.011 + 0.25 * Math.sin(z * 0.004)) % 1, f = strip < 0 ? strip + 1 : strip;
            H.lerp3(o, gr, yel, SH.sstep(0.3, 0.36, f) * SH.sstep(0.98, 0.9, f) * SH.sstep(26, 12, h) * SH.sstep(-260, -120, z - sh(x)));
            H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl)); H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(560, 660, h + 60 * N.fbm(x * 0.005, z * 0.005, 2))); H.lerp3(o, o, [0.4, 0.47, 0.56], SH.sstep(90, 420, h) * 0.5);
            const k = 0.82 + 0.36 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; const sk = 0.85 + 0.3 * N.vnoise(x * 0.3, z * 0.3), t = SH.sstep(0.3, 1.7, h); o[0] = sand[0] * sk * (1 - t) + o[0] * t; o[1] = sand[1] * sk * (1 - t) + o[1] * t; o[2] = sand[2] * sk * (1 - t) + o[2] * t;
          }
          o[3] = SH.sstep(0.5, 0.85, sl); o[4] = SH.sstep(560, 660, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)); o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#1a5aa0', absorb: [0.38, 0.08, 0.03], scale: 1 / 36, chop: 0.16, flow: 0.01, glint: 1.3 });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 2000, top: 3500, scale: 6500, density: 0.008, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(421);
      for (let k = 0; k < 5; k++) { const x = -260 + k * 120 + rnd() * 30, z = sh(x) + 120 + rnd() * 30; K.at(x, Hf(x, z) - 0.15, z, rnd() * 6.28).yurt({ r: 3.4, h: 2.5, col: '#f0ece0' }).end(); }
      H.ribbon(K, Hf, [[-320, sh(-320) + 30], [-160, sh(-160) + 30], [0, sh(0) + 30], [160, sh(160) + 30], [320, sh(320) + 30]], { w: 4, h: 0.3, col: '#8a867c', lift: 0.15, step: 8, rail: false });
      W.scatter(env, {
        geo: fl.grass(7, '#d8c030'), count: 9000, bounds: [-700, 6, 700, 240], cells: 10, seed: 422, cast: false, mat: { sway: 0.22, trans: 0.4 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.9 || h > 12) return null; const strip = (x * 0.011 + 0.25 * Math.sin(z * 0.004)) % 1, f = strip < 0 ? strip + 1 : strip; if (f < 0.34 || f > 0.92) return null; return [x, h - 0.05, z, 1.3 + r() * 0.9, r() * 6.28, ...H.vary(r, 0.12), 1]; }
      });
      W.birds(env, { count: 22, center: [-100, 30, -200], radius: 320, height: 20, speed: 0.1, size: 1.7 });
    }
  });

  /* ============ 31 嘉峪关 ============ */
  SH.scn({
    id: 'jiayuguan', name: '嘉峪关', sub: '天下第一雄关', region: '甘肃 · 嘉峪关', lat: 39.8, lon: 98.22,
    poem: '天下第一雄关，祁连雪峰在望', prose: '戈壁滩上的夯土城墙围成一座关城，三座城楼沿中轴排开。关外是连绵的祁连雪山，驼队从城门下缓缓走过。',
    atmo: A('morning', { sun: [130, 26], fog: [0.00005, 0.003, 0, 0.000006], cover: 0.12, rays: 0.5, zenith: '#1a52a8', skyK: 8, grade: { contrast: 1.1, sat: 1.1, tint: '#fff6e6' } }),
    shadowC: [0, 0, 0], shadowR: 520, drift: 0.6, clear: 3, ao: 4, aoK: 0.9,
    path: [[-260, 40, -380, 0, 12, 0, 46], [-150, 22, -270, 0, 14, 0, 46], [-30, 12, -200, 20, 16, 0, 48], [120, 34, -180, 0, 20, 40, 50], [300, 100, -260, 0, 20, 0, 54]],
    build: function* (env) {
      const height = (x, z) => 2 + 2.5 * N.fbm(x * 0.01, z * 0.01, 3) + SH.sstep(450, 1500, z) * (60 + 300 * N.ridged(x * 0.0016 + 5, z * 0.0016 + 3, 5)) + SH.sstep(900, 1700, Math.abs(x)) * 200 * N.ridged(x * 0.0012, z * 0.0012, 4);
      const grav = H.rgb('#77726a'), gr = H.rgb('#63634f'), dk = H.rgb('#4c4842'), rock = H.rgb('#6f6a64'), pave = H.rgb('#66635f');
      yield* W.terrain(env, {
        size: 4000, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.4, 0.012, 1.1], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (Math.abs(x) < 150 && Math.abs(z) < 100) H.set(o, pave, 0.85 + 0.3 * N.vnoise(x * 0.2, z * 0.2));
          else { H.lerp3(o, grav, gr, SH.sstep(0.4, 0.7, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5)); H.lerp3(o, o, dk, SH.sstep(0.5, 0.8, N.vnoise(x * 0.021 + 3, z * 0.021)) * 0.6); H.lerp3(o, o, rock, SH.sstep(0.32, 0.62, sl)); H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(360, 450, h + 60 * N.fbm(x * 0.005, z * 0.005, 2))); const k = 0.74 + 0.5 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.32, 0.62, sl); o[4] = SH.sstep(360, 450, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)); o[5] = Math.abs(x) < 150 && Math.abs(z) < 100 ? 1 : 0;
        }
      });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 2000, top: 3400, scale: 6000, density: 0.007, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, wall = '#b09a78', W1 = '#8a2a1c', R1 = '#3a3a3c';
      K.wall([[-150, -100], [150, -100], [150, 100], [-150, 100], [-150, -100]], { w: 8, h: 11, col: wall, towerEvery: 1e9, step: 6 });
      for (const [x, z] of [[-150, -100], [150, -100], [150, 100], [-150, 100]]) { K.at(x, 0, z).box(19, 2.4, 19, 0, 0, 0, c('#9a8666'), M.brick).box(17, 15, 17, 0, 2.4, 0, c(wall), M.brick); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { K.box(1.0, 1.2, 0.7, -8 + (i + 0.5) * 1.6, 17.4, s * 8.15, c(wall), M.brick); K.box(0.7, 1.2, 1.0, s * 8.15, 17.4, -8 + (i + 0.5) * 1.6, c(wall), M.brick); } K.at(0, 17.4, 0).hall({ w: 9.5, d: 9.5, h: 3.6, roofH: 3, base: 0.3, cols: '#7a1f16', wall: W1, roof: R1 }).end().end(); }
      for (const s of [-1, 1]) { K.at(s * 78, 0, -106.5).box(12, 10, 5, 0, 0, 0, c(wall), M.brick); for (let i = 0; i < 7; i++) { K.box(1.0, 1.2, 0.7, -6 + (i + 0.5) * 12 / 7, 10, -2.15, c(wall), M.brick); K.box(0.7, 1.2, 1.0, s * 5.65, 10, -2.5 + (i + 0.5) * 5 / 7, c(wall), M.brick); } K.end(); }
      K.at(0, 0, -100, PI).gate({ w: 60, h: 14, d: 20, col: wall, wall: W1, roof: R1 }).end();
      K.at(0, 0, -100, PI).box(9.4, 2.7, 0.3, 0, 9.5, 10.3, c('#c9a23a'), M.gold).box(8.5, 1.8, 0.3, 0, 9.95, 10.45, c('#1c2a52'), M.plain).end();
      for (const s of [-1, 1]) { W.flags(env, { from: [s * 18, 22.6, -100], to: [s * 80, 12.4, -100], sag: 2.2, count: 30, size: 1.2, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.6 }); K.cyl(0.12, 0.16, 9, s * 36, 0, -114, c('#3a2a1c'), M.wood, 6); K.box(1.5, 4.4, 0.1, s * 36 + 0.85, 4.3, -114, c('#b8201a'), M.plain); }
      H.ribbon(K, Hf, [[-14, -420], [-6, -300], [0, -200], [0, -112]], { w: 7, h: 0.25, col: '#a8946e', mat: M.plaster, lift: 0.12, step: 6 });
      K.at(0, 0, -40, PI).gate({ w: 44, h: 11, d: 14, col: wall, wall: W1, roof: R1 }).end();
      K.at(0, 0, 24, PI).gate({ w: 36, h: 9, d: 12, col: wall, wall: W1, roof: R1 }).end();
      for (const s of [-1, 1]) { K.at(s * 96, 0, 60, PI / 2).hall({ w: 34, d: 12, h: 5, roofH: 3.6, base: 0.6, cols: '#7a1f16', wall: W1, roof: R1 }).end(); K.at(s * 70, 0, -20).hall({ w: 18, d: 12, h: 4.4, roofH: 3.2, base: 0.5, cols: '#7a1f16', wall: W1, roof: R1 }).end(); }
      for (let k = 0; k < 7; k++) { const x = -3 + 2.5 * Math.sin(k * 1.3), z = -172 + k * 7; camel(K, x, Hf(x, z) - 0.05, z, -PI / 2, 1.1, k % 2 ? '#b88a52' : '#a87a48'); }
      W.scatter(env, {
        geo: fl.poplar(), count: 70, bounds: [-80, -180, 80, -118], cells: 4, seed: 451,
        place: (x, z, r) => { if (Math.abs(x) < 40) return null; const h = Hf(x, z); return [x, h - 0.3, z, 7 + r() * 5, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(4, '#7a8a4a'), count: 320, bounds: [-170, -430, 170, -112], cells: 6, seed: 453, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (Math.abs(x + 14 * SH.sstep(-200, -420, z)) < 9 || N.vnoise(x * 0.03, z * 0.03) < 0.42) return null; return [x, h - 0.2, z, 1.4 + r() * 2.2, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      for (const [x, z, r] of [[-24, -152, 2.2], [15, -163, 1.6], [-31, -188, 2.6], [26, -141, 1.8], [44, -205, 3]]) K.rock({ x, y: Hf(x, z) + r * 0.25, z, r, sx: 1.3, sy: 0.7, sz: 1, seed: x, col: '#857c6e', rough: 0.4 });
      W.scatter(env, {
        geo: fl.bush(4, '#7a8a4a'), count: 5000, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 452, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h > 80 || Math.abs(x) < 190 && Math.abs(z) < 140 || H.slope(Hf, x, z, 4) > 0.8) return null; return [x, h - 0.2, z, 1.6 + r() * 2.6, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 1, count: 1600, box: [120, 30, 120], vel: [2.6, 0.1, 0.6], size: 0.08, swirl: 1.5, color: '#e8c890', opacity: 0.35, soft: 0.8, fixed: true });
      W.birds(env, { count: 10, center: [0, 120, 0], radius: 340, height: 50, speed: 0.08, size: 2 });
    }
  });
})();
