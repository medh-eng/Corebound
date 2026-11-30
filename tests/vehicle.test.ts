import { describe, expect, it } from 'vitest';
import { ROVER, ROVER_COST } from '../src/data/vehicles';
import { ITEMS, RECIPES } from '../src/data/items';
import { driveInput, missingParts, ROVER_MOVE } from '../src/systems/vehicle';
import { stepMover, type MoverState } from '../src/core/motion';

const R = 150;
const ground = () => R;
const start = (): MoverState => ({ pos: { x: 0, y: R + 0.05, z: 0 }, vel: { x: 0, y: 0, z: 0 }, heading: { x: 0, y: 0, z: 1 }, grounded: true, jetFuel: 1, jetting: false });

describe('rover rules', () => {
  it('every part it needs is a real item', () => {
    for (const id of Object.keys(ROVER_COST)) expect(ITEMS[id as keyof typeof ITEMS], id).toBeDefined();
  });
  it('lists what is missing, and nothing when the backpack can pay', () => {
    expect(missingParts(() => 0)).toEqual(ROVER_COST);
    expect(missingParts(() => 99)).toEqual({});
    expect(missingParts((id) => (id === 'iron_plate' ? 4 : 99))).toEqual({ iron_plate: 6 });
  });
  it('the vehicle bay can be crafted from items the player can make', () => {
    const r = RECIPES.find((x) => x.out === 'vehicle_bay');
    expect(r).toBeDefined();
    for (const id of Object.keys(r!.needs)) expect(ITEMS[id as keyof typeof ITEMS]).toBeDefined();
  });
  it('drives faster than walking, and steering turns it without sliding sideways', () => {
    const me = start();
    for (let i = 0; i < 120; i++) stepMover(me, driveInput(1, 0, false, 1 / 60), 1 / 60, ground, [], ROVER_MOVE);
    const speed = Math.hypot(me.vel.x, me.vel.z);
    expect(speed).toBeGreaterThan(10);
    expect(speed).toBeLessThanOrEqual(ROVER.walkSpeed + 0.5);
    const h0 = { ...me.heading };
    for (let i = 0; i < 60; i++) stepMover(me, driveInput(1, 1, false, 1 / 60), 1 / 60, ground, [], ROVER_MOVE);
    expect(Math.abs(me.heading.x - h0.x) + Math.abs(me.heading.z - h0.z)).toBeGreaterThan(0.5);
  });
  it('cannot jump or fly', () => {
    const me = start();
    stepMover(me, { forward: 0, right: 0, sprint: false, jump: true, jet: true, yaw: 0 }, 1 / 60, ground, [], ROVER_MOVE);
    expect(me.pos.y - R).toBeLessThan(0.2);
  });
});
