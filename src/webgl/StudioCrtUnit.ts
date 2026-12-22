import * as THREE from 'three';

/**
 * Hard-Surface 3D Retro Studio CRT Monitor Unit (Sony GDM-FW900 / PVM / Braun inspired).
 * Shares GPU geometries, procedural ABS pebble-grain PBR textures, and materials across
 * all 12 carousel units so the entire panoramic gallery renders at locked 60 FPS.
 */

const studioScreenVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const studioScreenFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uOpacity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vec2 uv = vUv;
    vec2 gc = uv * 2.0 - 1.0;

    // Gentle optical glass dome distortion (clean, readable, zero over-baked blur)
    float r2 = dot(gc, gc);
    vec2 warpedUv = gc * (1.0 + r2 * 0.014) * 0.5 + 0.5;
    warpedUv = (warpedUv - 0.5) * mix(1.0, 0.968, uHover) + 0.5;

    // Crisp micro chromatic shift only on rapid drag
    float ca = 0.00025 + min(abs(uVelocity) * 0.0018, 0.0028);
    float r = texture2D(uTexture, warpedUv + vec2(ca, 0.0)).r;
    float g = texture2D(uTexture, warpedUv).g;
    float b = texture2D(uTexture, warpedUv - vec2(ca, 0.0)).b;
    vec3 col = vec3(r, g, b);

    // Whisper-fine CRT scanline texture
    float scan = sin(uv.y * 230.0 + uTime * 1.1) * 0.5 + 0.5;
    col *= 0.976 + scan * 0.024;

    // Subtle glass corner shading
    float vig = smoothstep(1.58, 0.48, length(gc * vec2(1.0, 1.04)));
    col *= mix(0.87, 1.04 + uHover * 0.06, vig);

    // Photographic curved-glass specular softbox reflection & Fresnel rim
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.7, 0.85, 1.0));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 54.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.6);
    float softbox = smoothstep(0.22, 0.0, abs((uv.x * 0.72 - uv.y * 0.52) + 0.26)) * 0.036;

    col += vec3(0.98, 0.97, 0.95) * (spec * 0.14 + softbox + fresnel * 0.10);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

function roundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function roundedHolePath(w: number, h: number, r: number, oy = 0): THREE.Path {
  const p = new THREE.Path();
  const x = -w / 2;
  const y = -h / 2 + oy;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y);
  p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r);
  p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h);
  p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r);
  p.quadraticCurveTo(x, y, x + r, y);
  return p;
}

/** True fluted knurled gear-profile shape for authentic mechanical rotary dials */
function knurledDialShape(outerR: number, innerR: number, flutes: number): THREE.Shape {
  const s = new THREE.Shape();
  const steps = flutes * 2;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  return s;
}

/** Procedural fine matte ABS injection-molded pebble grain bump texture */
function createAbsGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 112 + Math.floor(Math.random() * 32);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

/** Silk-screened retro badge decal for the lower chin bezel */
function createBrandDecalTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Subtle vintage RGB broadcast micro-bars + clean PATO-CRT 94 wordmark
  ctx.fillStyle = '#D9483B';
  ctx.fillRect(14, 22, 7, 20);
  ctx.fillStyle = '#2BB88A';
  ctx.fillRect(24, 22, 7, 20);
  ctx.fillStyle = '#E5A932';
  ctx.fillRect(34, 22, 7, 20);

  ctx.fillStyle = '#4A453D';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PATO-CRT 94', 52, 38);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp silk-screened industrial legend markings on the dark-graphite control bay faceplate */
function createControlLegendTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Subtle dial scale ticks around the two rotary knobs (x = 92 and x = 204 in 512px bay)
  ctx.strokeStyle = 'rgba(218, 210, 196, 0.42)';
  ctx.lineWidth = 2;
  for (const cx of [92, 204]) {
    for (let t = -4; t <= 4; t++) {
      const ang = -Math.PI / 2 + t * 0.48;
      const r1 = 36;
      const r2 = t % 2 === 0 ? 43 : 40;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, 68 + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, 68 + Math.sin(ang) * r2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(218, 210, 196, 0.62)';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TUNE', 92, 20);
  ctx.fillText('CONTRAST', 204, 20);
  ctx.fillText('SYNC', 316, 20);
  ctx.fillText('POWER', 428, 20);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface SharedCrtResources {
  shellMat: THREE.MeshStandardMaterial;
  trimMat: THREE.MeshStandardMaterial;
  bevelShadowMat: THREE.MeshStandardMaterial;
  bayPlateMat: THREE.MeshStandardMaterial;
  darkRecessMat: THREE.MeshStandardMaterial;
  ventDarkMat: THREE.MeshStandardMaterial;
  knobMat: THREE.MeshStandardMaterial;
  knobCapMat: THREE.MeshStandardMaterial;
  ivoryTickMat: THREE.MeshStandardMaterial;
  chromeMat: THREE.MeshStandardMaterial;
  powerBtnMat: THREE.MeshStandardMaterial;
  ledMat: THREE.MeshStandardMaterial;
  decalMat: THREE.MeshBasicMaterial;
  legendMat: THREE.MeshBasicMaterial;
  bezelGeo: THREE.ExtrudeGeometry;
  innerLipGeo: THREE.ExtrudeGeometry;
  shroudGeo: THREE.ExtrudeGeometry;
  cavityGeo: THREE.BoxGeometry;
  screenGeo: THREE.PlaneGeometry;
  chinGrooveGeo: THREE.BoxGeometry;
  casingSeamGeo: THREE.BoxGeometry;
  baySurroundGeo: THREE.ExtrudeGeometry;
  controlBayGeo: THREE.BoxGeometry;
  legendGeo: THREE.PlaneGeometry;
  knobWellGeo: THREE.CylinderGeometry;
  knobCollarGeo: THREE.CylinderGeometry;
  knobKnurlGeo: THREE.ExtrudeGeometry;
  knobCapGeo: THREE.CylinderGeometry;
  knobNotchGeo: THREE.BoxGeometry;
  ledBezelGeo: THREE.TorusGeometry;
  ledDomeGeo: THREE.SphereGeometry;
  powerHousingGeo: THREE.BoxGeometry;
  powerCapGeo: THREE.ExtrudeGeometry;
  powerSymbolGeo: THREE.BoxGeometry;
  speakerFrameGeo: THREE.BoxGeometry;
  speakerSlotGeo: THREE.BoxGeometry;
  midBodyGeo: THREE.BoxGeometry;
  rearTaperGeo: THREE.BoxGeometry;
  rearNeckGeo: THREE.BoxGeometry;
  sideVentGeo: THREE.BoxGeometry;
  topVentGeo: THREE.BoxGeometry;
  standGimbalGeo: THREE.CylinderGeometry;
  standCollarGeo: THREE.CylinderGeometry;
  standBaseGeo: THREE.ExtrudeGeometry;
  footGeo: THREE.CylinderGeometry;
  decalGeo: THREE.PlaneGeometry;
}

export function createSharedCrtResources(): SharedCrtResources {
  const grain = createAbsGrainTexture();

  // Authentic 1990s studio warm putty-beige ABS plastic (calibrated to never clip to flat white)
  const shellMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#C8BFAF'),
    roughness: 0.56,
    metalness: 0.04,
    bumpMap: grain,
    bumpScale: 0.005,
    envMapIntensity: 0.45
  });

  // Deeper recessed molding / rear housing tone for architectural depth & sculpted AO
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#A79E8E'),
    roughness: 0.64,
    metalness: 0.06,
    bumpMap: grain,
    bumpScale: 0.004,
    envMapIntensity: 0.4
  });

  // Recessed shadow groove & speaker tray tone
  const bevelShadowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#8A8173'),
    roughness: 0.74,
    metalness: 0.05,
    envMapIntensity: 0.3
  });

  // Satin brushed dark-graphite anodized control bay faceplate
  const bayPlateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2D2A31'),
    roughness: 0.5,
    metalness: 0.28,
    bumpMap: grain,
    bumpScale: 0.002,
    envMapIntensity: 0.75
  });

  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#19171D'),
    roughness: 0.68,
    metalness: 0.12,
    envMapIntensity: 0.45
  });

  const ventDarkMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#232026'),
    roughness: 0.9,
    metalness: 0.04,
    envMapIntensity: 0.2
  });

  // Satin machined aluminum/putty knurled dial body
  const knobMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9E9689'),
    roughness: 0.36,
    metalness: 0.42,
    envMapIntensity: 0.95
  });

  // Dark satin anodized top cap for rotary dials
  const knobCapMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3B3840'),
    roughness: 0.42,
    metalness: 0.25,
    envMapIntensity: 0.8
  });

  // Crisp ivory indicator bar recessed into the dial cap
  const ivoryTickMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#EDE6D8'),
    roughness: 0.35,
    metalness: 0.05
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#A8A298'),
    roughness: 0.22,
    metalness: 0.88,
    envMapIntensity: 1.25
  });

  // Tactile amber translucent-resin power switch keycap
  const powerBtnMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#E3A225'),
    emissive: new THREE.Color('#FF7A1A'),
    emissiveIntensity: 0.16,
    roughness: 0.28,
    metalness: 0.06,
    envMapIntensity: 0.9
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3CF2B8'),
    emissive: new THREE.Color('#3CF2B8'),
    emissiveIntensity: 2.1,
    roughness: 0.14,
    metalness: 0.1
  });

  const decalMat = new THREE.MeshBasicMaterial({
    map: createBrandDecalTexture(),
    transparent: true,
    depthWrite: false
  });

  const legendMat = new THREE.MeshBasicMaterial({
    map: createControlLegendTexture(),
    transparent: true,
    depthWrite: false
  });

  // Master dimensions: sleek widescreen broadcast studio CRT (Sony GDM-FW900 16:10 proportion)
  const outerW = 3.04;
  const outerH = 2.18;
  const screenW = 2.54;
  const screenH = 1.50;
  const screenY = 0.165;

  // 1. Sculpted Outer Front Bezel with smooth multi-segment bevel chamfer
  const bezelShape = roundedRectShape(outerW, outerH, 0.13);
  bezelShape.holes.push(roundedHolePath(screenW + 0.14, screenH + 0.14, 0.095, screenY));
  const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.058,
    bevelSize: 0.052,
    bevelSegments: 5,
    curveSegments: 18
  });
  bezelGeo.translate(0, 0, -0.02);

  // 2. Stepped Warm-Putty Inner Bezel Lip
  const innerLipShape = roundedRectShape(screenW + 0.18, screenH + 0.18, 0.1);
  innerLipShape.holes.push(roundedHolePath(screenW + 0.02, screenH + 0.02, 0.075, 0));
  const innerLipGeo = new THREE.ExtrudeGeometry(innerLipShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 14
  });

  // 3. Dark Inner CRT Tube Shroud framing the glass dome
  const shroudShape = roundedRectShape(screenW + 0.05, screenH + 0.05, 0.078);
  shroudShape.holes.push(roundedHolePath(screenW - 0.04, screenH - 0.04, 0.055, 0));
  const shroudGeo = new THREE.ExtrudeGeometry(shroudShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 12
  });

  const cavityGeo = new THREE.BoxGeometry(screenW + 0.04, screenH + 0.04, 0.22);

  // 4. True 3D Curved Cathode-Ray Glass Dome
  const screenGeo = new THREE.PlaneGeometry(screenW - 0.01, screenH - 0.01, 28, 22);
  const posAttr = screenGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const nx = posAttr.getX(i) / (screenW * 0.5);
    const ny = posAttr.getY(i) / (screenH * 0.5);
    const bulge = Math.max(0, 1.0 - (nx * nx * 0.42 + ny * ny * 0.42)) * 0.11;
    posAttr.setZ(i, bulge);
  }
  screenGeo.computeVertexNormals();

  // 5. Lower Chin Groove, Casing Parting Seam & Chamfered Recessed Control Bay
  const chinGrooveGeo = new THREE.BoxGeometry(outerW + 0.03, 0.016, 0.032);
  const casingSeamGeo = new THREE.BoxGeometry(outerW - 0.04, outerH - 0.04, 0.03);

  const baySurroundShape = roundedRectShape(1.22, 0.30, 0.032);
  const baySurroundGeo = new THREE.ExtrudeGeometry(baySurroundShape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2
  });

  const controlBayGeo = new THREE.BoxGeometry(1.16, 0.255, 0.028);
  const legendGeo = new THREE.PlaneGeometry(1.14, 0.25);

  // 6. Real 3D Fluted Knurled Rotary Dials (recessed well + metallic collar + 18-flute knurl + dark cap + ivory tick)
  const knobWellGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.016, 24);
  knobWellGeo.rotateX(Math.PI / 2);

  const knobCollarGeo = new THREE.CylinderGeometry(0.062, 0.066, 0.022, 24);
  knobCollarGeo.rotateX(Math.PI / 2);

  const knurlShape = knurledDialShape(0.056, 0.050, 18);
  const knobKnurlGeo = new THREE.ExtrudeGeometry(knurlShape, {
    depth: 0.062,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.004,
    bevelSegments: 2
  });

  const knobCapGeo = new THREE.CylinderGeometry(0.044, 0.049, 0.014, 24);
  knobCapGeo.rotateX(Math.PI / 2);

  const knobNotchGeo = new THREE.BoxGeometry(0.009, 0.032, 0.009);

  // 7. Recessed Power LED (machined metallic grommet + dome lens)
  const ledBezelGeo = new THREE.TorusGeometry(0.024, 0.007, 10, 22);
  const ledDomeGeo = new THREE.SphereGeometry(0.019, 14, 14);

  // 8. Real 3D Beveled Amber Power Switch with debossed power-line symbol inside recessed housing
  const powerHousingGeo = new THREE.BoxGeometry(0.17, 0.135, 0.036);
  const pShape = roundedRectShape(0.132, 0.098, 0.016);
  const powerCapGeo = new THREE.ExtrudeGeometry(pShape, {
    depth: 0.056,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 3
  });
  const powerSymbolGeo = new THREE.BoxGeometry(0.011, 0.038, 0.006);

  // 9. Injection-Molded Speaker Grille Tray + Louvers (lower-left)
  const speakerFrameGeo = new THREE.BoxGeometry(0.45, 0.195, 0.016);
  const speakerSlotGeo = new THREE.BoxGeometry(0.013, 0.155, 0.022);

  // 10. Full 3D Tapered Rear CRT Cabinet + Side Cooling Vents + Sculpted Swivel Gimbal Pedestal
  const midBodyGeo = new THREE.BoxGeometry(2.84, 1.98, 0.72);
  const rearTaperGeo = new THREE.BoxGeometry(2.22, 1.54, 0.68);
  const rearNeckGeo = new THREE.BoxGeometry(1.42, 1.02, 0.36);
  const sideVentGeo = new THREE.BoxGeometry(0.042, 0.030, 0.56);
  const topVentGeo = new THREE.BoxGeometry(1.85, 0.026, 0.038);

  const standGimbalGeo = new THREE.CylinderGeometry(0.62, 0.56, 0.13, 32);
  const standCollarGeo = new THREE.CylinderGeometry(0.66, 0.84, 0.08, 32);
  const baseShape = roundedRectShape(2.18, 1.38, 0.16);
  const standBaseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.085,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 3
  });
  standBaseGeo.rotateX(Math.PI / 2);

  const footGeo = new THREE.CylinderGeometry(0.085, 0.095, 0.032, 14);
  const decalGeo = new THREE.PlaneGeometry(0.92, 0.12);

  return {
    shellMat,
    trimMat,
    bevelShadowMat,
    bayPlateMat,
    darkRecessMat,
    ventDarkMat,
    knobMat,
    knobCapMat,
    ivoryTickMat,
    chromeMat,
    powerBtnMat,
    ledMat,
    decalMat,
    legendMat,
    bezelGeo,
    innerLipGeo,
    shroudGeo,
    cavityGeo,
    screenGeo,
    chinGrooveGeo,
    casingSeamGeo,
    baySurroundGeo,
    controlBayGeo,
    legendGeo,
    knobWellGeo,
    knobCollarGeo,
    knobKnurlGeo,
    knobCapGeo,
    knobNotchGeo,
    ledBezelGeo,
    ledDomeGeo,
    powerHousingGeo,
    powerCapGeo,
    powerSymbolGeo,
    speakerFrameGeo,
    speakerSlotGeo,
    midBodyGeo,
    rearTaperGeo,
    rearNeckGeo,
    sideVentGeo,
    topVentGeo,
    standGimbalGeo,
    standCollarGeo,
    standBaseGeo,
    footGeo,
    decalGeo
  };
}

export class StudioCrtUnit {
  public readonly group = new THREE.Group();
  public readonly screenMesh: THREE.Mesh;
  public readonly screenMaterial: THREE.ShaderMaterial;
  public readonly hitMeshes: THREE.Object3D[] = [];

  constructor(res: SharedCrtResources, screenTexture: THREE.Texture, cardIndex: number) {
    const screenY = 0.165;
    const chinY = -0.87;

    // 1. Sculpted Outer Front Bezel
    const bezel = new THREE.Mesh(res.bezelGeo, res.shellMat);
    bezel.userData.cardIndex = cardIndex;
    this.group.add(bezel);
    this.hitMeshes.push(bezel);

    // 2. Stepped Warm-Putty Inner Bezel Lip
    const innerLip = new THREE.Mesh(res.innerLipGeo, res.trimMat);
    innerLip.position.set(0, screenY, 0.165);
    this.group.add(innerLip);

    // 3. Dark Recessed Tube Shroud & Backing Cavity
    const shroud = new THREE.Mesh(res.shroudGeo, res.darkRecessMat);
    shroud.position.set(0, screenY, 0.155);
    this.group.add(shroud);

    const cavity = new THREE.Mesh(res.cavityGeo, res.darkRecessMat);
    cavity.position.set(0, screenY, 0.03);
    this.group.add(cavity);

    // 4. Curved CRT Glass Screen
    this.screenMaterial = new THREE.ShaderMaterial({
      vertexShader: studioScreenVertexShader,
      fragmentShader: studioScreenFragmentShader,
      transparent: true,
      uniforms: {
        uTexture: { value: screenTexture },
        uTime: { value: 0 },
        uHover: { value: 0 },
        uVelocity: { value: 0 },
        uOpacity: { value: 1 }
      }
    });

    this.screenMesh = new THREE.Mesh(res.screenGeo, this.screenMaterial);
    this.screenMesh.position.set(0, screenY, 0.188);
    this.screenMesh.userData.cardIndex = cardIndex;
    this.group.add(this.screenMesh);
    this.hitMeshes.push(this.screenMesh);

    // 5. Lower Control Chin Molding Seam + Front/Rear Casing Parting Line
    const chinGroove = new THREE.Mesh(res.chinGrooveGeo, res.bevelShadowMat);
    chinGroove.position.set(0, -0.68, 0.368);
    this.group.add(chinGroove);

    const casingSeam = new THREE.Mesh(res.casingSeamGeo, res.darkRecessMat);
    casingSeam.position.set(0, 0, -0.025);
    this.group.add(casingSeam);

    // 6. Molded Speaker Grille Tray + 11 Louvered Slots (lower-left) + Brand Badge
    const speakerTray = new THREE.Mesh(res.speakerFrameGeo, res.trimMat);
    speakerTray.position.set(-1.14, chinY, 0.371);
    this.group.add(speakerTray);

    for (let i = 0; i < 11; i++) {
      const slot = new THREE.Mesh(res.speakerSlotGeo, res.ventDarkMat);
      slot.position.set(-1.32 + i * 0.036, chinY, 0.374);
      this.group.add(slot);
    }

    const decal = new THREE.Mesh(res.decalGeo, res.decalMat);
    decal.position.set(-0.42, chinY, 0.386);
    this.group.add(decal);

    // 7. Recessed Chamfered Right Control Bay with Silk-Screened Legends + 3D Fluted Knobs + LED + Amber Switch
    const bayX = 0.78;
    const baySurround = new THREE.Mesh(res.baySurroundGeo, res.bevelShadowMat);
    baySurround.position.set(bayX, chinY, 0.358);
    this.group.add(baySurround);

    const controlBay = new THREE.Mesh(res.controlBayGeo, res.bayPlateMat);
    controlBay.position.set(bayX, chinY, 0.374);
    this.group.add(controlBay);

    const legend = new THREE.Mesh(res.legendGeo, res.legendMat);
    legend.position.set(bayX, chinY, 0.391);
    this.group.add(legend);

    // Two real 3D 18-flute knurled rotary dials (TUNE & CONTRAST)
    const knobOffsets = [-0.365, -0.115];
    knobOffsets.forEach((dx, idx) => {
      const dial = new THREE.Group();
      dial.position.set(bayX + dx, chinY - 0.012, 0.388);

      const well = new THREE.Mesh(res.knobWellGeo, res.darkRecessMat);
      dial.add(well);

      const collar = new THREE.Mesh(res.knobCollarGeo, res.chromeMat);
      collar.position.z = 0.008;
      dial.add(collar);

      const knurl = new THREE.Mesh(res.knobKnurlGeo, res.knobMat);
      knurl.position.z = 0.012;
      dial.add(knurl);

      const cap = new THREE.Mesh(res.knobCapGeo, res.knobCapMat);
      cap.position.z = 0.078;
      dial.add(cap);

      const notch = new THREE.Mesh(res.knobNotchGeo, res.ivoryTickMat);
      notch.position.set(0, 0.016, 0.084);
      const notchPivot = new THREE.Group();
      notchPivot.rotation.z = idx === 0 ? 0.55 : -0.42;
      notchPivot.add(notch);
      dial.add(notchPivot);

      this.group.add(dial);
    });

    // Machined Chrome Grommet + Glowing Cyan Sync LED Dome
    const ledGrommet = new THREE.Mesh(res.ledBezelGeo, res.chromeMat);
    ledGrommet.position.set(bayX + 0.135, chinY - 0.012, 0.394);
    this.group.add(ledGrommet);

    const ledDome = new THREE.Mesh(res.ledDomeGeo, res.ledMat);
    ledDome.position.set(bayX + 0.135, chinY - 0.012, 0.394);
    this.group.add(ledDome);

    // Real 3D Beveled Amber Power Keycap inside dark recess + tactile power line
    const pHousing = new THREE.Mesh(res.powerHousingGeo, res.darkRecessMat);
    pHousing.position.set(bayX + 0.385, chinY - 0.012, 0.384);
    this.group.add(pHousing);

    const pCap = new THREE.Mesh(res.powerCapGeo, res.powerBtnMat);
    pCap.position.set(bayX + 0.385, chinY - 0.012, 0.382);
    this.group.add(pCap);

    const pSym = new THREE.Mesh(res.powerSymbolGeo, res.darkRecessMat);
    pSym.position.set(bayX + 0.385, chinY - 0.012, 0.453);
    this.group.add(pSym);

    // 8. Full 3D Tapered Rear CRT Cabinet & Deep Sculpted Cooling Louvers
    const midBody = new THREE.Mesh(res.midBodyGeo, res.shellMat);
    midBody.position.set(0, 0.01, -0.39);
    this.group.add(midBody);

    const rearTaper = new THREE.Mesh(res.rearTaperGeo, res.trimMat);
    rearTaper.position.set(0, 0.0, -0.99);
    this.group.add(rearTaper);

    const rearNeck = new THREE.Mesh(res.rearNeckGeo, res.trimMat);
    rearNeck.position.set(0, 0.0, -1.42);
    this.group.add(rearNeck);

    for (let i = 0; i < 8; i++) {
      const vy = -0.44 + i * 0.118;
      const leftVent = new THREE.Mesh(res.sideVentGeo, res.ventDarkMat);
      leftVent.position.set(-1.42, vy, -0.39);
      this.group.add(leftVent);

      const rightVent = new THREE.Mesh(res.sideVentGeo, res.ventDarkMat);
      rightVent.position.set(1.42, vy, -0.39);
      this.group.add(rightVent);
    }

    for (let i = 0; i < 5; i++) {
      const topVent = new THREE.Mesh(res.topVentGeo, res.ventDarkMat);
      topVent.position.set(0, 1.005, -0.20 - i * 0.1);
      this.group.add(topVent);
    }

    // 9. Sculpted Swivel Tilt Pedestal Base (dark gimbal neck + putty base + 4 rubber feet)
    const gimbal = new THREE.Mesh(res.standGimbalGeo, res.bayPlateMat);
    gimbal.position.set(0, -1.16, -0.18);
    this.group.add(gimbal);

    const collar = new THREE.Mesh(res.standCollarGeo, res.trimMat);
    collar.position.set(0, -1.24, -0.18);
    this.group.add(collar);

    const base = new THREE.Mesh(res.standBaseGeo, res.trimMat);
    base.position.set(0, -1.28, -0.14);
    this.group.add(base);

    const footOffsets: [number, number][] = [
      [-0.86, 0.42],
      [0.86, 0.42],
      [-0.86, -0.68],
      [0.86, -0.68]
    ];
    for (const [fx, fz] of footOffsets) {
      const foot = new THREE.Mesh(res.footGeo, res.darkRecessMat);
      foot.position.set(fx, -1.39, fz);
      this.group.add(foot);
    }
  }
}
