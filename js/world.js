/* 山河 · 中国 — world builders: textures, sky, volumetric clouds, terrain, water */
(function () {
  'use strict';
  const SH = window.SH, G = SH.G, U = SH.U, N = SH.n;
  const W = SH.W = {};
  const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  SH.QUAD_VS = QUAD_VS;

  SH.makeEnv = function (inst) {
    return {
      inst, scene: inst.scene, def: inst.def, q: inst.engine.q,
      add(obj, layer) { const cast = obj.layers.isEnabled(4); obj.layers.set(layer || 0); if (cast) obj.layers.enable(4); inst.scene.add(obj); return obj; },
      onUpdate(fn) { inst.updaters.push(fn); },
      onEnter(fn) { const prev = inst.onEnter; inst.onEnter = () => { if (prev) prev(); fn(); }; },
      onFinal(fn) { inst.finals.push(fn); },
      heightAt: null, waterLevel: -1e9
    };
  };

  /* ================= global textures (built once) ================= */
  SH.tex = {};
  SH.buildTextures = function () {
    /* --- tileable 3D noise: R perlin-worley, G worley fbm, B worley hi, A perlin --- */
    const S = 64, data = new Uint8Array(S * S * S * 4);
    function worley(cells, seed) {
      const rnd = SH.mulberry(seed), pts = new Float32Array(cells * cells * cells * 3);
      for (let i = 0; i < pts.length; i++) pts[i] = rnd();
      const out = new Float32Array(S * S * S), s = cells / S;
      for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const px = (x + 0.5) * s, py = (y + 0.5) * s, pz = (z + 0.5) * s;
        const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz);
        let m = 9;
        for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const ix = (cx + i + cells) % cells, iy = (cy + j + cells) % cells, iz = (cz + k + cells) % cells;
          const o = ((iz * cells + iy) * cells + ix) * 3;
          const dx = cx + i + pts[o] - px, dy = cy + j + pts[o + 1] - py, dz = cz + k + pts[o + 2] - pz;
          const d = dx * dx + dy * dy + dz * dz; if (d < m) m = d;
        }
        out[(z * S + y) * S + x] = 1 - Math.min(1, Math.sqrt(m));
      }
      return out;
    }
    const w4 = worley(4, 11), w8 = worley(8, 23), w16 = worley(16, 37), w32 = worley(32, 51);
    const gx = new Float32Array([1, -1, 1, -1, 1, -1, 1, -1, 0, 0, 0, 0, 1, 0, -1, 0, 1, 0, -1, 0, 0, 1, 0, -1, 0, 1, 0, -1, 1, 1, -1, -1, 1, -1, -1, 1]);
    function perlin(x, y, z, P, seed) {
      const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
      const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10), w = fz * fz * fz * (fz * (fz * 6 - 15) + 10);
      const g = (cx, cy, cz, dx, dy, dz) => { const h = Math.floor(SH.h3((cx & (P - 1)) + seed, cy & (P - 1), cz & (P - 1)) * 12) * 3; return gx[h] * dx + gx[h + 1] * dy + gx[h + 2] * dz; };
      const a = g(ix, iy, iz, fx, fy, fz), b = g(ix + 1, iy, iz, fx - 1, fy, fz), c = g(ix, iy + 1, iz, fx, fy - 1, fz), d = g(ix + 1, iy + 1, iz, fx - 1, fy - 1, fz);
      const e = g(ix, iy, iz + 1, fx, fy, fz - 1), f = g(ix + 1, iy, iz + 1, fx - 1, fy, fz - 1), gg = g(ix, iy + 1, iz + 1, fx, fy - 1, fz - 1), h = g(ix + 1, iy + 1, iz + 1, fx - 1, fy - 1, fz - 1);
      const x0 = a + (b - a) * u, x1 = c + (d - c) * u, x2 = e + (f - e) * u, x3 = gg + (h - gg) * u;
      const y0 = x0 + (x1 - x0) * v, y1 = x2 + (x3 - x2) * v;
      return y0 + (y1 - y0) * w;
    }
    let k = 0;
    for (let z = 0; z < S; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (z * S + y) * S + x, nx = x / S, ny = y / S, nz = z / S;
      let p = 0, amp = 0.5, P = 4;
      for (let o = 0; o < 3; o++) { p += amp * perlin(nx * P, ny * P, nz * P, P, o * 17); amp *= 0.5; P *= 2; }
      const per = Math.min(1, Math.max(0, p * 0.9 + 0.5));
      const wf = w4[i] * 0.625 + w8[i] * 0.25 + w16[i] * 0.125;
      const pw = Math.min(1, Math.max(0, (per - 0) / (1 - 0) * (1 - wf) + wf));
      data[k++] = Math.round(pw * 255); data[k++] = Math.round(wf * 255); data[k++] = Math.round((w16[i] * 0.6 + w32[i] * 0.4) * 255); data[k++] = Math.round(per * 255);
    }
    const t3 = new THREE.Data3DTexture(data, S, S, S);
    t3.format = THREE.RGBAFormat; t3.type = THREE.UnsignedByteType;
    t3.minFilter = THREE.LinearMipmapLinearFilter; t3.magFilter = THREE.LinearFilter;
    t3.wrapS = t3.wrapT = t3.wrapR = THREE.RepeatWrapping; t3.generateMipmaps = true; t3.unpackAlignment = 1; t3.needsUpdate = true;
    SH.tex.noise3 = t3;

    /* --- tileable water normal map: RG normal, B height, A foam noise --- */
    const WS = 256, wd = new Uint8Array(WS * WS * 4), hgt = new Float32Array(WS * WS);
    function tvn(x, y, P, seed) {
      const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
      const a = SH.h2((ix & (P - 1)) + seed, iy & (P - 1)), b = SH.h2(((ix + 1) & (P - 1)) + seed, iy & (P - 1)), c = SH.h2((ix & (P - 1)) + seed, (iy + 1) & (P - 1)), d = SH.h2(((ix + 1) & (P - 1)) + seed, (iy + 1) & (P - 1));
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    for (let y = 0; y < WS; y++) for (let x = 0; x < WS; x++) {
      let h = 0, amp = 0.5, P = 4;
      for (let o = 0; o < 5; o++) { const n = tvn(x / WS * P, y / WS * P, P, o * 31); h += amp * (1 - Math.abs(2 * n - 1)); amp *= 0.55; P *= 2; }
      hgt[y * WS + x] = h;
    }
    for (let y = 0; y < WS; y++) for (let x = 0; x < WS; x++) {
      const xl = hgt[y * WS + (x + WS - 1) % WS], xr = hgt[y * WS + (x + 1) % WS], yu = hgt[((y + WS - 1) % WS) * WS + x], yd = hgt[((y + 1) % WS) * WS + x];
      let nx = (xl - xr) * 2.2, ny = (yu - yd) * 2.2; const l = Math.hypot(nx, ny, 1); nx /= l; ny /= l;
      const i = (y * WS + x) * 4;
      wd[i] = Math.round((nx * 0.5 + 0.5) * 255); wd[i + 1] = Math.round((ny * 0.5 + 0.5) * 255); wd[i + 2] = Math.round(Math.min(1, hgt[y * WS + x]) * 255); wd[i + 3] = Math.round(tvn(x / WS * 32, y / WS * 32, 32, 77) * 255);
    }
    const wt = new THREE.DataTexture(wd, WS, WS, THREE.RGBAFormat, THREE.UnsignedByteType);
    wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.minFilter = THREE.LinearMipmapLinearFilter; wt.magFilter = THREE.LinearFilter; wt.generateMipmaps = true; wt.anisotropy = 8; wt.needsUpdate = true;
    SH.tex.waterN = wt;
  };

  /* ================= sky dome ================= */
  const SKY_VS = `varying vec3 vDir;
    void main(){ vDir = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0); gl_Position = p.xyww; }`;
  const SKY_FS = G.head + G.noise + G.atmo + `
    precision highp sampler3D;
    varying vec3 vDir;
    uniform vec3 uSunDisk, uCloudLit; uniform float uDisk, uStars, uCirrus, uMoon, uAurora;
    uniform sampler3D tNoise3; uniform vec4 uCloud; uniform float uCloudScale; uniform vec3 uCloudOff;
    vec3 starField(vec3 rd){
      vec3 p = rd * 190.0; vec3 ip = floor(p); vec3 fp = fract(p) - 0.5;
      float h = hash13(ip);
      float s = step(0.9962, h) * smoothstep(0.42, 0.0, length(fp));
      float tw = 0.65 + 0.35 * sin(uTime * (0.8 + h * 2.5) + h * 90.0);
      vec3 c = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.86, 0.7), fract(h * 57.0));
      return c * s * tw * (0.6 + 2.4 * fract(h * 913.0));
    }
    vec3 aurora(vec3 rd){
      if (rd.y < 0.03) return vec3(0.0);
      vec2 q = rd.xz / (rd.y + 0.25);
      float t = uTime * 0.02;
      float band = fbm2(vec2(q.x * 0.55 + t, q.y * 0.18 - t * 0.6));
      float curtain = smoothstep(0.42, 0.62, band) * smoothstep(0.9, 0.62, band);
      float rays = 0.5 + 0.5 * vnoise(vec2(q.x * 7.0 + t * 3.0, q.y * 1.3));
      float hgt = smoothstep(0.03, 0.35, rd.y) * smoothstep(0.98, 0.4, rd.y);
      vec3 c = mix(vec3(0.15, 1.0, 0.55), vec3(0.55, 0.25, 1.0), smoothstep(0.25, 0.8, rd.y + band * 0.3));
      return c * curtain * rays * hgt * 1.7;
    }
    void main(){
      vec3 rd = normalize(vDir);
      vec3 col = skyColor(rd);
      float mu = dot(rd, uSunDir);
      if (uStars > 0.01 && rd.y > -0.05) {
        float up = smoothstep(-0.05, 0.25, rd.y);
        col += starField(rd) * uStars * up;
        vec3 ax = normalize(vec3(0.35, 0.5, -0.8));
        float band = exp(-pow(dot(rd, ax) * 3.2, 2.0));
        col += vec3(0.5, 0.6, 0.9) * band * (0.04 + 0.2 * fbm3(rd * 5.0)) * uStars * up;
        col += aurora(rd) * uAurora;
      }
      float disk = smoothstep(uDisk, uDisk + 0.00003, mu) * step(-0.02, rd.y);
      if (uMoon > 0.5) {
        vec3 upv = normalize(cross(uSunDir, vec3(1.0, 0.0, 0.0))); vec3 rt = cross(upv, uSunDir);
        vec2 mp = vec2(dot(rd, rt), dot(rd, upv)) * 60.0;
        float mare = fbm2(mp * 2.2 + 4.0);
        col = mix(col, uSunCol * (2.6 - 1.5 * mare) + vec3(0.02), disk);
        col += uSunCol * pow(max(mu, 0.0), 900.0) * 0.25;
      } else col += uSunDisk * disk;
      if (rd.y > 0.02) {
        vec2 q = rd.xz / (rd.y + 0.12);
        float c = fbm2(q * vec2(0.9, 2.2) + vec2(uTime * 0.004, 0.0));
        c = smoothstep(0.5, 0.95, c + 0.25 * fbm2(q * 6.0 + 3.0)) * uCirrus * smoothstep(0.02, 0.25, rd.y);
        vec3 cc = uAmbSky * 1.5 + uSunCol * (0.1 + 0.45 * pow(max(mu, 0.0), 6.0));
        col = mix(col, cc, c * 0.75);
      }
      if (uReflPass > 0.5 && rd.y > 0.03) {
        float tm = (mix(uCloud.x, uCloud.y, 0.35) - cameraPosition.y) / rd.y;
        vec3 cp = cameraPosition + rd * tm;
        vec4 n = texture(tNoise3, cp * uCloudScale + uCloudOff);
        float cov = texture(tNoise3, vec3(cp.xz * uCloudScale * 0.17, 0.31) + uCloudOff * 0.3).g;
        float cover = clamp(uCloud.z + (cov - 0.5) * 0.7, 0.02, 1.0);
        float d = clamp((n.r - (1.0 - cover)) / cover, 0.0, 1.0) * smoothstep(70000.0, 25000.0, tm);
        col = mix(col, uCloudLit, clamp(d * 1.6, 0.0, 0.92));
      }
      gl_FragColor = vec4(col, 1.0);
    }`;
  W.sky = function (env, o) {
    o = o || {};
    const geo = new THREE.IcosahedronGeometry(1, 3);
    const own = {
      uSunDisk: { value: new THREE.Color() }, uDisk: { value: Math.cos(SH.rad(o.sunSize || 0.8)) }, uStars: { value: 0 }, uCirrus: { value: o.cirrus ?? 0.35 },
      uMoon: { value: 0 }, uAurora: { value: o.aurora || 0 }, tNoise3: { value: SH.tex.noise3 }, uCloud: { value: new THREE.Vector4(1500, 3000, 0.4, 0.012) },
      uCloudScale: { value: 1 / 5000 }, uCloudOff: { value: new THREE.Vector3() }, uCloudLit: { value: new THREE.Color(1, 1, 1) }
    };
    const mat = SH.mat(SKY_VS, SKY_FS, own, { depthWrite: false, side: THREE.BackSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 999;
    env.add(mesh, 0);
    env.onEnter(() => {
      const a = env.def.atmo;
      own.uSunDisk.value.copy(U.uSunCol.value).multiplyScalar(o.diskGain || 55);
      own.uStars.value = a.stars; own.uMoon.value = a.night ? 1 : 0;
      if (env.inst.clouds) {
        const cu = env.inst.clouds.uniforms;
        own.uCloud = cu.uCloud; own.uCloudScale = cu.uCloudScale; own.uCloudOff = cu.uCloudOff; own.uCloudLit = cu.uCloudLit;
        mat.uniforms.uCloud = cu.uCloud; mat.uniforms.uCloudScale = cu.uCloudScale; mat.uniforms.uCloudOff = cu.uCloudOff; mat.uniforms.uCloudLit = cu.uCloudLit;
      }
    });
    return mesh;
  };

  /* ================= volumetric clouds (half-res raymarch, 3D noise) ================= */
  const CLOUD_FS = G.head + G.noise + G.atmo + `
    precision highp sampler3D;
    varying vec2 vUv;
    uniform sampler2D tDepth; uniform sampler3D tNoise3;
    uniform vec3 uCamPos, uCamR, uCamU, uCamF; uniform vec2 uNearFar; uniform int uSteps;
    uniform vec4 uCloud; uniform float uCloudScale, uCloudFog, uRelief; uniform vec3 uCloudOff, uCloudAmbLo, uCloudAmbHi;
    float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
    float hg(float c, float g){ float g2 = g * g; return (1.0 - g2) / pow(1.0 + g2 - 2.0 * g * c, 1.5); }
    float density(vec3 p, bool cheap, float lod){
      float h = (p.y - uCloud.x) / (uCloud.y - uCloud.x);
      if (h <= 0.0 || h >= 1.0) return 0.0;
      vec3 q = p * uCloudScale + uCloudOff;
      vec4 n = textureLod(tNoise3, q, lod);
      float cov = textureLod(tNoise3, vec3(p.xz * uCloudScale * 0.17, 0.31) + uCloudOff * 0.3, lod).g;
      float cover = clamp(uCloud.z + (cov - 0.5) * 0.7, 0.02, 1.0);
      /* relief: the cloud top becomes a rolling surface (a sea of cloud) instead of a flat slab */
      float topH = mix(1.0, 0.3 + 0.7 * smoothstep(0.2, 0.8, n.g), uRelief), fw = mix(0.58, 0.17, uRelief);
      float d = clamp((n.r - (1.0 - cover)) / cover, 0.0, 1.0) * smoothstep(0.0, 0.1, h) * smoothstep(topH, topH - fw, h);
      if (d <= 0.0) return 0.0;
      if (!cheap) { float det = textureLod(tNoise3, q * 5.3 + uCloudOff * 2.0, lod).b; d = clamp((d - det * 0.46 * (1.0 - 0.5 * h)) / (1.0 - det * 0.46 * (1.0 - 0.5 * h)), 0.0, 1.0); }
      return d * uCloud.w;
    }
    void main(){
      vec2 ndc = vUv * 2.0 - 1.0;
      vec3 rd = normalize(uCamF + ndc.x * uCamR + ndc.y * uCamU);
      float d = texture2D(tDepth, vUv).x;
      float z = uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
      float tScene = d >= 0.99999 ? 1e9 : z / max(dot(rd, uCamF), 1e-3);
      float t0, t1;
      if (abs(rd.y) < 1e-4) { if (uCamPos.y > uCloud.x && uCamPos.y < uCloud.y) { t0 = 0.0; t1 = 1e9; } else { t0 = 1.0; t1 = 0.0; } }
      else { float tb = (uCloud.x - uCamPos.y) / rd.y, tt = (uCloud.y - uCamPos.y) / rd.y; t0 = min(tb, tt); t1 = max(tb, tt); }
      const float RANGE = 48000.0;
      t0 = max(t0, 0.0); t1 = min(t1, min(tScene, t0 + RANGE));
      if (t1 <= t0) { gl_FragColor = vec4(0.0); return; }
      float dt = (t1 - t0) / float(uSteps);
      float t = t0 + dt * ign(gl_FragCoord.xy);
      float ls = (uCloud.y - uCloud.x) * 0.11;
      float lod = clamp(log2(max(dt, 1.0) * 0.012), 0.0, 3.0), lodL = max(lod - 1.5, 0.0);
      float mu = dot(rd, uSunDir);
      float ph = mix(hg(mu, 0.62), hg(mu, -0.2), 0.35);
      vec3 skyc = skyColor(rd);
      vec3 acc = vec3(0.0); float trans = 1.0;
      for (int i = 0; i < 96; i++) {
        if (i >= uSteps) break;
        vec3 p = uCamPos + rd * t;
        float dn = density(p, false, lod);
        if (dn > 0.0004) {
          float tau = 0.0; vec3 lp = p;
          for (int j = 0; j < 5; j++) { lp += uSunDir * ls; tau += density(lp, true, lodL) * ls; }
          float beer = exp(-tau), multi = 0.5 * exp(-tau * 0.3) + 0.28 * exp(-tau * 0.08);
          float h = (p.y - uCloud.x) / (uCloud.y - uCloud.x);
          vec3 L = uSunCol * (beer * ph * 0.85 + multi * 0.3) + mix(uCloudAmbLo, uCloudAmbHi, h);
          float a = 1.0 - exp(-dn * dt);
          L = mix(L, skyc, 1.0 - exp(-t * uCloudFog));
          acc += trans * a * L; trans *= 1.0 - a;
          if (trans < 0.015) { trans = 0.0; break; }
        }
        t += dt;
      }
      float far = 1.0 - smoothstep(0.6, 1.0, (t1 - t0) / RANGE);
      gl_FragColor = vec4(acc * far, (1.0 - trans) * far);
    }`;
  W.clouds = function (env, o) {
    o = o || {};
    const uniforms = {
      tDepth: { value: null }, tNoise3: { value: SH.tex.noise3 },
      uCamPos: { value: new THREE.Vector3() }, uCamR: { value: new THREE.Vector3() }, uCamU: { value: new THREE.Vector3() }, uCamF: { value: new THREE.Vector3() },
      uNearFar: U.uNearFar, uSteps: { value: 32 },
      uCloud: { value: new THREE.Vector4(o.base || 1500, o.top || 3200, 0.45, o.density || 0.012) }, uCloudScale: { value: 1 / (o.scale || 5200) },
      uCloudOff: { value: new THREE.Vector3() }, uCloudFog: { value: o.fog ?? 0.00003 }, uRelief: { value: o.relief || 0 },
      uCloudAmbLo: { value: new THREE.Color() }, uCloudAmbHi: { value: new THREE.Color() }, uCloudLit: { value: new THREE.Color(1, 1, 1) }
    };
    const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: QUAD_VS, fragmentShader: CLOUD_FS, depthTest: false, depthWrite: false });
    const wind = o.wind || [0.004, 0.0025];
    const c = {
      uniforms, mat,
      setAtmo(a) {
        uniforms.uCloud.value.z = o.cover ?? a.cover;
        const hi = U.uAmbSky.value, lo = U.uAmbGround.value, b = o.bright || 1, sun = U.uSunCol.value, lum = (hi.r + hi.g + hi.b) / 3;
        const hi2 = new THREE.Color(lum, lum, lum).lerp(hi, 0.55).multiplyScalar(1.25 * b).add(sun.clone().multiplyScalar(0.05 * b));
        const lo2 = lo.clone().lerp(hi, 0.6).multiplyScalar(0.8 * b).add(sun.clone().multiplyScalar(0.03 * b));
        uniforms.uCloudAmbHi.value.copy(hi2);
        uniforms.uCloudAmbLo.value.copy(lo2);
        uniforms.uCloudLit.value.copy(sun).multiplyScalar(0.3).add(hi2.clone().multiplyScalar(0.7));
      },
      render(engine, cam) {
        uniforms.tDepth.value = engine.rtScene.depthTexture; uniforms.uSteps.value = engine.q.cloud;
        const e = cam.matrixWorld.elements, th = Math.tan(cam.fov * Math.PI / 360);
        uniforms.uCamPos.value.copy(cam.position);
        uniforms.uCamR.value.set(e[0], e[1], e[2]).multiplyScalar(th * cam.aspect);
        uniforms.uCamU.value.set(e[4], e[5], e[6]).multiplyScalar(th);
        uniforms.uCamF.value.set(-e[8], -e[9], -e[10]);
        engine.pass(mat, engine.rtCloud);
      },
      dispose() { mat.dispose(); }
    };
    env.inst.clouds = c;
    env.onUpdate(t => { uniforms.uCloudOff.value.set(wind[0] * t, 0, wind[1] * t); });
    return c;
  };

  /* ================= terrain ================= */
  const TERR_VS = `attribute vec3 aCol; attribute vec4 aMisc; attribute float aExt;
    varying vec3 vW, vN, vCol; varying vec4 vMisc; varying float vExt;
    void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vN = normal; vCol = aCol; vMisc = aMisc; vExt = aExt; gl_Position = projectionMatrix * viewMatrix * wp; }`;
  const TERR_FS = G.head + G.noise + G.atmo + `
    varying vec3 vW, vN, vCol; varying vec4 vMisc; varying float vExt;
    uniform vec4 uSurf, uSurf2; uniform float uTerrSpec; uniform sampler2D tRockD, tRockN, tGndD, tGndN; uniform vec4 uPbr; uniform vec2 uTexMean; uniform sampler2D tSat; uniform vec4 uSat, uSatC; uniform float uRockSat, uSatK;
    void main(){
      if (uClip.x > 0.5 && vW.y < uClip.y) discard;
      vec3 V = cameraPosition - vW; float dist = length(V);
      vec3 N = normalize(vN);
      float rock = vMisc.z, snow = vMisc.w, sc = uSurf.z;
      float fade = 1.0 / (1.0 + dist * 0.0011);
      vec2 p = vW.xz;
      float e = max(0.04, 0.3 / sc);
      float n0 = fbm2(p * sc), nx = fbm2((p + vec2(e, 0.0)) * sc), nz = fbm2((p + vec2(0.0, e)) * sc);
      vec3 dn = vec3(n0 - nx, 0.0, n0 - nz) / e * uSurf.w;
      float n1 = vnoise(p * sc * 11.0 + 3.7);
      float n2 = vnoise(p * sc * 47.0 + 1.3);
      vec3 alb = vCol * (0.74 + 0.4 * n0 + 0.2 * (n1 - 0.5) + 0.1 * (n2 - 0.5));
      /* vegetated ground: mottled canopy texture so hills read as forest rather than flat green */
      float veg = smoothstep(0.015, 0.11, vCol.g - max(vCol.r, vCol.b)) * (1.0 - rock) * (1.0 - snow) * (1.0 - vExt);
      if (veg > 0.01) {
        float c1 = vnoise(p * 0.085 + 2.3), c2 = vnoise(p * 0.21 + 9.1), c3 = vnoise(p * 0.53 + 4.7);
        float cn = c1 * 0.5 + c2 * 0.32 + c3 * 0.18, cf = 1.0 / (1.0 + dist * 0.004);
        alb *= mix(1.0, 0.58 + 0.76 * cn, veg * mix(0.5, 0.9, cf));
        dn += vec3(c1 - c2, 0.0, c2 - c3) * 0.7 * veg * cf;
      }
      /* steep faces: exposed rock with strata bands and vertical weathering streaks */
      float steep = smoothstep(0.82, 0.5, N.y) * (1.0 - vExt) * (1.0 - snow * 0.55) * (1.0 - 0.7 * step(0.001, uSurf.x));
      if (steep > 0.01) {
        float lum = dot(vCol, vec3(0.3, 0.55, 0.15));
        vec3 rk = mix(vec3(lum), vCol, mix(0.68, 0.85, rock)) * vec3(0.92, 0.89, 0.86);
        float sr = vnoise(vec2(vW.y * 0.23 + n0 * 1.6, dot(p, vec2(0.012, 0.008))));
        float sv = vnoise(vec2(dot(p, vec2(0.71, 0.7)) * 0.13, vW.y * 0.02));
        float cf = 1.0 / (1.0 + dist * 0.0045);
        rk *= mix(0.86, 0.74 + 0.3 * sr + 0.12 * (sv - 0.5), cf);
        alb = mix(alb, rk, steep * 0.8);
        dn += vec3(sv - 0.5, (sr - 0.5) * 0.7, sv - 0.5) * 0.6 * steep * cf;
      }
      /* paving: running-bond stone slabs */
      if (vExt > 0.01) {
        float pf = vExt / (1.0 + dist * 0.012);
        vec2 q = p / vec2(0.92, 0.46); q.x += floor(q.y) * 0.5;
        vec2 id = floor(q), f = fract(q);
        float m = smoothstep(0.0, 0.04, f.x) * smoothstep(1.0, 0.96, f.x) * smoothstep(0.0, 0.08, f.y) * smoothstep(1.0, 0.92, f.y);
        float tone = 0.74 + 0.5 * hash12(id + 7.0);
        alb *= mix(1.0, mix(0.42, tone, m), pf);
        dn += vec3(f.x < 0.5 ? 1.0 : -1.0, 0.0, f.y < 0.5 ? 1.0 : -1.0) * (1.0 - m) * 0.5 * pf;
      }
      if (uSurf.y > 0.0) {
        float st = smoothstep(0.2, 0.8, vnoise(vec2(vW.y * 0.07 + n0 * 3.0, 0.5)) * 0.6 + vnoise(vec2(vW.y * 0.16, dot(p, vec2(0.003, 0.004)))) * 0.4);
        alb *= mix(1.0, 0.66 + 0.6 * st, uSurf.y * rock / (1.0 + dist * 0.0016));
      }
      if (uSurf.x > 0.0) {
        float rp = sin(dot(p, vec2(0.8, 0.6)) * 3.2 + n0 * 16.0);
        alb *= 1.0 + uSurf.x * 0.09 * rp * fade * fade;
        dn += vec3(0.8, 0.0, 0.6) * cos(dot(p, vec2(0.8, 0.6)) * 3.2 + n0 * 16.0) * uSurf.x * 0.24 * fade * fade;
      }
      if (snow > 0.01) alb *= 1.0 + snow * 0.25 * (n1 - 0.3);
      /* mid-range relief: three octaves of world-space bumps, each one fading out before it can alias */
      vec3 dnF = vec3(0.0);
      {
        float fp = dist * uPx;
        float a1 = clamp(1.0 - fp * 0.32, 0.0, 1.0), a2 = clamp(1.0 - fp * 1.2, 0.0, 1.0), a3 = clamp(1.0 - fp * 4.5, 0.0, 1.0);
        float m1 = vnoise(p * 0.045), m2 = vnoise(p * 0.17 + 5.1), m3 = vnoise(p * 0.65 + 1.9);
        vec3 d2 = vec3(m1 - vnoise((p + vec2(2.2, 0.0)) * 0.045), 0.0, m1 - vnoise((p + vec2(0.0, 2.2)) * 0.045)) * (2.6 / 2.2) * a1
                + vec3(m2 - vnoise((p + vec2(0.6, 0.0)) * 0.17 + 5.1), 0.0, m2 - vnoise((p + vec2(0.0, 0.6)) * 0.17 + 5.1)) * (0.9 / 0.6) * a2
                + vec3(m3 - vnoise((p + vec2(0.16, 0.0)) * 0.65 + 1.9), 0.0, m3 - vnoise((p + vec2(0.0, 0.16)) * 0.65 + 1.9)) * (0.3 / 0.16) * a3;
        float k2 = (1.0 - 0.65 * step(0.001, vExt)) * (1.0 - 0.5 * snow);
        /* far-range relief: ridges and gullies of 90-240 m, so distant slopes keep crisp light-and-shadow structure */
        float a0 = clamp(1.0 - fp * 0.05, 0.0, 1.0), a00 = clamp(1.0 - fp * 0.018, 0.0, 1.0), kf = k2 * (1.0 - 0.8 * vExt);
        if (kf > 0.0) {
          float m0 = vnoise(p * 0.011 + 2.7), m00 = vnoise(p * 0.0042 + 8.3);
          dnF += (vec3(m0 - vnoise((p + vec2(5.0, 0.0)) * 0.011 + 2.7), 0.0, m0 - vnoise((p + vec2(0.0, 5.0)) * 0.011 + 2.7)) * (6.0 / 5.0) * a0
                + vec3(m00 - vnoise((p + vec2(12.0, 0.0)) * 0.0042 + 8.3), 0.0, m00 - vnoise((p + vec2(0.0, 12.0)) * 0.0042 + 8.3)) * (9.0 / 12.0) * a00) * kf * 1.1;
          float gul = 1.0 - smoothstep(0.0, 0.22, abs(m0 - 0.5) * 2.0);
          alb *= 1.0 + ((m0 - 0.5) * 0.26 * a0 + (m00 - 0.5) * 0.18 * a00 - gul * 0.1 * a0) * kf;
        }
        dn += d2 * k2;
        alb *= 1.0 + ((m1 - 0.5) * 0.16 * a1 + (m2 - 0.5) * 0.12 * a2 + (m3 - 0.5) * 0.08 * a3) * k2;
        /* close-range grain: two more octaves that only exist while a pixel is smaller than the feature */
        float a4 = clamp(1.0 - fp * 11.0, 0.0, 1.0), a5 = clamp(1.0 - fp * 34.0, 0.0, 1.0);
        if (a4 > 0.0) {
          float m4 = vnoise(p * 2.6 + 7.3);
          dn += vec3(m4 - vnoise(p * 2.6 + vec2(0.06, 0.0) + 7.3), 0.0, m4 - vnoise(p * 2.6 + vec2(0.0, 0.06) + 7.3)) * (0.045 / 0.06) * a4 * k2;
          alb *= 1.0 + (m4 - 0.5) * 0.22 * a4 * k2;
          if (a5 > 0.0) {
            float m5 = vnoise(p * 9.5 + 2.9);
            dn += vec3(m5 - vnoise(p * 9.5 + vec2(0.02, 0.0) + 2.9), 0.0, m5 - vnoise(p * 9.5 + vec2(0.0, 0.02) + 2.9)) * (0.012 / 0.02) * a5 * k2;
            alb *= 1.0 + (m5 - 0.5) * 0.18 * a5 * k2;
          }
        }
      }
      /* wetness: rain darkening plus a glossy band along the water line */
      float flat_ = smoothstep(0.55, 0.95, N.y);
      float shore = smoothstep(uWaterY + 1.1, uWaterY + 0.05, vW.y) * step(-1e5, uWaterY);
      alb *= 1.0 - 0.3 * uWet - 0.3 * shore;
      vec3 satDet = vec3(1.0);
      if (uPbr.x > 0.5) {
        /* photo-scanned detail: triplanar rock on steep faces, tiled ground on flats, two scales each so the repeat never shows */
        float near = 1.0 / (1.0 + dist * 0.0035);
        vec3 bw = pow(abs(N), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        float rs2 = uPbr.y * 0.19;
        vec3 rd = texture2D(tRockD, vW.zy * uPbr.y).rgb * bw.x + texture2D(tRockD, vW.xz * uPbr.y).rgb * bw.y + texture2D(tRockD, vW.xy * uPbr.y).rgb * bw.z;
        rd = mix(rd, texture2D(tRockD, vW.zy * rs2 + 0.31).rgb * bw.x + texture2D(tRockD, vW.xz * rs2 + 0.31).rgb * bw.y + texture2D(tRockD, vW.xy * rs2 + 0.31).rgb * bw.z, 0.4);
        vec3 nx = texture2D(tRockN, vW.zy * uPbr.y).xyz * 2.0 - 1.0, ny = texture2D(tRockN, vW.xz * uPbr.y).xyz * 2.0 - 1.0, nz = texture2D(tRockN, vW.xy * uPbr.y).xyz * 2.0 - 1.0;
        vec3 rn = bw.x * vec3(0.0, nx.y, nx.x) + bw.y * vec3(ny.x, 0.0, ny.y) + bw.z * vec3(nz.x, nz.y, 0.0);
        vec3 gd = mix(texture2D(tGndD, p * uPbr.z).rgb, texture2D(tGndD, p * uPbr.z * 0.21 + 0.47).rgb, 0.45);
        vec3 gn = texture2D(tGndN, p * uPbr.z).xyz * 2.0 - 1.0;
        float rw = clamp(max(rock, steep), 0.0, 1.0) * (1.0 - vExt) * (1.0 - snow * 0.6);
        float gw = (1.0 - rw) * (1.0 - vExt);
        vec3 det = mix(gd / max(uTexMean.y, 0.05), rd / max(uTexMean.x, 0.05), rw);
        /* granite and gneiss scenes keep the scan's grain but not its warm cast */
        det = mix(vec3(dot(det, vec3(0.3, 0.55, 0.15))), det, uRockSat);
        /* a third, much finer octave close to the camera keeps the scans crisp instead of magnified */
        float nf = 1.0 - smoothstep(30.0, 240.0, dist);
        if (nf > 0.0) {
          vec3 g2 = texture2D(tGndD, p * uPbr.z * 4.7 + 0.13).rgb / max(uTexMean.y, 0.05);
          vec3 r2 = texture2D(tRockD, (bw.y > 0.5 ? vW.xz : vW.zy) * uPbr.y * 3.9 + 0.21).rgb / max(uTexMean.x, 0.05);
          det *= mix(vec3(1.0), clamp(mix(g2, r2, rw), 0.55, 1.8), nf * 0.6);
        }
        det = mix(vec3(1.0), det, 1.45);
        alb *= mix(vec3(1.0), clamp(det, 0.22, 2.4), 0.92 * mix(gw, 1.0, rw));
        satDet = clamp(det, 0.22, 2.4);
        dn += (vec3(gn.x, 0.0, gn.y) * gw + rn * rw) * uPbr.w * 2.3 * mix(1.0 / (1.0 + dist * 0.0009), 1.0, near);
      }
      if (uSat.w > 0.5) {
        /* real land cover (Sentinel-2 cloudless) wherever the real elevation shapes the land; the scans still supply the fine detail */
        vec2 satUv = (vW.xz - uSat.xy) * uSat.z + 0.5;
        float satR = length(vW.xz - uSatC.xy) * uSatC.z;
        if (satUv.x > 0.004 && satUv.x < 0.996 && satUv.y > 0.004 && satUv.y < 0.996 && satR > 0.24) {
          vec3 satC = texture2D(tSat, satUv).rgb; satC = satC * satC * (0.6 + 0.4 * satC);
          float satL = dot(satC, vec3(0.3, 0.55, 0.15));
          float satWet = smoothstep(0.015, 0.05, satC.b - max(satC.r, satC.g * 0.9)) * (1.0 - smoothstep(0.10, 0.22, satL));
          float satW = smoothstep(0.24, 0.6, satR) * smoothstep(70.0, 380.0, dist) * (1.0 - satWet) * 0.9 * uSatK;
          alb = mix(alb, alb * 0.25 + satC * 1.15 * mix(vec3(1.0), satDet, 0.45), satW);
        }
      }
      N = normalize(N + dn * fade + dnF);
      float sh = min(vMisc.x, shadowAt(vW, N));
      float sp = snow * 0.14 * step(0.6, n1);
      float spec = uTerrSpec + sp + (0.3 * uWet + 0.55 * shore) * flat_ * (0.6 + 0.4 * n1);
      vec3 col = lit(alb, N, vW, sh, vMisc.y, mix(mix(0.92, 0.38, max(uWet, shore)), 0.6, step(0.001, sp)), spec);
      /* flooded rice terraces: every tread becomes a mirror of the sky */
      if (uSurf2.x > 0.5) {
        float st = uSurf2.y, d = ceil(vW.y / st - 0.02) * st - vW.y;
        float zone = smoothstep(26.0, 40.0, vW.y) * smoothstep(520.0, 460.0, vW.y);
        float tread = (1.0 - smoothstep(0.78, 0.9, d / st)) * zone;
        vec3 Rv = reflect(-normalize(V), normalize(vec3((vnoise(p * 0.9 + uTime * 0.25) - 0.5) * 0.05, 1.0, (vnoise(p * 2.3 - uTime * 0.2) - 0.5) * 0.05)));
        Rv.y = abs(Rv.y);
        vec3 mir = skyColor(Rv) * 0.84 + uSunCol * pow(max(dot(Rv, uSunDir), 0.0), 240.0) * 1.4;
        col = mix(col, mir, tread);
      }
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
    }`;
  W.terrain = function* (env, o) {
    const q = env.q, res = Math.min(o.res || q.res, q.res), N = res + 1, size = o.size || 10000, half = size / 2, cell = size / res;
    const cx = o.center ? o.center[0] : 0, cz = o.center ? o.center[1] : 0;
    /* real elevation data (AWS Terrain Tiles) shapes the outer half of the terrain, the hand-built composition keeps the centre */
    const id = env.def && env.def.id, dem = SH.dem && SH.dem[id], pc = SH.pbr ? SH.pbr.get(id) : null;
    const hm = new Float32Array(N * N), hf0 = o.height, segs = [];
    if (dem && env.def && env.def.path) for (let i = 0; i + 1 < env.def.path.length; i++) { const a = env.def.path[i], b = env.def.path[i + 1], dx = b[0] - a[0], dz = b[2] - a[2]; segs.push([a[0], a[2], dx, dz, 1 / (dx * dx + dz * dz || 1)]); }
    /* real elevation shapes everything outside the hand-built core; the camera corridor keeps the designed heights so the fly-through never clips into a hill */
    const hf = dem ? (x, z) => {
      const h = hf0(x, z), r = Math.hypot(x - cx, z - cz) / half; if (r < 0.2) return h;
      let w = SH.sstep(0.2, 0.62, r);
      if (segs.length) {
        let d2 = 1e12;
        for (const s of segs) { let t = ((x - s[0]) * s[2] + (z - s[1]) * s[3]) * s[4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = x - s[0] - s[2] * t, ez = z - s[1] - s[3] * t; d2 = Math.min(d2, ex * ex + ez * ez); }
        w *= SH.sstep(70, 260, Math.sqrt(d2));
      }
      /* lake scenes: real hills must not rise out of the hand-built water body */
      if (pc && pc.lake) w *= SH.sstep(-1, 50, h);
      if (w <= 0) return h;
      return h + w * Math.max(-60, Math.min(900, SH.demAt(id, x, z))) * pc.k;
    } : hf0;
    for (let j = 0; j < N; j++) {
      const z = cz - half + j * cell;
      for (let i = 0; i < N; i++) {
        /* 2x2 supersampling: the grid is coarse, so raw point samples of the height function alias into needle peaks */
        const x = cx - half + i * cell, q4 = cell * 0.25;
        hm[j * N + i] = 0.25 * (hf(x - q4, z - q4) + hf(x + q4, z - q4) + hf(x - q4, z + q4) + hf(x + q4, z + q4));
      }
      if ((j & 7) === 7) yield;
    }
    /* one binomial pass removes the single-cell needles a coarse grid cannot represent */
    {
      const t = new Float32Array(N * N);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = hm[j * N + Math.max(i - 1, 0)], b = hm[j * N + i], c = hm[j * N + Math.min(i + 1, res)]; t[j * N + i] = 0.25 * a + 0.5 * b + 0.25 * c; }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = t[Math.max(j - 1, 0) * N + i], b = t[j * N + i], c = t[Math.min(j + 1, res) * N + i]; hm[j * N + i] = 0.25 * a + 0.5 * b + 0.25 * c; }
    }
    const H = (x, z) => {
      let fx = (x - cx + half) / cell, fz = (z - cz + half) / cell;
      fx = fx < 0 ? 0 : fx > res - 1e-4 ? res - 1e-4 : fx; fz = fz < 0 ? 0 : fz > res - 1e-4 ? res - 1e-4 : fz;
      const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i;
      return (hm[k] * (1 - u) + hm[k + 1] * u) * (1 - v) + (hm[k + N] * (1 - u) + hm[k + N + 1] * u) * v;
    };
    env.heightAt = H; env.terrain = { size, cx, cz, cell };
    env.inside = (x, z, m) => Math.abs(x - cx) < half - m && Math.abs(z - cz) < half - m;
    /* ambient occlusion from height concavity */
    const bl = new Float32Array(hm), tmp = new Float32Array(N * N), R = 4;
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let k = -R; k <= R; k++) { const ii = i + k < 0 ? 0 : i + k > res ? res : i + k; s += bl[j * N + ii]; } tmp[j * N + i] = s / (2 * R + 1); }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let k = -R; k <= R; k++) { const jj = j + k < 0 ? 0 : j + k > res ? res : j + k; s += tmp[jj * N + i]; } bl[j * N + i] = s / (2 * R + 1); }
    }
    yield;
    const ao = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) ao[i] = SH.clamp(1 - Math.max(bl[i] - hm[i], 0) * 0.006, 0.38, 1);
    /* baked soft sun shadow across the whole heightfield */
    const sun = o.sun, hl = Math.hypot(sun.x, sun.z) || 1e-6, dx = sun.x / hl, dz = sun.z / hl, dy = sun.y / hl;
    const steps = o.shadowSteps || 48, maxT = size * 1.1, shd = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const h0 = hm[j * N + i]; let s = 1;
        for (let k = 1; k <= steps; k++) {
          const t = maxT * Math.pow(k / steps, 1.7) + cell * 0.5;
          const x = cx - half + (i + dx * t / cell) * cell, z = cz - half + (j + dz * t / cell) * cell;
          if (x < cx - half || z < cz - half || x > cx + half || z > cz + half) break;
          const c = h0 + dy * t - H(x, z);
          const v = c * 10 / t; if (v <= 0) { s = 0; break; } if (v < s) s = v;
        }
        shd[j * N + i] = s;
      }
      if ((j & 7) === 7) yield;
    }
    const samp = (arr, x, z) => { let fx = (x - cx + half) / cell, fz = (z - cz + half) / cell; fx = fx < 0 ? 0 : fx > res - 1e-4 ? res - 1e-4 : fx; fz = fz < 0 ? 0 : fz > res - 1e-4 ? res - 1e-4 : fz; const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i; return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + N] * (1 - u) + arr[k + N + 1] * u) * v; };
    env.shadeAt = (x, z) => samp(shd, x, z);
    /* render mesh: density concentrated toward the centre */
    const M = Math.min(o.mesh || res, res), warp = o.warp ?? 0.55, V = M + 1;
    const pos = new Float32Array(V * V * 3), nor = new Float32Array(V * V * 3), col = new Float32Array(V * V * 3), misc = new Float32Array(V * V * 4), ext = new Float32Array(V * V);
    const out = new Float32Array(6), e = cell * 0.75;
    for (let j = 0; j < V; j++) {
      const b = j / M * 2 - 1, wz = b * (1 - warp) + b * b * b * warp;
      for (let i = 0; i < V; i++) {
        const a = i / M * 2 - 1, wx = a * (1 - warp) + a * a * a * warp;
        const x = cx + wx * half, z = cz + wz * half, h = H(x, z), k = j * V + i;
        pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z;
        let nx = H(x - e, z) - H(x + e, z), nz = H(x, z - e) - H(x, z + e), ny = 2 * e; const l = Math.hypot(nx, ny, nz);
        nx /= l; ny /= l; nz /= l;
        nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
        if (o.paint) o.paint(x, z, h, 1 - ny, nx, ny, nz, out);
        else { out[0] = 0.2; out[1] = 0.25; out[2] = 0.15; out[3] = 0; out[4] = 0; out[5] = 0; }
        col[k * 3] = out[0]; col[k * 3 + 1] = out[1]; col[k * 3 + 2] = out[2];
        const g = 0;
        misc[k * 4] = samp(shd, x, z); misc[k * 4 + 1] = samp(ao, x, z); misc[k * 4 + 2] = out[3]; misc[k * 4 + 3] = out[4]; ext[k] = out[5] || 0;
      }
      if ((j & 7) === 7) yield;
    }
    const idx = new Uint32Array(M * M * 6); let t = 0;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const k = j * V + i; idx[t++] = k; idx[t++] = k + V; idx[t++] = k + 1; idx[t++] = k + 1; idx[t++] = k + V; idx[t++] = k + V + 1; }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); geo.setAttribute('aMisc', new THREE.BufferAttribute(misc, 4)); geo.setAttribute('aExt', new THREE.BufferAttribute(ext, 1));
    geo.setIndex(new THREE.BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    const s = o.surf || [0, 0, 0.02, 1], s2 = o.surf2 || [0, 0, 0, 0];
    const pu = { value: new THREE.Vector4(0, 1, 1, 0) }, tm = { value: new THREE.Vector2(0.5, 0.5) };
    let tr = null, trn = null, tg = null, tgn = null;
    if (pc) {
      let n = 0; const tick = () => { if (++n >= 4) pu.value.x = 1; };
      pu.value.set(0, pc.rs, pc.gs, pc.ns); tm.value.set(SH.pbr.mean(pc.rock), SH.pbr.mean(pc.gnd));
      tr = SH.pbr.load(pc.rock, 'd', tick); trn = SH.pbr.load(pc.rock, 'n', tick); tg = SH.pbr.load(pc.gnd, 'd', tick); tgn = SH.pbr.load(pc.gnd, 'n', tick);
    }
    const sd = SH.sat && SH.sat[id], st = sd && SH.satTex ? SH.satTex(id) : null;
    const su = sd ? new THREE.Vector4(sd.cx, sd.cz, 1 / sd.size, st ? 1 : 0) : new THREE.Vector4(0, 0, 1, 0), suc = new THREE.Vector4(cx, cz, 1 / half, 0);
    const mat = SH.mat(TERR_VS, TERR_FS, { uSurf: { value: new THREE.Vector4(s[0], s[1], s[2], s[3]) }, uSurf2: { value: new THREE.Vector4(s2[0], s2[1], s2[2], s2[3]) }, uTerrSpec: { value: o.spec || 0 }, tRockD: { value: tr }, tRockN: { value: trn }, tGndD: { value: tg }, tGndN: { value: tgn }, uPbr: pu, uTexMean: tm, uRockSat: { value: pc && pc.sat != null ? pc.sat : 1 }, uSatK: { value: pc && pc.satW != null ? pc.satW : 1 }, tSat: { value: st }, uSat: { value: su }, uSatC: { value: suc } });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false;
    env.add(mesh, 0); mesh.layers.enable(4);
    env.terrainMesh = mesh;
    return mesh;
  };

  /* ================= water ================= */
  const WATER_VS = `varying vec3 vW; varying float vZ;
    void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vec4 mv = viewMatrix * wp; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const WATER_FS = G.head + G.noise + G.atmo + `
    varying vec3 vW; varying float vZ;
    uniform sampler2D tNormal, tRefl, tScene, tSceneDepth;
    uniform mat4 uReflMatrix; uniform float uReflOn, uFoam, uGlint;
    uniform vec3 uWaterCol, uAbsorb; uniform vec4 uWave;
    uniform vec4 uScreen; uniform vec2 uNearFar;
    float lz(float d){ return uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x)); }
    vec2 ripple(vec2 p, float t){
      vec2 i = floor(p), f = fract(p); vec2 acc = vec2(0.0);
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 o = vec2(float(x), float(y)); vec2 h = hash22(i + o);
        float ph = fract(t * (0.55 + h.x * 0.5) + h.y * 7.0);
        vec2 d = o + h - f; float r = length(d), rr = ph * 0.85;
        float ring = sin((r - rr) * 42.0) * smoothstep(0.1, 0.0, abs(r - rr)) * (1.0 - ph) * (1.0 - ph);
        acc += d / max(r, 1e-3) * ring;
      }
      return acc;
    }
    void main(){
      vec3 V = cameraPosition - vW; float dist = length(V); V /= dist;
      vec2 flow = vec2(cos(uWave.w), sin(uWave.w)) * uTime * uWave.z;
      vec2 p = vW.xz * uWave.x;
      vec3 a = texture2D(tNormal, p + flow).xyz * 2.0 - 1.0;
      vec3 b = texture2D(tNormal, p * 2.9 + flow * 1.7 + vec2(0.37, 0.11)).xyz * 2.0 - 1.0;
      vec3 c = texture2D(tNormal, p * 8.3 - flow * 2.3 + vec2(0.71, 0.53)).xyz * 2.0 - 1.0;
      vec2 nxy = a.xy + b.xy * 0.6 + c.xy * 0.4;
      if (uRain > 0.01) nxy += (ripple(vW.xz * 1.15, uTime) * 0.55 + ripple(vW.xz * 0.47 + 3.1, uTime * 0.83) * 0.45) * uRain;
      float calm = 1.0 / (1.0 + dist * 0.0016);
      float k = uWave.y * (0.3 + 0.7 * calm);
      vec3 N = normalize(vec3(nxy.x * k, 1.0, nxy.y * k));
      float fres = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
      vec2 suv = gl_FragCoord.xy * uScreen.zw;
      vec3 R = reflect(-V, N); R.y = abs(R.y);
      vec3 refl = skyColor(R);
      if (uReflOn > 0.5) {
        vec4 rc = uReflMatrix * vec4(vW, 1.0);
        vec2 ruv = rc.xy / rc.w + N.xz * (0.0012 + 1.2 / dist) * 1.1;
        refl = texture2D(tRefl, clamp(ruv, 0.002, 0.998)).rgb;
      }
      float sceneZ = lz(texture2D(tSceneDepth, suv).x);
      float thick = max(sceneZ - vZ, 0.0);
      vec2 ruv2 = suv + N.xz * 0.025 * clamp(thick * 0.3, 0.0, 1.0);
      float z2 = lz(texture2D(tSceneDepth, ruv2).x);
      if (z2 < vZ) { ruv2 = suv; z2 = sceneZ; }
      float th = max(z2 - vZ, 0.0);
      vec3 under = texture2D(tScene, ruv2).rgb;
      vec3 tr = exp(-th * uAbsorb);
      vec3 body = under * tr + uWaterCol * (uAmbSky * 1.3 + uSunCol * 0.22) * (1.0 - tr);
      vec3 col = mix(body, refl, fres);
      vec3 Hh = normalize(V + uSunDir);
      float nh = max(dot(N, Hh), 0.0);
      col += uSunCol * (pow(nh, 1100.0) * 22.0 + pow(nh, 120.0) * 0.35) * uGlint * shadowAt(vW, vec3(0.0, 1.0, 0.0));
      if (uFoam > 0.0) {
        float f = smoothstep(1.6, 0.0, thick);
        float fn = texture2D(tNormal, p * 3.0 + flow).a;
        col = mix(col, (uAmbSky * 1.6 + uSunCol * 0.4), f * smoothstep(0.3, 0.8, fn + f * 0.55) * uFoam);
      }
      col = applyFog(col, vW);
      gl_FragColor = vec4(col, 1.0);
    }`;
  W.water = function (env, o) {
    o = o || {};
    const level = o.level ?? 0, size = o.size || 140000;
    const geo = new THREE.PlaneGeometry(size, o.sizeZ || size, 1, 1); geo.rotateX(-Math.PI / 2);
    const ab = o.absorb || [0.32, 0.09, 0.07], first = env.inst.water, own = !first || o.refl === true;
    const uniforms = {
      tNormal: { value: SH.tex.waterN }, tRefl: { value: null }, tScene: { value: null }, uReflMatrix: { value: new THREE.Matrix4() }, uReflOn: { value: 1 },
      uWaterCol: { value: SH.c(o.color || '#1b4a4c') }, uAbsorb: { value: new THREE.Vector3(ab[0], ab[1], ab[2]) },
      uWave: { value: new THREE.Vector4(o.scale || 1 / 38, o.chop || 0.16, o.flow || 0.012, o.angle || 0) }, uFoam: { value: o.foam || 0 }, uGlint: { value: o.glint ?? 1 }
    };
    /* a scene may hold several water planes: extra ones share the scene buffers of the first and reflect the sky only; a later plane flagged refl takes the mirror pass over, so the water the camera looks at gets the real reflection */
    if (first && own) { const o1 = first.uniforms; o1.uReflOn = { value: 0 }; o1.tScene = uniforms.tScene; uniforms.tRefl = o1.tRefl; uniforms.uReflMatrix = o1.uReflMatrix; first.level = level; first.uniforms = uniforms; }
    else if (first) { uniforms.tScene = first.uniforms.tScene; uniforms.tSceneDepth = U.tSceneDepth; uniforms.tRefl = first.uniforms.tRefl; uniforms.uReflMatrix = first.uniforms.uReflMatrix; uniforms.uReflOn = { value: 0 }; }
    const mat = SH.mat(WATER_VS, WATER_FS, uniforms);
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(o.cx || 0, level, o.cz || 0); mesh.frustumCulled = false;
    if (first && own) first.mesh = mesh;
    env.add(mesh, 1);
    env.waterLevel = first ? env.waterLevel : level;
    if (!first) env.inst.water = { level, uniforms, mesh, dispose() { geo.dispose(); mat.dispose(); } };
    env.onEnter(() => { if (!first) uniforms.tRefl.value = env.inst.engine.rtRefl.texture; });
    return mesh;
  };

  /* ================= waterfall sheet ================= */
  const FALL_VS = `varying vec2 vUv; varying float vZ; varying vec3 vW, vN;
    void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; vN = normal; vec4 mv = viewMatrix * wp; vZ = -mv.z; gl_Position = projectionMatrix * mv; }`;
  const FALL_FS = G.head + G.noise + G.atmo + `uniform sampler2D tSceneDepth; uniform vec4 uScreen; uniform vec2 uNearFar;
    uniform float uOpacity, uFlow, uRepeat, uWidth; uniform vec3 uColor, uFoam;
    varying vec2 vUv; varying float vZ; varying vec3 vW, vN;
    void main(){
      float d = texture2D(tSceneDepth, gl_FragCoord.xy * uScreen.zw).x;
      float z = uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x));
      float sd = smoothstep(0.0, uWidth, z - vZ);
      vec2 p = vec2(vUv.x * uRepeat, vUv.y * 2.4 - uTime * uFlow);
      float n = fbm2(p * vec2(5.0, 1.1)) * 0.6 + fbm2(p * vec2(15.0, 2.4) + 3.0) * 0.4;
      float streak = smoothstep(0.3, 0.78, n);
      /* slow lateral variation: thick jets and thin veils */
      float veil = 0.5 + 0.5 * smoothstep(0.25, 0.75, fbm2(vec2(vUv.x * uRepeat * 1.3 + 7.0, vUv.y * 0.35 - uTime * uFlow * 0.12)));
      /* ragged sides: the left and right margins wander with a slow noise so the sheet never reads as a rectangle */
      float ragL = fbm2(vec2(vUv.x * uRepeat * 0.7 + 11.0, vUv.y * 2.2 - uTime * uFlow * 0.22)), ragR = fbm2(vec2(vUv.x * uRepeat * 0.7 + 23.0, vUv.y * 2.2 - uTime * uFlow * 0.22));
      float edge = smoothstep(0.0, 0.07, vUv.x * (0.45 + 1.1 * ragL)) * smoothstep(0.0, 0.07, (1.0 - vUv.x) * (0.45 + 1.1 * ragR));
      /* the curtain splits into heavy jets and thin veils that let the rock behind show through */
      float gap = smoothstep(0.3, 0.54, fbm2(vec2(vUv.x * uRepeat * 0.9 + 3.0, vUv.y * 0.3 - uTime * uFlow * 0.06)));
      float foam = smoothstep(0.72, 1.0, vUv.y) + smoothstep(0.1, 0.0, vUv.y) * 0.7;
      vec3 N = normalize(vN); if (dot(N, cameraPosition - vW) < 0.0) N = -N;
      float sh = shadowAt(vW, N), nl = max(dot(N, uSunDir), 0.0);
      vec3 light = uAmbSky * 0.95 + uSunCol * (0.1 + 0.5 * nl) * (0.25 + 0.75 * sh);
      vec3 col = mix(uColor, uFoam, clamp(streak * 0.75 + foam, 0.0, 1.0)) * light * (0.7 + 0.5 * veil);
      float a = (0.34 + 0.66 * streak) * veil * edge * sd * uOpacity * mix(0.3, 1.0, gap);
      if (a < 0.004) discard;
      gl_FragColor = vec4(col, a);
    }`;
  /* a falling sheet between a top edge (a-b at height top) and a bottom edge, running `run` horizontally along (dx,dz) */
  W.fall = function (env, o) {
    const a = o.a, b = o.b, top = o.top, bottom = o.bottom, run = o.run ?? 6, n = o.seg || 14, pos = [], uv = [], idx = [];
    const dl = Math.hypot(o.dx || 1, o.dz || 0) || 1, ux = (o.dx || 1) / dl, uz = (o.dz || 0) / dl, wide = o.wide ?? 1.12, drop = top - bottom;
    const cols = o.cols || 28, rnd = SH.mulberry(Math.abs(a[0] * 13 + a[1] * 7 + top * 3) | 0), jit = [];
    for (let i = 0; i <= cols; i++) jit.push([rnd() * 2 - 1, rnd() * 2 - 1]);
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < cols; i++) { jit[i][0] = (jit[i - 1][0] + jit[i][0] * 2 + jit[i + 1][0]) / 4; jit[i][1] = (jit[i - 1][1] + jit[i][1] * 2 + jit[i + 1][1]) / 4; }
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      for (let i = 0; i <= cols; i++) {
        const s = i / cols, k = 1 + (wide - 1) * t, jt = jit[i], lip = top + drop * 0.035 * jt[0], off = run * t * (1 + 0.45 * jt[1]);
        pos.push(a[0] + (b[0] - a[0]) * s * k + ux * off, lip - (lip - bottom) * Math.pow(t, 1.7), a[1] + (b[1] - a[1]) * s * k + uz * off); uv.push(s, t);
      }
      if (j < n) for (let i = 0; i < cols; i++) { const p = j * (cols + 1) + i; idx.push(p, p + 1, p + cols + 1, p + 1, p + cols + 2, p + cols + 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    geo.computeVertexNormals();
    const uniforms = { uOpacity: { value: o.opacity ?? 0.92 }, uFlow: { value: o.flow ?? 0.9 }, uRepeat: { value: o.repeat ?? 3 }, uWidth: { value: o.soft ?? 2.5 }, uColor: { value: SH.c(o.color || '#9fb4c0') }, uFoam: { value: SH.c(o.foam || '#f2f6f8') } };
    const mat = SH.mat(FALL_VS, FALL_FS, uniforms, { transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = 4;
    env.add(mesh, 2);
    return mesh;
  };
})();
