/* 山河 · 中国 — scenes B: 华北 · 东北 (故宫 / 长城 / 哈尔滨 / 雪乡 / 漠河 / 长白山 / 呼伦贝尔 / 壶口 / 悬空寺) */
(function () {
  'use strict';
  const SH = window.SH, W = SH.W, N = SH.n, fl = SH.fl, c = SH.c, X = SH.xf, M = SH.M, A = SH.atmo, PI = Math.PI, H = SH.h;
  H.snow = (o, k = 1) => { o[0] = 0.86 * k; o[1] = 0.9 * k; o[2] = 0.95 * k; o[3] = 0; o[4] = 1; o[5] = 0; };

  /* ============ 09 故宫 · 紫禁 ============ */
  SH.scn({
    id: 'gugong', name: '故宫', sub: '紫禁', region: '北京 · 东城', lat: 39.92, lon: 116.39,
    poem: '九重城阙烟尘生', prose: '红墙黄瓦，殿宇重重。三大殿立于三层汉白玉台基之上，午门的门洞把斜阳切成一道道金线，鸽哨掠过角楼。',
    atmo: A('afternoon', { sun: [310, 27], fog: [0.00012, 0.004, 0, 0.000012], cover: 0.3, grade: { contrast: 1.08, sat: 1.12, tint: '#fff4e0' } }),
    shadowC: [0, 0, 100], shadowR: 420, drift: 0.5, clear: 2.2, ao: 3, aoK: 0.9,
    path: [[-260, 150, 620, 0, 10, 100, 46], [-120, 70, 470, 0, 12, 60, 46], [0, 46, 400, 0, 16, -40, 42], [60, 24, 230, 0, 18, -60, 44], [0, 60, 60, 0, 20, -120, 46]],
    build: function* (env) {
      W.sky(env, { cirrus: 0.4 });
      W.clouds(env, { base: 1200, top: 2600, scale: 5000, density: 0.01, fog: 0.00003 });
      W.water(env, { level: -1.2, color: '#2f4a44', absorb: [0.4, 0.2, 0.2], scale: 1 / 14, chop: 0.08, flow: 0.01 });
      const K = W.kit(env), red = '#9c2a1c', gold = '#c9952a', marble = '#cfcabb', pave = '#5c5a54';
      K.box(1500, 4, 500, 0, -2, 460, c(pave), M.brick); K.box(1500, 4, 870, 0, -2, -255, c(pave), M.brick);
      K.at(0, 0, 330, 0).gate({ w: 126, h: 14, d: 32, col: red, wall: red, roof: gold }).end();
      for (const s of [-1, 1]) {
        K.at(s * 63, 0, 385).box(28, 14, 80, 0, 0, 0, c(red), M.palace).at(0, 14, -24).pavilion({ n: 4, r: 8, h: 5.5, roofH: 6, cols: '#8a1f14', roof: gold }).at(0, 14, 26).pavilion({ n: 4, r: 8, h: 5.5, roofH: 6, cols: '#8a1f14', roof: gold }).end().end().end();
        K.box(3.2, 9, 640, s * 190, 0, 15, c(red), M.palace); K.box(4.6, 0.9, 640, s * 190, 9, 15, c(gold), M.tile);
        K.at(s * 92, 0, -60, PI / 2).hall({ w: 44, d: 16, h: 7, roofH: 5, base: 1.2, cols: '#8a1f14', wall: red, roof: gold }).end();
        K.cyl(1.3, 1.5, 2.8, s * 22, 0, -30, c('#4a4234'), M.gold, 10); K.cyl(0.5, 1.1, 1.2, s * 22, 2.8, -30, c('#4a4234'), M.gold, 10);
        K.box(150, 9, 3.2, s * 115, 0, -300, c(red), M.palace); K.box(150, 0.9, 4.6, s * 115, 9, -300, c(gold), M.tile);
        K.at(s * 190, 0, 330).box(12, 10, 12, 0, 0, 0, c(red), M.palace).at(0, 10, 0).pavilion({ n: 4, r: 5, h: 3.5, roofH: 5, cols: '#8a1f14', roof: gold }).end().end();
      }
      for (const x of [-64, -32, 0, 32, 64]) K.at(x, -1.2, 195, PI / 2).bridge({ span: 34, width: x === 0 ? 9 : 6.5, rise: 3.4, col: marble }).end();
      /* the front gate hall and the long galleries that close the first courtyard */
      K.at(0, 0, 150, 0).hall({ w: 58, d: 20, h: 8, roofH: 6.5, tiers: 2, base: 1.8, cols: '#8a1f14', wall: red, roof: gold, ridgeCol: '#e0b848' }).end();
      for (const s of [-1, 1]) {
        K.at(s * 96, 0, 150).box(120, 7.5, 12, 0, 0, 0, c(red), M.palace).at(0, 7.5, 0).box(124, 1.4, 15, 0, 0, 0, c(gold), M.tile).end().end();
        K.at(s * 124, 0, 52, PI / 2).hall({ w: 176, d: 12, h: 5.5, roofH: 4.2, base: 0.9, cols: '#8a1f14', wall: red, roof: gold }).end();
        for (let k = 0; k < 6; k++) K.cyl(1.1, 1.3, 2.6, s * 40, 0, 60 + k * 22, c('#4a4234'), M.gold, 10).cyl(0.4, 0.9, 1.1, s * 40, 2.6, 60 + k * 22, c('#4a4234'), M.gold, 10);
      }
      K.at(0, 0, -90, 0);
      K.box(140, 2.4, 110, 0, 0, 0, c(marble), M.stone); K.box(124, 2.4, 96, 0, 2.4, 0, c(marble), M.stone); K.box(108, 2.4, 82, 0, 4.8, 0, c(marble), M.stone);
      for (let i = 0; i < 8; i++) K.box(26, 0.9 * (i + 1), 2.3, 0, 0, 58 - i * 2.3, c(marble), M.stone);
      for (const s of [-1, 1]) { K.box(1.2, 8.4, 18, s * 13.6, 0, 50, c(marble), M.stone); K.box(0.8, 1.1, 82, s * 53.6, 7.2, 0, c(marble), M.stone); }
      K.at(0, 7.2, -12).hall({ w: 64, d: 34, h: 9.5, roofH: 7.5, tiers: 2, base: 0.4, cols: '#8a1f14', wall: red, roof: gold, ridgeCol: '#e0b848' }).end();
      K.at(0, 7.2, 32).hall({ w: 48, d: 20, h: 7.5, roofH: 6, tiers: 2, base: 0.3, cols: '#8a1f14', wall: red, roof: gold, ridgeCol: '#e0b848' }).end();
      K.end();
      K.at(0, 0, -300).gate({ w: 60, h: 10, d: 12, col: red, wall: red, roof: gold }).end();
      K.at(0, 0, -380).hall({ w: 40, d: 18, h: 7, roofH: 5.5, base: 1.4, cols: '#8a1f14', wall: red, roof: gold }).end();
      for (let k = 0; k < 12; k++) { const x = -150 + k * 27; K.cyl(0.5, 0.6, 5.5, x, 0, 150, c('#3a3a3c'), M.gold, 8); K.lantern(x, 6, 150, '#ffcf8a', 0.55); }
      W.particles(env, { kind: 3, count: 360, box: [260, 40, 420], vel: [0.2, 0.05, 0.1], size: 0.3, swirl: 1, color: '#ffd9a0', opacity: 0.5, soft: 2, add: true, fixed: true });
      W.birds(env, { count: 18, center: [0, 70, 120], radius: 260, height: 40, speed: 0.12, size: 1.3 });
    }
  });

  /* ============ 10 长城 · 苍岭 ============ */
  SH.scn({
    id: 'changcheng', name: '长城', sub: '苍岭', region: '北京 · 延庆', lat: 40.35, lon: 116.0,
    poem: '不到长城非好汉', prose: '巨龙盘踞在燕山的脊线上，敌楼一座接一座望向关外。秋霜染红了山枫，暮色里烽火台的轮廓被夕阳勾出金边。',
    atmo: A('afternoon', { sun: [300, 18], fog: [0.00009, 0.003, 0, 0.000012], cover: 0.35, rays: 0.7, grade: { contrast: 1.1, sat: 1.1, tint: '#fff0dc' } }),
    shadowC: [0, 600, 0], shadowR: 1300, drift: 0.8, clear: 8, ao: 4, aoK: 0.8,
    path: [[-1500, 640, -200, -1200, 410, -385, 44], [-1050, 500, -300, -600, 370, -254, 44], [-450, 450, -200, 0, 385, 101, 46], [150, 470, 150, 600, 440, 244, 48], [750, 520, 300, 300, 430, 214, 52]],
    build: function* (env) {
      const zr = x => 300 * Math.sin(x * 0.0011) + 120 * Math.sin(x * 0.0027 + 1);
      const height = (x, z) => {
        const r = N.ridged(x * 0.00045 + 2, z * 0.00045 + 5, 6), e = N.erode(x * 0.001, z * 0.001, 6), d = (z - zr(x)) / 240;
        return 160 + 520 * r * (0.55 + 0.45 * e) + 260 * Math.exp(-d * d) * (0.6 + 0.4 * N.fbm(x * 0.002, z * 0.002, 3)) + 40 * N.fbm(x * 0.004, z * 0.004, 3);
      };
      const rock = H.rgb('#7d766a'), g1 = H.rgb('#5a6a2c'), r1 = H.rgb('#a06a3c'), y1 = H.rgb('#b89c4c');
      yield* W.terrain(env, {
        size: 4200, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.007, 1.5], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const f = N.fbm(x * 0.004, z * 0.004, 3) * 0.5 + 0.5, f2 = N.vnoise(x * 0.012, z * 0.012);
          H.lerp3(o, g1, r1, SH.sstep(0.35, 0.6, f)); H.lerp3(o, o, y1, SH.sstep(0.55, 0.75, f2) * 0.7); H.lerp3(o, o, rock, SH.sstep(0.5, 0.85, sl));
          const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = SH.sstep(0.4, 0.8, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.sky(env, { cirrus: 0.45, sunSize: 1.1, diskGain: 70 });
      W.clouds(env, { base: 1500, top: 3200, scale: 6000, density: 0.009, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, pts = [];
      for (let x = -1950; x <= 1950; x += 50) pts.push([x, zr(x)]);
      K.wall(pts, { w: 11, h: 10, towerEvery: 150, towerH: 18, col: '#a39c8c' });
      const Pf = (x, off, dy, tx, fov) => { const z = zr(x) + off; return [x, Hf(x, z) + dy, z, tx, Hf(tx, zr(tx)) + 6, zr(tx), fov]; };
      env.def.path = [Pf(-1500, 120, 80, -1150, 46), Pf(-1000, 105, 70, -650, 46), Pf(-450, 95, 62, -100, 48), Pf(150, 95, 66, 500, 50), Pf(750, 130, 100, 300, 54)];
      const mk = (geo, count, seed, tint) => W.scatter(env, {
        geo, count, bounds: [-1900, -1700, 1900, 1700], cells: 10, seed,
        place: (x, z, r) => { const h = Hf(x, z); if (Math.abs(z - zr(x)) < 16 || H.slope(Hf, x, z, 4) > 1.25) return null; return [x, h - 0.5, z, 11 + r() * 11, r() * 6.28, ...tint(r), env.shadeAt(x, z)]; }
      });
      mk(fl.broadleaf(1, '#a8482a'), 1500, 101, r => H.vary(r, 0.2));
      mk(fl.broadleaf(2, '#c8862a'), 1300, 102, r => H.vary(r, 0.2));
      mk(fl.broadleaf(3, '#5f7a2c'), 1500, 103, r => H.vary(r, 0.2));
      mk(fl.pine(), 900, 104, r => H.vary(r, 0.18));
      W.mist(env, { count: 50, bounds: [-1700, -1500, 1700, 1500], y: 380, jitter: 120, size: [220, 480], opacity: 0.3, drift: [2, 0.6], fixed: true });
      W.birds(env, { count: 16, center: [0, 800, 0], radius: 600, height: 120, speed: 0.05, size: 3.5 });
    }
  });

  /* ============ 11 哈尔滨 · 冰雪 ============ */
  SH.scn({
    id: 'haerbin', name: '哈尔滨', sub: '冰雪', region: '黑龙江 · 哈尔滨', lat: 45.78, lon: 126.56,
    poem: '夜阑风静，灯影冰城', prose: '松花江畔的冬夜，万吨冰块垒成城堡与高塔，霓虹从冰芯里透出来。雪花落在睫毛上，零下二十度的空气里全是笑声。',
    atmo: A('night', { sun: [34, 40], snow: 1, fog: [0.0003, 0.006, 0, 0.00005], cover: 0.5, exposure: 1.5, bloom: 0.14, zenith: '#0a1230', horizon: '#2a2a50', grade: { contrast: 1.08, sat: 1.2, tint: '#eef2ff' }, fade: '#0c1220' }),
    shadowC: [0, 0, 0], shadowR: 300, drift: 0.5, clear: 2.2, ao: 2.5,
    path: [[-150, 9, 130, 0, 18, 0, 50], [-60, 7, 60, 10, 22, -20, 48], [0, 12, 24, 0, 30, -60, 52], [70, 30, -30, 0, 26, -40, 50], [140, 60, -120, 0, 20, 0, 56]],
    build: function* (env) {
      yield* W.terrain(env, {
        size: 1200, res: 256, mesh: 256, height: (x, z) => 0.3 * N.fbm(x * 0.02, z * 0.02, 2), sun: H.sun(env.def.atmo), surf: [0, 0, 0.08, 0.4],
        paint: (x, z, h, sl, nx, ny, nz, o) => H.snow(o, 0.9 + 0.2 * N.vnoise(x * 0.05, z * 0.05))
      });
      W.sky(env, { cirrus: 0.1 });
      W.clouds(env, { base: 1600, top: 3000, scale: 5000, density: 0.008, fog: 0.00002, bright: 0.5 });
      const K = W.kit(env), rnd = H.rng(111), cols = ['#6fd6ff', '#ff6fd0', '#7a8cff', '#6fffb0', '#ffd86a', '#ff8a6a'];
      const ice = (x, y, z, w, h, d, col, ry = 0) => K.at(x, y, z, ry).box(w, h, d, 0, 0, 0, c(col), M.ice).end();
      const spire = (x, y, z, r, h, col) => { K.add(SH.prim.cylGeo(0.05, r, h, 6), c(col), M.ice, X(x, y, z)); K.add(new THREE.SphereGeometry(r * 0.55, 10, 8), c(col), M.ice, X(x, y + h * 0.25, z)); };
      /* the ice castle */
      for (let i = 0; i < 5; i++) { const w = 22 - i * 4; ice(0, i * 8, -60, w, 8, w, cols[i % 6]); }
      spire(0, 40, -60, 5, 16, '#bfe8ff');
      for (const s of [-1, 1]) {
        ice(s * 11, 8, -60, 6, 16, 6, cols[1]); spire(s * 11, 24, -60, 3.6, 8, cols[0]);
        ice(s * 34, 0, -34, 3.4, 9, 62, cols[2]); ice(s * 34, 9, -34, 3.4, 1.6, 62, '#d8f0ff');
        for (let k = 0; k < 9; k++) ice(s * 34, 10.6, -62 + k * 7, 3.4, 1.6, 3, cols[(k + 3) % 6]);
        K.add(SH.prim.cylGeo(4.2, 4.6, 16, 10), c(cols[3]), M.ice, X(s * 34, 0, -2)); spire(s * 34, 16, -2, 4.8, 9, cols[4]);
        K.add(SH.prim.cylGeo(4.2, 4.6, 13, 10), c(cols[5]), M.ice, X(s * 34, 0, -66)); spire(s * 34, 13, -66, 4.8, 8, cols[1]);
      }
      ice(0, 0, -66, 68, 11, 3.4, cols[0]); ice(0, 0, -2, 22, 11, 3.4, cols[3]); ice(0, 11, -2, 3.4, 5, 3.4, cols[4]); ice(0, 0, -2, 6, 7, 4.2, '#0a1020');
      /* avenue of ice lanterns and sculptures */
      for (let k = 0; k < 26; k++) { const z = 110 - k * 6.5; for (const s of [-1, 1]) { const x = s * (9 + (k % 3) * 1.5); K.add(SH.prim.cylGeo(0.9, 1.1, 2.6, 6), c(cols[(k + (s > 0 ? 2 : 0)) % 6]), M.ice, X(x, 0, z)); if (k % 4 === 0) spire(x, 2.6, z, 1.3, 3.2, cols[(k + 1) % 6]); } }
      for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, x = Math.cos(a) * 90, z = -30 + Math.sin(a) * 90; ice(x, 0, z, 6 + rnd() * 6, 4 + rnd() * 9, 6 + rnd() * 6, cols[k % 6], rnd() * 3); }
      /* the ice wheel */
      K.add(new THREE.TorusGeometry(34, 1.1, 6, 48), c('#8ad0ff'), M.ice, X(78, 40, -70, 0.5));
      for (let k = 0; k < 12; k++) K.add(SH.prim.boxGeo(68, 0.5, 0.5), c('#c8e8ff'), M.ice, X(78, 40, -70, 0.5, 1, 1, 1, 0, k / 12 * PI));
      for (const s of [-1, 1]) K.add(SH.prim.boxGeo(2, 46, 2), c('#8ad0ff'), M.ice, X(78 + s * 9, 0, -70 + 12, 0.5, 1, 1, 1, 0, -s * 0.2));
      W.particles(env, { kind: 1, count: 9000, box: [46, 30, 46], vel: [0.6, -1.7, 0.3], size: 0.055, swirl: 1.2, color: '#ffffff', opacity: 0.9, soft: 0.6, fixed: true });
      W.particles(env, { kind: 3, count: 120, box: [240, 60, 240], vel: [0, 0.1, 0], size: 3, swirl: 1, color: '#9ad8ff', opacity: 0.35, soft: 6, add: true });
    }
  });

  /* ============ 12 雪乡 · 柴河 ============ */
  SH.scn({
    id: 'xuexiang', name: '雪乡', sub: '柴河', region: '黑龙江 · 海林', lat: 44.58, lon: 128.25,
    poem: '柴门闻犬吠，风雪夜归人', prose: '双峰林场的雪厚过屋檐，蘑菇状的雪顶压着木屋。红灯笼映在雪地上，炊烟笔直地升进零下三十度的夜空。',
    atmo: A('night', { sun: [20, 35], snow: 1, fog: [0.0004, 0.007, 0, 0.00006], cover: 0.6, exposure: 1.6, bloom: 0.13, zenith: '#0b1430', horizon: '#26304e', grade: { contrast: 1.08, sat: 1.16, tint: '#fff0e6' }, fade: '#0c1220' }),
    shadowC: [0, 0, 0], shadowR: 320, drift: 0.5, clear: 2.2, ao: 2.5,
    path: [[-130, 26, 120, 0, 6, 0, 46], [-60, 12, 70, 10, 5, 10, 46], [10, 8, 40, 40, 5, -10, 48], [70, 16, -10, 20, 6, -40, 50], [150, 46, -90, 0, 8, 0, 54]],
    build: function* (env) {
      const height = (x, z) => { const d = Math.hypot(x, z * 1.2); return 5 + SH.sstep(110, 520, d) * (110 + 250 * N.ridged(x * 0.0012 + 3, z * 0.0012, 5)) + 0.5 * N.fbm(x * 0.02, z * 0.02, 2); };
      yield* W.terrain(env, {
        size: 1800, res: 384, mesh: 320, height, sun: H.sun(env.def.atmo), surf: [0, 0.3, 0.02, 0.6],
        paint: (x, z, h, sl, nx, ny, nz, o) => H.snow(o, 0.88 + 0.24 * N.vnoise(x * 0.04, z * 0.04))
      });
      W.sky(env, { cirrus: 0.1 });
      W.clouds(env, { base: 1700, top: 3200, scale: 5000, density: 0.009, fog: 0.00002, bright: 0.55 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(122);
      for (let k = 0; k < 15; k++) {
        const side = k % 2 ? 1 : -1, x = -84 + k * 12 + (rnd() - 0.5) * 4, z = side * (13 + rnd() * 5), ry = side > 0 ? PI : 0, y = Hf(x, z) - 0.15;
        K.at(x, y, z, ry + (rnd() - 0.5) * 0.25).house({ w: 8 + rnd() * 4, d: 6.5, h: 3.2 + rnd() * 1.2, roofH: 2.2 + rnd() * 0.5, wall: '#9a7a56', roof: '#6a5a4a', steps: 1 });
        K.box(1.1, 2.6, 1.1, (rnd() - 0.5) * 3, 4.4, -1, c('#5a4034'), M.brick);
        K.lantern(-1.6, 2.5, 3.7, '#ff3a1a', 0.3).lantern(1.6, 2.5, 3.7, '#ff3a1a', 0.3).end();
      }
      K.at(0, Hf(0, 0) - 0.2, 0, PI / 2).box(0.5, 6, 0.5, -5, 0, 0, c('#5a3a26'), M.wood).box(0.5, 6, 0.5, 5, 0, 0, c('#5a3a26'), M.wood).box(12, 0.6, 0.7, 0, 5, 0, c('#5a3a26'), M.wood).box(13.4, 0.5, 1.6, 0, 6, 0, c('#3a3a3c'), M.tile).end();
      for (let k = 0; k < 40; k++) { const x = -90 + k * 4.6; for (const s of [-1, 1]) K.box(0.16, 1.3, 0.16, x, Hf(x, s * 6.5), s * 6.5, c('#4a3424'), M.wood); }
      for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const x = -80 + k * 20; K.cyl(0.1, 0.14, 5, x, Hf(x, s * 7.2), s * 7.2, c('#3a2a1c'), M.wood, 6); K.lantern(x, Hf(x, s * 7.2) + 5.2, s * 7.2, '#ff4a22', 0.36); }
      W.scatter(env, {
        geo: fl.conifer(5), count: 1300, bounds: [-800, -800, 800, 800], cells: 8, seed: 121,
        place: (x, z, r) => { const h = Hf(x, z); if (Math.hypot(x, z) < 34) return null; return [x, h - 0.3, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 1, count: 10000, box: [46, 30, 46], vel: [0.8, -1.9, 0.4], size: 0.06, swirl: 1.3, color: '#ffffff', opacity: 0.9, soft: 0.6, fixed: true });
      for (let k = 0; k < 15; k += 2) W.particles(env, { kind: 3, count: 26, box: [2, 12, 2], vel: [0.1, 0.9, 0], size: 2.2, swirl: 0.6, color: '#d8dce4', opacity: 0.12, soft: 3 });
      W.particles(env, { kind: 3, count: 200, box: [200, 14, 40], vel: [0, 0.05, 0], size: 1.2, swirl: 1, color: '#ffb070', opacity: 0.45, soft: 3, add: true });
    }
  });

  /* ============ 13 漠河 · 极光 ============ */
  SH.scn({
    id: 'mohe', name: '漠河', sub: '极光', region: '黑龙江 · 大兴安岭', lat: 52.97, lon: 122.53,
    poem: '极光摇影，北极村夜', prose: '中国最北的村庄。黑龙江在冰层下沉睡，樟子松披着雪站在河岸，极光像绿色的绸带从天顶垂落，照亮了雪原和木屋。',
    atmo: A('night', { sun: [180, 30], snow: 1, fog: [0.00015, 0.004, 0, 0.00003], cover: 0.12, exposure: 1.7, bloom: 0.16, zenith: '#061024', horizon: '#14264a', grade: { contrast: 1.1, sat: 1.25, tint: '#e8fff4' }, fade: '#081020' }),
    shadowC: [0, 0, 0], shadowR: 360, drift: 0.5, clear: 2.2,
    path: [[-160, 14, 110, 0, 30, -100, 52], [-70, 8, 60, 20, 40, -160, 54], [0, 6, 20, 40, 50, -200, 56], [60, 10, -30, 60, 60, -220, 56], [140, 30, -100, 0, 50, -200, 58]],
    build: function* (env) {
      const rx = z => 60 * Math.sin(z * 0.004);
      const height = (x, z) => { const d = Math.abs(x - rx(z)); return SH.sstep(46, 230, d) * (12 + 30 * N.fbm(x * 0.006, z * 0.006, 3) + 8 * N.ridged(x * 0.003, z * 0.003, 3)) + 0.3 * N.fbm(x * 0.03, z * 0.03, 2); };
      const ice = H.rgb('#31465a');
      yield* W.terrain(env, {
        size: 1800, res: 384, mesh: 320, height, sun: H.sun(env.def.atmo), surf: [0, 0.2, 0.03, 0.5],
        paint: (x, z, h, sl, nx, ny, nz, o) => { const d = Math.abs(x - rx(z)); if (d < 44) { const k = SH.sstep(0.35, 0.7, N.fbm(x * 0.02, z * 0.02, 3) * 0.5 + 0.5); H.lerp3(o, ice, [0.86, 0.9, 0.95], k); o[3] = 0; o[4] = k; o[5] = 0; } else H.snow(o, 0.88 + 0.24 * N.vnoise(x * 0.04, z * 0.04)); }
      });
      W.sky(env, { aurora: 1, cirrus: 0.08 });
      W.clouds(env, { base: 2600, top: 4200, scale: 6000, density: 0.004, fog: 0.00001, bright: 0.5, cover: 0.1 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(131);
      for (const [x, z, ry] of [[-72, -30, PI / 2], [-80, -58, PI / 2], [-66, -84, PI / 2 + 0.3], [78, -70, -PI / 2], [84, -104, -PI / 2 - 0.2]]) {
        K.at(x, Hf(x, z) - 0.15, z, ry).house({ w: 9 + rnd() * 3, d: 6.5, h: 3.3, roofH: 2.4, wall: '#6a4a34', roof: '#3a3028', steps: 1 });
        K.box(1.1, 2.8, 1.1, 2, 4.4, -1, c('#5a4034'), M.brick).lantern(0, 2.5, 3.7, '#ff5a22', 0.32).end();
      }
      K.at(-58, Hf(-58, -52), -52).rock({ x: 0, y: 0, z: 0, r: 2.6, sx: 1, sy: 1.7, sz: 0.7, seed: 4, col: '#8a8880', rough: 0.25 }).end();
      W.scatter(env, {
        geo: fl.conifer(5), count: 2000, bounds: [-850, -850, 850, 850], cells: 9, seed: 131,
        place: (x, z, r) => { const d = Math.abs(x - rx(z)); if (d < 58 || (d < 110 && r() < 0.7)) return null; return [x, Hf(x, z) - 0.3, z, 9 + r() * 10, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 1, count: 5000, box: [46, 30, 46], vel: [0.4, -1.2, 0.2], size: 0.05, swirl: 1, color: '#ffffff', opacity: 0.8, soft: 0.6, fixed: true });
      W.particles(env, { kind: 3, count: 90, box: [40, 14, 220], vel: [0, 0.05, 0], size: 1.2, swirl: 1, color: '#ffa860', opacity: 0.4, soft: 3, add: true });
    }
  });

  /* ============ 14 长白山 · 天池 ============ */
  SH.scn({
    id: 'changbaishan', name: '长白山', sub: '天池', region: '吉林 · 白山', lat: 42.0, lon: 128.06,
    poem: '一池天水，半壁云山', prose: '十六座山峰围着一汪深蓝的天池。风从火山口刮过，雪线以下是岳桦与云杉，天空蓝得像被洗过一样。',
    atmo: A('noon', { sun: [33, 50], fog: [0.00005, 0.002, 900, 0.000008], cover: 0.2, zenith: '#1a52a8', grade: { contrast: 1.1, sat: 1.15, tint: '#f2f8ff' } }),
    shadowC: [0, 1000, 0], shadowR: 1500, drift: 1.0, clear: 12, ao: 5, aoK: 0.8,
    path: [[-1100, 1560, 1000, 0, 1080, 0, 46], [-520, 1470, 700, 0, 1070, 0, 46], [-240, 1420, 560, 60, 1050, -60, 48], [300, 1400, 380, 0, 1060, -80, 50], [900, 1480, -200, 0, 1090, 0, 54]],
    build: function* (env) {
      const height = (x, z) => {
        const d = Math.hypot(x, z), cone = 1380 * Math.exp(-Math.pow(d / 1700, 1.6));
        const rim = Math.exp(-Math.pow((d - 520) / 260, 2)) * (90 + 110 * N.ridged(x * 0.002, z * 0.002, 4));
        const h = cone + rim + 30 * N.fbm(x * 0.003, z * 0.003, 4);
        return SH.lerp(h, 1040, SH.sstep(470, 300, d) * 0.96);
      };
      const rock = H.rgb('#6a6058'), pum = H.rgb('#a39a8a'), alp = H.rgb('#6a7a4a');
      yield* W.terrain(env, {
        size: 4400, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.8, 0.006, 1.6], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const inner = SH.sstep(640, 500, Math.hypot(x, z)), pk = N.fbm(x * 0.012, z * 0.012, 3) * 0.5 + 0.5;
          H.lerp3(o, pum, rock, SH.sstep(0.3, 0.7, N.fbm(x * 0.01, z * 0.01, 3) * 0.5 + 0.5)); H.lerp3(o, o, alp, SH.sstep(1000, 1150, h) * SH.sstep(0.3, 0.6, sl) * (1 - inner));
          const k = 0.78 + 0.44 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k;
          o[3] = Math.min(1, SH.sstep(0.5, 0.9, sl) * 0.45 + inner * 0.5); o[4] = Math.max(SH.sstep(1130, 1240, h + 70 * N.fbm(x * 0.006, z * 0.006, 2)) * SH.sstep(1.3, 0.7, sl), inner * SH.sstep(0.42, 0.62, pk) * 0.9); o[5] = 0;
        }
      });
      W.water(env, { level: 1062, color: '#2a5a8a', absorb: [0.3, 0.1, 0.05], scale: 1 / 30, chop: 0.14, flow: 0.01 });
      W.sky(env, { cirrus: 0.3 });
      W.clouds(env, { base: 1700, top: 3200, scale: 6000, density: 0.009, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, pk = H.peak(Hf, 0, 520, 160, 16);
      K.at(pk[0], pk[2] - 1, pk[1]).rock({ x: 0, y: 1, z: 0, r: 5, sx: 1, sy: 1.6, sz: 0.8, seed: 2, col: '#7a7068', rough: 0.35 }).end();
      W.scatter(env, {
        geo: fl.conifer(5), count: 1800, bounds: [-2000, -2000, 2000, 2000], cells: 10, seed: 141,
        place: (x, z, r) => { const h = Hf(x, z); if (h > 1090 || h < 1080 || H.slope(Hf, x, z, 4) > 1.1) return null; return [x, h - 0.5, z, 12 + r() * 10, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.birch(), count: 500, bounds: [-2000, -2000, 2000, 2000], cells: 10, seed: 142,
        place: (x, z, r) => { const h = Hf(x, z); if (h > 1100 || h < 1080 || H.slope(Hf, x, z, 4) > 1.1) return null; return [x, h - 0.5, z, 10 + r() * 8, r() * 6.28, ...H.vary(r, 0.16), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 14, center: [0, 1300, 0], radius: 500, height: 120, speed: 0.06, size: 3 });
    }
  });

  /* ============ 15 呼伦贝尔 · 草原 ============ */
  SH.scn({
    id: 'hulunbeier', name: '呼伦贝尔', sub: '草原', region: '内蒙古 · 呼伦贝尔', lat: 49.2, lon: 119.8,
    poem: '天苍苍，野茫茫，风吹草低见牛羊', prose: '莫日格勒河在草甸上绕出九曲，蒙古包升起炊烟。牧人策马而过，云影在无边的绿毯上缓缓移动。',
    atmo: A('afternoon', { sun: [250, 32], fog: [0.00008, 0.003, 0, 0.00001], cover: 0.42, grade: { contrast: 1.06, sat: 1.16, tint: '#fffbe6' } }),
    shadowC: [0, 0, 0], shadowR: 500, drift: 0.6, clear: 2.4,
    path: [[-560, 60, 320, -60, 6, 0, 46], [-300, 26, 180, -40, 6, -20, 44], [-100, 12, 90, 20, 6, -30, 46], [80, 16, 30, 160, 8, -80, 48], [300, 60, -120, 0, 6, -20, 52]],
    build: function* (env) {
      const rz = x => 70 * Math.sin(x * 0.006) + 30 * Math.sin(x * 0.017 + 2);
      const height = (x, z) => { const land = 16 + 12 * N.fbm(x * 0.0015, z * 0.0015, 4) + 2.2 * N.fbm(x * 0.012, z * 0.012, 3); return SH.lerp(-5, land, SH.sstep(5, 22, Math.abs(z - rz(x)))) + SH.sstep(600, 1400, Math.hypot(x, z)) * 110 * N.ridged(x * 0.001, z * 0.001, 4); };
      const g1 = H.rgb('#6f9a3c'), g2 = H.rgb('#5a8a34'), yel = H.rgb('#d6c246'), pur = H.rgb('#9a7ab8'), mud = H.rgb('#5a5440');
      yield* W.terrain(env, {
        size: 3200, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.2, 0.02, 0.8],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, mud, 0.85 + 0.3 * N.vnoise(x * 0.06, z * 0.06));
          else { H.lerp3(o, g1, g2, N.fbm(x * 0.006, z * 0.006, 3) * 0.5 + 0.5); H.lerp3(o, o, yel, SH.sstep(0.72, 0.8, N.vnoise(x * 0.02, z * 0.02)) * 0.7); H.lerp3(o, o, pur, SH.sstep(0.76, 0.84, N.vnoise(x * 0.024 + 9, z * 0.024)) * 0.6); const k = 0.84 + 0.32 * N.vnoise(x * 0.2, z * 0.2); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = 0; o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#3a5a6a', absorb: [0.3, 0.14, 0.12], scale: 1 / 24, chop: 0.1, flow: 0.03, angle: 0.02 });
      W.sky(env, { cirrus: 0.5 });
      W.clouds(env, { base: 900, top: 2500, scale: 3600, density: 0.012, fog: 0.00002 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(151);
      for (const [x, z, r] of [[40, -34, 5.5], [58, -44, 4.5], [24, -52, 4.2], [70, -24, 4], [-6, -40, 3.8], [48, -70, 3.6], [92, -52, 3.4]]) K.at(x, Hf(x, z) - 0.1, z, rnd() * 6.28).yurt({ r, h: r * 0.52 }).end();
      for (let k = 0; k < 11; k++) {
        const x = 10 + rnd() * 110, z = -100 + rnd() * 50, s = 0.9 + rnd() * 0.4, col = c(['#6a4630', '#3a2a22', '#b08a5a', '#e0d8c8'][k % 4]), y = Hf(x, z), ry = rnd() * 6.28;
        K.at(x, y, z, ry, s);
        K.box(2.3, 0.85, 0.62, 0, 1.15, 0, col, M.plain);
        for (const [lx, lz] of [[-0.85, 0.2], [-0.85, -0.2], [0.85, 0.2], [0.85, -0.2]]) K.cyl(0.09, 0.07, 1.15, lx, 0, lz, col, M.plain, 5);
        K.add(SH.prim.boxGeo(0.34, 1.0, 0.36), col, M.plain, X(1.25, 1.5, 0, 0, 1, 1, 1, 0, -0.7));
        K.add(SH.prim.boxGeo(0.62, 0.3, 0.3), col, M.plain, X(1.85, 2.3, 0, 0, 1, 1, 1, 0, 0.3));
        K.add(SH.prim.boxGeo(0.12, 0.9, 0.12), c('#2a1c14'), M.plain, X(-1.2, 1.3, 0, 0, 1, 1, 1, 0, 0.35));
        K.end();
      }
      K.at(40, Hf(40, -22), -22).cyl(0.12, 0.16, 9, 0, 0, 0, c('#6a5a48'), M.wood, 6).cyl(0.12, 0.16, 9, 22, 0, 0, c('#6a5a48'), M.wood, 6).end();
      W.flags(env, { from: [40, Hf(40, -22) + 8.6, -22], to: [62, Hf(62, -22) + 8.6, -22], sag: 1.2, count: 26, size: 1.3, colors: ['#2f6fd0', '#f4f4f0', '#3aa0e0', '#e8c840', '#d84a3a'], sway: 0.6 });
      W.scatter(env, {
        geo: fl.bush(3, '#e8e4d8'), count: 160, bounds: [-180, -150, 260, 110], cells: 6, seed: 152,
        place: (x, z, r) => { const cx = Math.round(x / 60) * 60 + 20, d = Math.hypot(x - cx, z + 60); if (d > 26 || Math.abs(z - rz(x)) < 22) return null; return [x, Hf(x, z) - 0.15, z, 1.5 + r() * 0.8, r() * 6.28, ...H.vary(r, 0.08), 1]; }
      });
      W.scatter(env, {
        geo: fl.grass(7, '#7fa83c'), count: 8000, bounds: [-420, -260, 420, 260], cells: 10, seed: 153, cast: false, mat: { sway: 0.22, trans: 0.4 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 0.5) return null; return [x, h - 0.05, z, 1.6 + r() * 1.6, r() * 6.28, ...H.vary(r, 0.2), 1]; }
      });
      W.particles(env, { kind: 3, count: 70, box: [200, 30, 200], vel: [0.4, 0.5, 0.1], size: 5, swirl: 1.5, color: '#f4f4f0', opacity: 0.1, soft: 6 });
      W.birds(env, { count: 16, center: [0, 90, 0], radius: 360, height: 40, speed: 0.09, size: 2 });
    }
  });

  /* ============ 16 壶口 · 黄河 ============ */
  SH.scn({
    id: 'hukou', name: '壶口', sub: '黄河', region: '山西 · 吉县', lat: 36.14, lon: 110.44,
    poem: '黄河之水天上来，奔流到海不复回', prose: '千里黄河收进一壶。浊浪从三十米高的石槽跌落，水雾腾起数丈，晴日里横出一道彩虹，轰鸣声震得脚下的岩石都在发抖。',
    atmo: A('noon', { sun: [144, 52], fog: [0.00012, 0.004, 0, 0.00002], cover: 0.25, rays: 0.5, grade: { contrast: 1.08, sat: 1.1, tint: '#fff6e4' } }),
    shadowC: [0, 0, 0], shadowR: 420, drift: 0.5, clear: 2.5, free: true, ao: 3,
    path: [[320, 140, 240, 0, -8, 0, 46], [200, 70, 40, 0, -12, 0, 46], [90, 4, 14, 0, -14, 0, 48], [60, -6, 10, -6, -16, 0, 52], [240, -8, 22, 0, -16, 0, 54]],
    build: function* (env) {
      const zc = x => 40 * Math.sin(x * 0.004), hw = x => x < 0 ? 58 + 8 * Math.sin(x * 0.012) : 30 + 0.02 * x + 5 * Math.sin(x * 0.013), bed = x => x < 0 ? -3 : SH.lerp(-3, -33, SH.sstep(-8, 8, x));
      const height = (x, z) => { const d = Math.abs(z - zc(x)), ww = hw(x), top = 72 + 20 * N.fbm(x * 0.004, z * 0.004, 4) + 5 * N.fbm(x * 0.02, z * 0.02, 3); return bed(x) + (top - bed(x)) * Math.pow(SH.sstep(ww, ww + 55, d), 0.8); };
      const loess = H.rgb('#a08454'), rock = H.rgb('#7a6a52'), dry = H.rgb('#8f8a4a'), wet = H.rgb('#4a4034');
      yield* W.terrain(env, {
        size: 1600, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 1, 0.02, 1.4],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          H.lerp3(o, loess, rock, SH.sstep(0.35, 0.7, sl)); H.lerp3(o, o, dry, SH.sstep(0.4, 0.65, N.fbm(x * 0.01, z * 0.01, 3) * 0.5 + 0.5) * SH.sstep(0.3, 0.1, sl)); if (h < 4) H.lerp3(o, wet, o, 0.7);
          const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 1; o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, size: 1394, cx: -703, color: '#a8843c', absorb: [0.25, 0.35, 0.6], scale: 1 / 22, chop: 0.3, flow: 0.05, foam: 1 });
      W.water(env, { level: -30, size: 1500, cx: 760, color: '#a8843c', absorb: [0.25, 0.35, 0.6], scale: 1 / 18, chop: 0.38, flow: 0.08, foam: 1 });
      W.sky(env, { cirrus: 0.35 });
      W.clouds(env, { base: 1300, top: 2800, scale: 5000, density: 0.01, fog: 0.00003 });
      W.fall(env, { a: [-6, zc(-6) - 58], b: [-6, zc(-6) + 58], top: 0.2, bottom: -30.5, run: 15, dx: 1, dz: 0, color: '#b89858', foam: '#f0e6cc', repeat: 5, flow: 1.1, wide: 1.04, opacity: 0.95 });
      W.fall(env, { a: [20, zc(20) - 30], b: [20, zc(20) + 30], top: -4, bottom: -30.5, run: 8, dx: 1, dz: 0, color: '#b89858', foam: '#f0e6cc', repeat: 2.5, flow: 1.3, wide: 1.02, opacity: 0.8 });
      const K = W.kit(env), Hf = env.heightAt;
      K.at(70, Hf(70, 96) - 0.3, 96).pavilion({ r: 2.8, h: 3.4, roofH: 2.6 }).end();
      H.ribbon(K, Hf, [[70, 90], [84, 70], [100, 44]], { w: 3, h: 0.4, col: '#8f8a7c', lift: 0.2, step: 4, rail: true });
      W.scatter(env, {
        geo: fl.bush(4, '#8a8a4a'), count: 700, bounds: [-750, -750, 750, 750], cells: 8, seed: 161, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 40 || H.slope(Hf, x, z, 4) > 0.6) return null; return [x, h - 0.2, z, 2 + r() * 3, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.grass(7, '#a89a4a'), count: 5000, bounds: [-500, -500, 500, 500], cells: 10, seed: 162, cast: false, mat: { sway: 0.2, trans: 0.3 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 40 || H.slope(Hf, x, z, 4) > 0.6) return null; return [x, h - 0.05, z, 1.4 + r() * 1.4, r() * 6.28, ...H.vary(r, 0.2), 1]; }
      });
      W.mist(env, { count: 46, bounds: [-40, -64, 130, 64], y: -20, jitter: 18, size: [18, 44], opacity: 0.55, color: '#efe6d0', drift: [1.4, 0.2] });
      W.particles(env, { kind: 1, count: 2200, box: [80, 36, 80], vel: [0.7, 1.5, 0], size: 0.26, swirl: 2, color: '#efe6d0', opacity: 0.22, soft: 4, fixed: true });
      W.birds(env, { count: 12, center: [0, 60, 0], radius: 240, height: 40, speed: 0.1, size: 1.8 });
    }
  });

  /* ============ 17 悬空寺 · 绝壁 ============ */
  SH.scn({
    id: 'xuankong', name: '悬空寺', sub: '绝壁', region: '山西 · 浑源', lat: 39.66, lon: 113.71,
    poem: '危楼高百尺，手可摘星辰', prose: '金龙峡的绝壁之上，悬空寺用木柱与铁链托起四十间殿阁。脚下是轰鸣的浑河，上方是斧削般的崖壁，殿宇如悬在云端。',
    atmo: A('morning', { sun: [40, 62], fog: [0.0001, 0.003, 0, 0.000012], cover: 0.25, rays: 0.5, grade: { contrast: 1.08, sat: 1.08, tint: '#fff6e6' } }),
    shadowC: [0, 60, -30], shadowR: 420, drift: 0.5, clear: 2.5, ao: 3, aoK: 0.9,
    path: [[150, 122, 40, 0, 78, -46, 44], [66, 98, 28, 0, 79, -46, 42], [12, 88, 22, -8, 82, -47, 42], [-46, 92, 24, 0, 80, -46, 44], [-120, 124, 26, 0, 80, -46, 48]],
    build: function* (env) {
      const zc = x => 30 * Math.sin(x * 0.003);
      const height = (x, z) => {
        const d = Math.abs(z - zc(x)), c1 = SH.sstep(26, 50, d), c2 = SH.sstep(50, 150, d);
        return 4 + 76 * c1 + 330 * Math.pow(c2, 0.8) + 6 * N.fbm(x * 0.01, z * 0.01, 3) * c1 + 1.5 * N.fbm(x * 0.03, z * 0.03, 2) - 7 * SH.sstep(14, 4, d);
      };
      const rock = H.rgb('#8a7a66'), dark = H.rgb('#5a4e42'), veg = H.rgb('#4a5a34');
      yield* W.terrain(env, {
        size: 2000, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 1, 0.012, 1.5],
        paint: (x, z, h, sl, nx, ny, nz, o) => { H.lerp3(o, rock, dark, SH.sstep(0.3, 0.7, N.fbm(x * 0.008, z * 0.008, 3) * 0.5 + 0.5)); H.lerp3(o, o, veg, SH.sstep(0.7, 0.35, sl) * SH.sstep(0.4, 0.7, N.fbm(x * 0.02, z * 0.02, 2) * 0.5 + 0.5)); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; o[3] = 1; o[4] = 0; o[5] = 0; }
      });
      W.water(env, { level: 0, color: '#3f5a4a', absorb: [0.4, 0.2, 0.26], scale: 1 / 16, chop: 0.2, flow: 0.05, angle: 1.57 });
      W.sky(env, { cirrus: 0.35 });
      W.clouds(env, { base: 1300, top: 2800, scale: 5000, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt, z0 = zc(0), wood = '#6a4e36';
      K.box(66, 1.4, 7.5, 0, 77.3, z0 - 47, c(wood), M.wood);
      K.box(66, 1.2, 4, 0, 83.2, z0 - 49.4, c(wood), M.wood);
      for (let x = -30; x <= 30; x += 6) { K.cyl(0.22, 0.26, 30, x, 48, z0 - 43.6, c(wood), M.wood, 6); K.cyl(0.12, 0.14, 6, x, 77.8, z0 - 43.9, c(wood), M.wood, 5); }
      const hl = { cols: '#7a1f16', wall: '#9c2a1c', roof: '#2b3036' };
      K.at(-20, 78, z0 - 46).hall({ w: 12, d: 6, h: 4.2, roofH: 2.6, base: 0.3, ...hl }).end();
      K.at(0, 78, z0 - 46).hall({ w: 16, d: 6.5, h: 5.5, roofH: 3.2, tiers: 2, base: 0.3, ...hl }).end();
      K.at(20, 78, z0 - 46).hall({ w: 12, d: 6, h: 4.2, roofH: 2.6, base: 0.3, ...hl }).end();
      for (const x of [-10, 10]) K.at(x, 84.4, z0 - 49.6).pavilion({ r: 2.4, h: 3.2, roofH: 2.6, cols: '#7a1f16' }).end();
      H.ribbon(K, Hf, [[-74, zc(-74) - 47], [-34, z0 - 44.5], [34, z0 - 44.5], [74, zc(74) - 47]], { w: 2.2, h: 0.3, col: wood, mat: M.wood, flat: 77.7, lift: 0, step: 4, rail: true });
      W.scatter(env, {
        geo: fl.pine(), count: 1100, bounds: [-900, -900, 900, 900], cells: 9, seed: 171,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 14 || H.slope(Hf, x, z, 4) > 0.9) return null; return [x, h - 0.4, z, 8 + r() * 8, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(5, '#4a5a30'), count: 800, bounds: [-900, -900, 900, 900], cells: 9, seed: 172, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 6 || H.slope(Hf, x, z, 4) > 1.2) return null; return [x, h - 0.3, z, 2.5 + r() * 3, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.mist(env, { count: 30, bounds: [-500, -20, 500, 20], y: 50, jitter: 40, size: [30, 70], opacity: 0.22, drift: [1, 0.2] });
      W.birds(env, { count: 14, center: [0, 110, 0], radius: 160, height: 50, speed: 0.12, size: 1.6 });
    }
  });
})();
