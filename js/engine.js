/* 山河 · 中国 — engine: renderer, HDR pipeline, post, scene lifecycle, camera */
(function () {
  'use strict';
  const SH = window.SH, G = SH.G, U = SH.U;
  const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  const QUALITY = {
    low: { scale: 0.85, dpr: 2.0, cloud: 18, cloudDiv: 3, refl: 0, shadow: 1024, flora: 0.45, res: 256 },
    med: { scale: 1.0, dpr: 1.5, cloud: 32, cloudDiv: 2, refl: 0.5, shadow: 2048, flora: 0.8, res: 384 },
    high: { scale: 1.0, dpr: 2.0, cloud: 50, cloudDiv: 2, refl: 0.6, shadow: 4096, flora: 1.0, res: 512 }
  };
  SH.QUALITY = QUALITY;

  /* ---------- atmosphere presets (sRGB hex in, linear HDR out) ---------- */
  const PRESET = {
    dawn: { sun: [110, 4], zenith: '#27457a', horizon: '#d9a98c', horizonSun: '#ffae62', mie: '#ff9c50', sunCol: '#ffb273', sunInt: 5.2, ambSky: '#93a2c2', ambGround: '#75625a', ambInt: 1.5, fog: [0.00018, 0.0035, 0, 0.000012], exposure: 1.1, bloom: 0.07, rays: 0.55, cloud: 0.38 },
    morning: { sun: [120, 22], zenith: '#2a66b8', horizon: '#b4cfe8', horizonSun: '#ffe8c6', mie: '#ffe0b0', sunCol: '#fff0d8', sunInt: 6.2, ambSky: '#a6bcdc', ambGround: '#8a7e6a', ambInt: 1.45, fog: [0.00009, 0.003, 0, 0.000008], exposure: 1.0, bloom: 0.05, rays: 0.3, cloud: 0.42 },
    noon: { sun: [160, 58], zenith: '#1c58b0', horizon: '#a6c6e8', horizonSun: '#dbe8f4', mie: '#ffffff', sunCol: '#fffaf0', sunInt: 7.0, ambSky: '#aec6e6', ambGround: '#948a76', ambInt: 1.55, fog: [0.00006, 0.003, 0, 0.000006], exposure: 0.95, bloom: 0.045, rays: 0.15, cloud: 0.5 },
    afternoon: { sun: [240, 30], zenith: '#2460b4', horizon: '#b8cde2', horizonSun: '#ffe6c0', mie: '#ffdcae', sunCol: '#ffeed2', sunInt: 6.4, ambSky: '#a6bcdc', ambGround: '#8a7e6a', ambInt: 1.45, fog: [0.00009, 0.003, 0, 0.000008], exposure: 1.0, bloom: 0.05, rays: 0.3, cloud: 0.4 },
    dusk: { sun: [265, 3], zenith: '#27386e', horizon: '#e89a6c', horizonSun: '#ff8038', mie: '#ff7230', sunCol: '#ff9550', sunInt: 5.2, ambSky: '#928cb8', ambGround: '#6a504e', ambInt: 1.45, fog: [0.00018, 0.0035, 0, 0.000012], exposure: 1.1, bloom: 0.08, rays: 0.6, cloud: 0.36 },
    night: { sun: [140, 38], zenith: '#070d1f', horizon: '#18223c', horizonSun: '#1c2644', mie: '#1c2c4c', sunCol: '#a9c0ee', sunInt: 0.42, ambSky: '#27375c', ambGround: '#12151f', ambInt: 0.9, fog: [0.00005, 0.003, 0, 0.000004], exposure: 1.5, bloom: 0.14, rays: 0, cloud: 0.2, night: 1, stars: 1 },
    overcast: { sun: [150, 48], zenith: '#8a979b', horizon: '#b4bebc', horizonSun: '#c2c8c4', mie: '#bcc6c2', sunCol: '#dfe6e6', sunInt: 1.4, ambSky: '#a6b2b4', ambGround: '#6a726e', ambInt: 1.5, fog: [0.0006, 0.004, 0, 0.00007], exposure: 1.1, bloom: 0.04, rays: 0, cloud: 0.95, wet: 1 }
  };
  /* build a full atmosphere description: SH.atmo('dawn', { sun:[az,el], fog:[...], ... }) */
  SH.atmo = function (base, o) {
    const p = Object.assign({}, PRESET[base] || PRESET.morning), a = Object.assign(p, o || {});
    const out = {
      sun: a.sun.slice(), night: a.night || 0, stars: a.stars || 0, wet: a.wet || 0, rain: a.rain || 0, snow: a.snow || 0,
      sunInt: a.sunInt, ambInt: a.ambInt, fog: a.fog.slice(), exposure: a.exposure, bloom: a.bloom, rays: a.rays,
      skyGain: a.skyGain ?? (a.night ? 1 : a.ambInt < 0.7 ? 1.7 : 2.3), skyK: a.skyK || 5,
      cover: a.cover ?? a.cloud, grade: a.grade || { contrast: 1.04, sat: 1.08, tint: '#ffffff' },
      wind: a.wind || [0.8, 0.6, 0.3], fade: SH.c(a.fade || '#e9eeee')
    };
    for (const k of ['zenith', 'horizon', 'horizonSun', 'mie', 'sunCol', 'ambSky', 'ambGround']) out[k] = SH.c(a[k]);
    out.grade.tint = SH.c(out.grade.tint);
    return out;
  };

  class Engine {
    constructor(canvas) {
      THREE.ColorManagement.legacyMode = false;
      this.canvas = canvas;
      const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
      if (!r.capabilities.isWebGL2) throw new Error('需要支持 WebGL2 的浏览器');
      r.autoClear = false; r.setPixelRatio(1); r.setClearColor(0x000000, 1);
      this.hdr = r.extensions.has('EXT_color_buffer_float');
      this.type = this.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
      this.quality = 'med'; this.q = QUALITY.med;
      this.time = 0;
      this.fade = 0; this.fadeCol = new THREE.Color(0.012, 0.02, 0.024); this.intro = 1;
      this.drift = true; this.px = 0; this.py = 0;
      this.fovScale = 1;
      this.cssW = window.innerWidth || 1280; this.cssH = window.innerHeight || 720; this.dpr = window.devicePixelRatio || 1;
      this.makeTargets(); this.makePasses();
      this.camera = new THREE.PerspectiveCamera(50, 1, 2, 90000);
      this.mirror = new THREE.PerspectiveCamera();
      this.shadowCam = new THREE.OrthographicCamera();
      this.jobs = []; this.cache = new Map(); this.current = null;
      this._v = new THREE.Vector3(); this._t = new THREE.Vector3(); this._rot = new THREE.Matrix4();
      this.stats = { fps: 60, ms: 16 };
    }

    makeTargets() {
      const T = this.type;
      const mk = (w, h, extra) => new THREE.WebGLRenderTarget(w, h, Object.assign({ minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: T, depthBuffer: false, stencilBuffer: false }, extra || {}));
      const depthTex = () => { const d = new THREE.DepthTexture(2, 2); d.type = THREE.UnsignedIntType; return d; };
      this.rtScene = mk(2, 2, { depthBuffer: true, depthTexture: depthTex() });
      this.rtCopy = mk(2, 2, { depthBuffer: true, depthTexture: depthTex() });
      this.rtFinal = mk(2, 2);
      this.rtRefl = mk(2, 2, { depthBuffer: true });
      this.rtCloud = mk(2, 2);
      this.rtRays = mk(2, 2);
      this.rtLDR = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
      this.bloom = []; for (let i = 0; i < 6; i++) this.bloom.push({ down: mk(2, 2), up: mk(2, 2) });
      const sm = this.q.shadow;
      this.rtShadow = new THREE.WebGLRenderTarget(sm, sm, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, depthTexture: depthTex() });
      const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); black.needsUpdate = true;
      this.black = black;
    }

    makePasses() {
      const mk = (fs, uniforms, opts) => new THREE.ShaderMaterial(Object.assign({ uniforms, vertexShader: QUAD_VS, fragmentShader: fs, depthTest: false, depthWrite: false }, opts || {}));
      this.fsScene = new THREE.Scene();
      this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      this.fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.fsQuad.frustumCulled = false;
      this.fsScene.add(this.fsQuad);

      this.mCopy = mk(`uniform sampler2D tColor, tDepth; varying vec2 vUv;
        void main(){ gl_FragColor = texture2D(tColor, vUv); gl_FragDepth = texture2D(tDepth, vUv).x; }`,
        { tColor: { value: null }, tDepth: { value: null } }, { depthTest: true, depthFunc: THREE.AlwaysDepth, depthWrite: true });

      this.mComp = mk(`uniform sampler2D tScene, tDepth, tCloud; uniform vec2 uCloudRes, uNearFar; uniform mat4 uProjInv; uniform vec4 uAo; varying vec2 vUv;
        float lz(vec2 uv){ float d = texture2D(tDepth, uv).x; return uNearFar.x * uNearFar.y / (uNearFar.y - d * (uNearFar.y - uNearFar.x)); }
        vec3 vpos(vec2 uv, float d){ vec4 c = uProjInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return c.xyz / c.w; }
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
        float ssao(vec2 uv){
          if (uAo.w < 0.01) return 1.0;
          float d = texture2D(tDepth, uv).x; if (d >= 0.99999) return 1.0;
          vec2 px = vec2(dFdx(uv.x), dFdy(uv.y));
          vec3 P = vpos(uv, d);
          vec2 dx = vec2(px.x, 0.0), dy = vec2(0.0, px.y);
          vec3 Pl = vpos(uv - dx, texture2D(tDepth, uv - dx).x), Pr = vpos(uv + dx, texture2D(tDepth, uv + dx).x);
          vec3 Pd = vpos(uv - dy, texture2D(tDepth, uv - dy).x), Pu = vpos(uv + dy, texture2D(tDepth, uv + dy).x);
          vec3 ddx = abs(Pl.z - P.z) < abs(Pr.z - P.z) ? P - Pl : Pr - P;
          vec3 ddy = abs(Pd.z - P.z) < abs(Pu.z - P.z) ? P - Pd : Pu - P;
          vec3 n = normalize(cross(ddx, ddy));
          float rad = uAo.x * uAo.y / max(-P.z, 0.1);            // projected radius in uv units (vertical)
          rad = clamp(rad, 2.0 * px.y, 0.12);
          float a0 = ign(gl_FragCoord.xy) * 6.2832, sum = 0.0;
          const int NS = 10;
          for (int i = 0; i < NS; i++) {
            float fi = (float(i) + 0.5) / float(NS);
            float a = a0 + fi * 6.2832 * 2.6, r = sqrt(fi) * rad;
            vec2 o = vec2(cos(a), sin(a)) * r * vec2(px.y / px.x, 1.0);
            vec2 u2 = uv + o;
            vec3 Q = vpos(u2, texture2D(tDepth, u2).x);
            vec3 v = Q - P; float vv = dot(v, v), vn = dot(v, n);
            float f = max(uAo.x * uAo.x - vv, 0.0);
            sum += f * f * f * max((vn - 0.03 - 0.002 * -P.z) / (vv + 0.0008), 0.0);
          }
          float ao = max(0.0, 1.0 - sum * uAo.z * 5.0 / (pow(uAo.x, 6.0) * float(NS)));
          return ao;
        }
        void main(){
          vec3 col = texture2D(tScene, vUv).rgb;
          col *= ssao(vUv);
          float z = lz(vUv);
          vec2 cp = vUv * uCloudRes - 0.5; vec2 f = fract(cp); vec2 base = (floor(cp) + 0.5) / uCloudRes;
          vec4 sum = vec4(0.0); float ws = 0.0;
          for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
            vec2 o = vec2(float(i), float(j));
            vec2 uvc = base + o / uCloudRes;
            vec4 c = texture2D(tCloud, uvc);
            float zc = lz(uvc);
            float w = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y) / (0.01 + abs(z - zc) / max(z, 1.0) * 30.0) + 1e-5;
            sum += c * w; ws += w;
          }
          vec4 cl = sum / ws;
          gl_FragColor = vec4(col * (1.0 - cl.a) + cl.rgb, 1.0);
        }`, { tScene: { value: null }, tDepth: { value: null }, tCloud: { value: null }, uCloudRes: { value: new THREE.Vector2(2, 2) }, uNearFar: U.uNearFar, uProjInv: { value: new THREE.Matrix4() }, uAo: { value: new THREE.Vector4(2.2, 1, 0.9, 1) } });

      this.mDown = mk(`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst; varying vec2 vUv;
        vec3 s(float x, float y){ return texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb; }
        float lum(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
        void main(){
          vec3 a = s(-2., 2.), b = s(0., 2.), c = s(2., 2.), d = s(-2., 0.), e = s(0., 0.), f = s(2., 0.), g = s(-2., -2.), h = s(0., -2.), i = s(2., -2.);
          vec3 j = s(-1., 1.), k = s(1., 1.), l = s(-1., -1.), m = s(1., -1.);
          vec3 col;
          if (uFirst > 0.5) {
            vec3 g0 = (a + b + d + e) * .25, g1 = (b + c + e + f) * .25, g2 = (d + e + g + h) * .25, g3 = (e + f + h + i) * .25, g4 = (j + k + l + m) * .25;
            float w0 = .125 / (1. + lum(g0)), w1 = .125 / (1. + lum(g1)), w2 = .125 / (1. + lum(g2)), w3 = .125 / (1. + lum(g3)), w4 = .5 / (1. + lum(g4));
            col = (g0 * w0 + g1 * w1 + g2 * w2 + g3 * w3 + g4 * w4) / (w0 + w1 + w2 + w3 + w4);
            col = min(col, vec3(60.0));
          } else {
            col = e * .125 + (a + c + g + i) * .03125 + (b + d + f + h) * .0625 + (j + k + l + m) * .125;
          }
          gl_FragColor = vec4(max(col, 0.0), 1.0);
        }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uFirst: { value: 0 } });

      this.mUp = mk(`uniform sampler2D tSrc, tBase; uniform vec2 uTexel; uniform float uWeight; varying vec2 vUv;
        vec3 s(float x, float y){ return texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb; }
        void main(){
          vec3 up = (s(-1., -1.) + s(1., -1.) + s(-1., 1.) + s(1., 1.)) + (s(0., -1.) + s(-1., 0.) + s(1., 0.) + s(0., 1.)) * 2.0 + s(0., 0.) * 4.0;
          gl_FragColor = vec4(texture2D(tBase, vUv).rgb * uWeight + up / 16.0, 1.0);
        }`, { tSrc: { value: null }, tBase: { value: null }, uTexel: { value: new THREE.Vector2() }, uWeight: { value: 1 } });

      this.mRays = mk(`uniform sampler2D tScene, tDepth; uniform vec2 uSunUV; uniform vec3 uSunCol; uniform float uStrength; varying vec2 vUv;
        float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
        void main(){
          const int N = 28;
          vec2 stp = (uSunUV - vUv) / float(N) * 0.92;
          vec2 uv = vUv + stp * ign(gl_FragCoord.xy);
          float illum = 0.0, decay = 1.0;
          for (int i = 0; i < N; i++) {
            float sky = step(0.99999, textureLod(tDepth, uv, 0.0).x);
            float l = min(dot(textureLod(tScene, uv, 0.0).rgb, vec3(.3, .6, .1)), 6.0);
            illum += sky * l * decay; decay *= 0.955; uv += stp;
          }
          float fall = 1.0 - smoothstep(0.2, 1.1, length(uSunUV - vUv));
          gl_FragColor = vec4(uSunCol * illum / float(N) * uStrength * fall, 1.0);
        }`, { tScene: { value: null }, tDepth: { value: null }, uSunUV: { value: new THREE.Vector2(0.5, 0.5) }, uSunCol: { value: new THREE.Color() }, uStrength: { value: 0 } });

      this.mFinal = mk(`uniform sampler2D tScene, tBloom, tRays;
        uniform float uBloom, uExposure, uContrast, uSat, uVignette, uFade, uCA, uTime, uSharp;
        uniform vec3 uTint, uFadeCol;
        uniform vec2 uTexel;
        varying vec2 vUv;
        const mat3 ACES_IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
        const mat3 ACES_OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
        vec3 rrt(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
        float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(h12(i), h12(i + vec2(1., 0.)), f.x), mix(h12(i + vec2(0., 1.)), h12(i + vec2(1., 1.)), f.x), f.y); }
        void main(){
          vec2 c = vUv - 0.5;
          vec2 off = c * dot(c, c) * uCA;
          vec3 col = vec3(texture2D(tScene, vUv - off).r, texture2D(tScene, vUv).g, texture2D(tScene, vUv + off).b);
          // unsharp mask on the HDR scene: restores the micro-contrast that the half-res chain and FXAA soften
          vec3 blur = (texture2D(tScene, vUv + vec2(uTexel.x, 0.0)).rgb + texture2D(tScene, vUv - vec2(uTexel.x, 0.0)).rgb + texture2D(tScene, vUv + vec2(0.0, uTexel.y)).rgb + texture2D(tScene, vUv - vec2(0.0, uTexel.y)).rgb) * 0.25;
          col = max(col + (col - blur) * uSharp, 0.0);
          col = mix(col, texture2D(tBloom, vUv).rgb, uBloom);
          col += texture2D(tRays, vUv).rgb;
          col = rrt(ACES_IN * col * uExposure);
          col = ACES_OUT * col;
          col = clamp(col, 0.0, 1.0);
          float l = dot(col, vec3(.2126, .7152, .0722));
          col = mix(vec3(l), col, uSat);
          col = (col - 0.5) * uContrast + 0.5;
          col *= uTint;
          col = max(col, 0.0);
          col *= 1.0 - uVignette * smoothstep(0.32, 0.98, length(c * vec2(1.0, 0.86)) * 1.28);
          col = mix(12.92 * col, 1.055 * pow(max(col, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), col));
          col += (h12(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0) - 0.5) * 0.02;
          // cloud-wipe transition
          float n = vn(vUv * vec2(3.2, 2.1) + vec2(0.0, uTime * 0.04)) * 0.6 + vn(vUv * vec2(9.0, 6.0) - vec2(uTime * 0.03, 0.0)) * 0.4;
          float a = clamp(uFade * 1.7 - n * 0.7, 0.0, 1.0);
          col = mix(col, uFadeCol * (0.9 + 0.1 * n), a * a * (3.0 - 2.0 * a));
          col = clamp(col, 0.0, 1.0);
          gl_FragColor = vec4(col, dot(col, vec3(0.299, 0.587, 0.114)));
        }`, {
        tScene: { value: null }, tBloom: { value: null }, tRays: { value: null },
        uBloom: { value: 0.05 }, uExposure: { value: 1 }, uContrast: { value: 1.04 }, uSat: { value: 1.08 }, uVignette: { value: 0.3 },
        uFade: { value: 0 }, uCA: { value: 0.004 }, uTime: U.uTime, uTint: { value: new THREE.Color(1, 1, 1) }, uFadeCol: { value: new THREE.Color(0.92, 0.93, 0.93) },
        uTexel: { value: new THREE.Vector2(1 / 1280, 1 / 720) }, uSharp: { value: 0.8 }
      });

      this.mFxaa = mk(`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uGrain, uTime, uPost; varying vec2 vUv;
        float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
        void main(){
          vec2 px = uTexel;
          vec3 rgbNW = texture2D(tSrc, vUv + vec2(-1., -1.) * px).rgb, rgbNE = texture2D(tSrc, vUv + vec2(1., -1.) * px).rgb;
          vec3 rgbSW = texture2D(tSrc, vUv + vec2(-1., 1.) * px).rgb, rgbSE = texture2D(tSrc, vUv + vec2(1., 1.) * px).rgb;
          vec3 rgbM = texture2D(tSrc, vUv).rgb;
          const vec3 L = vec3(0.299, 0.587, 0.114);
          float lNW = dot(rgbNW, L), lNE = dot(rgbNE, L), lSW = dot(rgbSW, L), lSE = dot(rgbSE, L), lM = dot(rgbM, L);
          float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
          vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), (lNW + lSW) - (lNE + lSE));
          float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
          float rcp = 1.0 / (min(abs(dir.x), abs(dir.y)) + red);
          dir = clamp(dir * rcp, -8.0, 8.0) * px;
          vec3 A = 0.5 * (texture2D(tSrc, vUv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tSrc, vUv + dir * (2.0 / 3.0 - 0.5)).rgb);
          vec3 B = A * 0.5 + 0.25 * (texture2D(tSrc, vUv - dir * 0.5).rgb + texture2D(tSrc, vUv + dir * 0.5).rgb);
          float lB = dot(B, L);
          vec3 col = (lB < lMin || lB > lMax) ? A : B;
          // post-sharpen after the edge blend, so the upscale to the canvas never reads as blur
          col = max(col + (col - (rgbNW + rgbNE + rgbSW + rgbSE) * 0.25) * uPost, 0.0);
          float g = h12(gl_FragCoord.xy + fract(uTime * 7.13) * 311.0) - 0.5;
          col += g * uGrain * (0.35 + 0.65 * (1.0 - lM));
          col += (h12(gl_FragCoord.xy * 1.37 + 17.0) - 0.5) / 255.0;
          gl_FragColor = vec4(col, 1.0);
        }`, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uGrain: { value: 0.035 }, uPost: { value: 0.45 }, uTime: U.uTime });

      this.mDepth = new THREE.ShaderMaterial({
        vertexShader: 'void main(){\n#include <begin_vertex>\n#include <project_vertex>\n}',
        fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }', side: THREE.DoubleSide
      });
      /* leaf cards need the atlas alpha test, otherwise every card casts a solid rectangle */
      this.mDepthLeaf = new THREE.ShaderMaterial({
        uniforms: { uLeaf: { value: null } },
        vertexShader: 'varying vec2 vUv;\nvoid main(){\n vUv = uv;\n#include <begin_vertex>\n#include <project_vertex>\n}',
        fragmentShader: 'uniform sampler2D uLeaf; varying vec2 vUv;\nvoid main(){ if (texture2D(uLeaf, vUv).a < 0.5) discard; gl_FragColor = vec4(1.0); }', side: THREE.DoubleSide
      });
    }

    setQuality(name) {
      if (!QUALITY[name]) return;
      this.quality = name; this.q = QUALITY[name];
      if (this.rtShadow.width !== this.q.shadow) {
        this.rtShadow.setSize(this.q.shadow, this.q.shadow);
        if (this.current) this.renderShadow(this.current);
      }
      this.resize(this.cssW, this.cssH, this.dpr);
    }

    resize(cssW, cssH, dpr) {
      cssW = cssW > 0 ? cssW : (window.innerWidth || 1280); cssH = cssH > 0 ? cssH : (window.innerHeight || 720);
      this.cssW = cssW; this.cssH = cssH; this.dpr = dpr || 1;
      const pr = Math.min(this.dpr, this.q.dpr), q = this.q;
      const W = Math.max(2, Math.round(cssW * pr)), H = Math.max(2, Math.round(cssH * pr));
      this.outW = W; this.outH = H;
      this.renderer.setSize(W, H, false);
      const iw = this.iw = Math.max(2, Math.round(W * q.scale)), ih = this.ih = Math.max(2, Math.round(H * q.scale));
      this.rtScene.setSize(iw, ih); this.rtCopy.setSize(iw, ih); this.rtFinal.setSize(iw, ih); this.rtLDR.setSize(iw, ih);
      const rs = q.refl || 0.35;
      this.rtRefl.setSize(Math.max(2, Math.round(iw * rs)), Math.max(2, Math.round(ih * rs)));
      const cw = Math.max(2, Math.round(iw / q.cloudDiv)), ch = Math.max(2, Math.round(ih / q.cloudDiv));
      this.rtCloud.setSize(cw, ch);
      this.rtRays.setSize(Math.max(2, iw >> 2), Math.max(2, ih >> 2));
      let bw = iw, bh = ih;
      for (const b of this.bloom) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); b.down.setSize(bw, bh); b.up.setSize(bw, bh); }
      this.camera.aspect = cssW / cssH; this.camera.updateProjectionMatrix();
      U.uScreen.value.set(iw, ih, 1 / iw, 1 / ih);
    }

    pass(mat, target) {
      this.fsQuad.material = mat;
      this.renderer.setRenderTarget(target);
      this.renderer.render(this.fsScene, this.fsCam);
    }

    /* ---------- atmosphere ---------- */
    applyAtmo(a) {
      const el = SH.rad(a.sun[1]), az = SH.rad(a.sun[0]);
      U.uSunDir.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
      U.uSunCol.value.copy(a.sunCol).multiplyScalar(a.sunInt);
      U.uAmbSky.value.copy(a.ambSky).multiplyScalar(a.ambInt);
      U.uAmbGround.value.copy(a.ambGround).multiplyScalar(a.ambInt);
      U.uZenith.value.copy(a.zenith).multiplyScalar(a.skyGain || 1); U.uHorizon.value.copy(a.horizon).multiplyScalar(a.skyGain ? 1 : 1.15); U.uHorizonSun.value.copy(a.horizonSun).multiplyScalar(a.skyGain ? 1 : 1.1); U.uMieCol.value.copy(a.mie); U.uSkyK.value = a.skyK || 5;
      U.uFog.value.set(a.fog[0], a.fog[1], a.fog[2], a.fog[3]);
      U.uNight.value = a.night; U.uWet.value = a.wet; U.uRain.value = a.rain; U.uSnow.value = a.snow || 0;
      U.uWind.value.set(a.wind[0], a.wind[1], a.wind[2], 0);
      const f = this.mFinal.uniforms;
      f.uExposure.value = a.exposure; f.uBloom.value = a.bloom; f.uContrast.value = a.grade.contrast; f.uSat.value = a.grade.sat * 0.9; f.uTint.value.copy(a.grade.tint);
      f.uFadeCol.value.copy(a.fade);
      this.rays = a.rays;
    }

    /* ---------- scene lifecycle ---------- */
    load(index, sync) {
      if (this.cache.has(index)) return Promise.resolve(this.cache.get(index));
      const def = SH.scenes[index];
      const inst = new Instance(def, this);
      const gen = def.build(inst.env);
      const done = () => { inst.finish(); this.cache.set(index, inst); this.evict(index); return inst; };
      if (sync) { let r; while (!(r = gen.next()).done); return Promise.resolve(done()); }
      return new Promise(res => this.jobs.push({ gen, done, res }));
    }
    evict(keep) {
      if (this.cache.size <= 3) return;
      let far = -1, fd = -1;
      for (const k of this.cache.keys()) { const d = Math.abs(k - keep); if (d > fd) { fd = d; far = k; } }
      if (far >= 0 && far !== keep) { this.cache.get(far).dispose(); this.cache.delete(far); }
    }
    pump(budget) {
      if (!this.jobs.length) return;
      const t0 = performance.now();
      while (this.jobs.length && performance.now() - t0 < budget) {
        const j = this.jobs[0], r = j.gen.next();
        if (r.done) { this.jobs.shift(); j.res(j.done()); }
      }
    }
    enter(inst) {
      this.current = inst;
      this.applyAtmo(inst.def.atmo);
      this.mFinal.uniforms.uFadeCol.value.copy(this.fadeCol);
      U.uWaterY.value = inst.water ? inst.water.level : -1e9;
      this.mComp.uniforms.uAo.value.x = inst.def.ao || 2.2; this.mComp.uniforms.uAo.value.z = inst.def.aoK === undefined ? 0.9 : inst.def.aoK;
      if (inst.clouds) inst.clouds.setAtmo(inst.def.atmo);
      inst.onEnter && inst.onEnter();
      this.renderShadow(inst);
    }

    /* ---------- camera ---------- */
    cameraAt(inst, u, t) {
      const cam = this.camera, v = this._v, tg = this._t;
      const fov = inst.path(u, v, tg);
      let wide = 0;
      if (this.intro < 1) {
        /* entrance: the camera starts pulled back and high behind the path, then glides in */
        const k = 1 - this.intro, k2 = k * k * (3 - 2 * k);
        const fwd = new THREE.Vector3().subVectors(tg, v), d = fwd.length();
        fwd.multiplyScalar(1 / Math.max(d, 1e-3));
        v.addScaledVector(fwd, -(d * 0.8 + 36) * k2); v.y += (d * 0.34 + 10) * k2; tg.y += d * 0.04 * k2;
        wide = 16 * k2;
      }
      if (this.drift) {
        const s = inst.def.drift || 1;
        const rx = Math.cos(t * 0.11) * 2.2 * s + Math.sin(t * 0.053) * 3.1 * s, ry = Math.sin(t * 0.083 + 1.3) * 1.3 * s;
        this._rot.extractRotation(cam.matrixWorld);
        const right = new THREE.Vector3(1, 0, 0).applyMatrix4(this._rot), up = new THREE.Vector3(0, 1, 0).applyMatrix4(this._rot);
        const fwd = new THREE.Vector3().subVectors(tg, v).normalize(), r2 = new THREE.Vector3().crossVectors(fwd, up).normalize();
        v.addScaledVector(r2, rx * 0.35).addScaledVector(up, ry * 0.35);
        tg.addScaledVector(r2, this.px * 60 * s + rx * 1.2).addScaledVector(up, -this.py * 34 * s + ry * 1.2);
      }
      if (inst.env.heightAt) {
        const floor = Math.max(inst.env.heightAt(v.x, v.z) + (inst.def.clear || 2.5), inst.water && !inst.def.free ? inst.water.level + 1.2 : -1e9);
        if (v.y < floor) v.y = floor;
      }
      const portrait = SH.clamp((this.cssH / this.cssW - 1) * 14, 0, 18);
      cam.fov = fov + portrait + wide; cam.updateProjectionMatrix();
      cam.position.copy(v); cam.lookAt(tg); cam.updateMatrixWorld();
    }

    /* ---------- shadow map (static per scene) ---------- */
    renderShadow(inst) {
      const r = this.renderer, sc = this.shadowCam;
      const R = inst.def.shadowR || 700, c = inst.def.shadowC || [0, 0, 0], d = U.uSunDir.value, dist = R * 3;
      sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = dist * 2 + R * 2; sc.updateProjectionMatrix();
      sc.position.set(c[0] + d.x * dist, c[1] + d.y * dist, c[2] + d.z * dist); sc.lookAt(c[0], c[1], c[2]); sc.updateMatrixWorld();
      U.uShadowMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(sc.projectionMatrix).multiply(sc.matrixWorldInverse);
      sc.layers.set(4);
      /* swap in depth materials: leaf cards get the alpha-tested variant */
      const swapped = [];
      inst.scene.traverse(o => { if (o.isMesh && o.material) { const m = o.material, d = m.userData && m.userData.leaf ? this.mDepthLeaf : this.mDepth; if (m !== d) { swapped.push(o, m); o.material = d; } } });
      this.mDepthLeaf.uniforms.uLeaf.value = SH.leafTex;
      r.setRenderTarget(this.rtShadow); r.clear(true, true, false); r.render(inst.scene, sc);
      for (let i = 0; i < swapped.length; i += 2) swapped[i].material = swapped[i + 1];
      U.uShadowMap.value = this.rtShadow.depthTexture;
      U.uShadowParams.value.set(1 / this.rtShadow.width, 0, 1, 1);
      U.uShadowInfo.value.set(2 * R / this.rtShadow.width, sc.far - sc.near);
    }

    /* ---------- planar reflection ---------- */
    renderReflection(inst) {
      const cam = this.camera, m = this.mirror, L = inst.water.level, r = this.renderer;
      const view = this._v.set(-cam.position.x, L - cam.position.y, -cam.position.z).negate(); view.y += L;
      this._rot.extractRotation(cam.matrixWorld);
      const look = this._t.set(0, 0, -1).applyMatrix4(this._rot).add(cam.position);
      look.set(-look.x, L - look.y, -look.z).negate(); look.y += L;
      m.position.copy(view);
      m.up.set(0, 1, 0).applyMatrix4(this._rot); m.up.y = -m.up.y;
      m.lookAt(look);
      m.near = cam.near; m.far = cam.far; m.updateMatrixWorld();
      m.projectionMatrix.copy(cam.projectionMatrix); m.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
      inst.water.uniforms.uReflMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse);
      U.uClip.value.set(1, L - 0.25); U.uReflPass.value = 1;
      m.layers.set(0);
      r.setRenderTarget(this.rtRefl); r.clear(true, true, false); r.render(inst.scene, m);
      U.uClip.value.set(0, 0); U.uReflPass.value = 0;
    }

    /* ---------- frame ---------- */
    render(inst, t) {
      const r = this.renderer, S = inst.scene, cam = this.camera;
      U.uTime.value = t; U.uNearFar.value.set(cam.near, cam.far); U.uPx.value = 2 * Math.tan(cam.fov * Math.PI / 360) / this.ih;
      U.tSceneDepth.value = this.rtCopy.depthTexture;
      if (inst.water && this.q.refl > 0) this.renderReflection(inst);
      if (inst.water) inst.water.uniforms.uReflOn.value = this.q.refl > 0 ? 1 : 0;

      cam.layers.set(0);
      r.setRenderTarget(this.rtScene); r.clear(true, true, false); r.render(S, cam);

      this.mCopy.uniforms.tColor.value = this.rtScene.texture; this.mCopy.uniforms.tDepth.value = this.rtScene.depthTexture;
      this.pass(this.mCopy, this.rtCopy);

      if (inst.water) {
        inst.water.uniforms.tScene.value = this.rtCopy.texture;
        U.tSceneDepth.value = this.rtCopy.depthTexture;
        cam.layers.set(1);
        r.setRenderTarget(this.rtScene); r.render(S, cam);
      }

      const c = this.mComp.uniforms;
      c.tScene.value = this.rtScene.texture; c.tDepth.value = this.rtScene.depthTexture;
      c.uCloudRes.value.set(this.rtCloud.width, this.rtCloud.height);
      c.uProjInv.value.copy(cam.projectionMatrixInverse);
      c.uAo.value.y = 0.5 / Math.tan(cam.fov * Math.PI / 360);
      if (inst.clouds) {
        inst.clouds.render(this, cam);
        c.tCloud.value = this.rtCloud.texture;
      } else c.tCloud.value = this.black;
      this.pass(this.mComp, this.rtFinal);

      cam.layers.set(2);
      U.tSceneDepth.value = this.rtScene.depthTexture;
      r.setRenderTarget(this.rtFinal); r.render(S, cam);
      cam.layers.set(0);

      /* bloom: downsample chain, then weighted upsample */
      const B = this.bloom, W = [0.3, 0.24, 0.18, 0.13, 0.09, 0.06];
      let src = this.rtFinal;
      for (let i = 0; i < B.length; i++) {
        const d = this.mDown.uniforms;
        d.tSrc.value = src.texture; d.uTexel.value.set(1 / src.width, 1 / src.height); d.uFirst.value = i === 0 ? 1 : 0;
        this.pass(this.mDown, B[i].down); src = B[i].down;
      }
      let prev = B[B.length - 1].down;
      for (let i = B.length - 2; i >= 0; i--) {
        const u = this.mUp.uniforms;
        u.tSrc.value = prev.texture; u.tBase.value = B[i].down.texture; u.uTexel.value.set(1 / prev.width, 1 / prev.height); u.uWeight.value = W[i] / W.slice(i + 1).reduce((a, b) => a + b, 0);
        this.pass(this.mUp, B[i].up); prev = B[i].up;
      }

      const ry = this.mRays.uniforms;
      if (this.rays > 0.01) {
        const sp = this._v.copy(cam.position).addScaledVector(U.uSunDir.value, 10000).project(cam);
        ry.uSunUV.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5);
        ry.uStrength.value = this.rays * (sp.z < 1 ? 1 : 0);
        ry.tScene.value = this.rtFinal.texture; ry.tDepth.value = this.rtScene.depthTexture; ry.uSunCol.value.copy(U.uMieCol.value);
        this.pass(this.mRays, this.rtRays);
      } else { ry.uStrength.value = 0; r.setRenderTarget(this.rtRays); r.clear(true, false, false); }

      const f = this.mFinal.uniforms;
      f.tScene.value = this.rtFinal.texture; f.tBloom.value = prev.texture; f.tRays.value = this.rtRays.texture; f.uFade.value = this.fade;
      f.uTexel.value.set(1 / this.rtFinal.width, 1 / this.rtFinal.height);
      this.pass(this.mFinal, this.rtLDR);
      const x = this.mFxaa.uniforms;
      x.tSrc.value = this.rtLDR.texture; x.uTexel.value.set(1 / this.iw, 1 / this.ih);
      this.pass(this.mFxaa, null);
    }
  }

  class Instance {
    constructor(def, engine) {
      this.def = def; this.engine = engine;
      this.scene = new THREE.Scene();
      this.updaters = []; this.water = null; this.clouds = null; this.finals = [];
      this.env = SH.makeEnv(this);
      this.path = null;
    }
    finish() {
      for (let i = 0; i < this.finals.length; i++) this.finals[i]();
      const keys = this.def.path;
      if (!keys || keys.length < 2) {
        const k = keys ? keys[0] : [0, 50, 0, 0, 0, 0, 50];
        this.path = (u, p, t) => { p.set(k[0], k[1], k[2]); t.set(k[3], k[4], k[5]); return k[6] || 50; };
      } else {
        const n = keys.length, P = [], T = [], at = [];
        keys.forEach((k, i) => { P.push(new THREE.Vector3(k[0], k[1], k[2])); T.push(new THREE.Vector3(k[3], k[4], k[5])); at.push(k[7] !== undefined ? k[7] : i / (n - 1)); });
        const cp = new THREE.CatmullRomCurve3(P, false, 'centripetal'), ct = new THREE.CatmullRomCurve3(T, false, 'centripetal');
        this.path = (u, p, t) => {
          let i = 0; while (i < n - 2 && u > at[i + 1]) i++;
          const f = SH.clamp((u - at[i]) / (at[i + 1] - at[i]), 0, 1), s = (i + f) / (n - 1);
          cp.getPoint(s, p); ct.getPoint(s, t);
          return SH.lerp(keys[i][6] || 50, keys[i + 1][6] || 50, f);
        };
      }
    }
    update(t, dt, u) { for (let i = 0; i < this.updaters.length; i++) this.updaters[i](t, dt, u); }
    dispose() {
      const seen = new Set();
      this.scene.traverse(o => {
        if (o.geometry && !o.geometry.userData.shared && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
        const m = o.material;
        if (m && !seen.has(m)) { seen.add(m); m.dispose(); }
      });
      if (this.clouds) this.clouds.dispose();
      if (this.water) this.water.dispose();
      if (this.onDispose) this.onDispose();
    }
  }

  SH.Engine = Engine;
})();
