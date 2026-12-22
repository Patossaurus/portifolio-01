import './styles/main.css';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Lang,
  ProjectCategory,
  SHIPPED_PROJECTS,
  WORKBENCH_PROJECTS
} from './data/projects';
import { PortfolioWorld, ShaderMode } from './webgl/PortfolioWorld';
import { KineticCursor } from './ui/Cursor';
import { ProjectModal } from './ui/ProjectModal';
import { SaasProcess } from './ui/SaasProcess';
import { RadioLab } from './ui/RadioLab';
import { soundEngine } from './audio/SoundEngine';

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// BILINGUAL DICTIONARY (PT-BR / EN) — SENIOR ART DIRECTOR VOICE
// ============================================================================

const I18N: Record<Lang, Record<string, string>> = {
  pt: {
    nav_manifesto: 'SOBRE',
    nav_works: 'JOGOS [08]',
    nav_enterprise: 'SAAS INDUSTRIAL',
    nav_workbench: 'LAB',
    nav_contact: 'CONTATO',
    hero_status: 'DISPONÍVEL PARA PROJETOS SELECIONADOS',
    hero_line1: 'PRODUTOS SAAS',
    hero_line2_em: 'para grandes',
    hero_line2_main: 'INDÚSTRIAS',
    hero_line3_main: 'GAMES',
    hero_pitch:
      'Sou <strong>Pedro Alves</strong> (<em>@patossaurus</em>), UX/UI Designer com sólida experiência projetando <strong>produtos SaaS complexos para grandes indústrias</strong> — aplicando a mesma disciplina de clareza, arquitetura de sistemas e direção visual nos <strong>jogos indie</strong> que crio e publico.',
    hero_cta_primary: 'VER PROJETOS PUBLICADOS',
    reel_open: 'ABRIR CASE ↗',
    ch01_idx: '01 · POSICIONAMENTO',
    manifesto_title: 'ENGENHARIA DE INTERFACE.<br /><em>Direção de arte com propósito.</em>',
    statement_label: 'PRINCÍPIO CENTRAL',
    manifesto_quote:
      '“As pessoas devem entender usando — nunca lendo um manual. Seja operando um SaaS industrial crítico ou sobrevivendo a um plantão noturno em um jogo.”',
    dual_a_title: 'Produtos SaaS para Grandes Indústrias',
    dual_a_desc:
      'Experiência consolidada desenhando <strong>plataformas SaaS B2B</strong>, painéis analíticos e ferramentas operacionais para grandes operações industriais. Traduzo regras de negócio densas em fluxos rápidos, confiáveis e escaláveis.',
    dual_a_li1: 'Arquitetura de informação para alta densidade de dados',
    dual_a_li2: 'Design Systems multi-produto e governança em Figma',
    dual_a_li3: 'Discovery, pesquisa com operadores e validação contínua',
    dual_b_title: 'Jogos Autorais & Interfaces Diegéticas',
    dual_b_desc:
      'Criação completa de jogos publicados no itch.io e GitHub — do horror tátil de escrivaninha em telas CRT a roguelites sistêmicos. <strong>Onde a interface não flutua sobre o mundo: ela é o próprio mundo.</strong>',
    dual_b_li1: 'Onboarding invisível guiado por affordances físicas',
    dual_b_li2: 'Direção de arte, shaders, microinterações e som',
    dual_b_li3: 'Unity 6, C#, Godot, Three.js, Blender e Aseprite',
    stat_years: 'ANOS EM UX/UI & PRODUCT DESIGN',
    stat_ind: 'PRODUTOS PARA GRANDES INDÚSTRIAS',
    stat_games: 'JOGOS PUBLICADOS NO ITCH.IO',
    stat_wip: 'PROJETOS ATIVOS NA BANCADA',
    works_title: 'PROJETOS<br /><em>Publicados &amp; Jogáveis.</em>',
    filter_all: 'TODOS',
    filter_diegetic: 'DESK HORROR & CRT',
    filter_systems: 'ROGUELITE & SYSTEMS',
    ch03_idx: '03 · PRODUCT DESIGN B2B',
    ent_title: 'SAAS PARA GRANDES<br /><em>Indústrias.</em>',
    ent_desc:
      'Minha base vem de anos estruturando <strong>produtos SaaS de alta complexidade para grandes indústrias</strong> — transformando operações críticas, fluxos técnicos e grandes volumes de dados em interfaces claras, confiáveis e orientadas a decisão.',
    ent_cta_behance: 'PORTFÓLIO UX NO BEHANCE',
    pillar1_title: 'Arquitetura de Fluxos Complexos',
    pillar1_desc:
      'Redução de etapas redundantes e clareza imediata em rotinas industriais que exigem precisão diária.',
    pillar2_title: 'Dashboards & Decisão Estratégica',
    pillar2_desc:
      'Hierarquia visual e visualização de dados construídas para líderes e operadores agirem sem ruído.',
    pillar3_title: 'Design Systems Escaláveis',
    pillar3_desc:
      'Tokens, componentes documentados e consistência entre times de produto e engenharia em larga escala.',
    ch04_idx: '04 · EM DESENVOLVIMENTO',
    wb_title: 'NA BANCADA.<br /><em>Próximos lançamentos.</em>',
    radio_title: 'Trilhas autorais gratuitas publicadas no itch.io',
    ch05_idx: '05 · CONTATO',
    contact_line1: 'VAMOS CONSTRUIR',
    contact_line2: 'um produto memorável',
    contact_line3: 'JUNTOS.',
    contact_sub:
      'Disponível para liderança de UX/UI em produtos SaaS complexos, direção de arte para experiências interativas e projetos autorais em games.',
    copy_badge: 'CLIQUE PARA COPIAR O E-MAIL'
  },
  en: {
    nav_manifesto: 'ABOUT',
    nav_works: 'GAMES [08]',
    nav_enterprise: 'INDUSTRIAL SAAS',
    nav_workbench: 'LAB',
    nav_contact: 'CONTACT',
    hero_status: 'AVAILABLE FOR SELECT PROJECTS',
    hero_line1: 'SAAS PRODUCTS',
    hero_line2_em: 'for major',
    hero_line2_main: 'INDUSTRIES',
    hero_line3_main: 'GAMES',
    hero_pitch:
      'I’m <strong>Pedro Alves</strong> (<em>@patossaurus</em>), a Senior UX/UI Designer with deep experience crafting <strong>complex SaaS products for large industries</strong> — bringing that same clarity, systems architecture, and visual direction into the <strong>indie games</strong> I create and ship.',
    hero_cta_primary: 'VIEW SHIPPED WORK',
    reel_open: 'OPEN CASE ↗',
    ch01_idx: '01 · POSITIONING',
    manifesto_title: 'INTERFACE CRAFT.<br /><em>Purposeful art direction.</em>',
    statement_label: 'CORE PRINCIPLE',
    manifesto_quote:
      '“People should understand by using — never by reading a manual. Whether operating mission-critical industrial SaaS or surviving a night shift inside a game.”',
    dual_a_title: 'SaaS Products for Large Industries',
    dual_a_desc:
      'Proven track record designing <strong>B2B SaaS platforms</strong>, executive analytics, and operational tooling for major industrial operations. Turning dense business logic into fast, dependable, scalable workflows.',
    dual_a_li1: 'High-density information architecture & operational flows',
    dual_a_li2: 'Multi-product Design Systems & Figma governance',
    dual_a_li3: 'User discovery, field validation & continuous iteration',
    dual_b_title: 'Original Indie Games & Diegetic UI',
    dual_b_desc:
      'End-to-end game direction shipped on itch.io and GitHub — from tactile CRT desk horror to systemic roguelites. <strong>Where the interface doesn’t sit on top of the world: it is the world.</strong>',
    dual_b_li1: 'Invisible onboarding driven by physical affordances',
    dual_b_li2: 'Art direction, custom shaders, microinteractions & sound',
    dual_b_li3: 'Unity 6, C#, Godot, Three.js, Blender & Aseprite',
    stat_years: 'YEARS IN UX/UI & PRODUCT DESIGN',
    stat_ind: 'PRODUCTS FOR LARGE INDUSTRIES',
    stat_games: 'SHIPPED TITLES ON ITCH.IO',
    stat_wip: 'ACTIVE PROJECTS ON WORKBENCH',
    works_title: 'SELECTED WORK.<br /><em>Shipped &amp; Playable.</em>',
    filter_all: 'ALL',
    filter_diegetic: 'DESK HORROR & CRT',
    filter_systems: 'ROGUELITE & SYSTEMS',
    ch03_idx: '03 · B2B PRODUCT DESIGN',
    ent_title: 'SAAS FOR LARGE<br /><em>Industries.</em>',
    ent_desc:
      'My foundation comes from years designing <strong>high-complexity SaaS products for large industries</strong> — transforming critical operations, technical workflows, and dense datasets into clear, decision-ready interfaces.',
    ent_cta_behance: 'UX PORTFOLIO ON BEHANCE',
    pillar1_title: 'Complex Workflow Architecture',
    pillar1_desc:
      'Cutting redundant steps and bringing immediate clarity to daily industrial routines that demand accuracy.',
    pillar2_title: 'Dashboards & Strategic Decisions',
    pillar2_desc:
      'Visual hierarchy and data presentation engineered so operators and leaders act without noise.',
    pillar3_title: 'Scalable Design Systems',
    pillar3_desc:
      'Design tokens, documented components, and cross-team consistency between product and engineering.',
    ch04_idx: '04 · IN DEVELOPMENT',
    wb_title: 'ON THE WORKBENCH.<br /><em>Upcoming releases.</em>',
    radio_title: 'Free original WAV soundtracks published on itch.io',
    ch05_idx: '05 · CONTACT',
    contact_line1: 'LET’S BUILD',
    contact_line2: 'something unforgettable',
    contact_line3: 'TOGETHER.',
    contact_sub:
      'Available for Senior/Lead UX/UI on complex SaaS products, art direction for interactive web experiences, and indie game collaborations.',
    copy_badge: 'CLICK TO COPY EMAIL'
  }
};

// ============================================================================
// APP STATE
// ============================================================================

let currentLang: Lang = 'pt';
let currentFilter: ProjectCategory = 'all';
let duckCount = 0;

const SHADER_MODES: ShaderMode[] = ['cinema', 'crt', 'blueprint'];
let shaderModeIdx = 0;

// TV Channel Order: starts on Hellcome to Transylvania, prioritizing live animated GIFs first
const TV_CHANNEL_ORDER = [
  'hellcome',
  'night-ward',
  'last-stop',
  'magus-vs-zombies',
  'torment-aliens',
  'frequencia-nacional',
  'chestbound',
  'cinder-snake'
];
const TV_CHANNELS = TV_CHANNEL_ORDER.map(
  (id) => SHIPPED_PROJECTS.find((p) => p.id === id)!
).filter(Boolean);
let tvChannelIdx = 0;

// ============================================================================
// TOAST HELPER
// ============================================================================

let toastTimer = 0;
function showToast(msg: string): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2600);
}

// ============================================================================
// 3D RETRO CRT MONITOR CHANNEL SYNC
// ============================================================================

function syncTvChannel(world: PortfolioWorld, withStatic = true): void {
  const proj = TV_CHANNELS[tvChannelIdx];
  world.setTvChannel(proj, tvChannelIdx, TV_CHANNELS.length, currentLang, withStatic);
}

// ============================================================================
// RENDER PROJECTS & WORKBENCH
// ============================================================================

function renderProjects(
  world: PortfolioWorld,
  cursor: KineticCursor,
  modal: ProjectModal
): void {
  const grid = document.getElementById('projects-grid')!;
  const filtered =
    currentFilter === 'all'
      ? SHIPPED_PROJECTS
      : SHIPPED_PROJECTS.filter((p) => p.category === currentFilter);

  grid.innerHTML = filtered
    .map(
      (p) => `
    <article
      class="project-card"
      data-project-id="${p.id}"
      data-cursor="INSPECT"
      style="--card-accent: ${p.accentColor}"
      tabindex="0"
      role="button"
      aria-label="Inspect ${p.title}"
    >
      <div
        class="project-media-slot"
        data-webgl-media="${p.id}"
        data-src="${p.coverImage}"
        data-accent="${p.accentColor}"
      >
        <img class="sr-fallback" src="${p.coverImage}" alt="${p.title}" loading="lazy" />
      </div>

      <div class="project-card-head">
        <span class="project-idx">${p.index} · ${p.genre[currentLang]}</span>
        <div class="project-badges">
          ${p.demoBadge ? `<span class="mini-badge mini-badge-demo">${p.demoBadge[currentLang]}</span>` : ''}
          <span class="mini-badge">${p.platforms}</span>
        </div>
      </div>

      <div class="project-title-row">
        <h3 class="project-title">${p.title}</h3>
        <span class="project-price">${p.price}</span>
      </div>

      <p class="project-tagline">${p.tagline[currentLang]}</p>

      <div class="project-footer">
        <div class="project-stack-mini">
          ${p.stack.slice(0, 3).map((s) => `<span>${s}</span>`).join('')}
        </div>
        <span class="project-open-cue">
          ${currentLang === 'pt' ? 'VER CASE UX' : 'UX CASE'} ↗
        </span>
      </div>
    </article>
  `
    )
    .join('');

  grid.querySelectorAll<HTMLElement>('.project-card').forEach((card) => {
    const open = () => {
      const proj = SHIPPED_PROJECTS.find((x) => x.id === card.dataset.projectId);
      if (proj) {
        modal.open(proj, currentLang);
        cursor.refreshInteractiveTargets();
      }
    };
    card.addEventListener('click', open);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  world.syncMediaElements();
  cursor.refreshInteractiveTargets();
  ScrollTrigger.refresh();
}

function renderWorkbench(cursor: KineticCursor): void {
  const grid = document.getElementById('workbench-grid')!;
  grid.innerHTML = WORKBENCH_PROJECTS.map(
    (w) => `
    <article class="wb-card" style="--wb-accent: ${w.accent}" data-tilt>
      <div class="wb-media">
        <img src="${w.gif}" alt="${w.title}" loading="lazy" />
        <span class="wb-stamp">${w.status[currentLang]}</span>
      </div>
      <div class="wb-body">
        <div class="wb-top">
          <span>${w.code}</span>
          <span>EM PRODUÇÃO</span>
        </div>
        <h3>${w.title}</h3>
        <p>${w.pitch[currentLang]}</p>
        ${
          w.repoUrl
            ? `<a href="${w.repoUrl}" target="_blank" rel="noopener noreferrer" class="wb-link" data-cursor="REPO">${
                currentLang === 'pt' ? 'ACOMPANHAR NO GITHUB ↗' : 'FOLLOW ON GITHUB ↗'
              }</a>`
            : ''
        }
      </div>
    </article>
  `
  ).join('');

  bindCardTilt();
  cursor.refreshInteractiveTargets();
}

function bindCardTilt(): void {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((card) => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';

    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-3px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

// ============================================================================
// APPLY LANGUAGE ACROSS DOM & MODULES
// ============================================================================

function applyLanguage(
  lang: Lang,
  world: PortfolioWorld,
  cursor: KineticCursor,
  modal: ProjectModal,
  saasProcess: SaasProcess,
  radioLab: RadioLab
): void {
  currentLang = lang;
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';

  const dict = I18N[lang];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n!;
    if (dict[key]) {
      el.innerHTML = dict[key];
    }
  });

  const langLabel = document.getElementById('lang-label');
  if (langLabel) {
    langLabel.textContent = lang === 'pt' ? 'PT · EN' : 'EN · PT';
  }

  syncTvChannel(world, false);
  renderProjects(world, cursor, modal);
  renderWorkbench(cursor);
  modal.setLang(lang);
  saasProcess.setLang(lang);
  radioLab.setLang(lang);
}

// ============================================================================
// PRELOADER & HERO ENTRANCE
// ============================================================================

function runPreloader(onComplete: () => void): void {
  const preloader = document.getElementById('preloader')!;
  const bar = document.getElementById('preloader-bar')!;
  const pct = document.getElementById('preloader-percent')!;
  const status = document.getElementById('preloader-status')!;

  let value = 0;
  const step = () => {
    value += Math.random() * 22 + 14;
    if (value >= 100) {
      bar.style.width = '100%';
      pct.textContent = '100%';
      status.textContent = 'PRONTO';

      window.setTimeout(() => {
        preloader.classList.add('is-done');
        onComplete();
      }, 200);
      return;
    }

    const intVal = Math.floor(value);
    bar.style.width = `${intVal}%`;
    pct.textContent = String(intVal).padStart(3, '0') + '%';
    window.setTimeout(step, 60);
  };

  window.setTimeout(step, 60);
}

function playHeroEntrance(): void {
  const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
  tl.fromTo(
    '.hero-line',
    { yPercent: 115, opacity: 0 },
    { yPercent: 0, opacity: 1, duration: 1.0, stagger: 0.09 }
  ).fromTo(
    '.hero-reveal',
    { y: 22, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 },
    '-=0.5'
  );
}

// ============================================================================
// GSAP SCROLL STORYTELLING CHOREOGRAPHY
// ============================================================================

function setupScrollChoreography(): void {
  gsap.utils.toArray<HTMLElement>('.reveal-up').forEach((el) => {
    gsap.fromTo(
      el,
      { y: 38, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      }
    );
  });

  document.querySelectorAll<HTMLElement>('.stat-value[data-count]').forEach((el) => {
    const target = Number(el.dataset.count || 0);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const obj = { val: 0 };

    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: target,
          duration: 1.35,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(obj.val)}${suffix}`;
          }
        });
      }
    });
  });
}

// ============================================================================
// BOOTSTRAP APPLICATION
// ============================================================================

function bootstrap(): void {
  const bgCanvas = document.getElementById('webgl-bg') as HTMLCanvasElement;
  const mediaCanvas = document.getElementById('webgl-media') as HTMLCanvasElement;

  const cursor = new KineticCursor();
  const duckCountLabel = document.getElementById('duck-count-label')!;

  const triggerDuckEasterEgg = () => {
    duckCount++;
    duckCountLabel.textContent = String(duckCount);
    soundEngine.enableSilent();
    soundEngine.playQuack();
    const sfxLabel = document.getElementById('sfx-label');
    if (sfxLabel && !soundEngine.isRadioPlaying()) sfxLabel.textContent = '♫ SOM: ON';

    const msgsPt = [
      '🦆 QUACK! O patinho não tem nome. É só um pato.',
      '🦆 QUACK! O guardião dos monitores CRT.',
      `🦆 QUACK ×${duckCount}! Hiperfoco em patos confirmado.`
    ];
    const msgsEn = [
      '🦆 QUACK! The duck has no name. It’s just a duck.',
      '🦆 QUACK! Guardian of the CRT monitors.',
      `🦆 QUACK ×${duckCount}! Hyperfocus on ducks confirmed.`
    ];
    const pool = currentLang === 'pt' ? msgsPt : msgsEn;
    showToast(pool[Math.min(duckCount - 1, pool.length - 1)]);
  };

  // Boot full WebGL2 Engine with 3D Retro CRT Monitor
  let modalRef: ProjectModal | null = null;

  const stepTvChannel = (dir: -1 | 1) => {
    tvChannelIdx = (tvChannelIdx + dir + TV_CHANNELS.length) % TV_CHANNELS.length;
    soundEngine.playTvSwitch();
    syncTvChannel(world, true);
  };

  const openCurrentTvCase = () => {
    const proj = TV_CHANNELS[tvChannelIdx];
    if (proj && modalRef) {
      modalRef.open(proj, currentLang);
      cursor.refreshInteractiveTargets();
    }
  };

  const world = new PortfolioWorld(bgCanvas, mediaCanvas, {
    onDuckClick: triggerDuckEasterEgg,
    onTvAction: (action) => {
      if (action === 'prev') stepTvChannel(-1);
      else if (action === 'next') stepTvChannel(1);
      else if (action === 'open') openCurrentTvCase();
    },
    onHoverAction: (action) => {
      if (!action) {
        cursor.setOverrideLabel(null);
      } else if (action === 'duck') {
        cursor.setOverrideLabel('QUACK 🦆');
      } else if (action === 'prev') {
        cursor.setOverrideLabel('CH − ◀');
      } else if (action === 'next') {
        cursor.setOverrideLabel('CH + ▶');
      } else if (action === 'open') {
        cursor.setOverrideLabel(currentLang === 'pt' ? 'ABRIR CASE' : 'OPEN CASE');
      }
    }
  });

  // Smooth scrolling via Lenis + GSAP ScrollTrigger sync
  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });

  const spineFill = document.getElementById('scroll-spine-fill');

  lenis.on('scroll', (e: { progress: number; velocity: number }) => {
    ScrollTrigger.update();
    world.setScrollState(e.progress, e.velocity);
    if (spineFill) spineFill.style.height = `${Math.round(e.progress * 100)}%`;
  });

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Smooth anchor links (event delegation handles dynamic buttons like NDA CTA)
  document.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link) return;
    const targetId = link.getAttribute('href');
    if (!targetId || targetId === '#') return;
    const targetEl = document.querySelector<HTMLElement>(targetId);
    if (targetEl) {
      e.preventDefault();
      soundEngine.playClick();
      lenis.scrollTo(targetEl, { offset: -40 });
    }
  });

  // UI Modules
  const modal = new ProjectModal((paused) => {
    if (paused) lenis.stop();
    else lenis.start();
  });
  modalRef = modal;

  const saasProcess = new SaasProcess(document.getElementById('industrial-lab-mount')!);
  const radioLab = new RadioLab(
    document.getElementById('radio-stations-list')!,
    document.getElementById('radio-scope-canvas') as HTMLCanvasElement,
    document.getElementById('radio-freq-display')!
  );

  // Synced 3D TV initial channel + subtle keyboard arrow support while in Hero
  syncTvChannel(world, false);
  window.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('modal-open') || window.scrollY > window.innerHeight * 0.6) return;
    if (e.key === 'ArrowLeft') {
      world.pressTvButton('prev');
      stepTvChannel(-1);
    } else if (e.key === 'ArrowRight') {
      world.pressTvButton('next');
      stepTvChannel(1);
    }
  });

  // Initial render
  renderProjects(world, cursor, modal);
  renderWorkbench(cursor);
  bindCardTilt();
  cursor.refreshInteractiveTargets();

  // Filter buttons
  document.querySelectorAll<HTMLButtonElement>('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = (btn.dataset.filter as ProjectCategory) || 'all';
      if (next === currentFilter) return;
      currentFilter = next;
      soundEngine.playClick();
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      renderProjects(world, cursor, modal);
    });
  });

  // Live Shader Mode Switcher
  const shaderBtn = document.getElementById('shader-mode-btn')!;
  const shaderLabel = document.getElementById('shader-mode-label')!;
  shaderBtn.addEventListener('click', () => {
    shaderModeIdx = (shaderModeIdx + 1) % SHADER_MODES.length;
    const mode = SHADER_MODES[shaderModeIdx];
    world.setShaderMode(mode);
    shaderLabel.textContent = mode.toUpperCase();
    soundEngine.playClick();
    showToast(`FILTRO VISUAL · ${mode.toUpperCase()}`);
  });

  // SFX + Hellcome Hotel Radio toggle
  const sfxBtn = document.getElementById('sfx-toggle-btn')!;
  const sfxLabel = document.getElementById('sfx-label')!;
  const updateSfxLabel = () => {
    if (soundEngine.isRadioPlaying()) {
      const activeId = soundEngine.getActiveStationId();
      const freqMap: Record<string, string> = {
        'radio-saudade': '♫ HOTEL 56.3',
        'radio-bolero': '♫ HOTEL 56.5',
        'radio-tango': '♫ HOTEL 56.8',
        'radio-seresta': '♫ HOTEL 57.1'
      };
      sfxLabel.textContent = (activeId && freqMap[activeId]) || '♫ ON AIR';
    } else if (soundEngine.isEnabled()) {
      sfxLabel.textContent = '♫ SOM: ON';
    } else {
      sfxLabel.textContent = '♫ SOM: OFF';
    }
  };

  sfxBtn.addEventListener('click', () => {
    const on = soundEngine.toggle();
    updateSfxLabel();
    document.dispatchEvent(new CustomEvent('sfx-state-changed', { detail: { enabled: on } }));
    showToast(
      on
        ? '♫ RÁDIO SAUDADE · 56.3 MHz (HELLCOME HOTEL)'
        : currentLang === 'pt'
          ? 'TRILHA SILENCIADA'
          : 'SOUNDTRACK MUTED'
    );
  });
  document.addEventListener('sfx-state-changed', updateSfxLabel);

  // Language toggle (PT-BR / EN)
  const langBtn = document.getElementById('lang-toggle-btn')!;
  langBtn.addEventListener('click', () => {
    soundEngine.playClick();
    const next: Lang = currentLang === 'pt' ? 'en' : 'pt';
    applyLanguage(next, world, cursor, modal, saasProcess, radioLab);
    showToast(next === 'pt' ? 'IDIOMA · PORTUGUÊS' : 'LANGUAGE · ENGLISH');
  });

  // Duck triggers (Header counter + Footer swimming duck)
  document.getElementById('duck-counter-btn')?.addEventListener('click', () => {
    world.triggerShockwave(0.85, 0.92);
    triggerDuckEasterEgg();
  });
  document.getElementById('footer-duck-trigger')?.addEventListener('click', () => {
    world.triggerShockwave(0.5, 0.15);
    triggerDuckEasterEgg();
  });

  // One-click copy email
  const copyBtn = document.getElementById('copy-email-btn')!;
  copyBtn.addEventListener('click', async () => {
    soundEngine.playClick();
    world.triggerShockwave(0.5, 0.5);
    try {
      await navigator.clipboard.writeText('pedrovisk.design@gmail.com');
      showToast(
        currentLang === 'pt'
          ? 'E-MAIL COPIADO · pedrovisk.design@gmail.com'
          : 'EMAIL COPIED · pedrovisk.design@gmail.com'
      );
    } catch {
      window.location.href = 'mailto:pedrovisk.design@gmail.com';
    }
  });

  runPreloader(() => {
    playHeroEntrance();
    setupScrollChoreography();
  });
}

bootstrap();
