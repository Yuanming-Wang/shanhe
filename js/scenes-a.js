/* 山河 · 中国 — scenes A: helpers + 华东 (江南 / 西湖 / 黄山 / 泰山 / 土楼 / 婺源 / 日月潭 / 外滩) */
(function () {
  'use strict';
  const SH = window.SH, W = SH.W, N = SH.n, fl = SH.fl, c = SH.c, X = SH.xf, M = SH.M, A = SH.atmo, PI = Math.PI;
  const S = SH.scenes = [];
  SH.scn = def => { S.push(def); return def; };
  const H = SH.h = {
    sun(a) { const el = SH.rad(a.sun[1]), az = SH.rad(a.sun[0]); return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize(); },
    vary(r, k = 0.14) { const v = 1 - k + r() * 2 * k; return [v, v, v]; },
    rgb(hex) { const k = c(hex); return [k.r, k.g, k.b]; },
    set(o, a, k = 1) { o[0] = a[0] * k; o[1] = a[1] * k; o[2] = a[2] * k; },
    lerp3(o, a, b, t) { o[0] = a[0] + (b[0] - a[0]) * t; o[1] = a[1] + (b[1] - a[1]) * t; o[2] = a[2] + (b[2] - a[2]) * t; },
    rng: SH.mulberry,
    tint(o, r, g, b, k) { o[0] *= r * k; o[1] *= g * k; o[2] *= b * k; },
    /* stepped ribbon that follows the terrain: stairs, paths, causeways, dykes */
    ribbon(K, Hf, pts, o) {
      const w = o.w || 3, h = o.h || 0.3, col = c(o.col || '#8f8d86'), mat = o.mat || M.stone, lift = o.lift ?? 0.1, ds = o.step || 4, P = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / ds));
        for (let k = 0; k < n; k++) P.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
      }
      P.push(pts[pts.length - 1]);
      for (let i = 0; i < P.length - 1; i++) {
        const a = P[i], b = P[i + 1], ay = (o.flat ?? Hf(a[0], a[1])) + lift, by = (o.flat ?? Hf(b[0], b[1])) + lift;
        const run = Math.hypot(b[0] - a[0], b[1] - a[1]), len = Math.hypot(run, by - ay), pitch = Math.atan2(by - ay, run);
        const m = X((a[0] + b[0]) / 2, (ay + by) / 2, (a[1] + b[1]) / 2, Math.atan2(b[0] - a[0], b[1] - a[1]), 1, 1, 1, -pitch, 0);
        K.add(SH.prim.boxGeo(len * 1.05, h, w), col, mat, new THREE.Matrix4().multiplyMatrices(m, X(0, -h, 0)));
        if (o.rail) for (const s of [-1, 1]) K.add(SH.prim.boxGeo(len * 1.05, 0.9, 0.2), col, mat, new THREE.Matrix4().multiplyMatrices(m, X(0, 0, s * (w / 2 - 0.1))));
      }
      return K;
    },
    /* highest point of the terrain near (cx, cz) within radius r */
    peak(Hf, cx, cz, r, step = 16) { let b = [cx, cz, -1e9]; for (let x = cx - r; x <= cx + r; x += step) for (let z = cz - r; z <= cz + r; z += step) { const h = Hf(x, z); if (h > b[2]) b = [x, z, h]; } return b; },
    slope(Hf, x, z, e = 3) { return Math.hypot(Hf(x + e, z) - Hf(x - e, z), Hf(x, z + e) - Hf(x, z - e)) / (2 * e); }
  };

  /* ============ 01 江南 · 烟雨 ============ */
  SH.scn({
    id: 'jiangnan', name: '江南', sub: '烟雨', region: '江苏 · 苏州', lat: 31.3, lon: 120.6,
    poem: '春水碧于天，画船听雨眠', prose: '粉墙黛瓦，小桥流水。细雨把水巷洗成一幅水墨，橹声摇过石桥，灯影在涟漪里慢慢散开。',
    atmo: A('overcast', { rain: 1, fog: [0.0016, 0.012, 0, 0.00028], cover: 0.8, wind: [0.5, 0.3, 0.25], grade: { contrast: 1.06, sat: 0.92, tint: '#eef4f2' }, fade: '#dfe6e6' }),
    shadowC: [0, 0, 0], shadowR: 170, drift: 0.45, clear: 2.0,
    path: [[150, 3.4, 27, 60, 3.6, 24, 46], [70, 3.8, 22, 10, 5, 6, 44], [22, 6.5, 24, -20, 4, -4, 46], [-34, 13, -14, -110, 5, -30, 50], [-120, 24, -62, -40, 3, -16, 54]],
    build: function* (env) {
      const zc = x => 38 * Math.sin(x * 0.0042) + 14 * Math.sin(x * 0.011 + 1.3), dz = x => 38 * 0.0042 * Math.cos(x * 0.0042) + 14 * 0.011 * Math.cos(x * 0.011 + 1.3);
      const xb = -95, land = (x, z) => 1.15 + 0.2 * N.fbm(x * 0.012, z * 0.012, 3);
      const height = (x, z) => { const d = Math.abs(z - zc(x)), d2 = Math.abs(x - xb); return Math.min(SH.lerp(-2.6, land(x, z), SH.sstep(6.5, 10.5, d)), SH.lerp(-2.2, land(x, z), SH.sstep(4.5, 8, d2))); };
      const stone = H.rgb('#6b6c64'), grass = H.rgb('#4f5c3a'), mud = H.rgb('#55544a');
      yield* W.terrain(env, {
        size: 1400, res: 256, mesh: 256, height, sun: H.sun(env.def.atmo), surf: [0, 0, 0.07, 0.5],
        paint: (x, z, h, sl, nx, ny, nz, o) => { const d = Math.abs(z - zc(x)), k = SH.sstep(36, 16, d) * SH.sstep(0.6, 1.1, h), n = 0.82 + 0.36 * N.vnoise(x * 0.21, z * 0.21); H.lerp3(o, grass, stone, h < 0.25 ? 0 : k); o[0] *= n; o[1] *= n; o[2] *= n; if (h < 0.25) H.set(o, mud, n); o[3] = 0; o[4] = 0; o[5] = h < 0.25 ? 0 : k; }
      });
      W.water(env, { level: 0, color: '#3d4d46', absorb: [0.55, 0.32, 0.3], scale: 1 / 20, chop: 0.13, flow: 0.02, angle: 0.1 });
      W.sky(env, { cirrus: 0.1 });
      W.clouds(env, { base: 500, top: 1300, scale: 2800, density: 0.014, fog: 0.00012, bright: 2.1 });
      const K = W.kit(env), rnd = SH.mulberry(101), Hf = env.heightAt;
      for (const side of [1, -1]) {
        let x = -430;
        while (x < 430) {
          const w = 8 + rnd() * 5.5, d = 6.5 + rnd() * 1.8, off = 13.5 + d / 2 + rnd() * 2.5;
          if (Math.abs(x - xb) > 12 + w / 2) {
            const z = zc(x) + side * off, ry = side > 0 ? Math.atan2(dz(x), -1) : Math.atan2(-dz(x), 1), two = rnd() < 0.4;
            K.at(x, Hf(x, z) - 0.1, z, ry).house({ w, d, h: two ? 5.6 : 3.4 + rnd() * 0.6, roofH: 1.7 + rnd() * 0.5, steps: rnd() < 0.5 ? 3 : 5 });
            if (rnd() < 0.6) K.lantern((rnd() - 0.5) * w * 0.6, 2.5, d / 2 + 0.45, '#ff4a22', 0.22);
            K.end();
          }
          x += w + 1.2 + rnd() * 3.5;
        }
        for (let k = 0; k < 46; k++) {
          const x2 = -420 + rnd() * 840, z2 = zc(x2) + side * (34 + rnd() * 26);
          if (Math.abs(x2 - xb) < 14) continue;
          K.at(x2, Hf(x2, z2) - 0.1, z2, rnd() * 6.28).house({ w: 8 + rnd() * 6, d: 7, h: 3.3 + rnd() * 2.4, roofH: 1.8, steps: 3 }).end();
        }
      }
      for (const side of [1, -1]) for (let z = zc(xb) + 34; z < 260; z += 11 + rnd() * 4) {
        const x = xb + side * (9.5 + 3.5 + rnd() * 1.5);
        K.at(x, Hf(x, z) - 0.1, z, side > 0 ? -PI / 2 : PI / 2).house({ w: 8 + rnd() * 4, d: 6.5, h: 3.4 + rnd() * 2, roofH: 1.7, steps: 3 }).end();
      }
      K.at(0, 1.0, zc(0), Math.atan2(1, dz(0))).bridge({ span: 21, width: 4.2, rise: 4.4 }).end();
      K.at(xb, 1.0, zc(xb) + 62, 0).bridge({ span: 15, width: 3.4, rise: 3.2 }).end();
      const b1 = W.boat(env, { lamp: '#ff6a2a' }), b2 = W.boat(env, {}), b3 = W.boat(env, { lamp: '#ff6a2a' });
      b2.position.set(64, 0, zc(64) - 5.4); b2.rotation.y = Math.atan2(-dz(64), 1) + 0.1;
      b3.position.set(-150, 0, zc(-150) + 5.2); b3.rotation.y = Math.atan2(-dz(-150), 1) + PI;
      env.onUpdate(t => {
        const x = 170 - ((t * 1.15) % 250);
        b1.position.set(x, 0.02 * Math.sin(t * 1.3), zc(x) + 2.2); b1.rotation.y = Math.atan2(dz(x), -1);
      });
      const v = (r, k) => H.vary(r, k);
      W.scatter(env, {
        geo: fl.willow(), count: 170, bounds: [-430, -170, 430, 170], cells: 8, seed: 5, mat: { sway: 0.05, trans: 0.5 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 11 || d > 13.6 || Math.abs(x - xb) < 9 || Math.abs(x) < 15) return null; return [x, Hf(x, z) - 0.1, z, 7.5 + r() * 4.5, r() * 6.28, ...v(r, 0.16), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bamboo(), count: 260, bounds: [-430, -200, 430, 200], cells: 8, seed: 6, mat: { sway: 0.07, trans: 0.5 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 26 || d > 75 || Math.abs(x - xb) < 12) return null; return [x, Hf(x, z) - 0.1, z, 7 + r() * 5, r() * 6.28, ...v(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(2), count: 520, bounds: [-430, -170, 430, 170], cells: 8, seed: 7,
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 10.6 || d > 30 || Math.abs(x - xb) < 8.5) return null; return [x, Hf(x, z) - 0.1, z, 1.6 + r() * 2.2, r() * 6.28, ...v(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.grass(7, '#5d7a3a'), count: 4200, bounds: [-430, -170, 430, 170], cells: 10, seed: 8, cast: false, mat: { sway: 0.2, trans: 0.4 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)), d2 = Math.abs(x - xb); if ((d < 9.6 && d2 > 7.6) || d > 70) return null; if (d2 < 7.6 && d > 10) return null; return [x, Hf(x, z) - 0.03, z, 1.2 + r() * 1.6, r() * 6.28, ...v(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.lotus(true), count: 300, bounds: [-430, -80, 430, 80], cells: 8, seed: 9, cast: false, mat: { sway: 0.03, trans: 0.4 },
        place: (x, z, r) => { const d = Math.abs(z - zc(x)); if (d < 4.2 || d > 6.6 || N.vnoise(x * 0.03, z * 0.03) < 0.5) return null; return [x, -0.04, z, 1.5 + r() * 1.1, r() * 6.28, ...v(r, 0.15), 1]; }
      });
      W.particles(env, { kind: 0, count: 15000, box: [44, 28, 44], vel: [1.2, -21, 0.6], size: 0.013, stretch: 28, opacity: 0.3, soft: 0.6, fixed: true });
      W.mist(env, { count: 80, bounds: [-420, -150, 420, 150], y: 2.6, jitter: 3, size: [14, 34], opacity: 0.2, drift: [0.5, 0.15] });
    }
  });

  /* ============ 02 西湖 · 断桥 ============ */
  SH.scn({
    id: 'xihu', name: '西湖', sub: '断桥', region: '浙江 · 杭州', lat: 30.26, lon: 120.15,
    poem: '水光潋滟晴方好，山色空蒙雨亦奇', prose: '一湖烟水，半堤杨柳。断桥不断，孤山不孤。晨雾从宝石山脚漫过来，画舫摇过保俶塔的倒影。',
    atmo: A('morning', { sun: [33, 17], fog: [0.00032, 0.006, 0, 0.00004], cover: 0.3, grade: { contrast: 1.05, sat: 1.06, tint: '#f6f8f2' } }),
    shadowC: [0, 0, 0], shadowR: 450, drift: 0.6, clear: 2.4,
    path: [[200, 8, 70, -55, 4, 3, 44], [110, 9, 52, -55, 5, 3, 44], [50, 10, 40, -55, 5, 2, 46], [20, 14, 30, 120, 20, -60, 46], [210, 46, 40, 80, 34, -220, 50]],
    build: function* (env) {
      const cz = x => 10 * Math.sin(x * 0.0052 + 0.6);
      const height = (x, z) => {
        const bed = -3.4 + 0.8 * N.fbm(x * 0.01, z * 0.01, 2);
        const north = SH.sstep(-250, -520, z) * (70 + 170 * N.ridged(x * 0.0015 + 3, z * 0.0015, 5) + 26 * N.fbm(x * 0.006, z * 0.006, 3));
        const south = SH.sstep(340, 460, z) * (5.5 + 16 * Math.max(0, N.fbm(x * 0.004, z * 0.004, 3)));
        const isle = SH.sstep(52, 22, Math.hypot(x - 250, z - 190)) * 6;
        return bed + north + south + isle;
      };
      const mud = H.rgb('#4d4a3c'), grass = H.rgb('#4f6a38'), rock = H.rgb('#8b8778'), sand = H.rgb('#b9b08a');
      yield* W.terrain(env, {
        size: 2600, res: 384, mesh: 320, height, sun: H.sun(env.def.atmo), surf: [0, 0.5, 0.012, 1.2],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.3) H.set(o, mud, 0.8 + 0.4 * N.vnoise(x * 0.05, z * 0.05));
          else { H.lerp3(o, grass, rock, SH.sstep(0.25, 0.6, sl)); const k = 0.8 + 0.4 * N.fbm(x * 0.02, z * 0.02, 3); o[0] *= k; o[1] *= k; o[2] *= k; if (h < 1.4) H.lerp3(o, sand, o, 0.5); }
          o[3] = SH.sstep(0.3, 0.6, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#2f5a4a', absorb: [0.36, 0.12, 0.17], scale: 1 / 26, chop: 0.1, flow: 0.01 });
      W.sky(env, { cirrus: 0.45 });
      W.clouds(env, { base: 900, top: 2200, scale: 4200, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(202), stone = '#8d8b82', a = [], b = [];
      for (let x = -440; x <= -69; x += 10) a.push([x, cz(x)]);
      for (let x = -41; x <= 480; x += 10) b.push([x, cz(x)]);
      H.ribbon(K, Hf, a, { w: 9, h: 2, col: stone, mat: M.brick, flat: 1.0, lift: 0, step: 5 });
      H.ribbon(K, Hf, b, { w: 9, h: 2, col: stone, mat: M.brick, flat: 1.0, lift: 0, step: 5 });
      K.at(-55, 1.0, cz(-55), 0).bridge({ span: 28, width: 6.5, rise: 4.4, col: stone }).end();
      K.at(-26, 1.0, cz(-26) - 7.5, 0.2).pavilion({ r: 2.3, h: 2.9, roofH: 2.1, cols: '#7a1f16' }).end();
      K.at(150, Hf(150, -420) - 2, -420).pagoda({ n: 8, tiers: 7, r: 3.4, h0: 4.4, shrink: 0.93, wall: '#8a7a66' }).end();
      const b1 = W.boat(env, { len: 8, beam: 2, awning: '#5a2a1c', lamp: '#ff8a3a' }), b2 = W.boat(env, { len: 7, beam: 1.8, awning: '#2a3a4a' });
      b2.position.set(130, 0, -34); b2.rotation.y = 0.3;
      env.onUpdate(t => { const x = -330 + ((t * 1.6) % 260); b1.position.set(x, 0.03 * Math.sin(t * 1.1), 62 + 8 * Math.sin(x * 0.01)); b1.rotation.y = 0.05; });
      const v = (r, k) => H.vary(r, k);
      W.scatter(env, {
        geo: fl.willow(), count: 120, bounds: [-440, -14, 480, 14], cells: 8, seed: 21, mat: { sway: 0.05, trans: 0.5 }, tries: 60,
        place: (x, z, r) => { if (x > -69 && x < -41) return null; const d = Math.abs(z - cz(x)); if (d < 2.4 || d > 4.2 || Math.hypot(x + 26, z - cz(-26) + 7.5) < 5) return null; return [x, 0.95, z, 6 + r() * 3, r() * 6.28, ...v(r, 0.16), 1]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(3, '#f0b4c4'), count: 90, bounds: [-440, -14, 480, 14], cells: 8, seed: 22, tries: 60,
        place: (x, z, r) => { if (x > -69 && x < -41) return null; const d = Math.abs(z - cz(x)); if (d < 1.2 || d > 4.2 || Math.hypot(x + 26, z - cz(-26) + 7.5) < 5) return null; return [x, 0.95, z, 3.6 + r() * 1.8, r() * 6.28, ...v(r, 0.12), 1]; }
      });
      W.scatter(env, {
        geo: fl.pine(), count: 1500, bounds: [-1150, -1150, 1150, -270], cells: 8, seed: 23,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 8) return null; return [x, h - 0.4, z, 9 + r() * 8, r() * 6.28, ...v(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(5, '#3f6b2c'), count: 2000, bounds: [-1150, -1150, 1150, -270], cells: 8, seed: 24,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 4) return null; return [x, h - 0.4, z, 13 + r() * 11, r() * 6.28, ...v(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(7, '#4a7a34'), count: 700, bounds: [-1150, 350, 1150, 900], cells: 8, seed: 25,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.2) return null; return [x, h - 0.3, z, 8 + r() * 8, r() * 6.28, ...v(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.lotus(true), count: 520, bounds: [-430, -90, 470, 110], cells: 8, seed: 26, cast: false, mat: { sway: 0.03, trans: 0.4 },
        place: (x, z, r) => { const d = Math.abs(z - cz(x)); if (d < 8 || d > 34 || N.vnoise(x * 0.025, z * 0.025) < 0.52) return null; return [x, -0.04, z, 1.6 + r() * 1.2, r() * 6.28, ...v(r, 0.15), 1]; }
      });
      W.scatter(env, {
        geo: fl.reed(), count: 500, bounds: [-430, -90, 470, 110], cells: 8, seed: 27, cast: false, mat: { sway: 0.12, trans: 0.4 },
        place: (x, z, r) => { const d = Math.abs(z - cz(x)); if (d < 5.5 || d > 8.5) return null; return [x, -0.1, z, 1.6 + r() * 1.2, r() * 6.28, ...v(r, 0.2), 1]; }
      });
      W.mist(env, { count: 46, bounds: [-800, -420, 800, 380], y: 7, jitter: 6, size: [50, 110], opacity: 0.17, drift: [0.8, 0.2] });
      W.birds(env, { count: 14, center: [-60, 60, -60], radius: 220, height: 30, speed: 0.12, size: 1.6 });
    }
  });

  /* ============ 03 黄山 · 云海 ============ */
  SH.scn({
    id: 'huangshan', name: '黄山', sub: '云海', region: '安徽 · 黄山', lat: 30.13, lon: 118.17,
    poem: '五岳归来不看山，黄山归来不看岳', prose: '奇松破石而生，怪石立于云端。清晨的云海漫过千峰，朝阳把第一道金边镶在花岗岩的脊线上。',
    atmo: A('dawn', { sun: [100, 8], fog: [0.00008, 0.0025, 300, 0.00001], cover: 0.85, rays: 0.85, grade: { contrast: 1.08, sat: 1.1, tint: '#fff6ea' } }),
    shadowC: [0, 400, 0], shadowR: 1300, drift: 1.3, clear: 16, ao: 5, aoK: 0.8,
    path: [[-1100, 720, 700, -200, 560, -100, 44], [-600, 770, 820, 0, 600, 0, 42], [-120, 810, 760, 150, 640, -150, 44], [420, 770, 420, 150, 660, -200, 46], [800, 710, -60, 100, 640, -300, 50]],
    build: function* (env) {
      /* granite towers: a field of steep-sided, round-topped peaks rising out of the cloud sea */
      const pks = [], pr = H.rng(77);
      for (let i = 0; i < 30; i++) pks.push([(pr() - 0.5) * 3300, (pr() - 0.5) * 3300, 80 + pr() * 150, 300 + pr() * 560]);
      const height = (x, z) => {
        const w = N.fbm(x * 0.004, z * 0.004, 3);
        let h = 150 + 110 * N.fbm(x * 0.0011, z * 0.0011, 4);
        for (let i = 0; i < pks.length; i++) {
          const p = pks[i], d = Math.hypot(x - p[0], z - p[1]) / p[2];
          if (d < 1.7) { const k = SH.sstep(1.7, 0.22, d), v = 150 + p[3] * Math.pow(k, 0.72) * (1 + 0.24 * w); if (v > h) h = v; }
        }
        return h + 26 * N.ridged(x * 0.007, z * 0.007, 3) * SH.sstep(220, 520, h);
      };
      const gran = H.rgb('#8f8a80'), veg = H.rgb('#3f5a30');
      yield* W.terrain(env, {
        size: 3800, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.7, 0.006, 1.6], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const v = SH.sstep(0.6, 0.25, sl) * (0.45 + 0.55 * N.fbm(x * 0.01, z * 0.01, 3)) * SH.sstep(950, 620, h);
          H.lerp3(o, gran, veg, v); const k = 0.76 + 0.48 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k;
          o[3] = 1; o[4] = 0; o[5] = 0;
        }
      });
      W.sky(env, { cirrus: 0.3, sunSize: 1.1, diskGain: 70 });
      W.clouds(env, { base: 330, top: 640, scale: 4200, density: 0.03, fog: 0.00004, bright: 1.35, cover: 0.9, relief: 1 });
      const K = W.kit(env), Hf = env.heightAt, pk = H.peak(Hf, 60, -60, 260, 20);
      K.at(pk[0], pk[2] - 1.2, pk[1]).pavilion({ r: 3.4, h: 4.2, roofH: 3.2, cols: '#7a1f16' }).end();
      H.ribbon(K, Hf, [[pk[0], pk[1]], [pk[0] - 110, pk[1] + 90], [pk[0] - 250, pk[1] + 170], [pk[0] - 420, pk[1] + 300]], { w: 3, h: 0.5, col: '#9a968c', lift: 0.25, step: 4, rail: true });
      K.rock({ x: pk[0] + 14, y: pk[2] + 2, z: pk[1] + 6, r: 7, sx: 1, sy: 1.5, sz: 0.8, seed: 3, col: '#8a857c', rough: 0.4 });
      W.scatter(env, {
        geo: fl.pine(), count: 1500, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 31,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 330 || h > 900 || H.slope(Hf, x, z, 4) > 1.3) return null; return [x, h - 0.5, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(4, '#3c5a2c'), count: 1800, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 32, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 330 || h > 880 || H.slope(Hf, x, z, 4) > 1.5) return null; return [x, h - 0.4, z, 3 + r() * 4, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 18, center: [0, 800, 0], radius: 600, height: 160, speed: 0.05, size: 4 });
    }
  });

  /* ============ 04 泰山 · 日出 ============ */
  SH.scn({
    id: 'taishan', name: '泰山', sub: '日出', region: '山东 · 泰安', lat: 36.26, lon: 117.1,
    poem: '会当凌绝顶，一览众山小', prose: '十八盘的石阶直上南天门，玉皇顶上钟鼓未歇。日观峰前，云海被第一缕霞光烧成赤金，群山在脚下起伏如浪。',
    atmo: A('dawn', { sun: [40, 9], fog: [0.00007, 0.0022, 400, 0.00001], cover: 0.7, rays: 1.0, exposure: 1.05, ambInt: 1.35, grade: { contrast: 1.1, sat: 1.06, tint: '#fff4e8' } }),
    shadowC: [0, 600, 0], shadowR: 1100, drift: 0.9, clear: 9, ao: 4, aoK: 0.85,
    path: [[-300, 905, 560, 0, 772, 0, 44], [-120, 836, 260, 0, 776, 0, 44], [-30, 794, 110, 0, 780, -5, 46], [44, 790, 84, 60, 776, -30, 48], [150, 806, -64, -20, 776, 0, 50]],
    build: function* (env) {
      const height = (x, z) => {
        const d = Math.hypot(x, z), m = Math.exp(-Math.pow(d / 1500, 2));
        const r = N.ridged(x * 0.0006 + 2.2, z * 0.0006 + 7.7, 6);
        let h = 790 * m * (0.62 + 0.5 * r) + 90 * N.fbm(x * 0.003, z * 0.003, 4) * m;
        h = Math.min(h, 800);
        return SH.lerp(h, 768, SH.sstep(110, 55, d) * 0.94);
      };
      const rock = H.rgb('#857f72'), veg = H.rgb('#47602f'), soil = H.rgb('#6a5a44');
      yield* W.terrain(env, {
        size: 3600, res: 512, mesh: 448, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.008, 1.4], shadowSteps: 64,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const v = SH.sstep(0.55, 0.2, sl) * (0.5 + 0.5 * N.fbm(x * 0.008, z * 0.008, 3));
          H.lerp3(o, rock, veg, v); if (d2(x, z) < 130) H.lerp3(o, soil, o, 0.5);
          const k = 0.78 + 0.44 * N.fbm(x * 0.025, z * 0.025, 3); o[0] *= k; o[1] *= k; o[2] *= k;
          o[3] = 1; o[4] = 0; o[5] = d2(x, z) < 70 ? 1 : 0;
        }
      });
      function d2(x, z) { return Math.hypot(x, z); }
      W.sky(env, { cirrus: 0.35, sunSize: 1.2, diskGain: 80 });
      W.clouds(env, { base: 380, top: 590, scale: 4600, density: 0.028, fog: 0.00004, bright: 1.35, cover: 0.9, relief: 1 });
      const K = W.kit(env), Hf = env.heightAt, red = '#9c2a1c', gold = '#b8862a';
      K.at(0, 766.4, 0, 0);
      K.box(48, 0.7, 42, 0, 0, 0, c('#8a8880'), M.brick);
      K.at(0, 0.7, -9).hall({ w: 19, d: 10, h: 5.6, roofH: 3.8, base: 0.5, cols: '#8a1f14', wall: red, roof: gold, ridgeCol: '#d8b040' }).end();
      K.at(0, 0.7, 15).gate({ w: 12, h: 5, d: 5, col: '#7a2a1c', wall: red, roof: gold }).end();
      for (const s of [-1, 1]) { K.box(0.8, 3, 42, s * 23.6, 0.7, 0, c(red), M.palace); K.at(s * 15, 0.7, 2).hall({ w: 7, d: 12, h: 3.4, roofH: 2.2, base: 0.2, wall: red, roof: gold }).end(); }
      K.box(48, 3, 0.8, 0, 0.7, -20.6, c(red), M.palace);
      K.end();
      const px = 72, pz = -12, py = Hf(px, pz);
      K.at(px, py - 0.6, pz).pavilion({ r: 3.1, h: 3.6, roofH: 2.8, cols: '#7a1f16' }).end();
      K.rock({ x: px + 9, y: py + 1, z: pz + 3, r: 6, sx: 1.3, sy: 1.6, sz: 0.9, seed: 5, col: '#857f72', rough: 0.35 });
      H.ribbon(K, Hf, [[-560, 330], [-420, 250], [-300, 190], [-190, 120], [-100, 62], [-40, 34], [-26, 24]], { w: 7, h: 0.5, col: '#9a968c', lift: 0.3, step: 4, rail: true });
      H.ribbon(K, Hf, [[26, -8], [48, -10], [66, -12]], { w: 4, h: 0.4, col: '#9a968c', lift: 0.2, step: 4 });
      W.scatter(env, {
        geo: fl.pine(), count: 1700, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 41,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 430 || d2(x, z) < 62 || d2(x, z) > 1250 || H.slope(Hf, x, z, 4) > 1.2) return null; return [x, h - 0.5, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(6, '#3f5a2c'), count: 1500, bounds: [-1500, -1500, 1500, 1500], cells: 10, seed: 42, cast: false,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 430 || d2(x, z) < 60 || H.slope(Hf, x, z, 4) > 1.5) return null; return [x, h - 0.4, z, 3 + r() * 4, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.birds(env, { count: 16, center: [120, 820, -40], radius: 380, height: 80, speed: 0.07, size: 3 });
    }
  });

  /* ============ 05 福建 · 土楼 ============ */
  SH.scn({
    id: 'tulou', name: '土楼', sub: '围屋', region: '福建 · 南靖', lat: 24.66, lon: 117.06,
    poem: '围屋深深，烟火人家', prose: '夯土为墙，环形为城。一座土楼就是一座村庄：晨雾里炊烟升起，茶垄沿着山势一圈一圈铺开。',
    atmo: A('morning', { sun: [24, 20], fog: [0.00028, 0.006, 0, 0.00004], cover: 0.35, grade: { contrast: 1.06, sat: 1.08, tint: '#f8f6ec' } }),
    shadowC: [0, 0, 0], shadowR: 380, drift: 0.6, clear: 3,
    path: [[-520, 190, 420, -40, 10, -20, 46], [-300, 92, 260, -40, 8, -30, 44], [-120, 36, 150, 0, 10, -40, 46], [60, 48, 150, 20, 12, -30, 48], [260, 112, 60, 0, 10, -30, 50]],
    build: function* (env) {
      const height = (x, z) => {
        const d = Math.hypot(x * 0.8, z), k = SH.sstep(230, 720, d);
        return k * (60 + 150 * N.ridged(x * 0.0013 + 5, z * 0.0013 + 2, 5)) + 4 * N.fbm(x * 0.006, z * 0.006, 3) * k + 0.5 * N.fbm(x * 0.02, z * 0.02, 2);
      };
      const grass = H.rgb('#557a3a'), tea = H.rgb('#3d6a34'), soil = H.rgb('#7a6044'), field = H.rgb('#8aa64a'), rock = H.rgb('#8b8778');
      yield* W.terrain(env, {
        size: 2200, res: 384, mesh: 320, height, sun: H.sun(env.def.atmo), surf: [0, 0.5, 0.015, 1.2],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          const f = N.vnoise(x * 0.016, z * 0.016), band = Math.abs(((h / 5) % 1) - 0.5) * 2;
          if (h < 2.5) { H.lerp3(o, field, tea, SH.sstep(0.45, 0.6, f)); H.lerp3(o, soil, o, 0.35 * SH.sstep(0.55, 0.75, band)); }
          else { H.lerp3(o, grass, tea, 0.5 + 0.5 * N.fbm(x * 0.01, z * 0.01, 2)); H.lerp3(o, soil, o, 0.45 * SH.sstep(0.6, 0.85, band) * SH.sstep(260, 60, h)); H.lerp3(o, o, rock, SH.sstep(0.5, 0.8, sl)); }
          const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k;
          o[3] = SH.sstep(0.4, 0.8, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.sky(env, { cirrus: 0.4 });
      W.clouds(env, { base: 1000, top: 2300, scale: 4200, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(505);
      for (const [x, z, r, h] of [[-70, 10, 30, 13], [44, -44, 24, 11], [112, 62, 20, 10], [-152, -92, 18, 9], [-10, 96, 15, 8]]) K.at(x, Hf(x, z) - 0.3, z, rnd() * 6).tulou({ r, h }).end();
      for (const [x, z, ry, s] of [[-30, -112, 0.3, 1], [160, -70, -0.4, 0.8], [-200, 60, 1.1, 0.7]]) K.at(x, Hf(x, z) - 0.3, z, ry, s).hall({ w: 30, d: 30, h: 10, roofH: 3.4, base: 0.2, wall: '#b08a5a', wallPat: M.plaster, roof: '#3a3a3c', hip: 1, ov: 1.8, up: 0.1, curve: 0.1 }).end();
      for (let k = 0; k < 14; k++) { const x = -240 + rnd() * 480, z = -170 + rnd() * 330; if (Math.hypot(x * 0.8, z) > 210) K.at(x, Hf(x, z) - 0.2, z, rnd() * 6).house({ w: 8 + rnd() * 4, d: 6.5, h: 3.4 + rnd() * 1.4, roofH: 1.8, wall: '#cdb48a', roof: '#3a3a3c' }).end(); }
      W.scatter(env, {
        geo: fl.bamboo(), count: 520, bounds: [-520, -520, 520, 520], cells: 8, seed: 51, mat: { sway: 0.07, trans: 0.5 },
        place: (x, z, r) => { const d = Math.hypot(x * 0.8, z); if (d < 215 || d > 480) return null; return [x, Hf(x, z) - 0.2, z, 9 + r() * 7, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(2, '#3f6b2c'), count: 2400, bounds: [-1000, -1000, 1000, 1000], cells: 10, seed: 52,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 3) return null; return [x, h - 0.4, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(8, '#4a7a34'), count: 900, bounds: [-520, -520, 520, 520], cells: 8, seed: 53, cast: false,
        place: (x, z, r) => { const d = Math.hypot(x * 0.8, z); if (d < 205 || d > 420) return null; return [x, Hf(x, z) - 0.2, z, 2 + r() * 2.5, r() * 6.28, ...H.vary(r, 0.2), env.shadeAt(x, z)]; }
      });
      W.particles(env, { kind: 3, count: 60, box: [500, 40, 500], vel: [0.3, 0.5, 0.1], size: 5, swirl: 1.5, color: '#f4f4f0', opacity: 0.1, soft: 6 });
      W.mist(env, { count: 60, bounds: [-800, -800, 800, 800], y: 26, jitter: 22, size: [70, 170], opacity: 0.2, drift: [1, 0.3] });
      W.birds(env, { count: 12, center: [0, 90, 0], radius: 300, height: 40, speed: 0.1, size: 1.8 });
    }
  });

  /* ============ 06 江西 · 婺源 ============ */
  SH.scn({
    id: 'wuyuan', name: '婺源', sub: '油菜花', region: '江西 · 上饶', lat: 29.25, lon: 117.86,
    poem: '一生痴绝处，无梦到徽州', prose: '粉墙黛瓦掩在金黄的油菜花里，一条清溪绕村而过。石桥卧波，竹影摇窗，远山淡成一笔青黛。',
    atmo: A('morning', { sun: [3, 24], fog: [0.00026, 0.005, 0, 0.00003], cover: 0.3, grade: { contrast: 1.06, sat: 1.03, tint: '#fffbe8' } }),
    shadowC: [0, 0, 0], shadowR: 330, drift: 0.55, clear: 2.4,
    path: [[-380, 24, 120, -100, 6, 40, 44], [-200, 13, 80, -60, 5, 20, 44], [-60, 10, 46, 40, 4, 12, 46], [60, 13, 12, 140, 8, -40, 48], [220, 42, -60, 0, 6, 0, 52]],
    build: function* (env) {
      const rz = x => 60 * Math.sin(x * 0.0035 + 1) + 40;
      const height = (x, z) => {
        const val = SH.sstep(46, 280, Math.abs(z - rz(x)));
        const river = SH.sstep(17, 6, Math.abs(z - rz(x)));
        return 2.4 + val * (30 + 190 * N.ridged(x * 0.0012 + 1, z * 0.0012 + 8, 5)) + 3 * N.fbm(x * 0.01, z * 0.01, 3) * val - river * 4.2;
      };
      const rape = H.rgb('#c9b23e'), green = H.rgb('#56763a'), dark = H.rgb('#3d6a34'), rock = H.rgb('#8b8778'), mud = H.rgb('#5a5446');
      yield* W.terrain(env, {
        size: 1800, res: 384, mesh: 320, height, sun: H.sun(env.def.atmo), surf: [0, 0.5, 0.016, 1.1],
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.4) H.set(o, mud, 0.85 + 0.3 * N.vnoise(x * 0.06, z * 0.06));
          else if (h < 9) { const f = N.vnoise(x * 0.02, z * 0.02); H.lerp3(o, rape, green, SH.sstep(0.5, 0.62, f)); H.tint(o, 1, 1, 1, 0.82 + 0.36 * N.vnoise(x * 0.3, z * 0.3)); }
          else { H.lerp3(o, green, dark, 0.5 + 0.5 * N.fbm(x * 0.012, z * 0.012, 3)); H.lerp3(o, o, rock, SH.sstep(0.5, 0.8, sl)); const k = 0.8 + 0.4 * N.fbm(x * 0.03, z * 0.03, 3); o[0] *= k; o[1] *= k; o[2] *= k; }
          o[3] = SH.sstep(0.4, 0.8, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#3f5a4a', absorb: [0.4, 0.2, 0.26], scale: 1 / 18, chop: 0.1, flow: 0.03, angle: 0.05 });
      W.sky(env, { cirrus: 0.4 });
      W.clouds(env, { base: 1000, top: 2400, scale: 4200, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(606);
      for (const [cx, cz, n] of [[-70, 6, 26], [96, -22, 22], [20, 96, 14]]) for (let k = 0; k < n; k++) {
        const x = cx + (rnd() - 0.5) * 110, z = cz + (rnd() - 0.5) * 70;
        if (Math.abs(z - rz(x)) < 24 || Hf(x, z) > 9) continue;
        K.at(x, Hf(x, z) - 0.15, z, Math.atan2((rz(x + 5) - rz(x - 5)) / 10, 1) + (rnd() < 0.5 ? 0 : PI / 2)).house({ w: 8 + rnd() * 5, d: 6.5 + rnd() * 1.5, h: rnd() < 0.35 ? 5.6 : 3.4 + rnd() * 0.8, roofH: 1.7 + rnd() * 0.5, steps: rnd() < 0.5 ? 3 : 5 }).end();
      }
      K.at(20, 0.9, rz(20), -PI / 2).bridge({ span: 30, width: 4.4, rise: 4.6, col: '#8f8d86' }).end();
      K.at(-150, Hf(-150, -150) - 0.5, -150).pavilion({ r: 2.6, h: 3.2, roofH: 2.4 }).end();
      W.scatter(env, {
        geo: fl.bamboo(), count: 420, bounds: [-420, -300, 420, 300], cells: 8, seed: 61, mat: { sway: 0.07, trans: 0.5 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 4 || h > 60 || Math.abs(z - rz(x)) < 20) return null; return [x, h - 0.2, z, 8 + r() * 6, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(4, '#f0b8c6'), count: 130, bounds: [-420, -260, 420, 260], cells: 8, seed: 62,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.6 || h > 9 || Math.abs(z - rz(x)) < 19) return null; return [x, h - 0.2, z, 4 + r() * 2.5, r() * 6.28, ...H.vary(r, 0.12), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(9, '#3f6b2c'), count: 2200, bounds: [-850, -850, 850, 850], cells: 10, seed: 63,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 9) return null; return [x, h - 0.4, z, 9 + r() * 9, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.grass(7, '#d9c431'), count: 5200, bounds: [-420, -260, 420, 260], cells: 10, seed: 64, cast: false, mat: { sway: 0.16, trans: 0.3 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.6 || h > 8 || N.vnoise(x * 0.02, z * 0.02) > 0.56 || Math.abs(z - rz(x)) < 15) return null; return [x, h - 0.05, z, 1.6 + r() * 1.2, r() * 6.28, ...H.vary(r, 0.14), 1]; }
      });
      W.mist(env, { count: 46, bounds: [-700, -700, 700, 700], y: 30, jitter: 26, size: [70, 160], opacity: 0.18, drift: [0.9, 0.3] });
      W.birds(env, { count: 12, center: [0, 70, 0], radius: 260, height: 30, speed: 0.11, size: 1.6 });
    }
  });

  /* ============ 07 台湾 · 日月潭 ============ */
  SH.scn({
    id: 'riyue', name: '日月潭', sub: '湖光', region: '台湾 · 南投', lat: 23.86, lon: 120.91,
    poem: '双潭映月，山水一色', prose: '群山环抱一汪碧水，拉鲁岛浮在湖心。清晨薄雾贴着水面，慈恩塔立在山腰，码头边系着等待日出的小舟。',
    atmo: A('morning', { sun: [23, 19], fog: [0.00024, 0.005, 0, 0.00003], cover: 0.3, grade: { contrast: 1.06, sat: 1.1, tint: '#f2f8f6' } }),
    shadowC: [0, 0, 0], shadowR: 620, drift: 0.7, clear: 2.6,
    path: [[-560, 64, 400, -60, 0, 0, 46], [-270, 24, 210, -30, 6, 0, 44], [-90, 11, 84, 60, 10, -20, 44], [80, 17, -60, 200, 40, -120, 46], [300, 92, -260, 100, 30, 0, 50]],
    build: function* (env) {
      const height = (x, z) => {
        const e = Math.hypot(x / 1.25, z), rim = SH.sstep(390, 920, e);
        const m = rim * (140 + 520 * N.ridged(x * 0.0009 + 4, z * 0.0009 + 1, 6)) + SH.sstep(310, 540, e) * 9;
        const isle = SH.sstep(36, 12, Math.hypot(x + 30, z - 20)) * 10;
        return -9 + m + isle + 2 * N.fbm(x * 0.01, z * 0.01, 2);
      };
      const mud = H.rgb('#45483a'), grass = H.rgb('#4a7036'), tea = H.rgb('#3f6a34'), rock = H.rgb('#8b8778'), sand = H.rgb('#b5ad8c');
      yield* W.terrain(env, {
        size: 3000, res: 448, mesh: 384, height, sun: H.sun(env.def.atmo), surf: [0, 0.6, 0.008, 1.3], shadowSteps: 56,
        paint: (x, z, h, sl, nx, ny, nz, o) => {
          if (h < 0.4) H.set(o, mud, 0.8 + 0.4 * N.vnoise(x * 0.04, z * 0.04));
          else { H.lerp3(o, grass, tea, 0.5 + 0.5 * N.fbm(x * 0.008, z * 0.008, 3)); if (h < 160) { const band = Math.abs(((h / 7) % 1) - 0.5) * 2; H.lerp3(o, o, tea, 0.5 * SH.sstep(0.6, 0.9, band)); } H.lerp3(o, o, rock, SH.sstep(0.5, 0.8, sl)); if (h < 1.6) H.lerp3(o, sand, o, 0.6); }
          const k = 0.8 + 0.4 * N.fbm(x * 0.025, z * 0.025, 3); o[0] *= k; o[1] *= k; o[2] *= k;
          o[3] = SH.sstep(0.4, 0.8, sl); o[4] = 0; o[5] = 0;
        }
      });
      W.water(env, { level: 0, color: '#1f4a52', absorb: [0.3, 0.09, 0.1], scale: 1 / 30, chop: 0.1, flow: 0.008 });
      W.sky(env, { cirrus: 0.4 });
      W.clouds(env, { base: 1000, top: 2400, scale: 4600, density: 0.01, fog: 0.00003 });
      const K = W.kit(env), Hf = env.heightAt, rnd = H.rng(707);
      K.at(720, Hf(720, 40) - 1.5, 40).pagoda({ n: 8, tiers: 7, r: 5, h0: 5.2, shrink: 0.92, wall: '#8a2a1c', base: 2 }).end();
      /* pier on the north shore */
      const pz = -404;
      K.at(0, 0, pz, 0); for (let i = 0; i < 9; i++) { K.box(4.4, 0.4, 6.2, 0, 0.9, 6 * i + 3, c('#8a6a48'), M.wood); for (const s of [-1, 1]) K.cyl(0.18, 0.18, 3.2, s * 2, -1.4, 6 * i + 3, c('#4a3a2a'), M.wood, 6); }
      K.at(0, 1.3, 56).pavilion({ r: 2.2, h: 2.8, roofH: 2.2, cols: '#7a1f16' }).end();
      K.end();
      const b1 = W.boat(env, { len: 7, beam: 1.9, awning: '#2a4a6a' }), b2 = W.boat(env, { len: 6.5, beam: 1.7, lamp: '#ff8a3a' });
      b1.position.set(7, 0, pz + 36); b1.rotation.y = 0.1;
      env.onUpdate(t => { const x = -300 + ((t * 1.4) % 520); b2.position.set(x, 0.03 * Math.sin(t), 120 - 60 * Math.sin(x * 0.006)); b2.rotation.y = 0.2; });
      W.scatter(env, {
        geo: fl.palm(), count: 120, bounds: [-700, -700, 700, 700], cells: 8, seed: 71, mat: { sway: 0.06, trans: 0.5 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 1.2 || h > 14) return null; return [x, h - 0.2, z, 8 + r() * 6, r() * 6.28, ...H.vary(r, 0.16), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.broadleaf(3, '#3f6b2c'), count: 3600, bounds: [-1400, -1400, 1400, 1400], cells: 10, seed: 72,
        place: (x, z, r) => { const h = Hf(x, z); if (h < 3) return null; return [x, h - 0.4, z, 9 + r() * 10, r() * 6.28, ...H.vary(r, 0.22), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bamboo(), count: 500, bounds: [-700, -700, 700, 700], cells: 8, seed: 73, mat: { sway: 0.07, trans: 0.5 },
        place: (x, z, r) => { const h = Hf(x, z); if (h < 3 || h > 90) return null; return [x, h - 0.2, z, 9 + r() * 6, r() * 6.28, ...H.vary(r, 0.18), env.shadeAt(x, z)]; }
      });
      W.scatter(env, {
        geo: fl.bush(5, '#4a7a34'), count: 240, bounds: [-80, -40, 20, 80], cells: 3, seed: 74,
        place: (x, z, r) => { if (Math.hypot(x + 30, z - 20) > 30) return null; return [x, Hf(x, z) - 0.2, z, 3 + r() * 3, r() * 6.28, ...H.vary(r, 0.2), 1]; }
      });
      W.mist(env, { count: 50, bounds: [-800, -600, 800, 600], y: 9, jitter: 8, size: [60, 130], opacity: 0.2, drift: [0.8, 0.2] });
      W.birds(env, { count: 14, center: [0, 70, 0], radius: 320, height: 36, speed: 0.1, size: 1.8 });
    }
  });

  /* ============ 08 上海 · 外滩 ============ */
  SH.scn({
    id: 'waitan', name: '外滩', sub: '夜上海', region: '上海 · 黄浦', lat: 31.24, lon: 121.49,
    poem: '灯火万家城四畔，星河一道水中央', prose: '黄浦江两岸，一边是百年石筑的万国建筑，一边是直入云霄的玻璃塔楼。江水把霓虹揉碎，汽笛声里夜上海缓缓转身。',
    atmo: A('night', { sun: [200, 30], ambInt: 1.25, fog: [0.00006, 0.003, 0, 0.00001], cover: 0.06, bloom: 0.1, exposure: 1.3, zenith: '#101d46', horizon: '#3d427e', horizonSun: '#6a5278', grade: { contrast: 1.1, sat: 1.18, tint: '#f2f4ff' }, fade: '#0c1220' }),
    shadowC: [0, 0, 0], shadowR: 700, drift: 0.8, clear: 3,
    path: [[-166, 6, 430, 200, 90, -60, 50], [-160, 10, 130, 330, 120, -80, 46], [-40, 24, -40, 400, 150, -40, 48], [120, 60, -200, 450, 170, 0, 50], [260, 150, -520, 420, 150, 60, 54]],
    build: function* (env) {
      W.water(env, { level: 0, color: '#0a1420', absorb: [0.5, 0.4, 0.3], scale: 1 / 40, chop: 0.2, flow: 0.02, angle: 1.5, glint: 0.4 });
      W.sky(env, { cirrus: 0.15 });
      W.clouds(env, { base: 1400, top: 2600, scale: 5000, density: 0.008, fog: 0.00002, bright: 0.5 });
      const K = W.kit(env), rnd = H.rng(808), stone = '#b8ad98';
      K.box(900, 4, 3200, -600, -2.6, 0, c('#3a3d42'), M.brick);
      K.box(1400, 4, 3200, 860, -2.6, 0, c('#2e3238'), M.brick);
      /* the Bund: a row of neoclassical blocks, with a clock tower and a dome */
      for (let z = -780; z <= 780; z += 72) {
        const w = 44 + rnd() * 22, h = 26 + rnd() * 24, d = 30, x = -204;
        K.at(x, 1.4, z, PI / 2).box(d, h, w, 0, 0, 0, c(stone), M.win);
        K.box(d + 1.4, 1.6, w + 1.4, 0, h, 0, c('#8f8676'), M.stone);
        if (rnd() < 0.45) { K.box(8, 12, 8, 0, h + 1.6, 0, c(stone), M.win); K.add(SH.prim.cylGeo(0.02, 6.4, 8, 4), c('#4a5a52'), M.plain, X(0, h + 13.6, 0, PI / 4)); }
        else if (rnd() < 0.4) { K.add(new THREE.SphereGeometry(8, 16, 10, 0, PI * 2, 0, PI / 2), c('#6a7a72'), M.plain, X(0, h + 1.6, 0)); K.cyl(0.6, 0.9, 5, 0, h + 9.4, 0, c('#6a7a72'), M.plain, 6); }
        for (let i = 0; i < 5; i++) K.cyl(0.7, 0.8, h * 0.82, d / 2 + 1.4, 0, -w / 2 + (i + 0.5) * w / 5, c('#cfc6b2'), M.stone, 8);
        K.end();
      }
      K.at(-204, 1.4, -60, PI / 2).box(32, 40, 50, 0, 0, 0, c(stone), M.win).box(11, 30, 11, 0, 40, 0, c(stone), M.win).add(SH.prim.cylGeo(0.02, 8.6, 12, 4), c('#3f5a50'), M.plain, X(0, 70, 0, PI / 4)).lantern(0, 58, 5.7, '#fff0c0', 2.6).lantern(0, 58, -5.7, '#fff0c0', 2.6).end();
      K.at(-204, 1.4, 120, PI / 2).box(36, 30, 62, 0, 0, 0, c(stone), M.win).add(new THREE.SphereGeometry(13, 20, 12, 0, PI * 2, 0, PI / 2), c('#6a7a72'), M.plain, X(0, 30, 0)).cyl(1, 1.4, 8, 0, 42.6, 0, c('#6a7a72'), M.plain, 8).end();
      K.at(-172, 1.4, 20, 0).box(2.4, 22, 2.4, 0, 0, 0, c('#c8c2b4'), M.stone).box(2.4, 22, 2.4, 5, 0, 0, c('#c8c2b4'), M.stone).box(2.4, 22, 2.4, 2.5, 0, 5, c('#c8c2b4'), M.stone).end();
      for (let z = -900; z <= 900; z += 34) { K.cyl(0.14, 0.2, 5, -153, 1.4, z, c('#2a2c30'), M.plain, 6); K.lantern(-153, 6.8, z, '#ffe2a8', 0.5); }
      for (let z = -900; z <= 900; z += 6) K.box(0.4, 1.1, 5.6, -151.2, 1.4, z, c('#8f8a80'), M.stone);
      /* Lujiazui */
      const pearl = (x, z) => {
        K.at(x, 1.4, z);
        K.cyl(12, 14, 22, 0, 0, 0, c('#a9a9b0'), M.city, 20);
        K.add(new THREE.SphereGeometry(23, 24, 16), c('#5a3058'), M.lamp, X(0, 62, 0));
        K.cyl(6.5, 6.5, 232, 0, 22, 0, c('#a9a9b0'), M.city, 14);
        K.add(new THREE.SphereGeometry(17, 20, 14), c('#5a3058'), M.lamp, X(0, 178, 0));
        K.add(new THREE.SphereGeometry(10, 16, 12), c('#5a3058'), M.lamp, X(0, 252, 0));
        K.cyl(0.6, 2.2, 78, 0, 254, 0, c('#c8c8d0'), M.plain, 8);
        for (let k = 0; k < 3; k++) { const a = k / 3 * 6.2832 + 0.5; K.add(SH.prim.cylGeo(4, 4.6, 62, 10), c('#a9a9b0'), M.city, X(Math.cos(a) * 24, 0, Math.sin(a) * 24, 0, 1, 1, 1, Math.sin(a) * 0.36, -Math.cos(a) * 0.36)); }
        for (let k = 0; k < 5; k++) K.add(new THREE.SphereGeometry(4.5, 10, 8), c('#6a3a62'), M.lamp, X(Math.cos(k * 1.2566) * 13, 96 + k * 28, Math.sin(k * 1.2566) * 13));
        K.end();
      };
      pearl(330, -130);
      K.at(430, 1.4, 70).tower({ style: 'step', w: 48, d: 48, h: 310, col: '#7a8490', crown: 'spire' }).end();
      K.at(490, 1.4, 230).tower({ style: 'taper', w: 54, d: 54, h: 390, col: '#5f7088', crown: 'slab' }).end();
      K.at(560, 1.4, -40).tower({ style: 'round', w: 74, h: 520, col: '#6a7a8c', crown: 'spire' }).end();
      for (let k = 0; k < 90; k++) {
        const x = 240 + rnd() * 760, z = -1100 + rnd() * 2200, h = 50 + Math.pow(rnd(), 2.2) * 190, w = 24 + rnd() * 26;
        if (Math.hypot(x - 330, z + 130) < 70 || Math.hypot(x - 430, z - 70) < 60 || Math.hypot(x - 490, z - 230) < 60 || Math.hypot(x - 560, z + 40) < 70) continue;
        K.at(x, 1.4, z, rnd() * 0.4).tower({ w, d: w * (0.7 + rnd() * 0.5), h, col: ['#5a6672', '#6c7a88', '#4f5c6a', '#7a8590'][k % 4], crown: rnd() < 0.3 ? 'spire' : rnd() < 0.5 ? 'pyramid' : '' }).end();
      }
      const b1 = W.boat(env, { len: 26, beam: 6, awning: '#3a2a20', col: '#e8e4d8', lamp: '#ffd27a' }), b2 = W.boat(env, { len: 20, beam: 5, awning: '#2a3a4a', col: '#d8dce0', lamp: '#9ad0ff' });
      env.onUpdate(t => { const z1 = -700 + ((t * 5) % 1400), z2 = 700 - ((t * 4 + 300) % 1400); b1.position.set(-30, 0.05 * Math.sin(t), z1); b1.rotation.y = 0; b2.position.set(60, 0.05 * Math.sin(t * 1.2), z2); b2.rotation.y = PI; });
      W.particles(env, { kind: 3, count: 160, box: [300, 40, 400], vel: [0, 0.1, 0], size: 1.6, swirl: 1, color: '#ffd9a0', opacity: 0.5, soft: 4, add: true });
    }
  });
})();
