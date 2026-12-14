/* 山河 · 中国 — scenes D: 西南 (九寨沟 / 稻城亚丁 / 色达 / 重庆 / 峨眉 / 丽江 / 洱海 / 布达拉宫 / 珠峰 / 纳木错) */
(function () {
  'use strict';
  const SH = window.SH, W = SH.W, N = SH.n, fl = SH.fl, c = SH.c, X = SH.xf, M = SH.M, A = SH.atmo, PI = Math.PI, H = SH.h, white = new THREE.Color(1, 1, 1);
  const P = (Hf, x, z, dy, tx, ty, tz, fov) => [x, Hf(x, z) + dy, z, tx, ty, tz, fov];
  /* ============ 27 九寨沟 ============ */
  SH.scn({
    id: 'jiuzhaigou', name: '九寨沟', sub: '彩池', region: '四川 · 阿坝', lat: 33.26, lon: 103.92,    poem: '九寨归来不看水', prose: '钙华堤埂把山溪拦成一串翡翠。湖水蓝得发亮，岸边的彩林红黄交错，远处雪峰倒映在五花海里。',    atmo: A('morning', {
 skyK: 7, sun: [158, 26], fog: [0.00012, 0.004, 0, 0.000012], cover: 0.3, rays: 0.6, grade: {
 contrast: 1.08, sat: 1.16, tint: '#f6f8ee' }
 }
),    shadowC: [0, 0, 0], shadowR: 620, drift: 0.6, clear: 2.6, ao: 4,    path: [[320, 14, 30, -60, 18, 0, 46], [160, 9, 10, -60, 20, -6, 46], [40, 12, 16, -80, 22, 0, 48], [-150, 60, 40, -260, 26, -10, 50], [-420, 150, 120, 0, 10, 0, 54]],    build: function* (env) {
      const zc = x => 50 * Math.sin(x * 0.004), up = x => 30 * (1 - SH.sstep(-56, -44, x));
      const height = (x, z) => {
        const d = Math.abs(z - zc(x)), f = up(x) + 0.5 - 3.5 * SH.sstep(46, 34, d);
        return f + 460 * Math.pow(SH.sstep(40, 430, d), 1.3) * (0.55 + 0.7 * N.ridged(x * 0.0013 + 2, z * 0.0013 + 7, 5)) + 1.2 * N.fbm(x * 0.02, z * 0.02, 2);
      }
;
      const tra = H.rgb('#c9c2a2'), g1 = H.rgb('#3f6b2c'), y1 = H.rgb('#c8a23a'), o1 = H.rgb('#c8742a'), r1 = H.rgb('#a8482a'), rock = H.rgb('#7d766a'), bed = H.rgb('#3a8a80');
      yield* W.terrain(env, {
        size: 2000, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.012, 1.3], shadowSteps: 48,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const lv = up(x) + 0.25;
          if (h < lv) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < lv + 2.5) H.set(o, tra, 0.85 + 0.3 * N.vnoise(x * 0.15, z * 0.15));
          else {
            const f = N.fbm(x * 0.008, z * 0.008, 3) * 0.5 + 0.5, f2 = N.vnoise(x * 0.021, z * 0.021);
            H.lerp3(o, g1, y1, SH.sstep(0.3, 0.5, f));
 H.lerp3(o, o, o1, SH.sstep(0.45, 0.7, f2));
 H.lerp3(o, o, r1, SH.sstep(0.7, 0.9, f2) * 0.8);
            H.lerp3(o, o, rock, SH.sstep(0.55, 0.9, sl));
 H.lerp3(o, o, [0.88, 0.92, 0.96], SH.sstep(430, 520, h + 60 * N.fbm(x * 0.006, z * 0.006, 2)));
            const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
          }
          o[3] = SH.sstep(0.5, 0.85, sl);
 o[4] = SH.sstep(430, 520, h + 60 * N.fbm(x * 0.006, z * 0.006, 2));
 o[5] = 0;
        }
      }
);
      W.water(env, {
 level: 30, size: 900, cx: -506, color: '#1f9a8a', absorb: [0.3, 0.07, 0.1], scale: 1 / 22, chop: 0.08, flow: 0.02 }
);
      W.water(env, {
 level: 0, size: 900, cx: 406, color: '#2a8a9a', absorb: [0.3, 0.08, 0.08], scale: 1 / 22, chop: 0.1, flow: 0.03 }
);
      W.sky(env, {
 cirrus: 0.35 }
);
      W.clouds(env, {
 base: 1500, top: 3000, scale: 5000, density: 0.01, fog: 0.00003 }
);
      W.fall(env, {
 a: [-50, zc(-50) - 34], b: [-50, zc(-50) + 34], top: 30.2, bottom: -0.4, run: 9, dx: 1, dz: 0, color: '#d8ecf0', foam: '#ffffff', repeat: 9, flow: 0.7, wide: 1.05, opacity: 0.9, soft: 3 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(271);
      K.at(40, Hf(40, zc(40) + 52) - 0.3, zc(40) + 52).pavilion({
 r: 2.6, h: 3.2, roofH: 2.6 }
).end();
      H.ribbon(K, Hf, [[40, zc(40) + 46], [70, zc(70) + 50], [110, zc(110) + 58]], {
 w: 2.4, h: 0.3, col: '#9a8a70', mat: M.wood, lift: 0.15, step: 3, rail: true }
);
      const mk = (geo, count, seed, k) => W.scatter(env, {
        geo, count, bounds: [-950, -950, 950, 950], cells: 10, seed,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < up(x) + 1.2 || h > 420 || H.slope(Hf, x, z, 4) > 1.1) return null;
 return [x, h - 0.4, z, 8 + r() * 9, r() * 6.28, ...H.vary(r, k), env.shadeAt(x, z)];
 }
      }
);
      mk(fl.broadleaf(1, '#a8482a'), 900, 272, 0.2);
 mk(fl.broadleaf(2, '#c8a23a'), 900, 273, 0.2);
 mk(fl.broadleaf(3, '#c8742a'), 800, 274, 0.2);
      mk(fl.broadleaf(4, '#3f6b2c'), 1100, 275, 0.2);
 mk(fl.conifer(5), 900, 276, 0.18);
      W.mist(env, {
 count: 26, bounds: [-500, -200, 500, 200], y: 30, jitter: 22, size: [50, 110], opacity: 0.22, drift: [1, 0.3] }
);
      W.particles(env, {
 kind: 2, count: 900, box: [160, 40, 160], vel: [0.5, -0.5, 0.2], size: 0.22, swirl: 1.6, color: '#d8902a', opacity: 0.8, soft: 0.5, fixed: true }
);
      W.birds(env, {
 count: 12, center: [0, 60, 0], radius: 260, height: 30, speed: 0.1, size: 1.6 }
);
    }
  }
);
  /* ============ 28 稻城亚丁 ============ */
  SH.scn({
    id: 'daocheng', name: '稻城亚丁', sub: '三神山', region: '四川 · 甘孜', lat: 28.46, lon: 100.3,    poem: '蓝色星球上的最后一片净土', prose: '仙乃日、央迈勇、夏诺多吉三座雪峰终年不化。牛奶海像一枚蓝宝石嵌在草甸尽头，经幡在风里猎猎作响。',    atmo: A('morning', {
 skyK: 9, sun: [92, 26], fog: [0.00006, 0.002, 0, 0.000008], cover: 0.25, rays: 0.5, zenith: '#1a52a8', grade: {
 contrast: 1.1, sat: 1.14, tint: '#f4f8ff' }
 }
),    shadowC: [0, 0, -300], shadowR: 1100, drift: 0.8, clear: 6, ao: 4, aoK: 0.8,    path: [[620, 130, 900, 0, 520, -900, 44], [320, 70, 700, 0, 560, -900, 44], [80, 60, 480, 0, 600, -900, 46], [-140, 100, 300, 0, 620, -920, 48], [-420, 220, 200, 0, 520, -900, 54]],    build: function* (env) {
      const peaks = [[0, -1000, 1250, 620], [-760, -820, 980, 560], [780, -900, 1080, 580]];
      const height = (x, z) => {
        let h = 18 + 10 * N.fbm(x * 0.002, z * 0.002, 4) + 4 * N.fbm(x * 0.012, z * 0.012, 3);
        for (const p of peaks) h += p[2] * Math.exp(-Math.pow(Math.hypot(x - p[0], z - p[1]) / p[3], 1.45)) * (0.72 + 0.5 * N.ridged(x * 0.0019 + p[0], z * 0.0019, 6));
        h -= 30 * SH.sstep(150, 60, Math.hypot(x, z + 420));
        return h + SH.sstep(900, 1700, Math.hypot(x, z)) * 220 * N.ridged(x * 0.001, z * 0.001, 4) - 2.5;
      }
;
      const mea = H.rgb('#7d9440'), mea2 = H.rgb('#a39a52'), rock = H.rgb('#6f6a64'), scree = H.rgb('#8a8680');
      yield* W.terrain(env, {
        size: 3800, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.7, 0.008, 1.5], shadowSteps: 64,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          H.lerp3(o, mea, mea2, SH.sstep(0.35, 0.65, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5));
 H.lerp3(o, o, scree, SH.sstep(160, 300, h));
 H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl));
          H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(330, 420, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)) * SH.sstep(1.6, 0.9, sl));
          const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
          o[3] = SH.sstep(0.5, 0.85, sl);
 o[4] = SH.sstep(330, 420, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)) * SH.sstep(1.6, 0.9, sl);
 o[5] = 0;
        }
      }
);
      W.water(env, {
 level: -1, color: '#1f7ab0', absorb: [0.34, 0.08, 0.04], scale: 1 / 26, chop: 0.1, flow: 0.01 }
);
      W.sky(env, {
 cirrus: 0.3 }
);
      W.clouds(env, {
 base: 1700, top: 3200, scale: 6000, density: 0.009, fog: 0.00002 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(281), lk = Hf(0, -420);
      for (let k = 0;
 k < 3;
 k++) {
 const a = 0.5 + k * 1.1, x = 150 * Math.cos(a), z = -420 + 150 * Math.sin(a), y = Hf(x, z);
 K.cyl(0.07, 0.09, 5, x, y, z, c('#6a4e36'), M.wood, 5);
 W.flags(env, {
 from: [x, y + 5, z], to: [x + 14 * Math.cos(a + 2), y + 1.2, z + 14 * Math.sin(a + 2)], sag: 1, count: 18, size: 0.9, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.7 }
);
 }
      for (const [x, z, r] of [[-150, -470, 5], [120, -330, 4], [-60, -300, 3], [190, -480, 6]]) K.rock({
 x, y: Hf(x, z) + r * 0.2, z, r, sx: 1.3, sy: 0.8, sz: 1, seed: x, col: '#8a8680', rough: 0.4 }
);
      for (let k = 0;
 k < 5;
 k++) {
 const x = 60 + rnd() * 180, z = 40 + rnd() * 160;
 K.at(x, Hf(x, z) - 0.15, z, rnd() * 6.28).yurt({
 r: 3.2, h: 2.4, col: '#d8d2c4' }
).end();
 }
      W.scatter(env, {
        geo: fl.conifer(5), count: 900, bounds: [-900, -300, 900, 900], cells: 9, seed: 282,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h > 150 || h < 0.4 || H.slope(Hf, x, z, 4) > 0.8) return null;
 return [x, h - 0.4, z, 7 + r() * 8, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)];
 }
      }
);
      W.scatter(env, {
        geo: fl.grass(7, '#8aa83c'), count: 7000, bounds: [-520, -300, 520, 520], cells: 10, seed: 283, cast: false, mat: {
 sway: 0.2, trans: 0.4 }
,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h > 90 || h < 0.2 || H.slope(Hf, x, z, 3) > 0.5) return null;
 return [x, h - 0.05, z, 1.3 + r() * 1.3, r() * 6.28, ...H.vary(r, 0.2), 1];
 }
      }
);
      W.birds(env, {
 count: 12, center: [0, 160, -300], radius: 320, height: 60, speed: 0.08, size: 2.2 }
);
    }
  }
);
  /* ============ 29 色达 ============ */
  SH.scn({
    id: 'seda', name: '色达', sub: '红房子', region: '四川 · 甘孜', lat: 32.27, lon: 100.52,    poem: '山谷里的一片红', prose: '五明佛学院的僧舍顺着山坡层层叠叠地铺开，绛红色的木屋像潮水一样漫过山脊。暮色里，金塔与经幡在红海中央闪着光。',    atmo: A('afternoon', {
 skyK: 7, sun: [250, 16], fog: [0.00008, 0.003, 0, 0.00001], cover: 0.3, rays: 0.6, exposure: 1.22, grade: {
 contrast: 1.1, sat: 1.16, tint: '#fff2e2' }
 }
),    shadowC: [0, 100, 200], shadowR: 900, drift: 0.7, clear: 6, ao: 4, aoK: 0.8,    path: [[-420, 180, 620, 0, 40, 150, 46], [-200, 110, 420, 0, 40, 160, 46], [0, 70, 300, 0, 45, 180, 48], [220, 110, 380, 40, 40, 180, 50], [460, 200, 520, 0, 40, 150, 54]],    build: function* (env) {
      const height = (x, z) => {
 const r = Math.hypot(x, (z - 200) * 0.8);
 return 20 + 280 * SH.sstep(110, 900, r) * (0.42 + 0.8 * N.ridged(x * 0.0013 + 3, z * 0.0013 + 1, 5)) + 6 * N.fbm(x * 0.006, z * 0.006, 3);
 }
;
      const earth = H.rgb('#7a6a4a'), grass = H.rgb('#6a7a3a'), rock = H.rgb('#6f6a64');
      yield* W.terrain(env, {
        size: 2600, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.5, 0.012, 1.2], shadowSteps: 48,        paint: (x, z, h, sl, nx, ny, nz, o) => {
 H.lerp3(o, earth, grass, SH.sstep(0.35, 0.65, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5));
 H.lerp3(o, o, rock, SH.sstep(0.55, 0.9, sl));
 const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 o[3] = SH.sstep(0.5, 0.85, sl);
 o[4] = 0;
 o[5] = 0;
 }
      }
);
      W.sky(env, {
 cirrus: 0.45, sunSize: 1.1, diskGain: 70 }
);
      W.clouds(env, {
 base: 1500, top: 3000, scale: 5000, density: 0.01, fog: 0.00003 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(291), sy = Hf(0, 200);
      K.box(60, 1.2, 60, 0, sy - 0.4, 200, c('#8a8478'), M.stone);
      K.at(0, sy + 0.8, 200).stupa({
 r: 9, col: '#d8b040' }
).end();
      for (let k = 0;
 k < 8;
 k++) {
 const a = k / 8 * 6.2832, x = 34 * Math.cos(a), z = 200 + 34 * Math.sin(a);
 K.cyl(0.1, 0.14, 9, x, sy, z, c('#6a4e36'), M.wood, 5);
 if (k % 2) W.flags(env, {
 from: [x, sy + 9, z], to: [0, sy + 22, 200], sag: 2.4, count: 26, size: 1.1, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.6 }
);
 }
      const g = new SH.Geo();
 g.add(SH.prim.boxGeo(4.2, 2.8, 4.2), new THREE.Matrix4(), c('#96261a'), 0);
 g.add(SH.prim.boxGeo(4.8, 0.5, 4.8), X(0, 2.8, 0), c('#5a1a12'), 0);
 g.add(SH.prim.boxGeo(0.9, 1.3, 0.2), X(0, 0.2, 2.12), c('#1c1410'), 0);
      W.scatter(env, {
        geo: g, count: 5200, bounds: [-900, -500, 900, 800], cells: 12, seed: 292, fixed: true, mat: {
 sway: 0, trans: 0 }
,        place: (x, z, r) => {
 const h = Hf(x, z), rr = Math.hypot(x, (z - 200) * 0.8);
 if (rr < 80 || rr > 860 || H.slope(Hf, x, z, 4) > 0.85) return null;
 const k = 0.75 + r() * 0.5;
 return [x, h - 0.3, z, 0.85 + r() * 0.5, (r() - 0.5) * 0.5, k, k * (0.85 + r() * 0.3), k * (0.85 + r() * 0.3), env.shadeAt(x, z)];
 }
      }
);
      W.scatter(env, {
        geo: fl.grass(7, '#8a9a4a'), count: 5000, bounds: [-900, -500, 900, 800], cells: 10, seed: 293, cast: false, mat: {
 sway: 0.2, trans: 0.3 }
,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (H.slope(Hf, x, z, 3) > 0.9) return null;
 return [x, h - 0.05, z, 1.4 + r() * 1.4, r() * 6.28, ...H.vary(r, 0.2), 1];
 }
      }
);
      W.particles(env, {
 kind: 3, count: 300, box: [500, 60, 400], vel: [0.2, 0.05, 0.1], size: 1.3, swirl: 1, color: '#ffcf8a', opacity: 0.4, soft: 3, add: true, fixed: true }
);
      W.birds(env, {
 count: 14, center: [0, 260, 200], radius: 420, height: 80, speed: 0.06, size: 2.6 }
);
    }
  }
);
  /* ============ 30 重庆 · 夜景 ============ */
  SH.scn({
    id: 'chongqing', name: '重庆', sub: '山城夜景', region: '重庆 · 渝中', lat: 29.56, lon: 106.55,    poem: '两江环抱，灯火层叠', prose: '长江与嘉陵江在朝天门相汇，渝中半岛像一艘巨轮停在两江之间。层叠的灯火顺着山势爬上去，跨江大桥把夜色连成一片。',    atmo: A('night', {
 sun: [210, 36], ambInt: 1.25, fog: [0.00008, 0.003, 0, 0.000012], cover: 0.06, exposure: 1.35, bloom: 0.1, zenith: '#101d46', horizon: '#3d427e', horizonSun: '#6a5278', grade: {
 contrast: 1.1, sat: 1.2, tint: '#f4f2ff' }
, fade: '#0c1220' }
),    shadowC: [0, 0, 0], shadowR: 900, drift: 0.8, clear: 8,    path: [[-560, 160, 250, -100, 60, 0, 50], [-240, 100, 270, 0, 75, 0, 50], [0, 86, 296, 0, 78, 0, 50], [420, 84, 244, 100, 80, -30, 52], [700, 150, 230, 0, 70, 0, 56]],    build: function* (env) {
      W.water(env, {
 level: 0, color: '#0c1620', absorb: [0.5, 0.4, 0.3], scale: 1 / 40, chop: 0.2, flow: 0.02, angle: 0.4, glint: 0.4 }
);
      W.sky(env, {
 cirrus: 0.15 }
);
      W.clouds(env, {
 base: 1500, top: 2800, scale: 5000, density: 0.008, fog: 0.00002, bright: 0.5 }
);
      const height = (x, z) => {
        const pz = Math.exp(-Math.pow(z / 95, 2)) * SH.sstep(560, 260, Math.abs(x)), pen = pz > 0.02 ? 8 + 78 * pz : -9 + 17 * pz / 0.02;
        const nor = SH.sstep(-300, -520, z) * (36 + 130 * N.ridged(x * 0.0014, z * 0.0014 + 2, 5)), sou = SH.sstep(300, 520, z) * (36 + 150 * N.ridged(x * 0.0014 + 5, z * 0.0014, 5));
        return Math.max(pen, nor - 9 * (1 - SH.sstep(0, 0.1, nor)), sou - 9 * (1 - SH.sstep(0, 0.1, sou)));
      }
;
      yield* W.terrain(env, {
        size: 2800, res: 256, mesh: 256, height, sun: H.sun(env.def.atmo), surf: [0, 0.4, 0.01, 1],        paint: (x, z, h, sl, nx, ny, nz, o) => {
 H.set(o, H.rgb('#1c2420'), 0.7 + 0.6 * N.fbm(x * 0.01, z * 0.01, 3));
 o[3] = 0;
 o[4] = 0;
 o[5] = h > 0 && h < 90 ? 0.6 : 0;
 }
      }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(301), deck = '#4a4e54';
      const cable = (x0, z0, x1, z1, y) => {
        const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0);
        K.at((x0 + x1) / 2, y, (z0 + z1) / 2, a).box(L, 2.2, 16, 0, 0, 0, c(deck), M.brick).end();
        for (const t of [0.28, 0.72]) {
 const px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
 K.at(px, 0, pz, a).box(5, 96, 5, 0, 0, -9.5, c('#7a8088'), M.city).box(5, 96, 5, 0, 0, 9.5, c('#7a8088'), M.city).box(5, 4, 24, 0, 84, 0, c('#7a8088'), M.city).end();
 }
        for (let k = 0;
 k < 12;
 k++) {
 const t = 0.06 + k * 0.075, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t;
 K.lantern(px, y + 3.4, pz, '#ffb060', 0.9);
 }
      }
;
      cable(-330, -310, -330, 310, 26);
 cable(260, -310, 260, 310, 26);
 cable(-620, -310, -620, 310, 30);
      for (let k = 0;
 k < 120;
 k++) {
        const x = -500 + rnd() * 1000, z = -120 + rnd() * 240, h0 = Hf(x, z);
 if (h0 < 4) continue;
        const h = 44 + Math.pow(rnd(), 2.6) * 230, w = 22 + rnd() * 24;
        K.at(x, h0 - 1, z, rnd() * 0.5).tower({
 w, d: w * (0.7 + rnd() * 0.5), h, col: ['#5a6672', '#6c7a88', '#4f5c6a', '#7a8590'][k % 4], crown: rnd() < 0.3 ? 'spire' : rnd() < 0.5 ? 'pyramid' : '' }
).end();
      }
      for (const s of [-1, 1]) for (let k = 0;
 k < 130;
 k++) {
        const x = -1300 + rnd() * 2600, z = s * (340 + rnd() * 660), h0 = Hf(x, z);
 if (h0 < 4) continue;
        const h = 40 + Math.pow(rnd(), 2) * 190, w = 24 + rnd() * 26;
        K.at(x, h0 - 1, z, rnd() * 0.6).tower({
 w, d: w * (0.7 + rnd() * 0.5), h, col: ['#5a6672', '#6c7a88', '#4f5c6a'][k % 3], crown: rnd() < 0.25 ? 'spire' : '' }
).end();
      }
      for (let k = 0;
 k < 420;
 k++) {
 const x = -1300 + rnd() * 2600, z = -1000 + rnd() * 2000, h = Hf(x, z);
 if (h > 6) K.lantern(x, h + 3, z, rnd() < 0.7 ? '#ffd9a0' : '#cfe6ff', 1.2 + rnd());
 }
      const b1 = W.boat(env, {
 len: 46, beam: 10, awning: '#3a2a20', col: '#e8e4d8', lamp: '#ffcf8a' }
), b2 = W.boat(env, {
 len: 34, beam: 8, awning: '#1f4a6a', col: '#dce4ea', lamp: '#9ad0ff' }
);
      env.onUpdate(t => {
 b1.position.set(-700 + ((t * 6) % 1400), 0.05 * Math.sin(t), 170);
 b1.rotation.y = 0;
 b2.position.set(700 - ((t * 5 + 400) % 1400), 0.05 * Math.sin(t * 1.2), -170);
 b2.rotation.y = PI;
 }
);
      W.particles(env, {
 kind: 3, count: 200, box: [600, 60, 300], vel: [0, 0.1, 0], size: 1.8, swirl: 1, color: '#ffd9a0', opacity: 0.45, soft: 4, add: true }
);
    }
  }
);
  /* ============ 31 峨眉 · 金顶 ============ */
  SH.scn({
    id: 'emei', name: '峨眉山', sub: '金顶', region: '四川 · 乐山', lat: 29.52, lon: 103.34,    poem: '峨眉山月半轮秋', prose: '金殿立在三千米的绝壁之上，四十八米高的金像俯瞰云海。佛光、云海、日出、圣灯，四大奇观在此同框。',    atmo: A('morning', {
 sun: [205, 13], fog: [0.00005, 0.002, 0, 0.000008], cover: 0.8, rays: 0.9, grade: {
 contrast: 1.1, sat: 1.12, tint: '#fff6e6' }
 }
),    shadowC: [0, 0, 0], shadowR: 500, drift: 0.8, clear: 4, ao: 4,    path: [[-420, 80, 380, 0, 40, 0, 46], [-200, 46, 180, 0, 44, 0, 46], [0, 30, 60, 40, 46, -20, 48], [150, 34, -40, 300, 10, -200, 50], [320, 70, -160, 0, 40, 0, 54]],    build: function* (env) {
      const height = (x, z) => {
        const d = Math.hypot(x, z), dome = 26 * Math.exp(-Math.pow(d / 460, 2.2)), cliff = SH.sstep(150, 230, x);
        return (dome + 2.5 * N.fbm(x * 0.01, z * 0.01, 3)) * (1 - cliff) - 560 * cliff + SH.sstep(620, 1500, d) * (900 * N.ridged(x * 0.0011 + 4, z * 0.0011, 5) - 320) + 30 * N.fbm(x * 0.003, z * 0.003, 3) * SH.sstep(300, 700, d);
      }
;
      const rock = H.rgb('#6f6a64'), veg = H.rgb('#3f5f30'), pave = H.rgb('#8a867c');
      yield* W.terrain(env, {
        size: 3600, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.8, 0.008, 1.5], shadowSteps: 56,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (Math.hypot(x, z) < 150) H.set(o, pave, 0.85 + 0.3 * N.vnoise(x * 0.2, z * 0.2));
          else {
 H.lerp3(o, veg, rock, SH.sstep(0.4, 0.8, sl));
 H.lerp3(o, o, [0.88, 0.92, 0.96], SH.sstep(380, 520, h));
 const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 }
          o[3] = SH.sstep(0.45, 0.85, sl);
 o[4] = SH.sstep(380, 520, h);
 o[5] = Math.hypot(x, z) < 150 ? 1 : 0;
        }
      }
);
      W.sky(env, {
 cirrus: 0.3, sunSize: 1.1, diskGain: 70 }
);
      W.clouds(env, {
 base: -520, top: -300, scale: 4200, density: 0.03, fog: 0.00004, bright: 1.3, cover: 0.9, relief: 1 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(311), gold = '#d8b040', gy = Hf(-20, -10);
      K.box(150, 3, 120, -20, gy - 1.5, -10, c('#9a968c'), M.stone);
      K.at(-40, gy + 1.5, -30).hall({
 w: 30, d: 18, h: 7, roofH: 5.5, tiers: 2, base: 1, cols: '#7a1f16', wall: '#8a3a26', roof: gold, ridgeCol: '#f0d060' }
).end();
      K.at(36, gy + 1.5, -20).stupa({
 r: 7, col: gold }
).end();
      const bx = 36, bz = 26, by = gy + 1.5, G = c(gold);
      K.box(22, 3, 22, bx, by, bz, c('#9a968c'), M.stone).cyl(8.4, 9.2, 2.6, bx, by + 3, bz, G, M.gold, 20).cyl(6.6, 8.2, 1.8, bx, by + 5.6, bz, G, M.gold, 20).cyl(4.6, 6.2, 6.5, bx, by + 7.4, bz, G, M.gold, 18);
      K.add(new THREE.SphereGeometry(4.6, 18, 12), G, M.gold, X(bx, by + 13.6, bz, 0, 1.05, 0.62, 0.8)).cyl(2.2, 3.4, 2.6, bx, by + 15.2, bz, G, M.gold, 14);
      for (let i = 0;
 i < 4;
 i++) {
 const a = i / 4 * 6.2832 + PI / 4;
 K.add(new THREE.SphereGeometry(1.7, 14, 10), G, M.gold, X(bx + Math.cos(a) * 2.6, by + 19.4, bz + Math.sin(a) * 2.6, 0, 1, 1.18, 1));
 K.add(new THREE.SphereGeometry(1.45, 14, 10), G, M.gold, X(bx + Math.cos(a) * 1.9, by + 22.4, bz + Math.sin(a) * 1.9, 0, 1, 1.18, 1));
 K.add(new THREE.SphereGeometry(1.2, 12, 8), G, M.gold, X(bx + Math.cos(a) * 1.25, by + 25, bz + Math.sin(a) * 1.25, 0, 1, 1.2, 1));
 }
      K.cyl(0.7, 1.5, 9, bx, by + 17.8, bz, G, M.gold, 12).add(new THREE.SphereGeometry(1.25, 14, 10), G, M.gold, X(bx, by + 27.6, bz, 0, 1, 1.3, 1)).cyl(0.12, 0.5, 2.4, bx, by + 29, bz, G, M.gold, 8);
      for (let k = 0;
 k < 4;
 k++) {
 const s = k < 2 ? -1 : 1, e = k % 2 ? -1 : 1;
 K.box(1, 1.1, 22.6, bx + s * 11, by + 3, bz, c('#8a867c'), M.stone).box(22.6, 1.1, 1, bx, by + 3, bz + e * 11, c('#8a867c'), M.stone);
 }
      K.box(40, 1.2, 2, 150, Hf(150, -40) - 0.6, -40, c('#8a867c'), M.stone);
      for (let k = 0;
 k < 8;
 k++) {
 const a = k / 8 * 6.2832, x = 110 * Math.cos(a), z = 110 * Math.sin(a);
 K.cyl(0.08, 0.1, 5, x, Hf(x, z), z, c('#6a4e36'), M.wood, 5);
 }
      for (let k = 0;
 k < 4;
 k++) W.flags(env, {
 from: [110 * Math.cos(k * 1.57), Hf(110 * Math.cos(k * 1.57), 110 * Math.sin(k * 1.57)) + 5, 110 * Math.sin(k * 1.57)], to: [110 * Math.cos(k * 1.57 + 1.57), Hf(110 * Math.cos(k * 1.57 + 1.57), 110 * Math.sin(k * 1.57 + 1.57)) + 5, 110 * Math.sin(k * 1.57 + 1.57)], sag: 3, count: 40, size: 1.1, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.6 }
);
      W.scatter(env, {
        geo: fl.conifer(5), count: 500, bounds: [-600, -600, 150, 600], cells: 8, seed: 312,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < -120 || Math.hypot(x, z) < 170 || H.slope(Hf, x, z, 4) > 1) return null;
 return [x, h - 0.4, z, 7 + r() * 7, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)];
 }
      }
);
      W.mist(env, {
 count: 40, bounds: [-600, -600, 600, 600], y: -200, jitter: 80, size: [160, 360], opacity: 0.3, drift: [2, 0.5], fixed: true }
);
      W.birds(env, {
 count: 14, center: [0, 120, 0], radius: 320, height: 60, speed: 0.07, size: 2.2 }
);
    }
  }
);
  /* ============ 32 丽江 · 玉龙 ============ */
  SH.scn({
    id: 'lijiang', name: '丽江', sub: '玉龙雪山', region: '云南 · 丽江', lat: 26.87, lon: 100.23,    poem: '玉龙雪山，十三峰如银龙腾空', prose: '大研古城的青瓦顺着水系铺开，黑龙潭把玉龙雪山十三峰收进一池碧水。纳西的院落里，垂柳拂过石板路。',    atmo: A('morning', {
 skyK: 8, sun: [90, 28], fog: [0.0001, 0.003, 0, 0.000012], cover: 0.3, rays: 0.6, grade: {
 contrast: 1.08, sat: 1.1, tint: '#f6f8f4' }
 }
),    shadowC: [0, 0, -200], shadowR: 900, drift: 0.7, clear: 2.8, ao: 4, aoK: 0.8,    path: [[-300, 60, 520, 0, 200, -1100, 46], [-160, 34, 300, 0, 220, -1100, 46], [0, 20, 140, 0, 240, -1100, 48], [60, 14, -40, 0, 260, -1100, 50], [140, 40, -200, 0, 300, -1000, 54]],    build: function* (env) {
      const height = (x, z) => {
        const m = Math.exp(-Math.pow(Math.hypot(x * 0.7, z + 1300) / 760, 1.6));
        return 4.6 + 3 * N.fbm(x * 0.008, z * 0.008, 3) + 980 * m * (0.68 + 0.5 * N.ridged(x * 0.0016 + 2, z * 0.0016 + 5, 6)) - 9 * SH.sstep(150, 80, Math.hypot(x, z + 260)) + SH.sstep(700, 1500, Math.abs(x)) * 160 * N.ridged(x * 0.0012, z * 0.0012, 4);
      }
;
      const pave = H.rgb('#8a867c'), grass = H.rgb('#6a8048'), rock = H.rgb('#6f6a64'), bed = H.rgb('#3a6a5a');
      yield* W.terrain(env, {
        size: 3600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.7, 0.008, 1.4], shadowSteps: 64,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 6 && Math.abs(x) < 320 && z > 0 && z < 480) H.set(o, pave, 0.85 + 0.3 * N.vnoise(x * 0.2, z * 0.2));
          else {
 H.lerp3(o, grass, rock, SH.sstep(0.4, 0.8, sl));
 H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(420, 560, h + 70 * N.fbm(x * 0.005, z * 0.005, 2)));
 const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 }
          o[3] = SH.sstep(0.45, 0.85, sl);
 o[4] = SH.sstep(420, 560, h + 70 * N.fbm(x * 0.005, z * 0.005, 2));
 o[5] = h < 6 && Math.abs(x) < 320 && z > 0 && z < 480 ? 1 : 0;
        }
      }
);
      W.water(env, {
 level: 0, color: '#2a5a50', absorb: [0.32, 0.12, 0.16], scale: 1 / 24, chop: 0.08, flow: 0.01 }
);
      W.sky(env, {
 cirrus: 0.3 }
);
      W.clouds(env, {
 base: 1600, top: 3200, scale: 6000, density: 0.009, fog: 0.00002 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(321);
      for (let gx = -210;
 gx <= 210;
 gx += 30) for (let gz = 60;
 gz <= 420;
 gz += 30) {
        if (Math.abs(gx) < 10 || rnd() < 0.14) continue;
        const x = gx + (rnd() - 0.5) * 6, z = gz + (rnd() - 0.5) * 6, y = Hf(x, z);
        K.at(x, y - 0.15, z, (rnd() - 0.5) * 0.12).house({
 w: 13 + rnd() * 5, d: 8, h: 3.4 + rnd() * 1.6, roofH: 2.2, wall: '#b8a48a', roof: '#3a3c40', steps: 2 }
).end();
      }
      K.at(0, Hf(0, -90) - 0.3, -90).bridge({
 span: 26, width: 4, rise: 3.4, col: '#8f8d86' }
).end();
      K.at(46, Hf(46, -60) - 0.3, -60).pavilion({
 r: 3, h: 3.6, roofH: 3, cols: '#7a1f16', roof: '#3a3c40' }
).end();
      W.scatter(env, {
        geo: fl.willow(), count: 110, bounds: [-220, -200, 220, 460], cells: 8, seed: 322, mat: {
 sway: 0.05, trans: 0.5 }
,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 0.6 || h > 6) return null;
 return [x, h - 0.1, z, 5 + r() * 3, r() * 6.28, ...H.vary(r, 0.16), 1];
 }
      }
);
      W.scatter(env, {
        geo: fl.conifer(5), count: 1500, bounds: [-1500, -1500, 1500, 300], cells: 10, seed: 323,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 3 || h > 380 || H.slope(Hf, x, z, 4) > 1.1) return null;
 return [x, h - 0.4, z, 6 + r() * 6, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)];
 }
      }
);
      W.mist(env, {
 count: 40, bounds: [-900, -900, 900, -100], y: 240, jitter: 120, size: [140, 320], opacity: 0.28, drift: [1.5, 0.4], fixed: true }
);
      W.birds(env, {
 count: 14, center: [0, 120, -200], radius: 340, height: 50, speed: 0.08, size: 2 }
);
    }
  }
);
  /* ============ 33 洱海 ============ */
  SH.scn({
    id: 'erhai', name: '洱海', sub: '苍山', region: '云南 · 大理', lat: 25.7, lon: 100.19,    poem: '风花雪月，苍山洱海', prose: '十九峰连成一道黛色的屏风，十八溪把雪水送进洱海。清晨的湖面像一块未醒的玉，白族民居的白墙在岸上排开。',    atmo: A('morning', {
 skyK: 8, sun: [110, 22], fog: [0.0001, 0.003, 0, 0.00001], cover: 0.22, rays: 0.5, grade: {
 contrast: 1.08, sat: 1.12, tint: '#f6f8f4' }
 }
),    shadowC: [0, 0, 0], shadowR: 700, drift: 0.7, clear: 2.6, ao: 3,    path: [[420, 50, 600, -300, 120, 0, 46], [260, 22, 320, -320, 110, -100, 46], [150, 10, 80, -340, 70, -200, 48], [90, 14, -200, -340, 80, -400, 50], [160, 60, -600, -300, 120, -800, 54]],    build: function* (env) {
      const sh = z => 60 + 80 * Math.sin(z * 0.002);
      const height = (x, z) => {
        const d = x - sh(z);
        if (d < 0) return -7 - 30 * SH.sstep(0, -320, d) + SH.sstep(-420, -1150, d) * (240 + 560 * N.ridged(x * 0.0018 + 3, z * 0.0018 + 1, 6)) * (0.8 + 0.2 * Math.sin(z * 0.006));
        return 2.4 + 1.2 * N.fbm(x * 0.02, z * 0.02, 2) + SH.sstep(260, 900, d) * 190 * N.ridged(x * 0.0012, z * 0.0012, 4) - 2.2 * SH.sstep(26, 0, d);
      }
;
      const sand = H.rgb('#b9b08a'), grass = H.rgb('#4f7a36'), forest = H.rgb('#2f4a26'), rock = H.rgb('#6f6a64'), bed = H.rgb('#3a6a5a'), pave = H.rgb('#8a867c');
      yield* W.terrain(env, {
        size: 4000, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.7, 0.008, 1.4], shadowSteps: 64,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 4.4 && x - sh(z) > 0) {
 H.lerp3(o, sand, pave, SH.sstep(3.2, 4.2, h));
 const k = 0.88 + 0.24 * N.vnoise(x * 0.2, z * 0.2);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 }
          else {
 H.lerp3(o, grass, forest, SH.sstep(-300, -900, x - sh(z)));
 H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl));
 H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(600, 700, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)));
 const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 }
          o[3] = SH.sstep(0.5, 0.85, sl);
 o[4] = SH.sstep(600, 700, h + 60 * N.fbm(x * 0.005, z * 0.005, 2));
 o[5] = h < 4.4 && h >= 0.3 && x - sh(z) > 0 ? 0.5 : 0;
        }
      }
);
      W.water(env, {
 level: 0, color: '#2a5a6a', absorb: [0.3, 0.1, 0.12], scale: 1 / 30, chop: 0.12, flow: 0.01 }
);
      W.sky(env, {
 cirrus: 0.4, sunSize: 1.1, diskGain: 70 }
);
      W.clouds(env, {
 base: 1700, top: 3200, scale: 6000, density: 0.009, fog: 0.00002 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(331);
      for (let z = -760;
 z <= 760;
 z += 26) {
        if (rnd() < 0.2) continue;
        const x = sh(z) + 34 + rnd() * 22, y = Hf(x, z);
        K.at(x, y - 0.15, z, PI / 2 + (rnd() - 0.5) * 0.3).house({
 w: 10 + rnd() * 5, d: 7, h: 3.6 + rnd() * 1.4, roofH: 2, wall: '#f0ece0', roof: '#4a4e52', steps: 2 }
).end();
      }
      for (let k = 0;
 k < 3;
 k++) {
 const x = sh(-300 + k * 300) + 70, z = -300 + k * 300;
 K.at(x, Hf(x, z) - 0.3, z).gate({
 w: 22, h: 7, d: 7, col: '#8a867c', wall: '#f0ece0' }
).end();
 }
      const bs = [];
      for (let k = 0;
 k < 4;
 k++) bs.push(W.boat(env, {
 len: 8, beam: 1.8, awning: '#5a4a34', lamp: k % 2 ? '#ff8a3a' : null }
));
      env.onUpdate(t => bs.forEach((b, k) => {
 const z = -520 + k * 300 + Math.sin(t * 0.1 + k) * 60, x = sh(z) - 40 - k * 46;
 b.position.set(x, 0.04 * Math.sin(t * 1.2 + k), z);
 b.rotation.y = 1.2 + 0.3 * Math.sin(t * 0.07 + k);
 }
));
      W.scatter(env, {
        geo: fl.willow(), count: 180, bounds: [40, -800, 240, 800], cells: 8, seed: 332, mat: {
 sway: 0.05, trans: 0.5 }
,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 0.8 || h > 6) return null;
 return [x, h - 0.1, z, 6 + r() * 4, r() * 6.28, ...H.vary(r, 0.16), 1];
 }
      }
);
      W.scatter(env, {
        geo: fl.broadleaf(4, '#3f6b2c'), count: 2600, bounds: [-1900, -1700, 500, 1700], cells: 10, seed: 333,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 6 || h > 520 || H.slope(Hf, x, z, 4) > 1.0) return null;
 return [x, h - 0.4, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)];
 }
      }
);
      W.mist(env, {
 count: 14, bounds: [-1700, -1300, -1100, 1300], y: 60, jitter: 40, size: [80, 160], opacity: 0.16, drift: [0.6, 1] }
);
      W.birds(env, {
 count: 16, center: [-60, 40, 0], radius: 360, height: 30, speed: 0.1, size: 1.8 }
);
    }
  }
);
  /* ============ 34 布达拉宫 ============ */
  SH.scn({
    id: 'budala', name: '布达拉宫', sub: '红山', region: '西藏 · 拉萨', lat: 29.66, lon: 91.12,    poem: '红山上的雪域明珠', prose: '白宫依山垒砌，红宫居中，金顶在阳光下熠熠生辉。千余间殿宇顺着红山的南坡层层上升，经幡在高原的风里翻飞。',    atmo: A('morning', {
 skyK: 8, sun: [60, 26], fog: [0.00005, 0.002, 0, 0.000006], cover: 0.2, rays: 0.5, zenith: '#1a52a8', grade: {
 contrast: 1.1, sat: 1.12, tint: '#fff8ee' }
 }
),    shadowC: [0, 60, 60], shadowR: 520, drift: 0.7, clear: 4, ao: 4, aoK: 0.9,    path: [[-420, 30, 520, 0, 80, 0, 46], [-200, 40, 320, 0, 85, 0, 46], [-20, 70, 200, 0, 95, 0, 48], [120, 130, 120, 0, 100, 0, 50], [300, 210, -60, 0, 90, 0, 54]],    build: function* (env) {
      const height = (x, z) => {
        const hill = 70 * Math.exp(-Math.pow(Math.hypot(x / 1.7, z + 60) / 230, 2.2));
        return 2 + hill + 3 * N.fbm(x * 0.012, z * 0.012, 3) * SH.sstep(20, 60, hill) + SH.sstep(520, 1500, -z) * 760 * N.ridged(x * 0.0011 + 2, z * 0.0011 + 8, 5) + SH.sstep(700, 1600, Math.abs(x)) * 260 * N.ridged(x * 0.0012, z * 0.0012, 4) - 4 * SH.sstep(620, 520, z) * SH.sstep(120, 20, Math.abs(x - 300));
      }
;
      const earth = H.rgb('#8a7a5a'), grass = H.rgb('#7a8a4a'), rock = H.rgb('#7a6a5c'), bed = H.rgb('#4a6a6a');
      yield* W.terrain(env, {
        size: 3400, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.01, 1.3], shadowSteps: 64,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else {
 H.lerp3(o, earth, grass, SH.sstep(0.35, 0.65, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5));
 H.lerp3(o, o, rock, SH.sstep(0.45, 0.85, sl));
 H.lerp3(o, o, [0.9, 0.93, 0.97], SH.sstep(520, 640, h + 60 * N.fbm(x * 0.005, z * 0.005, 2)));
 const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 }
          o[3] = SH.sstep(0.45, 0.85, sl);
 o[4] = SH.sstep(520, 640, h + 60 * N.fbm(x * 0.005, z * 0.005, 2));
 o[5] = 0;
        }
      }
);
      W.water(env, {
 level: 0, size: 500, cx: 300, cz: 570, color: '#3a6a7a', absorb: [0.3, 0.12, 0.1], scale: 1 / 20, chop: 0.1, flow: 0.03 }
);
      W.sky(env, {
 cirrus: 0.3 }
);
      W.clouds(env, {
 base: 1900, top: 3400, scale: 6000, density: 0.008, fog: 0.00002 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(341), W1 = c('#f0ece0'), R1 = c('#8a2418'), G1 = c('#d8b040'), win = c('#2a1a14'), gold = '#d8b040';
      K.box(420, 4, 300, 0, Hf(0, 120) - 3, 120, c('#8a8478'), M.stone);
      for (let i = 0;
 i < 6;
 i++) {
        const w = 250 - i * 22, y = 14 + i * 14, z = 150 - i * 22, hh = Math.max(Hf(0, z + 16), Hf(-w / 2, z + 16), Hf(w / 2, z + 16), y - 14) - y + 16;
        K.box(w, hh, 26, 0, y - 6, z, W1, M.plaster).box(w - 8, 3, 0.6, 0, y + hh - 14, z + 13.2, win, M.win).box(w - 8, 3, 0.6, 0, y + hh - 7, z + 13.2, win, M.win);
        for (const s of [-1, 1]) K.box(26, hh + 8, 30, s * (w / 2 + 6), y - 6, z - 2, W1, M.plaster);
      }
      K.box(230, 20, 70, 0, 64, 22, W1, M.plaster).box(230.4, 2.6, 70.4, 0, 81.4, 22, c('#5a1a12'), M.plaster).box(228, 2.2, 0.6, 0, 74, -13.2, win, M.win).box(120, 46, 52, 0, 84, 14, R1, M.palace).box(120.4, 2.6, 52.4, 0, 127.4, 14, c('#3a1410'), M.plaster).box(118, 3, 0.6, 0, 96, 40.2, win, M.win).box(118, 3, 0.6, 0, 108, 40.2, win, M.win).box(118, 3, 0.6, 0, 120, 40.2, win, M.win);
      for (const x of [-44, -15, 15, 44]) K.at(x, 130, 14).hall({
 w: 14, d: 11, h: 4.2, roofH: 4, base: 0.4, cols: '#7a1f16', wall: '#8a2418', roof: gold, ridgeCol: '#f0d060' }
).end();
      for (const x of [-66, 66]) K.cyl(0.5, 1.1, 3.4, x, 130, 36, G1, M.gold, 8).cyl(0.5, 1.1, 3.4, x, 130, -8, G1, M.gold, 8);
      for (const s of [-1, 1]) {
 K.at(s * 98, 84, 26).hall({
 w: 20, d: 14, h: 6, roofH: 4, base: 0.4, cols: '#7a1f16', wall: '#f0ece0', roof: '#3a3a3c' }
).end();
 K.at(s * 190, 40, 110).stupa({
 r: 5, col: gold }
).end();
 }
      H.ribbon(K, Hf, [[-150, 300], [-70, 230], [-150, 200], [70, 176], [-70, 150], [0, 120]], {
 w: 6, h: 0.6, col: '#d8d2c4', mat: M.stone, lift: 0.3, step: 4, rail: false }
);
      for (let k = 0;
 k < 10;
 k++) {
 const a = k / 10 * 6.2832, x = 230 * Math.cos(a), z = 110 + 180 * Math.sin(a), y = Hf(x, z);
 K.cyl(0.1, 0.14, 9, x, y, z, c('#6a4e36'), M.wood, 5);
 if (k % 3 === 0) W.flags(env, {
 from: [x, y + 9, z], to: [0, 144, 14], sag: 6, count: 46, size: 1.4, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.6 }
);
 }
      W.scatter(env, {
        geo: fl.poplar(), count: 700, bounds: [-900, 100, 900, 1200], cells: 9, seed: 342,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 1 || h > 14 || Math.abs(x) < 230 && z < 300) return null;
 return [x, h - 0.3, z, 8 + r() * 7, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)];
 }
      }
);
      W.scatter(env, {
        geo: fl.bush(5, '#6a7a4a'), count: 1200, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 343, cast: false,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 2 || h > 420 || H.slope(Hf, x, z, 4) > 1) return null;
 return [x, h - 0.3, z, 3 + r() * 4, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)];
 }
      }
);
      W.birds(env, {
 count: 16, center: [0, 260, 0], radius: 380, height: 80, speed: 0.07, size: 2.4 }
);
    }
  }
);
  /* ============ 35 珠峰 · 日照金山 ============ */
  SH.scn({
    id: 'zhufeng', name: '珠穆朗玛', sub: '日照金山', region: '西藏 · 日喀则', lat: 27.99, lon: 86.93,    poem: '世界第一高峰，日照金山', prose: '黎明前的绒布寺还在阴影里，珠峰的金字塔形峰顶已经被第一缕阳光点燃。冰川从峰下缓缓流过，经幡在五千米的风中猎猎作响。',    atmo: A('dawn', {
 skyK: 9, sun: [96, 6], fog: [0.00003, 0.0012, 0, 0.000005], cover: 0.2, rays: 0.7, sunCol: '#ffb060', sunInt: 7.5, exposure: 1.1, zenith: '#1a3a7a', grade: {
 contrast: 1.12, sat: 1.14, tint: '#fff0dc' }
 }
),    shadowC: [0, 300, -300], shadowR: 1500, drift: 0.8, clear: 10, ao: 4, aoK: 0.8,    path: [[-420, 60, 1500, 0, 620, -700, 44], [-200, 40, 1250, 0, 640, -700, 44], [0, 30, 1050, 0, 660, -700, 46], [200, 60, 950, 60, 680, -700, 48], [420, 160, 1150, 0, 620, -700, 54]],    build: function* (env) {
      const pyr = (x, z, cx, cz, h, a, b, rot) => {
 const dx = x - cx, dz = z - cz, cs = Math.cos(rot), sn = Math.sin(rot), u = (dx * cs + dz * sn) / a, v = (-dx * sn + dz * cs) / b, d = 1 - Math.abs(u) - Math.abs(v);
 return d <= 0 ? 0 : h * Math.pow(d, 1.12);
 }
;
      const height = (x, z) => {
        const er = 0.9 + 0.2 * N.ridged(x * 0.0016 + 3, z * 0.0016 + 7, 6), e2 = 0.94 + 0.12 * N.fbm(x * 0.006, z * 0.006, 4);
        const h = pyr(x, z, 0, -700, 1280, 950, 820, 0.12) + pyr(x, z, 560, -820, 980, 620, 520, -0.2) + pyr(x, z, 640, -560, 800, 520, 380, 0.5) + pyr(x, z, -620, -980, 860, 560, 500, 0.3) + pyr(x, z, -900, -520, 620, 520, 420, -0.4) + pyr(x, z, 1100, -1300, 900, 700, 600, 0.1) + pyr(x, z, -1300, -1400, 940, 760, 600, -0.1);
        return h * er * e2 + 160 * N.ridged(x * 0.0012, z * 0.0012, 4) * SH.sstep(500, 1600, Math.abs(x)) + 14 * N.fbm(x * 0.006, z * 0.006, 4) + 40;
      }
;
      const rock = H.rgb('#4f4a46'), ice = H.rgb('#bcd4e4'), grav = H.rgb('#8a8680');
      yield* W.terrain(env, {
        size: 4600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.7, 0.008, 1.5], shadowSteps: 64,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const f = N.fbm(x * 0.02, z * 0.02, 4) * 0.5 + 0.5, gl = SH.sstep(90, 30, Math.abs(x - 40 * Math.sin(z * 0.004))) * SH.sstep(-380, -100, z) * SH.sstep(1300, 900, z), rk = SH.sstep(0.62, 1.0, sl) * (0.55 + 0.45 * f);
          H.lerp3(o, [0.92, 0.95, 0.99], rock, rk);
 H.lerp3(o, o, ice, gl * (0.5 + 0.5 * f));
 H.lerp3(o, o, grav, SH.sstep(0.3, 0.55, sl) * 0.5 * (1 - gl) * SH.sstep(520, 380, h));
          H.lerp3(o, o, [0.16, 0.22, 0.36], SH.sstep(900, 380, h) * 0.8);
          const k = 0.84 + 0.32 * f;
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 o[3] = rk * (1 - gl);
 o[4] = 1 - rk;
 o[5] = 0;
        }
      }
);
      W.sky(env, {
 cirrus: 0.25, sunSize: 1.1, diskGain: 70 }
);
      W.clouds(env, {
 base: 2200, top: 3600, scale: 7000, density: 0.007, fog: 0.00002 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(351), my = Hf(0, 640);
      K.at(-30, my - 0.3, 640, 0.2).hall({
 w: 16, d: 10, h: 4.6, roofH: 3, base: 0.5, cols: '#7a1f16', wall: '#f0ece0', roof: '#8a2418' }
).end();
      K.at(-56, Hf(-56, 640) - 0.3, 648).stupa({
 r: 4, col: '#f0ece0' }
).end();
      for (let k = 0;
 k < 7;
 k++) {
 const x = -80 + k * 26, z = 668 + (k % 2) * 10, y = Hf(x, z);
 K.cyl(0.08, 0.1, 6, x, y, z, c('#6a4e36'), M.wood, 5);
 W.flags(env, {
 from: [x, y + 6, z], to: [x + 26, Hf(x + 26, 668 + (k % 2) * 10) + 6, 668 + ((k + 1) % 2) * 10], sag: 1.6, count: 22, size: 1, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.7 }
);
 }
      for (const [x, z, r] of [[40, 600, 5], [90, 640, 7], [-10, 560, 4], [150, 580, 6]]) K.rock({
 x, y: Hf(x, z) + r * 0.2, z, r, sx: 1.3, sy: 0.9, sz: 1, seed: x, col: '#7a7670', rough: 0.4 }
);
      env.def.path = [P(Hf, -420, 1500, 40, 0, 620, -700, 44), P(Hf, -200, 1250, 30, 0, 640, -700, 44), P(Hf, 0, 1050, 24, 0, 660, -700, 46), P(Hf, 200, 950, 30, 60, 680, -700, 48), P(Hf, 420, 1150, 90, 0, 620, -700, 54)];
      W.particles(env, {
 kind: 1, count: 1800, box: [60, 40, 60], vel: [1.6, -0.8, 0.4], size: 0.07, swirl: 1.4, color: '#ffffff', opacity: 0.6, soft: 0.6, fixed: true }
);
      W.birds(env, {
 count: 10, center: [0, 520, 200], radius: 420, height: 100, speed: 0.06, size: 3 }
);
    }
  }
);
  /* ============ 36 纳木错 ============ */
  SH.scn({
    id: 'namucuo', name: '纳木错', sub: '天湖', region: '西藏 · 那曲', lat: 30.73, lon: 90.6,    poem: '天湖的水，是天空的颜色', prose: '念青唐古拉雪山横在南岸，纳木错把整片蓝天和雪峰一起收进怀里。湖岸的玛尼堆和经幡，在海拔四千七百米的风里守望。',    atmo: A('dawn', {
 skyK: 9, sun: [60, 18], sunCol: '#ffe2c0', fog: [0.00004, 0.0015, 0, 0.000006], cover: 0.2, rays: 0.7, exposure: 1.05, zenith: '#1a4a9a', horizon: '#b4c4dc', horizonSun: '#ffd9b0', grade: {
 contrast: 1.1, sat: 1.18, tint: '#fff6ea' }
 }
),    shadowC: [0, 0, 0], shadowR: 700, drift: 0.8, clear: 3, ao: 3,    path: [[-380, 22, 260, 0, 60, -1200, 46], [-160, 10, 120, 40, 50, -1200, 46], [20, 7, 40, 100, 45, -1200, 48], [200, 14, 60, 200, 50, -1200, 50], [420, 60, 200, 0, 60, -1200, 54]],    build: function* (env) {
      const sh = x => 60 * Math.sin(x * 0.003);
      const height = (x, z) => {
        const s = z - sh(x);
        return (s < 0 ? -0.3 - 2.4 * SH.sstep(0, -70, s + 16 * N.fbm(x * 0.018, z * 0.018, 3)) - 43 * SH.sstep(-70, -700, s) : SH.sstep(0, 60, s) * 2.6 + 1.2 * N.fbm(x * 0.02, z * 0.02, 2) + SH.sstep(500, 1500, s) * 220 * N.ridged(x * 0.0012, z * 0.0012, 4)) + SH.sstep(-760, -1600, s) * (420 + 620 * N.ridged(x * 0.0009 + 4, z * 0.0009 + 2, 4));
      }
;
      const peb = H.rgb('#9a9488'), grass = H.rgb('#6a7a4a'), rock = H.rgb('#6f6a64'), bed = H.rgb('#2a7a8a');
      yield* W.terrain(env, {
        size: 4400, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.01, 1.3], shadowSteps: 64,        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const sn = SH.sstep(430, 560, h + 60 * N.fbm(x * 0.005, z * 0.005, 2));
          if (h < 0.3 && z - sh(x) <= 0) H.set(o, bed, 0.8 + 0.4 * N.vnoise(x * 0.08, z * 0.08));
          else if (h < 5 && z - sh(x) > 0) {
 H.set(o, peb, 0.82 + 0.36 * N.vnoise(x * 0.3, z * 0.3));
 }
          else {
 H.lerp3(o, grass, rock, Math.max(SH.sstep(0.4, 0.8, sl), SH.sstep(-420, -800, z - sh(x))));
 H.lerp3(o, o, [0.9, 0.93, 0.97], sn);
 const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3);
 o[0] *= k;
 o[1] *= k;
 o[2] *= k;
 }
          o[3] = SH.sstep(0.45, 0.85, sl) * (1 - sn);
 o[4] = sn;
 o[5] = 0;
        }
      }
);
      W.water(env, {
 level: 0, color: '#1d6f86', absorb: [0.06, 0.022, 0.018], scale: 1 / 34, chop: 0.16, flow: 0.01, glint: 1.2 }
);
      W.sky(env, {
 cirrus: 0.3, sunSize: 1.1, diskGain: 70 }
);
      W.clouds(env, {
 base: 2200, top: 3600, scale: 7000, density: 0.007, fog: 0.00002 }
);
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(361);
      for (let k = 0;
 k < 9;
 k++) {
 const x = -120 + k * 30, z = sh(x) + 44 + (k % 2) * 8, y = Hf(x, z);
 K.cyl(0.08, 0.1, 6, x, y, z, c('#6a4e36'), M.wood, 5);
 if (k < 8) W.flags(env, {
 from: [x, y + 6, z], to: [x + 30, Hf(x + 30, sh(x + 30) + 44 + ((k + 1) % 2) * 8) + 6, sh(x + 30) + 44 + ((k + 1) % 2) * 8], sag: 1.8, count: 26, size: 1, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.7 }
);
 }
      for (const [x, r] of [[-40, 3.5], [-28, 2.6], [-50, 2.2], [150, 3]]) {
 const z = sh(x) + 36;
 K.rock({
 x, y: Hf(x, z) + r * 0.3, z, r, sx: 1.2, sy: 0.7, sz: 1.1, seed: x, col: '#8a8680', rough: 0.35 }
);
 }
      for (let k = 0;
 k < 5;
 k++) {
 const x = -340 + rnd() * 700, z = sh(x) + 90 + rnd() * 120;
 K.at(x, Hf(x, z) - 0.15, z, rnd() * 6.28).yurt({
 r: 3.4, h: 2.5, col: '#2a2622' }
).end();
 }
      W.scatter(env, {
        geo: fl.grass(7, '#8a9a4a'), count: 6000, bounds: [-800, 20, 800, 600], cells: 10, seed: 362, cast: false, mat: {
 sway: 0.2, trans: 0.3 }
,        place: (x, z, r) => {
 const h = Hf(x, z);
 if (h < 1 || h > 60 || H.slope(Hf, x, z, 3) > 0.6) return null;
 return [x, h - 0.05, z, 1.2 + r() * 1.2, r() * 6.28, ...H.vary(r, 0.2), 1];
 }
      }
);
      W.birds(env, {
 count: 16, center: [0, 60, -200], radius: 420, height: 40, speed: 0.08, size: 2.2 }
);
    }
  }
);
}
)();
