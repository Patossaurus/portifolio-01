// ============================================================================
// CUSTOM GLSL SHADERS FOR PATOSSAURUS WEBGL2 PORTFOLIO
// ============================================================================

export const monolithVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPulse;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vDisplacement;

  // Compact 3D value noise for organic industrial-to-indie surface morphing
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
          mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
          mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec3(0.17, -0.23, 0.11);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 pos = position;

    // Industrial stepped terraces vs organic indie-world plasma displacement
    float n1 = fbm(pos * 1.45 + vec3(uTime * 0.22, -uTime * 0.16, uTime * 0.12));
    float stepped = floor(n1 * 6.0) / 6.0;
    float organic = n1;
    float field = mix(stepped, organic, smoothstep(0.15, 0.85, uMorph));

    // Subtle pointer attraction bend
    float pointerDist = length(pos.xy - uPointer * 1.4);
    float pointerPull = exp(-pointerDist * 1.1) * 0.14;

    float disp = (field - 0.45) * (0.34 + uMorph * 0.22) + pointerPull + uPulse * 0.24 * sin(pos.y * 8.0 - uTime * 12.0);
    pos += normal * disp;

    vDisplacement = field;
    vLocalPos = pos;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const monolithFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uPulse;
  uniform vec3 uColorPrimary;
  uniform vec3 uColorSecondary;
  uniform vec3 uColorCore;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vDisplacement;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L1 = normalize(vec3(3.5, 4.0, 5.0));
    vec3 L2 = normalize(vec3(-4.0, -2.0, 2.5));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(dot(N, H1), 0.0), 44.0);

    // Crisp Fresnel rim light
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

    // Topographic / Telemetry contour bands across surface
    float bandFreq = mix(14.0, 22.0, uMorph);
    float contour = abs(fract(vLocalPos.y * bandFreq - uTime * 0.35) - 0.5);
    float contourLine = smoothstep(0.055, 0.01, contour);

    // Dark obsidian metallic base
    vec3 baseCol = uColorCore;
    baseCol += uColorPrimary * diff1 * 0.24;
    baseCol += uColorSecondary * diff2 * 0.18;

    // Accent veins driven by displacement + contour lines
    vec3 veinColor = mix(uColorSecondary, uColorPrimary, smoothstep(0.25, 0.8, vDisplacement));
    float veinMask = smoothstep(0.62, 0.85, vDisplacement) * 0.7 + contourLine * 0.42;

    vec3 col = baseCol;
    col += veinColor * veinMask * (0.65 + uPulse * 0.9);
    col += mix(uColorSecondary, uColorPrimary, 0.65) * fresnel * (1.25 + uPulse * 0.8);
    col += vec3(1.0, 0.96, 0.86) * spec * 0.55;

    gl_FragColor = vec4(col, 0.98);
  }
`;

export const particleVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScrollProgress;
  uniform vec2 uPointer;

  attribute float aScale;
  attribute float aPhase;
  attribute float aType;

  varying float vAlpha;
  varying float vType;

  void main() {
    vec3 pos = position;

    // Gentle orbital drift & upward ember float
    float drift = uTime * (0.14 + aScale * 0.08) + aPhase;
    pos.x += sin(drift * 0.9 + pos.y * 0.35) * 0.35;
    pos.y += cos(drift * 0.7 + pos.x * 0.25) * 0.32;
    pos.z += sin(drift * 0.55 + aPhase) * 0.28;

    // Scroll depth parallax shift
    pos.y += mod(uScrollProgress * 9.0 + aPhase * 2.0, 14.0) - 7.0;

    // Interactive cursor swirl in screen-projected space
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPos;
    vec2 ndc = clipPos.xy / max(clipPos.w, 0.001);
    float d = length(ndc - uPointer);
    float repel = smoothstep(0.42, 0.0, d);
    mvPos.xy += normalize(ndc - uPointer + vec2(0.0001)) * repel * 0.45;

    vType = aType;
    vAlpha = smoothstep(-20.0, -3.0, mvPos.z) * (0.38 + 0.52 * sin(uTime * 1.4 + aPhase) * 0.5 + 0.3);

    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = aScale * uPixelRatio * (52.0 / max(-mvPos.z, 1.0));
  }
`;

export const particleFragmentShader = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying float vAlpha;
  varying float vType;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float core = smoothstep(0.5, 0.06, d);
    vec3 col = mix(uColorA, uColorB, vType);
    col += vec3(0.25) * smoothstep(0.18, 0.0, d);

    gl_FragColor = vec4(col, core * vAlpha * 0.85);
  }
`;

export const gridVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const gridFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uGridColor;
  uniform vec3 uPulseColor;
  uniform float uOpacity;

  varying vec3 vWorldPos;

  void main() {
    vec2 coord = vWorldPos.xz * 0.72;
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
    float line = min(grid.x, grid.y);
    float gridAlpha = 1.0 - min(line, 1.0);

    // Major subdivisions every 4 cells
    vec2 majorCoord = vWorldPos.xz * 0.18;
    vec2 majorGrid = abs(fract(majorCoord - 0.5) - 0.5) / fwidth(majorCoord);
    float majorLine = 1.0 - min(min(majorGrid.x, majorGrid.y), 1.0);

    // Expanding radar ring
    float dist = length(vWorldPos.xz);
    float radar = smoothstep(0.28, 0.0, abs(fract(dist * 0.08 - uTime * 0.14) - 0.5));

    // Distance fog fade
    float fade = exp(-dist * 0.072);

    vec3 col = mix(uGridColor, uPulseColor, radar * 0.85 + majorLine * 0.35);
    float alpha = (gridAlpha * 0.24 + majorLine * 0.42 + radar * 0.22) * fade * uOpacity;

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// DOM-SYNCED WEBGL2 MEDIA CARD SHADER (LIQUID SCROLL BEND + CRT HOVER)
// ============================================================================

export const mediaVertexShader = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform vec2 uMouseUV;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;

    // Transform into pixel-space world coordinates FIRST so bend & ripple are pixel-exact
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    // Awwwards-signature liquid arc distortion proportional to Lenis scroll velocity (max ±16px)
    float bend = sin(uv.x * 3.1415926) * clamp(uVelocity * 0.45, -16.0, 16.0);
    worldPos.y -= bend;

    // Subtle z-ripple on hover toward cursor UV
    float dist = distance(uv, uMouseUV);
    float wave = sin(dist * 14.0 - uTime * 5.2) * exp(-dist * 3.2) * uHover * 6.0;
    worldPos.z += wave + uHover * 4.0;

    vWave = wave;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

export const mediaFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uPlaneSize;
  uniform vec2 uImageSize;
  uniform float uHover;
  uniform float uTime;
  uniform float uVelocity;
  uniform float uOpacity;
  uniform vec2 uMouseUV;
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying float vWave;

  // Aspect-correct object-fit: cover UV calculation
  vec2 getCoverUV(vec2 uv, vec2 planeSize, vec2 imageSize) {
    float planeAspect = planeSize.x / max(planeSize.y, 1.0);
    float imgAspect = imageSize.x / max(imageSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (planeAspect > imgAspect) {
      scale.y = imgAspect / planeAspect;
    } else {
      scale.x = planeAspect / imgAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    vec2 uv = vUv;

    // Subtle zoom-in and liquid lens ripple on hover
    float zoom = mix(1.0, 0.93, uHover);
    vec2 zUv = (uv - 0.5) * zoom + 0.5;

    float d = distance(uv, uMouseUV);
    vec2 dir = normalize(uv - uMouseUV + vec2(0.0001));
    float ripple = sin(d * 18.0 - uTime * 6.0) * exp(-d * 4.0) * uHover * 0.012;
    zUv += dir * ripple;

    vec2 coverUv = getCoverUV(zUv, uPlaneSize, uImageSize);

    // Chromatic RGB split driven by scroll velocity + hover pulse
    float rgbShift = abs(uVelocity) * 0.00038 + uHover * 0.0035;
    float r = texture2D(uTexture, coverUv + vec2(rgbShift, 0.0)).r;
    float g = texture2D(uTexture, coverUv).g;
    float b = texture2D(uTexture, coverUv - vec2(rgbShift, 0.0)).b;
    vec3 col = vec3(r, g, b);

    // Subtle CRT phosphor scanlines & hover highlight sheen
    float scan = sin(uv.y * uPlaneSize.y * 0.65 + uTime * 3.0) * 0.5 + 0.5;
    col *= mix(1.0, 0.92 + scan * 0.12, 0.35 + uHover * 0.45);

    // Diagonal light sweep on hover
    float sweep = smoothstep(0.18, 0.0, abs((uv.x + uv.y * 0.5) - fract(uTime * 0.38) * 2.2 + 0.3));
    col += uAccent * sweep * uHover * 0.16;

    // Slight moody grade when idle, vibrant on hover
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(mix(vec3(luma), col, 0.84), col * 1.07, uHover);

    // Crisp micro-rounded corner mask & glowing hairline frame
    vec2 px = uv * uPlaneSize;
    float radius = 12.0;
    vec2 q = abs(px - uPlaneSize * 0.5) - (uPlaneSize * 0.5 - vec2(radius));
    float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    float mask = 1.0 - smoothstep(-1.0, 1.0, sdf);

    float border = smoothstep(2.2, 0.0, abs(sdf));
    col = mix(col, mix(vec3(0.26, 0.24, 0.28), uAccent, 0.35 + uHover * 0.65), border * (0.45 + uHover * 0.55));

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;

// ============================================================================
// FULL-SCREEN WEBGL2 POST-PROCESSING FBO SHADER (CINEMA / CRT / BLUEPRINT)
// ============================================================================

export const postVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const postFragmentShader = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uTime;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  uniform float uMode; // 0 = CINEMA, 1 = CRT, 2 = BLUEPRINT
  uniform float uShockTime;
  uniform vec2 uShockOrigin;

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // CRT barrel warp when in CRT mode
    if (uMode > 0.5 && uMode < 1.5) {
      vec2 centered = uv * 2.0 - 1.0;
      centered *= 1.0 + dot(centered, centered) * 0.045;
      uv = centered * 0.5 + 0.5;
    }

    // Shockwave ring on click / rubber duck easter egg
    if (uShockTime > 0.001 && uShockTime < 1.2) {
      vec2 diff = (uv - uShockOrigin) * vec2(aspect, 1.0);
      float dist = length(diff);
      float ring = exp(-pow((dist - uShockTime * 1.15) * 14.0, 2.0)) * (1.0 - uShockTime / 1.2);
      uv += normalize(diff + vec2(0.0001)) * ring * 0.022;
    }

    // Subtle velocity-driven radial chromatic aberration
    vec2 fromCenter = uv - 0.5;
    float ca = (0.0012 + min(abs(uVelocity) * 0.00018, 0.006)) * (uMode > 0.5 && uMode < 1.5 ? 2.1 : 1.0);

    float r = texture2D(tDiffuse, uv + fromCenter * ca).r;
    float g = texture2D(tDiffuse, uv).g;
    float b = texture2D(tDiffuse, uv - fromCenter * ca).b;
    vec3 col = vec3(r, g, b);

    // Cursor subtle radial warm ambient glow
    vec2 ptrUv = uPointer * 0.5 + 0.5;
    float ptrDist = length((uv - ptrUv) * vec2(aspect, 1.0));
    col += vec3(1.0, 0.78, 0.24) * exp(-ptrDist * 3.8) * 0.042;

    // Mode 1: Vintage CRT phosphor scanlines + phosphor tint
    if (uMode > 0.5 && uMode < 1.5) {
      float scan = sin(uv.y * uResolution.y * 1.15 + uTime * 2.0) * 0.5 + 0.5;
      col *= 0.86 + scan * 0.18;
      col.g *= 1.04;
      col.r *= 1.03;
    }

    // Mode 2: Industrial Blueprint Telemetry Edge/Duotone shader
    if (uMode > 1.5) {
      vec2 texel = 1.0 / max(uResolution, vec2(1.0));
      float lC = dot(col, vec3(0.3, 0.59, 0.11));
      float lR = dot(texture2D(tDiffuse, uv + vec2(texel.x * 2.0, 0.0)).rgb, vec3(0.3, 0.59, 0.11));
      float lU = dot(texture2D(tDiffuse, uv + vec2(0.0, texel.y * 2.0)).rgb, vec3(0.3, 0.59, 0.11));
      float edge = clamp((abs(lC - lR) + abs(lC - lU)) * 5.2, 0.0, 1.0);
      vec3 bpBg = mix(vec3(0.025, 0.055, 0.09), vec3(0.08, 0.28, 0.36), lC);
      col = mix(bpBg, vec3(0.24, 0.95, 0.72), edge * 0.9) + vec3(1.0, 0.78, 0.24) * pow(lC, 3.0) * 0.55;
    }

    // Subtle organic cinema film grain
    float grain = (hash12(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.028;
    col += grain;

    // Cinematic vignette
    float vig = smoothstep(1.15, 0.25, length(fromCenter * vec2(1.15, 1.0)));
    col *= mix(0.62, 1.0, vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;
