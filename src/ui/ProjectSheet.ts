import { Lang, ShippedProject, WorkbenchProject } from '../data/projects';
import { soundEngine } from '../audio/SoundEngine';
import { ScreenRect } from '../webgl/CrtGalleryWorld';
import { attachMagnetic } from './magnetic';

export interface MediaFrame {
  src: string;
  alt: string;
  caption: { pt: string; en: string };
  isGif?: boolean;
}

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
  role: { pt: string; en: string };
  platforms: string;
  languages: { pt: string; en: string };
  price?: string;
  tags: string[];
  media: MediaFrame[];
  trailerYoutubeId?: string;
  itchUrl?: string;
  githubUrl?: string;
  accentColor: string;
  coverImage: string;
}

function captionFromSrc(src: string, title: string, idx: number, isGif?: boolean): { pt: string; en: string } {
  const f = src.toLowerCase();
  if (f.includes('trailer')) return { pt: 'Arte oficial de abertura & elenco principal', en: 'Official key art & cast showcase' };
  if (f.includes('compartilhar')) return { pt: 'Identidade visual e logotipo oficial do jogo', en: 'Visual identity & official game logo' };
  if (f.includes('computador')) return { pt: 'Terminal CRT da recepção e checagem de hóspedes', en: 'Front-desk CRT terminal & guest verification' };
  if (f.includes('loja') || f.includes('merchant')) return { pt: 'Balcão do mercador noturno e relíquias', en: 'Night merchant shop & desk gadgets' };
  if (f.includes('libera')) return { pt: 'Decisão tátil: quadro de chaves e botões de acesso', en: 'Tactile decision loop: room keys & gate buttons' };
  if (f.includes('lupa')) return { pt: 'Inspeção minuciosa de sinais de impostores', en: 'Close-up inspection for impostor tells' };
  if (f.includes('radio')) return { pt: 'Rádio Saudade 56.3 MHz direto da recepção', en: 'Rádio Saudade 56.3 MHz at the front desk' };
  if (f.includes('banner')) return { pt: `Arte oficial de capa — ${title}`, en: `Official cover artwork — ${title}` };
  if (f.includes('night-ward.jpg')) return { pt: 'Mesa de consulta e prontuário manuscrito', en: 'Consultation desk & handwritten patient chart' };
  if (f.includes('night-ward-2')) return { pt: 'Exame de pupila com lanterna clínica e cronômetro', en: 'Penlight pupil response exam & stopwatch' };
  if (f.includes('decision')) return { pt: 'Triagem final: liberar, tratar ou porta blindada', en: 'Final triage: release, treat, or armored door' };
  if (f.includes('ruler')) return { pt: 'Medição clínica tátil sobre a mesa do plantão', en: 'Tactile clinical ruler measurement on desk' };
  if (f.includes('last-stop-2')) return { pt: 'Cabine do condutor com monitor CRT e patinho no topo', en: 'Conductor cabin with CRT monitor & rubber duck' };
  if (f.includes('last-stop.jpg')) return { pt: 'Monitoramento das câmeras dos vagões', en: 'Wagon CCTV security camera feeds' };
  if (f.includes('manifest')) return { pt: 'Manifesto de bordo e conferência de identidade', en: 'Passenger manifest & identity cross-check' };
  if (f.includes('notebook')) return { pt: 'Caderno de anotações e pistas das noites anteriores', en: 'Conductor notebook & anomaly logs' };
  if (f.includes('frequencia.jpg')) return { pt: 'Sala de controle valvulada no subsolo em 1979', en: '1979 basement vacuum-tube broadcast control room' };
  if (f.includes('brasil')) return { pt: 'Mapa estratégico dos 27 estados brasileiros', en: 'Strategic map across all 27 Brazilian states' };
  if (f.includes('frequencia-2')) return { pt: 'Mesa de triagem de cartas e carimbo físico', en: 'Listener letter sorting desk & physical stamp' };
  if (f.includes('mapa')) return { pt: 'Disputa de audiência contra organizações rivais', en: 'Broadcast reach war against rival factions' };
  if (f.includes('chestbound.jpg')) return { pt: 'Encontro voxel contra o chefe Rei Mímico', en: 'Voxel boss battle against the Mimic King' };
  if (f.includes('chestbound-2')) return { pt: 'Constelação interativa de 556 nós de talentos', en: 'Interactive 556-node talent constellation' };
  if (f.includes('combo')) return { pt: 'Feedback cinético de combos e abertura de baús', en: 'Kinetic chest-opening & combo feedback' };
  if (f.includes('backpack')) return { pt: 'Gerenciamento espacial de relíquias na mochila', en: 'Spatial backpack relic management' };
  if (f.includes('cinder-snake-cover')) return { pt: 'Estética diorama iluminada por brasas em Three.js', en: 'Fire-lit miniature diorama built in Three.js' };
  if (f.includes('cinder-snake.jpg')) return { pt: 'Batalha de santuário enrolando o chefe Urso de Quartzo', en: 'Coiling around the Quartz Bear shrine boss' };
  if (f.includes('cinder-snake-2')) return { pt: 'Bioma Ember Scar com iluminação térmica dinâmica', en: 'Ember Scar biome with dynamic ember lighting' };
  if (f.includes('adventure')) return { pt: 'Exploração procedural e mutações da serpente', en: 'Procedural exploration & snake mutations' };
  if (f.includes('magus-vs-zombies.jpg')) return { pt: 'Legião de caveiras da necromante Mórbida', en: 'Necromancer Mórbida’s undead legion' };
  if (f.includes('circus')) return { pt: 'Mapa gótico do Circo Amaldiçoado', en: 'Cursed Circus gothic arena' };
  if (f.includes('cemetery')) return { pt: 'Cemitério noturno (cenário da demo gratuita)', en: 'Moonlit cemetery (free demo arena)' };
  if (f.includes('magus-vs-zombies-2')) return { pt: 'Seleção rápida de cartas de upgrade em combate', en: 'High-contrast level-up upgrade cards' };
  if (f.includes('torment-aliens.jpg')) return { pt: 'Cerco alienígena na fortaleza medieval de Valterra', en: 'Alien horde siege inside Valterra fortress' };
  if (f.includes('chains')) return { pt: 'Habilidades arcanas com leitura cromática imediata', en: 'Color-coded arcane combat abilities' };
  if (f.includes('matriarch')) return { pt: 'Confronto contra a chefe Matriarca', en: 'Boss encounter against The Matriarch' };
  if (f.includes('hatch-haggler.jpg')) return { pt: 'Balcão do mercador onde toda run começa', en: 'The merchant counter where every run begins' };
  if (f.includes('mirror')) return { pt: 'Escolha do herói no espelho da loja', en: 'Hero selection inside the merchant’s mirror' };
  if (f.includes('torch')) return { pt: 'Exploração em primeira pessoa iluminada por tochas', en: 'Torchlit first-person dungeon descent' };
  if (f.includes('roadmap')) return { pt: 'Roadmap real desenhado à mão com progresso atual', en: 'Hand-sketched development roadmap & idea pile' };
  if (isGif) return { pt: `Gameplay ao vivo — ${title}`, en: `Live gameplay loop — ${title}` };
  return { pt: `${title} — cena 0${idx + 1}`, en: `${title} — frame 0${idx + 1}` };
}

export function shippedToSheet(p: ShippedProject): SheetItem {
  const title = formatTitle(p.title);
  const rawList: { src: string; isGif?: boolean }[] = [{ src: p.coverImage }];
  if (p.secondaryImage) rawList.push({ src: p.secondaryImage });
  if (p.extraImages) p.extraImages.forEach((src) => rawList.push({ src }));
  if (p.gifPreview) rawList.push({ src: p.gifPreview, isGif: true });

  const media: MediaFrame[] = rawList.map((m, idx) => ({
    src: m.src,
    alt: `${title} — ${idx + 1}`,
    caption: captionFromSrc(m.src, title, idx, m.isGif),
    isGif: m.isGif
  }));

  return {
    id: p.id,
    title,
    year: p.year,
    isWip: false,
    genre: p.genre,
    tagline: p.tagline,
    summary: p.summary,
    uxHighlight: p.uxHighlight,
    curiosities: p.curiosities,
    role: { pt: 'Game Design, UX/UI, Arte & Código', en: 'Game Design, UX/UI, Art & Code' },
    platforms: p.platforms,
    languages: p.languages,
    price: p.price,
    tags: [...p.stack, p.year],
    media,
    trailerYoutubeId: p.trailerYoutubeId,
    itchUrl: p.itchUrl,
    githubUrl: p.githubUrl,
    accentColor: p.accentColor,
    coverImage: p.coverImage
  };
}

export function workbenchToSheet(w: WorkbenchProject): SheetItem {
  const title = formatTitle(w.title);
  const rawList: { src: string; isGif?: boolean }[] = [{ src: w.gif, isGif: true }];
  if (w.coverImage && !w.coverImage.endsWith('-cover.png')) {
    rawList.push({ src: w.coverImage });
  }
  if (w.extraImages) w.extraImages.forEach((src) => rawList.push({ src }));

  const media: MediaFrame[] = rawList.map((m, idx) => ({
    src: m.src,
    alt: `${title} — ${idx + 1}`,
    caption: captionFromSrc(m.src, title, idx, m.isGif),
    isGif: m.isGif
  }));

  return {
    id: w.id,
    title,
    year: 'WIP',
    isWip: true,
    genre: w.genre,
    tagline: w.status,
    summary: w.pitch,
    uxHighlight: w.uxHighlight,
    curiosities: w.curiosities,
    role: { pt: 'Direção Criativa, UX/UI & Prototipagem', en: 'Creative Direction, UX/UI & Prototyping' },
    platforms: 'Windows · macOS',
    languages: { pt: 'PT-BR · EN', en: 'PT-BR · EN' },
    tags: [...w.stack],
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
 * Full-Height Rounded Project Detail Sheet with FLIP Screen-Expansion Microinteraction:
 * Expands organically FROM the exact bounding box of the clicked 3D CRT monitor
 * straight into a rich, structured Case Study reading view — and contracts cleanly on close.
 */
export class ProjectSheet {
  private backdrop: HTMLElement;
  private sheetEl: HTMLElement;
  private scrollerEl!: HTMLElement;
  private items: SheetItem[];
  private activeIdx = -1;
  private lang: Lang = 'pt';
  private lastOrigin: ScreenRect | null = null;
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

  public openById(id: string, originRect?: ScreenRect): void {
    const idx = this.items.findIndex((x) => x.id === id);
    if (idx >= 0) this.open(idx, originRect);
  }

  public open(index: number, originRect?: ScreenRect): void {
    const wasAlreadyOpen = this.activeIdx >= 0;
    this.activeIdx = ((index % this.items.length) + this.items.length) % this.items.length;
    if (originRect) {
      this.lastOrigin = originRect;
    }

    this.render(this.items[this.activeIdx]);
    this.backdrop.classList.add('is-open');
    this.backdrop.setAttribute('aria-hidden', 'false');

    // FLIP Spatial Expansion Microinteraction: expand organically from the clicked CRT TV screen!
    if (!wasAlreadyOpen) {
      this.animateExpandFromOrigin(originRect || this.lastOrigin);
    }

    soundEngine.playClick();
    this.onOpenChange(true, this.activeIdx);
  }

  private animateExpandFromOrigin(origin: ScreenRect | null): void {
    const target = this.sheetEl.getBoundingClientRect();
    if (!target.width || !target.height) return;

    const src = origin || {
      x: window.innerWidth * 0.25,
      y: window.innerHeight * 0.24,
      width: window.innerWidth * 0.5,
      height: window.innerHeight * 0.5
    };

    const srcCx = src.x + src.width / 2;
    const srcCy = src.y + src.height / 2;
    const dstCx = target.left + target.width / 2;
    const dstCy = target.top + target.height / 2;

    const dx = srcCx - dstCx;
    const dy = srcCy - dstCy;
    const sx = Math.max(0.28, Math.min(0.85, src.width / target.width));
    const sy = Math.max(0.28, Math.min(0.85, src.height / target.height));

    this.sheetEl.animate(
      [
        {
          transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
          borderRadius: '38px',
          opacity: 0.72
        },
        {
          transform: 'translate3d(0, 0, 0) scale(1, 1)',
          borderRadius: '22px',
          opacity: 1
        }
      ],
      {
        duration: 620,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
        fill: 'both'
      }
    );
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

    // Gentle contraction microinteraction back into the monitor space
    this.sheetEl.animate(
      [
        { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
        { transform: 'translate3d(0, 24px, 0) scale(0.86)', opacity: 0 }
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'forwards'
      }
    );

    this.backdrop.classList.remove('is-open');
    this.backdrop.setAttribute('aria-hidden', 'true');

    window.setTimeout(() => {
      if (this.activeIdx < 0) {
        this.sheetEl.getAnimations().forEach((a) => a.cancel());
        this.sheetEl.innerHTML = '';
      }
    }, 340);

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
            <div class="sheet-eyebrow sheet-reveal" style="--d: 80ms">
              ${
                item.isWip
                  ? `<span class="sheet-wip-badge">${L === 'pt' ? 'EM PRODUÇÃO' : 'IN DEVELOPMENT'}</span>`
                  : `<span class="sheet-genre-label">${item.genre[L]}</span>`
              }
            </div>

            <h2 class="sheet-title sheet-reveal" style="--d: 130ms">${item.title}</h2>
            <p class="sheet-tagline sheet-reveal" style="--d: 170ms">${item.tagline[L]}</p>

            <!-- Editorial Project Specs Grid -->
            <div class="sheet-specs sheet-reveal" style="--d: 210ms">
              <div>
                <span class="spec-k">${L === 'pt' ? 'PAPEL' : 'ROLE'}</span>
                <span class="spec-v">${item.role[L]}</span>
              </div>
              <div>
                <span class="spec-k">${L === 'pt' ? 'PLATAFORMAS' : 'PLATFORMS'}</span>
                <span class="spec-v">${item.platforms}</span>
              </div>
              <div>
                <span class="spec-k">${L === 'pt' ? 'IDIOMAS' : 'LANGUAGES'}</span>
                <span class="spec-v">${item.languages[L]}</span>
              </div>
              <div>
                <span class="spec-k">${L === 'pt' ? 'STATUS' : 'STATUS'}</span>
                <span class="spec-v">${item.isWip ? (L === 'pt' ? 'Em desenvolvimento' : 'In development') : `${item.year}${item.price ? ` · ${item.price}` : ''}`}</span>
              </div>
            </div>

            <div class="sheet-section sheet-reveal" style="--d: 250ms">
              <span class="sheet-section-label">${L === 'pt' ? 'VISÃO GERAL' : 'OVERVIEW'}</span>
              <p class="sheet-desc">${item.summary[L]}</p>
            </div>

            ${
              item.uxHighlight
                ? `
              <div class="sheet-ux-card sheet-reveal" style="--d: 290ms">
                <span class="sheet-section-label">${L === 'pt' ? 'DESAFIO & SOLUÇÃO DE UX / UI' : 'UX / UI CHALLENGE & SOLUTION'}</span>
                <p>${item.uxHighlight[L]}</p>
              </div>
            `
                : ''
            }

            ${
              item.curiosities && item.curiosities[L].length > 0
                ? `
              <div class="sheet-facts sheet-reveal" style="--d: 330ms">
                <span class="sheet-section-label">${L === 'pt' ? 'BASTIDORES & DETALHES' : 'HIGHLIGHTS & CRAFT'}</span>
                <ul>
                  ${item.curiosities[L].map((c) => `<li>${c}</li>`).join('')}
                </ul>
              </div>
            `
                : ''
            }

            <div class="sheet-actions-row sheet-reveal" style="--d: 360ms">
              ${
                item.itchUrl
                  ? `<a href="${item.itchUrl}" target="_blank" rel="noopener noreferrer" class="sheet-primary-cta" title="Jogar / Ver no itch.io">
                      <span class="btn-prism-text">${L === 'pt' ? 'VER NO ITCH.IO' : 'VIEW ON ITCH.IO'}</span>
                      <span class="btn-arrow-slot" aria-hidden="true">
                        <svg class="arrow-a" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                        <svg class="arrow-b" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                      </span>
                    </a>`
                  : ''
              }
              ${
                item.githubUrl
                  ? `<a href="${item.githubUrl}" target="_blank" rel="noopener noreferrer" class="sheet-pill-link" title="Repositório GitHub">
                      <span class="btn-prism-text">GITHUB</span>
                      <span class="btn-arrow-slot" aria-hidden="true">
                        <svg class="arrow-a" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
                        <svg class="arrow-b" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
                      </span>
                    </a>`
                  : ''
              }
              ${
                item.trailerYoutubeId
                  ? `<a href="https://www.youtube.com/watch?v=${item.trailerYoutubeId}" target="_blank" rel="noopener noreferrer" class="sheet-pill-link" title="Assistir no YouTube">
                      <span class="btn-prism-text">YOUTUBE</span>
                      <span class="btn-arrow-slot" aria-hidden="true">
                        <svg class="arrow-a" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
                        <svg class="arrow-b" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
                      </span>
                    </a>`
                  : ''
              }
              ${item.tags.slice(0, 3).map((t) => `<span class="sheet-pill">${t}</span>`).join('')}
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
            <figure class="sheet-figure sheet-reveal" style="--d: 180ms">
              <div class="sheet-media-block sheet-video-block">
                <iframe
                  src="https://www.youtube-nocookie.com/embed/${item.trailerYoutubeId}?rel=0&modestbranding=1"
                  title="${item.title} — Official Trailer"
                  loading="lazy"
                  referrerpolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowfullscreen
                ></iframe>
                <span class="sheet-gif-tag">${L === 'pt' ? 'TRAILER OFICIAL' : 'OFFICIAL TRAILER'}</span>
              </div>
              <figcaption class="sheet-caption">00 · ${L === 'pt' ? 'Trailer oficial de lançamento (YouTube)' : 'Official launch trailer (YouTube)'}</figcaption>
            </figure>
          `
              : ''
          }
          ${item.media
            .map(
              (m, idx) => `
            <figure class="sheet-figure sheet-reveal" style="--d: ${220 + idx * 55}ms">
              <div class="sheet-media-block">
                <img src="${m.src}" alt="${m.alt}" loading="lazy" />
                ${m.isGif ? '<span class="sheet-gif-tag">GAMEPLAY</span>' : ''}
              </div>
              <figcaption class="sheet-caption">${String(idx + 1).padStart(2, '0')} · ${m.caption[L]}</figcaption>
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

    attachMagnetic(this.sheetEl);
  }
}
