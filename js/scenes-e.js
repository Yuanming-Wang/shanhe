/* 山河 · 中国 — scenes E: 西北 (敦煌 / 张掖 / 喀纳斯 / 赛里木湖 / 火焰山 / 青海湖 / 茶卡 / 沙坡头 / 嘉峪关) */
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

  /* ============ 37 敦煌 · 鸣沙山 ============ */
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

  /* ============ 38 张掖 · 丹霞 ============ */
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

  /* ============ 39 喀纳斯 · 秋湖 ============ */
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
      const grass = H.rgb('#6a8a3a'), gold = H.rgb('#b8963a'), rock = H.rgb('#6f6a64'), bed = H.rgb('#2a6a5a');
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
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.4 || h > 520 || H.slope(Hf, x, z, 4) > 1.1) return null; const v = H.vary(r, k); return [x, h - 0.4, z, 10 + r() * 10, r() * 6.28, v[0] * tint[0], v[1] * tint[1], v[2] * tint[2], env.shadeAt(x, z)]; }
      });
      mk(fl.broadleaf(1, '#e0a82e'), 3600, 392, 0.16, [1.1, 1.05, 0.9]); mk(fl.broadleaf(2, '#c8742a'), 2000, 393, 0.16, [1.05, 1, 1]); mk(fl.conifer(8), 2600, 394, 0.16, [1, 1, 1]); mk(fl.pine(), 800, 395, 0.16, [1, 1, 1]);
      W.mist(env, { count: 16, bounds: [-1200, -500, 1200, 500], y: 16, jitter: 14, size: [90, 180], opacity: 0.18, drift: [1, 0.3] });
      W.particles(env, { kind: 2, count: 700, box: [160, 40, 160], vel: [0.5, -0.6, 0.2], size: 0.24, swirl: 1.6, color: '#e0a030', opacity: 0.8, soft: 0.5, fixed: true });
      W.birds(env, { count: 12, center: [0, 60, 0], radius: 320, height: 30, speed: 0.09, size: 1.8 });
    }
  });

  /* ============ 40 赛里木湖 ============ */
  SH.scn({
    id: 'sailimu', name: '赛里木湖', sub: '大西洋最后一滴眼泪', region: '新疆 · 博尔塔拉', lat: 44.6, lon: 81.18,
    poem: '大西洋的最后一滴眼泪', prose: '雪山环抱的高山湖泊，蓝得近乎透明。湖畔的草原开满野花，蒙古包升起炊烟，天鹅在浅水里游弋。',
    atmo: A('noon', { sun: [50, 56], fog: [0.00004, 0.002, 0, 0.000005], cover: 0.25, zenith: '#1a52a8', skyK: 9, grade: { contrast: 1.08, sat: 1.18, tint: '#f6faff' } }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 3, ao: 3,
    path: [[-380, 70, 420, 0, 140, -1300, 46], [-160, 44, 240, 40, 150, -1300, 46], [20, 30, 130, 100, 160, -1300, 48], [200, 36, 150, 200, 170, -1300, 50], [420, 90, 320, 0, 140, -1300, 54]],
    build: function* (env) {
      const sh = x => 60 * Math.sin(x * 0.0025);
      const height = (x, z) => { const s = z - sh(x); return (s < 0 ? -6 - 30 * SH.sstep(0, -500, s) : 2.5 + 6 * N.fbm(x * 0.004, z * 0.004, 3) * SH.sstep(10, 80, s) + SH.sstep(300, 1100, s) * 170 * N.ridged(x * 0.0012, z * 0.0012, 4)) + SH.sstep(-650, -2000, s) * (360 + 520 * N.ridged(x * 0.0011 + 6, z * 0.0011 + 2, 5)); };
      const grass = H.rgb('#5f8f38'), g2 = H.rgb('#86a44a'), rock = H.rgb('#6f6a64'), bed = H.rgb('#2a7a8a'), peb = H.rgb('#b8b0a0');
      yield* W.terrain(env, {
        size: 4600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.01, 1.3], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 2.2) H.set(o, peb, 0.85 + 0.3 * N.vnoise(x * 0.3, z * 0.3));
          else { H.lerp3(o, grass, g2, SH.sstep(0.35, 0.65, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5)); H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl)); H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(560, 660, h + 60 * N.fbm(x * 0.005, z * 0.005, 2))); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.5, 0.85, sl); o[4] = SH.sstep(560, 660, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)); o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#1a6aa8', absorb: [0.36, 0.07, 0.03], scale: 1 / 34, chop: 0.14, flow: 0.01, glint: 1.3 });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 1900, top: 3400, scale: 6000, density: 0.008, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(401);
      for (let k = 0; k < 7; k++) { const x = -300 + rnd() * 640, z = sh(x) + 70 + rnd() * 130, y = Hf(x, z); if (y < 2.6) continue; K.at(x, y - 0.15, z, rnd() * 6.28).yurt({ r: 3.6, h: 2.6, col: '#f0ece0' }).end(); if (k % 2) { K.cyl(0.08, 0.1, 6, x + 8, y, z, c('#6a4e36'), M.wood, 5); W.flags(env, { from: [x + 8, y + 6, z], to: [x + 22, Hf(x + 22, z) + 5, z + 4], sag: 1.5, count: 20, size: 0.9, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.7 }); } }
      W.scatter(env, {
        geo: fl.grass(7, '#8ab03c'), count: 9000, bounds: [-800, 10, 800, 500], cells: 10, seed: 402, cast: false, mat: { sway: 0.22, trans: 0.4 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 2.4 || h > 70 || H.slope(Hf, x, z, 3) > 0.6) return null; const t = r(); return [x, h - 0.05, z, 1.2 + r() * 1.2, r() * 6.28, t < 0.2 ? 1.5 : t < 0.4 ? 1.2 : 1, t < 0.2 ? 0.8 : 1, t < 0.2 ? 1.8 : t < 0.4 ? 0.5 : 1, 1]; }
      });
      W.birds(env, { count: 14, center: [0, 8, -60], radius: 220, height: 6, speed: 0.05, size: 1.5, color: '#ffffff' });
    }
  });

  /* ============ 41 火焰山 ============ */
  SH.scn({
    id: 'huoyanshan', name: '火焰山', sub: '赤壁', region: '新疆 · 吐鲁番', lat: 42.95, lon: 89.19,
    poem: '八百里火焰，寸草不生', prose: '吐鲁番盆地的红色砂岩被风刻出无数道冲沟。正午的太阳把山体烤得发烫，空气在热浪里扭曲，葡萄沟的绿荫是唯一的清凉。',
    atmo: A('noon', { sun: [40, 58], fog: [0.00005, 0.003, 0, 0.00001], cover: 0.08, exposure: 0.98, rays: 0.2, skyK: 9, zenith: '#1c58b0', grade: { contrast: 1.1, sat: 1.08, tint: '#fff2dc' } }),
    shadowC: [0, 100, 0], shadowR: 800, drift: 0.7, clear: 8, ao: 4, aoK: 0.8,
    path: [[-440, 140, 420, 0, 60, 0, 46], [-220, 90, 220, 0, 70, -40, 46], [0, 60, 130, 60, 80, -80, 48], [220, 90, 40, 200, 70, -160, 50], [440, 180, 160, 0, 60, 0, 54]],
    build: function* (env) {
      const height = (x, z) => {
        const r = N.ridged(x * 0.002 + 4, z * 0.002 + 1, 6), e = N.erode(x * 0.0045, z * 0.0045, 6);
        return 18 + 250 * Math.pow(r, 1.3) * (0.5 + 0.6 * e) + 8 * N.fbm(x * 0.006, z * 0.006, 3) - 24 * SH.sstep(60, 20, Math.abs(x - 40 * Math.sin(z * 0.004)));
      };
      const r1 = H.rgb('#b0563a'), r2 = H.rgb('#c98a4e'), r3 = H.rgb('#7e3a26'), gr = H.rgb('#5a7a3a'), sand = H.rgb('#c8a868');
      yield* W.terrain(env, {
        size: 2600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 1, 0.014, 1.5], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const v = Math.abs(x - 40 * Math.sin(z * 0.004)), b = h * 0.05 + 2 * N.fbm(x * 0.004, z * 0.004, 3);
          H.lerp3(o, r1, r2, SH.sstep(0.3, 0.7, b - Math.floor(b))); H.lerp3(o, o, r3, SH.sstep(0.55, 0.9, sl) * 0.8); H.lerp3(o, o, sand, SH.sstep(40, 8, h) * 0.8);
          if (v < 40 && h < 14) H.lerp3(o, o, gr, SH.sstep(40, 18, v) * 0.7);
          const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 1; o[4] = 0; o[5] = 0;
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

  /* ============ 42 青海湖 · 油菜花 ============ */
  SH.scn({
    id: 'qinghaihu', name: '青海湖', sub: '油菜花', region: '青海 · 海北', lat: 36.89, lon: 100.18,
    poem: '高原蓝宝石，金色花海', prose: '七月的青海湖，湖水蓝得像天空的倒影。湖岸的油菜花从脚下一直铺到天边，远处是祁连山的雪峰。',
    atmo: A('noon', { sun: [55, 56], fog: [0.00004, 0.002, 0, 0.000005], cover: 0.25, zenith: '#1a52a8', skyK: 9, grade: { contrast: 1.08, sat: 1.16, tint: '#fffbee' } }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 3, ao: 3,
    path: [[-380, 60, 380, -100, 90, -900, 46], [-160, 36, 220, -120, 100, -900, 46], [20, 24, 130, -140, 110, -900, 48], [200, 30, 150, -160, 120, -900, 50], [420, 80, 300, -100, 90, -900, 54]],
    build: function* (env) {
      const sh = x => 50 * Math.sin(x * 0.002);
      const height = (x, z) => {
        const s = z - sh(x), lake = -6 - 40 * SH.sstep(0, -600, s) + 24 * Math.exp(-Math.pow(Math.hypot(x + 200, z + 520) / 70, 2));
        return (s < 0 ? lake : 2.3 + 1.4 * N.fbm(x * 0.02, z * 0.02, 2) * SH.sstep(6, 40, s) + SH.sstep(400, 1400, s) * 240 * N.ridged(x * 0.0012, z * 0.0012, 4)) + SH.sstep(-1000, -2100, s) * (380 + 520 * N.ridged(x * 0.0011 + 2, z * 0.0011 + 9, 5));
      };
      const yel = H.rgb('#c9a52a'), gr = H.rgb('#5a8a34'), rock = H.rgb('#6f6a64'), bed = H.rgb('#2a7a8a'), sand = H.rgb('#b8b08a');
      yield* W.terrain(env, {
        size: 4800, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.5, 0.01, 1.2], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 1.8) H.set(o, sand, 0.85 + 0.3 * N.vnoise(x * 0.3, z * 0.3));
          else {
            const strip = (x * 0.011 + 0.25 * Math.sin(z * 0.004)) % 1, f = strip < 0 ? strip + 1 : strip;
            H.lerp3(o, gr, yel, SH.sstep(0.42, 0.5, f) * SH.sstep(0.98, 0.9, f) * SH.sstep(0.15, 0.3, sl) * SH.sstep(260, 200, h) + 0);
            H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl)); H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(560, 660, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)));
            const k = 0.82 + 0.36 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k;
          }
          o[3] = SH.sstep(0.5, 0.85, sl); o[4] = SH.sstep(560, 660, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)); o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#1a5aa0', absorb: [0.38, 0.08, 0.03], scale: 1 / 36, chop: 0.16, flow: 0.01, glint: 1.3 });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 2000, top: 3500, scale: 6500, density: 0.008, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(421);
      for (let k = 0; k < 5; k++) { const x = -260 + k * 120 + rnd() * 30, z = sh(x) + 120 + rnd() * 30; K.at(x, Hf(x, z) - 0.15, z, rnd() * 6.28).yurt({ r: 3.4, h: 2.5, col: '#f0ece0' }).end(); }
      H.ribbon(K, Hf, [[-320, sh(-320) + 18], [-160, sh(-160) + 16], [0, sh(0) + 16], [160, sh(160) + 16], [320, sh(320) + 18]], { w: 4, h: 0.3, col: '#8a867c', lift: 0.15, step: 8, rail: false });
      W.scatter(env, {
        geo: fl.grass(7, '#d8c030'), count: 9000, bounds: [-700, 6, 700, 240], cells: 10, seed: 422, cast: false, mat: { sway: 0.22, trans: 0.4 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.9 || h > 12) return null; const strip = (x * 0.011 + 0.25 * Math.sin(z * 0.004)) % 1, f = strip < 0 ? strip + 1 : strip; if (f < 0.46 || f > 0.94) return null; return [x, h - 0.05, z, 1.3 + r() * 0.9, r() * 6.28, ...H.vary(r, 0.12), 1]; }
      });
      W.birds(env, { count: 22, center: [-100, 30, -200], radius: 320, height: 20, speed: 0.1, size: 1.7 });
    }
  });

  /* ============ 43 茶卡盐湖 ============ */
  SH.scn({
    id: 'chakayan', name: '茶卡', sub: '盐湖', region: '青海 · 海西', lat: 36.76, lon: 99.08,
    poem: '天空之镜', prose: '浅浅的卤水铺在白色盐壳上，把整片天空和云朵一起装进湖里。人在其中，分不清哪一半是天，哪一半是地。',
    atmo: A('noon', { sun: [30, 58], fog: [0.00004, 0.002, 0, 0.000005], cover: 0.3, zenith: '#1650b0', skyK: 9, exposure: 0.92, grade: { contrast: 1.06, sat: 1.14, tint: '#f8fbff' } }),
    shadowC: [0, 0, 0], shadowR: 500, drift: 0.6, clear: 2.5, ao: 3,
    path: [[-420, 40, 300, 0, 20, -600, 46], [-200, 14, 160, 0, 16, -600, 46], [0, 5, 60, 0, 12, -600, 48], [200, 12, 20, 100, 14, -600, 50], [420, 50, 160, 0, 20, -600, 54]],
    build: function* (env) {
      const height = (x, z) => -0.3 + 0.45 * N.fbm(x * 0.02, z * 0.02, 2) + SH.sstep(1000, 2100, Math.hypot(x, z)) * (120 + 300 * N.ridged(x * 0.0011 + 3, z * 0.0011 + 5, 5));
      const salt = H.rgb('#eef0f2'), rock = H.rgb('#8a7a68'), sand = H.rgb('#b8a888');
      yield* W.terrain(env, {
        size: 4800, res: 384, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.3, 0.03, 0.8], shadowSteps: 48,
        paint: (x, z, h, sl, nx, ny, nz, o) => { H.set(o, salt, 0.9 + 0.2 * N.vnoise(x * 0.2, z * 0.2)); H.lerp3(o, o, sand, SH.sstep(1.5, 30, h)); H.lerp3(o, o, rock, SH.sstep(0.3, 0.7, sl)); o[3] = SH.sstep(0.4, 0.8, sl); o[4] = 0; o[5] = 0; }
      });
      W.water(env, { level: 0, color: '#cfe0ea', absorb: [0.04, 0.02, 0.01], scale: 1 / 50, chop: 0.035, flow: 0.004, glint: 1.0 });
      W.sky(env, { cirrus: 0.35 });
      W.clouds(env, { base: 1500, top: 3000, scale: 5200, density: 0.014, fog: 0.00002, bright: 1.2, cover: 0.34 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(431);
      for (let x = -900; x <= 900; x += 3) { K.box(3, 0.16, 2.6, x, 0.05, 34, c('#6a5a48'), M.wood); }
      for (const z of [32.8, 35.2]) K.box(1800, 0.14, 0.14, 0, 0.2, z, c('#5a5e62'), M.plain);
      K.at(-140, 0.3, 34).box(16, 3.2, 3, 0, 0, 0, c('#b8322a'), M.plain).box(5, 2.6, 2.8, -11, 0, 0, c('#b8322a'), M.plain).box(3, 2.2, 2.8, 10, 0, 0, c('#d8d0c0'), M.plain).box(16.4, 0.4, 3.3, 0, 3.2, 0, c('#3a3a3c'), M.plain).box(4, 0.8, 0.1, -4, 1.6, 1.55, c('#9ad8ff'), M.win).box(4, 0.8, 0.1, 4, 1.6, 1.55, c('#9ad8ff'), M.win).end();
      for (let k = 0; k < 46; k++) { const x = -700 + rnd() * 1400, z = -600 + rnd() * 1100; if (Math.abs(z - 34) < 8) continue; K.add(SH.prim.cylGeo(0.12, 1.6 + rnd() * 1.6, 1.2 + rnd() * 1.2, 10), white, M.plaster, X(x, 0, z)); }
      for (let k = 0; k < 6; k++) { const x = -80 + k * 32, z = -30 - (k % 2) * 12; K.cyl(0.06, 0.08, 4.5, x, 0, z, c('#6a4e36'), M.wood, 5); K.box(0.5, 0.4, 0.5, x, 4.5, z, c('#d84a3a'), M.lamp); }
      W.birds(env, { count: 10, center: [0, 60, -200], radius: 300, height: 30, speed: 0.08, size: 1.8 });
    }
  });

  /* ============ 44 沙坡头 ============ */
  SH.scn({
    id: 'shapotou', name: '沙坡头', sub: '黄河与沙漠', region: '宁夏 · 中卫', lat: 37.46, lon: 105.0,
    poem: '大漠孤烟直，长河落日圆', prose: '腾格里沙漠的边缘，黄河在这里拐出一道弯。沙坡上铺满草方格，稻草把流沙钉住，羊皮筏子顺流而下。',
    atmo: A('afternoon', { sun: [232, 22], fog: [0.00006, 0.003, 0, 0.00001], cover: 0.18, rays: 0.6, skyK: 8, zenith: '#1f5cb4', grade: { contrast: 1.1, sat: 1.12, tint: '#fff2dc' } }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 6, ao: 4, aoK: 0.8,
    path: [[-460, 120, 420, 0, 0, 60, 46], [-240, 60, 260, 0, 0, 80, 46], [0, 24, 150, 60, 0, 100, 48], [220, 40, 120, 200, 10, 160, 50], [460, 120, 240, 0, 0, 60, 54]],
    build: function* (env) {
      const zc = x => 160 * Math.sin(x * 0.0018);
      const height = (x, z) => {
        const d = z - zc(x), ad = Math.abs(d);
        if (ad < 70) return -3 - 6 * SH.sstep(60, 30, ad) + 0.4 * N.fbm(x * 0.03, z * 0.03, 2);
        const dune = 100 * Math.pow(N.ridged(x * 0.002, z * 0.002 + 3, 4), 1.1) * SH.sstep(70, 230, d) + 2.4;
        return d > 0 ? dune + 4 * N.fbm(x * 0.01, z * 0.01, 3) * SH.sstep(80, 200, d) : 2 + SH.sstep(-70, -320, d) * (30 * N.ridged(x * 0.002, z * 0.002, 4) + 14) + SH.sstep(-600, -1500, d) * 520 * N.ridged(x * 0.0011, z * 0.0011, 5);
      };
      const s1 = H.rgb('#d0a860'), s2 = H.rgb('#b88a44'), grav = H.rgb('#a89878'), mud = H.rgb('#7a6a4a'), bed = H.rgb('#6a5a34'), straw = H.rgb('#6a5a34');
      yield* W.terrain(env, {
        size: 3000, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0.8, 0, 0.02, 1.2], shadowSteps: 56,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const d = z - zc(x);
          if (h < 0.3) H.set(o, bed, 0.85 + 0.3 * N.vnoise(x * 0.08, z * 0.08));
          else if (d > 0) {
            H.lerp3(o, s1, s2, SH.sstep(0.25, 0.7, sl));
            if (d < 260 && h < 46) { const gx = Math.abs(((x / 3) % 1 + 1) % 1 - 0.5), gz = Math.abs(((z / 3) % 1 + 1) % 1 - 0.5), ln = Math.max(gx, gz); H.lerp3(o, o, straw, SH.sstep(0.44, 0.49, ln) * SH.sstep(260, 200, d)); }
          } else { H.lerp3(o, grav, mud, SH.sstep(0.4, 0.7, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5)); if (h < 2.2) H.lerp3(o, mud, o, 0.5); }
          const k = 0.84 + 0.32 * N.fbm(x * 0.02, z * 0.02, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 0; o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#6f7a44', absorb: [0.3, 0.4, 0.7], scale: 1 / 26, chop: 0.22, flow: 0.05, foam: 0.4, glint: 1.4 });
      W.sky(env, { cirrus: 0.3, sunSize: 1.1, diskGain: 70 });
      W.clouds(env, { base: 2000, top: 3400, scale: 6000, density: 0.007, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt;
      for (let k = 0; k < 6; k++) { const t = k / 5, x = -200 + t * 300, z = zc(x) + 84 + 30 * t; camel(K, x, Hf(x, z) - 0.05, z, 0.2, 1.1, k % 2 ? '#b88a52' : '#a87a48'); }
      const b1 = W.boat(env, { len: 6, beam: 2.4, awning: '#8a6a3a', col: '#b89a5a', lamp: '#ff8a3a' }), b2 = W.boat(env, { len: 6, beam: 2.4, awning: '#8a6a3a', col: '#b89a5a' });
      env.onUpdate(t => { const x1 = -380 + ((t * 2) % 500), x2 = 260 - ((t * 1.6 + 200) % 500); b1.position.set(x1, 0.04 * Math.sin(t * 1.3), zc(x1) - 14); b1.rotation.y = Math.atan2(zc(x1 + 5) - zc(x1 - 5), 10); b2.position.set(x2, 0.04 * Math.sin(t * 1.1), zc(x2) + 16); b2.rotation.y = Math.atan2(zc(x2 - 5) - zc(x2 + 5), -10); });
      env.def.path = [P(Hf, -460, 420, 70, 0, 0, 60, 46), P(Hf, -240, 260, 44, 0, 0, 80, 46), P(Hf, 0, 150, 26, 60, 0, 100, 48), P(Hf, 220, 120, 36, 200, 10, 160, 50), P(Hf, 460, 240, 80, 0, 0, 60, 54)];
      W.scatter(env, {
        geo: fl.bush(4, '#7a8a4a'), count: 1200, bounds: [-1300, -1400, 1300, -40], cells: 10, seed: 442, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1 || h > 70 || H.slope(Hf, x, z, 4) > 0.8) return null; return [x, h - 0.2, z, 1.6 + r() * 2.6, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 1, count: 1600, box: [120, 30, 120], vel: [3, 0.1, 0.8], size: 0.09, swirl: 1.5, color: '#e8c890', opacity: 0.4, soft: 0.8, fixed: true });
      W.birds(env, { count: 10, center: [0, 140, 0], radius: 340, height: 50, speed: 0.08, size: 2 });
    }
  });

  /* ============ 45 嘉峪关 ============ */
  SH.scn({
    id: 'jiayuguan', name: '嘉峪关', sub: '天下第一雄关', region: '甘肃 · 嘉峪关', lat: 39.8, lon: 98.22,
    poem: '天下第一雄关，祁连雪峰在望', prose: '戈壁滩上的夯土城墙围成一座关城，三座城楼沿中轴排开。关外是连绵的祁连雪山，驼队从城门下缓缓走过。',
    atmo: A('morning', { sun: [130, 26], fog: [0.00005, 0.003, 0, 0.000006], cover: 0.12, rays: 0.5, zenith: '#1a52a8', skyK: 8, grade: { contrast: 1.1, sat: 1.1, tint: '#fff6e6' } }),
    shadowC: [0, 0, 0], shadowR: 520, drift: 0.6, clear: 3, ao: 4, aoK: 0.9,
    path: [[-260, 40, -380, 0, 12, 0, 46], [-150, 22, -270, 0, 14, 0, 46], [-30, 12, -200, 20, 16, 0, 48], [120, 34, -180, 0, 20, 40, 50], [300, 100, -260, 0, 20, 0, 54]],
    build: function* (env) {
      const height = (x, z) => 2 + 2.5 * N.fbm(x * 0.01, z * 0.01, 3) + SH.sstep(600, 1800, -z) * (420 + 620 * N.ridged(x * 0.0011 + 5, z * 0.0011 + 3, 5)) + SH.sstep(900, 1700, Math.abs(x)) * 200 * N.ridged(x * 0.0012, z * 0.0012, 4);
      const grav = H.rgb('#a89878'), gr = H.rgb('#8a8a5a'), rock = H.rgb('#6f6a64'), pave = H.rgb('#8a8478');
      yield* W.terrain(env, {
        size: 4000, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.4, 0.012, 1.1], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (Math.abs(x) < 150 && Math.abs(z) < 100) H.set(o, pave, 0.85 + 0.3 * N.vnoise(x * 0.2, z * 0.2));
          else { H.lerp3(o, grav, gr, SH.sstep(0.4, 0.7, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5)); H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl)); H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(560, 680, h + 60 * N.fbm(x * 0.005, z * 0.005, 2))); const k = 0.82 + 0.36 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.5, 0.85, sl); o[4] = SH.sstep(560, 680, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)); o[5] = Math.abs(x) < 150 && Math.abs(z) < 100 ? 1 : 0;
        }
      });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 2000, top: 3400, scale: 6000, density: 0.007, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, wall = '#b09a78', W1 = '#8a2a1c', R1 = '#3a3a3c';
      K.wall([[-150, -100], [150, -100], [150, 100], [-150, 100], [-150, -100]], { w: 8, h: 11, col: wall, towerEvery: 1e9, step: 6 });
      for (const [x, z] of [[-150, -100], [150, -100], [150, 100], [-150, 100]]) K.at(x, 0, z).tower({ style: 'taper', w: 16, d: 16, h: 15, col: wall, crown: '' }).end();
      K.at(0, 0, -100, PI).gate({ w: 60, h: 14, d: 20, col: wall, wall: W1, roof: R1 }).end();
      K.at(0, 0, -40, PI).gate({ w: 44, h: 11, d: 14, col: wall, wall: W1, roof: R1 }).end();
      K.at(0, 0, 24, PI).gate({ w: 36, h: 9, d: 12, col: wall, wall: W1, roof: R1 }).end();
      for (const s of [-1, 1]) { K.at(s * 96, 0, 60, PI / 2).hall({ w: 34, d: 12, h: 5, roofH: 3.6, base: 0.6, cols: '#7a1f16', wall: W1, roof: R1 }).end(); K.at(s * 70, 0, -20).hall({ w: 18, d: 12, h: 4.4, roofH: 3.2, base: 0.5, cols: '#7a1f16', wall: W1, roof: R1 }).end(); }
      for (let k = 0; k < 7; k++) { const t = k / 6, x = -60 + t * 150, z = -200 - 50 * Math.sin(t * 2.2); camel(K, x, Hf(x, z) - 0.05, z, 0.5, 1.1, k % 2 ? '#b88a52' : '#a87a48'); }
      W.scatter(env, {
        geo: fl.bush(4, '#7a8a4a'), count: 1500, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 452, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h > 80 || Math.abs(x) < 190 && Math.abs(z) < 140 || H.slope(Hf, x, z, 4) > 0.8) return null; return [x, h - 0.2, z, 1.6 + r() * 2.6, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 1, count: 1600, box: [120, 30, 120], vel: [2.6, 0.1, 0.6], size: 0.08, swirl: 1.5, color: '#e8c890', opacity: 0.35, soft: 0.8, fixed: true });
      W.birds(env, { count: 10, center: [0, 120, 0], radius: 340, height: 50, speed: 0.08, size: 2 });
    }
  });
})();
