// Playtest (M4 slice 4): vehicle bay, rover, and the Quantum Fragment.
// Calms Mooladri by flag, places a vehicle bay, brings the parts, assembles the rover, drives it,
// gets out, then scans the Fragment in the valley. Needs the dev server on :5173.
// Set CHROME to a Chrome/Chromium path if the default (Linux CI path) is not right. Exit code 1 if a check fails.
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
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

// Mooladri is calm and the valley is open.
await page.evaluate(() => { const f = window.__game.flags; f.mooladriCalm = true; f.valleyOpen = true; f.guardianAwake = true; });
await g('goalIndex', 'valley_calm'); await g('advance'); await frames(3);
check((await goal()) === 'vehicle_bay', `after the valley is calm the goal is the vehicle bay (${await goal()})`);

// 1. Vehicle bay
await g('give', 'iron_plate', 8); await g('give', 'silicon', 4);
await g('craft', 'vehicle_bay'); await frames(2);
const bi = await g('place', 'vehicle_bay', 12, -14); await g('advance'); await frames(3);
check((await goal()) === 'rover', `placing the bay moves on to the rover (${await goal()})`);
const bay = (await g('base')).machines[bi];
await g('teleportTo', bay.pos.x, bay.pos.y, bay.pos.z, 3.2); await frames(3);
check(/rover needs/i.test(await prompt()), `bay prompt lists missing parts: "${(await prompt()).slice(0, 60)}"`);

// 2. Assemble the rover
await g('give', 'iron_plate', 10); await g('give', 'silicon', 6); await g('give', 'battery', 1);
await frames(3);
check(/assemble the rover/i.test(await prompt()), `bay prompt offers to assemble: "${(await prompt()).slice(0, 60)}"`);
await press('KeyE'); await frames(4);
let r = await g('rover');
check(r.built && r.pos && (await goal()) === 'fragment', `rover built and parked, goal is the Fragment (${await goal()})`);
await page.screenshot({ path: '.shots/rover-parked.png' });

// 3. Get in and drive
await g('teleportTo', r.pos.x, r.pos.y, r.pos.z, 2.5); await frames(3);
check(/get in/i.test(await prompt()), `rover prompt: "${(await prompt()).slice(0, 40)}"`);
await press('KeyE'); await frames(3);
check((await g('rover')).driving, 'E gets in');
const p0 = (await g('state')).pos;
await page.keyboard.down('KeyW'); await frames(90); await page.keyboard.up('KeyW'); await frames(2);
const p1 = (await g('state')).pos;
check(dist(p0, p1) > 8, `W drives it a good way (${dist(p0, p1).toFixed(1)} m in 1.5 s)`);
await page.screenshot({ path: '.shots/rover-driving.png' });
await press('KeyE'); await frames(3);
check(!(await g('rover')).driving, 'E gets out');

// 4. The Fragment
const v = (await g('mooladri')).valley;
await g('teleportTo', v.x, v.y, v.z, 7); await frames(4);
await page.mouse.down({ button: 'right' }); await frames(70); await page.mouse.up({ button: 'right' }); await frames(3);
check((await g('rover')).scanned, 'holding Scan on the Fragment scans it');
check((await goal()) === 'launch_pad', `the goal moves on (${await goal()})`);
check((await g('codex')).includes('quantum_fragment'), 'the Fragment joins the Codex');
await page.screenshot({ path: '.shots/fragment.png' });

check(errs.length === 0, `no page errors${errs.length ? ': ' + errs[0] : ''}`);
console.log(checks.join('\n'));
await browser.close();
process.exit(checks.some((c) => c.startsWith('FAIL')) ? 1 : 0);
