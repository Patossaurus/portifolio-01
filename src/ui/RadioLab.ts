import { Lang, SOUNDTRACK_PACKS, SoundtrackPack } from '../data/projects';
import { soundEngine } from '../audio/SoundEngine';

/**
 * Interactive CRT Radio & Free Soundtrack Visualizer.
 * Lets visitors tune frequencies from Pedro's published games and watch
 * a live Web Audio API FFT spectrum oscilloscope.
 */
export class RadioLab {
  private listEl: HTMLElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private freqDisplay: HTMLElement;
  private activeId: string | null = null;
  private lang: Lang = 'pt';
  private phase = 0;

  constructor(listEl: HTMLElement, canvas: HTMLCanvasElement, freqDisplay: HTMLElement) {
    this.listEl = listEl;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.freqDisplay = freqDisplay;

    document.addEventListener('sfx-state-changed', () => {
      this.syncFromEngine();
    });

    this.render();
    this.drawLoop();
  }

  public syncFromEngine(): void {
    const active = soundEngine.getActiveStationId();
    this.activeId = active;
    if (active && soundEngine.isRadioPlaying()) {
      const pack = SOUNDTRACK_PACKS.find((p) => p.id === active);
      if (pack) {
        this.freqDisplay.textContent = `ON AIR · ${pack.freq} · ${pack.game.toUpperCase()}`;
      }
    } else {
      this.freqDisplay.textContent = 'STANDBY · 00.0 MHz';
    }
    this.render();
  }

  public setLang(lang: Lang): void {
    this.lang = lang;
    this.render();
  }

  private toggleStation(pack: SoundtrackPack): void {
    if (this.activeId === pack.id && soundEngine.isRadioPlaying()) {
      soundEngine.stopRadio();
      this.activeId = null;
      this.freqDisplay.textContent = 'STANDBY · 00.0 MHz';
      document.dispatchEvent(new CustomEvent('sfx-state-changed', { detail: { enabled: soundEngine.isEnabled() } }));
    } else {
      soundEngine.startRadio(pack.id, pack.baseHz, pack.chord);
      this.activeId = pack.id;
      this.freqDisplay.textContent = `ON AIR · ${pack.freq} · ${pack.game.toUpperCase()}`;
      document.dispatchEvent(new CustomEvent('sfx-state-changed', { detail: { enabled: true } }));
    }
    this.render();
  }

  private render(): void {
    const L = this.lang;
    this.listEl.innerHTML = SOUNDTRACK_PACKS.map((pack) => {
      const playing = this.activeId === pack.id && soundEngine.isRadioPlaying();
      return `
        <div class="radio-station ${playing ? 'is-playing' : ''}" data-station="${pack.id}">
          <div class="station-left">
            <button class="station-tune-btn magnetic" data-tune="${pack.id}" data-cursor="${playing ? 'STOP' : 'TUNE'}">
              <span class="tune-icon">${playing ? '■' : '▶'}</span>
              <span class="station-freq">${pack.freq}</span>
            </button>
            <div class="station-info">
              <h4>${pack.title}</h4>
              <p>${pack.vibe[L]}</p>
            </div>
          </div>
          <div class="station-right">
            <span class="station-tracks">${pack.tracks}</span>
            <a href="${pack.itchUrl}" target="_blank" rel="noopener noreferrer" class="station-dl" data-cursor="FREE WAV">
              ${L === 'pt' ? 'BAIXAR WAV' : 'GET WAV'} ↗
            </a>
          </div>
        </div>
      `;
    }).join('');

    this.listEl.querySelectorAll<HTMLButtonElement>('[data-tune]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pack = SOUNDTRACK_PACKS.find((p) => p.id === btn.dataset.tune);
        if (pack) {
          this.toggleStation(pack);
        }
      });
    });
  }

  private drawLoop = (): void => {
    requestAnimationFrame(this.drawLoop);

    const w = this.canvas.width;
    const h = this.canvas.height;
    const ctx = this.ctx;

    ctx.fillStyle = 'rgba(11, 9, 13, 0.35)';
    ctx.fillRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = 'rgba(60, 242, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const analyser = soundEngine.getAnalyser();
    const playing = soundEngine.isRadioPlaying();

    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = playing ? '#FFC83D' : '#3CF2B8';

    if (analyser && playing) {
      const data = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteTimeDomainData(data);
      const slice = w / data.length;
      for (let i = 0; i < data.length; i++) {
        const v = (data[i] - 128) / 128;
        const y = h / 2 + v * (h * 0.44);
        if (i === 0) ctx.moveTo(0, y);
        else ctx.lineTo(i * slice, y);
      }
    } else {
      this.phase += 0.035;
      for (let x = 0; x < w; x += 3) {
        const t = x / w;
        const env = Math.sin(t * Math.PI);
        const y =
          h / 2 +
          Math.sin(t * 14 + this.phase) * 7 * env +
          Math.sin(t * 29 - this.phase * 1.4) * 3.5 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  };
}
