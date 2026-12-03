// Photo mode (M4 slice 6; panel as specified in T-041): hides the HUD and shows a small bar with an
// exposure slider, a "hide the Custodian" switch, Take picture and Close. Dragging the picture turns
// the camera; the wheel or a two-finger pinch zooms. The game freezes the world and moves the camera.
import { PHOTO_TEXT } from '../data/photo';

const two = (n: number) => String(n).padStart(2, '0');

/** corebound-YYYY-MM-DD-HHMM.png, in local time. */
export function photoName(d: Date): string {
  return `corebound-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}.png`;
}

export class PhotoMode {
  onExposure: (value: number) => void = () => {};
  onHidePlayer: (hidden: boolean) => void = () => {};
  /** Drag on the picture, in pixels. */
  onLook: (dx: number, dy: number) => void = () => {};
  /** Positive moves the camera away. */
  onZoom: (steps: number) => void = () => {};
  onClose: () => void = () => {};

  private bar: HTMLElement | null = null;
  private flash: HTMLElement | null = null;
  private open_ = false;
  private wanted = false;
  private pointers = new Map<number, { x: number; y: number }>();

  /** `surface` is what you drag on to turn the camera (the game's picture). */
  constructor(private surface?: HTMLElement) {}

  get isOpen() { return this.open_; }

  open() {
    this.build();
    this.open_ = true;
    this.wanted = false;
    this.pointers.clear();
    const exposure = this.bar!.querySelector<HTMLInputElement>('#photo-exposure')!;
    exposure.value = '0';
    this.bar!.querySelector<HTMLInputElement>('#photo-hide')!.checked = false;
    this.bar!.classList.remove('hidden');
    document.body.classList.add('photo-mode');
  }

  close() {
    if (!this.open_) return;
    this.open_ = false;
    this.wanted = false;
    this.pointers.clear();
    this.bar!.classList.add('hidden');
    document.body.classList.remove('photo-mode');
  }

  /** True once after Take picture: the game then calls capture() straight after drawing a frame. */
  takeRequested(): boolean {
    const w = this.wanted;
    this.wanted = false;
    return w;
  }

  /** Saves the canvas as a PNG download and returns its name. Call in the same task as the draw. The bar is
   *  ordinary page content, so it is never part of the canvas. */
  capture(canvas: HTMLCanvasElement, filename = photoName(new Date())): Promise<string> {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) { reject(new Error('The picture could not be made')); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
        this.blink();
        resolve(filename);
      }, 'image/png');
    });
  }

  private blink() {
    const f = this.flash;
    if (!f) return;
    f.classList.remove('go');
    void f.offsetWidth;          // restart the fade
    f.classList.add('go');
  }

  private build() {
    if (this.bar) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="photo-bar" class="hidden" role="toolbar" aria-label="${PHOTO_TEXT.title}">
        <label>${PHOTO_TEXT.exposure}<input type="range" id="photo-exposure" min="-1" max="1" step="0.1" value="0"></label>
        <label class="check"><input type="checkbox" id="photo-hide">${PHOTO_TEXT.hide}</label>
        <button class="btn small" id="photo-take">${PHOTO_TEXT.take}</button>
        <button class="btn small" id="photo-close">${PHOTO_TEXT.close}</button>
        <div class="note">${document.body.classList.contains('touch') ? PHOTO_TEXT.helpTouch : PHOTO_TEXT.help}</div>
      </div>
      <div id="photo-flash" aria-hidden="true"></div>`);
    this.bar = document.getElementById('photo-bar')!;
    this.flash = document.getElementById('photo-flash')!;
    const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
    $<HTMLInputElement>('photo-exposure').oninput = (e) => this.onExposure(Number((e.target as HTMLInputElement).value));
    $<HTMLInputElement>('photo-hide').onchange = (e) => this.onHidePlayer((e.target as HTMLInputElement).checked);
    // Focus is dropped so that Space or Enter never presses a button twice by accident.
    $<HTMLButtonElement>('photo-take').onclick = (e) => { this.wanted = true; (e.currentTarget as HTMLElement).blur(); };
    $<HTMLButtonElement>('photo-close').onclick = (e) => { (e.currentTarget as HTMLElement).blur(); this.onClose(); };
    this.listen();
  }

  private listen() {
    const s = this.surface;
    if (!s) return;
    s.addEventListener('pointerdown', (e) => {
      if (!this.open_) return;
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      s.setPointerCapture?.(e.pointerId);
    });
    s.addEventListener('pointermove', (e) => {
      const p = this.pointers.get(e.pointerId);
      if (!this.open_ || !p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (this.pointers.size === 1) this.onLook(dx, dy);
      else {
        const other = [...this.pointers].find(([id]) => id !== e.pointerId)![1];
        const before = Math.hypot(p.x - other.x, p.y - other.y);
        this.onZoom((before - Math.hypot(e.clientX - other.x, e.clientY - other.y)) / 40);
      }
      p.x = e.clientX; p.y = e.clientY;
    });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      s.addEventListener(ev, (e) => this.pointers.delete((e as PointerEvent).pointerId));
    }
  }
}
