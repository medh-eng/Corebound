// Rules for the rover (no Three.js): what it costs, whether the backpack can pay, and how it drives.
import { ROVER, ROVER_COST } from '../data/vehicles';
import type { ItemId } from '../data/items';
import { DEFAULT_MOVE, type MoveInput, type MoveParams } from '../core/motion';

/** Movement numbers for the rover: heavy and wide, no jumping, no jetpack. */
export const ROVER_MOVE: MoveParams = {
  ...DEFAULT_MOVE,
  walkSpeed: ROVER.walkSpeed,
  sprintSpeed: ROVER.sprintSpeed,
  jumpSpeed: 0,
  jetAccel: 0,
  jetBurn: 0,
  jetRecharge: 0,
  bodyRadius: ROVER.bodyRadius,
};

/** What is still missing from `have` to assemble the rover (empty when it can be built). */
export function missingParts(have: (id: ItemId) => number): Partial<Record<ItemId, number>> {
  const out: Partial<Record<ItemId, number>> = {};
  for (const [id, n] of Object.entries(ROVER_COST) as [ItemId, number][]) {
    const short = n - have(id);
    if (short > 0) out[id] = short;
  }
  return out;
}

/** Keys to a rover move: W/S drive, A/D steer (right steer is a negative turn, as with the mouse). */
export function driveInput(fwd: number, steer: number, sprint: boolean, dt: number): MoveInput {
  return { forward: fwd, right: 0, sprint, jump: false, jet: false, yaw: -steer * ROVER.turnRate * dt };
}
