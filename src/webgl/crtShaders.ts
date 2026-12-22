// ============================================================================
// PORTIFOLIO-02 · EXACT JESPER LANDBERG RIBBON CURVATURE & FRAMELESS CARDS
// ============================================================================

export const floorVertexShader = /* glsl */ `
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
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
// EXACT JESPER LANDBERG 3D S-WAVE RIBBON VERTEX SHADER (WITH HEALTHY LIMITER)
// Pronounced sculptural S-wave even at rest + smooth tanh-capped scroll flex
// ============================================================================

export const crtCardVertexShader = /* glsl */ `
  uniform float uVelocity;
  uniform float uScroll;
  uniform float uHover;
  uniform float uTime;
  uniform float uExpand;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDepth;

  // Smooth hyperbolic tangent soft-limiter: mathematically guarantees distortion NEVER explodes
  float softCap(float x) {
    float e2 = exp(clamp(2.0 * x, -12.0, 12.0));
    return (e2 - 1.0) / (e2 + 1.0);
  }

  vec3 deformRibbon(vec3 p) {
    float wx = p.x;
    float ly = p.y;
    float lz = p.z;

    // Flatten smoothly to 0 when a card expands into the Case Study sheet
    float mask = 1.0 - uExpand;

    // Healthy bounded velocity envelope strictly in (-1.0, +1.0) regardless of scroll speed!
    float vCap = softCap(uVelocity * 0.42);
    float vMag = abs(vCap);

    // 1. SIGNATURE RESTING S-WAVE (identical to jesperlandberg.com reference screenshot!)
    // Bold convex crest on left-center (wx ~ -1.3), graceful concave valley on right-center (wx ~ +2.7)
    float restWaveZ = sin(wx * 0.78 + 2.58) * 0.66;

    // 2. HEALTHY BOUNDED SCROLL BILLOWING (deepens wave organically without ever breaking geometry)
    float phase = uScroll * 0.28;
    float dynamicZ =
      sin(wx * 0.82 + 2.55 - phase) * vMag * 0.34 +
      cos(wx * 0.48 + phase * 0.6) * vCap * 0.16;

    float dynamicY = sin(wx * 0.78 - phase) * vMag * 0.075;

    // 3. CONTROLLED SILK TORSION (strictly capped to <= ~19 degrees — graceful, never tangled!)
    float flankWeight = 0.55 + 0.45 * smoothstep(0.5, 4.2, abs(wx));
    float twistAngle = sin(wx * 0.68 - phase * 0.85) * vCap * 0.33 * flankWeight * mask;

    float cT = cos(twistAngle);
    float sT = sin(twistAngle);
    float rotY = ly * cT - lz * sT;
    float rotZ = ly * sT + lz * cT;

    // 4. Subtle silky vertical S-flex along inter-card gaps during drag/scroll (capped <= 0.08)
    float shearX = sin(ly * 1.65 + wx * 0.52 - phase) * vCap * 0.078 * mask;

    vec3 outP;
    outP.x = wx + shearX;
    outP.y = rotY + dynamicY * mask;
    outP.z = rotZ + (restWaveZ + dynamicZ) * mask;
    return outP;
  }

  void main() {
    vUv = uv;

    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 baseP = wp.xyz;

    // Exact analytical surface normals via finite differences for true gallery chiaroscuro shading
    float eps = 0.025;
    vec3 pos = deformRibbon(baseP);
    vec3 posX = deformRibbon(baseP + vec3(eps, 0.0, 0.0));
    vec3 posY = deformRibbon(baseP + vec3(0.0, eps, 0.0));

    vec3 tangent = normalize(posX - pos);
    vec3 bitangent = normalize(posY - pos);
    vec3 worldNormal = normalize(cross(tangent, bitangent));

    // Subtle lift on hover
    pos.z += uHover * 0.09 * (1.0 - uExpand);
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
  uniform vec2 uSize; // (cardWidth, cardHeight) for aspect-perfect uniform corner radius!

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDepth;

  void main() {
    // Aspect-exact frameless rounded rectangle mask (pure full-bleed card, zero bezel, matching Jesper!)
    vec2 halfSize = uSize * 0.5;
    vec2 p = (vUv - 0.5) * uSize;
    float cornerR = 0.125; // Crisp ~20px editorial rounded corners proportional to taller cards
    vec2 q = abs(p) - (halfSize - vec2(cornerR));
    float sdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - cornerR;

    float aa = max(fwidth(sdf), 0.004);
    float mask = 1.0 - smoothstep(-aa, aa, sdf);
    if (mask < 0.01) discard;

    // Crystal-clear full-bleed artwork (zero CRT scanlines, zero barrel blur, zero RGB split)
    vec3 col = texture2D(uTexture, vUv).rgb;

    // Signature Jesper Landberg directional studio lighting across the 3D S-wave!
    // Crests forward (+Z) glow crisp & bright; concave valleys (-Z) drop into rich velvety shadow!
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.24, 0.26, 0.94));
    vec3 H = normalize(L + V);

    float ndl = max(dot(N, L), 0.0);
    // Combine slope shading + Z-depth falloff so the concave trough has authentic sculptural depth
    float depthShade = smoothstep(-0.95, 0.72, vDepth);
    float light = mix(0.46, 1.06, ndl * 0.62 + depthShade * 0.38);

    // Soft glossy specular sheen gliding across curved crests
    float spec = pow(max(dot(N, H), 0.0), 30.0) * 0.14;

    col = col * (light + uHover * 0.06) + vec3(1.0) * spec;

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;

// ============================================================================
// FULL-SCREEN POST-PROCESSING FBO SHADER
// Gravitational-Lens Chromatic Vortex (Profile / Radio) + Pure Clean Pass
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
  uniform float uVelocity;
  uniform vec2 uResolution;
  uniform float uDegauss;

  varying vec2 vUv;

  vec2 applyVortexUV(vec2 uv, float aspect, float strength, float caOffset) {
    vec2 p = uv - 0.5;
    p.x *= aspect;
    float r = length(p);
    float ang = atan(p.y, p.x);

    float holeRadius = 0.34 * strength;
    float ringBand = smoothstep(holeRadius + 0.26, holeRadius, r);

    float swirl = ringBand * strength * (1.85 + caOffset * 3.5) + sin(ang * 3.0 + uTime * 0.45) * 0.06 * ringBand * strength;
    float newR = r + ringBand * (0.28 + caOffset) * strength;

    vec2 warped = vec2(cos(ang + swirl), sin(ang + swirl)) * newR;
    warped.x /= aspect;
    return warped + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    vec3 col;
    if (uVortex > 0.005) {
      float ca = 0.032 * uVortex;
      vec2 uvR = applyVortexUV(uv, aspect, uVortex, ca);
      vec2 uvG = applyVortexUV(uv, aspect, uVortex, 0.0);
      vec2 uvB = applyVortexUV(uv, aspect, uVortex, -ca);

      float r = texture2D(tDiffuse, clamp(uvR, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, clamp(uvG, 0.001, 0.999)).g;
      float b = texture2D(tDiffuse, clamp(uvB, 0.001, 0.999)).b;
      col = vec3(r, g, b);

      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
      float dist = length(p);
      float holeMask = smoothstep(0.285 * uVortex, 0.37 * uVortex, dist);
      float rimGlow = exp(-pow((dist - 0.355 * uVortex) * 18.0, 2.0)) * uVortex;

      float angle = atan(p.y, p.x);
      vec3 spectrum = vec3(
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6),
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + 2.094),
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + 4.188)
      );

      col = col * mix(1.0, holeMask, uVortex) + (col * 0.75 + spectrum * 0.38) * rimGlow;
    } else {
      // Pure razor-clean pass (zero grain/scanlines/CA on carousel, 100% faithful to Jesper!)
      col = texture2D(tDiffuse, uv).rgb;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;
