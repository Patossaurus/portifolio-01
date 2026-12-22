// ============================================================================
// PORTIFOLIO-02 · JESPER LANDBERG EXACT 3D RIBBON SCROLL × BLACK CRT MONITORS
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
    // Scroll-coupled infinite perspective wireframe grid floor (Jesper signature)
    vec2 coord = vec2(vWorldPos.x * 0.72 + uScrollX * 0.72, vWorldPos.z * 0.72);
    vec2 grid = abs(fract(coord - 0.5) - 0.5) / max(fwidth(coord), vec2(0.0005));
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    // Distance horizon fade into pure #000000
    float dist = length(vec2(vWorldPos.x * 0.48, vWorldPos.z + 1.4));
    float fog = exp(-dist * 0.24);

    // Soft ambient glow cast onto the grid lines directly beneath the floating screens
    float bandZ = exp(-pow((vWorldPos.z + 0.35) * 0.65, 2.0));
    float bandX = exp(-pow(vWorldPos.x * 0.24, 2.0));
    float glow = bandZ * bandX;

    vec3 reflection = mix(uAccentA, uAccentB, smoothstep(-3.0, 3.0, vWorldPos.x)) * glow * 0.16;
    vec3 gridCol = vec3(0.24, 0.25, 0.27) * line * 0.58;
    gridCol += mix(uAccentA, uAccentB, smoothstep(-2.5, 2.5, vWorldPos.x)) * line * glow * 0.38;

    vec3 col = (gridCol + reflection) * fog * (1.0 - uVortex * 0.35);
    float alpha = clamp((line * 0.72 + glow * 0.26) * fog, 0.0, 1.0);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// JESPER LANDBERG CONTINUOUS 3D SILK-RIBBON VERTEX SHADER + BLACK CRT MONITOR
// Analytical surface normals via finite differences for true specular crests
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
  varying float vCrest;

  // Continuous world-space 3D ribbon + helical twist deformation matching jesperlandberg.com
  // Input: p = (worldX, localY, localZ)
  vec3 deformRibbon(vec3 p) {
    float wx = p.x;
    float ly = p.y;
    float lz = p.z;

    // Flatten smoothly to 0 when the card expands into the Case Study sheet
    float ribbonMask = 1.0 - uExpand;

    float vSigned = clamp(uVelocity, -2.6, 2.6);
    float vMag = abs(vSigned);
    // Smooth nonlinear boost so light drags feel supple and fast wheel bursts create full dramatic silk waves
    float vEnergy = pow(min(vMag * 0.85, 1.65), 1.15);

    // Phase travels continuously with scroll so waves flow organically across card seams
    float phase = uScroll * 0.36;

    // 1. Subtle resting S-wave (never rigid/flat even at rest, exactly like Jesper's homepage)
    float restZ = sin(wx * 0.68 + 0.85) * 0.22 + cos(wx * 0.34) * 0.08;
    float restTwist = sin(wx * 0.52 + 0.65) * 0.045;

    // 2. Dynamic velocity-driven 3D billowing Z-wave + subtle vertical undulation
    float wavePhase = wx * 0.74 - phase;
    float billowZ =
      sin(wavePhase + ly * 0.32 * sign(vSigned + 0.0001)) * vEnergy * 0.92 +
      cos(wx * 0.44 + phase * 0.65) * vEnergy * 0.38;

    float waveY =
      sin(wavePhase * 0.85 + 0.6) * vEnergy * 0.16;

    // 3. Signature helical X-axis ribbon torsion (curls outer/trailing flanks into sleek twisted silk!)
    float twistWave = sin(wx * 0.56 - phase * 0.9 + vSigned * 0.25);
    // Stronger torsion slightly off-center so the crest stays legible while flanks curl dramatically
    float flankFactor = 0.55 + 0.45 * smoothstep(0.4, 3.8, abs(wx));
    float twistAngle = (restTwist + twistWave * vEnergy * 0.68 * flankFactor) * ribbonMask;

    float cT = cos(twistAngle);
    float sT = sin(twistAngle);

    float localZ = lz;
    float rotY = ly * cT - localZ * sT;
    float rotZ = ly * sT + localZ * cT;

    // 4. Subtle S-curve horizontal shear along Y so inter-card gaps flex like fluid cloth during drag
    float shearX = sin(ly * 1.9 + wx * 0.55 - phase) * vSigned * 0.085 * ribbonMask;

    // 5. Gentle panoramic arc back on far edges so distant cards sweep gracefully into the void
    float edgeArcZ = -pow(abs(wx) * 0.22, 2.0) * 0.55 * ribbonMask;

    vec3 outP;
    outP.x = wx + shearX;
    outP.y = rotY + waveY * ribbonMask;
    outP.z = rotZ + (restZ + billowZ) * ribbonMask + edgeArcZ;
    return outP;
  }

  void main() {
    vUv = uv;

    // World space position (cards live centered at y = 0, z = 0 before deformation)
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec3 baseP = wp.xyz;

    // Subtle individual CRT glass pillow bulge (minimal & clean)
    vec2 localC = uv * 2.0 - 1.0;
    float crtBulge = max(0.0, 1.0 - dot(localC, localC) * 0.48) * 0.045 * (1.0 - uExpand);
    baseP.z += crtBulge;

    // Deform vertex + compute analytical surface normal via finite differences!
    float eps = 0.025;
    vec3 pos = deformRibbon(baseP);
    vec3 posX = deformRibbon(baseP + vec3(eps, 0.0, 0.0));
    vec3 posY = deformRibbon(baseP + vec3(0.0, eps, 0.0));

    vec3 tangent = normalize(posX - pos);
    vec3 bitangent = normalize(posY - pos);
    vec3 worldNormal = normalize(cross(tangent, bitangent));

    // Gentle hover lift toward camera
    pos.z += uHover * 0.12 * (1.0 - uExpand);

    // Expose crest depth for subtle atmospheric depth shading
    vCrest = pos.z;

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
  uniform vec3 uAccent;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vCrest;

  void main() {
    vec2 uv = vUv;

    // Sleek BLACK studio CRT monitor frame (original a9887bb aesthetic, refined & ultra-crisp)
    vec2 centered = uv * 2.0 - 1.0;
    vec2 boxSize = vec2(0.968, 0.955);
    float radius = 0.072;
    vec2 q = abs(centered) - (boxSize - vec2(radius));
    float outerSdf = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
    if (outerSdf > 0.032) discard;

    // Inner recessed CRT glass opening (generous screen area, thin sleek black studio bezel)
    vec2 screenBox = vec2(0.928, 0.892);
    float screenRadius = 0.056;
    vec2 qs = abs(centered) - (screenBox - vec2(screenRadius));
    float innerSdf = length(max(qs, 0.0)) + min(max(qs.x, qs.y), 0.0) - screenRadius;

    float outerMask = 1.0 - smoothstep(0.024, 0.032, outerSdf);
    float glassMask = 1.0 - smoothstep(-0.007, 0.007, innerSdf);

    // Map cleanly to inner glass UVs with very gentle CRT glass dome curvature (zero over-blur)
    vec2 glassUv = (centered / screenBox) * 0.5 + 0.5;
    vec2 gc = glassUv * 2.0 - 1.0;
    float r2 = dot(gc, gc);
    vec2 warpedUv = gc * (1.0 + r2 * 0.014) * 0.5 + 0.5;

    // Clean, razor-sharp sampling (zero RGB split / chromatic aberration on scroll, matching Jesper!)
    vec3 imgCol = texture2D(uTexture, clamp(warpedUv, 0.001, 0.999)).rgb;

    // Whisper-fine CRT phosphor scanlines (subtle, never distracting)
    float scan = sin(glassUv.y * 240.0 + uTime * 1.1) * 0.5 + 0.5;
    imgCol *= 0.976 + scan * 0.024;

    // Soft glass edge vignette
    float vig = smoothstep(1.58, 0.52, length(gc * vec2(1.0, 1.03)));
    imgCol *= mix(0.86, 1.04 + uHover * 0.06, vig);

    // Jesper Landberg signature directional shading + glossy crest specular highlight along the 3D ribbon!
    vec3 N = normalize(vNormal);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.35, 0.72, 0.92));
    vec3 H = normalize(L + V);

    float ndl = max(dot(N, L), 0.0);
    // Crests catch silky studio illumination; concave valleys drop into rich editorial shadow
    float ribbonLight = mix(0.56, 1.12, smoothstep(0.05, 0.98, ndl));
    float spec = pow(max(dot(N, H), 0.0), 36.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);

    // Apply silk-surface shading to screen glass
    imgCol *= ribbonLight;
    imgCol += vec3(0.96, 0.98, 1.0) * (spec * 0.22 + fresnel * 0.09);

    // Sleek matte-black retro studio CRT monitor bezel (original dark charcoal #121116 -> #26252B)
    float bevelLight = clamp(0.45 + centered.y * 0.26 - centered.x * 0.16, 0.0, 1.0);
    vec3 bezelCol = mix(vec3(0.055, 0.054, 0.064), vec3(0.145, 0.142, 0.158), bevelLight) * ribbonLight;
    bezelCol += vec3(0.92, 0.94, 0.98) * (spec * 0.28 + fresnel * 0.16);

    // Crisp recessed inner lip rim + subtle accent glow on hover
    float rimLine = smoothstep(0.013, 0.0, abs(innerSdf));
    bezelCol += mix(vec3(0.24, 0.24, 0.28), uAccent, 0.22 + uHover * 0.78) * rimLine * 0.62;

    // Subtle outer hairline chamfer edge catching light on the dark monitor shell
    float outerRim = smoothstep(0.016, 0.0, abs(outerSdf - 0.012));
    bezelCol += vec3(0.28, 0.29, 0.34) * outerRim * (0.35 + fresnel * 0.55);

    // Tiny glowing power LED at bottom-right of the black CRT bezel
    vec2 ledPos = vec2(0.865, -0.922);
    float ledDist = length((centered - ledPos) * vec2(1.0, 1.6));
    float led = smoothstep(0.020, 0.004, ledDist);
    bezelCol += mix(vec3(0.24, 0.95, 0.72), vec3(1.0, 0.78, 0.24), uHover) * led * 1.45;

    vec3 finalCol = mix(bezelCol, imgCol, glassMask);

    gl_FragColor = vec4(finalCol, outerMask * uOpacity);
  }
`;

// ============================================================================
// FULL-SCREEN POST-PROCESSING FBO SHADER
// Gravitational-Lens Chromatic Vortex (Profile / Radio) + Ultra-Clean Pass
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

    if (uDegauss > 0.005) {
      uv.x += sin(uv.y * 26.0 + uTime * 34.0) * 0.009 * uDegauss;
    }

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
      // Crystal-clear pass matching jesperlandberg.com (zero RGB chromatic split on carousel!)
      col = texture2D(tDiffuse, uv).rgb;
    }

    // Ultra-light cinema grain
    float grain = (hash12(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.011;
    col += grain;

    gl_FragColor = vec4(col, 1.0);
  }
`;
