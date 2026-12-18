import { describe, expect, test } from 'vitest';

import { handoverNote, isAttendedCloud, servedNote } from './handover.mjs';

const isPicture = (p) => p.endsWith('.png');

describe('isAttendedCloud', () => {
  test('a cloud session with someone there', () => {
    expect(isAttendedCloud({ CLAUDE_CODE_REMOTE: 'true' })).toBe(true);
    expect(isAttendedCloud({ CLAUDE_CODE_REMOTE: 'true', CLAUDE_CODE_SESSION_ATTENDED: '1' })).toBe(true);
  });

  test('not on the owner own machine, nor in an unattended cloud session', () => {
    expect(isAttendedCloud({})).toBe(false);
    expect(isAttendedCloud({ CLAUDE_CODE_REMOTE: 'false' })).toBe(false);
    expect(isAttendedCloud({ CLAUDE_CODE_REMOTE: 'true', CLAUDE_CODE_SESSION_ATTENDED: '0' })).toBe(false);
  });
});

describe('handoverNote', () => {
  test('pictures are attached, with a private page where nothing can be attached', () => {
    const note = handoverNote(['/s/looks.png'], isPicture);
    expect(note).toMatch(/^a cloud session: /);
    expect(note).toMatch(/Attach the picture to the message that asks about it/);
    expect(note).toMatch(/where you have no such tool, publish them on a private page/);
    expect(note).not.toMatch(/Publish/);
    expect(handoverNote(['/s/a.png', '/s/b.png'], isPicture)).toMatch(/Attach each of the 2 pictures to the message that asks about them/);
  });

  test('pages are published as private pages, their address in place of the path', () => {
    const note = handoverNote(['/s/compare.html'], isPicture);
    expect(note).toMatch(/Publish the page as a private page, with every file it loads/);
    expect(note).toMatch(/in place of the path/);
    expect(note).not.toMatch(/Attach/);
  });

  test('a mix says both', () => {
    const note = handoverNote(['/s/a.png', '/s/b.html', '/s/c.html'], isPicture);
    expect(note).toMatch(/Attach the picture/);
    expect(note).toMatch(/Publish each of the 2 pages/);
  });
});

describe('servedNote', () => {
  test('says the address reaches no one, then what to do instead', () => {
    expect(servedNote('publish the folder.')).toBe(
      'a cloud session: this address answers only on the cloud machine, and the owner cannot open it; publish the folder.',
    );
  });
});
