import { Lang, ShippedProject, WorkbenchProject } from '../data/projects';
import { soundEngine } from '../audio/SoundEngine';
import { MEDIA_INFO } from '../data/mediaInfo';
import { ScreenRect } from '../webgl/CrtGalleryWorld';
import { attachMagnetic } from './magnetic';

export interface MediaFrame {
  src: string;
  alt: string;
  caption?: { pt: string; en: string };
  isGif?: boolean;
}

export interface SheetItem {
  id: string;
  title: string;
  year: string;
  isWip?: boolean;
  isStoryboard?: boolean;
  genre: { pt: string; en: string };
  tagline: { pt: string; en: string };
  summary: { pt: string; en: string };
  uxHighlight?: { pt: string; en: string };
  curiosities?: { pt: string[]; en: string[] };
  role: { pt: string; en: string };
  platforms: string;
  languages: { pt: string; en: string };
  price?: string;
  isEarly?: boolean;
  cardImage: string;
  tags: string[];
  media: MediaFrame[];
  trailerYoutubeId?: string;
  itchUrl?: string;
  soundtrackUrl?: string;
  demoUrl?: string;
  githubUrl?: string;
  accentColor: string;
  coverImage: string;
}

function captionFromSrc(src: string, title: string, idx: number, isGif?: boolean): { pt: string; en: string } {
  const f = src.toLowerCase();
  if (f.includes('farmageddon-cover')) return { pt: 'A logo: as tábuas da fazenda e a nave no lugar do O', en: 'The logo: planks from the farm, and the ship as the O' };
  if (f.includes('farmageddon-horde')) return { pt: 'De noite, eles atravessam o milharal', en: 'At night they come through the corn' };
  if (f.includes('farmageddon-rope')) return { pt: 'A corda enlaça a vaca antes que o feixe a leve', en: 'The rope catches the cow before the beam takes it' };
  if (f.includes('farmageddon-crew')) return { pt: 'Quatro pessoas, uma lanterna para cada', en: 'Four people, one lantern each' };
  if (f.includes('farmageddon-gate')) return { pt: 'A porteira e o sino que chama a noite', en: 'The gate, and the bell that calls the night' };
  if (f.includes('farmageddon-map')) return { pt: 'O mapa de papel: o que falta em cada área', en: 'The paper map: what is left in each area' };
  if (f.includes('farmageddon-bench')) return { pt: 'A bancada, onde a sucata vira peça de arma', en: 'The workbench, where scrap turns into weapon parts' };
  if (f.includes('farmageddon-watcher')) return { pt: 'O Vigia observa do pasto', en: 'The Watcher looks on from the pasture' };
  if (f.includes('farmageddon-corn')) return { pt: 'O milho maduro, que vira cartucho', en: 'Ripe corn, which becomes shells' };
  if (f.includes('farmageddon.webp')) return { pt: 'Laçar uma vaca no feixe', en: 'Roping a cow in the beam' };
  if (f.includes('farmageddon.jpg')) return { pt: 'Tela de título: o O fica em cima do feixe da cena', en: 'Title screen: the O sits above the beam in the scene' };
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
  if (f.includes('team-building')) return { pt: 'A foto do primeiro team building entre magos e zumbis', en: 'Group photo from the first wizard and zombie team building' };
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
  const isStoryboard = Boolean(p.caseBlocks && p.caseBlocks.length > 0);

  let media: MediaFrame[];
  if (p.caseBlocks && p.caseBlocks.length > 0) {
    media = p.caseBlocks.map((b, idx) => ({
      src: b.src,
      alt: `${title} — ${idx + 1}`,
      caption: b.caption,
      isGif: b.isGif
    }));
  } else {
    const rawList: { src: string; isGif?: boolean }[] = [{ src: p.coverImage }];
    if (p.secondaryImage) rawList.push({ src: p.secondaryImage });
    if (p.extraImages) p.extraImages.forEach((src) => rawList.push({ src }));
    if (p.gifPreview) rawList.push({ src: p.gifPreview, isGif: true });

    media = rawList.map((m, idx) => ({
      src: m.src,
      alt: `${title} — ${idx + 1}`,
      caption: captionFromSrc(m.src, title, idx, m.isGif),
      isGif: m.isGif
    }));
  }

  return {
    id: p.id,
    title,
    year: p.year,
    isWip: p.status === 'wip',
    isEarly: p.status === 'early',
    isStoryboard,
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
    soundtrackUrl: p.soundtrackUrl,
    demoUrl: p.demoUrl,
    githubUrl: p.githubUrl,
    accentColor: p.accentColor,
    coverImage: p.coverImage,
    cardImage: `./media/cards/${p.id}.webp`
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
    coverImage: w.coverImage,
    cardImage: `./media/cards/${w.id}.webp`
  };
}

/** src com tamanho reservado (a pagina nao pula) e versao leve para celular. */
function imgSource(src: string): string {
  const info = MEDIA_INFO[src];
  if (!info) return `src="${src}"`;
  const [w, h, hasMobile] = info;
  const set = hasMobile
    ? ` srcset="${src.replace(/\.\w+$/, '-m.webp')} 1200w, ${src} ${w}w" sizes="(max-width: 960px) 92vw, 56vw"`
    : '';
  return `src="${src}"${set} width="${w}" height="${h}"`;
}

function statusLine(item: SheetItem, L: Lang): string {
  const pt = L === 'pt';
  if (item.isWip) return pt ? 'Em desenvolvimento' : 'In development';
  const state = item.isEarly
    ? pt ? 'Disponível, em desenvolvimento' : 'Available, in development'
    : pt ? 'Disponível' : 'Available';
  return item.price ? `${state} · ${item.price}` : state;
}

function itchLabel(item: SheetItem, L: Lang): string {
  const pt = L === 'pt';
  if (item.isWip) return pt ? 'APOIAR COM US$ 1' : 'SUPPORT WITH $1';
  return pt ? 'COMPRAR NO ITCH.IO' : 'BUY ON ITCH.IO';
}

function availabilityNote(item: SheetItem, L: Lang): string {
  const pt = L === 'pt';
  let title = '';
  let text = '';
  if (item.isWip && item.itchUrl) {
    const wallpapers = item.id === 'farmageddon';
    title = pt ? 'O JOGO AINDA NÃO ESTÁ À VENDA' : 'THE GAME IS NOT FOR SALE YET';
    text = pt
      ? `O valor de US$ 1 no itch.io é opcional e serve só para apoiar o desenvolvimento. Ele não inclui o jogo. O download da página é apenas ${wallpapers ? 'um pacote de papéis de parede' : 'a trilha sonora'}, que é grátis.`
      : `The $1 on itch.io is optional and only supports development. It does not include the game. The download on that page is just ${wallpapers ? 'a wallpaper pack' : 'the soundtrack'}, which is free.`;
  } else if (item.isWip) {
    title = pt ? 'AINDA NÃO DISPONÍVEL' : 'NOT AVAILABLE YET';
    text = pt
      ? 'Este jogo está em desenvolvimento e ainda não dá para baixar nem comprar.'
      : 'This game is in development and cannot be downloaded or bought yet.';
  } else if (item.isEarly) {
    title = pt ? 'JÁ DÁ PARA JOGAR' : 'PLAYABLE NOW';
    text = pt
      ? 'O jogo está à venda e continua em desenvolvimento. Quem compra recebe as próximas versões de graça.'
      : 'The game is on sale and still in development. Buyers get every new version for free.';
  }
  if (!text) return '';
  return `
            <div class="sheet-availability sheet-reveal${item.isWip ? ' is-wip' : ''}" style="--d: 230ms">
              <span class="sheet-section-label">${title}</span>
              <p>${text}</p>
            </div>`;
}

function formatTitle(raw: string): string {
  if (raw === 'LAST STOP') return 'LAST STOP';
  return raw
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && ['to', 'vs', 'de', 'da', 'do', '&'].includes(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

/**
 * Full-Height Rounded Project Detail Sheet with:
 * - FLIP spatial screen-expansion microinteraction
 * - True infinite vertical looping media gallery on the right column
 * - Circular progress ring ("rosca") that fills 0% -> 100% and resets cleanly on each full lap
 */
export class ProjectSheet {
  private backdrop: HTMLElement;
  private sheetEl: HTMLElement;
  private items: SheetItem[];
  private activeIdx = -1;
  private lang: Lang = 'pt';
  private lastOrigin: ScreenRect | null = null;
  private onOpenChange: (open: boolean, idx: number) => void;

  // Infinite vertical media loop state
  private loopRafId = 0;
  private loopResizeObs: ResizeObserver | null = null;
  private cleanupLoopListeners: (() => void) | null = null;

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

  private teardownInfiniteLoop(): void {
    if (this.loopRafId) {
      cancelAnimationFrame(this.loopRafId);
      this.loopRafId = 0;
    }
    if (this.loopResizeObs) {
      this.loopResizeObs.disconnect();
      this.loopResizeObs = null;
    }
    if (this.cleanupLoopListeners) {
      this.cleanupLoopListeners();
      this.cleanupLoopListeners = null;
    }
  }

  public close(): void {
    if (this.activeIdx < 0) return;
    const prevIdx = this.activeIdx;
    this.activeIdx = -1;
    this.teardownInfiniteLoop();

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

  private buildMediaSetMarkup(item: SheetItem, isClone: boolean): string {
    const L = this.lang;
    const trailerBlock = item.trailerYoutubeId
      ? `
      <figure class="sheet-figure ${isClone ? '' : 'sheet-reveal'}" style="--d: 180ms">
        <div class="sheet-media-block sheet-video-block">
          ${
            isClone
              ? `<button type="button" class="sheet-trailer-poster" data-jump-trailer="1" aria-label="${L === 'pt' ? 'Assistir trailer' : 'Play trailer'}">
                   <img ${imgSource(item.coverImage)} alt="${item.title} — Trailer" loading="lazy" />
                   <span class="sheet-play-badge" aria-hidden="true">
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                   </span>
                 </button>`
              : `<iframe
                   src="https://www.youtube-nocookie.com/embed/${item.trailerYoutubeId}?rel=0&modestbranding=1"
                   title="${item.title} — Official Trailer"
                   loading="lazy"
                   referrerpolicy="strict-origin-when-cross-origin"
                   allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                   allowfullscreen
                 ></iframe>`
          }
          <span class="sheet-gif-tag">${L === 'pt' ? 'TRAILER OFICIAL' : 'OFFICIAL TRAILER'}</span>
        </div>
        <figcaption class="sheet-caption">00 · ${item.isWip ? 'Trailer (YouTube)' : L === 'pt' ? 'Trailer oficial de lançamento (YouTube)' : 'Official launch trailer (YouTube)'}</figcaption>
      </figure>
    `
      : '';

    if (item.isStoryboard) {
      const plates = item.media
        .map(
          (m, idx) => `
        <figure class="storyboard-plate">
          <img ${imgSource(m.src)} alt="${m.alt}" loading="${!isClone && idx < 2 ? 'eager' : 'lazy'}" decoding="async" />
          ${m.caption ? `<figcaption class="storyboard-note">${m.caption[L]}</figcaption>` : ''}
        </figure>
      `
        )
        .join('');

      return `${trailerBlock}<div class="storyboard-stack ${isClone ? '' : 'sheet-reveal'}" style="--d: 210ms">${plates}</div>`;
    }

    const frames = item.media
      .map(
        (m, idx) => `
      <figure class="sheet-figure ${isClone ? '' : 'sheet-reveal'}" style="--d: ${220 + idx * 55}ms">
        <div class="sheet-media-block">
          <img ${imgSource(m.src)} alt="${m.alt}" loading="${!isClone && idx < 2 ? 'eager' : 'lazy'}" decoding="async" />
          ${m.isGif ? '<span class="sheet-gif-tag">GAMEPLAY</span>' : ''}
        </div>
        ${m.caption ? `<figcaption class="sheet-caption">${String(idx + 1).padStart(2, '0')} · ${m.caption[L]}</figcaption>` : ''}
      </figure>
    `
      )
      .join('');

    return trailerBlock + frames;
  }

  private render(item: SheetItem): void {
    this.teardownInfiniteLoop();

    const L = this.lang;
    const ringRadius = 11;
    const circumference = 2 * Math.PI * ringRadius;
    const idxStr = String(this.activeIdx + 1).padStart(2, '0');
    const totStr = String(this.items.length).padStart(2, '0');

    this.sheetEl.innerHTML = `
      <button id="sheet-close-btn" class="sheet-close-btn" aria-label="Close">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>

      <div id="sheet-scroller" class="sheet-scroller">
        <!-- Celular: abre com uma faixa da capa, para a ficha nao comecar so com texto -->
        <div class="sheet-hero" data-id="${item.id}" aria-hidden="true">
          <img id="sheet-hero-img" src="${item.cardImage}" alt="" decoding="async" />
        </div>

        <aside class="sheet-left">
          <div id="sheet-left-top" class="sheet-left-top">
            <div class="sheet-eyebrow sheet-reveal" style="--d: 80ms">
              ${
                item.isWip
                  ? `<span class="sheet-wip-badge">${L === 'pt' ? 'EM DESENVOLVIMENTO' : 'IN DEVELOPMENT'}</span>`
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
                <span class="spec-v">${statusLine(item, L)}</span>
              </div>
            </div>

            ${availabilityNote(item, L)}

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
                item.demoUrl
                  ? `<a href="${item.demoUrl}" target="_blank" rel="noopener noreferrer" class="sheet-primary-cta" title="${L === 'pt' ? 'Jogar demo grátis' : 'Play the free demo'}">
                      <span class="btn-prism-text">${L === 'pt' ? 'DEMO GRÁTIS' : 'PLAY FREE DEMO'}</span>
                      <span class="btn-arrow-slot" aria-hidden="true">
                        <svg class="arrow-a" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                        <svg class="arrow-b" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                      </span>
                    </a>`
                  : ''
              }
              ${
                item.itchUrl
                  ? `<a href="${item.itchUrl}" target="_blank" rel="noopener noreferrer" class="${item.demoUrl ? 'sheet-pill-link' : 'sheet-primary-cta'}" title="${itchLabel(item, L)}">
                      <span class="btn-prism-text">${itchLabel(item, L)}</span>
                      <span class="btn-arrow-slot" aria-hidden="true">
                        <svg class="arrow-a" width="${item.demoUrl ? '11' : '13'}" height="${item.demoUrl ? '11' : '13'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                        <svg class="arrow-b" width="${item.demoUrl ? '11' : '13'}" height="${item.demoUrl ? '11' : '13'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M7 17L17 7M7 7h10v10"/></svg>
                      </span>
                    </a>`
                  : ''
              }
              ${
                item.soundtrackUrl
                  ? `<a href="${item.soundtrackUrl}" target="_blank" rel="noopener noreferrer" class="sheet-pill-link" title="${L === 'pt' ? 'Trilha sonora grátis no itch.io' : 'Free soundtrack on itch.io'}">
                      <span class="btn-prism-text">${L === 'pt' ? 'TRILHA GRÁTIS' : 'FREE SOUNDTRACK'}</span>
                      <span class="btn-arrow-slot" aria-hidden="true">
                        <svg class="arrow-a" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
                        <svg class="arrow-b" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17L17 7M7 7h10v10"/></svg>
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
            <button
              id="sheet-progress-btn"
              class="sheet-progress-btn"
              title="${L === 'pt' ? 'Voltar ao topo da galeria' : 'Reset gallery to top'}"
              aria-label="${L === 'pt' ? 'Progresso da galeria infinita' : 'Infinite gallery progress'}"
            >
              <svg width="30" height="30" viewBox="0 0 28 28">
                <circle cx="14" cy="14" r="${ringRadius}" fill="none" stroke="rgba(0,0,0,0.13)" stroke-width="2.1"/>
                <circle
                  id="sheet-progress-ring"
                  cx="14"
                  cy="14"
                  r="${ringRadius}"
                  fill="none"
                  stroke="#0a0a0a"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-dasharray="${circumference}"
                  stroke-dashoffset="${circumference}"
                  transform="rotate(-90 14 14)"
                />
              </svg>
            </button>

            <!-- High-Craft Tactile Project Switcher Capsule -->
            <div class="sheet-nav-capsule" role="group" aria-label="Project navigation">
              <button id="sheet-prev-inline" class="sheet-nav-btn sheet-nav-prev" aria-label="Previous project">
                <span class="nav-arrow-slot" aria-hidden="true">
                  <svg class="nav-arrow-a" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
                  <svg class="nav-arrow-b" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>
                </span>
              </button>
              <span class="sheet-counter"><strong>${idxStr}</strong><span>/</span>${totStr}</span>
              <button id="sheet-next-inline" class="sheet-nav-btn sheet-nav-next" aria-label="Next project">
                <span class="nav-arrow-slot" aria-hidden="true">
                  <svg class="nav-arrow-a" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                  <svg class="nav-arrow-b" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
                </span>
              </button>
            </div>
          </div>
        </aside>

        <!-- True Infinite Looping Media Gallery Column -->
        <div id="sheet-right-viewport" class="sheet-right-viewport">
          <div id="sheet-right-track" class="sheet-right-track">
            <div id="sheet-media-set-a" class="sheet-media-set">
              ${this.buildMediaSetMarkup(item, false)}
            </div>
            <div id="sheet-media-set-b" class="sheet-media-set sheet-media-clone" aria-hidden="true">
              ${this.buildMediaSetMarkup(item, true)}
            </div>
          </div>
        </div>

        <!-- Celular: no fim das imagens, segue para o proximo jogo sem voltar ao topo -->
        <button id="sheet-next-end" class="sheet-next-end">
          <span>${L === 'pt' ? 'PRÓXIMO JOGO' : 'NEXT GAME'}</span>
          <strong>${this.items[(this.activeIdx + 1) % this.items.length].title} →</strong>
        </button>
      </div>
    `;

    this.setupInfiniteRightGallery(circumference);

    document.getElementById('sheet-close-btn')?.addEventListener('click', () => this.close());
    document.getElementById('sheet-prev-inline')?.addEventListener('click', () => this.step(-1));
    document.getElementById('sheet-next-inline')?.addEventListener('click', () => this.step(1));

    document.getElementById('sheet-next-end')?.addEventListener('click', () => this.step(1));

    attachMagnetic(this.sheetEl);
  }

  private setupInfiniteRightGallery(circumference: number): void {
    const scroller = document.getElementById('sheet-scroller');
    const leftTop = document.getElementById('sheet-left-top');
    const viewport = document.getElementById('sheet-right-viewport');
    const track = document.getElementById('sheet-right-track');
    const setA = document.getElementById('sheet-media-set-a');
    const ring = document.getElementById('sheet-progress-ring') as SVGCircleElement | null;
    const progressBtn = document.getElementById('sheet-progress-btn');

    if (!scroller || !viewport || !track || !setA) return;

    const isMobileStack = () => window.matchMedia('(max-width: 960px)').matches;

    let targetY = 0;
    let currentY = 0;
    let loopHeight = 0;
    let touchLastY = 0;
    let isTouching = false;

    const measureLoopHeight = () => {
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.rowGap || style.gap || '34') || 34;
      loopHeight = Math.max(1, setA.offsetHeight + gap);
    };

    measureLoopHeight();
    this.loopResizeObs = new ResizeObserver(measureLoopHeight);
    this.loopResizeObs.observe(setA);

    const leftCol = scroller.querySelector<HTMLElement>('.sheet-left');

    const onWheel = (e: WheelEvent) => {
      if (isMobileStack()) return;

      // Independent column scrolling:
      // Wheel over the left description column scrolls the description natively;
      // wheel over the right gallery column drives the infinite vertical media loop!
      const target = e.target as HTMLElement | null;
      if (leftCol && leftTop && target && leftCol.contains(target)) {
        const maxLeft = leftTop.scrollHeight - leftTop.clientHeight;
        if (maxLeft > 4) {
          // If pointer is over the footer/padding of .sheet-left (outside leftTop), forward smoothly to leftTop
          if (!leftTop.contains(target)) {
            e.preventDefault();
            leftTop.scrollTop += e.deltaY;
          }
          return;
        }
      }

      e.preventDefault();
      targetY += e.deltaY * 1.05;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isMobileStack() || e.touches.length !== 1) return;
      isTouching = true;
      touchLastY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isTouching || isMobileStack() || e.touches.length !== 1) return;
      const dy = touchLastY - e.touches[0].clientY;
      touchLastY = e.touches[0].clientY;
      targetY += dy * 1.2;
    };

    const onTouchEnd = () => {
      isTouching = false;
    };

    // Clicking the progress ring ("botão da rosca") smoothly resets the infinite lap back to 0%
    const onProgressClick = () => {
      soundEngine.playClick();
      if (isMobileStack()) {
        scroller.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (loopHeight > 0) {
        const lapStart = Math.round(currentY / loopHeight) * loopHeight;
        targetY = lapStart;
      }
    };

    // Clicking cloned trailer poster smoothly loops straight back to the interactive trailer iframe at 00
    const onPosterClick = (e: Event) => {
      const btn = (e.target as HTMLElement | null)?.closest('[data-jump-trailer]');
      if (!btn || loopHeight <= 0) return;
      soundEngine.playClick();
      const nearestLap = Math.round(currentY / loopHeight) * loopHeight;
      targetY = nearestLap;
    };

    scroller.addEventListener('wheel', onWheel, { passive: false });
    viewport.addEventListener('touchstart', onTouchStart, { passive: true });
    viewport.addEventListener('touchmove', onTouchMove, { passive: true });
    viewport.addEventListener('touchend', onTouchEnd, { passive: true });
    progressBtn?.addEventListener('click', onProgressClick);
    track.addEventListener('click', onPosterClick);

    const heroImg = document.getElementById('sheet-hero-img');
    const calmMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onMobileScroll = () => {
      if (!isMobileStack()) return;
      // Capa sobe um pouco mais devagar que o texto
      if (heroImg && !calmMotion && scroller.scrollTop < 420) {
        heroImg.style.transform = `translate3d(0, ${(scroller.scrollTop * 0.28).toFixed(1)}px, 0)`;
      }
      if (!ring) return;
      const maxS = scroller.scrollHeight - scroller.clientHeight;
      const p = maxS > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / maxS)) : 0;
      ring.style.strokeDashoffset = String(circumference * (1 - p));
    };
    scroller.addEventListener('scroll', onMobileScroll, { passive: true });

    this.cleanupLoopListeners = () => {
      scroller.removeEventListener('wheel', onWheel);
      viewport.removeEventListener('touchstart', onTouchStart);
      viewport.removeEventListener('touchmove', onTouchMove);
      viewport.removeEventListener('touchend', onTouchEnd);
      progressBtn?.removeEventListener('click', onProgressClick);
      track.removeEventListener('click', onPosterClick);
      scroller.removeEventListener('scroll', onMobileScroll);
    };

    const tick = () => {
      this.loopRafId = requestAnimationFrame(tick);

      if (isMobileStack()) {
        track.style.transform = '';
        return;
      }

      if (loopHeight <= 1) {
        measureLoopHeight();
      }

      // Smooth buttery inertia
      currentY += (targetY - currentY) * 0.12;
      if (Math.abs(targetY - currentY) < 0.05) {
        currentY = targetY;
      }

      // Seamless positive modulo wrap: full lap resets wrappedY & progress ring cleanly back to 0!
      const wrappedY = ((currentY % loopHeight) + loopHeight) % loopHeight;
      track.style.transform = `translate3d(0, ${-wrappedY.toFixed(2)}px, 0)`;

      if (ring && loopHeight > 1) {
        const progress = wrappedY / loopHeight; // [0, 1) — resets seamlessly to 0 on every full lap!
        ring.style.strokeDashoffset = String(circumference * (1 - progress));
      }
    };

    this.loopRafId = requestAnimationFrame(tick);
  }
}
