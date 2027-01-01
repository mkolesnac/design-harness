/**
 * Holds a session of `calibrate.mjs` to its number of pictures, whatever it asks for: both sides of
 * the comparison get the same. Loaded into every node process of the session (`NODE_OPTIONS
 * --import`), it counts the calls to the image API that gave a picture, in files of the folder
 * PICTURE_CAP_FOLDER, at most PICTURE_CAP of them, and refuses the next one. It notes
 * neither the key nor the picture.
 */
import { closeSync, openSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const { PICTURE_CAP_FOLDER: folder, PICTURE_CAP: most } = process.env;
const ask = globalThis.fetch;

/** The first free place of the page's, taken, or null where none is left. */
function take() {
  for (let i = 1; i <= Number(most); i++) {
    const place = join(folder, String(i));
    try {
      closeSync(openSync(place, 'wx'));
      return place;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
    }
  }
  return null;
}

if (folder) {
  globalThis.fetch = async (url, options) => {
    if (!/openai\.com.*\/images\//.test(String(url?.url ?? url))) return ask(url, options);
    const place = take();
    if (!place) throw new Error(`up to ${most} images: all ${most} are made`);
    try {
      const answer = await ask(url, options);
      if (!answer.ok) rmSync(place, { force: true });
      return answer;
    } catch (e) {
      rmSync(place, { force: true });
      throw e;
    }
  };
}
