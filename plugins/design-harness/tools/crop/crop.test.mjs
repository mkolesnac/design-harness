import { describe, expect, test } from 'vitest';

import { parseCropArgs, parseRect, regionFor } from './cropLib.mjs';

describe('parseCropArgs', () => {
  test('reads the two files, the rectangle and the scale', () => {
    expect(parseCropArgs(['a.png', 'b.png', '--rect', '10,20,300,200', '--scale', '2'])).toEqual({
      input: 'a.png',
      output: 'b.png',
      rect: { left: 10, top: 20, width: 300, height: 200 },
      scale: 2,
      flatten: null,
    });
    expect(parseCropArgs(['a.png', 'b.png', '--rect', '0,0,5,5']).scale).toBe(1);
  });

  test('refuses a missing rectangle, a wrong file count, a bad scale and an unknown option', () => {
    expect(parseCropArgs(['a.png', 'b.png']).error).toMatch(/--rect is required/);
    expect(parseCropArgs(['a.png', '--rect', '0,0,5,5']).error).toMatch(/input and an output/);
    expect(parseCropArgs(['a.png', 'b.png', '--rect', '0,0,5,5', '--scale', '0']).error).toMatch(/--scale/);
    expect(parseCropArgs(['a.png', 'b.png', '--rect', '0,0,5,5', '--zoom']).error).toMatch(/unknown option/);
  });

  test('flattens on a colour, with or without a rectangle, and refuses a colour it cannot read', () => {
    expect(parseCropArgs(['a.png', 'b.png', '--flatten', '#0E4F3C'])).toEqual({
      input: 'a.png', output: 'b.png', rect: null, scale: 1, flatten: '#0E4F3C',
    });
    expect(parseCropArgs(['a.png', 'b.png', '--rect', '0,0,5,5', '--flatten', '#ffffff']).flatten).toBe('#ffffff');
    expect(parseCropArgs(['a.png', 'b.png', '--flatten', 'teal']).error).toMatch(/--flatten/);
  });
});

describe('parseRect', () => {
  test('takes four whole numbers with a non-zero width and height', () => {
    expect(parseRect(' 1, 2 ,3,4')).toEqual({ left: 1, top: 2, width: 3, height: 4 });
    expect(parseRect('1,2,3')).toBeNull();
    expect(parseRect('1,2,0,4')).toBeNull();
    expect(parseRect('1,2,-3,4')).toBeNull();
    expect(parseRect('1.5,2,3,4')).toBeNull();
    expect(parseRect(undefined)).toBeNull();
  });
});

describe('regionFor', () => {
  const size = { width: 2732, height: 1536 };

  test('scales a CSS-pixel box to a 2× capture', () => {
    expect(regionFor({ left: 100, top: 50, width: 400, height: 300 }, 2, size)).toEqual({ left: 200, top: 100, width: 800, height: 600 });
  });

  test('clips a box running past the right and bottom edges', () => {
    expect(regionFor({ left: 2600, top: 1400, width: 400, height: 400 }, 1, size)).toEqual({ left: 2600, top: 1400, width: 132, height: 136 });
  });

  test('refuses a box wholly outside the picture', () => {
    expect(regionFor({ left: 3000, top: 0, width: 10, height: 10 }, 1, size).error).toMatch(/outside the 2732×1536 picture/);
  });
});
