import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  crtCardFragmentShader,
  crtCardVertexShader,
  floorFragmentShader,
  floorVertexShader,
  vortexPostFragmentShader,
  vortexPostVertexShader
} from './crtShaders';
import { createGoldenDuck } from './DuckBuilder';
import { Lang } from '../data/projects';
import { SheetItem } from '../ui/ProjectSheet';

export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CarouselCard {
  item: SheetItem;
  index: number;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  image: HTMLImageElement | null;
  width: number;
  height: number;
  baseOffset: number;
  hoverTarget: number;
  hoverCurrent: number;
}

interface FloatingDuck {
  group: THREE.Group;
  basePos: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  phase: number;
  impulse: number;
}

export class CrtGalleryWorld {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  // FBO Post-Processing (Einstein-Ring Chromatic Vortex for Profile / Radio)
  private renderTarget: THREE.WebGLRenderTarget;
  private postScene: THREE.Scene;
  private postCamera: THREE.OrthographicCamera;
  private postMaterial: THREE.ShaderMaterial;

  // Zero-Gravity 3D Glossy Obsidian/Gold Ducks inside Profile / Radio Vortex
  private duckScene: THREE.Scene;
  private floatingDucks: FloatingDuck[] = [];

  // Perspective Grid Floor & High-Density Flexible Black CRT Monitor Ribbon Cards
  private floorMat!: THREE.ShaderMaterial;
  private floorMesh!: THREE.Mesh;
  private cards: CarouselCard[] = [];
  private totalTrackWidth = 0;
  private readonly verticalPitch = 2.47; // celular: altura do card + respiro
  private readonly cardGap = 0.16; // Exact tight Jesper Landberg inter-card spacing

  // Infinite Horizontal Virtual Scroll & Free Smooth Inertia
  // Initial offset places CH 01 right on the bold left-center convex crest & CH 02 in the concave valley!
  private scrollTarget = 1.32;
  private scrollCurrent = 1.32;
  private velocity = 0;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragLastX = 0;
  private dragLastY = 0;
  private dragLastT = 0;
  private flickVel = 0; // px/ms, suavizado
  private touchMode = false; // dedo nao tem hover: evita card aceso e onda presa apos o toque

  // View State Uniforms
  private vortexTarget = 0;
  private vortexCurrent = 0;
  private vortexPulse = 0;
  private vortexPulseVel = 0;
  private vortexWave = 1;
  private carouselVisibleTarget = 1;
  private carouselVisibleCurrent = 1;
  private degaussValue = 0;
  private interactionLocked = false;
  private expandedCardIdx = -1;
  private expandProgress = 0;
  private lang: Lang = 'pt';

  // Pointer & Raycaster
  private width = window.innerWidth;
  private height = window.innerHeight;
  private pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  private pointer = new THREE.Vector2(0, 0);
  private pointerSmooth = new THREE.Vector2(0, 0);
  private mouseWorldTarget = new THREE.Vector3(0, 0, 0);
  private mouseWorldSmooth = new THREE.Vector3(0, 0, 0);
  private mouseActiveTarget = 0;
  private mouseActiveSmooth = 0;
  private raycaster = new THREE.Raycaster();
  private hoveredCardIdx = -1;
  private hoveredDuckIdx = -1;

  private clock = new THREE.Clock();
  private rafId = 0;

  private onSelectProject: (item: SheetItem, index: number, originRect: ScreenRect) => void;
  private onDuckClick: () => void;
  private onVortexOutsideClick?: () => void;
  private onCardHover?: (item: SheetItem | null) => void;

  constructor(
    canvas: HTMLCanvasElement,
    items: SheetItem[],
    callbacks: {
      onSelectProject: (item: SheetItem, index: number, originRect: ScreenRect) => void;
      onDuckClick: () => void;
      onVortexOutsideClick?: () => void;
      onCardHover?: (item: SheetItem | null) => void;
    }
  ) {
    this.canvas = canvas;
    this.onSelectProject = callbacks.onSelectProject;
    this.onDuckClick = callbacks.onDuckClick;
    this.onVortexOutsideClick = callbacks.onVortexOutsideClick;
    this.onCardHover = callbacks.onCardHover;

    const ctx = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      context: ctx || undefined,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height);
    this.renderer.setClearColor('#000000', 1);
    this.renderer.autoClear = false;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 0.06, this.carouselCamZ());
    this.camera.lookAt(0, -0.02, 0);

    // Offscreen FBO for real-time gravitational-lens vortex post-processing
    this.renderTarget = new THREE.WebGLRenderTarget(
      Math.floor(this.width * this.pixelRatio),
      Math.floor(this.height * this.pixelRatio),
      {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat
      }
    );

    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMaterial = new THREE.ShaderMaterial({
      vertexShader: vortexPostVertexShader,
      fragmentShader: vortexPostFragmentShader,
      uniforms: {
        tDiffuse: { value: this.renderTarget.texture },
        uTime: { value: 0 },
        uVortex: { value: 0 },
        uVortexPulse: { value: 0 },
        uVortexWave: { value: 1 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uVelocity: { value: 0 },
        uResolution: { value: new THREE.Vector2(this.width * this.pixelRatio, this.height * this.pixelRatio) },
        uDegauss: { value: 0 }
      }
    });
    this.postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMaterial));

    // Separate overlay 3D scene for glossy zero-gravity Ducks inside the Vortex
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.duckScene = new THREE.Scene();
    this.duckScene.environment = envTex;
    this.buildVortexDucks();

    this.buildFloor();
    this.buildCarousel(items);
    this.bindEvents();
    this.animate();
  }

  public setLang(lang: Lang): void {
    this.lang = lang;
    this.cards.forEach((c) => this.redrawCardCanvas(c));
  }

  public setVortex(active: boolean): void {
    this.vortexTarget = active ? 1 : 0;
    this.degaussValue = 0.65;
  }

  public setCarouselVisible(visible: boolean): void {
    this.carouselVisibleTarget = visible ? 1 : 0;
    this.degaussValue = 0.4;
  }

  public setInteractionLocked(locked: boolean): void {
    this.interactionLocked = locked;
    if (locked) {
      this.isDragging = false;
      document.documentElement.classList.remove('grabbing');
    }
  }

  public triggerDegauss(): void {
    this.degaussValue = 0.85;
  }

  public triggerVortexPulse(duckIdx = -1): void {
    // Elastic gravitational shockwave through the central chromatic vortex ring!
    this.vortexPulseVel = 7.4;
    this.vortexPulse = Math.min(this.vortexPulse + 0.35, 1.15);
    this.vortexWave = 0.0;
    if (duckIdx >= 0 && this.floatingDucks[duckIdx]) {
      this.floatingDucks[duckIdx].impulse = 1.0;
    }
  }

  public setExpandedCard(idx: number | null): void {
    this.expandedCardIdx = idx === null ? -1 : idx;
    if (idx !== null) {
      this.focusProjectByIndex(idx);
    }
  }

  public getCardScreenRect(idx: number): ScreenRect {
    const card = this.cards[idx];
    if (!card) {
      return {
        x: this.width * 0.25,
        y: this.height * 0.22,
        width: this.width * 0.5,
        height: this.height * 0.52
      };
    }

    card.mesh.updateWorldMatrix(true, false);
    const halfW = card.width * 0.46;
    const halfH = card.height * 0.45;
    const corners = [
      new THREE.Vector3(-halfW, -halfH, 0.12),
      new THREE.Vector3(halfW, halfH, 0.12)
    ];

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const c of corners) {
      const worldPt = c.applyMatrix4(card.mesh.matrixWorld);
      const proj = worldPt.project(this.camera);
      const sx = (proj.x * 0.5 + 0.5) * this.width;
      const sy = (-proj.y * 0.5 + 0.5) * this.height;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }

    const w = Math.max(240, maxX - minX);
    const h = Math.max(170, maxY - minY);
    return { x: minX, y: minY, width: w, height: h };
  }

  public focusProjectByIndex(idx: number): void {
    const card = this.cards[idx];
    if (!card) return;
    const currentWrapped = this.wrapOffset(this.offsetOf(card) - this.scrollTarget);
    this.scrollTarget += currentWrapped;
  }

  private buildFloor(): void {
    // Subdivided floor plane so localized Jesper hover ripples bend the grid beneath cards!
    const geo = new THREE.PlaneGeometry(64, 46, 56, 36);
    geo.rotateX(-Math.PI / 2);

    this.floorMat = new THREE.ShaderMaterial({
      vertexShader: floorVertexShader,
      fragmentShader: floorFragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScrollX: { value: 0 },
        uAccentA: { value: new THREE.Color('#FF6B1A') },
        uAccentB: { value: new THREE.Color('#3CF2B8') },
        uVortex: { value: 0 },
        uMouseWorld: { value: new THREE.Vector3(0, 0, 0) },
        uMouseActive: { value: 0 }
      }
    });

    const floor = new THREE.Mesh(geo, this.floorMat);
    floor.position.set(0, -1.36, -1.4);
    this.floorMesh = floor;
    this.scene.add(floor);
  }

  private buildVortexDucks(): void {
    const key = new THREE.DirectionalLight('#FFFFFF', 2.8);
    key.position.set(2.5, 4.5, 4.0);
    this.duckScene.add(key);

    const cyanRim = new THREE.DirectionalLight('#3CF2B8', 2.4);
    cyanRim.position.set(-4.0, -1.5, 2.5);
    this.duckScene.add(cyanRim);

    const amberRim = new THREE.DirectionalLight('#FFC83D', 2.2);
    amberRim.position.set(4.0, -2.0, 2.0);
    this.duckScene.add(amberRim);

    const obsidianGlossMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1B1822'),
      roughness: 0.14,
      metalness: 0.78,
      flatShading: true,
      envMapIntensity: 1.35
    });

    const amberBeakMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFC83D'),
      emissive: new THREE.Color('#FF6B1A'),
      emissiveIntensity: 0.35,
      roughness: 0.2,
      metalness: 0.5,
      flatShading: true
    });

    // 2 glossy black ducks + 2 golden yellow ducks orbiting cleanly ON the outer ring rim (clear of text on all aspect ratios!)
    const configs = [
      { pos: new THREE.Vector3(0.12, 1.50, 0.22), scale: 0.58, gold: true },
      { pos: new THREE.Vector3(-1.84, -0.08, 0.30), scale: 0.60, gold: false },
      { pos: new THREE.Vector3(1.26, -1.08, 0.38), scale: 0.60, gold: true },
      { pos: new THREE.Vector3(-0.48, -1.44, 0.20), scale: 0.54, gold: false }
    ];

    configs.forEach((cfg, idx) => {
      const duck = createGoldenDuck();
      if (!cfg.gold) {
        duck.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (!m.isMesh) return;
          const mat = m.material as THREE.MeshStandardMaterial;
          if (mat && mat.color && mat.color.getHexString() === 'ff6b1a') {
            m.material = amberBeakMat;
          } else if (mat && mat.color && mat.color.getHexString() === 'ffc83d') {
            m.material = obsidianGlossMat;
          }
        });
      }
      duck.scale.setScalar(0.001);
      duck.position.copy(cfg.pos);
      duck.userData.baseScale = cfg.scale;
      this.duckScene.add(duck);

      this.floatingDucks.push({
        group: duck,
        basePos: cfg.pos.clone(),
        rotSpeed: new THREE.Vector3(0.18 + idx * 0.06, 0.32 + idx * 0.09, 0.14 - idx * 0.04),
        phase: idx * 1.7,
        impulse: 0
      });
    });
  }

  private buildCarousel(items: SheetItem[]): void {
    // Bold, taller Jesper Landberg card scale keeping full 16:10 widescreen framing (no cropped banner letters)
    const cardHeight = 2.22;
    const cardWidths = items.map((_, idx) => (idx % 3 === 1 ? 3.50 : 3.64));

    let cursor = 0;
    const offsets: number[] = [];
    for (let i = 0; i < items.length; i++) {
      const w = cardWidths[i];
      if (i === 0) {
        offsets.push(0);
        cursor = w * 0.5 + this.cardGap;
      } else {
        const center = cursor + w * 0.5;
        offsets.push(center);
        cursor = center + w * 0.5 + this.cardGap;
      }
    }
    this.totalTrackWidth = cursor + cardWidths[0] * 0.5;
    if (this.isCompact()) this.scrollTarget = this.scrollCurrent = 0; // celular abre com o 1o card centralizado

    items.forEach((item, idx) => {
      const cardW = cardWidths[idx];

      // High-density 64x40 subdivided mesh so the 3D silk-ribbon wave & helical twist bend buttery-smooth!
      const geo = new THREE.PlaneGeometry(cardW, cardHeight, 64, 40);

      const canvas = document.createElement('canvas');
      canvas.width = 1088;
      canvas.height = Math.round(1088 * (cardHeight / cardW));
      const ctx = canvas.getContext('2d')!;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());

      const mat = new THREE.ShaderMaterial({
        vertexShader: crtCardVertexShader,
        fragmentShader: crtCardFragmentShader,
        transparent: true,
        side: THREE.DoubleSide,
        uniforms: {
          uTexture: { value: texture },
          uTime: { value: 0 },
          uHover: { value: 0 },
          uVelocity: { value: 0 },
          uScroll: { value: 0 },
          uExpand: { value: 0 },
          uOpacity: { value: 1 },
          uSize: { value: new THREE.Vector2(cardW, cardHeight) },
          uMouseWorld: { value: new THREE.Vector3(0, 0, 0) },
          uMouseActive: { value: 0 },
          uVertical: { value: 0 }
        }
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.frustumCulled = false;
      mesh.userData.cardIndex = idx;
      this.scene.add(mesh);

      const card: CarouselCard = {
        item,
        index: idx,
        mesh,
        material: mat,
        canvas,
        ctx,
        texture,
        image: null,
        width: cardW,
        height: cardHeight,
        baseOffset: offsets[idx],
        hoverTarget: 0,
        hoverCurrent: 0
      };

      this.redrawCardCanvas(card);

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        card.image = img;
        this.redrawCardCanvas(card);
      };
      img.src = item.cardImage;

      this.cards.push(card);
    });
  }

  private redrawCardCanvas(card: CarouselCard): void {
    const { ctx, canvas, item, image } = card;
    const W = canvas.width;
    const H = canvas.height;
    const k = this.isCompact() ? 1.75 : 1; // no celular o card e pequeno: etiquetas maiores

    ctx.fillStyle = '#0A090D';
    ctx.fillRect(0, 0, W, H);

    if (image && image.naturalWidth > 0) {
      const imgAspect = image.naturalWidth / image.naturalHeight;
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
      ctx.drawImage(image, dx, dy, dw, dh);
    }

    // Subtle bottom gradient scrim ONLY (clean frameless Jesper card — no top bar, no CH 01 OSD)
    const botGrad = ctx.createLinearGradient(0, H - 150 * k, 0, H);
    botGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    botGrad.addColorStop(0.58, 'rgba(0, 0, 0, 0.42)');
    botGrad.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H - 150 * k, W, 150 * k);

    // Full-width band on every game that cannot be played or bought yet
    if (item.isWip) {
      const label = this.lang === 'pt' ? 'EM DESENVOLVIMENTO' : 'IN DEVELOPMENT';
      const bandH = 58 * k;
      ctx.fillStyle = '#FFC83D';
      ctx.fillRect(0, 0, W, bandH);
      ctx.font = `700 ${25 * k}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#0A0A0A';
      ctx.textAlign = 'center';
      ctx.fillText(label, W / 2, bandH / 2 + 9 * k);
    }

    // Bottom-left crisp white project title (exact Jesper Landberg placement & weight)
    ctx.textAlign = 'left';
    ctx.font = `500 ${33 * k}px "Space Grotesk", sans-serif`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(item.title, 30 * k, H - 30 * k, W - 125 * k);

    // Bottom-right solid pure-black circle + crisp white arrow (exact match to Jesper reference)
    const bx = W - 40 * k;
    const by = H - 38 * k;
    ctx.beginPath();
    ctx.arc(bx, by, 20 * k, 0, Math.PI * 2);
    ctx.fillStyle = '#050505';
    ctx.fill();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.2 * k;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 5.5 * k, by);
    ctx.lineTo(bx + 5.5 * k, by);
    ctx.moveTo(bx + 1.2 * k, by - 4.2 * k);
    ctx.lineTo(bx + 5.5 * k, by);
    ctx.lineTo(bx + 1.2 * k, by + 4.2 * k);
    ctx.stroke();

    card.texture.needsUpdate = true;
  }

  private wrapOffset(x: number): number {
    const len = this.trackLength();
    const half = len / 2;
    return (((x + half) % len) + len) % len - half;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  /** Tela em pe (celular): um card por vez, com etiquetas maiores. */
  private isCompact(): boolean {
    return this.width / this.height < 0.9;
  }

  /** Posicao do card na fita: na horizontal (computador) ou na vertical (celular em pe). */
  private offsetOf(card: CarouselCard): number {
    return this.isCompact() ? card.index * this.verticalPitch : card.baseOffset;
  }

  private trackLength(): number {
    return this.isCompact() ? this.cards.length * this.verticalPitch : this.totalTrackWidth;
  }

  /** Distancia da camera que faz o card mais largo caber na tela. */
  private carouselCamZ(): number {
    const fitWidth = 3.64 / (this.isCompact() ? 0.84 : 0.93);
    return Math.max(5.85, fitWidth / (2 * Math.tan(THREE.MathUtils.degToRad(21)) * (this.width / this.height)));
  }

  private worldPerPixel(): number {
    if (!this.isCompact()) return 0.0085;
    return (2 * Math.tan(THREE.MathUtils.degToRad(21)) * this.carouselCamZ() * (this.width / this.height)) / this.width;
  }

  private updatePointer(e: PointerEvent): void {
    this.touchMode = e.pointerType === 'touch';
    this.pointer.x = (e.clientX / this.width) * 2 - 1;
    this.pointer.y = -(e.clientY / this.height) * 2 + 1;
  }

  private handleResize = (): void => {
    const wasCompact = this.isCompact();
    const centered = this.nearestCardIndex();
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height);

    this.renderTarget.setSize(
      Math.floor(this.width * this.pixelRatio),
      Math.floor(this.height * this.pixelRatio)
    );
    this.postMaterial.uniforms.uResolution.value.set(
      this.width * this.pixelRatio,
      this.height * this.pixelRatio
    );
    if (wasCompact !== this.isCompact()) {
      this.cards.forEach((c) => this.redrawCardCanvas(c));
      if (this.cards[centered]) this.scrollTarget = this.scrollCurrent = this.offsetOf(this.cards[centered]);
      this.velocity = 0;
    }
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.interactionLocked || this.vortexTarget > 0.5 || this.carouselVisibleTarget < 0.5) return;
    e.preventDefault();
    // Exact Jesper mapping: vertical wheel (+deltaY) drives horizontal carousel cleanly with kinetic inertia
    const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
    this.scrollTarget += delta * 0.0052;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.interactionLocked || !e.isPrimary) return;
    // Toque nao gera pointermove antes: sem isto o alvo seria a posicao do toque anterior
    this.updatePointer(e);
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, .sheet-backdrop.is-open, .full-index.is-active')) return;

    this.isDragging = this.carouselVisibleTarget > 0.5 && this.vortexTarget < 0.5;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragLastX = e.clientX;
    this.dragLastY = e.clientY;
    this.dragLastT = e.timeStamp;
    this.flickVel = 0;

    if (this.isDragging) {
      document.documentElement.classList.add('grabbing');
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    if (!e.isPrimary) return;
    this.updatePointer(e);

    if (this.isDragging) {
      const moved = this.isCompact() ? e.clientY - this.dragLastY : e.clientX - this.dragLastX;
      this.dragLastX = e.clientX;
      this.dragLastY = e.clientY;
      const dt = Math.max(1, e.timeStamp - this.dragLastT);
      this.dragLastT = e.timeStamp;
      this.flickVel = this.flickVel * 0.6 + (moved / dt) * 0.4;
      this.scrollTarget -= moved * this.worldPerPixel();
    }
  };

  private nearestCardIndex(): number {
    let best = Infinity;
    let idx = 0;
    for (const card of this.cards) {
      const d = Math.abs(this.wrapOffset(this.offsetOf(card) - this.scrollTarget));
      if (d < best) {
        best = d;
        idx = card.index;
      }
    }
    return idx;
  }

  /** Celular: ao soltar o dedo a fita segue no embalo do gesto e desacelera sozinha. */
  private releaseFlick(releasedAt: number): void {
    if (!this.isCompact() || releasedAt - this.dragLastT > 90) return;
    const vel = THREE.MathUtils.clamp(this.flickVel, -3.2, 3.2);
    this.scrollTarget -= vel * 330 * this.worldPerPixel();
  }

  private handlePointerCancel = (e: PointerEvent): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    document.documentElement.classList.remove('grabbing');
    this.releaseFlick(e.timeStamp);
  };

  private handlePointerUp = (e: PointerEvent): void => {
    if (!e.isPrimary) return;
    this.updatePointer(e);
    const wasDragging = this.isDragging;
    this.isDragging = false;
    document.documentElement.classList.remove('grabbing');

    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, .sheet-backdrop.is-open, .full-index.is-active')) return;

    const totalMove = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
    if (totalMove > 10) {
      if (wasDragging) this.releaseFlick(e.timeStamp);
      return;
    }

    // Click inside Vortex -> duck click pulses central ring; clicking OUTSIDE the ring closes Profile / Radio!
    if (this.vortexCurrent > 0.5) {
      if (target.closest('.vortex-card')) return;

      this.raycaster.setFromCamera(this.pointer, this.camera);
      for (let i = 0; i < this.floatingDucks.length; i++) {
        const hits = this.raycaster.intersectObject(this.floatingDucks[i].group, true);
        if (hits.length > 0) {
          this.triggerVortexPulse(i);
          this.onDuckClick();
          return;
        }
      }

      // Compute normalized aspect-corrected radial distance from center of the chromatic Einstein ring
      const aspect = this.width / Math.max(this.height, 1);
      const rx = this.pointer.x * 0.5 * aspect;
      const ry = this.pointer.y * 0.5;
      const radialDist = Math.hypot(rx, ry);
      if (radialDist > 0.43) {
        this.onVortexOutsideClick?.();
      }
      return;
    }

    // Click on curved black CRT card -> open FLIP expanding Project Case Study
    if (wasDragging && this.carouselVisibleCurrent > 0.5) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(
        this.cards.map((c) => c.mesh),
        false
      );
      if (hits.length > 0) {
        const idx = hits[0].object.userData.cardIndex as number;
        const card = this.cards[idx];
        if (card) {
          const rect = this.getCardScreenRect(idx);
          this.onSelectProject(card.item, idx, rect);
        }
      }
    }
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (this.interactionLocked || this.vortexTarget > 0.5 || this.carouselVisibleTarget < 0.5) return;
    const step = this.isCompact() ? this.verticalPitch : 3.74;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      this.scrollTarget += step;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      this.scrollTarget -= step;
    }
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.pointerSmooth.lerp(this.pointer, 0.08);

    // Smooth free inertia (~800ms silky settle matching jesperlandberg.com, no forced snap)
    const prevScroll = this.scrollCurrent;
    // Dedo na tela: a fita acompanha de perto; solta, volta a inercia macia
    const lerpAlpha = 1 - Math.exp(-delta * (this.isDragging && this.touchMode ? 20 : 5.8));
    this.scrollCurrent = THREE.MathUtils.lerp(this.scrollCurrent, this.scrollTarget, lerpAlpha);
    const instantVel = (this.scrollCurrent - prevScroll) / Math.max(delta, 0.008);
    // Responsive velocity envelope that swells smoothly during bursts and relaxes cleanly back to rest
    const velAlpha = 1 - Math.exp(-delta * 6.5);
    this.velocity = THREE.MathUtils.lerp(this.velocity, instantVel * 0.22, velAlpha);

    // Smooth vortex & view transitions
    this.vortexCurrent = THREE.MathUtils.lerp(this.vortexCurrent, this.vortexTarget, 0.075);
    this.carouselVisibleCurrent = THREE.MathUtils.lerp(
      this.carouselVisibleCurrent,
      this.carouselVisibleTarget,
      0.09
    );
    if (this.degaussValue > 0.001) {
      this.degaussValue *= 0.89;
    }

    // Rock-solid editorial camera matching bold Jesper Landberg framing
    // O vortice (Profile / Radio) mantem o enquadramento proprio, para os patinhos ficarem longe do texto
    const vortexZ = this.width < 900 ? 7.6 : 5.85;
    const camZ = this.vortexTarget > 0.5 ? vortexZ : this.carouselCamZ();
    this.camera.position.x = 0;
    this.camera.position.y = 0.06;
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, camZ, 0.08);
    this.camera.lookAt(0, -0.02, 0);

    // Hover raycast on curved cards (with exact 3D hit point for Jesper localized cursor ripple!)
    let newHovered = -1;
    let newHoveredDuck = -1;
    this.mouseActiveTarget = 0;

    let outsideVortex = false;
    if (
      !this.interactionLocked &&
      this.carouselVisibleCurrent > 0.6 &&
      this.vortexCurrent < 0.2 &&
      !this.touchMode &&
      !this.isDragging
    ) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(
        this.cards.map((c) => c.mesh),
        false
      );
      if (hits.length > 0) {
        newHovered = hits[0].object.userData.cardIndex as number;
        this.mouseWorldTarget.copy(hits[0].point);
        this.mouseActiveTarget = 1;
      }
    } else if (!this.interactionLocked && this.vortexCurrent > 0.5) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      for (let i = 0; i < this.floatingDucks.length; i++) {
        if (this.raycaster.intersectObject(this.floatingDucks[i].group, true).length > 0) {
          newHoveredDuck = i;
          break;
        }
      }
      if (newHoveredDuck < 0) {
        const aspect = this.width / Math.max(this.height, 1);
        const radialDist = Math.hypot(this.pointer.x * 0.5 * aspect, this.pointer.y * 0.5);
        outsideVortex = radialDist > 0.43;
      }
    }

    this.mouseWorldSmooth.lerp(this.mouseWorldTarget, 0.14);
    this.mouseActiveSmooth = THREE.MathUtils.lerp(this.mouseActiveSmooth, this.mouseActiveTarget, 0.12);

    const wantsPointer = newHovered >= 0 || newHoveredDuck >= 0 || outsideVortex;
    document.documentElement.classList.toggle('is-pointer', wantsPointer);

    if (newHovered !== this.hoveredCardIdx || newHoveredDuck !== this.hoveredDuckIdx) {
      this.hoveredCardIdx = newHovered;
      this.hoveredDuckIdx = newHoveredDuck;
      this.onCardHover?.(newHovered >= 0 ? this.cards[newHovered].item : null);
    }

    // Damped elastic spring physics for the central vortex pulse triggered by duck clicks
    const springK = 52.0;
    const damping = 7.2;
    const acc = -springK * this.vortexPulse - damping * this.vortexPulseVel;
    this.vortexPulseVel += acc * delta;
    this.vortexPulse += this.vortexPulseVel * delta;
    if (Math.abs(this.vortexPulse) < 0.0005 && Math.abs(this.vortexPulseVel) < 0.0005) {
      this.vortexPulse = 0;
      this.vortexPulseVel = 0;
    }
    if (this.vortexWave < 1.0) {
      this.vortexWave = Math.min(1.0, this.vortexWave + delta * 1.15);
    }

    let closestDist = Infinity;
    let centerCard = this.cards[0];

    const expandTarget = this.expandedCardIdx >= 0 ? 1 : 0;
    this.expandProgress = THREE.MathUtils.lerp(this.expandProgress, expandTarget, 0.12);

    const compact = this.isCompact();
    // Atras do Profile / Radio a pilha fica mais escura (ainda colore o vortice); e o piso sai, porque ela o cruzaria
    const stackFade = compact ? 1 - 0.4 * THREE.MathUtils.smoothstep(this.vortexCurrent, 0.05, 0.55) : 1;
    this.floorMesh.visible = !compact || this.carouselVisibleCurrent < 0.4;

    for (const card of this.cards) {
      const wrappedX = this.wrapOffset(this.offsetOf(card) - this.scrollCurrent);
      const distToCenter = Math.abs(wrappedX);
      if (distToCenter < closestDist) {
        closestDist = distToCenter;
        centerCard = card;
      }

      card.hoverTarget = card.index === this.hoveredCardIdx ? 1 : 0;
      card.hoverCurrent = THREE.MathUtils.lerp(card.hoverCurrent, card.hoverTarget, 0.12);

      const isExpanded = card.index === this.expandedCardIdx;
      const expandZ = isExpanded ? this.expandProgress * 1.4 : -this.expandProgress * 0.7;
      const hideDropY = (1 - this.carouselVisibleCurrent) * -1.4;

      if (compact) {
        card.mesh.position.set(0, -wrappedX + hideDropY, expandZ);
        card.mesh.scale.setScalar(3.64 / card.width); // todas com a mesma largura na pilha
      } else {
        card.mesh.position.set(wrappedX, 0.04 + hideDropY, expandZ);
        card.mesh.scale.setScalar(1);
      }
      card.material.uniforms.uVertical.value = compact ? 1 : 0;
      card.mesh.visible = distToCenter < 11.5 && this.carouselVisibleCurrent > 0.01;

      card.material.uniforms.uTime.value = elapsed;
      card.material.uniforms.uHover.value = Math.max(
        card.hoverCurrent,
        isExpanded ? this.expandProgress : 0
      );
      card.material.uniforms.uVelocity.value = this.velocity;
      card.material.uniforms.uScroll.value = this.scrollCurrent;
      card.material.uniforms.uExpand.value = isExpanded ? this.expandProgress : 0;
      card.material.uniforms.uOpacity.value = this.carouselVisibleCurrent * stackFade;
      card.material.uniforms.uMouseWorld.value.copy(this.mouseWorldSmooth);
      card.material.uniforms.uMouseActive.value = this.mouseActiveSmooth;
    }

    // Reflective grid floor tracks centered CRT monitor color + localized cursor ripple
    if (centerCard) {
      const nextCard = this.cards[(centerCard.index + 1) % this.cards.length];
      this.floorMat.uniforms.uAccentA.value.lerp(new THREE.Color(centerCard.item.accentColor), 0.06);
      this.floorMat.uniforms.uAccentB.value.lerp(new THREE.Color(nextCard.item.accentColor), 0.06);
    }
    this.floorMat.uniforms.uTime.value = elapsed;
    this.floorMat.uniforms.uScrollX.value = this.scrollCurrent;
    this.floorMat.uniforms.uVortex.value = this.vortexCurrent;
    this.floorMat.uniforms.uMouseWorld.value.copy(this.mouseWorldSmooth);
    this.floorMat.uniforms.uMouseActive.value = this.mouseActiveSmooth;

    // Animate zero-gravity glossy 3D Ducks inside the Profile / Radio Vortex
    const duckVis = this.vortexCurrent > 0.02;
    // Tela baixa: patinhos menores e mais para fora, para nao cobrir o texto
    const duckScale = this.height < 500 ? 0.62 : this.height < 700 && this.isCompact() ? 0.72 : 1;
    const duckSpreadY = this.height < 700 && this.isCompact() ? 1.34 : 1;
    for (const d of this.floatingDucks) {
      d.group.visible = duckVis;
      if (!duckVis) continue;
      if (d.impulse > 0.001) {
        d.impulse *= Math.exp(-delta * 5.2);
      }
      const baseScale = ((d.group.userData.baseScale as number) || 0.6) * duckScale;
      const bounce = 1.0 + Math.sin(d.impulse * Math.PI) * 0.24;
      const s = baseScale * THREE.MathUtils.smoothstep(this.vortexCurrent, 0.15, 0.95) * bounce;
      d.group.scale.setScalar(Math.max(0.001, s));
      d.group.position.set(
        d.basePos.x + Math.sin(elapsed * 0.55 + d.phase) * 0.16 + this.pointerSmooth.x * 0.18,
        d.basePos.y * duckSpreadY + Math.cos(elapsed * 0.65 + d.phase) * 0.14 + this.pointerSmooth.y * 0.14,
        d.basePos.z + Math.sin(elapsed * 0.4 + d.phase) * 0.18 + d.impulse * 0.25
      );
      const spinBoost = 1.0 + d.impulse * 11.0;
      d.group.rotation.x += delta * d.rotSpeed.x * spinBoost;
      d.group.rotation.y += delta * d.rotSpeed.y * spinBoost;
      d.group.rotation.z += delta * d.rotSpeed.z * spinBoost;
    }

    // Ficha aberta cobre a tela no celular: congela o 3D e poupa bateria
    if (this.interactionLocked && this.width <= 960 && this.expandProgress > 0.985) return;

    // Pass 1: Render curved cards & reflective grid floor into FBO
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    // Pass 2: Composite Gravitational-Lens Chromatic Vortex + Central Duck Pulse to screen
    this.postMaterial.uniforms.uTime.value = elapsed;
    this.postMaterial.uniforms.uVortex.value = this.vortexCurrent;
    this.postMaterial.uniforms.uVortexPulse.value = this.vortexPulse;
    this.postMaterial.uniforms.uVortexWave.value = this.vortexWave;
    this.postMaterial.uniforms.uPointer.value.copy(this.pointerSmooth);
    this.postMaterial.uniforms.uVelocity.value = this.velocity;
    this.postMaterial.uniforms.uDegauss.value = this.degaussValue;

    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(this.postScene, this.postCamera);

    // Pass 3: Render Zero-Gravity Glossy 3D Ducks cleanly inside the black-hole vortex
    if (duckVis) {
      this.renderer.clearDepth();
      this.renderer.render(this.duckScene, this.camera);
    }
  };

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('wheel', this.handleWheel);
    window.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.renderer.dispose();
  }
}
