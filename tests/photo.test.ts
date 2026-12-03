import { describe, expect, it } from 'vitest';
import { photoName } from '../src/ui/photo';

describe('photo file names', () => {
  it('uses the local date and time, padded to two figures', () => {
    expect(photoName(new Date(2026, 2, 5, 7, 4))).toBe('corebound-2026-03-05-0704.png');
    expect(photoName(new Date(2026, 11, 31, 23, 59))).toBe('corebound-2026-12-31-2359.png');
  });
});
