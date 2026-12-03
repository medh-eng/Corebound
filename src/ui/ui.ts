// Menus and heads-up display (plain DOM over the 3D canvas).
import { assetUrl } from '../render/assets';
import { sharedSound } from '../audio/sound';
import { CREDITS } from '../data/credits';
import { LAUNCH_TEXT } from '../data/launch';
import { CODEX, type CodexKind } from '../data/codex';
import { ITEMS, RECIPES, type ItemId, type Recipe } from '../data/items';
import { RESEARCH, type ResearchNode } from '../data/research';
import type { Slot } from '../systems/inventory';
import { TIPS } from '../data/tips';
import { forTouch, PHONE_HELP } from '../data/controls';

/** Keyboard words become on-screen button names on phones and tablets. */
const T = (text: string) => forTouch(text, document.body.classList.contains('touch'));

/** Pictures behind the loading screen (the Commander's art), one chosen at random. */
const LOADING_ART = ['key_art', 'crash_site', 'system_overview'];
import type { StoryLog } from '../data/logs';
import { DIFFICULTY, DIFFICULTY_IDS, DIFFICULTY_LABEL, asDifficulty, type DifficultyId } from '../data/difficulty';
import { PHOTO_TEXT } from '../data/photo';

const difficultyOptions = DIFFICULTY_IDS.map((id) => `<option value="${id}">${DIFFICULTY[id].name}</option>`).join('');

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

type GraphicsQuality = 'phone' | 'low' | 'high';

/** Testing overrides take precedence over a saved preference and the device default. */
export function chooseQuality(url: string | null, saved: string | null, touch: boolean): GraphicsQuality {
  for (const value of [url, saved]) {
    if (value === 'phone' || value === 'low' || value === 'high') return value;
  }
  return touch ? 'phone' : 'high';
}

export function readQuality(url: string | null, touch: boolean): GraphicsQuality {
  let saved: string | null = null;
  try { saved = window.localStorage.getItem('corebound.quality'); } catch { /* Use the device default when storage is unavailable. */ }
  return chooseQuality(url, saved, touch);
}

const KEYS: [string, string][] = [
  ['W A S D', 'Walk'],
  ['Mouse', 'Look around'],
  ['P', 'Photo mode'],
  ['Left mouse (hold)', 'Mining laser'],
  ['Shift', 'Run'],
  ['Space', 'Jump · hold in the air for jetpack'],
  ['Tab', 'Backpack and crafting'],
  ['B', 'Build menu (click to place, R to turn)'],
  ['C', 'Lay a conveyor belt between two machines'],
  ['E', 'Use a machine (load it, collect, research)'],
  ['X', 'Pick up a machine'],
  ['Q', 'Breathe an O₂ canister'],
  ['M', 'Planet view'],
  ['Right mouse (hold)', 'Scanner: learn what something is'],
  ['J', 'Codex: everything you have scanned'],
  ['G', 'Dance (press again for another)'],
  ['N (hold)', 'Speed up time'],
  ['F3', 'Performance info'],
  ['Esc', 'Pause'],
];

export interface Goal { key: string; text: string; done?: boolean; mystery?: boolean; chapter?: boolean }

export class UI {
  private logFrame = 0;
  private logText = '';
  private logReaction = '';
  private logOpener: HTMLElement | null = null;
  private logMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  private loadingTipTimer = 0;
  private helpTimer = 0;
  onCraft: (r: Recipe) => void = () => {};
  onPlace: (id: ItemId) => void = () => {};
  onBuild: (id: ItemId) => void = () => {};
  onResearch: (id: string) => void = () => {};
  onResearchLoad: () => void = () => {};
  onLog: (id: string) => void = () => {};
  private sarathiTimer = 0;
  private sarathiRequest = 0;
  private codexFilter: CodexKind | 'all' | 'logs' = 'all';
  private codexSelected: string | null = null;
  private codexUnlocked = new Set<string>();
  private codexNew = new Set<string>();
  private foundLogs: StoryLog[] = [];
  private logSelected: string | null = null;
  private newLogs = new Set<string>();
  private logTotal: number | undefined;

  constructor() {
    document.body.insertAdjacentHTML('beforeend', `
      <div id="loading" style="background-image:url('${assetUrl(`ui/${LOADING_ART[Math.floor(Math.random() * LOADING_ART.length)]}.webp`)}')">
        <div class="box"><img alt="Corebound" src="${assetUrl('ui/logo.webp')}"><div class="msg">Preparing Jivagraha</div><div class="bar"><i></i></div><div class="tip"></div></div>
      </div>
      <div id="title" class="hidden">
        <div class="top"><img alt="Corebound" src="${assetUrl('ui/logo.webp')}"><div class="tag">Build · Automate · Survive · Preserve</div></div>
        <div class="bottom"><div class="btns"><button class="btn" id="continue">Continue</button><button class="btn" id="begin">New game</button><button class="btn" id="title-credits">${CREDITS.button}</button></div>
        <div class="difficulty"><label for="title-difficulty">${DIFFICULTY_LABEL}</label><select id="title-difficulty" aria-describedby="title-difficulty-note">${difficultyOptions}</select><div class="note" id="title-difficulty-note"></div></div>
        <div class="note">Chapter 1 · Jivagraha · dig, build and breathe on a living world</div></div>
      </div>
      <div id="pause" class="hidden"><div class="card">
        <h2>Paused</h2>
        <div class="menu-btns"><button class="btn" id="resume">Resume</button><button class="btn small" id="save">Save game</button><button class="btn small" id="load">Load last save</button><button class="btn small" id="photo">${PHOTO_TEXT.title}</button><button class="btn small" id="home">Main menu</button><button class="btn small" id="pause-credits">${CREDITS.button}</button></div>
        <div id="saved-note" class="note"></div>
        <h3>Settings</h3>
        <label class="slider"><span>${DIFFICULTY_LABEL}</span><select id="difficulty" aria-describedby="difficulty-note">${difficultyOptions}</select></label>
        <div class="slider-note" id="difficulty-note"></div>
        <label class="slider"><span>Music</span><input type="range" id="vol-music" min="0" max="1" step="0.05"></label>
        <label class="slider"><span>Sound effects</span><input type="range" id="vol-sfx" min="0" max="1" step="0.05"></label>
        <label class="slider"><span>SARATHI's voice</span><input type="range" id="vol-voice" min="0" max="1" step="0.05"></label>
        <label class="slider"><span>Master volume</span><input type="range" id="vol-master" min="0" max="1" step="0.05"></label>
        <label class="slider"><span>Mouse sensitivity</span><input type="range" id="sens" min="0.0008" max="0.005" step="0.0002"></label>
        <label class="slider"><span>Shadows</span><select id="shadows"><option value="2">High</option><option value="1">Low</option><option value="0">Off</option></select></label>
        <label class="slider"><span>Text size</span><select id="text-size"><option value="1">Normal</option><option value="1.15">Large</option><option value="1.3">Larger</option></select></label>
        <div class="slider graphics-setting"><label for="graphics">Graphics</label><div class="graphics-choice">
          <select id="graphics" aria-describedby="graphics-note"><option value="phone">Phone</option><option value="low">Low</option><option value="high">High</option></select>
          <span id="graphics-note" class="note hidden" role="status">Applies after restart</span>
          <button class="btn small hidden" id="graphics-restart">Restart now</button>
        </div></div>
        <details><summary>Controls</summary><div class="controls"></div></details>
      </div></div>
      <div id="credits" class="hidden" role="dialog" aria-modal="true" aria-label="${CREDITS.button}"><div class="card">
        <img alt="${CREDITS.logoAlt}" src="${assetUrl('ui/logo.webp')}">
        <p>${CREDITS.title}</p><h2>${CREDITS.author}</h2>
        ${CREDITS.lines.map((line) => `<p>${line}</p>`).join('')}
        <button class="btn" id="credits-close">${CREDITS.close}</button>
      </div></div>
      <div id="fade"></div>
      <div id="endcard" class="hidden" role="dialog" aria-modal="true" aria-label="${LAUNCH_TEXT.endTitle}"><div class="card">
        <img alt="${CREDITS.logoAlt}" src="${assetUrl('ui/logo.webp')}">
        <h2>${LAUNCH_TEXT.endTitle}</h2><p>${LAUNCH_TEXT.endBody}</p>
        <div class="btns"><button class="btn" id="end-keep">${LAUNCH_TEXT.keep}</button><button class="btn small" id="end-credits">${LAUNCH_TEXT.credits}</button></div>
      </div></div>
      <div id="pack" class="hidden"><div class="card">
        <h2>Backpack</h2><div class="slots"></div><div class="note" id="pack-note">8 slots. Anything you need in bulk, you will automate later.</div>
        <h3>Craft</h3><div class="recipes"></div>
        <div class="note">Tab to close · click a machine in your backpack to place it</div>
      </div></div>
      <div id="build" class="hidden"><div class="card">
        <h2>Build</h2><div class="builds"></div>
        <div class="note">Click to place (crafts it first if you have the parts) · B or Esc to close</div>
      </div></div>
      <div id="research" class="hidden"><div class="card">
        <h2>Research</h2><div class="current"></div><div class="nodes"></div>
        <div class="note">E or Esc to close · the station needs power while it works</div>
      </div></div>
      <div id="codex" class="hidden"><div class="card">
        <h2>Codex</h2>
        <div class="codex-filters" role="group" aria-label="Filter Codex">
          <button class="btn small" data-kind="all" aria-pressed="true">All</button>
          <button class="btn small" data-kind="flora" aria-pressed="false">Flora</button>
          <button class="btn small" data-kind="fauna" aria-pressed="false">Fauna</button>
          <button class="btn small" data-kind="mineral" aria-pressed="false">Minerals</button>
          <button class="btn small" data-kind="machine" aria-pressed="false">Machines</button>
          <button class="btn small" data-kind="world" aria-pressed="false">Worlds</button>
          <button class="btn small" data-kind="logs" aria-pressed="false">Logs</button>
        </div>
        <div class="codex-columns"><nav class="codex-list" aria-label="Discovered entries"></nav><article class="codex-entry" aria-live="polite"></article></div>
        <div class="note codex-count"></div>
      </div></div>
      <div id="log" class="hidden" role="dialog" aria-modal="true" aria-labelledby="log-title" aria-describedby="log-speaker log-transcript">
        <div class="card" tabindex="-1">
          <canvas id="log-holo" aria-hidden="true"></canvas>
          <div id="log-speaker"></div>
          <h2 id="log-title"></h2>
          <div class="log-reading">
            <p id="log-text" aria-hidden="true"></p>
            <p id="log-transcript" class="log-accessible"></p>
            <p id="log-reaction" class="hidden" aria-live="polite"></p>
          </div>
          <button class="btn small" id="log-close">Close (E)</button>
        </div>
      </div>
      <div id="hud" class="hidden">
        <div id="vitals" class="panel">
          <div class="row"><span class="label">Oxygen</span><span class="meter" id="o2"><i style="width:100%"></i></span></div>
          <div class="row"><span class="label">Suit</span><span class="meter" id="power"><i style="width:100%"></i></span></div>
          <div class="row"><span class="label">Shelter</span><span class="meter" id="air"><i style="width:0%"></i></span></div>
          <div class="row small"><span id="clock">06:00</span><span id="grid"></span></div>
          <div class="row small" id="harm" title="Planet health: Air, Water, Soil"><span class="hs air">◆ Air</span><span class="hs water">● Water</span><span class="hs soil">■ Soil</span></div>
        </div>
        <div id="goals" class="panel"></div>
        <div id="res" class="panel"></div>
        <button id="gear" title="Menu (Esc)" aria-label="Menu">⚙</button>
        <div id="help" class="panel"><div class="controls"></div></div>
        <div id="stats" class="panel hidden"></div>
        <div id="toast"></div>
        <div id="crosshair"><svg viewBox="0 0 40 40"><circle id="ring" cx="20" cy="20" r="14" fill="none" stroke="#ffb347" stroke-width="3" stroke-dasharray="0 88" transform="rotate(-90 20 20)"/></svg></div>
        <div id="prompt" class="hidden"></div>
        <div id="sarathi" class="hidden"><span class="who">SARATHI</span><span class="line"></span></div>
        <div id="pickups"></div>
        <div id="tags"></div>
        <div id="planet" class="panel hidden"></div>
      </div>`);
    this.renderControls();
    const textSize = $('#text-size') as HTMLSelectElement;
    let initialTextSize = 1;
    try {
      const saved = Number(window.localStorage.getItem('corebound.textSize'));
      if ([1, 1.15, 1.3].includes(saved)) initialTextSize = saved;
    } catch { /* Storage may be unavailable in private browsing. */ }
    textSize.value = String(initialTextSize);
    document.documentElement.style.setProperty('--text-scale', String(initialTextSize));
    textSize.onchange = () => {
      const scale = Number(textSize.value);
      if (![1, 1.15, 1.3].includes(scale)) return;
      document.documentElement.style.setProperty('--text-scale', String(scale));
      try {
        window.localStorage.setItem('corebound.textSize', String(scale));
      } catch { /* Keep the setting for this session even when storage fails. */ }
    };
    const graphics = $('#graphics') as HTMLSelectElement;
    const initialQuality = readQuality(new URLSearchParams(location.search).get('q'), document.body.classList.contains('touch'));
    graphics.value = initialQuality;
    let qualityStored = false;
    graphics.onchange = () => {
      qualityStored = false;
      try {
        window.localStorage.setItem('corebound.quality', graphics.value);
        qualityStored = true;
      } catch { /* Restart can still apply the choice through the URL. */ }
      const unchanged = graphics.value === initialQuality;
      $('#graphics-note').classList.toggle('hidden', unchanged);
      $('#graphics-restart').classList.toggle('hidden', unchanged);
    };
    $('#graphics-restart').onclick = () => {
      this.menu.save();
      const url = new URL(location.href);
      // A testing override must not undo the player's new choice on restart.
      if (qualityStored) url.searchParams.delete('q');
      else url.searchParams.set('q', graphics.value);
      history.replaceState(null, '', url);
      location.reload();
    };
    const tip = $('#loading .tip');
    let remaining: string[] = [];
    let lastTip = '';
    const nextTip = () => {
      if (!remaining.length) {
        remaining = [...TIPS];
        for (let i = remaining.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
        }
        // Avoid repeating the last tip at the boundary between shuffled rounds.
        if (remaining.length > 1 && remaining[remaining.length - 1] === lastTip) {
          [remaining[0], remaining[remaining.length - 1]] = [remaining[remaining.length - 1], remaining[0]];
        }
      }
      lastTip = remaining.pop() ?? '';
      tip.textContent = T(lastTip);
    };
    nextTip();
    this.loadingTipTimer = window.setInterval(nextTip, 5000);
    const credits = $('#credits');
    const close = $('#credits-close');
    let creditsOpener: HTMLElement | null = null;
    const closeCredits = () => {
      credits.classList.add('hidden');
      creditsOpener?.focus();
    };
    for (const id of ['title-credits', 'pause-credits']) {
      const opener = $(`#${id}`);
      opener.onclick = () => {
        creditsOpener = opener;
        credits.classList.remove('hidden');
        close.focus();
      };
    }
    close.onclick = closeCredits;
    // Capture Escape before the game's pause handler can also consume it.
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || credits.classList.contains('hidden')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeCredits();
    }, true);
    credits.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      close.focus();
    });
    $('#codex .codex-filters').addEventListener('click', (e) => {
      const tab = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-kind]');
      if (!tab) return;
      this.codexFilter = tab.dataset.kind as CodexKind | 'all' | 'logs';
      this.drawCodex();
    });
    $('#codex .codex-list').addEventListener('click', (e) => {
      const entry = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-entry]');
      if (!entry) return;
      if (this.codexFilter === 'logs') this.logSelected = entry.dataset.entry!;
      else this.codexSelected = entry.dataset.entry!;
      this.drawCodex();
      // Rebuilding the list replaces the clicked button; keep keyboard focus on it.
      [...document.querySelectorAll<HTMLButtonElement>('#codex [data-entry]')]
        .find((button) => button.dataset.entry === (this.codexFilter === 'logs' ? this.logSelected : this.codexSelected))?.focus();
    });
    $('#codex .codex-entry').addEventListener('click', (e) => {
      const play = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-play-log]');
      if (play) this.onLog(play.dataset.playLog!);
    });
    $('#log-close').onclick = () => this.hideLog();
    $('#log').addEventListener('click', (e) => {
      e.stopPropagation();
      if (!(e.target as HTMLElement).closest('#log-close')) this.finishLog();
    });
    window.addEventListener('keydown', (e) => {
      if (!this.logOpen) return;
      if (e.code === 'Space') {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.finishLog();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        e.stopImmediatePropagation();
        $('#log-close').focus();
      }
    }, true);
    this.logMotion.addEventListener('change', () => {
      if (this.logOpen && this.logMotion.matches) this.finishLog();
    });
    this.renderCodex([]);
    $('#build').addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('[data-build]') as HTMLButtonElement | null;
      if (b && !b.disabled) this.onBuild(b.dataset.build as ItemId);
    });
    $('#research').addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const n = t.closest('[data-node]') as HTMLButtonElement | null;
      if (n && !n.disabled) this.onResearch(n.dataset.node!);
      if (t.closest('[data-load]')) this.onResearchLoad();
    });
    ($('#pack') as HTMLElement).addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const r = t.closest('[data-recipe]') as HTMLElement | null;
      if (r) this.onCraft(RECIPES[Number(r.dataset.recipe)]);
      const s = t.closest('[data-place]') as HTMLElement | null;
      if (s) this.onPlace(s.dataset.place as ItemId);
    });
  }

  loading(text: string, progress: number) {
    $('#loading .msg').textContent = text;
    ($('#loading .bar i') as HTMLElement).style.width = `${Math.round(progress * 100)}%`;
  }
  hideLoading() {
    window.clearInterval(this.loadingTipTimer);
    this.loadingTipTimer = 0;
    $('#loading').classList.add('hidden');
  }

  showTitle(hasSave: boolean, onNew: (difficulty: DifficultyId) => void, onContinue: () => void) {
    const level = $('#title-difficulty') as HTMLSelectElement;
    const describe = () => { $('#title-difficulty-note').textContent = `${hasSave ? 'For a new game. ' : ''}${DIFFICULTY[asDifficulty(level.value)].note}`; };
    level.value = 'standard';
    level.onchange = describe;
    describe();
    $('#title').classList.remove('hidden');
    const c = $('#continue') as HTMLButtonElement;
    c.classList.toggle('hidden', !hasSave);
    c.onclick = () => { this.hideTitle(); onContinue(); };
    ($('#begin') as HTMLButtonElement).onclick = () => { this.hideTitle(); onNew(asDifficulty(level.value)); };
    (hasSave ? c : ($('#begin') as HTMLButtonElement)).focus();
  }
  hideTitle() { $('#title').classList.add('hidden'); }

  /** Hooks for the pause menu. */
  menu: {
    save: () => string; load: () => void; home: () => void;
    difficulty: () => DifficultyId; setDifficulty: (id: DifficultyId) => void; photo: () => void;
    settings: () => { music: number; sfx: number; master: number; voice: number; sens: number; shadows: number };
    change: (k: 'music' | 'sfx' | 'master' | 'voice' | 'sens' | 'shadows', v: number) => void;
  } = { difficulty: () => 'standard', setDifficulty: () => {}, photo: () => {}, save: () => '', load: () => {}, home: () => {}, settings: () => ({ music: 0.5, sfx: 0.8, master: 0.8, voice: 0.9, sens: 0.0022, shadows: 2 }), change: () => {} };

  showPause(onResume: () => void) {
    this.renderControls();
    $('#pause').classList.remove('hidden');
    ($('#resume') as HTMLButtonElement).onclick = () => { this.hidePause(); onResume(); };
    ($('#save') as HTMLButtonElement).onclick = () => { $('#saved-note').textContent = this.menu.save(); };
    ($('#load') as HTMLButtonElement).onclick = () => this.menu.load();
    ($('#home') as HTMLButtonElement).onclick = () => this.menu.home();
    ($('#photo') as HTMLButtonElement).onclick = () => this.menu.photo();
    const level = $('#difficulty') as HTMLSelectElement;
    const describe = () => { $('#difficulty-note').textContent = DIFFICULTY[asDifficulty(level.value)].note; };
    level.value = this.menu.difficulty();
    level.onchange = () => { this.menu.setDifficulty(asDifficulty(level.value)); describe(); };
    describe();
    const sh = $('#shadows') as HTMLSelectElement;
    sh.value = String(this.menu.settings().shadows);
    sh.onchange = () => this.menu.change('shadows', Number(sh.value));
    const s = this.menu.settings();
    for (const k of ['music', 'sfx', 'voice', 'master'] as const) {
      const el = $(`#vol-${k}`) as HTMLInputElement;
      el.value = String(s[k]);
      el.oninput = () => this.menu.change(k, Number(el.value));
    }
    const sens = $('#sens') as HTMLInputElement;
    sens.value = String(s.sens);
    sens.oninput = () => this.menu.change('sens', Number(sens.value));
    $('#saved-note').textContent = '';
  }

  onGear(f: () => void) { ($('#gear') as HTMLButtonElement).onclick = f; }

  resources(counts: { name: string; color: string; n: number }[]) {
    $('#res').innerHTML = counts.map((c) => `<div class="r"><i style="background:${c.color}"></i><span>${c.name}</span><b>${c.n}</b></div>`).join('');
  }
  /** Small labels floating over machines (screen position in pixels). */
  tags(list: { x: number; y: number; text: string }[]) {
    const box = $('#tags');
    while (box.children.length < list.length) box.appendChild(document.createElement('div'));
    [...box.children].forEach((el, i) => {
      const e = el as HTMLElement; const t = list[i];
      e.style.display = t ? '' : 'none';
      if (t) { e.className = 'tag'; e.style.transform = `translate(${t.x}px, ${t.y}px) translate(-50%, -100%)`; const text = T(t.text); if (e.textContent !== text) e.textContent = text; }
    });
  }
  /** Harmony: colour-coded shapes in the HUD; numbers only in planet view (GDD §10). */
  harmony(h: { value: number; band: string; air: number; water: number; soil: number }, planetView: boolean) {
    const col = (p: number) => (p < 25 ? '#5cffd6' : p < 50 ? '#c9e86a' : p < 75 ? '#ffb347' : '#ff6a5a');
    for (const k of ['air', 'water', 'soil'] as const) ($(`#harm .${k}`) as HTMLElement).style.color = col(h[k]);
    const pv = $('#planet');
    pv.classList.toggle('hidden', !planetView);
    if (planetView) {
      const bar = (label: string, p: number) => `<div class="pr"><span>${label}</span><i><b style="width:${Math.round(100 - p)}%;background:${col(p)}"></b></i><em>${Math.round(100 - p)}% clean</em></div>`;
      pv.innerHTML = `<div class="ph">Jivagraha · Harmony <b>${Math.round(h.value)}</b> · ${h.band}</div>${bar('Air', h.air)}${bar('Water', h.water)}${bar('Soil', h.soil)}`;
    }
  }

  hidePause() { $('#pause').classList.add('hidden'); }

  /** Fades the whole picture to black (1) or back (0) over `seconds` (the lift-off). */
  fade(to: number, seconds = 2) {
    const f = $('#fade');
    f.style.transition = `opacity ${seconds}s linear`;
    f.style.opacity = String(to);
  }

  /** The "To be continued" card at the end of Chapter 1. */
  showEnd(onKeep: () => void) {
    $('#endcard').classList.remove('hidden');
    ($('#end-keep') as HTMLButtonElement).onclick = () => { $('#endcard').classList.add('hidden'); onKeep(); };
    ($('#end-credits') as HTMLButtonElement).onclick = () => ($('#title-credits') as HTMLButtonElement).click();
  }
  hideEnd() { $('#endcard').classList.add('hidden'); }
  get paused() { return !$('#pause').classList.contains('hidden'); }

  get packOpen() { return !$('#pack').classList.contains('hidden'); }
  setPack(open: boolean) { $('#pack').classList.toggle('hidden', !open); }

  get buildOpen() { return !$('#build').classList.contains('hidden'); }
  setBuild(open: boolean) { $('#build').classList.toggle('hidden', !open); }
  /** Machines you can place: how many you carry, and what one costs. */
  renderBuild(list: { id: ItemId; have: number; canCraft: boolean; needs: string }[]) {
    $('#build .builds').innerHTML = list.map((b) => {
      const d = ITEMS[b.id];
      const ok = b.have > 0 || b.canCraft;
      return `<button class="recipe" data-build="${b.id}" ${ok ? '' : 'disabled'}><b><i class="dot" style="background:${d.color}"></i>${d.name}${b.have ? ` <small>× ${b.have} in backpack</small>` : ''}</b><span>${b.have ? 'Ready to place' : b.needs}</span><em>${d.note}</em></button>`;
    }).join('') || '<div class="note">Nothing to build yet.</div>';
  }

  get researchOpen() { return !$('#research').classList.contains('hidden'); }
  setResearch(open: boolean) { $('#research').classList.toggle('hidden', !open); }
  /** The research tree: done, the current project (with parts delivered), what can start, what is locked. */
  renderResearch(r: { done: string[]; active: string | null; inv: Partial<Record<ItemId, number>>; progress: number }, carried: (id: ItemId) => number, powered: boolean) {
    const node = r.active ? RESEARCH.find((n) => n.id === r.active)! : null;
    const parts = (n: ResearchNode, got?: Partial<Record<ItemId, number>>) => Object.entries(n.needs)
      .map(([id, k]) => `${got ? `${Math.min(got[id as ItemId] ?? 0, k ?? 0)}/` : ''}${k} ${ITEMS[id as ItemId].name.toLowerCase()}`).join(' · ');
    if (node) {
      const ready = Object.entries(node.needs).every(([id, k]) => (r.inv[id as ItemId] ?? 0) >= (k ?? 0));
      const missing = Object.entries(node.needs).some(([id, k]) => (r.inv[id as ItemId] ?? 0) < (k ?? 0) && carried(id as ItemId) > 0);
      $('#research .current').innerHTML = `<div class="now"><b>${node.name}</b><span>${parts(node, r.inv)}</span>
        <div class="bar"><i style="width:${Math.round((r.progress / node.seconds) * 100)}%"></i></div>
        <em>${ready ? (powered ? 'Researching…' : 'Waiting for power') : 'Give it the parts: load from your backpack, or send them by conveyor.'}</em>
        ${ready ? '' : `<button class="btn small" data-load ${missing ? '' : 'disabled'}>Load parts from backpack</button>`}</div>`;
    } else $('#research .current').innerHTML = '<div class="note">Choose what to research.</div>';
    $('#research .nodes').innerHTML = RESEARCH.map((n) => {
      const done = r.done.includes(n.id);
      const open = n.requires.every((q) => r.done.includes(q));
      const state = done ? '✓ Done' : n.id === r.active ? 'In progress' : open ? parts(n) : `Needs ${n.requires.filter((q) => !r.done.includes(q)).map((q) => RESEARCH.find((x) => x.id === q)!.name).join(', ')}`;
      return `<button class="recipe${done ? ' done' : ''}" data-node="${n.id}" ${done || !open || n.id === r.active ? 'disabled' : ''}><b>${n.name} <small>tier ${n.tier}</small></b><span>${state}</span><em>${n.note}</em></button>`;
    }).join('');
  }

  get logOpen() { return !$('#log').classList.contains('hidden'); }

  showLog(log: StoryLog, reaction?: string) {
    window.cancelAnimationFrame(this.logFrame);
    this.logFrame = 0;
    if (!this.logOpen) {
      this.logOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    const panel = $('#log');
    const speaker = log.speaker ?? '';
    panel.classList.toggle('log-huxley', /huxley/i.test(speaker));
    panel.classList.toggle('log-corrupted', /sarathi/i.test(speaker) && /corrupt/i.test(speaker));
    $('#log-speaker').textContent = speaker;
    $('#log-title').textContent = log.title || speaker || log.id;
    this.logText = log.text ?? '';
    this.logReaction = reaction ?? '';
    $('#log-text').textContent = '';
    // Give assistive technology a stable transcript, not repeated partial announcements.
    $('#log-transcript').textContent = this.logText;
    $('#log-reaction').textContent = '';
    $('#log-reaction').classList.add('hidden');
    panel.classList.remove('hidden');
    $('#log .card').scrollTop = 0;
    $('#log .card').focus();
    const words = this.logText.match(/\S+\s*/g) ?? [];
    if (this.logMotion.matches || !words.length) {
      this.finishLog();
      return;
    }
    const started = performance.now();
    let shown = 0;
    const reveal = (now: number) => {
      // Reveal small groups at 14 words per second, independent of frame rate.
      const count = Math.min(words.length, Math.floor((now - started) * 14 / 3000) * 3);
      if (count !== shown) {
        shown = count;
        $('#log-text').textContent = words.slice(0, count).join('');
      }
      if (count >= words.length) this.finishLog();
      else this.logFrame = window.requestAnimationFrame(reveal);
    };
    this.logFrame = window.requestAnimationFrame(reveal);
  }

  private finishLog() {
    window.cancelAnimationFrame(this.logFrame);
    this.logFrame = 0;
    if (!this.logOpen) return;
    $('#log-text').textContent = this.logText;
    $('#log-reaction').textContent = this.logReaction;
    $('#log-reaction').classList.toggle('hidden', !this.logReaction);
  }

  hideLog() {
    window.cancelAnimationFrame(this.logFrame);
    this.logFrame = 0;
    if (!this.logOpen) return;
    $('#log').classList.add('hidden');
    this.logText = '';
    this.logReaction = '';
    if (this.logOpener?.isConnected) this.logOpener.focus();
    this.logOpener = null;
  }

  get codexOpen() { return !$('#codex').classList.contains('hidden'); }
  setCodex(open: boolean) { $('#codex').classList.toggle('hidden', !open); }

  renderCodex(unlocked: string[], newIds: string[] = []) {
    this.codexUnlocked = new Set(unlocked);
    this.codexNew = new Set(newIds);
    this.drawCodex();
  }

  /** Found logs are supplied in discovery order; the newest is listed first. */
  renderLogs(found: StoryLog[], newIds: string[] = [], total?: number) {
    this.foundLogs = [...found].reverse();
    this.newLogs = new Set(newIds);
    this.logTotal = total;
    this.drawCodex();
  }

  private drawCodex() {
    if (this.codexFilter === 'logs') {
      this.drawLogs();
      return;
    }
    const unlocked = CODEX.filter((entry) => this.codexUnlocked.has(entry.id));
    const visible = unlocked.filter((entry) => this.codexFilter === 'all' || entry.kind === this.codexFilter);
    const selected = visible.find((entry) => entry.id === this.codexSelected) ?? visible[0];
    this.codexSelected = selected?.id ?? null;
    document.querySelectorAll<HTMLButtonElement>('#codex [data-kind]').forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.kind === this.codexFilter));
    });
    const list = $('#codex .codex-list');
    list.setAttribute('aria-label', 'Discovered entries');
    list.replaceChildren();
    for (const entry of visible) {
      const button = document.createElement('button');
      button.className = 'recipe';
      button.dataset.entry = entry.id;
      button.setAttribute('aria-pressed', String(entry.id === selected?.id));
      button.textContent = entry.title;
      if (this.codexNew.has(entry.id)) {
        const badge = document.createElement('small');
        badge.className = 'codex-new';
        badge.textContent = 'new';
        button.append(badge);
      }
      list.append(button);
    }
    const detail = $('#codex .codex-entry');
    detail.replaceChildren();
    if (selected) {
      const title = document.createElement('h3');
      title.textContent = selected.title;
      detail.append(title);
      if (selected.name || selected.deva) {
        const name = document.createElement('p');
        name.className = 'codex-name';
        name.textContent = [selected.name, selected.deva].filter(Boolean).join(' · ');
        detail.append(name);
      }
      const text = document.createElement('p');
      text.textContent = selected.text;
      detail.append(text);
      if (selected.science) {
        const science = document.createElement('p');
        science.className = 'codex-science';
        const label = document.createElement('strong');
        label.textContent = 'Science: ';
        science.append(label, selected.science);
        detail.append(science);
      }
    } else {
      detail.textContent = unlocked.length ? 'No discoveries in this category yet.' : 'Scan your surroundings to discover Codex entries.';
    }
    $('#codex .codex-count').textContent = `${CODEX.length - unlocked.length} still to discover`;
  }

  private drawLogs() {
    document.querySelectorAll<HTMLButtonElement>('#codex [data-kind]').forEach((tab) => {
      tab.setAttribute('aria-pressed', String(tab.dataset.kind === 'logs'));
    });
    const list = $('#codex .codex-list');
    list.setAttribute('aria-label', 'Discovered logs');
    list.replaceChildren();
    const selected = this.foundLogs.find((log) => log.id === this.logSelected) ?? this.foundLogs[0];
    this.logSelected = selected?.id ?? null;
    for (const log of this.foundLogs) {
      const button = document.createElement('button');
      button.className = 'recipe';
      button.dataset.entry = log.id;
      button.setAttribute('aria-pressed', String(log.id === selected?.id));
      button.textContent = log.title || log.speaker || log.id;
      if (this.newLogs.has(log.id)) {
        const badge = document.createElement('small');
        badge.className = 'codex-new';
        badge.textContent = 'new';
        button.append(badge);
      }
      list.append(button);
    }
    const detail = $('#codex .codex-entry');
    detail.replaceChildren();
    if (selected) {
      const title = document.createElement('h3');
      title.textContent = selected.title || selected.speaker || selected.id;
      const speaker = document.createElement('p');
      speaker.className = 'codex-log-speaker';
      speaker.textContent = selected.speaker || 'Unknown speaker';
      const where = document.createElement('p');
      where.className = 'codex-log-where';
      where.textContent = selected.where || 'Location unknown';
      const play = document.createElement('button');
      play.className = 'btn small codex-log-play';
      play.dataset.playLog = selected.id;
      play.textContent = 'Play';
      play.setAttribute('aria-label', `Play ${title.textContent}`);
      detail.append(title, speaker, where, play);
    } else {
      detail.textContent = 'No logs found yet. They are hidden in the wreckage.';
    }
    $('#codex .codex-count').textContent = this.logTotal === undefined
      ? '' : `${Math.max(0, this.logTotal - this.foundLogs.length)} still to discover`;
  }

  renderPack(slots: (Slot | null)[], canCraft: (r: Recipe) => boolean, unlocked: (r: Recipe) => boolean = () => true) {
    $('#pack .slots').innerHTML = slots.map((s) => {
      if (!s) return '<div class="slot empty"></div>';
      const d = ITEMS[s.id];
      const place = d.placeable ? ` data-place="${s.id}" title="Click to place"` : '';
      return `<div class="slot${d.placeable ? ' placeable' : ''}"${place}><i style="background:${d.color}"></i><b>${s.n}</b><span>${d.name}</span></div>`;
    }).join('');
    $('#pack .recipes').innerHTML = RECIPES.map((r, i) => {
      if (!unlocked(r)) return '';
      const ok = canCraft(r);
      const needs = Object.entries(r.needs).map(([id, n]) => `${n} ${ITEMS[id as ItemId].name.toLowerCase()}`).join(' + ');
      return `<button class="recipe" data-recipe="${i}" ${ok ? '' : 'disabled'}><b>${ITEMS[r.out].name}</b><span>${needs}</span><em>${ITEMS[r.out].note}</em></button>`;
    }).join('');
  }

  private renderControls() {
    const touch = document.body.classList.contains('touch');
    for (const box of document.querySelectorAll<HTMLElement>('.controls')) {
      box.className = `controls ${touch ? 'phone-help' : 'keys'}`;
      box.innerHTML = touch ? PHONE_HELP.map((line) => `<p>${line}</p>`).join('')
        : KEYS.map(([k, v]) => `<b>${k}</b><span>${v}</span>`).join('');
    }
  }

  showHud() {
    // TouchControls is created after UI, so choose the help when play actually starts.
    this.renderControls();
    $('#hud').classList.remove('hidden');
    $('#help').style.opacity = '1';
    window.clearTimeout(this.helpTimer);
    this.helpTimer = window.setTimeout(() => ($('#help').style.opacity = '0'), 20000);
  }
  toggleHelp() { const h = $('#help'); h.style.opacity = h.style.opacity === '0' ? '1' : '0'; }

  vitals(o2: number, power: number, air: number, clock: string, grid: string) {
    const o = $('#o2 i') as HTMLElement;
    o.style.width = `${Math.round(o2 * 100)}%`;
    o.classList.toggle('low', o2 < 0.25);
    ($('#power i') as HTMLElement).style.width = `${Math.round(power * 100)}%`;
    ($('#air i') as HTMLElement).style.width = `${Math.round(air * 100)}%`;
    $('#clock').textContent = clock;
    $('#grid').textContent = grid;
  }

  goals(list: Goal[]) {
    $('#goals').innerHTML = list
      .map((g) => `<div class="g ${g.done ? 'done' : ''} ${g.mystery ? 'mystery' : ''} ${g.chapter ? 'chapter' : ''}"><span class="k">${g.key}</span>${g.done ? '✓ ' : ''}${T(g.text)}</div>`)
      .join('');
  }

  toast(text: string) {
    const t = $('#toast');
    t.textContent = T(text);
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2600);
  }

  pickup(text: string, color: string) {
    const el = document.createElement('div');
    el.className = 'pickup';
    el.innerHTML = `<i style="background:${color}"></i>${text}`;
    $('#pickups').appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  sarathi(line: string, seconds = 7) {
    const request = ++this.sarathiRequest;
    const shownAt = performance.now();
    const s = $('#sarathi');
    s.classList.remove('hidden');
    $('#sarathi .line').textContent = T(line);
    clearTimeout(this.sarathiTimer);
    const hideAfterVoice = (duration: number) => {
      if (request !== this.sarathiRequest) return;
      // Loading takes time; keep this line through playback and ignore superseded requests.
      const remaining = Math.max(0, seconds * 1000 - (performance.now() - shownAt), duration > 0 ? (duration + 1) * 1000 : 0);
      this.sarathiTimer = window.setTimeout(() => s.classList.add('hidden'), remaining);
    };
    void (sharedSound()?.speakVoice(line) ?? Promise.resolve(0)).then(hideAfterVoice, () => hideAfterVoice(0));
  }

  prompt(text: string | null) {
    const p = $('#prompt');
    p.classList.toggle('hidden', !text);
    if (text) p.innerHTML = T(text);
  }

  progress(v: number) {
    $('#ring').setAttribute('stroke-dasharray', `${(v * 88).toFixed(1)} 88`);
  }

  stats(text: string | null) {
    const s = $('#stats');
    if (text === null) { s.classList.add('hidden'); return; }
    s.classList.remove('hidden');
    s.textContent = text;
  }
}
