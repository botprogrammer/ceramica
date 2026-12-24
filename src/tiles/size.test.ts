import { describe, expect, it } from 'vitest';
import { readSide, sameSize, sizeOf, sizeText } from './size';

describe('readSide', () => {
  it.each([['50', 50], ['597', 597], ['3000', 3000], [' 600 ', 600], ['0600', 600]])('reads %j', (text, mm) => {
    expect(readSide(text)).toBe(mm);
  });
  it.each(['', ' ', '0', '49', '3001', '99999999', '-600', '597.5', '1,200', '2 ft', '60cm', '1e3', '0x100', 'abc'])('refuses %j', (text) => {
    expect(readSide(text)).toBeNull();
  });
});

describe('sizeOf', () => {
  it('gives the same tile whichever side was typed first', () => {
    expect(sizeOf(450, 900)).toEqual([900, 450]);
    expect(sameSize(sizeOf(450, 900), sizeOf(900, 450))).toBe(true);
    expect(sizeText(sizeOf(900, 450))).toBe('450 × 900');
  });
});
