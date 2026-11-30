// M4 slice 4: the vehicle bay, the rover and the Quantum Fragment. Numbers are starting values (tune after play).
import type { ItemId } from './items';

/** Parts the vehicle bay needs to assemble the rover (taken from the backpack with E). */
export const ROVER_COST: Partial<Record<ItemId, number>> = { iron_plate: 10, silicon: 6, battery: 1 };

/** How the rover drives. A and D turn it (it does not strafe); it cannot jump or use the jetpack. */
export const ROVER = {
  walkSpeed: 13,
  sprintSpeed: 22,
  turnRate: 1.7,        // radians per second at full steer
  bodyRadius: 1.5,      // it is wide: trees and rocks stop it sooner than they stop you
  getInRange: 4.2,      // metres from the parked rover
  parkRadius: 1.8,      // the parked rover blocks the way like a machine
  camDist: 11,          // the camera pulls back a little while driving
  bayGap: 5.5,          // where the new rover appears: this far beside the bay
};

/** The Quantum Fragment, in the middle of Mooladri's valley. Scan it with the scanner (hold right mouse). */
export const FRAGMENT = {
  scanRange: 40,        // metres
  glowRadius: 1.4,      // metres: how big it is to aim at
  height: 1.3,          // metres above the valley floor
};

export const VEHICLE_LINES = {
  bayPlaced: 'The bay is down. I left a clear approach on one side. A vehicle needs a way out as well as a way in.',
  roverNeeds: (parts: string) => `Rover parts needed: ${parts}. The bay takes them from your backpack.`,
  roverBuilt: 'Rover assembled. Pick a landmark before you set off. The horizon is closer than it looks, and the valley lies past the great tree.',
  getIn: 'Rover engaged. W and S drive, A and D steer, Shift for more speed, E to get out.',
  fragmentSeen: 'That light in the valley does not match any mineral I know. Get close and scan it.',
  fragmentScanned: 'It is not a mineral. It reads like a key, or a map. The signal points away from Jivagraha. We will need a ship.',
  tooFar: 'Rover parked. I will keep an eye on it.',
};
