// Playtest (M4 slice 5): launch pad, starter ship, fuel, launch checks, lift-off and the end card.
// Needs the dev server on :5173. Set CHROME to a Chrome path if the default is not right. Exit code 1 if a check fails.
import { chromium } from 'playwright';
const exe = process.env.CHROME || '/opt/pw-browsers/chromium';
const browser = await chromium.launch({ executablePath: exe, args: ['--headless=new', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
page.setDefaultTimeout(300000);
const errs = []; page.on('pageerror', (e) => errs.push(e.message));
await page.goto('http://localhost:5173/Corebound/?shot=1&t=0.2&q=low&dist=9&pitch=0.1');
await page.waitForFunction(() => window.__ready === true, null, { timeout: 240000 });
const g = (fn, ...a) => page.evaluate(([f, args]) => window.__game[f](...args), [fn, a]);
const frames = (n) => page.evaluate((k) => new Promise((r) => { let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
const prompt = () => page.evaluate(() => document.querySelector('#prompt')?.innerText ?? document.querySelector('.prompt')?.innerText ?? '');
const checks = []; const check = (ok, what) => { const s = `${ok ? 'PASS' : 'FAIL'} ${what}`; checks.push(s); console.log(s); };
const press = async (k) => { await page.keyboard.down(k); await frames(2); await page.keyboard.up(k); await frames(2); };
const goal = async () => (await g('state')).goal;

await page.evaluate(() => { const f = window.__game.flags; f.mooladriCalm = true; f.valleyOpen = true; f.guardianAwake = true; f.roverBuilt = true; f.fragmentScanned = true; });
await g('goalIndex', 'fragment'); await g('advance'); await frames(3);
check((await goal()) === 'launch_pad', `after the Fragment the goal is the launch pad (${await goal()})`);

await g('give', 'iron_plate', 14); await g('give', 'silicon', 6); await g('give', 'silica', 10);
await g('craft', 'launch_pad'); await frames(2);
const pi = await g('place', 'launch_pad', 0, 20); await g('advance'); await frames(3);
check((await goal()) === 'starter_ship', `placing the pad moves on to the ship (${await goal()})`);
const pad = (await g('base')).machines[pi];
await g('teleportTo', pad.pos.x, pad.pos.y, pad.pos.z, 3.8); await frames(3);
check(/starter ship needs/i.test(await prompt()), `pad prompt lists ship parts: "${(await prompt()).slice(0, 60)}"`);
await g('give', 'iron_plate', 20); await g('give', 'silicon', 10); await frames(3);
await press('KeyE'); await frames(4);
check((await g('launch')).shipBuilt && (await goal()) === 'fuel', `ship assembled, goal is fuel (${await goal()})`);
await page.screenshot({ path: '.shots/launch-ship.png' });

await g('give', 'hydrogen', 12); await g('give', 'o2_canister', 6); await frames(3);
await press('KeyE'); await frames(4);
const L = await g('launch');
check(L.fuel.hydrogen === 12 && L.fuel.o2_canister === 6 && (await goal()) === 'lift_off', `fuel loaded, goal is lift-off (${await goal()})`);
check(/lift off/i.test(await prompt()), `pad offers lift-off: "${(await prompt()).slice(0, 60)}"`);

await press('KeyE'); await frames(30);
check((await g('launch')).liftT >= 0, 'E starts the countdown');
await page.screenshot({ path: '.shots/launch-countdown.png' });
await g('liftoffAt', 5 + 9); await frames(30);
await page.screenshot({ path: '.shots/launch-rising.png' });
await g('liftoffAt', 5 + 18.4); await frames(200);
check((await g('launch')).launched, 'the ship launches');
check(await page.evaluate(() => !document.querySelector('#endcard').classList.contains('hidden')), 'the To be continued card shows');
await page.screenshot({ path: '.shots/launch-end.png' });
await page.click('#end-keep'); await frames(30);
check((await g('launch')).liftT === -1 && (await goal()) === 'done', `Keep playing returns control (${await goal()})`);

check(errs.length === 0, `no page errors${errs.length ? ': ' + errs[0] : ''}`);
await browser.close();
process.exit(checks.some((c) => c.startsWith('FAIL')) ? 1 : 0);
