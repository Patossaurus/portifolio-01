import * as THREE from 'three';
import { createGoldenDuck } from './DuckBuilder';
import { Lang, ShippedProject } from '../data/projects';

export type TvAction = 'prev' | 'next' | 'open' | 'duck';

const crtScreenVertexShader = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const crtScreenFragmentShader = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uTime;
  uniform float uStatic;
  uniform float uHover;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    // Subtle CRT barrel curvature in UV space
    vec2 centered = vUv * 2.0 - 1.0;
    float r2 = dot(centered, centered);
    vec2 curvedUv = centered * (1.0 + r2 * 0.065) * 0.5 + 0.5;

    // Horizontal sync jitter during channel switch
    if (uStatic > 0.01) {
      float roll = sin(curvedUv.y * 42.0 + uTime * 75.0) * 0.025 * uStatic;
      curvedUv.x += roll;
    }

    // Black mask outside curved glass border
    float edgeMask =
      step(0.0, curvedUv.x) * step(curvedUv.x, 1.0) *
      step(0.0, curvedUv.y) * step(curvedUv.y, 1.0);

    // Subtle RGB phosphor separation
    float ca = 0.0022 + uStatic * 0.014;
    float r = texture2D(uTexture, curvedUv + vec2(ca, 0.0)).r;
    float g = texture2D(uTexture, curvedUv).g;
    float b = texture2D(uTexture, curvedUv - vec2(ca, 0.0)).b;
    vec3 col = vec3(r, g, b);

    // Fine CRT scanlines & subtle phosphor glow
    float scan = sin(curvedUv.y * 340.0 + uTime * 4.0) * 0.5 + 0.5;
    col *= 0.88 + scan * 0.14;
    col *= 1.06 + uHover * 0.1;

    // Channel-switch analog snow burst
    if (uStatic > 0.005) {
      float snow = hash(floor(vUv * vec2(190.0, 130.0)) + fract(uTime * 19.0));
      float band = smoothstep(0.2, 0.8, sin(vUv.y * 18.0 - uTime * 40.0) * 0.5 + 0.5);
      col = mix(col, vec3(snow * 0.85 + band * 0.25), clamp(uStatic * 0.92, 0.0, 0.95));
    }

    // Inner tube corner vignette
    float vig = smoothstep(1.32, 0.42, length(centered * vec2(1.02, 1.08)));
    col *= mix(0.45, 1.0, vig);

    // Studio glass reflection & Fresnel sheen on curved CRT glass
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    vec3 L = normalize(vec3(-0.65, 0.85, 1.1));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 38.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    // Subtle diagonal studio softbox reflection
    float glossBand = smoothstep(0.32, 0.0, abs((vUv.x * 0.8 - vUv.y * 0.55) + 0.18)) * 0.09;

    col = col * edgeMask + vec3(0.03, 0.03, 0.035) * (1.0 - edgeMask);
    col += vec3(0.95, 0.94, 0.92) * (spec * 0.28 + glossBand + fresnel * 0.14);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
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

function createRoundedHolePath(w: number, h: number, r: number, oy = 0): THREE.Path {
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

function createBezelLabelsTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, c.width, c.height);

  // Crisp subtle retro industrial screen-printed glyphs on lower bezel
  ctx.fillStyle = '#565149';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('PATO-CRT 94', 20, 56);

  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4A453E';
  ctx.fillText('CH -', 256, 28);
  ctx.fillText('CH +', 330, 28);
  ctx.fillText('OPEN', 442, 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface ImageDecoderLike {
  tracks: {
    ready: Promise<void>;
    selectedTrack: { frameCount: number } | null;
  };
  decode(options: { frameIndex: number }): Promise<{ image: VideoFrame }>;
  close(): void;
}

type ImageDecoderCtor = new (init: { data: BufferSource; type: string }) => ImageDecoderLike;

export class RetroCrtMonitor {
  public readonly group = new THREE.Group();
  public readonly interactiveMeshes: THREE.Object3D[] = [];

  private screenMat: THREE.ShaderMaterial;
  private screenCanvas: HTMLCanvasElement;
  private screenCtx: CanvasRenderingContext2D;
  private screenTexture: THREE.CanvasTexture;

  private prevBtnMesh!: THREE.Mesh;
  private nextBtnMesh!: THREE.Mesh;
  private openBtnMesh!: THREE.Mesh;
  private prevBtnMat!: THREE.MeshStandardMaterial;
  private nextBtnMat!: THREE.MeshStandardMaterial;
  private openBtnMat!: THREE.MeshStandardMaterial;
  private ledMat!: THREE.MeshStandardMaterial;

  private prevPress = 0;
  private nextPress = 0;
  private openPress = 0;
  private staticBurst = 0;
  private screenHover = 0;
  private hoveredAction: TvAction | null = null;

  private duckGroup: THREE.Group;
  private imageCache = new Map<string, HTMLImageElement>();
  private gifBufferCache = new Map<string, ArrayBuffer>();
  private activeDecoder: ImageDecoderLike | null = null;
  private gifFrameCount = 0;
  private gifFrameIdx = 0;
  private gifFrameTimerMs = 0;
  private gifFrameDurationMs = 80;
  private gifDecoding = false;
  private channelToken = 0;

  private currentProject: ShippedProject | null = null;
  private currentIndex = 0;
  private totalCount = 1;
  private currentLang: Lang = 'pt';

  constructor() {
    this.group.name = 'retro-crt-monitor';

    // Offscreen 1024x768 canvas for crisp game art + subtle diegetic CRT OSD
    this.screenCanvas = document.createElement('canvas');
    this.screenCanvas.width = 1024;
    this.screenCanvas.height = 768;
    this.screenCtx = this.screenCanvas.getContext('2d')!;
    this.screenTexture = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTexture.colorSpace = THREE.SRGBColorSpace;
    this.screenTexture.minFilter = THREE.LinearFilter;
    this.screenTexture.magFilter = THREE.LinearFilter;

    this.screenMat = new THREE.ShaderMaterial({
      vertexShader: crtScreenVertexShader,
      fragmentShader: crtScreenFragmentShader,
      uniforms: {
        uTexture: { value: this.screenTexture },
        uTime: { value: 0 },
        uStatic: { value: 0 },
        uHover: { value: 0 }
      }
    });

    this.buildMonitorGeometry();

    // Signature Patossaurus Golden Duck perched right atop the left corner of the CRT monitor, facing forward!
    this.duckGroup = createGoldenDuck();
    this.duckGroup.scale.setScalar(0.56);
    this.duckGroup.position.set(-0.72, 1.24, 0.16);
    this.duckGroup.rotation.y = -Math.PI * 0.48;
    this.duckGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.userData.tvAction = 'duck';
        this.interactiveMeshes.push(obj);
      }
    });
    this.group.add(this.duckGroup);
  }

  private buildMonitorGeometry(): void {
    // Authentic matte 90s studio warm-beige/off-white plastic materials (matching reference)
    const shellMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#EAE5DC'),
      roughness: 0.46,
      metalness: 0.04
    });

    const seamMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#D3CDC2'),
      roughness: 0.56,
      metalness: 0.05
    });

    const darkRecessMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#211E24'),
      roughness: 0.65,
      metalness: 0.1
    });

    const ventDarkMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#353139'),
      roughness: 0.85,
      metalness: 0.05
    });

    // 1. Main Front Bezel Frame with rounded outer chamfer & recessed CRT opening
    const outerW = 2.48;
    const outerH = 2.12;
    const screenW = 1.88;
    const screenH = 1.42;
    const screenOffsetY = 0.15;

    const bezelShape = createRoundedRectShape(outerW, outerH, 0.12);
    bezelShape.holes.push(createRoundedHolePath(screenW, screenH, 0.08, screenOffsetY));

    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.04,
      bevelSegments: 4,
      curveSegments: 16
    });
    bezelGeo.translate(0, 0, -0.02);
    const bezelMesh = new THREE.Mesh(bezelGeo, shellMat);
    this.group.add(bezelMesh);

    // 2. Inner stepped lip around the screen opening (characteristic vintage CRT depth)
    const innerLipShape = createRoundedRectShape(screenW + 0.12, screenH + 0.12, 0.09);
    innerLipShape.holes.push(createRoundedHolePath(screenW - 0.04, screenH - 0.04, 0.06, 0));
    const innerLipGeo = new THREE.ExtrudeGeometry(innerLipShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2
    });
    const innerLip = new THREE.Mesh(innerLipGeo, seamMat);
    innerLip.position.set(0, screenOffsetY, 0.14);
    this.group.add(innerLip);

    // Dark tube backing cavity inside bezel
    const cavity = new THREE.Mesh(new THREE.BoxGeometry(screenW + 0.06, screenH + 0.06, 0.24), darkRecessMat);
    cavity.position.set(0, screenOffsetY, 0.04);
    this.group.add(cavity);

    // 3. Curved Glass CRT Screen Mesh (bulging outward slightly like real cathode-ray glass)
    const screenGeo = new THREE.PlaneGeometry(screenW - 0.02, screenH - 0.02, 28, 22);
    const posAttr = screenGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i) / (screenW * 0.5);
      const y = posAttr.getY(i) / (screenH * 0.5);
      const bulge = Math.max(0, 1.0 - (x * x * 0.45 + y * y * 0.45)) * 0.11;
      posAttr.setZ(i, bulge);
    }
    screenGeo.computeVertexNormals();

    const screenMesh = new THREE.Mesh(screenGeo, this.screenMat);
    screenMesh.position.set(0, screenOffsetY, 0.18);
    screenMesh.userData.tvAction = 'open';
    this.interactiveMeshes.push(screenMesh);
    this.group.add(screenMesh);

    // 4. Lower Front Control Chin Seam & Recessed Panel (matching the reference photo!)
    const chinSeam = new THREE.Mesh(new THREE.BoxGeometry(outerW + 0.02, 0.018, 0.05), seamMat);
    chinSeam.position.set(0, -0.66, 0.35);
    this.group.add(chinSeam);

    const chinPanel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.04), seamMat);
    chinPanel.position.set(0.5, -0.83, 0.355);
    this.group.add(chinPanel);

    // Subtle printed front bezel markings
    const labelPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.26, 0.38),
      new THREE.MeshBasicMaterial({
        map: createBezelLabelsTexture(),
        transparent: true,
        depthWrite: false
      })
    );
    labelPlane.position.set(0.02, -0.82, 0.382);
    this.group.add(labelPlane);

    // 5. Interactive Physical 3D Buttons on Lower Front Bezel (PREV ◀, NEXT ▶, LED, OPEN ■)
    this.prevBtnMat = new THREE.MeshStandardMaterial({
      color: '#F4EFE4',
      emissive: '#FFC83D',
      emissiveIntensity: 0.0,
      roughness: 0.32,
      metalness: 0.08
    });
    this.nextBtnMat = new THREE.MeshStandardMaterial({
      color: '#F4EFE4',
      emissive: '#FFC83D',
      emissiveIntensity: 0.0,
      roughness: 0.32,
      metalness: 0.08
    });
    this.openBtnMat = new THREE.MeshStandardMaterial({
      color: '#FFC83D',
      emissive: '#FF8A1F',
      emissiveIntensity: 0.18,
      roughness: 0.28,
      metalness: 0.15
    });

    // Dial / Button 1: PREV (CH -)
    const knobGeo = new THREE.CylinderGeometry(0.068, 0.075, 0.09, 20);
    knobGeo.rotateX(Math.PI / 2);

    this.prevBtnMesh = new THREE.Mesh(knobGeo, this.prevBtnMat);
    this.prevBtnMesh.position.set(0.02, -0.85, 0.39);
    this.prevBtnMesh.userData.tvAction = 'prev';
    this.group.add(this.prevBtnMesh);

    // Larger invisible ergonomic hitboxes for crisp clicking
    const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
    const prevHit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.18), hitboxMat);
    prevHit.position.copy(this.prevBtnMesh.position);
    prevHit.userData.tvAction = 'prev';
    this.group.add(prevHit);
    this.interactiveMeshes.push(prevHit, this.prevBtnMesh);

    // Dial / Button 2: NEXT (CH +)
    this.nextBtnMesh = new THREE.Mesh(knobGeo, this.nextBtnMat);
    this.nextBtnMesh.position.set(0.35, -0.85, 0.39);
    this.nextBtnMesh.userData.tvAction = 'next';
    this.group.add(this.nextBtnMesh);

    const nextHit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.18), hitboxMat);
    nextHit.position.copy(this.nextBtnMesh.position);
    nextHit.userData.tvAction = 'next';
    this.group.add(nextHit);
    this.interactiveMeshes.push(nextHit, this.nextBtnMesh);

    // Glowing Power Status LED
    this.ledMat = new THREE.MeshStandardMaterial({
      color: '#3CF2B8',
      emissive: '#3CF2B8',
      emissiveIntensity: 1.8,
      roughness: 0.2
    });
    const ledMesh = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.032, 0.04), this.ledMat);
    ledMesh.position.set(0.62, -0.85, 0.375);
    this.group.add(ledMesh);

    // Square Power / Open Case Button
    this.openBtnMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.08), this.openBtnMat);
    this.openBtnMesh.position.set(0.84, -0.85, 0.39);
    this.openBtnMesh.userData.tvAction = 'open';
    this.group.add(this.openBtnMesh);

    const openHit = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.18), hitboxMat);
    openHit.position.copy(this.openBtnMesh.position);
    openHit.userData.tvAction = 'open';
    this.group.add(openHit);
    this.interactiveMeshes.push(openHit, this.openBtnMesh);

    // 6. Mid & Rear Tapered CRT Cabinet Housing + Sculpted Side Cooling Vents
    const midBox = new THREE.Mesh(new THREE.BoxGeometry(2.26, 1.88, 0.72), shellMat);
    midBox.position.set(0, 0.02, -0.36);
    this.group.add(midBox);

    const rearBox = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.46, 0.68), seamMat);
    rearBox.position.set(0, 0.0, -0.95);
    this.group.add(rearBox);

    const rearNeck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.96, 0.32), seamMat);
    rearNeck.position.set(0, 0.0, -1.36);
    this.group.add(rearNeck);

    // Side Cooling Louver Vents (7 crisp sculpted dark horizontal slots on both sides)
    for (let i = 0; i < 7; i++) {
      const y = -0.38 + i * 0.115;
      const slotGeo = new THREE.BoxGeometry(0.03, 0.032, 0.56);

      const leftSlot = new THREE.Mesh(slotGeo, ventDarkMat);
      leftSlot.position.set(-1.132, y, -0.36);
      this.group.add(leftSlot);

      const rightSlot = new THREE.Mesh(slotGeo, ventDarkMat);
      rightSlot.position.set(1.132, y, -0.36);
      this.group.add(rightSlot);
    }

    // Top rear ventilation grille strip
    for (let i = 0; i < 6; i++) {
      const topSlot = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 0.04), ventDarkMat);
      topSlot.position.set(0, 0.965, -0.18 - i * 0.09);
      this.group.add(topSlot);
    }

    // 7. Swivel Pedestal Neck & Base (matching the reference silhouette)
    const swivelCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.18, 32), seamMat);
    swivelCollar.position.set(0, -1.14, -0.18);
    this.group.add(swivelCollar);

    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.14, 1.38), shellMat);
    basePlate.position.set(0, -1.28, -0.14);
    this.group.add(basePlate);
  }

  private stopActiveGif(): void {
    if (this.activeDecoder) {
      try {
        this.activeDecoder.close();
      } catch {
        // noop
      }
      this.activeDecoder = null;
    }
    this.gifFrameCount = 0;
    this.gifFrameIdx = 0;
    this.gifFrameTimerMs = 0;
    this.gifFrameDurationMs = 80;
    this.gifDecoding = false;
  }

  public setChannel(project: ShippedProject, index: number, total: number, lang: Lang, withStatic = true): void {
    this.currentProject = project;
    this.currentIndex = index;
    this.totalCount = total;
    this.currentLang = lang;
    this.channelToken++;
    const token = this.channelToken;

    this.stopActiveGif();

    if (withStatic) {
      this.staticBurst = 1.0;
    }

    // Draw crisp static cover image on the 3D CRT glass (lightweight, smooth 60fps)
    const coverSrc = project.coverImage;
    const cachedCover = this.imageCache.get(coverSrc);
    if (cachedCover && cachedCover.complete && cachedCover.naturalWidth > 0) {
      this.drawScreenSource(cachedCover, cachedCover.naturalWidth, cachedCover.naturalHeight);
    } else {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        this.imageCache.set(coverSrc, img);
        if (this.channelToken === token) {
          this.drawScreenSource(img, img.naturalWidth, img.naturalHeight);
        }
      };
      img.src = coverSrc;
      this.drawScreenSource(null, 0, 0);
    }
  }

  private async startGifPlayback(url: string, token: number): Promise<void> {
    const DecoderCtor = (window as unknown as { ImageDecoder?: ImageDecoderCtor }).ImageDecoder;
    if (!DecoderCtor) return;

    try {
      let buffer = this.gifBufferCache.get(url);
      if (!buffer) {
        const res = await fetch(url);
        if (!res.ok) return;
        buffer = await res.arrayBuffer();
        this.gifBufferCache.set(url, buffer);
      }

      if (this.channelToken !== token) return;

      const decoder = new DecoderCtor({
        data: buffer.slice(0),
        type: 'image/gif'
      });
      await decoder.tracks.ready;

      if (this.channelToken !== token) {
        decoder.close();
        return;
      }

      const count = decoder.tracks.selectedTrack?.frameCount || 0;
      if (count <= 1) {
        decoder.close();
        return;
      }

      this.activeDecoder = decoder;
      this.gifFrameCount = count;
      this.gifFrameIdx = 0;
      this.gifFrameTimerMs = 0;
      this.gifFrameDurationMs = 70;
      void this.decodeNextGifFrame(token);
    } catch {
      // Fallback remains crisp cover artwork
    }
  }

  private async decodeNextGifFrame(token: number): Promise<void> {
    if (!this.activeDecoder || this.gifDecoding || this.channelToken !== token) return;
    this.gifDecoding = true;
    const decoder = this.activeDecoder;
    const frameIndex = this.gifFrameIdx;

    try {
      const result = await decoder.decode({ frameIndex });
      const frame = result.image;

      if (this.channelToken === token && this.activeDecoder === decoder) {
        const fw = frame.displayWidth || frame.codedWidth || 1024;
        const fh = frame.displayHeight || frame.codedHeight || 768;
        this.drawScreenSource(frame, fw, fh);

        // GIF frame duration comes in microseconds
        const durMs = frame.duration ? frame.duration / 1000 : 80;
        this.gifFrameDurationMs = THREE.MathUtils.clamp(durMs, 35, 380);
        this.gifFrameIdx = (frameIndex + 1) % this.gifFrameCount;
      }

      frame.close();
    } catch {
      this.gifFrameIdx = 0;
    } finally {
      this.gifDecoding = false;
    }
  }

  private drawScreenSource(source: CanvasImageSource | null, srcW: number, srcH: number): void {
    const ctx = this.screenCtx;
    const W = this.screenCanvas.width;
    const H = this.screenCanvas.height;
    const p = this.currentProject;
    if (!p) return;

    ctx.fillStyle = '#09070B';
    ctx.fillRect(0, 0, W, H);

    // Draw frame with object-fit: cover
    if (source && srcW > 0 && srcH > 0) {
      const imgAspect = srcW / srcH;
      const canvasAspect = W / H;
      let dw = W;
      let dh = H;
      let dx = 0;
      let dy = 0;
      if (imgAspect > canvasAspect) {
        dw = H * imgAspect;
        dx = (W - dw) / 2;
      } else {
        dh = W / imgAspect;
        dy = (H - dh) / 2;
      }
      ctx.drawImage(source, dx, dy, dw, dh);
    }

    // Subtle dark gradient at top & bottom for ultra-crisp retro CRT OSD legibility
    const topGrad = ctx.createLinearGradient(0, 0, 0, 140);
    topGrad.addColorStop(0, 'rgba(7, 5, 9, 0.8)');
    topGrad.addColorStop(1, 'rgba(7, 5, 9, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 140);

    const botGrad = ctx.createLinearGradient(0, H - 230, 0, H);
    botGrad.addColorStop(0, 'rgba(7, 5, 9, 0)');
    botGrad.addColorStop(0.55, 'rgba(7, 5, 9, 0.78)');
    botGrad.addColorStop(1, 'rgba(7, 5, 9, 0.94)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H - 230, W, 230);

    // Top-left Retro OSD Channel Counter
    const chStr = `CH 0${this.currentIndex + 1} / 0${this.totalCount}`;
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillStyle = '#3CF2B8';
    ctx.textAlign = 'left';
    ctx.fillText(chStr, 44, 60);

    // Top-right AV-1 badge
    ctx.textAlign = 'right';
    ctx.fillStyle = '#FFC83D';
    ctx.fillText('AV-1 · STEREO', W - 44, 60);

    // Bottom Game Genre & Title
    ctx.textAlign = 'left';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = p.accentColor || '#3CF2B8';
    ctx.fillText(p.genre[this.currentLang].toUpperCase(), 44, H - 108);

    const titleFontSize = p.title.length > 18 ? 40 : p.title.length > 13 ? 46 : 54;
    ctx.font = `800 ${titleFontSize}px "Syne", "Space Grotesk", sans-serif`;
    ctx.fillStyle = '#F3EAD3';
    ctx.fillText(p.title, 44, H - 46, W - 340);

    // Bottom-right subtle action cue
    ctx.textAlign = 'right';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillStyle = '#FFC83D';
    ctx.fillText(this.currentLang === 'pt' ? '[ ABRIR CASE ↗ ]' : '[ OPEN CASE ↗ ]', W - 44, H - 52);

    this.screenTexture.needsUpdate = true;
  }

  public triggerButtonPress(action: TvAction): void {
    if (action === 'prev') this.prevPress = 1;
    if (action === 'next') this.nextPress = 1;
    if (action === 'open') this.openPress = 1;
  }

  public setHoveredAction(action: TvAction | null): void {
    this.hoveredAction = action;
  }

  public update(elapsed: number, delta: number): void {
    this.screenMat.uniforms.uTime.value = elapsed;

    // Advance live animated GIF playback on the 3D CRT glass when TV is visible
    if (this.group.visible && this.activeDecoder && this.gifFrameCount > 1 && !document.body.classList.contains('modal-open')) {
      this.gifFrameTimerMs += delta * 1000;
      if (this.gifFrameTimerMs >= this.gifFrameDurationMs) {
        this.gifFrameTimerMs = 0;
        void this.decodeNextGifFrame(this.channelToken);
      }
    }

    // Decay analog static burst smoothly
    if (this.staticBurst > 0.001) {
      this.staticBurst = Math.max(0, this.staticBurst - delta * 3.6);
    }
    this.screenMat.uniforms.uStatic.value = this.staticBurst;

    // Smooth hover highlights
    const targetScreenHover = this.hoveredAction === 'open' ? 1 : 0;
    this.screenHover = THREE.MathUtils.lerp(this.screenHover, targetScreenHover, 0.14);
    this.screenMat.uniforms.uHover.value = this.screenHover;

    this.prevBtnMat.emissiveIntensity = THREE.MathUtils.lerp(
      this.prevBtnMat.emissiveIntensity,
      this.hoveredAction === 'prev' ? 0.65 : 0.05,
      0.16
    );
    this.nextBtnMat.emissiveIntensity = THREE.MathUtils.lerp(
      this.nextBtnMat.emissiveIntensity,
      this.hoveredAction === 'next' ? 0.65 : 0.05,
      0.16
    );
    this.openBtnMat.emissiveIntensity = THREE.MathUtils.lerp(
      this.openBtnMat.emissiveIntensity,
      this.hoveredAction === 'open' ? 0.85 : 0.22,
      0.16
    );

    // Mechanical spring-return button press Z travel
    this.prevPress = Math.max(0, this.prevPress - delta * 6.5);
    this.nextPress = Math.max(0, this.nextPress - delta * 6.5);
    this.openPress = Math.max(0, this.openPress - delta * 6.5);

    this.prevBtnMesh.position.z = 0.39 - this.prevPress * 0.036;
    this.nextBtnMesh.position.z = 0.39 - this.nextPress * 0.036;
    this.openBtnMesh.position.z = 0.39 - this.openPress * 0.036;

    // Subtle breathing LED
    this.ledMat.emissiveIntensity = 1.4 + Math.sin(elapsed * 3.0) * 0.45;

    // Gentle living bob on the golden duck perched atop the CRT monitor
    this.duckGroup.position.y = 1.24 + Math.sin(elapsed * 2.2) * 0.018;
    const duckScaleTarget = this.hoveredAction === 'duck' ? 0.68 : 0.56;
    this.duckGroup.scale.lerp(new THREE.Vector3(duckScaleTarget, duckScaleTarget, duckScaleTarget), 0.14);
  }
}
