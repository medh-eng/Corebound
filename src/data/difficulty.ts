// The three difficulty levels (GDD §16; numbers agreed with the Commander 2026-12-03). Standard is the game as
// first built. Chosen with a new game and changeable at any time from the pause menu.
import { SURVIVAL } from './items';

export type DifficultyId = 'calm' | 'standard' | 'engineer';

export interface Difficulty {
  name: string;
  note: string;
  airTime: number;      // × how long a full suit tank lasts outside
  suitDrain: number;    // × how fast suit power drains
  pollution: number;    // × how fast machines dirty the world (cleaning is never changed)
  faults: number;       // × how often machines need attention (0 = never)
  wakeOxygen: number;   // suit oxygen after a blackout (nothing is ever lost)
}

export const DIFFICULTY: Record<DifficultyId, Difficulty> = {
  calm: {
    name: 'Calm', note: 'Air lasts twice as long, pollution builds half as fast and machines never break down.',
    airTime: 2, suitDrain: 0.5, pollution: 0.5, faults: 0, wakeOxygen: SURVIVAL.wakeOxygen,
  },
  standard: {
    name: 'Standard', note: 'Jivagraha as intended.',
    airTime: 1, suitDrain: 1, pollution: 1, faults: 1, wakeOxygen: SURVIVAL.wakeOxygen,
  },
  engineer: {
    name: 'Engineer', note: 'A quarter less air, faster pollution, more breakdowns and a weaker wake after a blackout.',
    airTime: 0.75, suitDrain: 1, pollution: 1.25, faults: 1.5, wakeOxygen: 0.2,
  },
};

export const DIFFICULTY_IDS = Object.keys(DIFFICULTY) as DifficultyId[];

export const DIFFICULTY_LABEL = 'Difficulty';

/** A saved or typed value, or Standard when it is missing or unknown. */
export const asDifficulty = (v: unknown): DifficultyId => (DIFFICULTY_IDS.includes(v as DifficultyId) ? (v as DifficultyId) : 'standard');
