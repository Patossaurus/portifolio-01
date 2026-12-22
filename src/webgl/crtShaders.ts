// ============================================================================
// PORTIFOLIO-02 · JESPER LANDBERG × CRT MONITORS — CUSTOM WEBGL2 GLSL SHADERS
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
    // Scroll-coupled infinite perspective wireframe grid floor
    vec2 coord = vec2(vWorldPos.x * 0.72 + uScrollX * 0.72, vWorldPos.z * 0.72);
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.0005));
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    // Distance horizon fade into pure obsidian #000
    float dist = length(vec2(vWorldPos.x * 0.55, vWorldPos.z + 1.5));
    float fog = exp(-dist * 0.22);

    // Soft ambient CRT glow reflection cast directly beneath the floating curved screens
    float bandZ = exp(-pow((vWorldPos.z + 0.35) * 0.65, 2.0));
    float bandX = exp(-pow(vWorldPos.x * 0.24, 2.0));
    float glow = bandZ * bandX;

    vec3 reflection = mix(uAccentA, uAccentB, smoothstep(-3.0, 3.0, vWorldPos.x)) * glow * 0.22;
    vec3 gridCol = vec3(0.28, 0.30, 0.32) * line * 0.65;
    gridCol += mix(vec3(0.24, 0.95, 0.72), vec3(1.0, 0.78, 0.24), glow) * line * glow * 0.45;

    vec3 col = (gridCol + reflection) * fog * (1.0 - uVortex * 0.35);
    float alpha = clamp((line * 0.75 + glow * 0.32) * fog, 0.0, 1.0);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// CURVED 3D CRT TUBE SCREEN CARD SHADER
// Cylindrical wrap + velocity wave + rounded CRT glass tube + phosphor scanlines
// ============================================================================

export const crtCardVertexShader = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTime;
  uniform float uCurveRadius;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vBend;

  void main() {
    vUv = uv;

    // World space position BEFORE cylindrical panorama curvature
    vec4 wp = modelMatrix * vec4(position, 1.0);

    // Wrap cards smoothly onto a concave panoramic cylinder around the viewer (Jesper signature!)
    float x = wp.x;
    float angle = x / uCurveRadius;
    float curvedX = sin(angle) * uCurveRadius;
    float curvedZ = wp.z - (1.0 - cos(angle)) * uCurveRadius * 0.92;

    // CRT glass pillow bulge on the individual monitor tube itself
    vec2 localC = uv * 2.0 - 1.0;
    float crtBulge = max(0.0, 1.0 - dot(localC, localC) * 0.45) * 0.14;
    curvedZ += crtBulge + uHover * 0.14;

    // Subtle kinetic shear/wave proportional to drag/wheel velocity
    float velClamp = clamp(uVelocity, -2.5, 2.5);
    float wave = sin(uv.y * 3.1415926) * velClamp * 0.12;
    curvedX -= wave;

    wp.x = curvedX;
    wp.z = curvedZ;

    vBend = velClamp;
    vec4 mvPos = viewMatrix * wp;
    vViewPos = -mvPos.xyz;

    // Approximate curved surface normal for glass specular glare
    vec3 n = normalize(vec3(-sin(angle) + localC.x * 0.22, localC.y * 0.18, cos(angle)));
    vNormal = normalize(mat3(viewMatrix) * n);

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const crtCardFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uOpacity;
  uniform vec2 uAspect; // (planeAspect, imageAspect)
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vBend;

  void main() {
    vec2 uv = vUv;

    // Rounded CRT screen mask + sleek dark retro monitor bezel frame
    vec2 centered = uv * 2.0 - 1.0;
    vec2 boxSize = vec2(0.95, 0.94);
    float radius = 0.085;
    vec2 q = abs(centered) - (boxSize - vec2(radius));
    float outerSdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    if (outerSdf > 0.045) discard;

    // Inner recessed CRT glass opening
    vec2 screenBox = vec2(0.905, 0.875);
    float screenRadius = 0.068;
    vec2 qs = abs(centered) - (screenBox - vec2(screenRadius));
    float innerSdf = length(max(qs, 0.0)) + min(max(qs.x, qs.y), 0.0) - screenRadius;

    // CRT matte retro monitor casing around the glass tube
    float outerMask = 1.0 - smoothstep(0.036, 0.045, outerSdf);
    float glassMask = 1.0 - smoothstep(-0.008, 0.008, innerSdf);

    // Subtle CRT barrel warp inside glass UV
    vec2 glassUv = (centered / screenBox) * 0.5 + 0.5;
    vec2 gc = glassUv * 2.0 - 1.0;
    float r2 = dot(gc, gc);
    vec2 warpedUv = gc * (1.0 + r2 * 0.06) * 0.5 + 0.5;

    // Slight hover zoom
    warpedUv = (warpedUv - 0.5) * mix(1.0, 0.94, uHover) + 0.5;

    // Aspect-correct cover mapping
    float planeAspect = uAspect.x;
    float imgAspect = max(uAspect.y, 0.1);
    vec2 scale = vec2(1.0);
    if (planeAspect > imgAspect) scale.y = imgAspect / planeAspect;
    else scale.x = planeAspect / imgAspect;
    vec2 coverUv = (warpedUv - 0.5) * scale + 0.5;

    // Velocity + hover RGB phosphor chromatic split
    float ca = 0.0018 + abs(vBend) * 0.0055 + uHover * 0.0022;
    float r = texture2D(uTexture, coverUv + vec2(ca, 0.0)).r;
    float g = texture2D(uTexture, coverUv).g;
    float b = texture2D(uTexture, coverUv - vec2(ca, 0.0)).b;
    vec3 imgCol = vec3(r, g, b);

    // Authentic CRT scanlines + fine phosphor aperture grille
    float scan = sin(glassUv.y * 280.0 + uTime * 2.5) * 0.5 + 0.5;
    float grille = sin(glassUv.x * 460.0) * 0.5 + 0.5;
    imgCol *= 0.89 + scan * 0.11;
    imgCol *= 0.95 + grille * 0.05;

    // Subtle glass inner-edge shadow vignette
    float tubeVig = smoothstep(1.38, 0.42, length(gc * vec2(1.02, 1.06)));
    imgCol *= mix(0.55, 1.08 + uHover * 0.08, tubeVig);

    // Studio curved glass specular sheen
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.6, 0.85, 1.0));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 34.0);
    float glossBand = smoothstep(0.28, 0.0, abs((glassUv.x * 0.75 - glassUv.y * 0.55) + 0.22)) * 0.085;
    imgCol += vec3(0.95, 0.97, 1.0) * (spec * 0.22 + glossBand);

    // Outer CRT monitor bezel shading (sleek warm-charcoal retro studio monitor bezel)
    float bevelLight = clamp(0.5 + centered.y * 0.28 - centered.x * 0.18, 0.0, 1.0);
    vec3 bezelCol = mix(vec3(0.08, 0.078, 0.088), vec3(0.18, 0.175, 0.19), bevelLight);
    // Crisp inner recessed lip line + subtle glowing accent rim on hover
    float rimLine = smoothstep(0.015, 0.0, abs(innerSdf));
    bezelCol += mix(vec3(0.28, 0.27, 0.30), uAccent, 0.25 + uHover * 0.75) * rimLine * 0.65;

    // Tiny glowing power LED at bottom-right of bezel
    vec2 ledPos = vec2(0.84, -0.905);
    float ledDist = length((centered - ledPos) * vec2(1.0, 1.6));
    float led = smoothstep(0.022, 0.005, ledDist);
    bezelCol += mix(vec3(0.24, 0.95, 0.72), vec3(1.0, 0.78, 0.24), uHover) * led * 1.4;

    vec3 finalCol = mix(bezelCol, imgCol, glassMask);

    gl_FragColor = vec4(finalCol, outerMask * uOpacity);
  }
`;

// ============================================================================
// FULL-SCREEN POST-PROCESSING FBO SHADER
// Jesper Landberg Signature Gravitational-Lens Chromatic RGB Vortex + CRT Pass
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
  uniform float uVortex;     // 0.0 = normal carousel/full, 1.0 = Profile / Radio black-hole vortex!
  uniform float uVelocity;
  uniform vec2 uResolution;
  uniform float uDegauss;    // Brief CRT degauss pulse on mode switch

  varying vec2 vUv;

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 applyVortexUV(vec2 uv, float aspect, float strength, float caOffset) {
    vec2 p = uv - 0.5;
    p.x *= aspect;
    float r = length(p);
    float ang = atan(p.y, p.x);

    // Gravitational Einstein-ring lens pulling background light around a pure black core
    float holeRadius = 0.34 * strength;
    float ringBand = smoothstep(holeRadius + 0.26, holeRadius, r);

    // Swirl twist + radial pinch
    float swirl = ringBand * strength * (1.85 + caOffset * 3.5) + sin(ang * 3.0 + uTime * 0.45) * 0.06 * ringBand * strength;
    float newR = r + ringBand * (0.28 + caOffset) * strength;

    vec2 warped = vec2(cos(ang + swirl), sin(ang + swirl)) * newR;
    warped.x /= aspect;
    return warped + 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Brief CRT degauss wave when switching modes
    if (uDegauss > 0.005) {
      uv.x += sin(uv.y * 28.0 + uTime * 35.0) * 0.012 * uDegauss;
    }

    vec3 col;
    if (uVortex > 0.005) {
      // Dramatic chromatic RGB Einstein-ring gravitational lens (Jesper Profile/Newsletter signature!)
      float ca = 0.032 * uVortex;
      vec2 uvR = applyVortexUV(uv, aspect, uVortex, ca);
      vec2 uvG = applyVortexUV(uv, aspect, uVortex, 0.0);
      vec2 uvB = applyVortexUV(uv, aspect, uVortex, -ca);

      float r = texture2D(tDiffuse, clamp(uvR, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, clamp(uvG, 0.001, 0.999)).g;
      float b = texture2D(tDiffuse, clamp(uvB, 0.001, 0.999)).b;
      col = vec3(r, g, b);

      // Pure black event horizon core + luminous chromatic rim around the ring
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
      float dist = length(p);
      float holeMask = smoothstep(0.285 * uVortex, 0.37 * uVortex, dist);
      float rimGlow = exp(-pow((dist - 0.355 * uVortex) * 18.0, 2.0)) * uVortex;

      // Subtle iridescent CRT phosphor shimmer along the ring edge
      float angle = atan(p.y, p.x);
      vec3 spectrum = vec3(
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6),
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + 2.094),
        0.5 + 0.5 * sin(angle * 2.0 + uTime * 0.6 + 4.188)
      );

      col = col * mix(1.0, holeMask, uVortex) + (col * 0.75 + spectrum * 0.38) * rimGlow;
    } else {
      float ca = 0.0008 + min(abs(uVelocity) * 0.0025, 0.0055);
      vec2 fromCenter = uv - 0.5;
      float r = texture2D(tDiffuse, uv + fromCenter * ca).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - fromCenter * ca).b;
      col = vec3(r, g, b);
    }

    // Ultra-refined CRT scanline texture & cinema grain (never muddy)
    float scan = sin(uv.y * uResolution.y * 0.85) * 0.5 + 0.5;
    col *= 0.96 + scan * 0.04;

    float grain = (hash12(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.022;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;
