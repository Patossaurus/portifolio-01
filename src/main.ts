import './styles/crt.css';
import { Lang, SHIPPED_PROJECTS, WORKBENCH_PROJECTS } from './data/projects';
import { CrtGalleryWorld } from './webgl/CrtGalleryWorld';
import { ProjectSheet, shippedToSheet, workbenchToSheet } from './ui/ProjectSheet';
import { FullIndex, FullIndexEntry } from './ui/FullIndex';
import { soundEngine } from './audio/SoundEngine';
import { attachMagnetic } from './ui/magnetic';

// ============================================================================
// ORDERED FEATURED CAROUSEL (Starts on Hellcome → The Hatch & The Haggler in sequence!)
const FEATURED_ORDER = [
  'hellcome',
  'hex-keys',
  'hatch-haggler',
  'magus-vs-zombies',
  'monsters-gambit',
  'night-ward',
  'chestbound',
  'cinder-snake',
  'torment-aliens',
  // Em desenvolvimento (sem jogo para baixar), logo antes da bancada
  'farmageddon',
  'last-stop',
  'frequencia-nacional'
];

const FEATURED_PROJECTS = FEATURED_ORDER.map(
  (id) => SHIPPED_PROJECTS.find((p) => p.id === id)!
).filter(Boolean);

// ============================================================================
// BILINGUAL COPY (PT-BR / EN)
// ============================================================================

const I18N: Record<Lang, Record<string, string>> = {
  pt: {
    drag_hint: 'ARRASTE OU ROLE · CLIQUE PARA ABRIR',
    drag_hint_touch: 'ROLE · TOQUE PARA ABRIR',
    profile_bio:
      'Pedro Alves (@patossaurus), UX/UI Designer baseado em Sorocaba, Brasil. Ampla experiência projetando produtos SaaS complexos para grandes indústrias — e aplicando a mesma obsessão por clareza, sistemas e direção visual nos jogos indie que crio e publico.',
    profile_meta: '6+ ANOS EM SAAS INDUSTRIAL · 09 JOGOS DISPONÍVEIS · 05 EM DESENVOLVIMENTO',
    radio_bio:
      'Rádio Saudade · 56.3 MHz. Trilha de rádio antigo direto da recepção de Hellcome to Transylvania — valsa, bolero, tango e seresta.',
    radio_mute: 'SILENCIAR RÁDIO'
  },
  en: {
    drag_hint: 'DRAG OR SCROLL · CLICK TO OPEN',
    drag_hint_touch: 'SCROLL · TAP TO OPEN',
    profile_bio:
      'Pedro Alves (@patossaurus), UX/UI Designer based in Sorocaba, Brazil. Deep experience designing complex SaaS products for large industries — bringing the same obsession with clarity, systems, and visual direction into the indie games I create and ship.',
    profile_meta: '6+ YEARS INDUSTRIAL SAAS · 09 GAMES AVAILABLE · 05 IN DEVELOPMENT',
    radio_bio:
      'Rádio Saudade · 56.3 MHz. Old-time tube radio tunes straight from the front desk of Hellcome to Transylvania — waltz, bolero, tango, and seresta.',
    radio_mute: 'MUTE RADIO'
  }
};

type ViewMode = 'featured' | 'full';
type OverlayMode = 'none' | 'profile' | 'radio';

let currentLang: Lang = 'pt';
let currentView: ViewMode = 'featured';
let currentOverlay: OverlayMode = 'none';

let toastTimer = 0;
function showToast(msg: string): void {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('is-visible'), 2400);
}

function formatIndexLabel(raw: string): string {
  if (raw === 'LAST STOP') return 'LAST STOP';
  return raw
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && ['to', 'vs', 'de', 'da', 'do', '&'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

function bootstrap(): void {
  const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement;

  // All 12 projects (7 available + 5 in development) unified in ProjectSheet & Full Index!
  const allSheets = [
    ...FEATURED_PROJECTS.map(shippedToSheet),
    ...WORKBENCH_PROJECTS.map(workbenchToSheet)
  ];

  const fullEntries: FullIndexEntry[] = [
    ...FEATURED_PROJECTS.map((p) => ({
      id: p.id,
      label: formatIndexLabel(p.title),
      previewImage: p.coverImage,
      accent: p.accentColor
    })),
    ...WORKBENCH_PROJECTS.map((w) => ({
      id: w.id,
      label: formatIndexLabel(w.title),
      previewImage: w.gif,
      accent: w.accent
    }))
  ];

  let world!: CrtGalleryWorld;

  let hintDismissed = false;

  const sheet = new ProjectSheet(allSheets, (isOpen, idx) => {
    // Botao voltar do celular fecha a ficha em vez de sair do site
    if (isOpen && !history.state?.sheet) history.pushState({ sheet: true }, '');
    else if (!isOpen && history.state?.sheet) history.back();
    world.setInteractionLocked(isOpen);
    world.setExpandedCard(isOpen ? idx : null);
    if (!isOpen && idx < allSheets.length) {
      world.focusProjectByIndex(idx);
    }
    const hint = document.getElementById('drag-hint');
    if (hint) hint.classList.toggle('is-hidden', hintDismissed || isOpen || currentView !== 'featured' || currentOverlay !== 'none');
  });

  // Pass ALL 12 projects (8 Shipped + 4 In Development) into the infinite 3D CRT Monitor Carousel!
  world = new CrtGalleryWorld(canvas, allSheets, {
    onSelectProject: (_item, idx, originRect) => {
      sheet.open(idx, originRect);
    },
    onDuckClick: () => {
      soundEngine.enableSilent();
      soundEngine.playQuack();
    },
    onVortexOutsideClick: () => {
      if (currentOverlay !== 'none') {
        currentOverlay = 'none';
        soundEngine.playClick();
        updateHudState();
      }
    }
  });

  const fullIndex = new FullIndex(fullEntries, (entry) => {
    sheet.openById(entry.id);
  });

  // 4-Corner HUD References
  const brandBtn = document.getElementById('hud-brand')!;
  const langBtn = document.getElementById('hud-lang')!;
  const profileBtn = document.getElementById('hud-profile')!;
  const radioBtn = document.getElementById('hud-radio')!;
  const radioLabel = document.getElementById('hud-radio-label')!;
  const radioDot = document.getElementById('radio-live-dot')!;
  const viewFeaturedBtn = document.getElementById('view-featured')!;
  const viewFullBtn = document.getElementById('view-full')!;
  const dragHint = document.getElementById('drag-hint')!;

  const profileOverlay = document.getElementById('profile-overlay')!;
  const radioOverlay = document.getElementById('radio-overlay')!;

  const updateHudState = () => {
    viewFeaturedBtn.classList.toggle('is-active', currentView === 'featured');
    viewFullBtn.classList.toggle('is-active', currentView === 'full');

    profileBtn.textContent = currentOverlay === 'profile' ? 'CLOSE' : 'PROFILE';

    const playing = soundEngine.isRadioPlaying();
    radioDot.classList.toggle('is-playing', playing);
    if (currentOverlay === 'radio') {
      radioLabel.textContent = 'CLOSE';
    } else if (playing) {
      const id = soundEngine.getActiveStationId();
      const map: Record<string, string> = {
        'radio-saudade': 'RÁDIO 56.3',
        'radio-bolero': 'RÁDIO 56.5',
        'radio-tango': 'RÁDIO 56.8',
        'radio-seresta': 'RÁDIO 57.1'
      };
      radioLabel.textContent = (id && map[id]) || 'RÁDIO ON';
    } else {
      radioLabel.textContent = 'RÁDIO 56.3';
    }

    profileOverlay.classList.toggle('is-active', currentOverlay === 'profile');
    profileOverlay.setAttribute('aria-hidden', String(currentOverlay !== 'profile'));

    radioOverlay.classList.toggle('is-active', currentOverlay === 'radio');
    radioOverlay.setAttribute('aria-hidden', String(currentOverlay !== 'radio'));

    const vortexActive = currentOverlay !== 'none';
    world.setVortex(vortexActive);

    const showFull = currentView === 'full' && !vortexActive;
    fullIndex.setActive(showFull);
    world.setCarouselVisible(currentView === 'featured');
    document.querySelector('.corner-hud')?.classList.toggle('has-scrim', currentView === 'featured' && !vortexActive);

    dragHint.classList.toggle('is-hidden', hintDismissed || currentView !== 'featured' || vortexActive || sheet.isOpen());

    // Update active pill inside Rádio overlay
    const activeStation = soundEngine.getActiveStationId();
    document.querySelectorAll<HTMLButtonElement>('.radio-freq-pill').forEach((p) => {
      p.classList.toggle('is-playing', playing && p.dataset.station === activeStation);
    });
  };

  // Navigation Handlers
  brandBtn.addEventListener('click', () => {
    soundEngine.playClick();
    if (sheet.isOpen()) sheet.close();
    currentOverlay = 'none';
    currentView = 'featured';
    world.focusProjectByIndex(0);
    updateHudState();
  });

  viewFeaturedBtn.addEventListener('click', () => {
    soundEngine.playClick();
    if (sheet.isOpen()) sheet.close();
    currentOverlay = 'none';
    currentView = 'featured';
    updateHudState();
  });

  viewFullBtn.addEventListener('click', () => {
    soundEngine.playClick();
    if (sheet.isOpen()) sheet.close();
    currentOverlay = 'none';
    currentView = 'full';
    updateHudState();
  });

  profileBtn.addEventListener('click', () => {
    soundEngine.playClick();
    if (sheet.isOpen()) sheet.close();
    currentOverlay = currentOverlay === 'profile' ? 'none' : 'profile';
    updateHudState();
  });

  radioBtn.addEventListener('click', () => {
    if (sheet.isOpen()) sheet.close();
    const opening = currentOverlay !== 'radio';
    currentOverlay = opening ? 'radio' : 'none';
    if (opening && !soundEngine.isRadioPlaying()) {
      soundEngine.playTrack('radio-saudade', true);
    } else {
      soundEngine.playClick();
    }
    updateHudState();
  });

  // Escape closes active overlay
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentOverlay !== 'none' && !sheet.isOpen()) {
      currentOverlay = 'none';
      soundEngine.playClick();
      updateHudState();
    }
  });

  // Hide drag hint gently after first drag/scroll
  const dismissHint = () => {
    hintDismissed = true;
    dragHint.classList.add('is-hidden');
    window.removeEventListener('wheel', dismissHint);
    window.removeEventListener('touchmove', dismissHint);
  };
  window.addEventListener('wheel', dismissHint, { passive: true });
  window.addEventListener('touchmove', dismissHint, { passive: true });

  window.addEventListener('popstate', () => {
    if (sheet.isOpen()) sheet.close();
  });
  if (history.state?.sheet) history.replaceState(null, '');

  // Quem usa o dedo le "toque", nao "clique"
  if (window.matchMedia('(pointer: coarse)').matches) {
    dragHint.dataset.i18n = 'drag_hint_touch';
    dragHint.textContent = I18N[currentLang].drag_hint_touch;
  }

  // Rádio Saudade Station Pills inside Vortex Overlay
  document.querySelectorAll<HTMLButtonElement>('.radio-freq-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.station || 'radio-saudade';
      if (soundEngine.isRadioPlaying() && soundEngine.getActiveStationId() === id) {
        soundEngine.stopRadio();
      } else {
        soundEngine.playTvSwitch();
        soundEngine.playTrack(id, true);
      }
      updateHudState();
    });
  });

  document.getElementById('radio-mute-btn')?.addEventListener('click', () => {
    soundEngine.stopRadio();
    updateHudState();
    showToast(currentLang === 'pt' ? 'RÁDIO SILENCIADA' : 'RADIO MUTED');
  });

  document.addEventListener('sfx-state-changed', updateHudState);

  // Copy email buttons (Profile + Radio chromatic pill)
  const copyEmail = async () => {
    soundEngine.playClick();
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
  };
  document.getElementById('profile-copy-email')?.addEventListener('click', copyEmail);
  document.getElementById('radio-copy-email')?.addEventListener('click', copyEmail);

  // Bilingual toggle
  const applyLang = (lang: Lang) => {
    currentLang = lang;
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    const dict = I18N[lang];
    document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n!;
      if (dict[k]) el.textContent = dict[k];
    });
    langBtn.textContent = lang === 'pt' ? 'PT / EN' : 'EN / PT';
    world.setLang(lang);
    sheet.setLang(lang);
  };

  langBtn.addEventListener('click', () => {
    soundEngine.playClick();
    applyLang(currentLang === 'pt' ? 'en' : 'pt');
  });

  // Live Oscilloscope Canvas inside Rádio Overlay
  const scopeCanvas = document.getElementById('vortex-scope') as HTMLCanvasElement;
  const scopeCtx = scopeCanvas.getContext('2d')!;
  let scopePhase = 0;

  const drawScope = () => {
    requestAnimationFrame(drawScope);
    if (currentOverlay !== 'radio') return;

    const w = scopeCanvas.width;
    const h = scopeCanvas.height;
    scopeCtx.clearRect(0, 0, w, h);

    const analyser = soundEngine.getAnalyser();
    const playing = soundEngine.isRadioPlaying();

    scopeCtx.beginPath();
    scopeCtx.lineWidth = 1.8;
    scopeCtx.strokeStyle = playing ? '#FFC83D' : 'rgba(255,255,255,0.35)';

    if (analyser && playing) {
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(data);
      const slice = w / data.length;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        const y = h / 2 + v * (h * 0.45);
        if (i === 0) scopeCtx.moveTo(0, y);
        else scopeCtx.lineTo(i * slice, y);
      }
    } else {
      scopePhase += 0.04;
      for (let x = 0; x < w; x += 4) {
        const t = x / w;
        const y = h / 2 + Math.sin(t * 16 + scopePhase) * 4 * Math.sin(t * Math.PI);
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
    }
    scopeCtx.stroke();
  };
  drawScope();

  // Minimal Preloader -> Reveal
  const preloader = document.getElementById('preloader')!;
  const pctEl = document.getElementById('preloader-pct')!;
  let pct = 0;
  const tickPreloader = () => {
    pct += 26;
    if (pct >= 100) {
      pctEl.textContent = '100%';
      window.setTimeout(() => {
        preloader.classList.add('is-done');
        world.triggerDegauss();
      }, 150);
      return;
    }
    pctEl.textContent = `${String(pct).padStart(2, '0')}%`;
    window.setTimeout(tickPreloader, 55);
  };
  tickPreloader();
  updateHudState();
  attachMagnetic(document);
}

bootstrap();
