// M4 slice 5: the launch pad, the starter ship, fuel, the launch checks and the lift-off. Numbers are starting values (tune after play).
// SARATHI's lift-off lines are LIFTOFF_LINES in scenes.ts (T-022).
import type { ItemId } from './items';

/** Parts delivered to the pad (E, from the backpack) to assemble the starter ship. */
export const SHIP_COST: Partial<Record<ItemId, number>> = { iron_plate: 20, silicon: 10 };

/** Fuel loaded at the pad: hydrogen from the electrolyzer, oxygen from canisters. */
export const FUEL: Partial<Record<ItemId, number>> = { hydrogen: 12, o2_canister: 6 };

export const LAUNCH = {
  clearRadius: 8,        // metres round the pad that must be free of the rover
  reach: 6.5,            // metres from the pad's centre you can use it (the pad is wide)
  countdown: 5,          // seconds of engine build-up
  burn: 18,              // seconds from ignition to the fade
  climbRadii: 2.8,       // how high the ship gets, in planet radii, by the end of the burn
  fadeSeconds: 2.5,
  lines: { ship_ready: 0, launch_check: 1.5, rise: 8, next_world: 14 } as Record<string, number>,   // seconds after ignition
};

export const LAUNCH_TEXT = {
  checks: 'Launch checks',
  shipOk: 'Starter ship assembled',
  fuelOk: 'Fuel tanks full',
  cargoOk: 'Fragment reading aboard',
  clearOk: 'Pad clear',
  clearFix: 'Move the rover away from the pad',
  cargoFix: 'Scan the Quantum Fragment first',
  endTitle: 'To be continued',
  endBody: 'Taptashila waits. Jivagraha, and everything you rebuilt there, will still be here when you come back.',
  keep: 'Keep playing',
  credits: 'Credits',
  padBuilt: 'The pad is down. The starter ship needs twenty iron plates and ten silicon, and then fuel: hydrogen and oxygen.',
  shipBuilt: 'The starter ship stands on the pad. Now fuel: twelve hydrogen from the electrolyzer and six oxygen canisters.',
};
