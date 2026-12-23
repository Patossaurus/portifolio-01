// ============================================================================
// PORTIFOLIO-02 · EXACT JESPER LANDBERG RIBBON, LOCALIZED HOVER RIPPLE & VORTEX PULSE
// ============================================================================

export const floorVertexShader = /* glsl */ `
  uniform vec3 uMouseWorld;
  uniform float uMouseActive;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);

    // Subtle Jesper localized floor ripple when cursor sweeps over the lower edge of cards
    float dFloor = length(wp.xz - vec2(uMouseWorld.x, uMouseWorld.z - 0.6));
    float ripple = exp(-dFloor * dFloor * 0.55) * uMouseActive;
    float lowBias = smoothstep(0.6, -1.2, uMouseWorld.y);
    wp.y -= ripple * lowBias * 0.14;

    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const floorFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uScrollX;
  uniform vec3 uAccentA;
  uniform vec3 uAccentB;
  uniform float uVortex;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    // Crisp architectural perspective wireframe grid floor matching jesperlandberg.com
    vec2 coord = vec2(vWorldPos.x * 0.78 + uScrollX * 0.78, vWorldPos.z * 0.78);
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.0005));
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    // Smooth radial & horizon fade into pure #000000
    float dist = length(vec2(vWorldPos.x * 0.38, vWorldPos.z + 0.8));
    float fog = exp(-dist * 0.25);

    // Subtle ambient reflection tint directly beneath the cards
    float bandZ = exp(-pow((vWorldPos.z + 0.45) * 0.62, 2.0));
    float bandX = exp(-pow(vWorldPos.x * 0.22, 2.0));
    float glow = bandZ * bandX;

    vec3 gridCol = vec3(0.32, 0.33, 0.35) * line * 0.78;
    gridCol += mix(uAccentA, uAccentB, smoothstep(-3.0, 3.0, vWorldPos.x)) * line * glow * 0.22;

    vec3 col = gridCol * fog * (1.0 - uVortex * 0.35);
    float alpha = clamp(line * 0.82 * fog, 0.0, 1.0);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// EXACT JESPER LANDBERG 3D S-WAVE RIBBON VERTEX SHADER + LOCALIZED CURSOR RIPPLE
// Pronounced sculptural S-wave at rest + tanh-capped scroll flex + tactile cursor dent
// ============================================================================

export const crtCardVertexShader = /* glsl */ `
  uniform float uVelocity;
  uniform float uScroll;
  uniform float uHover;
  uniform float uTime;
  uniform float uExpand;
  uniform vec3 uMouseWorld;
  uniform float uMouseActive;
  uniform float uVertical;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDepth;
  varying float vCursorGlow;

  // Smooth hyperbolic tangent soft-limiter: mathematically guarantees distortion NEVER explodes
  float softCap(float x) {
    float e2 = exp(clamp(2.0 * x, -12.0, 12.0));
    return (e2 - 1.0) / (e2 + 1.0);
  }

  vec3 deformRibbon(vec3 p) {
    float wx = p.x;
    float ly = p.y;
    float lz = p.z;

    float mask = 1.0 - uExpand;

    // Healthy bounded velocity envelope strictly in (-1.0, +1.0) regardless of scroll speed
    float vCap = softCap(uVelocity * 0.42);
    float vMag = abs(vCap);

    // 1. SIGNATURE RESTING S-WAVE (identical to jesperlandberg.com reference!)
    float restWaveZ = sin(wx * 0.78 + 2.58) * 0.66;

    // 2. HEALTHY BOUNDED SCROLL BILLOWING
    float phase = uScroll * 0.28;
    float dynamicZ =
      sin(wx * 0.82 + 2.55 - phase) * vMag * 0.34 +
      cos(wx * 0.48 + phase * 0.6) * vCap * 0.16;

    float dynamicY = sin(wx * 0.78 - phase) * vMag * 0.075;

    // 3. CONTROLLED SILK TORSION (capped strictly <= ~19 degrees)
    float flankWeight = 0.55 + 0.45 * smoothstep(0.5, 4.2, abs(wx));
    float twistAngle = sin(wx * 0.68 - phase * 0.85) * vCap * 0.33 * flankWeight * mask;

    float cT = cos(twistAngle);
    float sT = sin(twistAngle);
    float rotY = ly * cT - lz * sT;
    float rotZ = ly * sT + lz * cT;

    // 4. Subtle silky vertical S-flex along inter-card gaps during drag/scroll
    float shearX = sin(ly * 1.65 + wx * 0.52 - phase) * vCap * 0.078 * mask;

    // 5. EXACT JESPER LOCALIZED HOVER RIPPLE/DENT centered under the cursor (NO whole-card jump!)
    float dMouse = length(vec2(wx - uMouseWorld.x, rotY - uMouseWorld.y));
    float cursorDent = exp(-dMouse * dMouse * 1.45) * uHover * uMouseActive * mask;
    float cursorWave = (cursorDent - exp(-dMouse * dMouse * 0.45) * 0.28 * uHover * uMouseActive * mask) * 0.19;

    vec3 outP;
    outP.x = wx + shearX;
    outP.y = rotY + dynamicY * mask;
    outP.z = rotZ + (restWaveZ + dynamicZ) * mask - cursorWave;
    return outP;
  }

  // Celular: a mesma fita, correndo de cima para baixo. O card do centro avanca,
  // os de cima e de baixo recuam como num tambor, com um leve S para os lados.
  vec3 deformVertical(vec3 p) {
    float q = -p.y;
    float mask = 1.0 - uExpand;
    float vCap = softCap(uVelocity * 0.42);
    float vMag = abs(vCap);
    float phase = uScroll * 0.28;

    float restZ = sin(q * 0.70 + 1.75) * 0.95;
    float dynamicZ = sin(q * 0.82 + 2.55 - phase) * vMag * 0.42 + cos(q * 0.48 + phase * 0.6) * vCap * 0.18;

    float flank = 0.55 + 0.45 * smoothstep(0.5, 4.2, abs(q));
    float a = sin(q * 0.68 - phase * 0.85) * vCap * 0.36 * flank * mask;
    float rx = p.x * cos(a) - p.z * sin(a);
    float rz = p.x * sin(a) + p.z * cos(a);

    float sway = sin(q * 0.62 + 0.35) * 0.13 + sin(q * 0.78 - phase) * vMag * 0.10;
    float shearY = sin(p.x * 1.65 + q * 0.52 - phase) * vCap * 0.085;
    return vec3(rx + sway * mask, p.y + shearY * mask, rz + (restZ + dynamicZ) * mask);
  }

  vec3 deform(vec3 p) {
    return uVertical > 0.5 ? deformVertical(p) : deformRibbon(p);
  }

  void main() {
    vUv = uv;

    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 baseP = wp.xyz;

    // Exact analytical surface normals via finite differences (captures BOTH ribbon crests AND cursor ripple!)
    float eps = 0.024;
    vec3 pos = deform(baseP);
    vec3 posX = deform(baseP + vec3(eps, 0.0, 0.0));
    vec3 posY = deform(baseP + vec3(0.0, eps, 0.0));

    vec3 tangent = normalize(posX - pos);
    vec3 bitangent = normalize(posY - pos);
    vec3 worldNormal = normalize(cross(tangent, bitangent));

    float dGlow = length(pos.xy - uMouseWorld.xy);
    vCursorGlow = exp(-dGlow * dGlow * 1.65) * uHover * uMouseActive * (1.0 - uExpand);
    vDepth = pos.z;

    vec4 mvPos = viewMatrix * vec4(pos, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(mat3(viewMatrix) * worldNormal);

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const crtCardFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uOpacity;
  uniform vec2 uSize;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDepth;
  varying float vCursorGlow;

  void main() {
    // Aspect-exact frameless rounded rectangle mask (matching Jesper)
    vec2 halfSize = uSize * 0.5;
    vec2 p = (vUv - 0.5) * uSize;
    float cornerR = 0.125;
    vec2 q = abs(p) - (halfSize - vec2(cornerR));
    float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - cornerR;

    float aa = max(fwidth(sdf), 0.004);
    float mask = 1.0 - smoothstep(-aa, aa, sdf);
    if (mask < 0.01) discard;

    vec3 col = texture2D(uTexture, vUv).rgb;

    // Signature Jesper directional studio lighting across the 3D S-wave + cursor ripple specular
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.24, 0.26, 0.94));
    vec3 H = normalize(L + V);

    float ndl = max(dot(N, L), 0.0);
    float depthShade = smoothstep(-0.95, 0.72, vDepth);
    float light = mix(0.46, 1.06, ndl * 0.62 + depthShade * 0.38);

    // Glossy specular sheen gliding across curved crests AND localized circular hover sheen under cursor
    float spec = pow(max(dot(N, H), 0.0), 30.0) * 0.14;
    float cursorSheen = vCursorGlow * 0.11;

    col = col * light + vec3(1.0) * (spec + cursorSheen);

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;

// ============================================================================
// FULL-SCREEN POST-PROCESSING FBO SHADER
// Gravitational-Lens Chromatic Vortex + Central Shockwave Pulse on Duck Click!
// ============================================================================

export const vortexPostVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const vortexPostFragmentShader = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform float uTime;
  uniform float uVortex;
  uniform float uVortexPulse; // Damped elastic shockwave strength (0 -> ~1 -> -0.15 -> 0) on duck click!
  uniform float uVortexWave;  // Expanding radial ring phase (0 -> 1) on duck click!
  uniform vec2 uPointer;      // Normalized cursor (-1..1) for fluid ring distortion near cursor
  uniform float uVelocity;
  uniform vec2 uResolution;
  uniform float uDegauss;

  varying vec2 vUv;

  vec2 applyVortexUV(vec2 uv, float aspect, float strength, float caOffset, float pulse, float wave) {
    vec2 p = uv - 0.5;
    p.x *= aspect;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Fluid cursor perturbation along the circular ring (Jesper Profile signature)
    vec2 ptr = uPointer * vec2(aspect * 0.5, 0.5);
    float ptrDist = length(p - ptr);
    float ptrPull = exp(-ptrDist * ptrDist * 5.2) * 0.045 * strength;

    // Elastic hole breathing + concentric shockwave ripple radiating from center on duck click!
    float holeRadius = (0.34 + pulse * 0.075) * strength;
    float ringBand = smoothstep(holeRadius + 0.28 + abs(pulse) * 0.08, holeRadius, r);

    float waveFront = 0.24 + wave * 0.58;
    float shockRing = exp(-pow((r - waveFront) * 14.0, 2.0)) * (1.0 - wave) * abs(pulse) * 1.35;

    float swirl =
      ringBand * strength * (1.85 + pulse * 0.85 + caOffset * 3.8) +
      sin(ang * 3.0 + uTime * 0.45) * 0.06 * ringBand * strength +
      shockRing * (1.25 + caOffset * 8.0) +
      ptrPull * 3.2;

    float newR =
      r +
      ringBand * (0.28 + pulse * 0.09 + caOffset) * strength +
      shockRing * (0.11 + caOffset * 1.4) +
      ptrPull;

    vec2 warped = vec2(cos(ang + swirl), sin(ang + swirl)) * newR;
    warped.x /= aspect;
    return warped + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    vec3 col;
    if (uVortex > 0.005) {
      float pulse = uVortexPulse * uVortex;
      float wave = uVortexWave;

      // Chromatic RGB dispersion swells lusciously during the central duck-click pulse!
      float ca = (0.032 + abs(pulse) * 0.038) * uVortex;
      vec2 uvR = applyVortexUV(uv, aspect, uVortex, ca, pulse, wave);
      vec2 uvG = applyVortexUV(uv, aspect, uVortex, 0.0, pulse, wave);
      vec2 uvB = applyVortexUV(uv, aspect, uVortex, -ca, pulse, wave);

      float r = texture2D(tDiffuse, clamp(uvR, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, clamp(uvG, 0.001, 0.999)).g;
      float b = texture2D(tDiffuse, clamp(uvB, 0.001, 0.999)).b;
      col = vec3(r, g, b);

      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
      float dist = length(p);
      float holeScale = (1.0 + pulse * 0.16) * uVortex;
      float holeMask = smoothstep(0.285 * holeScale, 0.37 * holeScale, dist);
      float rimGlow = exp(-pow((dist - 0.355 * holeScale) * 18.0, 2.0)) * uVortex * (1.0 + abs(pulse) * 0.95);

      // Luminous concentric shockwave shimmer racing outward when a duck is clicked
      float waveFront = 0.28 + wave * 0.52;
      float shockGlow = exp(-pow((dist - waveFront) * 20.0, 2.0)) * (1.0 - wave) * abs(pulse) * 0.85 * uVortex;

      float angle = atan(p.y, p.x);
      vec3 spectrum = vec3(
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + pulse * 2.4),
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + pulse * 2.4 + 2.094),
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + pulse * 2.4 + 4.188)
      );

      col = col * mix(1.0, holeMask, uVortex)
          + (col * 0.75 + spectrum * 0.42) * rimGlow
          + spectrum * shockGlow;
    } else {
      col = texture2D(tDiffuse, uv).rgb;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;
