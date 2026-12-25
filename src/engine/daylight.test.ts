import { describe, expect, it } from 'vitest';
import { findRoom, rooms } from '../data/rooms';
import { lightFor } from './daylight';

describe('the light in a room', () => {
  it('is the same for every floor, unless the room asks for more', () => {
    for (const room of rooms) {
      expect(lightFor(room, 0)).toEqual({ exposure: room.exposure, sun: 1, fill: 0, bounce: 0.45, evening: 1.2, view: 14 });
      expect(lightFor(room, 1)).toEqual(lightFor(room, 0));
    }
  });

  it('in a dark room is opened up for a black floor and closed down for a white one', () => {
    const room = findRoom('living-cosy-dark-luxury')!;
    const black = lightFor(room, 0.05), grey = lightFor(room, 0.5), white = lightFor(room, 0.9);
    expect(black).toEqual(room.daylight?.onBlack);
    expect(white).toEqual(room.daylight?.onWhite);
    expect(black.exposure).toBeGreaterThan(grey.exposure);
    expect(grey.exposure).toBeGreaterThan(white.exposure);
  });
});
