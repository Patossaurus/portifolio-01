import * as THREE from 'three';
import {
  gridFragmentShader,
  gridVertexShader,
  mediaFragmentShader,
  mediaVertexShader,
  monolithFragmentShader,
  monolithVertexShader,
  particleFragmentShader,
  particleVertexShader,
  postFragmentShader,
  postVertexShader
} from './shaders';
import { createGoldenDuck } from './DuckBuilder';
import { RetroCrtMonitor, TvAction } from './CrtMonitorBuilder';
import { Lang, ShippedProject } from '../data/projects';

export type ShaderMode = 'cinema' | 'crt' | 'blueprint';

interface MediaPlaneItem {
  id: string;
  el: HTMLElement;
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  hoverTarget: number;
  hoverCurrent: number;
  mouseUV: THREE.Vector2;
  visible: boolean;
}

export class PortfolioWorld {
  private bgCanvas: HTMLCanvasElement;
  private mediaCanvas: HTMLCanvasElement;

  private renderer: THREE.WebGLRenderer;
  private mediaRenderer: THREE.WebGLRenderer;

  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;

  private mediaScene: THREE.Scene;
  private mediaCamera: THREE.OrthographicCamera;
  private mediaItems: MediaPlaneItem[] = [];
  private textureLoader = new THREE.TextureLoader();

  // FBO Post-processing pipeline
  private renderTarget: THREE.WebGLRenderTarget;
  private postScene: THREE.Scene;
  private postCamera: THREE.OrthographicCamera;
  private postMaterial: THREE.ShaderMaterial;

  // Hero 3D Retro CRT Monitor Centerpiece
  private crtMonitor: RetroCrtMonitor;

  // Scroll Chapters 3D Sculpture (Monolith + Shards + Orbiting Duck)
  private centerpiece = new THREE.Group();
  private shardsGroup = new THREE.Group();
  private monolithMat!: THREE.ShaderMaterial;
  private monolithWire!: THREE.LineSegments;
  private outerRing!: THREE.Mesh;
  private innerRing!: THREE.Mesh;
  private duckGroup!: THREE.Group;
  private duckOrbitAngle = 0;

  // Particles & Blueprint grid
  private particleMat!: THREE.ShaderMaterial;
  private gridMat!: THREE.ShaderMaterial;

  // State
  private clock = new THREE.Clock();
  private pointer = new THREE.Vector2(0, 0);
  private pointerSmooth = new THREE.Vector2(0, 0);
  private scrollProgress = 0;
  private scrollVelocity = 0;
  private scrollVelocitySmooth = 0;
  private width = window.innerWidth;
  private height = window.innerHeight;
  private pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  private raycaster = new THREE.Raycaster();
  private pulseValue = 0;
  private shockTime = 2.0;
  private isWebGL2 = false;
  private shaderMode: ShaderMode = 'cinema';

  private onDuckClick?: () => void;
  private onTvAction?: (action: TvAction) => void;
  private onHoverAction?: (action: TvAction | null) => void;
  private lastHoveredAction: TvAction | null = null;
  private onFpsUpdate?: (fps: number, webgl2: boolean) => void;
  private fpsFrames = 0;
  private fpsLastTime = performance.now();

  private rafId = 0;

  constructor(
    bgCanvas: HTMLCanvasElement,
    mediaCanvas: HTMLCanvasElement,
    callbacks?: {
      onDuckClick?: () => void;
      onTvAction?: (action: TvAction) => void;
      onHoverAction?: (action: TvAction | null) => void;
      onFpsUpdate?: (fps: number, webgl2: boolean) => void;
    }
  ) {
    this.bgCanvas = bgCanvas;
    this.mediaCanvas = mediaCanvas;
    this.onDuckClick = callbacks?.onDuckClick;
    this.onTvAction = callbacks?.onTvAction;
    this.onHoverAction = callbacks?.onHoverAction;
    this.onFpsUpdate = callbacks?.onFpsUpdate;

    // Explicitly request WebGL2 contexts
    const bgCtx = bgCanvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.isWebGL2 = Boolean(bgCtx);

    this.renderer = new THREE.WebGLRenderer({
      canvas: bgCanvas,
      context: bgCtx || undefined,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height);
    this.renderer.setClearColor('#09070B', 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;

    const mediaCtx = mediaCanvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });

    this.mediaRenderer = new THREE.WebGLRenderer({
      canvas: mediaCanvas,
      context: mediaCtx || undefined,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.mediaRenderer.setPixelRatio(this.pixelRatio);
    this.mediaRenderer.setSize(this.width, this.height);
    this.mediaRenderer.setClearColor(0x000000, 0);

    // Main 3D Scene
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#09070B', 0.045);
    this.camera = new THREE.PerspectiveCamera(40, this.width / this.height, 0.1, 100);
    this.camera.position.set(0, 0.2, 6.4);

    // DOM-Synced WebGL2 Media Scene (pixel coordinate space)
    this.mediaScene = new THREE.Scene();
    this.mediaCamera = new THREE.OrthographicCamera(
      -this.width / 2,
      this.width / 2,
      this.height / 2,
      -this.height / 2,
      -500,
      500
    );
    this.mediaCamera.position.z = 200;

    // FBO Post-Processing setup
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
      vertexShader: postVertexShader,
      fragmentShader: postFragmentShader,
      uniforms: {
        tDiffuse: { value: this.renderTarget.texture },
        uTime: { value: 0 },
        uVelocity: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uResolution: { value: new THREE.Vector2(this.width * this.pixelRatio, this.height * this.pixelRatio) },
        uMode: { value: 0 },
        uShockTime: { value: 2.0 },
        uShockOrigin: { value: new THREE.Vector2(0.5, 0.5) }
      }
    });
    const postQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMaterial);
    this.postScene.add(postQuad);

    this.setupLights();

    // Hero Retro 3D CRT Monitor
    this.crtMonitor = new RetroCrtMonitor();
    this.crtMonitor.group.position.set(1.75, 0.02, 0.7);
    this.crtMonitor.group.rotation.set(0.05, -0.36, -0.01);
    this.scene.add(this.crtMonitor.group);

    this.buildCenterpiece();
    this.buildParticles();
    this.buildGrid();
    this.bindEvents();
    this.animate();
  }

  public setTvChannel(project: ShippedProject, index: number, total: number, lang: Lang, withStatic = true): void {
    this.crtMonitor.setChannel(project, index, total, lang, withStatic);
  }

  public pressTvButton(action: TvAction): void {
    this.crtMonitor.triggerButtonPress(action);
  }

  public setShaderMode(mode: ShaderMode): void {
    this.shaderMode = mode;
    const modeNum = mode === 'cinema' ? 0 : mode === 'crt' ? 1 : 2;
    this.postMaterial.uniforms.uMode.value = modeNum;
    this.triggerShockwave(0.5, 0.5);
  }

  public setScrollState(progress: number, velocity: number): void {
    this.scrollProgress = progress;
    this.scrollVelocity = velocity;
  }

  public triggerShockwave(nx = 0.5, ny = 0.5): void {
    this.shockTime = 0.001;
    this.pulseValue = 1.0;
    this.postMaterial.uniforms.uShockOrigin.value.set(nx, ny);
  }

  private setupLights(): void {
    // Crisp studio lighting so the off-white Retro CRT Monitor chamfers & side vents look photographic
    const hemi = new THREE.HemisphereLight('#FFF8EC', '#1B1622', 0.95);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#FFF6E5', 2.45);
    key.position.set(2.5, 5.2, 6.0);
    this.scene.add(key);

    const rimLeft = new THREE.DirectionalLight('#5CE1E6', 1.15);
    rimLeft.position.set(-5.5, 1.5, 3.0);
    this.scene.add(rimLeft);

    const rimRight = new THREE.DirectionalLight('#FFC83D', 1.35);
    rimRight.position.set(6.5, 2.2, -1.5);
    this.scene.add(rimRight);

    const underFill = new THREE.PointLight('#FF7A24', 1.2, 12);
    underFill.position.set(1.5, -2.5, 2.8);
    this.scene.add(underFill);
  }

  private buildCenterpiece(): void {
    // 1. Core procedural shader monolith (rises gracefully in Chapters 02-06 as the CRT Monitor exits)
    const coreGeo = new THREE.IcosahedronGeometry(1.38, 6);
    this.monolithMat = new THREE.ShaderMaterial({
      vertexShader: monolithVertexShader,
      fragmentShader: monolithFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0.25 },
        uPulse: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uColorPrimary: { value: new THREE.Color('#FFC83D') },
        uColorSecondary: { value: new THREE.Color('#3CF2B8') },
        uColorCore: { value: new THREE.Color('#130E18') }
      }
    });
    const coreMesh = new THREE.Mesh(coreGeo, this.monolithMat);
    this.centerpiece.add(coreMesh);

    const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.74, 1));
    this.monolithWire = new THREE.LineSegments(
      wireGeo,
      new THREE.LineBasicMaterial({
        color: '#3CF2B8',
        transparent: true,
        opacity: 0.28
      })
    );
    this.centerpiece.add(this.monolithWire);

    this.outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.38, 0.011, 12, 120),
      new THREE.MeshBasicMaterial({
        color: '#FFC83D',
        transparent: true,
        opacity: 0.42
      })
    );
    this.outerRing.rotation.x = Math.PI * 0.42;
    this.outerRing.rotation.y = 0.22;
    this.centerpiece.add(this.outerRing);

    this.innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.02, 0.008, 12, 96),
      new THREE.MeshBasicMaterial({
        color: '#5CE1E6',
        transparent: true,
        opacity: 0.34
      })
    );
    this.innerRing.rotation.x = -Math.PI * 0.32;
    this.innerRing.rotation.z = 0.45;
    this.centerpiece.add(this.innerRing);

    const nodeGeo = new THREE.OctahedronGeometry(0.065, 0);
    const nodeMat = new THREE.MeshBasicMaterial({ color: '#F3EAD3' });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(Math.cos(a) * 2.38, Math.sin(a) * 2.38, 0);
      this.outerRing.add(node);
    }

    // Sculptural obsidian & brushed-brass floating shards
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: '#181220',
      roughness: 0.28,
      metalness: 0.78,
      flatShading: true
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#FFC83D',
      emissive: '#FF8A1F',
      emissiveIntensity: 0.16,
      roughness: 0.32,
      metalness: 0.65,
      flatShading: true
    });

    const shardConfigs = [
      { pos: [-2.65, 1.35, -0.7], scale: [0.22, 0.72, 0.16], rot: [0.4, 0.6, -0.3], brass: false },
      { pos: [2.75, -1.2, -0.5], scale: [0.18, 0.58, 0.18], rot: [-0.3, 0.8, 0.5], brass: true },
      { pos: [-2.2, -1.45, 0.6], scale: [0.34, 0.14, 0.22], rot: [0.2, -0.5, 0.25], brass: true },
      { pos: [2.4, 1.55, -0.9], scale: [0.28, 0.28, 0.28], rot: [0.7, 0.3, 0.4], brass: false }
    ];

    shardConfigs.forEach((cfg, idx) => {
      const geo = idx % 2 === 0 ? new THREE.BoxGeometry(1, 1, 1) : new THREE.OctahedronGeometry(0.65, 0);
      const mesh = new THREE.Mesh(geo, cfg.brass ? brassMat : obsidianMat);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mesh.scale.set(cfg.scale[0], cfg.scale[1], cfg.scale[2]);
      mesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      mesh.userData.baseY = cfg.pos[1];
      mesh.userData.phase = idx * 1.15;
      this.shardsGroup.add(mesh);
    });
    this.centerpiece.add(this.shardsGroup);

    // Orbiting duck for lower chapters (while Hero has the duck perched on top of the CRT monitor!)
    this.duckGroup = createGoldenDuck();
    this.duckGroup.scale.setScalar(0.76);
    this.duckGroup.position.set(2.25, 0.45, 0.8);
    this.centerpiece.add(this.duckGroup);

    // Start tucked deep out of the Hero so the 3D CRT Monitor owns the opening frame cleanly
    this.centerpiece.position.set(-2.5, -1.2, -7.5);
    this.centerpiece.scale.setScalar(0.01);
    this.scene.add(this.centerpiece);
  }

  private buildParticles(): void {
    const count = 1350;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const types = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
      scales[i] = 0.5 + Math.random() * 1.7;
      phases[i] = Math.random() * Math.PI * 2;
      types[i] = Math.random();
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geo.setAttribute('aType', new THREE.BufferAttribute(types, 1));

    this.particleMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: this.pixelRatio },
        uScrollProgress: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uColorA: { value: new THREE.Color('#FFC83D') },
        uColorB: { value: new THREE.Color('#3CF2B8') }
      }
    });

    const points = new THREE.Points(geo, this.particleMat);
    this.scene.add(points);
  }

  private buildGrid(): void {
    const geo = new THREE.PlaneGeometry(54, 54, 1, 1);
    geo.rotateX(-Math.PI / 2);

    this.gridMat = new THREE.ShaderMaterial({
      vertexShader: gridVertexShader,
      fragmentShader: gridFragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uGridColor: { value: new THREE.Color('#3CF2B8') },
        uPulseColor: { value: new THREE.Color('#FFC83D') },
        uOpacity: { value: 0.55 }
      }
    });

    const gridMesh = new THREE.Mesh(geo, this.gridMat);
    gridMesh.position.y = -2.45;
    this.scene.add(gridMesh);
  }

  public syncMediaElements(): void {
    this.mediaItems.forEach((item) => {
      this.mediaScene.remove(item.mesh);
      item.mesh.geometry.dispose();
      item.material.dispose();
    });
    this.mediaItems = [];

    const elements = document.querySelectorAll<HTMLElement>('[data-webgl-media]');
    elements.forEach((el) => {
      const id = el.dataset.webglMedia || '';
      const src = el.dataset.src || '';
      const accent = el.dataset.accent || '#FFC83D';

      const texture = this.textureLoader.load(src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        const img = tex.image as HTMLImageElement | undefined;
        if (img && img.naturalWidth > 0) {
          mat.uniforms.uImageSize.value.set(img.naturalWidth, img.naturalHeight);
        }
      });
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const geo = new THREE.PlaneGeometry(1, 1, 24, 24);
      const mat = new THREE.ShaderMaterial({
        vertexShader: mediaVertexShader,
        fragmentShader: mediaFragmentShader,
        transparent: true,
        uniforms: {
          uTexture: { value: texture },
          uPlaneSize: { value: new THREE.Vector2(400, 260) },
          uImageSize: { value: new THREE.Vector2(1280, 720) },
          uHover: { value: 0 },
          uTime: { value: 0 },
          uVelocity: { value: 0 },
          uOpacity: { value: 1 },
          uMouseUV: { value: new THREE.Vector2(0.5, 0.5) },
          uAccent: { value: new THREE.Color(accent) }
        }
      });

      const mesh = new THREE.Mesh(geo, mat);
      this.mediaScene.add(mesh);

      const item: MediaPlaneItem = {
        id,
        el,
        mesh,
        material: mat,
        hoverTarget: 0,
        hoverCurrent: 0,
        mouseUV: new THREE.Vector2(0.5, 0.5),
        visible: true
      };

      const cardRoot = el.closest('.project-card') || el;
      cardRoot.addEventListener('mouseenter', () => {
        item.hoverTarget = 1;
      });
      cardRoot.addEventListener('mouseleave', () => {
        item.hoverTarget = 0;
      });
      cardRoot.addEventListener('mousemove', (ev) => {
        const e = ev as MouseEvent;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          item.mouseUV.set(
            THREE.MathUtils.clamp((e.clientX - r.left) / r.width, 0, 1),
            THREE.MathUtils.clamp(1 - (e.clientY - r.top) / r.height, 0, 1)
          );
        }
      });

      this.mediaItems.push(item);
    });
  }

  private bindEvents(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('click', this.handleClick);
  }

  private handleResize = (): void => {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();

    this.mediaCamera.left = -this.width / 2;
    this.mediaCamera.right = this.width / 2;
    this.mediaCamera.top = this.height / 2;
    this.mediaCamera.bottom = -this.height / 2;
    this.mediaCamera.updateProjectionMatrix();

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height);

    this.mediaRenderer.setPixelRatio(this.pixelRatio);
    this.mediaRenderer.setSize(this.width, this.height);

    this.renderTarget.setSize(
      Math.floor(this.width * this.pixelRatio),
      Math.floor(this.height * this.pixelRatio)
    );
    this.postMaterial.uniforms.uResolution.value.set(
      this.width * this.pixelRatio,
      this.height * this.pixelRatio
    );
    this.particleMat.uniforms.uPixelRatio.value = this.pixelRatio;
  };

  private handlePointerMove = (e: PointerEvent): void => {
    this.pointer.x = (e.clientX / this.width) * 2 - 1;
    this.pointer.y = -(e.clientY / this.height) * 2 + 1;
  };

  private getRaycastAction(): TvAction | null {
    if (document.body.classList.contains('modal-open')) return null;

    this.raycaster.setFromCamera(this.pointer, this.camera);

    // 1. Check Hero Retro CRT Monitor buttons, screen & top-mounted duck when TV is in view
    if (this.crtMonitor.group.visible && this.scrollProgress < 0.22) {
      const tvHits = this.raycaster.intersectObjects(this.crtMonitor.interactiveMeshes, false);
      if (tvHits.length > 0) {
        const action = tvHits[0].object.userData.tvAction as TvAction | undefined;
        if (action) return action;
      }
    }

    // 2. Check orbiting duck in lower chapters
    if (this.centerpiece.scale.x > 0.3) {
      const duckHits = this.raycaster.intersectObjects(this.duckGroup.children, true);
      if (duckHits.length > 0) return 'duck';
    }

    return null;
  }

  private handleClick = (e: MouseEvent): void => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, .project-card, .project-modal-panel, .modal-backdrop.is-open')) {
      return;
    }

    const action = this.getRaycastAction();
    if (!action) return;

    if (action === 'duck') {
      this.triggerShockwave(e.clientX / this.width, 1 - e.clientY / this.height);
      this.onDuckClick?.();
    } else {
      this.crtMonitor.triggerButtonPress(action);
      this.onTvAction?.(action);
    }
  };

  private updateStorytellingState(elapsed: number): void {
    const p = this.scrollProgress;
    const isMobile = this.width < 1020;

    // ------------------------------------------------------------------------
    // HERO 3D RETRO CRT MONITOR CHOREOGRAPHY (p: 0.00 -> 0.22)
    // Positioned cleanly on right half of Hero at a crisp heroic 3/4 angle
    // ------------------------------------------------------------------------
    const tvExit = THREE.MathUtils.smoothstep(p, 0.02, 0.2);
    this.crtMonitor.group.visible = tvExit < 0.99;

    // Responsive positioning using exact visible frustum width so the 3D CRT Monitor
    // ALWAYS sits centered in the right half with generous breathing room from left lettering
    const tvBaseZ = isMobile ? -0.6 : 0.42;
    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const distToTv = this.camera.position.z - tvBaseZ;
    const visibleHalfH = Math.tan(vFovRad / 2) * distToTv;
    const visibleHalfW = visibleHalfH * this.camera.aspect;

    const tvBaseX = isMobile ? 0.0 : Math.min(2.25, Math.max(1.58, visibleHalfW * 0.52));
    const tvBaseY = isMobile ? -0.95 : 0.14;
    const tvBaseScale = isMobile ? 0.68 : Math.min(0.92, Math.max(0.76, visibleHalfW * 0.245));

    this.crtMonitor.group.position.x = THREE.MathUtils.lerp(
      this.crtMonitor.group.position.x,
      tvBaseX + tvExit * 2.2 + this.pointerSmooth.x * 0.14,
      0.08
    );
    this.crtMonitor.group.position.y = THREE.MathUtils.lerp(
      this.crtMonitor.group.position.y,
      tvBaseY + tvExit * 3.6 + Math.sin(elapsed * 1.1) * 0.045 + this.pointerSmooth.y * 0.09,
      0.08
    );
    this.crtMonitor.group.position.z = THREE.MathUtils.lerp(
      this.crtMonitor.group.position.z,
      tvBaseZ - tvExit * 2.5,
      0.08
    );

    const tvScale = tvBaseScale * (1 - tvExit * 0.35);
    this.crtMonitor.group.scale.setScalar(tvScale);

    // Clean, legible 3/4 editorial studio angle facing slightly left toward the Hero copy
    const targetRotY = -0.34 + this.pointerSmooth.x * 0.14 - tvExit * 0.45;
    const targetRotX = 0.05 - this.pointerSmooth.y * 0.08 - tvExit * 0.18;
    this.crtMonitor.group.rotation.y = THREE.MathUtils.lerp(this.crtMonitor.group.rotation.y, targetRotY, 0.07);
    this.crtMonitor.group.rotation.x = THREE.MathUtils.lerp(this.crtMonitor.group.rotation.x, targetRotX, 0.07);

    // ------------------------------------------------------------------------
    // CHAPTERS 02-06 MONOLITH SCULPTURE (rises once CRT Monitor exits!)
    // ------------------------------------------------------------------------
    const monoAppear = THREE.MathUtils.smoothstep(p, 0.08, 0.24);
    const monoScale = THREE.MathUtils.lerp(0.01, 1.0, monoAppear);
    this.centerpiece.scale.setScalar(monoScale);

    const targetX = isMobile
      ? 0
      : p < 0.45
        ? -1.65
        : p < 0.72
          ? THREE.MathUtils.lerp(-1.65, 1.85, THREE.MathUtils.smoothstep(p, 0.45, 0.65))
          : THREE.MathUtils.lerp(1.85, 0.0, THREE.MathUtils.smoothstep(p, 0.74, 0.96));

    const targetY =
      p < 0.35
        ? -0.2
        : p < 0.75
          ? THREE.MathUtils.lerp(-0.2, 0.3, (p - 0.35) / 0.4)
          : 0.12;

    const targetZ =
      p < 0.35
        ? THREE.MathUtils.lerp(-5.0, -0.9, monoAppear)
        : p < 0.68
          ? THREE.MathUtils.lerp(-0.9, -2.6, THREE.MathUtils.smoothstep(p, 0.35, 0.55))
          : THREE.MathUtils.lerp(-2.6, -2.15, THREE.MathUtils.smoothstep(p, 0.72, 0.96));

    this.centerpiece.position.x = THREE.MathUtils.lerp(this.centerpiece.position.x, targetX + this.pointerSmooth.x * 0.26, 0.06);
    this.centerpiece.position.y = THREE.MathUtils.lerp(this.centerpiece.position.y, targetY + this.pointerSmooth.y * 0.16 + Math.sin(elapsed * 0.8) * 0.07, 0.06);
    this.centerpiece.position.z = THREE.MathUtils.lerp(this.centerpiece.position.z, targetZ, 0.06);

    // Subtle camera breathing
    this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, this.pointerSmooth.x * 0.24, 0.05);
    this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, 0.18 + this.pointerSmooth.y * 0.16 - p * 0.3, 0.05);
    this.camera.lookAt(0, -p * 0.2, 0);

    const morphTarget = 0.2 + Math.sin(p * Math.PI * 2.2) * 0.38 + 0.32;
    this.monolithMat.uniforms.uMorph.value = THREE.MathUtils.lerp(this.monolithMat.uniforms.uMorph.value, morphTarget, 0.06);

    const amber = new THREE.Color('#FFC83D');
    const cyan = new THREE.Color('#3CF2B8');
    const ember = new THREE.Color('#FF6B1A');
    const violet = new THREE.Color('#B56BFF');

    const primary = new THREE.Color();
    const secondary = new THREE.Color();

    if (p < 0.35) {
      primary.copy(amber).lerp(cyan, THREE.MathUtils.smoothstep(p, 0.12, 0.32));
      secondary.copy(cyan).lerp(ember, THREE.MathUtils.smoothstep(p, 0.12, 0.32));
    } else if (p < 0.72) {
      primary.copy(cyan).lerp(ember, THREE.MathUtils.smoothstep(p, 0.35, 0.65));
      secondary.copy(ember).lerp(violet, THREE.MathUtils.smoothstep(p, 0.35, 0.65));
    } else {
      primary.copy(ember).lerp(amber, THREE.MathUtils.smoothstep(p, 0.72, 0.96));
      secondary.copy(violet).lerp(cyan, THREE.MathUtils.smoothstep(p, 0.72, 0.96));
    }

    this.monolithMat.uniforms.uColorPrimary.value.copy(primary);
    this.monolithMat.uniforms.uColorSecondary.value.copy(secondary);
    this.particleMat.uniforms.uColorA.value.copy(primary);
    this.particleMat.uniforms.uColorB.value.copy(secondary);
    this.gridMat.uniforms.uPulseColor.value.copy(primary);
    (this.monolithWire.material as THREE.LineBasicMaterial).color.copy(secondary);
  }

  private updateMediaPlanes(elapsed: number): void {
    const modalOpen = document.body.classList.contains('modal-open');

    for (const item of this.mediaItems) {
      const rect = item.el.getBoundingClientRect();
      const style = window.getComputedStyle(item.el.closest('.project-card') || item.el);
      const isHidden = style.display === 'none' || rect.width < 4 || rect.height < 4 || modalOpen;

      const inViewport =
        !isHidden &&
        rect.bottom > -240 &&
        rect.top < this.height + 240 &&
        rect.right > -120 &&
        rect.left < this.width + 120;

      item.mesh.visible = inViewport;
      if (!inViewport) continue;

      const cx = rect.left + rect.width / 2 - this.width / 2;
      const cy = -(rect.top + rect.height / 2 - this.height / 2);

      item.mesh.position.set(cx, cy, 0);
      item.mesh.scale.set(rect.width, rect.height, 1);

      item.hoverCurrent = THREE.MathUtils.lerp(item.hoverCurrent, item.hoverTarget, 0.11);

      item.material.uniforms.uPlaneSize.value.set(rect.width, rect.height);
      item.material.uniforms.uHover.value = item.hoverCurrent;
      item.material.uniforms.uTime.value = elapsed;
      item.material.uniforms.uVelocity.value = this.scrollVelocitySmooth;
      item.material.uniforms.uMouseUV.value.lerp(item.mouseUV, 0.14);
    }
  }

  private animate = (): void => {
    this.rafId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    this.pointerSmooth.lerp(this.pointer, 0.08);
    this.scrollVelocitySmooth = THREE.MathUtils.lerp(this.scrollVelocitySmooth, this.scrollVelocity, 0.12);
    this.scrollVelocity *= 0.92;

    if (this.pulseValue > 0.001) {
      this.pulseValue *= 0.92;
    }
    if (this.shockTime < 1.3) {
      this.shockTime += delta * 1.15;
    }

    // Raycast hover for 3D Retro CRT Monitor buttons, screen & duck
    const hovered = this.getRaycastAction();
    this.crtMonitor.setHoveredAction(hovered);
    if (hovered !== this.lastHoveredAction) {
      this.lastHoveredAction = hovered;
      this.onHoverAction?.(hovered);
    }

    // Update Hero CRT Monitor
    this.crtMonitor.update(elapsed, delta);

    // Centerpiece rotations
    this.monolithMat.uniforms.uTime.value = elapsed;
    this.monolithMat.uniforms.uPulse.value = this.pulseValue;
    this.monolithMat.uniforms.uPointer.value.copy(this.pointerSmooth);

    this.monolithWire.rotation.y = elapsed * 0.14 + this.scrollProgress * 3.5;
    this.monolithWire.rotation.x = Math.sin(elapsed * 0.25) * 0.25;
    this.outerRing.rotation.z = elapsed * 0.18;
    this.innerRing.rotation.z = -elapsed * 0.24;
    this.shardsGroup.rotation.y = -elapsed * 0.08 + this.scrollProgress * 1.8;
    this.shardsGroup.children.forEach((shard) => {
      const phase = (shard.userData.phase as number) || 0;
      const baseY = (shard.userData.baseY as number) || 0;
      shard.position.y = baseY + Math.sin(elapsed * 0.9 + phase) * 0.14;
      shard.rotation.x += delta * 0.16;
      shard.rotation.y += delta * 0.12;
    });

    // Orbit lower-chapter duck
    this.duckOrbitAngle += delta * 0.42;
    const duckRadius = 2.18;
    this.duckGroup.position.set(
      Math.cos(this.duckOrbitAngle) * duckRadius,
      Math.sin(this.duckOrbitAngle * 1.7) * 0.48 + 0.22,
      Math.sin(this.duckOrbitAngle) * duckRadius * 0.65
    );
    this.duckGroup.rotation.y = -this.duckOrbitAngle + Math.PI * 0.5;
    this.duckGroup.rotation.z = Math.sin(elapsed * 2.4) * 0.12;

    this.particleMat.uniforms.uTime.value = elapsed;
    this.particleMat.uniforms.uScrollProgress.value = this.scrollProgress;
    this.particleMat.uniforms.uPointer.value.copy(this.pointerSmooth);
    this.gridMat.uniforms.uTime.value = elapsed;

    this.updateStorytellingState(elapsed);

    // Pass 1: Render 3D scene into FBO
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.render(this.scene, this.camera);

    // Pass 2: Composite post-processing shader to screen
    this.postMaterial.uniforms.uTime.value = elapsed;
    this.postMaterial.uniforms.uVelocity.value = this.scrollVelocitySmooth;
    this.postMaterial.uniforms.uPointer.value.copy(this.pointerSmooth);
    this.postMaterial.uniforms.uShockTime.value = this.shockTime;

    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);

    // Pass 3: Render DOM-Synced WebGL2 project cards overlay
    this.updateMediaPlanes(elapsed);
    this.mediaRenderer.render(this.mediaScene, this.mediaCamera);

    this.fpsFrames++;
    const now = performance.now();
    if (now - this.fpsLastTime >= 700) {
      const fps = Math.round((this.fpsFrames * 1000) / (now - this.fpsLastTime));
      this.onFpsUpdate?.(fps, this.isWebGL2);
      this.fpsFrames = 0;
      this.fpsLastTime = now;
    }
  };

  public destroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('click', this.handleClick);
    this.renderer.dispose();
    this.mediaRenderer.dispose();
  }
}
