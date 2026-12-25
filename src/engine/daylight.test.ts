import { describe, expect, it } from 'vitest';
import { findRoom, rooms } from '../data/rooms';
import { lightFor, tilesLightness } from './daylight';

describe('the light in a room', () => {
  it('is the same for every floor, unless the room asks for more', () => {
    for (const room of rooms) {
      expect(lightFor(room, 0)).toEqual({ exposure: room.exposure, sun: 1, sky: 1, fill: 0, bounce: 0.45, evening: 1.2, lamps: 1, view: 14, sunColor: '#fff4e2', lampColor: '#fff0df' });
      expect(lightFor(room, 1)).toEqual(lightFor(room, 0));
    }
  });

  it('changes what the room asks to change, and nothing else', () => {
    const plain = rooms[0];
    const changed = lightFor({ ...plain, light: { sky: 0.5, bounce: 2, lamps: 1.4, lampColor: '#ffffff' } }, 0.5);
    expect(changed).toEqual({ ...lightFor(plain, 0.5), sky: 0.5, bounce: 0.9, lamps: 1.4, lampColor: '#ffffff' });
  });

  it('counts tiled walls by their area, and painted ones not at all', () => {
    const bath = findRoom('bathroom-cosy-dark-luxury')!, living = findRoom('living-grand-dark-luxury')!;
    expect(tilesLightness(bath, 0, null)).toBe(0);
    expect(tilesLightness(bath, 0.3, 0.3)).toBeCloseTo(0.3);
    expect(tilesLightness(bath, 0, 1)).toBeGreaterThan(0.6); // small floor, four walls
    expect(tilesLightness(bath, 0.9, 0)).toBe(0.9); // a white floor between black walls
    expect(tilesLightness(living, 0, 1)).toBeLessThan(0.25); // large floor, one wall with glass in it
  });

  it('in a dark room is opened up for a black floor and closed down for a white one', () => {
    const room = findRoom('living-cosy-dark-luxury')!;
    const black = lightFor(room, 0.05), grey = lightFor(room, 0.5), white = lightFor(room, 0.9);
    expect(black).toMatchObject(room.daylight!.onBlack);
    expect(white).toMatchObject(room.daylight!.onWhite);
    expect(black.exposure).toBeGreaterThan(grey.exposure);
    expect(grey.exposure).toBeGreaterThan(white.exposure);
  });
});
