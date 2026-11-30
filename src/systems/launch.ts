// Rules for the launch pad (no Three.js): what is missing, the launch checks, and how the ship climbs.
import type { ItemId } from '../data/items';
import { LAUNCH, LAUNCH_TEXT } from '../data/launch';

export type Parts = Partial<Record<ItemId, number>>;

/** What `have` still lacks to cover `cost` (empty when it is covered). */
export function missing(cost: Parts, have: (id: ItemId) => number): Parts {
  const out: Parts = {};
  for (const [id, n] of Object.entries(cost) as [ItemId, number][]) { const s = n - have(id); if (s > 0) out[id] = s; }
  return out;
}

/** Moves as much of `cost` as `have` allows into `loaded`; returns how much of each was taken. */
export function loadInto(cost: Parts, loaded: Parts, have: (id: ItemId) => number): Parts {
  const took: Parts = {};
  for (const [id, n] of Object.entries(cost) as [ItemId, number][]) {
    const t = Math.min(n - (loaded[id] ?? 0), have(id));
    if (t > 0) { loaded[id] = (loaded[id] ?? 0) + t; took[id] = t; }
  }
  return took;
}

export const isFull = (cost: Parts, loaded: Parts) => Object.entries(cost).every(([id, n]) => (loaded[id as ItemId] ?? 0) >= (n as number));

export interface CheckInput { shipBuilt: boolean; fuelFull: boolean; fragmentScanned: boolean; roverDistance: number | null }
export interface Check { id: string; ok: boolean; label: string; fix?: string }

/** SARATHI's launch checks, in order. All must pass before lift-off. */
export function launchChecks(i: CheckInput): Check[] {
  const clear = i.roverDistance === null || i.roverDistance > LAUNCH.clearRadius;
  return [
    { id: 'ship', ok: i.shipBuilt, label: LAUNCH_TEXT.shipOk },
    { id: 'fuel', ok: i.fuelFull, label: LAUNCH_TEXT.fuelOk },
    { id: 'cargo', ok: i.fragmentScanned, label: LAUNCH_TEXT.cargoOk, fix: LAUNCH_TEXT.cargoFix },
    { id: 'clear', ok: clear, label: LAUNCH_TEXT.clearOk, fix: LAUNCH_TEXT.clearFix },
  ];
}
export const allClear = (checks: Check[]) => checks.every((c) => c.ok);

/** Height above the pad `t` seconds after ignition: steady acceleration, `climbRadii` planet radii at the end of the burn. */
export function climb(t: number, planetRadius: number): number {
  const a = (2 * LAUNCH.climbRadii * planetRadius) / (LAUNCH.burn * LAUNCH.burn);
  return 0.5 * a * Math.min(t, LAUNCH.burn) ** 2;
}
