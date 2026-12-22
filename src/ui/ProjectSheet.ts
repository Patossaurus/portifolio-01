import { Lang, ShippedProject, WorkbenchProject } from '../data/projects';
import { soundEngine } from '../audio/SoundEngine';

export interface SheetItem {
  id: string;
  title: string;
  year: string;
  isWip?: boolean;
  genre: { pt: string; en: string };
  tagline: { pt: string; en: string };
  summary: { pt: string; en: string };
  uxHighlight?: { pt: string; en: string };
  curiosities?: { pt: string[]; en: string[] };
  tags: string[];
  media: { src: string; alt: string; isGif?: boolean }[];
  trailerYoutubeId?: string;
  itchUrl?: string;
  githubUrl?: string;
  accentColor: string;
  coverImage: string;
}

export function shippedToSheet(p: ShippedProject): SheetItem {
  const media: { src: string; alt: string; isGif?: boolean }[] = [
    { src: p.coverImage, alt: p.title }
  ];
  if (p.secondaryImage) media.push({ src: p.secondaryImage, alt: `${p.title} — cena 2` });
  if (p.extraImages) {
    p.extraImages.forEach((src, i) => media.push({ src, alt: `${p.title} — cena ${i + 3}` }));
  }
  if (p.gifPreview) media.push({ src: p.gifPreview, alt: `${p.title} — gameplay`, isGif: true });

  return {
    id: p.id,
    title: formatTitle(p.title),
    year: p.year,
    isWip: false,
    genre: p.genre,
    tagline: p.tagline,
    summary: p.summary,
    uxHighlight: p.uxHighlight,
    curiosities: p.curiosities,
    tags: [...p.stack.slice(0, 2), p.year, p.price],
    media,
    trailerYoutubeId: p.trailerYoutubeId,
    itchUrl: p.itchUrl,
    githubUrl: p.githubUrl,
    accentColor: p.accentColor,
    coverImage: p.coverImage
  };
}

export function workbenchToSheet(w: WorkbenchProject): SheetItem {
  const media: { src: string; alt: string; isGif?: boolean }[] = [
    { src: w.gif, alt: `${w.title} — preview`, isGif: true }
  ];
  if (w.coverImage && !w.coverImage.endsWith('-cover.png')) {
    media.push({ src: w.coverImage, alt: `${w.title} — cena` });
  }
  if (w.extraImages) {
    w.extraImages.forEach((src, i) => media.push({ src, alt: `${w.title} — cena ${i + 2}` }));
  }

  return {
    id: w.id,
    title: formatTitle(w.title),
    year: 'WIP',
    isWip: true,
    genre: w.genre,
    tagline: w.status,
    summary: w.pitch,
    uxHighlight: w.uxHighlight,
    curiosities: w.curiosities,
    tags: [...w.stack.slice(0, 3)],
    media,
    githubUrl: w.repoUrl,
    accentColor: w.accent,
    coverImage: w.coverImage
  };
}

function formatTitle(raw: string): string {
  if (raw === 'LAST STOP') return 'LAST STOP';
  return raw
    .toLowerCase()
    .split(' ')
    .map((w) => (['to', 'vs', 'de', 'da', 'do', '&'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/**
 * Jesper Landberg signature full-height rounded Project Detail Sheet:
 * - Peeking adjacent sheets on left & right edges (clickable)
 * - Sticky left column (genre/WIP badge, title, storytelling summary, UX/UI highlight, Curiosidades & Craft bullets, itch/GitHub CTAs, pills)
 * - Bottom-left live circular SVG scroll progress ring + pagination
 * - Scrollable right column with curated high-res banners, screenshots & gameplay GIFs
 */
export class ProjectSheet {
  private backdrop: HTMLElement;
  private sheetEl: HTMLElement;
  private scrollerEl!: HTMLElement;
  private items: SheetItem[];
  private activeIdx = -1;
  private lang: Lang = 'pt';
  private onOpenChange: (open: boolean, idx: number) => void;

  constructor(items: SheetItem[], onOpenChange: (open: boolean, idx: number) => void) {
    this.items = items;
    this.onOpenChange = onOpenChange;
    this.backdrop = document.getElementById('project-sheet-backdrop')!;
    this.sheetEl = document.getElementById('project-sheet-inner')!;

    this.backdrop.addEventListener('click', (e) => {
      if (e.target === this.backdrop) this.close();
    });

    document.getElementById('sheet-peek-prev')?.addEventListener('click', () => this.step(-1));
    document.getElementById('sheet-peek-next')?.addEventListener('click', () => this.step(1));

    window.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      if (e.key === 'Escape') this.close();
      if (e.key === 'ArrowRight') this.step(1);
      if (e.key === 'ArrowLeft') this.step(-1);
    });
  }

  public isOpen(): boolean {
    return this.activeIdx >= 0;
  }

  public setLang(lang: Lang): void {
    this.lang = lang;
    if (this.activeIdx >= 0) {
      this.render(this.items[this.activeIdx]);
    }
  }

  public openById(id: string): void {
    const idx = this.items.findIndex((x) => x.id === id);
    if (idx >= 0) this.open(idx);
  }

  public open(index: number): void {
    this.activeIdx = ((index % this.items.length) + this.items.length) % this.items.length;
    this.render(this.items[this.activeIdx]);
    this.backdrop.classList.add('is-open');
    this.backdrop.setAttribute('aria-hidden', 'false');
    soundEngine.playClick();
    this.onOpenChange(true, this.activeIdx);
  }

  public step(dir: -1 | 1): void {
    if (this.activeIdx < 0) return;
    soundEngine.playTvSwitch();
    this.open(this.activeIdx + dir);
  }

  public close(): void {
    if (this.activeIdx < 0) return;
    const prevIdx = this.activeIdx;
    this.activeIdx = -1;
    this.backdrop.classList.remove('is-open');
    this.backdrop.setAttribute('aria-hidden', 'true');
    // Unmount embedded video iframe cleanly so audio stops immediately on close
    window.setTimeout(() => {
      if (this.activeIdx < 0) this.sheetEl.innerHTML = '';
    }, 360);
    soundEngine.playClick();
    this.onOpenChange(false, prevIdx);
  }

  private render(item: SheetItem): void {
    const L = this.lang;
    const ringRadius = 11;
    const circumference = 2 * Math.PI * ringRadius;
    const counter = `${String(this.activeIdx + 1).padStart(2, '0')} / ${String(this.items.length).padStart(2, '0')}`;

    this.sheetEl.innerHTML = `
      <button id="sheet-close-btn" class="sheet-close-btn" aria-label="Close">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>

      <div id="sheet-scroller" class="sheet-scroller">
        <aside class="sheet-left">
          <div class="sheet-left-top">
            <div class="sheet-eyebrow">
              ${
                item.isWip
                  ? `<span class="sheet-wip-badge">${L === 'pt' ? 'EM PRODUÇÃO' : 'IN DEVELOPMENT'}</span>`
                  : `<span class="sheet-genre-label">${item.genre[L]}</span>`
              }
            </div>
            <h2 class="sheet-title">${item.title}</h2>
            <p class="sheet-desc">${item.summary[L]}</p>

            ${
              item.uxHighlight
                ? `<p class="sheet-ux-note"><strong>UX / UI ·</strong> ${item.uxHighlight[L]}</p>`
                : ''
            }

            ${
              item.curiosities && item.curiosities[L].length > 0
                ? `
              <div class="sheet-facts">
                <span class="sheet-facts-label">${L === 'pt' ? 'BASTIDORES & DETALHES' : 'HIGHLIGHTS & CRAFT'}</span>
                <ul>
                  ${item.curiosities[L].map((c) => `<li>${c}</li>`).join('')}
                </ul>
              </div>
            `
                : ''
            }

            <div class="sheet-actions-row">
              ${
                item.itchUrl
                  ? `<a href="${item.itchUrl}" target="_blank" rel="noopener noreferrer" class="sheet-circle-link" title="Jogar / Ver no itch.io">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                    </a>`
                  : ''
              }
              ${
                item.githubUrl
                  ? `<a href="${item.githubUrl}" target="_blank" rel="noopener noreferrer" class="sheet-pill-link" title="Repositório GitHub">GITHUB ↗</a>`
                  : ''
              }
              ${
                item.trailerYoutubeId
                  ? `<a href="https://www.youtube.com/watch?v=${item.trailerYoutubeId}" target="_blank" rel="noopener noreferrer" class="sheet-pill-link" title="Assistir no YouTube">YOUTUBE ↗</a>`
                  : ''
              }
              ${item.tags.map((t) => `<span class="sheet-pill">${t}</span>`).join('')}
            </div>
          </div>

          <div class="sheet-left-bottom">
            <div class="sheet-progress-wrap" aria-label="Scroll progress">
              <svg width="28" height="28" viewBox="0 0 28 28">
                <circle cx="14" cy="14" r="${ringRadius}" fill="none" stroke="rgba(0,0,0,0.14)" stroke-width="2"/>
                <circle
                  id="sheet-progress-ring"
                  cx="14"
                  cy="14"
                  r="${ringRadius}"
                  fill="none"
                  stroke="#000000"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-dasharray="${circumference}"
                  stroke-dashoffset="${circumference}"
                  transform="rotate(-90 14 14)"
                />
              </svg>
            </div>
            <div class="sheet-nav-mini">
              <button id="sheet-prev-inline" class="sheet-nav-btn" aria-label="Previous project">←</button>
              <span class="sheet-counter">${counter}</span>
              <button id="sheet-next-inline" class="sheet-nav-btn" aria-label="Next project">→</button>
            </div>
          </div>
        </aside>

        <div class="sheet-right">
          ${
            item.trailerYoutubeId
              ? `
            <figure class="sheet-media-block sheet-video-block">
              <iframe
                src="https://www.youtube-nocookie.com/embed/${item.trailerYoutubeId}?rel=0&modestbranding=1"
                title="${item.title} — Official Trailer"
                loading="lazy"
                referrerpolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowfullscreen
              ></iframe>
              <span class="sheet-gif-tag">${L === 'pt' ? 'TRAILER OFICIAL' : 'OFFICIAL TRAILER'}</span>
            </figure>
          `
              : ''
          }
          ${item.media
            .map(
              (m) => `
            <figure class="sheet-media-block">
              <img src="${m.src}" alt="${m.alt}" loading="lazy" />
              ${m.isGif ? '<span class="sheet-gif-tag">GAMEPLAY</span>' : ''}
            </figure>
          `
            )
            .join('')}
        </div>
      </div>
    `;

    this.scrollerEl = document.getElementById('sheet-scroller')!;
    this.scrollerEl.scrollTop = 0;

    const ring = document.getElementById('sheet-progress-ring') as SVGCircleElement | null;
    const updateRing = () => {
      if (!ring) return;
      const maxScroll = this.scrollerEl.scrollHeight - this.scrollerEl.clientHeight;
      const p = maxScroll > 0 ? Math.min(1, Math.max(0, this.scrollerEl.scrollTop / maxScroll)) : 1;
      ring.style.strokeDashoffset = String(circumference * (1 - p));
    };
    this.scrollerEl.addEventListener('scroll', updateRing, { passive: true });
    updateRing();

    document.getElementById('sheet-close-btn')?.addEventListener('click', () => this.close());
    document.getElementById('sheet-prev-inline')?.addEventListener('click', () => this.step(-1));
    document.getElementById('sheet-next-inline')?.addEventListener('click', () => this.step(1));
  }
}
