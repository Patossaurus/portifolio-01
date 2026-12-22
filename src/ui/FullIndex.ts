import { soundEngine } from '../audio/SoundEngine';

export interface FullIndexEntry {
  id: string;
  label: string;
  previewImage: string;
  accent: string;
  externalUrl?: string;
}

/**
 * Exact Jesper Landberg `/full` centered typographic cloud:
 * Wrapped project titles separated by middots (`·`), with a centered rounded-20
 * CRT thumbnail preview emerging smoothly behind the typography on hover.
 */
export class FullIndex {
  private root: HTMLElement;
  private cloudEl: HTMLElement;
  private previewWrap: HTMLElement;
  private previewImg: HTMLImageElement;
  private entries: FullIndexEntry[];
  private onSelect: (entry: FullIndexEntry) => void;

  constructor(entries: FullIndexEntry[], onSelect: (entry: FullIndexEntry) => void) {
    this.entries = entries;
    this.onSelect = onSelect;
    this.root = document.getElementById('full-index-view')!;
    this.cloudEl = document.getElementById('full-index-cloud')!;
    this.previewWrap = document.getElementById('full-preview-wrap')!;
    this.previewImg = document.getElementById('full-preview-img') as HTMLImageElement;

    this.render();
  }

  public setActive(active: boolean): void {
    this.root.classList.toggle('is-active', active);
    this.root.setAttribute('aria-hidden', String(!active));
    if (!active) {
      this.clearHover();
    }
  }

  private clearHover(): void {
    this.previewWrap.classList.remove('is-visible');
    this.cloudEl.classList.remove('has-hover');
    this.cloudEl.querySelectorAll('.full-item.is-hovered').forEach((el) => el.classList.remove('is-hovered'));
  }

  private render(): void {
    this.cloudEl.innerHTML = this.entries
      .map(
        (entry, idx) => `
        <button class="full-item" data-id="${entry.id}" style="--item-accent: ${entry.accent}">
          ${entry.label}
        </button>${idx < this.entries.length - 1 ? '<span class="full-dot" aria-hidden="true">·</span>' : ''}
      `
      )
      .join('');

    this.cloudEl.querySelectorAll<HTMLButtonElement>('.full-item').forEach((btn) => {
      const entry = this.entries.find((e) => e.id === btn.dataset.id)!;

      btn.addEventListener('mouseenter', () => {
        soundEngine.playHover();
        this.cloudEl.classList.add('has-hover');
        this.cloudEl.querySelectorAll('.full-item.is-hovered').forEach((el) => el.classList.remove('is-hovered'));
        btn.classList.add('is-hovered');

        // Position subtle floating CRT preview directly behind hovered project name
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        this.previewWrap.style.left = `${cx}px`;
        this.previewWrap.style.top = `${cy}px`;
        this.previewImg.src = entry.previewImage;
        this.previewImg.alt = entry.label;
        this.previewWrap.classList.add('is-visible');
      });

      btn.addEventListener('mouseleave', () => {
        this.clearHover();
      });

      btn.addEventListener('click', () => {
        soundEngine.playClick();
        this.onSelect(entry);
      });
    });
  }
}
