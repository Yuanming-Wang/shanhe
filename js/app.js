/* 山河 · 中国 — application: portal, scene navigation, HUD, quality control */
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
    Promise.resolve(inst).then(inst => { window.__inst = inst; return SH.texWait ? SH.texWait() : null; }).then(() => { const inst = window.__inst;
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
        out.cam = engine.camera.position.toArray().map(v => +v.toFixed(1)); out.fov = engine.camera.fov;
        out.exp = engine.mFinal.uniforms.uExposure.value; out.fade = engine.fade; out.q = quality;
        out.sun = SH.U.uSunDir.value.toArray().map(v => +v.toFixed(2)); out.zen = SH.U.uZenith.value.toArray().map(v => +v.toFixed(3));
        return out;
      };
      window.__shot = true;
    }).catch(e => { window.__err = String(e && e.stack || e); window.__shot = true; });
    return;
  }

  /* ---------- DOM: portal gallery, dots ---------- */
  const portal = $('portal'), pgrid = $('pgrid'), dots = $('dots'), hud = $('hud'), loader = $('loader'), cta = $('cta'), hint = $('scrollhint');
  const veil = $('veil'), veilImg = $('veilImg'), tc = $('titlecard'), preload = $('preload');
  /* scenes that are hosted as their own full experience and shown inside the frame */
  const EXT = { jiangnan: 'https://4mr1jby2atjyf.doubao.link/app/app_17m0qpyr1n2' }, ext = $('ext'), extFrame = $('extFrame');
  let extOn = false, extIdx = -1;
  $('total').textContent = String(N).padStart(2, '0'); if ($('count')) $('count').textContent = String(N).padStart(2, '0');
  const dotEls = [], cardEls = [];
  scenes.forEach((s, i) => {
    const no = String(i + 1).padStart(2, '0');
    const b = document.createElement('button');
    b.className = 'dot'; b.innerHTML = '<i></i><span>' + no + ' ' + s.name + '</span>';
    b.onclick = () => open(i); dots.appendChild(b); dotEls.push(b);
    let c = pgrid.children[i];
    if (!c) {
      c = document.createElement('button');
      c.className = 'pcard';
      c.innerHTML = '<span class="ph"><img loading="lazy" src="assets/thumbs/' + s.id + '.jpg" alt="' + s.name + '"></span><span class="tx"><em>' + no + '</em><b>' + s.name + '</b><small>' + (s.sub || '') + '</small><u>' + s.region + '</u></span>';
      pgrid.appendChild(c);
    }
    c.dataset.q = (s.name + ' ' + (s.sub || '') + ' ' + s.region).toLowerCase(); c.dataset.region = s.region;
    c.onclick = () => open(i, undefined, true); cardEls.push(c);
  });
  /* the opening curtain counts the scenes as their stills arrive; every still is fetched up front so the gallery never pops in */
  const plNow = $('plNow'), plAll = $('plAll'), plBar = $('plBar'), plMsg = $('plMsg'); let plN = 0, plStage = -1;
  const plT0 = performance.now(), STAGES = ['正在铺开三十二处风景的卷轴', '正在校对山河的底稿', '正在调和天光与云影', '正在推近第一帧镜头'];
  if (plAll) plAll.textContent = String(N).padStart(2, '0');
  const plSet = () => {
    const p = Math.min(1, plN / N), k = p >= 1 ? 3 : p >= 0.66 ? 2 : p >= 0.33 ? 1 : 0;
    if (plNow) plNow.textContent = String(Math.min(plN, N)).padStart(2, '0');
    if (plBar) plBar.style.transform = 'scaleX(' + Math.max(0.04, p).toFixed(3) + ')';
    if (k !== plStage) { plStage = k; if (plMsg) { plMsg.classList.add('swap'); setTimeout(() => { plMsg.textContent = STAGES[k] + (k === 1 ? '（' + Math.min(plN, N) + ' / ' + N + '）' : ''); plMsg.classList.remove('swap'); }, 320); } }
  };
  const plLift = () => setTimeout(() => preload.classList.add('off'), Math.max(0, 3600 - (performance.now() - plT0)));
  cardEls.forEach(c => { const im = c.querySelector('img'); if (!im) return; im.loading = 'eager'; const tick = () => { plN++; plSet(); }; if (im.complete) tick(); else { im.addEventListener('load', tick, { once: true }); im.addEventListener('error', tick, { once: true }); } });
  const plTick = setInterval(() => { if (plN >= N) { clearInterval(plTick); plLift(); } }, 180);
  setTimeout(() => { clearInterval(plTick); plLift(); }, 7000);
  const filters = $('filters'), search = $('search');
  /* the gallery is grouped by geographic region rather than by province */
  const MACRO = { '江苏': '江南', '浙江': '江南', '安徽': '江南', '江西': '江南', '上海': '江南', '北京': '华北', '山西': '华北', '内蒙古': '华北', '黑龙江': '东北', '吉林': '东北', '湖南': '华中', '广西': '华南', '广东': '华南', '云南': '西南', '贵州': '西南', '四川': '西南', '西藏': '青藏', '青海': '青藏', '甘肃': '西北', '新疆': '西北' };
  const macroOf = s => MACRO[s.region.split('·')[0].trim()] || '其他';
  const macros = [...new Set(scenes.map(macroOf))];
  let region = '';
  const chip = (label, val, n) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (val === '' ? ' on' : ''); b.innerHTML = '<span>' + label + '</span>' + (n ? '<i>' + n + '</i>' : '');
    b.onclick = () => { region = val; [...filters.querySelectorAll('.chip')].forEach(x => x.classList.toggle('on', x === b)); apply(); };
    filters.insertBefore(b, search);
  };
  chip('全部', '', N); macros.forEach(m => chip(m, m, scenes.filter(s => macroOf(s) === m).length));
  function apply() {
    const k = search.value.trim().toLowerCase(); let n = 0;
    cardEls.forEach(c => { const ok = (!region || c.dataset.macro === region) && (!k || c.dataset.q.includes(k)); c.classList.toggle('hide', !ok); if (ok) n++; });
    $('empty').classList.toggle('on', n === 0);
  }
  search.oninput = apply;
  /* hero: stills cross-fade on their own, the strip picks the backdrop and opens that scene, the buttons start the tour */
  const heroImgs = [...document.querySelectorAll('#heroBg img')], strip = [...document.querySelectorAll('#heroStrip button')];
  let heroK = 0, heroTimer = 0;
  const heroSet = k => { heroK = (k + heroImgs.length) % heroImgs.length; heroImgs.forEach((im, j) => im.classList.toggle('on', j === heroK)); strip.forEach((b, j) => b.classList.toggle('on', j === heroK)); };
  const heroAuto = () => { clearInterval(heroTimer); heroTimer = setInterval(() => { if (mode === 'portal') heroSet(heroK + 1); }, 5200); };
  strip.forEach((b, j) => { b.onclick = () => { const i = scenes.findIndex(s => s.id === b.dataset.id); heroSet(j); heroAuto(); if (i >= 0) open(i, undefined, true); }; });
  if (heroImgs.length) heroAuto();
  const first3d = scenes.findIndex(s => !EXT[s.id]);
  if ($('btnStart')) $('btnStart').onclick = () => open(first3d < 0 ? 0 : first3d, undefined, true);
  if ($('btnRand')) $('btnRand').onclick = () => open(Math.floor(Math.random() * N), undefined, true);

  /* ---------- state ---------- */
  let mode = 'portal', cur = -1, u = 0.5, fadeDir = 0, pending = -1, last = performance.now() / 1000, queued = new Set(), slow = 0, frames = 0;
  let tOpen = 0, revealed = true, veilOn = false, tcTimer = 0;
  function setMode(m) { mode = m; document.body.classList.toggle('is-portal', m === 'portal'); portal.classList.toggle('on', m === 'portal'); cta.classList.remove('on'); hint.classList.remove('on'); }
  /* entrance: the clicked thumbnail grows to fill the screen, the title card writes itself, then the 3D scene is revealed */
  function flyIn(card) {
    const img = card && card.querySelector('img'); if (!img) return false;
    const r = img.getBoundingClientRect(); if (r.width < 4) return false;
    veilImg.src = img.currentSrc || img.src;
    const st = veilImg.style;
    st.transition = 'none'; st.left = r.left + 'px'; st.top = r.top + 'px'; st.width = r.width + 'px'; st.height = r.height + 'px'; st.borderRadius = '8px';
    veil.classList.remove('off', 'dim'); veil.classList.add('on'); veilOn = true;
    void veilImg.offsetWidth;
    st.transition = 'left .9s cubic-bezier(.65,0,.15,1),top .9s cubic-bezier(.65,0,.15,1),width .9s cubic-bezier(.65,0,.15,1),height .9s cubic-bezier(.65,0,.15,1),border-radius .9s';
    st.left = '0'; st.top = '0'; st.width = innerWidth + 'px'; st.height = innerHeight + 'px'; st.borderRadius = '0';
    setTimeout(() => veil.classList.add('dim'), 520);
    return true;
  }
  function showTitle(s, i) {
    $('tcNo').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    $('tcName').innerHTML = [...s.name].map((ch, k) => '<span data-ch="' + ch + '" style="--i:' + k + '">' + ch + '</span>').join('');
    $('tcSub').textContent = s.sub || ''; $('tcRegion').textContent = s.region; $('tcPoem').textContent = s.poem || '';
    tc.classList.remove('on', 'out'); void tc.offsetWidth; tc.classList.add('on');
  }
  function hideTitle(delay) { clearTimeout(tcTimer); tcTimer = setTimeout(() => { tc.classList.add('out'); setTimeout(() => tc.classList.remove('on', 'out'), 950); }, delay || 0); }
  function reveal() {
    revealed = true;
    if (veilOn) { veil.classList.add('off'); veilOn = false; setTimeout(() => { if (!veilOn) veil.classList.remove('on', 'dim'); }, 1400); }
    hideTitle(300);
  }
  function closeExt() { extIdx = -1; if (!extOn) return; ext.classList.remove('on'); extFrame.src = 'about:blank'; extOn = false; }
  function openExt(i, push, viaCard) {
    const s = scenes[i];
    if (mode !== 'scene') { setMode('scene'); scrollTo(0, 0); }
    tOpen = performance.now(); revealed = false; pending = i;
    const flying = viaCard && flyIn(cardEls[i]);
    showTitle(s, i);
    extIdx = i;
    setTimeout(() => {
      if (extIdx !== i) return;
      extFrame.src = EXT[s.id]; ext.classList.add('on'); extOn = true; fillHud(s, i); preload.classList.add('off');
      setTimeout(reveal, flying ? 2400 : 900);
    }, flying ? 1300 : 250);
    if (push !== false) history.replaceState(null, '', '#/' + s.id);
  }
  function open(i, push, viaCard) {
    if (i < 0 || i >= N) return;
    const s = scenes[i];
    if (EXT[s.id]) return openExt(i, push, viaCard);
    tOpen = performance.now(); revealed = false; pending = i;
    if (extOn) { closeExt(); engine.fade = 1; fadeDir = 1; }
    else if (mode !== 'scene') {
      engine.intro = 0;
      if (viaCard && flyIn(cardEls[i])) setTimeout(() => { if (mode !== 'scene') { setMode('scene'); scrollTo(0, 0); switchTo(pending); } }, 760);
      else { setMode('scene'); scrollTo(0, 0); if (cur >= 0) fadeDir = 1; }
    } else if (cur >= 0) fadeDir = 1;
    showTitle(s, i);
    if (push !== false) history.replaceState(null, '', '#/' + s.id);
  }
  function home() { if (mode === 'portal') return; closeExt(); setMode('portal'); scrollTo(0, 0); history.replaceState(null, '', location.pathname + location.search); revealed = true; engine.intro = 1; tc.classList.remove('on'); if (veilOn) { veil.classList.remove('on', 'dim', 'off'); veilOn = false; } }
  function fillHud(s, i) {
    $('no').textContent = String(i + 1).padStart(2, '0');
    $('name').textContent = s.name; $('sub').textContent = s.sub || '';
    $('meta').textContent = s.region + '　' + Math.abs(s.lat).toFixed(1) + '°' + (s.lat >= 0 ? 'N' : 'S') + ' ' + Math.abs(s.lon).toFixed(1) + '°' + (s.lon >= 0 ? 'E' : 'W');
    $('poem').textContent = s.poem || ''; $('prose').textContent = s.prose || '';
    dotEls.forEach((d, k) => d.classList.toggle('on', k === i));
    cta.textContent = i < N - 1 ? '下一景 · ' + scenes[i + 1].name + ' ›' : '回到入口';
    document.title = s.name + ' · 山河中国';
  }
  function queue(i) { if (i < 0 || i >= N || engine.cache.has(i) || queued.has(i)) return; queued.add(i); engine.load(i).then(() => queued.delete(i)); }
  function switchTo(i) {
    engine.load(i, true).then(inst => {
      engine.enter(inst); cur = i; fillHud(scenes[i], i); loader.classList.remove('on'); preload.classList.add('off');
      if (mode === 'scene') {
        engine.intro = veilOn ? 0 : 0.42;
        const wait = Math.max(0, (veilOn ? 3000 : 1500) - (performance.now() - tOpen));
        setTimeout(reveal, wait);
      }
    });
  }
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2600); }
  function setQuality(name, manual) {
    quality = name; if (manual) userQ = true;
    engine.setQuality(name); $('btnQ').textContent = '画质 ' + qLabel[name];
  }

  /* ---------- events ---------- */
  $('btnHome').onclick = home; $('brand').onclick = home;
  $('btnPrev').onclick = () => { const b = extOn ? extIdx : cur; open(b > 0 ? b - 1 : N - 1); };
  $('btnNext').onclick = () => { const b = extOn ? extIdx : cur; open(b < N - 1 ? b + 1 : 0); };
  cta.onclick = () => { if (cur < N - 1) open(cur + 1); else home(); };
  $('btnQ').onclick = () => setQuality(qOrder[(qOrder.indexOf(quality) + 1) % 3], true);
  addEventListener('hashchange', () => {
    const i = scenes.findIndex(s => s.id === location.hash.replace(/^#\/?/, ''));
    if (i >= 0) open(i, false); else if (mode === 'scene') home();
  });
  addEventListener('keydown', e => {
    if (e.target === search) return;
    if (e.key === 'Escape') home();
    else if (mode === 'scene' && e.key === 'ArrowRight') open(cur < N - 1 ? cur + 1 : 0);
    else if (mode === 'scene' && e.key === 'ArrowLeft') open(cur > 0 ? cur - 1 : N - 1);
  });
  setQuality(quality, false); fit();
  addEventListener('resize', fit);
  addEventListener('mousemove', e => { engine.px = e.clientX / innerWidth - 0.5; engine.py = e.clientY / innerHeight - 0.5; }, { passive: true });
  { const i = scenes.findIndex(s => s.id === location.hash.replace(/^#\/?/, '')); if (i >= 0) open(i); }

  /* ---------- frame ---------- */
  function frame(now) {
    requestAnimationFrame(frame);
    const t = now / 1000, dt = Math.min(0.1, t - last); last = t;
    if (extOn) return;
    if (cur < 0) { if (pending < 0) pending = 0; switchTo(pending); fadeDir = -1; }
    if (fadeDir === 1) {
      engine.fade = Math.min(1, engine.fade + dt / 0.5);
      if (engine.fade >= 1) { loader.classList.toggle('on', !engine.cache.has(pending)); switchTo(pending); fadeDir = -1; }
    } else if (fadeDir === -1) { engine.fade = Math.max(0, engine.fade - dt / 0.85); if (engine.fade <= 0) { fadeDir = 0; queue(cur + 1); if (cur > 0) queue(cur - 1); } }
    const inst = engine.current;
    if (inst && fadeDir !== 1) {
      /* scene mode: scroll drives the camera path. portal mode: the backdrop drifts slowly on its own */
      const uu = mode === 'scene' ? SH.clamp(scrollY / (innerHeight * 2.2), 0, 1) : 0.5 + 0.38 * Math.sin(t * 0.045);
      u = uu;
      if (revealed && engine.intro < 1) engine.intro = Math.min(1, engine.intro + dt / 3.6);
      engine.cameraAt(inst, 0.45 * uu + 0.55 * uu * uu * (3 - 2 * uu), t);
      inst.update(t, dt, uu);
      engine.render(inst, t);
      hud.style.setProperty('--a', (mode === 'scene' ? SH.sstep(0.0, 0.06, uu) * (1 - SH.sstep(0.92, 1.0, uu)) * (1 - engine.fade) : 0).toFixed(3));
      if (mode === 'scene') {
        $('bar').style.transform = 'scaleX(' + uu.toFixed(4) + ')';
        cta.classList.toggle('on', uu > 0.97);
        hint.classList.toggle('on', uu < 0.04 && fadeDir === 0);
      }
    }
    if (fadeDir === 0) engine.pump(5);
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
