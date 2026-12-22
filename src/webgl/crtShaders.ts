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

    // CRT glass pillow bulge on the individual monitor tube itself (subtle & crisp)
    vec2 localC = uv * 2.0 - 1.0;
    float crtBulge = max(0.0, 1.0 - dot(localC, localC) * 0.45) * 0.085;
    curvedZ += crtBulge + uHover * 0.16;

    // Subtle kinetic shear/wave proportional to drag/wheel velocity
    float velClamp = clamp(uVelocity, -2.5, 2.5);
    float wave = sin(uv.y * 3.1415926) * velClamp * 0.08;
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

    // Rounded retro 90s studio TV casing (matching portifolio-01 matte off-white CRT!)
    vec2 centered = uv * 2.0 - 1.0;
    vec2 boxSize = vec2(0.96, 0.95);
    float radius = 0.09;
    vec2 q = abs(centered) - (boxSize - vec2(radius));
    float outerSdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    if (outerSdf > 0.04) discard;

    // Recessed CRT glass opening shifted slightly up to leave space for the classic retro chin & controls
    vec2 screenCenter = centered - vec2(0.0, 0.045);
    vec2 screenBox = vec2(0.875, 0.805);
    float screenRadius = 0.055;
    vec2 qs = abs(screenCenter) - (screenBox - vec2(screenRadius));
    float innerSdf = length(max(qs, 0.0)) + min(max(qs.x, qs.y), 0.0) - screenRadius;

    float outerMask = 1.0 - smoothstep(0.03, 0.04, outerSdf);
    float glassMask = 1.0 - smoothstep(-0.008, 0.008, innerSdf);

    // Gentle, crisp glass curvature (65% lighter CRT distortion so artwork reads razor-sharp!)
    vec2 glassUv = (screenCenter / screenBox) * 0.5 + 0.5;
    vec2 gc = glassUv * 2.0 - 1.0;
    float r2 = dot(gc, gc);
    vec2 warpedUv = gc * (1.0 + r2 * 0.018) * 0.5 + 0.5;

    // Slight hover zoom
    warpedUv = (warpedUv - 0.5) * mix(1.0, 0.96, uHover) + 0.5;

    // Aspect-correct cover mapping
    float planeAspect = uAspect.x;
    float imgAspect = max(uAspect.y, 0.1);
    vec2 scale = vec2(1.0);
    if (planeAspect > imgAspect) scale.y = imgAspect / planeAspect;
    else scale.x = planeAspect / imgAspect;
    vec2 coverUv = (warpedUv - 0.5) * scale + 0.5;

    // Ultra-refined chromatic split (virtually clean at rest, subtle hint only while dragging fast)
    float ca = 0.00035 + abs(vBend) * 0.0024 + uHover * 0.0005;
    float r = texture2D(uTexture, coverUv + vec2(ca, 0.0)).r;
    float g = texture2D(uTexture, coverUv).g;
    float b = texture2D(uTexture, coverUv - vec2(ca, 0.0)).b;
    vec3 imgCol = vec3(r, g, b);

    // Whisper-subtle CRT scanlines (refined, never muddy or noisy)
    float scan = sin(glassUv.y * 240.0 + uTime * 1.4) * 0.5 + 0.5;
    imgCol *= 0.968 + scan * 0.032;

    // Soft glass edge shadow keeping corners bright and crisp
    float tubeVig = smoothstep(1.48, 0.45, length(gc * vec2(1.0, 1.04)));
    imgCol *= mix(0.84, 1.04 + uHover * 0.05, tubeVig);

    // Gentle curved studio glass reflection
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.6, 0.85, 1.0));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0);
    float glossBand = smoothstep(0.26, 0.0, abs((glassUv.x * 0.75 - glassUv.y * 0.55) + 0.24)) * 0.045;
    imgCol += vec3(0.98, 0.97, 0.95) * (spec * 0.14 + glossBand);

    // Beloved Vintage 90s Studio Off-White / Warm-Beige CRT TV Casing (#EAE5DC -> #CFC8BC)
    float bevelLight = clamp(0.55 + centered.y * 0.30 - centered.x * 0.16, 0.0, 1.0);
    vec3 shellBase = mix(vec3(0.75, 0.72, 0.67), vec3(0.92, 0.90, 0.86), bevelLight);

    // Subtle outer chamfer shadow & inner deep plastic recess around glass
    float outerShadow = smoothstep(-0.02, 0.035, outerSdf);
    vec3 bezelCol = mix(shellBase, shellBase * 0.68, outerShadow * 0.7);

    // Dark recessed lip directly framing the curved glass tube
    float recessBand = smoothstep(0.042, 0.0, innerSdf) * (1.0 - glassMask);
    bezelCol = mix(bezelCol, vec3(0.24, 0.22, 0.21), recessBand * 0.82);

    // Subtle horizontal chin seam line along lower front panel (like our 3D PATO-CRT 94 TV!)
    float chinSeam = smoothstep(0.008, 0.0, abs(centered.y + 0.79)) * step(abs(centered.x), 0.93);
    bezelCol = mix(bezelCol, shellBase * 0.72, chinSeam * 0.75);

    // Two tiny sculpted retro dial buttons (CH- / CH+) on lower right bezel
    float d1 = length((centered - vec2(0.46, -0.875)) * vec2(1.0, 1.45));
    float d2 = length((centered - vec2(0.58, -0.875)) * vec2(1.0, 1.45));
    float knob1 = smoothstep(0.036, 0.024, d1);
    float knob2 = smoothstep(0.036, 0.024, d2);
    float knobRing1 = smoothstep(0.042, 0.034, d1) * (1.0 - knob1);
    float knobRing2 = smoothstep(0.042, 0.034, d2) * (1.0 - knob2);
    bezelCol = mix(bezelCol, shellBase * 0.62, (knobRing1 + knobRing2) * 0.85);
    bezelCol = mix(bezelCol, vec3(0.96, 0.94, 0.90), (knob1 + knob2) * 0.9);

    // Tiny glowing cyan power LED
    float ledDist = length((centered - vec2(0.70, -0.875)) * vec2(1.0, 1.55));
    float led = smoothstep(0.020, 0.006, ledDist);
    bezelCol = mix(bezelCol, vec3(0.24, 0.95, 0.72), led);
    bezelCol += vec3(0.24, 0.95, 0.72) * smoothstep(0.048, 0.008, ledDist) * 0.35;

    // Iconic amber square power / open button on lower right corner of the TV
    vec2 btnQ = abs(centered - vec2(0.82, -0.875)) - vec2(0.036, 0.028);
    float btnSdf = length(max(btnQ, 0.0)) + min(max(btnQ.x, btnQ.y), 0.0);
    float btnMask = 1.0 - smoothstep(-0.004, 0.006, btnSdf);
    vec3 btnCol = mix(vec3(0.98, 0.76, 0.22), vec3(1.0, 0.85, 0.35), uHover);
    bezelCol = mix(bezelCol, btnCol, btnMask);

    // Subtle warm glow around bezel edge on hover
    float hoverRim = smoothstep(0.02, 0.0, abs(outerSdf - 0.022)) * uHover;
    bezelCol += uAccent * hoverRim * 0.32;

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
      float ca = 0.00025 + min(abs(uVelocity) * 0.0012, 0.0026);
      vec2 fromCenter = uv - 0.5;
      float r = texture2D(tDiffuse, uv + fromCenter * ca).r;
      float g = texture2D(tDiffuse, uv).g;
      float b = texture2D(tDiffuse, uv - fromCenter * ca).b;
      col = vec3(r, g, b);
    }

    // Ultra-subtle cinema texture (clean & sharp, never overpowering)
    float scan = sin(uv.y * uResolution.y * 0.75) * 0.5 + 0.5;
    col *= 0.988 + scan * 0.012;

    float grain = (hash12(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.014;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;
