/* 山河 · 中国 — shared GLSL library and shared uniforms */
(function () {
  'use strict';
  const SH = window.SH, G = SH.G = {};

  /* uniforms shared by reference between every material */
  const U = SH.U = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.4, 0.5, 0.3).normalize() },
    uSunCol: { value: new THREE.Color(4, 3.6, 3.2) },
    uAmbSky: { value: new THREE.Color(0.3, 0.4, 0.6) },
    uAmbGround: { value: new THREE.Color(0.15, 0.14, 0.12) },
    uZenith: { value: new THREE.Color(0.1, 0.25, 0.6) },
    uHorizon: { value: new THREE.Color(0.6, 0.7, 0.8) },
    uHorizonSun: { value: new THREE.Color(0.9, 0.8, 0.7) },
    uMieCol: { value: new THREE.Color(1, 0.8, 0.6) },
    uFog: { value: new THREE.Vector4(0.00008, 0.004, 0, 0.00001) },
    uClip: { value: new THREE.Vector2(0, 0) },
    uReflPass: { value: 0 },
    uNight: { value: 0 },
    uWet: { value: 0 },
    uSnow: { value: 0 },
    uRain: { value: 0 },
    uWind: { value: new THREE.Vector4(1, 0, 0.3, 0) },
    uShadowMap: { value: null },
    uShadowMatrix: { value: new THREE.Matrix4() },
    uShadowParams: { value: new THREE.Vector4(1 / 2048, 0.0008, 1, 0) },
    uShadowInfo: { value: new THREE.Vector2(1, 1) },
    tSceneDepth: { value: null },
    uScreen: { value: new THREE.Vector4(1, 1, 1, 1) },
    uNearFar: { value: new THREE.Vector2(1, 1000) },
    uWaterY: { value: -1e9 },
    uPx: { value: 0.001 },
    uSkyK: { value: 5 }
  };

  G.head = `
uniform float uTime;
uniform vec3 uSunDir, uSunCol, uAmbSky, uAmbGround, uZenith, uHorizon, uHorizonSun, uMieCol;
uniform vec4 uFog;
uniform vec2 uClip;
uniform float uReflPass, uNight, uWet, uRain, uSnow;
uniform vec4 uWind;
uniform sampler2D uShadowMap;
uniform mat4 uShadowMatrix;
uniform vec4 uShadowParams;
uniform vec2 uShadowInfo;
uniform float uWaterY, uPx, uSkyK;
`;

  G.noise = `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float hash13(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash12(i), hash12(i + vec2(1., 0.)), f.x), mix(hash12(i + vec2(0., 1.)), hash12(i + vec2(1., 1.)), f.x), f.y); }
float vnoise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  float a = mix(mix(hash13(i), hash13(i + vec3(1., 0., 0.)), f.x), mix(hash13(i + vec3(0., 1., 0.)), hash13(i + vec3(1., 1., 0.)), f.x), f.y);
  float b = mix(mix(hash13(i + vec3(0., 0., 1.)), hash13(i + vec3(1., 0., 1.)), f.x), mix(hash13(i + vec3(0., 1., 1.)), hash13(i + vec3(1., 1., 1.)), f.x), f.y);
  return mix(a, b, f.z); }
float fbm2(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = p * 2.03 + vec2(17.3, 9.1); a *= .5; } return s / .9375; }
float fbm3(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise3(p); p = p * 2.02 + vec3(11.7, 5.3, 8.9); a *= .5; } return s / .9375; }
`;

  G.atmo = `
vec3 skyColor(vec3 rd){
  float y = max(rd.y, 0.0);
  float mu = dot(rd, uSunDir);
  float m = clamp(mu * 0.5 + 0.5, 0.0, 1.0);
  vec3 hz = mix(uHorizon, uHorizonSun, m * m * m);
  float k = exp(-y * uSkyK);
  vec3 col = mix(uZenith, hz, k);
  float mu1 = max(mu, 0.0);
  col += uMieCol * (pow(mu1, 6.0) * 0.16 + pow(mu1, 60.0) * 0.45) * (0.2 + 0.8 * k);
  return col;
}
float fogAmount(vec3 wpos, out vec3 rd){
  vec3 v = wpos - cameraPosition; float d = length(v); rd = v / max(d, 1e-3);
  float f0 = uFog.x * exp(clamp(-(cameraPosition.y - uFog.z) * uFog.y, -30.0, 30.0));
  float a = clamp(rd.y * uFog.y * d, -30.0, 30.0);
  float k = abs(a) > 1e-3 ? (1.0 - exp(-a)) / a : 1.0;
  return 1.0 - exp(-f0 * d * k - uFog.w * d);
}
vec3 fogColor(vec3 rd){
  vec3 c = skyColor(normalize(vec3(rd.x, 0.03, rd.z)));
  return c + uMieCol * pow(max(dot(rd, uSunDir), 0.0), 12.0) * 0.35;
}
vec3 applyFog(vec3 col, vec3 wpos){
  vec3 rd; float f = fogAmount(wpos, rd);
  return mix(col, fogColor(rd), f);
}
vec3 hemi(vec3 N){ return mix(uAmbGround, uAmbSky, N.y * 0.5 + 0.5) * 1.2 + uSunCol * 0.045 * (0.7 + 0.3 * N.y); }
/* drifting cloud shadows: large soft patches of shade that travel across the land */
float cloudShade(vec3 wpos){
  vec2 q = wpos.xz * 0.0011 + vec2(uTime * 0.006, uTime * 0.0025);
  float c = 0.5 + 0.25 * (sin(q.x * 3.1 + sin(q.y * 2.3) * 1.7) + sin(q.y * 2.7 + sin(q.x * 1.9 + 1.3) * 1.9));
  return 1.0 - 0.4 * smoothstep(0.5, 0.74, c);
}
vec3 lit(vec3 albedo, vec3 N, vec3 wpos, float shadow, float ao, float rough, float spec){
  float nl = dot(N, uSunDir);
  /* wrapped diffuse: the terminator is never a hard line, and surfaces turned away still catch a little sun */
  float ndl = pow(clamp((nl + 0.16) / 1.16, 0.0, 1.0), 1.25);
  vec3 V = normalize(cameraPosition - wpos);
  vec3 c = albedo * (uSunCol * ndl * shadow * cloudShade(wpos) + hemi(N) * ao);
  /* light bounced off the sunlit ground onto faces turned away from the sun */
  c += albedo * uSunCol * 0.055 * clamp(0.5 - nl * 0.5, 0.0, 1.0) * (0.55 + 0.45 * N.y) * ao;
  /* sky sheen at grazing angles: the faint bluish film that makes surfaces read as real materials */
  float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  c += (uAmbSky * 1.15 + uSunCol * 0.03) * fr * 0.42 * (1.0 - clamp(rough, 0.0, 1.0)) * ao;
  if (spec > 0.0) {
    vec3 H = normalize(V + uSunDir);
    float p = mix(220.0, 6.0, clamp(rough, 0.0, 1.0));
    c += uSunCol * pow(max(dot(N, H), 0.0), p) * spec * shadow * step(0.0, nl);
  }
  return c;
}
float shadowAt(vec3 wpos, vec3 N){
  if (uShadowParams.w < .5) return 1.0;
  float ndl = clamp(dot(N, uSunDir), 0.0, 1.0);
  float k = 1.0 - ndl;
  /* offsets in metres: a little over one shadow texel along the normal, plus a depth bias scaled to the map range */
  vec3 sc = (uShadowMatrix * vec4(wpos + N * (uShadowInfo.x * (1.3 + 2.4 * k)), 1.0)).xyz;
  if (sc.x < 0.002 || sc.x > 0.998 || sc.y < 0.002 || sc.y > 0.998 || sc.z > 1.0) return 1.0;
  float s = 0.0, tx = uShadowParams.x, z = sc.z - (0.05 + 0.45 * k * k) * uShadowInfo.x / uShadowInfo.y;
  for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) {
    s += step(z, textureLod(uShadowMap, sc.xy + vec2(float(i), float(j)) * tx, 0.0).x);
  }
  return s / 9.0;
}
`;

  /* material factory: shared uniforms merged by reference */
  SH.mat = function (vs, fs, own, opts) {
    const uniforms = Object.assign({}, U, own || {});
    return new THREE.ShaderMaterial(Object.assign({ uniforms, vertexShader: vs, fragmentShader: fs }, opts || {}));
  };
})();
