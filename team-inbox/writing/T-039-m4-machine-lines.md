# T-039: Chapter 1 research, machine and vehicle lines

## Delivery note

```ts
export const DELIVERY_NOTE = {
  task: 'T-039: Thirteen SARATHI lines in the three requested objects, with the exact requested IDs.',
  basis: 'Checked against lines.ts, chapter1.ts, scenes.ts, the Chapter 1 Codex entries and the GDD.',
  voice: 'One sentence of guidance, followed by at most one dry remark; British spelling and straight apostrophes throughout.',
  doubt: 'Please confirm which research and event triggers are active in the latest slices before wiring these lines.',
};
```

## Research complete

```ts
export const M4_RESEARCH_LINES = {
  vehicle_bay: 'Build a vehicle bay with a clear approach for the rover.',
  rover: 'Assemble a rover at the vehicle bay, and leave room for roots and creatures.',
  launch_pad: 'Choose a wide, clear site for the launch pad. The sky is a useful next direction.',
  seismic_scan: 'Hold Scan beside the valley to map the living roots before moving nearby drills.',
};
```

## First machine placement

```ts
export const M4_MACHINE_LINES = {
  vehicle_bay: 'Bring the rover\'s parts to the bay and press E to assemble it.',
  launch_pad: 'Bring the ship\'s parts to the pad and keep the launch area clear.',
  sabatier_reactor: 'Feed hydrogen to the powered reactor to make methane and help clear the air.',
};
```

## Vehicle and launch events

```ts
export const M4_EVENT_LINES = {
  rover_ready: 'Walk up to the rover and press E to get in. Your boots have earned a brief rest.',
  rover_enter: 'Choose a clear route and give plants and creatures room.',
  rover_exit: 'Check your oxygen and choose a clear walking route from the parked rover.',
  rover_far: 'Head back towards the shelter before sunset and check your oxygen. The horizon is already doing enough hiding.',
  ship_parts_ready: 'Check the ship assembly and its fuel supply before starting the launch checks.',
  fuel_ready: 'Complete the launch checks before lift-off; hydrogen and oxygen are loaded.',
};
```

## Director handoff

```ts
export const DIRECTOR_HANDOFF = {
  research: 'The four research IDs are writing targets from this task; this delivery creates no research nodes or unlock rules.',
  scan: 'Offer seismic_scan only once the scanning step can begin; it must not reveal the puzzle early through an unrelated unlock.',
  machines: 'Use each placement line the first time that machine is placed, as with the existing MACHINE_LINES.',
  ready: 'Use rover_ready after assembly; use rover_enter and rover_exit for their corresponding transitions rather than proximity alone.',
  far: 'The rover_far trigger combines more than 60 metres from base with approaching night; distance alone should not play it.',
  repetition: 'Please pace repeat vehicle remarks so frequent entry and exit cannot crowd out objective guidance.',
  parts: 'ship_parts_ready calls for checks without treating parts delivery as permission to lift off.',
  fuel: 'Hydrogen and oxygen remain the starter ship\'s fuel; Sabatier methane is not a substitute or an added launch requirement.',
  quantities: 'No parts counts, fuel amounts, movement speeds or ranges are added to the spoken lines; existing game data owns those values.',
  controls: 'Keep press E wording for existing phone conversion; Scan names the existing scanning action.',
  scenes: 'These event lines do not replace LIFTOFF_LINES or add a second launch checklist; integrate them without overlapping existing dialogue.',
  voices: 'Any recording rows should follow the approved final text and the existing group prefixes; this delivery adds no audio files.',
  scope: 'Writing delivery for Director review; event wiring, dialogue timing and in-game checks remain integration work.',
};
```
