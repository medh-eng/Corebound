// Help for old graphics cards: safe mode (?safe=1) and what we say when the card stops drawing.
export const SAFE_MODE = {
  pixelRatio: 0.6,      // draw smaller than the screen, then stretch
  maxFps: 30,           // leaves the card some rest between pictures
  plantDensity: 0.35,   // share of the grass and ferns
};

export const GRAPHICS_LOST = {
  title: 'The graphics card stopped drawing',
  saved: 'Your game has been saved.',
  help: 'Safe mode draws a simpler, lighter picture. If nothing appears after restarting, close Chrome completely, open it again and choose Continue.',
  safe: 'Restart in safe mode',
  plain: 'Restart normally',
};

export const START_FAILED = 'If the game worked before, close Chrome completely, open it again and try this address with ?safe=1 on the end.';
