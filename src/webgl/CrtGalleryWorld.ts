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
  private cards: CarouselCard[] = [];
  private totalTrackWidth = 0;
  private readonly cardGap = 0.14; // Tight sleek Jesper Landberg inter-card spacing

  // Infinite Horizontal Virtual Scroll & Free Smooth Inertia (exact Jesper physics)
  private scrollTarget = 0;
  private scrollCurrent = 0;
  private velocity = 0;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragLastX = 0;

  // View State Uniforms
  private vortexTarget = 0;
  private vortexCurrent = 0;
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
  private raycaster = new THREE.Raycaster();
  private hoveredCardIdx = -1;

  private clock = new THREE.Clock();
  private rafId = 0;

  private onSelectProject: (item: SheetItem, index: number, originRect: ScreenRect) => void;
  private onDuckClick: () => void;
  private onCardHover?: (item: SheetItem | null) => void;

  constructor(
    canvas: HTMLCanvasElement,
    items: SheetItem[],
    callbacks: {
      onSelectProject: (item: SheetItem, index: number, originRect: ScreenRect) => void;
      onDuckClick: () => void;
      onCardHover?: (item: SheetItem | null) => void;
    }
  ) {
    this.canvas = canvas;
    this.onSelectProject = callbacks.onSelectProject;
    this.onDuckClick = callbacks.onDuckClick;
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
    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 0.12, 5.2);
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
    const currentWrapped = this.wrapOffset(card.baseOffset - this.scrollTarget);
    this.scrollTarget += currentWrapped;
  }

  private buildFloor(): void {
    const geo = new THREE.PlaneGeometry(64, 46, 1, 1);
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
        uVortex: { value: 0 }
      }
    });

    const floor = new THREE.Mesh(geo, this.floorMat);
    floor.position.set(0, -1.24, -1.5);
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

    const configs = [
      { pos: new THREE.Vector3(0.05, 1.38, 0.2), scale: 0.62, gold: false },
      { pos: new THREE.Vector3(-0.98, -0.58, 0.35), scale: 0.68, gold: false },
      { pos: new THREE.Vector3(0.75, -1.18, 0.45), scale: 0.64, gold: false },
      { pos: new THREE.Vector3(-0.22, -1.25, 0.15), scale: 0.56, gold: true }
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
        phase: idx * 1.7
      });
    });
  }

  private buildCarousel(items: SheetItem[]): void {
    // Sleek Jesper-scale horizontal CRT cards (~48% viewport height, clean 16:10 widescreen framing)
    const cardHeight = 1.92;
    const cardWidths = items.map(() => 3.10);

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
          uAccent: { value: new THREE.Color(item.accentColor) }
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
      img.src = item.coverImage;

      this.cards.push(card);
    });
  }

  private redrawCardCanvas(card: CarouselCard): void {
    const { ctx, canvas, item, index, image } = card;
    const W = canvas.width;
    const H = canvas.height;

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

    // Refined top & bottom gradient scrims
    const topGrad = ctx.createLinearGradient(0, 0, 0, 96);
    topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.54)');
    topGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, W, 96);

    const botGrad = ctx.createLinearGradient(0, H - 165, 0, H);
    botGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    botGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.58)');
    botGrad.addColorStop(1, 'rgba(0, 0, 0, 0.88)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, H - 165, W, 165);

    // Top-left subtle CRT Channel OSD
    const chLabel = `CH ${String(index + 1).padStart(2, '0')}`;
    ctx.font = '500 19px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(243, 234, 211, 0.82)';
    ctx.textAlign = 'left';
    ctx.fillText(chLabel, 36, 46);

    // Top-right amber badge for WIP projects
    if (item.isWip) {
      ctx.textAlign = 'right';
      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.fillStyle = '#FFC83D';
      ctx.fillText(this.lang === 'pt' ? '● EM PRODUÇÃO' : '● IN DEVELOPMENT', W - 36, 46);
    }

    // Bottom-left crisp project title (bends organically with the 3D ribbon just like Jesper!)
    ctx.textAlign = 'left';
    ctx.font = '600 34px "Space Grotesk", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(item.title, 36, H - 36, W - 140);

    // Bottom-right circular arrow button (Jesper signature black circle + white arrow)
    const bx = W - 48;
    const by = H - 46;
    ctx.beginPath();
    ctx.arc(bx, by, 21, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8, 8, 10, 0.92)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx - 6, by);
    ctx.lineTo(bx + 6, by);
    ctx.moveTo(bx + 1.5, by - 4.5);
    ctx.lineTo(bx + 6, by);
    ctx.lineTo(bx + 1.5, by + 4.5);
    ctx.stroke();

    card.texture.needsUpdate = true;
  }

  private wrapOffset(x: number): number {
    const half = this.totalTrackWidth / 2;
    return (((x + half) % this.totalTrackWidth) + this.totalTrackWidth) % this.totalTrackWidth - half;
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('wheel', this.handleWheel, { passive: false });
    window.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  private handleResize = (): void => {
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
  };

  private handleWheel = (e: WheelEvent): void => {
    if (this.interactionLocked || this.vortexTarget > 0.5 || this.carouselVisibleTarget < 0.5) return;
    e.preventDefault();
    // Exact Jesper mapping: vertical wheel (+deltaY) drives horizontal carousel cleanly with kinetic inertia
    const delta = e.deltaY !== 0 ? e.deltaY : e.deltaX;
    this.scrollTarget += delta * 0.0052;
  };

  private handlePointerDown = (e: PointerEvent): void => {
    if (this.interactionLocked) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, .sheet-backdrop.is-open, .full-index.is-active')) return;

    this.isDragging = this.carouselVisibleTarget > 0.5 && this.vortexTarget < 0.5;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragLastX = e.clientX;

    if (this.isDragging) {
      document.documentElement.classList.add('grabbing');
    }
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.pointer.x = (e.clientX / this.width) * 2 - 1;
    this.pointer.y = -(e.clientY / this.height) * 2 + 1;

    if (this.isDragging) {
      const dx = e.clientX - this.dragLastX;
      this.dragLastX = e.clientX;
      this.scrollTarget -= dx * 0.0085;
    }
  };

  private handlePointerUp = (e: PointerEvent): void => {
    const wasDragging = this.isDragging;
    this.isDragging = false;
    document.documentElement.classList.remove('grabbing');

    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, .sheet-backdrop.is-open, .full-index.is-active')) return;

    const totalMove = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
    if (totalMove > 10) return;

    // Click inside Vortex -> check floating 3D Ducks
    if (this.vortexCurrent > 0.5) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(
        this.floatingDucks.map((d) => d.group),
        true
      );
      if (hits.length > 0) {
        this.onDuckClick();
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
    if (e.key === 'ArrowRight') {
      this.scrollTarget += 3.26;
    } else if (e.key === 'ArrowLeft') {
      this.scrollTarget -= 3.26;
    }
  };

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.pointerSmooth.lerp(this.pointer, 0.08);

    // Smooth free inertia (~800ms silky settle matching jesperlandberg.com, no forced snap)
    const prevScroll = this.scrollCurrent;
    const lerpAlpha = 1 - Math.exp(-delta * 5.8);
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

    // Rock-solid editorial camera (zero distracting mouse-move jitter at rest, exact Jesper feel)
    const camZ = this.width < 900 ? 6.8 : 5.15;
    this.camera.position.x = 0;
    this.camera.position.y = 0.08;
    this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, camZ, 0.08);
    this.camera.lookAt(0, -0.02, 0);

    // Hover raycast on curved CRT cards
    let newHovered = -1;
    if (
      !this.interactionLocked &&
      this.carouselVisibleCurrent > 0.6 &&
      this.vortexCurrent < 0.2 &&
      !this.isDragging
    ) {
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(
        this.cards.map((c) => c.mesh),
        false
      );
      if (hits.length > 0) {
        newHovered = hits[0].object.userData.cardIndex as number;
      }
    }

    if (newHovered !== this.hoveredCardIdx) {
      this.hoveredCardIdx = newHovered;
      this.onCardHover?.(newHovered >= 0 ? this.cards[newHovered].item : null);
    }

    let closestDist = Infinity;
    let centerCard = this.cards[0];

    const expandTarget = this.expandedCardIdx >= 0 ? 1 : 0;
    this.expandProgress = THREE.MathUtils.lerp(this.expandProgress, expandTarget, 0.12);

    for (const card of this.cards) {
      const wrappedX = this.wrapOffset(card.baseOffset - this.scrollCurrent);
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

      card.mesh.position.set(wrappedX, 0.04 + hideDropY, expandZ);
      card.mesh.visible = distToCenter < 11.5 && this.carouselVisibleCurrent > 0.01;

      card.material.uniforms.uTime.value = elapsed;
      card.material.uniforms.uHover.value = Math.max(
        card.hoverCurrent,
        isExpanded ? this.expandProgress : 0
      );
      card.material.uniforms.uVelocity.value = this.velocity;
      card.material.uniforms.uScroll.value = this.scrollCurrent;
      card.material.uniforms.uExpand.value = isExpanded ? this.expandProgress : 0;
      card.material.uniforms.uOpacity.value = this.carouselVisibleCurrent;
    }

    // Reflective grid floor tracks centered CRT monitor color
    if (centerCard) {
      const nextCard = this.cards[(centerCard.index + 1) % this.cards.length];
      this.floorMat.uniforms.uAccentA.value.lerp(new THREE.Color(centerCard.item.accentColor), 0.06);
      this.floorMat.uniforms.uAccentB.value.lerp(new THREE.Color(nextCard.item.accentColor), 0.06);
    }
    this.floorMat.uniforms.uTime.value = elapsed;
    this.floorMat.uniforms.uScrollX.value = this.scrollCurrent;
    this.floorMat.uniforms.uVortex.value = this.vortexCurrent;

    // Animate zero-gravity glossy 3D Ducks inside the Profile / Radio Vortex
    const duckVis = this.vortexCurrent > 0.02;
    for (const d of this.floatingDucks) {
      d.group.visible = duckVis;
      if (!duckVis) continue;
      const baseScale = (d.group.userData.baseScale as number) || 0.6;
      const s = baseScale * THREE.MathUtils.smoothstep(this.vortexCurrent, 0.15, 0.95);
      d.group.scale.setScalar(Math.max(0.001, s));
      d.group.position.set(
        d.basePos.x + Math.sin(elapsed * 0.55 + d.phase) * 0.22 + this.pointerSmooth.x * 0.18,
        d.basePos.y + Math.cos(elapsed * 0.65 + d.phase) * 0.18 + this.pointerSmooth.y * 0.14,
        d.basePos.z + Math.sin(elapsed * 0.4 + d.phase) * 0.2
      );
      d.group.rotation.x += delta * d.rotSpeed.x;
      d.group.rotation.y += delta * d.rotSpeed.y;
      d.group.rotation.z += delta * d.rotSpeed.z;
    }

    // Pass 1: Render curved black CRT ribbon cards & reflective grid floor into FBO
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    // Pass 2: Composite Gravitational-Lens Chromatic Vortex + ultra-clean post-FX to screen
    this.postMaterial.uniforms.uTime.value = elapsed;
    this.postMaterial.uniforms.uVortex.value = this.vortexCurrent;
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
    window.removeEventListener('keydown', this.handleKeyDown);
    this.renderer.dispose();
  }
}
