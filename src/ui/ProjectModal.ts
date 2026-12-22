import { Lang, ShippedProject } from '../data/projects';
import { soundEngine } from '../audio/SoundEngine';

export class ProjectModal {
  private backdrop: HTMLElement;
  private contentEl: HTMLElement;
  private currentProject: ShippedProject | null = null;
  private currentLang: Lang = 'pt';
  private onToggleLenis: (paused: boolean) => void;

  constructor(onToggleLenis: (paused: boolean) => void) {
    this.onToggleLenis = onToggleLenis;
    this.backdrop = document.getElementById('project-modal')!;
    this.contentEl = document.getElementById('project-modal-content')!;

    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) {
        this.close();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.currentProject) {
        this.close();
      }
    });
  }

  public setLang(lang: Lang): void {
    this.currentLang = lang;
    if (this.currentProject) {
      this.render(this.currentProject);
    }
  }

  public open(project: ShippedProject, lang: Lang): void {
    this.currentLang = lang;
    this.currentProject = project;
    this.render(project);
    this.backdrop.classList.add('is-open');
    this.backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    this.onToggleLenis(true);
    soundEngine.playClick();
  }

  public close(): void {
    this.currentProject = null;
    this.backdrop.classList.remove('is-open');
    this.backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    this.onToggleLenis(false);
    soundEngine.playClick();
  }

  private render(p: ShippedProject): void {
    const L = this.currentLang;
    const mediaTabs: { label: string; src: string; isGif?: boolean }[] = [];

    if (p.gifPreview) {
      mediaTabs.push({ label: L === 'pt' ? 'GAMEPLAY LIVE (GIF)' : 'LIVE GAMEPLAY (GIF)', src: p.gifPreview, isGif: true });
    }
    mediaTabs.push({ label: L === 'pt' ? 'CENA 01' : 'FRAME 01', src: p.coverImage });
    if (p.secondaryImage) {
      mediaTabs.push({ label: L === 'pt' ? 'CENA 02' : 'FRAME 02', src: p.secondaryImage });
    }
    if (p.extraImages) {
      p.extraImages.forEach((src, i) => {
        mediaTabs.push({ label: L === 'pt' ? `CENA 0${i + 3}` : `FRAME 0${i + 3}`, src });
      });
    }

    const activeSrc = mediaTabs[0].src;

    this.contentEl.innerHTML = `
      <div class="modal-topbar" style="--accent: ${p.accentColor}">
        <div class="modal-eyebrow">
          <span class="mono-pill">CASE // ${p.index}</span>
          <span class="modal-genre">${p.genre[L]}</span>
          <span class="modal-year">${p.year}</span>
        </div>
        <button class="modal-close magnetic" id="modal-close-btn" data-cursor="CLOSE" aria-label="Close modal">
          <span>ESC</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <div class="modal-grid" style="--accent: ${p.accentColor}">
        <div class="modal-visual-col">
          <div class="modal-stage">
            <img id="modal-main-img" src="${activeSrc}" alt="${p.title}" />
            <div class="modal-crt-overlay"></div>
            ${p.duckHint ? `<div class="modal-duck-badge">${p.duckHint[L]}</div>` : ''}
          </div>
          <div class="modal-media-tabs">
            ${mediaTabs
              .map(
                (t, idx) => `
              <button class="media-tab ${idx === 0 ? 'is-active' : ''}" data-src="${t.src}">
                ${t.isGif ? '<span class="live-dot"></span>' : ''}${t.label}
              </button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="modal-info-col">
          <h2 class="modal-title">${p.title}</h2>
          <p class="modal-tagline">${p.tagline[L]}</p>
          <p class="modal-summary">${p.summary[L]}</p>

          <div class="modal-ux-box">
            <div class="modal-ux-header">
              <span class="ux-dot"></span>
              <span>${L === 'pt' ? 'UX / UI & ARQUITETURA DE INTERFACE' : 'UX / UI & INTERFACE ARCHITECTURE'}</span>
            </div>
            <p>${p.uxHighlight[L]}</p>
          </div>

          <div class="modal-metrics">
            ${p.uxMetrics
              .map(
                (m) => `
              <div class="modal-metric-card">
                <span class="metric-k">${m.label[L]}</span>
                <strong class="metric-v">${m.value}</strong>
              </div>
            `
              )
              .join('')}
          </div>

          <div class="modal-meta-row">
            <div><span class="meta-label">${L === 'pt' ? 'PLATAFORMAS' : 'PLATFORMS'}</span><span>${p.platforms}</span></div>
            <div><span class="meta-label">${L === 'pt' ? 'IDIOMAS' : 'LANGUAGES'}</span><span>${p.languages[L]}</span></div>
            <div><span class="meta-label">ITCH.IO</span><span>${p.price}</span></div>
          </div>

          <div class="modal-stack">
            ${p.stack.map((s) => `<span class="stack-chip">${s}</span>`).join('')}
          </div>

          <div class="modal-actions">
            <a href="${p.itchUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary magnetic" data-cursor="ITCH.IO">
              <span>${L === 'pt' ? 'JOGAR / VER NO ITCH.IO' : 'PLAY / VIEW ON ITCH.IO'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M7 7h10v10"/></svg>
            </a>
            <a href="${p.githubUrl}" target="_blank" rel="noopener noreferrer" class="btn-ghost magnetic" data-cursor="GITHUB">
              <span>${L === 'pt' ? 'REPOSITÓRIO GITHUB' : 'GITHUB REPOSITORY'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17L17 7M7 7h10v10"/></svg>
            </a>
          </div>
        </div>
      </div>
    `;

    const closeBtn = document.getElementById('modal-close-btn');
    closeBtn?.addEventListener('click', () => this.close());

    const mainImg = document.getElementById('modal-main-img') as HTMLImageElement | null;
    this.contentEl.querySelectorAll<HTMLButtonElement>('.media-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        this.contentEl.querySelectorAll('.media-tab').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (mainImg && btn.dataset.src) {
          mainImg.style.opacity = '0.25';
          mainImg.src = btn.dataset.src;
          mainImg.onload = () => {
            mainImg.style.opacity = '1';
          };
        }
      });
    });
  }
}
