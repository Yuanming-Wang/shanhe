/* 山河 · 中国 — 自动布景：让每一景都像江南那样，有聚落、有植被层次、有水岸、有生活细节。
   原理：场景自身只负责"主角"（地形、地标、主水体、主镜头），布景系统在生成器末尾按该景的生态类型
   自动补齐 乔木林 / 灌丛 / 岩块 / 草甸 / 野花 / 村落 / 芦苇 / 荷塘 / 舟船，并避开已有建筑与水面。 */
(function () {
  'use strict';
  const SH = window.SH, W = SH.W, N = SH.n, fl = SH.fl, c = SH.c, M = SH.M, Geo = SH.Geo, PI = Math.PI;
  const lerp = SH.lerp, rnd = SH.mulberry;
  const vary = (r, k) => { const v = 1 - k + r() * 2 * k; return [v, v, v]; };
  const slope = (Hf, x, z, e) => Math.hypot(Hf(x + e, z) - Hf(x - e, z), Hf(x, z + e) - Hf(x, z - e)) / (2 * e);

  /* ---------- 1. 记录建筑占地与水体，供布景避让 ---------- */
  const kit0 = W.kit;
  W.kit = function (env) {
    const K = kit0(env), add = K.add.bind(K);
    K.add = function (src, col, mat, local) {
      try {
        const m = local ? new THREE.Matrix4().multiplyMatrices(K.m, local) : K.m, e = m.elements;
        if (!src.boundingBox) src.computeBoundingBox();
        const b = src.boundingBox, cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2;
        const hx = (b.max.x - b.min.x) / 2 * Math.hypot(e[0], e[1], e[2]), hy = (b.max.y - b.min.y) / 2 * Math.hypot(e[4], e[5], e[6]), hz = (b.max.z - b.min.z) / 2 * Math.hypot(e[8], e[9], e[10]);
        (env._occ || (env._occ = [])).push(e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[2] * cx + e[6] * cy + e[10] * cz + e[14], Math.max(hx, hz) + hy * 0.3);
      } catch (err) { /* 拿不到包围盒的几何不参与避让 */ }
      return add(src, col, mat, local);
    };
    return K;
  };
  const water0 = W.water;
  W.water = function (env, o) {
    o = o || {};
    (env._waters || (env._waters = [])).push([o.cx || 0, o.cz || 0, (o.size || 140000) / 2, o.level ?? 0]);
    return water0(env, o);
  };
  /* 水深（负数 = 岸上）与该处水位 */
  function waterAt(env, x, z) {
    let d = -1e9, lv = 0; const ws = env._waters; if (!ws) return [d, lv];
    for (const w of ws) if (Math.abs(x - w[0]) < w[2] && Math.abs(z - w[1]) < w[2]) { const k = w[3] - env.heightAt(x, z); if (k > d) { d = k; lv = w[3]; } }
    return [d, lv];
  }
  /* 占地查询：24 m 网格哈希 */
  const CS = 24;
  function grid(env) {
    if (env._og) return env._og;
    const g = env._og = new Map(), a = env._occ || [];
    for (let i = 0; i < a.length; i += 3) { const k = Math.floor(a[i] / CS) + ',' + Math.floor(a[i + 1] / CS); let l = g.get(k); if (!l) g.set(k, l = []); l.push(i); }
    return g;
  }
  function blocked(env, x, z, r) {
    const a = env._occ || [], g = grid(env);
    for (let i = Math.floor((x - r - 64) / CS); i <= Math.floor((x + r + 64) / CS); i++) for (let j = Math.floor((z - r - 64) / CS); j <= Math.floor((z + r + 64) / CS); j++) {
      const l = g.get(i + ',' + j); if (!l) continue;
      for (const k of l) { const dx = a[k] - x, dz = a[k + 1] - z, rr = a[k + 2] + r; if (dx * dx + dz * dz < rr * rr) return true; }
    }
    return false;
  }
  /* 一块地是否够平：四周 8 点高差不超过 tol，且不在水里、不压已有建筑 */
  function flat(env, Hf, x, z, rad, tol) {
    const h0 = Hf(x, z); let lo = h0, hi = h0;
    for (let k = 0; k < 8; k++) { const a = k * PI / 4, h = Hf(x + Math.cos(a) * rad, z + Math.sin(a) * rad); if (h < lo) lo = h; if (h > hi) hi = h; }
    if (hi - lo > tol * 2 || h0 - lo > tol) return false;
    if (waterAt(env, x, z)[0] > -0.8) return false;
    return !blocked(env, x, z, rad);
  }

  /* ---------- 2. 镜头采样：布景只下在镜头看得见的地方 ---------- */
  function samples(def, Hf) {
    const P = def.path, out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(L / 30));
      for (let k = 0; k < n; k++) { const t = k / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t); out.push([x, z, Math.max(0.3, y - Hf(x, z))]); }
    }
    const l = P[P.length - 1]; out.push([l[0], l[2], Math.max(0.3, l[1] - Hf(l[0], l[2]))]);
    return out;
  }
  function near(S, x, z) { let b = 1e18, h = 0; for (const s of S) { const d = (s[0] - x) * (s[0] - x) + (s[1] - z) * (s[1] - z); if (d < b) { b = d; h = s[2]; } } return [Math.sqrt(b), h]; }
  function around(S, R, fn) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const s of S) { x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); z0 = Math.min(z0, s[1]); z1 = Math.max(z1, s[1]); }
    return { bounds: [x0 - R, z0 - R, x1 + R, z1 + R], place: (x, z, r) => { const q = near(S, x, z); return fn(x, z, r, q[0], q[1]); } };
  }

  /* ---------- 3. 物种与民居风格 ---------- */
  const SP = {
    conifer: [() => fl.conifer(5), 10, 20], snowcon: [() => fl.conifer(5, '#e2eaf0'), 9, 18], pine: [() => fl.pine(), 9, 17], cypress: [() => fl.cypress(), 8, 15],
    broad: [() => fl.broadleaf(3), 8, 15], broad2: [() => fl.broadleaf(7, '#4a7a30'), 8, 15], poplar: [() => fl.poplar(), 10, 18], birch: [() => fl.birch(), 9, 16],
    palm: [() => fl.palm(), 9, 16], willow: [() => fl.willow(), 7.5, 12], bamboo: [() => fl.bamboo(), 7, 12]
  };
  const PAL = {
    lush: [['broad', .34], ['bamboo', .2], ['willow', .12], ['pine', .14], ['broad2', .2]],
    north: [['poplar', .3], ['broad', .3], ['pine', .2], ['cypress', .2]],
    alpine: [['conifer', .6], ['pine', .3], ['birch', .1]],
    snow: [['snowcon', .5], ['conifer', .25], ['birch', .25]],
    tibet: [['conifer', .4], ['birch', .3], ['poplar', .3]],
    loess: [['poplar', .45], ['cypress', .3], ['broad', .25]],
    tropic: [['palm', .4], ['broad2', .3], ['bamboo', .3]],
    desert: [['poplar', 1]]
  };
  const HS = {
    hui: { wall: '#d6d3c8', roof: '#3b4046', gable: true, h: [3.2, 5.4], rh: [1.6, 2.2] },
    min: { wall: '#c9a27a', roof: '#4a3a34', gable: true, h: [3.4, 5.6], rh: [1.6, 2.2] },
    north: { wall: '#8f8a80', roof: '#5a5550', gable: false, h: [3.0, 4.2], rh: [0.5, 0.9] },
    loess: { wall: '#b08a5a', roof: '#8a6a44', gable: false, h: [3.0, 4.0], rh: [0.4, 0.7] },
    tibet: { wall: '#b8a48a', roof: '#6a4a3a', gable: false, h: [4.2, 6.8], rh: [0.25, 0.4], trim: '#9c2a1c' },
    bai: { wall: '#e6e2d8', roof: '#4a4f55', gable: true, h: [3.4, 5.2], rh: [1.5, 2.0] },
    ke: { wall: '#7a6a58', roof: '#3f3a36', gable: false, h: [3.2, 4.8], rh: [1.6, 2.2] }
  };
  function rockGeo() {
    const g = new Geo(), src = new THREE.IcosahedronGeometry(1, 1), P = src.attributes.position.array;
    for (let k = 0; k < P.length; k += 3) {
      let x = P[k], y = P[k + 1], z = P[k + 2]; const d = 1 + 0.34 * N.simplex(x * 1.7, y * 1.7 + z * 1.3, z * 1.1 - y);
      x *= d; y *= d * 0.72; z *= d;
      g.p.push(x, y + 0.25, z); const l = Math.hypot(x, y, z) || 1; g.n.push(x / l, y / l, z / l); g.uv.push(0, 0);
      const s = 0.5 + 0.5 * (y * 0.5 + 0.5); g.c.push(s, s, s); g.m.push(0, 0, 0, 0);
    }
    for (let k = 0; k < P.length / 3; k++) g.i.push(k);
    g.count = P.length / 3; src.dispose(); return g;
  }

  /* ---------- 4. 聚落：沿等高线排两条街 ---------- */
  function village(env, K, Hf, S, sp, r0) {
    const style = sp.v[0], want = sp.v[1], cs = []; let made = 0;
    for (let t = 0; t < want * 50 && cs.length < Math.max(1, Math.round(want / 7)); t++) {
      const s = S[Math.floor(r0() * S.length)]; if (s[2] > 160) continue;
      const a = r0() * 6.2832, d = 45 + r0() * 200, x = s[0] + Math.cos(a) * d, z = s[1] + Math.sin(a) * d;
      if (!env.inside(x, z, 30) || !flat(env, Hf, x, z, 16, 1.2)) continue;
      const q = near(S, x, z); if (q[0] < 36 + q[1] * 0.6) continue;
      if (cs.some(p => Math.hypot(p[0] - x, p[1] - z) < 80)) continue;
      cs.push([x, z]);
    }
    const stone = c('#7d786e');
    for (const [cx, cz] of cs) {
      if (style === 'mongol') {
        const n = Math.max(3, Math.round(want / cs.length));
        for (let i = 0; i < n; i++) {
          const a = i / n * 6.2832 + r0() * 0.4, d = 13 + r0() * 12, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
          if (!flat(env, Hf, x, z, 6, 0.9)) continue;
          const q = near(S, x, z); if (q[0] < 14 + q[1] * 0.6) continue;
          K.at(x, Hf(x, z) - 0.1, z, Math.atan2(-Math.cos(a), -Math.sin(a))).yurt({ r: 3.2 + r0() * 1.4, h: 2.3 + r0() * 0.5 }).end(); env._og = null; made++;
        }
        continue;
      }
      const st = HS[style] || HS.hui, gx = Hf(cx + 14, cz) - Hf(cx - 14, cz), gz = Hf(cx, cz + 14) - Hf(cx, cz - 14);
      const th = Math.hypot(gx, gz) > 0.4 ? Math.atan2(-gx, -gz) : r0() * PI, dx = Math.cos(th), dz = -Math.sin(th), nx = Math.sin(th), nz = Math.cos(th);
      const per = Math.max(2, Math.round(Math.sqrt(want / cs.length) * 1.5));
      for (const side of [1, -1]) for (let i = -per; i <= per; i++) {
        const w = 8 + r0() * 5, d = 6.4 + r0() * 1.6, ox = i * (12.1 + r0() * 3) + (r0() - 0.5) * 2, on = side * (d / 2 + 3 + r0() * 1.6);
        const x = cx + dx * ox + nx * on, z = cz + dz * ox + nz * on;
        if (!flat(env, Hf, x, z, Math.max(w, d) / 2 + 1, 1.4)) continue;
        const q = near(S, x, z); if (q[0] < 18 + q[1] * 0.6) continue;
        const h = lerp(st.h[0], st.h[1], r0());
        K.at(x, Hf(x, z) - 0.3, z, side > 0 ? th + PI : th).box(w + 0.6, 2.4, d + 0.6, 0, -2.4, 0, stone, M.stone)
          .house({ w, d, h, roofH: lerp(st.rh[0], st.rh[1], r0()), wall: st.wall, roof: st.roof, gable: st.gable, steps: 3 + Math.floor(r0() * 3) });
        if (st.trim) K.box(w + 0.14, 0.5, d + 0.14, 0, h - 0.9, 0, c(st.trim), M.plain);
        if (r0() < 0.55) K.lantern((r0() - 0.5) * w * 0.6, Math.min(2.5, h - 0.6), d / 2 + 0.45, '#ff5a2a', 0.22);
        K.end(); env._og = null; made++;
      }
    }
    return made;
  }

  /* ---------- 5. 水岸：芦苇、荷塘、舟船 ---------- */
  function waterLife(env, S, sp, r0) {
    const Hf = env.heightAt;
    if (sp.rd) W.scatter(env, {
      geo: fl.reed(), count: sp.rd, cells: 8, seed: 61, ...around(S, 280, (x, z, r, d, h) => {
        if (d > 280 || h > 130 || !env.inside(x, z, 4)) return null;
        const dp = waterAt(env, x, z)[0]; if (dp < -0.3 || dp > 0.45 || N.vnoise(x * 0.04, z * 0.04) < 0.5) return null;
        return [x, Hf(x, z) - 0.05, z, 1.6 + r() * 1.8, r() * 6.28, ...vary(r, 0.2), 1];
      })
    });
    if (sp.lt) W.scatter(env, {
      geo: fl.lotus(true), count: sp.lt, cells: 8, seed: 67, cast: false, mat: { sway: 0.03, trans: 0.4 }, ...around(S, 240, (x, z, r, d, h) => {
        if (d > 240 || h > 100 || !env.inside(x, z, 4)) return null;
        const w = waterAt(env, x, z); if (w[0] < 0.25 || w[0] > 1.9 || N.vnoise(x * 0.03, z * 0.03) < 0.55) return null;
        return [x, w[1] - 0.04, z, 1.4 + r() * 1.1, r() * 6.28, ...vary(r, 0.15), 1];
      })
    });
    const boats = [], lamp = env.def.atmo.night > 0.3 ? '#ff6a2a' : null;
    for (let i = 0, t = 0; i < (sp.b || 0) && t < 400; t++) {
      const s = S[Math.floor(r0() * S.length)]; if (s[2] > 70) continue;
      const a = r0() * 6.2832, d = 15 + r0() * 170, x = s[0] + Math.cos(a) * d, z = s[1] + Math.sin(a) * d;
      const w = waterAt(env, x, z); if (w[0] < 1.0 || w[0] > 9 || blocked(env, x, z, 5) || boats.some(p => Math.hypot(p[0] - x, p[1] - z) < 28)) continue;
      const gx = Hf(x + 6, z) - Hf(x - 6, z), gz = Hf(x, z + 6) - Hf(x, z - 6);
      const b = W.boat(env, { lamp }); b.position.set(x, w[1], z); b.rotation.y = Math.atan2(-gx, -gz); boats.push([x, z]); i++;
    }
  }

  /* ---------- 6. 各景生态配置（0 = 自身已足够完整，不再布景） ----------
     t 树种  tn 乔木数  tr 乔木半径  tm 林斑阈值  ts 最大坡度  gn 草数  gc 草色  fn 花数  fc 花色
     bn 灌丛数  bc 灌丛色  rn 岩块数  rc 岩色  rs 岩块尺度  v [民居风格, 户数]  b 舟  rd 芦苇  lt 荷 */
  const SPEC = {
    jiangnan: 0, waitan: 0, xianggang: 0,
    xihu: { t: 'lush', tn: 900, gn: 5000, fn: 700, fc: '#f0a0b4', b: 4, rd: 500, lt: 500 },
    huangshan: { t: 'alpine', tn: 800, ts: 1.4, tm: 0.0, rn: 600, rc: '#8a8378' },
    taishan: { t: 'north', tn: 700, ts: 0.9, gn: 3000, rn: 500, rc: '#7d766a' },
    tulou: { t: 'lush', tn: 1300, gn: 5000, fn: 500 },
    wuyuan: { t: 'lush', tn: 900, gn: 5000, fn: 900, fc: '#f0d040', v: ['hui', 16] },
    riyue: { t: 'tropic', tn: 1300, gn: 4000, b: 3, rd: 400, lt: 300, v: ['min', 12] },
    gugong: { t: 'north', tn: 500, tm: 0.1 },
    changcheng: { t: 'north', tn: 1500, tr: 800, ts: 0.9, gn: 3000, rn: 500 },
    haerbin: { t: 'snow', tn: 300, tm: 0.1 },
    xuexiang: { t: 'snow', tn: 800, tm: -0.1, rn: 200 },
    mohe: { t: 'snow', tn: 1000, tm: -0.1 },
    changbaishan: { t: 'alpine', tn: 900, ts: 0.9, rn: 500 },
    hulunbeier: { t: 'north', tn: 160, tm: 0.2, gn: 0, fn: 5000, fc: '#e6d8f4', bn: 900, bc: '#7a9a48', v: ['mongol', 9] },
    hukou: { t: 'loess', tn: 300, gn: 3000, rn: 300, rc: '#8a6a4a' },
    xuankong: { t: 'north', tn: 300, gn: 1500 },
    guilin: { t: 'lush', tn: 1400, gn: 4000, b: 5, rd: 500, v: ['ke', 12] },
    zhangjiajie: { t: 'lush', tn: 900, ts: 1.2, rn: 300 },
    fenghuang: { t: 'lush', tn: 800, gn: 3000, b: 3, rd: 300 },
    yuanyang: { t: 'lush', tn: 600, gn: 3000, v: ['ke', 14] },
    sanya: { t: 'tropic', tn: 1500, gn: 4000, b: 3, rd: 300 },
    danxia: { t: 'lush', tn: 900, gn: 3000, b: 2 },
    huangguoshu: { t: 'lush', tn: 1300, gn: 3000, rn: 400 },
    fanjingshan: { t: 'alpine', tn: 500, ts: 1.2, rn: 300 },
    jiuzhaigou: { t: 'alpine', tn: 1300, gn: 2500, rn: 300 },
    daocheng: { t: 'alpine', tn: 1200, gn: 6000, fn: 800, fc: '#e8e0f0', v: ['tibet', 8] },
    seda: { t: 'alpine', tn: 300, gn: 2000 },
    chongqing: { t: 'lush', tn: 600 },
    emei: { t: 'alpine', tn: 1000, ts: 1.0, rn: 400 },
    lijiang: { t: 'lush', tn: 1000, gn: 5000, v: ['bai', 16] },
    erhai: { t: 'lush', tn: 900, gn: 5000, b: 4, rd: 400, v: ['bai', 18] },
    budala: { t: 'tibet', tn: 300, gn: 1500 },
    zhufeng: { rn: 500, rc: '#8a8580', bn: 0 },
    namucuo: { t: 'tibet', tn: 120, gn: 2500, rn: 400, rc: '#8a8580' },
    dunhuang: { t: 'desert', tn: 60, tm: 0.3, bn: 60 },
    zhangye: { t: 'desert', tn: 160, gn: 1200, rn: 400, rc: '#9a5a3a', bn: 120 },
    kanas: { t: 'alpine', tn: 1500, tr: 800, gn: 3500, b: 3, v: ['ke', 10] },
    sailimu: { t: 'alpine', tn: 400, gn: 0, fn: 4500, fc: '#f0d860', bn: 800, bc: '#7a8a4a', b: 2, v: ['mongol', 7] },
    huoyanshan: { rn: 300, rc: '#b05a34', bn: 0 },
    qinghaihu: { t: 'alpine', tn: 200, gn: 0, fn: 6000, fc: '#f2d230', bn: 800, bc: '#7a8a4a', b: 2 },
    chakayan: { b: 2, bn: 0 },
    shapotou: { t: 'desert', tn: 160, gn: 800, rd: 200, bn: 100 },
    jiayuguan: { t: 'desert', tn: 140, gn: 800, bn: 100 }
  };

  /* ---------- 7. 布景生成器：接在每个场景 build 之后 ---------- */
  function* dress(env, def) {
    const sp = SPEC[def.id]; if (!sp || !env.heightAt || !env.inside) return;
    const Hf = env.heightAt, S = samples(def, Hf), r0 = rnd(7000 + def.id.length * 97 + def.id.charCodeAt(1) * 13), K = W.kit(env);
    const on = (x, z, m) => env.inside(x, z, m), low = S.filter(s => s[2] < 45), stat = [];
    if (sp.t && sp.tn) {
      const R = sp.tr || 560;
      for (const [key, w] of PAL[sp.t]) {
        const s = SP[key];
        stat.push(key + ':' + W.scatter(env, {
          geo: s[0](), count: Math.round(sp.tn * w), cells: 6, seed: 31 + key.length * 7 + def.id.length, tries: 30,
          mat: key === 'willow' || key === 'bamboo' ? { sway: 0.06, trans: 0.5 } : undefined,
          ...around(S, R, (x, z, r, d, h) => {
            if (d > R || h > 340 || !on(x, z, 10)) return null;
            if (h < 120 && d < 16 + h * 1.3) return null;
            if (N.fbm(x * 0.006, z * 0.006, 2) < (sp.tm ?? -0.12) || slope(Hf, x, z, 4) > (sp.ts ?? 0.6)) return null;
            if (waterAt(env, x, z)[0] > -0.5 || blocked(env, x, z, 2.5)) return null;
            return [x, Hf(x, z) - 0.3, z, s[1] + r() * (s[2] - s[1]), r() * 6.28, ...vary(r, 0.16), env.shadeAt(x, z)];
          })
        }));
        yield;
      }
    }
    if (sp.bn !== 0) {
      stat.push('bush:' + W.scatter(env, {
        geo: fl.bush(2, sp.bc || '#3d5f2a'), count: sp.bn || 520, cells: 8, seed: 41, ...around(S, 170, (x, z, r, d, h) => {
          if (d > 170 || h > 130 || !on(x, z, 6)) return null;
          if (h < 30 && d < 2.5 + h * 0.4) return null;
          if (slope(Hf, x, z, 3) > 0.95 || waterAt(env, x, z)[0] > -0.3 || blocked(env, x, z, 1.2)) return null;
          return [x, Hf(x, z) - 0.1, z, 1.4 + r() * 2.4, r() * 6.28, ...vary(r, 0.2), env.shadeAt(x, z)];
        })
      }));
      yield;
    }
    if (sp.rn) {
      const rc = c(sp.rc || '#8a857a');
      stat.push('rock:' + W.scatter(env, {
        geo: rockGeo(), count: sp.rn, cells: 6, seed: 43, ...around(S, 240, (x, z, r, d, h) => {
          if (d > 240 || h > 220 || !on(x, z, 6)) return null;
          const sl = slope(Hf, x, z, 3); if (sl < 0.12 && r() < 0.75) return null;
          if (waterAt(env, x, z)[0] > -0.1 || blocked(env, x, z, 1.5)) return null;
          const k = 0.7 + r() * 0.6, s = (0.5 + r() * 2.2 + sl * 1.5) * (sp.rs || 1);
          return [x, Hf(x, z) - 0.15 * s, z, s, r() * 6.28, rc.r * k, rc.g * k, rc.b * k, env.shadeAt(x, z), 0.6 + r() * 0.6];
        })
      }));
      yield;
    }
    if (low.length) {
     if ((sp.gn ?? 4500) > 0) {
      stat.push('grass:' + W.scatter(env, {
        geo: fl.grass(7, sp.gc || '#7c9c4a'), count: sp.gn ?? 4500, cells: 10, seed: 47, tries: 16, cast: false, mat: { sway: 0.2, trans: 0.4 },
        ...around(low, 300, (x, z, r, d, h) => {
          if (d > Math.min(300, Math.max(26, h * 9)) || !on(x, z, 4)) return null;
          if (slope(Hf, x, z, 2) > 0.8 || waterAt(env, x, z)[0] > -0.06 || blocked(env, x, z, 0.8)) return null;
          return [x, Hf(x, z) - 0.03, z, 1.6 + r() * 1.8, r() * 6.28, ...vary(r, 0.24), env.shadeAt(x, z)];
        })
      }));
      yield;
     }
     if (sp.fn) {
        stat.push('flower:' + W.scatter(env, {
          geo: fl.grass(6, sp.fc || '#e8c84a'), count: sp.fn, cells: 10, seed: 53, tries: 20, cast: false, mat: { sway: 0.22, trans: 0.5 },
          ...around(low, 300, (x, z, r, d, h) => {
            if (d > Math.min(300, Math.max(26, h * 9)) || !on(x, z, 4) || N.vnoise(x * 0.045, z * 0.045) < 0.5) return null;
            if (slope(Hf, x, z, 2) > 0.6 || waterAt(env, x, z)[0] > -0.1 || blocked(env, x, z, 0.8)) return null;
            return [x, Hf(x, z) - 0.02, z, 1.3 + r() * 1.3, r() * 6.28, ...vary(r, 0.2), env.shadeAt(x, z)];
          })
        }));
        yield;
      }
    }
    if (sp.v) { stat.push('village:' + village(env, K, Hf, S, sp, r0)); env._og = null; yield; }
    if (sp.rd || sp.lt || sp.b) { waterLife(env, S, sp, r0); yield; }
    console.log('[dress] ' + def.id + ' occ=' + ((env._occ || []).length / 3 | 0) + ' ' + stat.join(' '));
  }

  /* ---------- 8. 挂到引擎：场景生成器跑完后接着跑布景 ---------- */
  const load0 = SH.Engine.prototype.load;
  SH.Engine.prototype.load = function (index, sync) {
    const def = SH.scenes[index];
    if (def && !def._dressed) {
      def._dressed = true;
      const b0 = def.build;
      def.build = function* (env) { yield* b0(env); yield* dress(env, def); };
    }
    return load0.call(this, index, sync);
  };
})();
