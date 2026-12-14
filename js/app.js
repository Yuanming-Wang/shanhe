/* 山河 · 中国 — application: scroll narrative, HUD, index, quality control */
(function () {
  'use strict';
  const SH = window.SH, q = new URLSearchParams(location.search);
  const $ = id => document.getElementById(id);
  const canvas = $('gl');
  let engine;
  try { SH.buildTextures(); engine = new SH.Engine(canvas); }
  catch (e) { document.body.classList.add('nogl'); $('nogl').textContent = '无法启动 WebGL2：' + e.message; return; }
  const scenes = SH.scenes, N = scenes.length, shot = q.has('shot');
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const qOrder = ['low', 'med', 'high'], qLabel = { low: '低', med: '中', high: '高' };
  let quality = q.get('q') || (isTouch || innerWidth < 760 ? 'low' : 'med');
  let userQ = q.has('q');

  function fit() { engine.resize(innerWidth, innerHeight, devicePixelRatio || 1); }

  /* ---------- shot mode: deterministic single frame for automated review ---------- */
  if (shot) {
    document.body.classList.add('shot');
    const T0 = performance.now(), lap = m => console.log('[shot] ' + m + ' @' + Math.round(performance.now() - T0) + 'ms');
    lap('start');
    engine.setQuality(quality); fit();
    const idx = Math.max(0, scenes.findIndex(s => s.id === q.get('scene')));
    const inst = engine.load(idx, true);
    lap('built');
    Promise.resolve(inst).then(inst => {
      engine.enter(inst); engine.fade = 0; engine.drift = false; window.__inst = inst; window.__engine = engine; window.__SH = SH;
      lap('entered');
      const t0 = parseFloat(q.get('t') || '14');
      window.__shotU = uu => { for (let k = 0; k < 3; k++) { engine.cameraAt(inst, uu, t0); inst.update(t0, 0.016, uu); engine.render(inst, t0 + k * 0.016); } return true; };
      window.__shotU(parseFloat(q.get('u') || '0.5'));
      lap('rendered');
      window.__shotU(parseFloat(q.get('u') || '0.5'));
      window.__info = { scene: scenes[idx].id, tris: engine.renderer.info.render.triangles, calls: engine.renderer.info.render.calls };
      window.__dbg = () => {
        const r = engine.renderer, out = {};
        const rd = (rt, name) => {
          const b = new Uint16Array(4); r.readRenderTargetPixels(rt, rt.width >> 1, rt.height >> 1, 1, 1, b);
          out[name] = Array.from(b).map(v => +THREE.DataUtils.fromHalfFloat(v).toFixed(4));
          const W = rt.width, H = rt.height, all = new Uint16Array(W * H * 4); r.readRenderTargetPixels(rt, 0, 0, W, H, all);
          let bad = 0, mx = 0; for (let i = 0; i < all.length; i++) { if ((all[i] & 0x7C00) === 0x7C00) bad++; else { const f = THREE.DataUtils.fromHalfFloat(all[i]); if (f > mx) mx = f; } }
          out[name + '_bad'] = bad; out[name + '_max'] = +mx.toFixed(3);
        };
        rd(engine.rtScene, 'scene'); rd(engine.rtCloud, 'cloud'); rd(engine.rtFinal, 'final'); rd(engine.rtRefl, 'refl');
        const b8 = new Uint8Array(4); r.readRenderTargetPixels(engine.rtLDR, engine.rtLDR.width >> 1, engine.rtLDR.height >> 1, 1, 1, b8); out.ldr = Array.from(b8);
        { const W = engine.rtLDR.width, H = engine.rtLDR.height, all = new Uint8Array(W * H * 4); r.readRenderTargetPixels(engine.rtLDR, 0, 0, W, H, all); let mx = 0, sum = 0; for (let i = 0; i < all.length; i += 4) { if (all[i] > mx) mx = all[i]; sum += all[i]; } out.ldrMax = mx; out.ldrMean = +(sum / (W * H)).toFixed(2); }
        { const gl = r.getContext(), px = new Uint8Array(4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(gl.drawingBufferWidth >> 1, gl.drawingBufferHeight >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); out.canvas = Array.from(px); r.resetState(); }
        { const rd1 = (rt, name) => { const b = new Uint16Array(4); r.readRenderTargetPixels(rt, rt.width >> 1, rt.height >> 1, 1, 1, b); out[name] = Array.from(b).map(v => +THREE.DataUtils.fromHalfFloat(v).toFixed(4)); }; rd1(engine.bloom[0].up, 'bloom0'); rd1(engine.bloom[5].down, 'bloom5'); rd1(engine.rtRays, 'rays'); }
        out.cam = engine.camera.position.toArray().map(v => +v.toFixed(1)); out.fov = engine.camera.fov;
        { const rt = engine.rtScene, w = rt.width, h = rt.height; out.col = []; for (const fy of [0.95, 0.8, 0.65, 0.6, 0.57, 0.54, 0.5, 0.3]) { const b = new Uint16Array(4); r.readRenderTargetPixels(rt, w >> 1, Math.floor(h * fy), 1, 1, b); out.col.push(fy + ':' + Array.from(b).slice(0, 3).map(v => +THREE.DataUtils.fromHalfFloat(v).toFixed(3)).join(',')); } }
        out.exp = engine.mFinal.uniforms.uExposure.value; out.fade = engine.fade; out.q = quality;
        out.sun = SH.U.uSunDir.value.toArray().map(v => +v.toFixed(2)); out.zen = SH.U.uZenith.value.toArray().map(v => +v.toFixed(3));
        return out;
      };
      window.__shot = true;
    }).catch(e => { window.__err = String(e && e.stack || e); window.__shot = true; });
    return;
  }

  /* ---------- DOM ---------- */
  const scrollEl = $('scroll');
  scrollEl.style.height = (N + 2.2) * 100 + 'vh';
  $('total').textContent = String(N).padStart(2, '0');
  const dots = $('dots'), grid = $('grid');
  scenes.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'dot'; b.innerHTML = '<i></i><span>' + String(i + 1).padStart(2, '0') + ' ' + s.name + '</span>';
    b.onclick = () => go(i); dots.appendChild(b);
    const c = document.createElement('button');
    c.className = 'card'; c.innerHTML = '<em>' + String(i + 1).padStart(2, '0') + '</em><b>' + s.name + '</b><small>' + s.sub + '</small><u>' + s.region + '</u>';
    c.onclick = () => { go(i); toggleIndex(false); }; grid.appendChild(c);
  });
  const dotEls = [...dots.children];
  function go(i) { scrollTo({ top: (i + 1.3) * innerHeight, behavior: 'smooth' }); }
  function toggleIndex(on) { const el = $('index'); const show = on === undefined ? !el.classList.contains('on') : on; el.classList.toggle('on', show); $('btnIndex').setAttribute('aria-expanded', show); }
  $('btnIndex').onclick = () => toggleIndex();
  $('indexClose').onclick = () => toggleIndex(false);
  function setQuality(name, manual) {
    quality = name; if (manual) userQ = true;
    engine.setQuality(name); $('btnQ').textContent = '画质 ' + qLabel[name];
  }
  $('btnQ').onclick = () => setQuality(qOrder[(qOrder.indexOf(quality) + 1) % 3], true);
  setQuality(quality, false); fit();
  addEventListener('resize', fit);
  addEventListener('mousemove', e => { engine.px = e.clientX / innerWidth - 0.5; engine.py = e.clientY / innerHeight - 0.5; }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Escape') toggleIndex(false); if (e.key === 'm' || e.key === 'M') toggleIndex(); });

  /* ---------- state ---------- */
  let cur = -1, u = 0, fadeDir = 0, pending = -1, last = performance.now() / 1000, queued = new Set(), slow = 0, frames = 0;
  const hud = $('hud'), intro = $('intro'), outro = $('outro'), loader = $('loader');
  function scrollState() {
    const s = scrollY / innerHeight;
    let idx = Math.floor(s - 1), uu = s - 1 - idx;
    if (idx < 0) { idx = 0; uu = 0; } if (idx > N - 1) { idx = N - 1; uu = 1; }
    return { idx, u: uu, s };
  }
  function fillHud(s, i) {
    $('no').textContent = String(i + 1).padStart(2, '0');
    $('name').textContent = s.name; $('sub').textContent = s.sub || '';
    $('meta').textContent = s.region + '　' + Math.abs(s.lat).toFixed(1) + '°' + (s.lat >= 0 ? 'N' : 'S') + ' ' + Math.abs(s.lon).toFixed(1) + '°' + (s.lon >= 0 ? 'E' : 'W');
    $('poem').textContent = s.poem || ''; $('prose').textContent = s.prose || '';
    dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
    document.title = s.name + ' · 山河中国';
  }
  function queue(i) { if (i < 0 || i >= N || engine.cache.has(i) || queued.has(i)) return; queued.add(i); engine.load(i).then(() => queued.delete(i)); }
  function switchTo(i) {
    const p = engine.load(i, true);
    p.then(inst => { engine.enter(inst); cur = i; fillHud(scenes[i], i); loader.classList.remove('on'); });
  }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2600); }

  function frame(now) {
    requestAnimationFrame(frame);
    const t = now / 1000, dt = Math.min(0.1, t - last); last = t;
    const st = scrollState();
    if (st.idx !== cur && fadeDir === 0 && cur >= 0) { pending = st.idx; fadeDir = 1; }
    if (fadeDir === 1) {
      engine.fade = Math.min(1, engine.fade + dt / 0.55);
      if (engine.fade >= 1) { loader.classList.toggle('on', !engine.cache.has(pending)); switchTo(pending); fadeDir = -1; }
    } else if (fadeDir === -1) { engine.fade = Math.max(0, engine.fade - dt / 0.9); if (engine.fade <= 0) { fadeDir = 0; queue(cur + 1); if (cur > 0) queue(cur - 1); } }
    if (cur < 0) { switchTo(st.idx); fadeDir = -1; }
    const inst = engine.current;
    if (inst && fadeDir !== 1) {
      const uu = st.idx === cur ? st.u : u;
      u = uu;
      engine.cameraAt(inst, 0.45 * uu + 0.55 * uu * uu * (3 - 2 * uu), t);
      inst.update(t, dt, uu);
      engine.render(inst, t);
      hud.style.setProperty('--a', (SH.sstep(0.0, 0.07, uu) * (1 - SH.sstep(0.9, 1.0, uu)) * (1 - engine.fade)).toFixed(3));
    }
    if (fadeDir === 0) engine.pump(5);
    intro.style.opacity = (1 - SH.sstep(0.5, 0.95, st.s)).toFixed(3);
    outro.style.opacity = SH.sstep(N + 1.15, N + 1.7, st.s).toFixed(3);
    $('bar').style.transform = 'scaleX(' + SH.clamp(st.s / (N + 1.2), 0, 1).toFixed(4) + ')';
    /* adaptive quality: step down when the frame rate stays low */
    if (!userQ && fadeDir === 0 && inst) {
      frames++;
      if (dt > 0.034) slow++;
      if (frames >= 120) {
        if (slow > 70 && quality !== 'low') { setQuality(qOrder[qOrder.indexOf(quality) - 1], false); toast('已自动降低画质以保持流畅'); }
        frames = 0; slow = 0;
      }
    }
  }
  requestAnimationFrame(frame);
})();
