/* photo-scanned PBR ground sets (embedded in texdata.js) and real elevation grids (dem.js) */
(function () {
  const D = SH.texdata || {}, cache = {}; let pending = 0, finished = 0;
  /* resolves once every scan and mosaic has decoded (or after 12 s), so deterministic captures never show a placeholder */
  SH.texWait = () => new Promise(res => { const t0 = performance.now(); (function poll() { if (pending === finished || performance.now() - t0 > 12000) res(); else setTimeout(poll, 50); })(); });
  /* a texture is returned at once with a grey placeholder and swaps to the photograph when it has decoded */
  function load(name, kind, done) {
    const key = name + ':' + kind;
    if (cache[key]) { if (done) done(); return cache[key]; }
    const c = document.createElement('canvas'); c.width = c.height = 2;
    const g = c.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, 2, 2);
    const tex = new THREE.Texture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true; tex.anisotropy = 8; tex.needsUpdate = true;
    cache[key] = tex;
    const src = D[name] && D[name][kind];
    if (src) { pending++; const img = new Image(); img.onload = () => { finished++; tex.image = img; tex.needsUpdate = true; if (done) done(); }; img.onerror = () => { finished++; if (done) done(); }; img.src = src; }
    else if (done) done();
    return tex;
  }
  /* rs / gs: tiles per metre for rock and ground, ns: normal-map strength, k: vertical scale of the real elevation */
  const def = { rock: 'rock_face', gnd: 'leafy_grass', rs: 1 / 15, gs: 1 / 9, ns: 1, k: 1 };
  const cfg = {
    dunhuang: { gnd: 'coast_sand_01', gs: 1 / 12 }, huoyanshan: { gnd: 'coast_sand_01', gs: 1 / 12, rock: 'rocky_terrain_02', rs: 1 / 9, ns: 2.2, sat: 0.2, satW: 0 },
    jiayuguan: { gnd: 'gravelly_sand', gs: 1 / 11, satW: 0.2 },
    changcheng: { rock: 'rocky_terrain_02', gnd: 'gravelly_sand', gs: 1 / 9 },
    xuexiang: { gnd: 'snow_02', gs: 1 / 7, sat: 0.3 }, changbaishan: { gnd: 'snow_02', gs: 1 / 7, sat: 0.3, lake: 1 },
    danxia: { gnd: 'red_laterite_soil_stones' }, zhangye: { gnd: 'red_laterite_soil_stones' }, hukou: { gnd: 'red_laterite_soil_stones' }, yuanyang: { gnd: 'red_laterite_soil_stones' },
    waitan: { gnd: 'rock_face', gs: 1 / 7, k: 0.03 }, fenghuang: { gnd: 'rock_face', gs: 1 / 7 },
    kanas: { gnd: 'brown_mud_leaves_01', gs: 1 / 8, lake: 1 }, jiuzhaigou: { gnd: 'brown_mud_leaves_01', gs: 1 / 8, lake: 1, k: 0.4 },
    guilin: { gnd: 'brown_mud_leaves_01', gs: 1 / 8 }, zhangjiajie: { gnd: 'brown_mud_leaves_01', gs: 1 / 8, rock: 'rocky_terrain_02' },
    emei: { gnd: 'brown_mud_leaves_01', gs: 1 / 8 }, seda: { gnd: 'brown_mud_leaves_01', gs: 1 / 8 },
    huangshan: { sat: 0.2, rock: 'rocky_terrain_02', rs: 1 / 10 }, fanjingshan: { sat: 0.3, rock: 'rocky_terrain_02' }, budala: { rock: 'rocky_terrain_02' },
    xuankong: { rock: 'rock_face', rs: 1 / 8, ns: 1.8, gnd: 'rock_face', gs: 1 / 9, sat: 0.3, satW: 0.3 }, zhufeng: { sat: 0.3, rock: 'rocky_terrain_02' },
    erhai: { lake: 1 }, xihu: { lake: 1, satW: 0.25 }, qinghaihu: { lake: 1 }, hulunbeier: { gs: 1 / 7, satW: 0.2 },
    namucuo: { sat: 0.35, lake: 1, rock: 'rocky_terrain_02' }, daocheng: { sat: 0.3 }
  };
  SH.pbr = { get(id) { return Object.assign({}, def, cfg[id] || {}); }, load, mean(name) { return (D[name] && D[name].m) || 0.5; } };
  /* real elevation in metres relative to the scene centre, bilinear over the stored grid */
  const dc = {};
  SH.demAt = function (id, x, z) {
    const d = SH.dem && SH.dem[id]; if (!d) return 0;
    let a = dc[id];
    if (!a) {
      const bin = atob(d.d), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      a = dc[id] = new Uint16Array(u8.buffer);
      /* the reference level is the median of the grid, so a missing tile (stored as 0) cannot drag the whole scene down */
      const s0 = Array.from(a).sort((x, y) => x - y); a.c = s0[s0.length >> 1];
    }
    const n = d.n, m = (n - 1) / 2, s = Math.max(d.max - d.min, 1e-3) / 65535, c = a.c;
    let fx = (x - d.cx) / d.size * (n - 1) + m, fz = (z - d.cz) / d.size * (n - 1) + m;
    fx = fx < 0 ? 0 : fx > n - 1.001 ? n - 1.001 : fx; fz = fz < 0 ? 0 : fz > n - 1.001 ? n - 1.001 : fz;
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n + i;
    const h = (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + n] * (1 - u) + a[k + n + 1] * u) * v;
    return (h < c - 400 / s ? 0 : h - c) * s;
  };
  /* real satellite colour over the same square as the elevation grid; a neutral placeholder shows until the mosaic has decoded */
  const sc = {}, noSat = { huangshan: 1 };
  SH.satTex = function (id) {
    const s = SH.sat && SH.sat[id]; if (!s || noSat[id]) return null;
    if (sc[id]) return sc[id];
    const c = document.createElement('canvas'); c.width = c.height = 2;
    const g = c.getContext('2d'); g.fillStyle = '#7f7a70'; g.fillRect(0, 0, 2, 2);
    const tex = new THREE.Texture(c);
    tex.flipY = false; tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
    const img = new Image(); pending++; img.onload = () => { finished++; tex.image = img; tex.needsUpdate = true; }; img.onerror = () => { finished++; }; img.src = s.d;
    return sc[id] = tex;
  };
})();
