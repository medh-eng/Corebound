# T-044: Slice-3 text polish

## Delivery note

```ts
export const DELIVERY_NOTE = {
  task: 'T-044: Four polished lines and two keep decisions, covering all six requested items.',
  basis: 'Checked against current valley.ts, story.ts, GUARDIAN_LINES, chapter1.ts and the Mooladri and root-valley Codex entries.',
  source_drift: 'The task quotes the former slice-3 done goal; current story.ts uses done after lift-off, so that current ending is kept.',
  doubt: 'Please confirm whether the retired valley-path line needs a new target; it must not replace the current chapter-ending goal.',
};
```

## Six decisions

```ts
export const SLICE3_POLISH = {
  guardian_find: 'Follow the pale-green beam to the forest valley.',
  valley_calm: 'keep',
  done: 'keep',
  bloom_spores_none: 'Collect a bloom with the laser, then bring it here.',
  drill_place_on_root: 'Place the drill clear of the marked roots.',
  mystery_after_calm: 'Something below the valley glows differently from the rocks around it.',
};
```

## Text kept from the current source

```ts
export const KEEP_TEXT = {
  valley_calm: 'Give Mooladri time to settle',
  done: 'Chapter 1 is complete. Jivagraha is yours to keep growing; Taptashila waits',
};
```

## Director handoff

```ts
export const DIRECTOR_HANDOFF = {
  guardian_find: 'Use for the guardian_find goal text while the pale-green beam marks the forest valley; it reveals no calming step.',
  valley_calm: 'Keep the short waiting instruction during Mooladri\'s settling animation; it promises no immediate opening or exact countdown.',
  done: 'Keep the current post-launch done text; the task\'s older valley-path sentence no longer occupies this goal.',
  progression: 'Retain the vehicle-bay, rover, scan and launch progression after calming; this delivery adds no intermediate completion goal.',
  bloom_spores_none: 'Use only at an active planting spot when no bloom is carried; the line keeps the existing laser collection action.',
  drill_place_on_root: 'Use only when placement overlaps a mapped root; move the drill site while leaving the roots in place.',
  mystery_after_calm: 'This is the descriptive key for the requested mystery line, not a proposed new engine identifier.',
  mystery_timing: 'Use the mystery line after calming and before identifying the object below; it gives neither a name nor an explanation.',
  scene_lines: 'Keep GUARDIAN_LINES, VALLEY_STEPS and STEP_DONE_LINE unchanged; the existing scene dialogue already joins the four steps.',
  controls: 'No new input key is named; the existing prompt controls and phone wording remain applicable.',
  recording: 'These edits are goal or prompt text; this delivery adds no SARATHI recording rows or spoken scene replacements.',
  scope: 'Writing delivery for review; the Director chooses the final UI targets and integrates approved changes.',
};
```
