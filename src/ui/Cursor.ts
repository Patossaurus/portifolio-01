import { soundEngine } from '../audio/SoundEngine';

/**
 * Awwwards-grade magnetic kinetic cursor with outer precision reticle,
 * smooth velocity interpolation, contextual HUD labels, and magnetic buttons.
 */
export class KineticCursor {
  private dot: HTMLElement;
  private ring: HTMLElement;
  private labelEl: HTMLElement;

  private mouseX = -100;
  private mouseY = -100;
  private ringX = -100;
  private ringY = -100;
  private ringScale = 1;
  private ringScaleTarget = 1;
  private isTouch = false;
  private overrideLabel: string | null = null;

  constructor() {
    this.isTouch = window.matchMedia('(pointer: coarse)').matches;

    this.dot = document.createElement('div');
    this.dot.className = 'cursor-dot';

    this.ring = document.createElement('div');
    this.ring.className = 'cursor-ring';

    this.labelEl = document.createElement('span');
    this.labelEl.className = 'cursor-label';
    this.ring.appendChild(this.labelEl);

    if (!this.isTouch) {
      document.body.appendChild(this.dot);
      document.body.appendChild(this.ring);
      document.body.classList.add('has-custom-cursor');
      this.bindEvents();
      this.loop();
    }
  }

  public setOverrideLabel(label: string | null): void {
    this.overrideLabel = label;
    if (label) {
      this.ring.classList.add('is-labeled', 'is-duck');
      this.dot.classList.add('is-hidden');
      this.labelEl.textContent = label;
    } else {
      this.ring.classList.remove('is-duck');
      if (!this.ring.dataset.hoverLabel) {
        this.ring.classList.remove('is-labeled');
        this.dot.classList.remove('is-hidden');
        this.labelEl.textContent = '';
      } else {
        this.labelEl.textContent = this.ring.dataset.hoverLabel;
      }
    }
  }

  public refreshInteractiveTargets(): void {
    if (this.isTouch) return;

    document.querySelectorAll<HTMLElement>('[data-cursor]').forEach((el) => {
      if (el.dataset.cursorBound) return;
      el.dataset.cursorBound = '1';

      // Only visual surfaces (game cards, hero reel & duck pond) get the centered solid pill;
      // buttons & links keep a clean hollow ring so their own text is never obscured.
      const usePill =
        el.classList.contains('project-card') ||
        el.classList.contains('reel-stage') ||
        el.classList.contains('duck-pond');

      el.addEventListener('mouseenter', () => {
        const text = el.dataset.cursor || '';
        this.ring.classList.add('is-active');
        if (usePill && text) {
          this.ring.dataset.hoverLabel = text;
          if (!this.overrideLabel) {
            this.ring.classList.add('is-labeled');
            this.dot.classList.add('is-hidden');
            this.labelEl.textContent = text;
          }
        } else {
          this.dot.classList.add('is-hidden');
        }
        soundEngine.playHover();
      });

      el.addEventListener('mouseleave', () => {
        this.clearHoverLabel();
      });
    });

    // Magnetic attraction for key buttons & links
    document.querySelectorAll<HTMLElement>('.magnetic').forEach((el) => {
      if (el.dataset.magBound) return;
      el.dataset.magBound = '1';

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        const strength = Number(el.dataset.magneticStrength || 0.28);
        el.style.transform = `translate3d(${relX * strength}px, ${relY * strength}px, 0)`;
      });

      el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  private clearHoverLabel(): void {
    this.ring.classList.remove('is-active');
    delete this.ring.dataset.hoverLabel;
    if (!this.overrideLabel) {
      this.ring.classList.remove('is-labeled');
      this.dot.classList.remove('is-hidden');
      this.labelEl.textContent = '';
    }
  }

  private bindEvents(): void {
    window.addEventListener('pointermove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      this.dot.style.transform = `translate3d(${this.mouseX}px, ${this.mouseY}px, 0)`;
    });

    // Clear stale hover badges when scrolling away without moving the pointer
    window.addEventListener(
      'scroll',
      () => {
        if (this.mouseX < 0 || this.mouseY < 0) return;
        const under = document.elementFromPoint(this.mouseX, this.mouseY) as HTMLElement | null;
        if (!under || !under.closest('[data-cursor]')) {
          this.clearHoverLabel();
        }
      },
      { passive: true }
    );

    window.addEventListener('pointerdown', () => {
      this.ringScaleTarget = 0.86;
    });

    window.addEventListener('pointerup', () => {
      this.ringScaleTarget = 1;
    });

    document.addEventListener('mouseleave', () => {
      this.dot.style.opacity = '0';
      this.ring.style.opacity = '0';
      this.clearHoverLabel();
    });

    document.addEventListener('mouseenter', () => {
      this.dot.style.opacity = '1';
      this.ring.style.opacity = '1';
    });
  }

  private loop = (): void => {
    this.ringX += (this.mouseX - this.ringX) * 0.16;
    this.ringY += (this.mouseY - this.ringY) * 0.16;
    this.ringScale += (this.ringScaleTarget - this.ringScale) * 0.24;
    this.ring.style.transform = `translate3d(${this.ringX}px, ${this.ringY}px, 0) scale(${this.ringScale.toFixed(3)})`;
    requestAnimationFrame(this.loop);
  };
}
