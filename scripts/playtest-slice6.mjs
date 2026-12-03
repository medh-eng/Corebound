// Playtest (M4 slice 6): difficulty on the title and pause screens, photo mode and the Graphics setting.
// Needs the dev server on :5173. Set CHROME to a Chrome path if the default is not right. Draws in software
// (SwiftShader), so it does not use the graphics card. Exit code 1 if a check fails.
import { chromium } from 'playwright';
import { mkdirSync, statSync } from 'node:fs';
const exe = process.env.CHROME || '/opt/pw-browsers/chromium';
mkdirSync('.shots', { recursive: true });
const browser = await chromium.launch({ executablePath: exe, args: ['--headless=new', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const checks = []; const check = (ok, what) => { const s = `${ok ? 'PASS' : 'FAIL'} ${what}`; checks.push(s); console.log(s); };
const errs = [];

async function run(viewport, query, phone) {
  const context = await browser.newContext({ viewport, acceptDownloads: true, hasTouch: phone });
  const page = await context.newPage();
  page.setDefaultTimeout(240000);
  page.on('pageerror', (e) => errs.push(e.message));
  const frames = (n) => page.evaluate((k) => new Promise((r) => { let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
  const ready = async () => { await page.waitForFunction(() => !!window.__game && document.querySelector('#loading')?.classList.contains('hidden')); await frames(3); };
  const g = (fn, ...a) => page.evaluate(([f, args]) => window.__game[f](...args), [fn, a]);
  const shown = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0; }, sel);
  const click = (sel) => page.evaluate((s) => document.querySelector(s).click(), sel);
  const press = async (k) => { await page.keyboard.down(k); await frames(2); await page.keyboard.up(k); await frames(2); };
  const name = phone ? 'phone' : 'desktop';

  await page.goto(`http://localhost:5173/Corebound/${query}`);
  await ready();
  check(await shown('#title-difficulty'), `${name}: the title screen offers a difficulty`);
  await page.selectOption('#title-difficulty', 'calm');
  await page.screenshot({ path: `.shots/s6-${name}-title.png` });
  await click('#begin');
  await frames(3);
  check((await g('difficulty')) === 'calm', `${name}: New game starts on the chosen level`);
  await g('openingAt', 1000);
  await frames(40);

  if (!(await shown('#pause'))) await click('#gear');
  await frames(2);
  check((await page.inputValue('#difficulty')) === 'calm', `${name}: the pause menu shows the level`);
  await page.selectOption('#difficulty', 'engineer');
  check((await g('difficulty')) === 'engineer', `${name}: the level changes from the pause menu`);
  await page.screenshot({ path: `.shots/s6-${name}-pause.png` });

  // Photo mode from the pause menu.
  await page.waitForFunction(() => { document.querySelector('#photo').click(); return document.body.classList.contains('photo-mode'); }, null, { polling: 500 });
  await frames(3);
  check((await shown('#photo-bar')) && !(await shown('#hud')) && !(await shown('#pause')), `${name}: photo mode shows its bar and hides the HUD and menu`);
  check(!(await shown('#touch')), `${name}: no touch buttons in photo mode`);
  const barFits = await page.evaluate(() => { const r = document.querySelector('#photo-bar').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; });
  check(barFits, `${name}: the bar fits the screen`);
  const before = await g('state');
  await page.screenshot({ path: `.shots/s6-${name}-photo.png` });
  await page.mouse.move(viewport.width / 2, viewport.height / 3);
  await page.mouse.down(); await page.mouse.move(viewport.width / 2 + 160, viewport.height / 3 + 30, { steps: 4 }); await page.mouse.up();
  await frames(4);
  await page.screenshot({ path: `.shots/s6-${name}-photo-turned.png` });
  await page.evaluate(() => { const e = document.querySelector('#photo-exposure'); e.value = '0.6'; e.dispatchEvent(new Event('input')); });
  await click('#photo-hide');
  await frames(3);
  const [download] = await Promise.all([page.waitForEvent('download'), click('#photo-take')]);
  const file = `.shots/s6-${name}-taken.png`;
  await download.saveAs(file);
  check(/^corebound-\d{4}-\d\d-\d\d-\d{4}\.png$/.test(download.suggestedFilename()), `${name}: picture named ${download.suggestedFilename()}`);
  check(statSync(file).size > 30000, `${name}: the picture is not blank (${statSync(file).size} bytes)`);
  const after = await g('state');
  check(after.oxygen === before.oxygen && after.power === before.power, `${name}: the world holds still while framing`);
  await click('#photo-close');
  await frames(3);
  check(!(await shown('#photo-bar')) && (await shown('#hud')), `${name}: Close brings the game back`);

  if (!phone) {
    // The P key opens it from the pause menu and closes it again; Esc goes to the pause menu.
    await click('#gear'); await frames(2);
    await press('KeyP');
    check(await shown('#photo-bar'), 'desktop: P opens photo mode');
    await press('Escape');
    check(!(await shown('#photo-bar')) && (await shown('#pause')), 'desktop: Esc leaves photo mode for the pause menu');
    await click('#save'); await frames(2);
    await page.reload(); await ready();
    await click('#continue'); await frames(3);
    check((await g('difficulty')) === 'engineer', 'desktop: the level is kept in the saved game');
    await click('#gear'); await frames(2);
    check((await page.inputValue('#graphics')) === 'low', 'desktop: the Graphics row shows the preset in use');
    await page.selectOption('#graphics', 'phone');
    check(await shown('#graphics-restart'), 'desktop: changing it offers a restart');
    // ?q= in the address wins, so the restart removes it and the saved choice applies.
    await Promise.all([page.waitForNavigation(), click('#graphics-restart')]);
    await ready();
    check(!page.url().includes('q=') && (await page.inputValue('#graphics')) === 'phone', 'desktop: after the restart the chosen preset is in use');
    await click('#continue'); await frames(10);
    check((await g('difficulty')) === 'engineer', 'desktop: the save survived the restart');
    console.log('draw cost on the Phone preset:', JSON.stringify(await g('stats')));
  }
  await context.close();
}

await run({ width: 640, height: 360 }, '?q=low', false);
await run({ width: 800, height: 360 }, '?touch=1', true);
check(errs.length === 0, `no page errors${errs.length ? ': ' + errs[0] : ''}`);
await browser.close();
process.exit(checks.some((c) => c.startsWith('FAIL')) ? 1 : 0);
