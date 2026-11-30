import { describe, expect, it } from 'vitest';
import { FUEL, LAUNCH, SHIP_COST } from '../src/data/launch';
import { ITEMS, RECIPES } from '../src/data/items';
import { allClear, climb, isFull, launchChecks, loadInto, missing } from '../src/systems/launch';

describe('launch rules', () => {
  it('every ship part and fuel is a real item the player can get', () => {
    for (const id of [...Object.keys(SHIP_COST), ...Object.keys(FUEL)]) expect(ITEMS[id as keyof typeof ITEMS], id).toBeDefined();
    const r = RECIPES.find((x) => x.out === 'launch_pad');
    expect(r).toBeDefined();
    for (const id of Object.keys(r!.needs)) expect(ITEMS[id as keyof typeof ITEMS]).toBeDefined();
  });
  it('loads fuel in steps and knows when the tanks are full', () => {
    const loaded: Record<string, number> = {};
    let have: Record<string, number> = { hydrogen: 5, o2_canister: 2 };
    const take = (id: string) => have[id] ?? 0;
    loadInto(FUEL, loaded, take);
    expect(isFull(FUEL, loaded)).toBe(false);
    expect(missing(FUEL, (id) => loaded[id] ?? 0)).toEqual({ hydrogen: 7, o2_canister: 4 });
    have = { hydrogen: 99, o2_canister: 99 };
    const took = loadInto(FUEL, loaded, take);
    expect(took).toEqual({ hydrogen: 7, o2_canister: 4 });
    expect(isFull(FUEL, loaded)).toBe(true);
    expect(loadInto(FUEL, loaded, take)).toEqual({});
  });
  it('launch checks need the ship, fuel, the Fragment and a clear pad', () => {
    const ok = { shipBuilt: true, fuelFull: true, fragmentScanned: true, roverDistance: null };
    expect(allClear(launchChecks(ok))).toBe(true);
    expect(allClear(launchChecks({ ...ok, fuelFull: false }))).toBe(false);
    expect(allClear(launchChecks({ ...ok, fragmentScanned: false }))).toBe(false);
    expect(allClear(launchChecks({ ...ok, roverDistance: LAUNCH.clearRadius - 1 }))).toBe(false);
    expect(allClear(launchChecks({ ...ok, roverDistance: LAUNCH.clearRadius + 1 }))).toBe(true);
  });
  it('the ship climbs smoothly and ends about 2.8 planet radii up', () => {
    expect(climb(0, 150)).toBe(0);
    expect(climb(LAUNCH.burn / 2, 150)).toBeLessThan(climb(LAUNCH.burn, 150) / 3);
    expect(climb(LAUNCH.burn, 150)).toBeCloseTo(150 * LAUNCH.climbRadii, 3);
    expect(climb(LAUNCH.burn + 10, 150)).toBe(climb(LAUNCH.burn, 150));
  });
});
