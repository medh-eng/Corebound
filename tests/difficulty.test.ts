import { describe, expect, it } from 'vitest';
import { DIFFICULTY, asDifficulty, type DifficultyId } from '../src/data/difficulty';
import { SURVIVAL } from '../src/data/items';
import { HARMONY } from '../src/data/harmony';
import { addMachine, newBase, setDifficulty, tickBase, type BaseState, type Tick } from '../src/systems/base';
import { tickHarmony } from '../src/systems/harmony';

const outside: Tick = { dt: 10, inShelter: false, running: false, lasering: false, jetting: false, sunAt: () => 1, nearShelter: () => false };
const at = (id?: DifficultyId): BaseState => { const b = newBase(); b.oxygen = 1; if (id) setDifficulty(b, id); return b; };
const airUsed = (id?: DifficultyId) => { const b = at(id); tickBase(b, outside); return 1 - b.oxygen; };
const powerUsed = (id?: DifficultyId) => { const b = at(id); tickBase(b, outside); return 1 - b.power; };

describe('difficulty levels', () => {
  it('plays older saves, and unknown values, as Standard', () => {
    expect(asDifficulty(undefined)).toBe('standard');
    expect(asDifficulty('hard')).toBe('standard');
    expect(airUsed(undefined)).toBeCloseTo(10 / SURVIVAL.oxygenSeconds);
  });

  it('gives twice the air time on Calm and a quarter less on Engineer', () => {
    expect(airUsed('calm')).toBeCloseTo(airUsed('standard') / 2);
    expect(airUsed('engineer')).toBeCloseTo(airUsed('standard') / 0.75);
  });

  it('drains suit power half as fast on Calm only', () => {
    expect(powerUsed('calm')).toBeCloseTo(powerUsed('standard') / 2);
    expect(powerUsed('engineer')).toBeCloseTo(powerUsed('standard'));
  });

  it('wakes you with less air on Engineer and takes nothing', () => {
    for (const [id, air] of [['calm', SURVIVAL.wakeOxygen], ['standard', SURVIVAL.wakeOxygen], ['engineer', 0.2]] as const) {
      const b = at(id); b.oxygen = 0.0001;
      expect(tickBase(b, outside).blackout).toBe(true);
      expect(b.oxygen).toBeCloseTo(air);
    }
  });

  it('scales only the dirtying, never the cleaning', () => {
    const rise = (pollution: number, id: 'smelter' | 'bio_filter') => {
      const h = { air: 50, water: 50, soil: 50 }, idle = { ...h };
      tickHarmony(h, [id], 60, { pollution });
      tickHarmony(idle, [], 60);
      return h.air - idle.air;
    };
    expect(rise(0.5, 'smelter')).toBeCloseTo(HARMONY.emit.smelter!.air! / 2, 0);
    expect(rise(1.25, 'smelter')).toBeCloseTo(HARMONY.emit.smelter!.air! * 1.25, 0);
    expect(rise(0.5, 'bio_filter')).toBeCloseTo(rise(1, 'bio_filter'), 5);
  });

  it('never breaks machines on Calm, and clears breakdowns when you switch to it', () => {
    const b = at('standard');
    const m = addMachine(b, { id: 'smelter', pos: { x: 0, y: 0, z: 0 } });
    m.fault = true;
    setDifficulty(b, 'calm');
    expect(m.fault).toBeUndefined();
    b.harmony = { air: 100, water: 100, soil: 100 };
    expect(tickBase(b, { ...outside, random: () => 0 }).faults).toHaveLength(0);
  });

  it('breaks machines half as often again on Engineer', () => {
    // A roll just above the Standard chance for this tick: only Engineer's higher chance catches it.
    const roll = () => HARMONY.faultPerMinute.collapse * (outside.dt / 60) * 1.2;
    for (const [id, n] of [['standard', 0], ['engineer', 1]] as const) {
      const b = at(id);
      addMachine(b, { id: 'smelter', pos: { x: 0, y: 0, z: 0 } });
      b.harmony = { air: 100, water: 100, soil: 100 };
      expect(tickBase(b, { ...outside, random: roll }).faults).toHaveLength(n);
    }
    expect(DIFFICULTY.engineer.faults).toBe(1.5);
  });
});
