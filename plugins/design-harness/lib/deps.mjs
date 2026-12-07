/**
 * The plugin's own npm dependencies, resolved from its package.json (never from
 * the consuming project): sharp for reading and cutting pictures, resvg for
 * rendering SVG. A missing package is a HarnessError that says how to install
 * it, rather than a bare module-not-found.
 */
import { createRequire } from 'node:module';
import { join } from 'node:path';

import { PLUGIN_ROOT } from './config.mjs';
import { HarnessError } from './errors.mjs';

function load(name, pluginRoot) {
  const require = createRequire(join(pluginRoot, 'package.json'));
  try {
    return require(name);
  } catch (err) {
    throw new HarnessError(
      `${name} could not be loaded from the plugin's dependencies (${pluginRoot}/node_modules): ${err.message}. ` +
        'Run `npm ci` in the plugin root, and `design-harness doctor` to check.',
    );
  }
}

/** sharp, from the plugin's node_modules. */
export function loadSharp(pluginRoot = PLUGIN_ROOT) {
  return load('sharp', pluginRoot);
}

/** @resvg/resvg-js, from the plugin's node_modules. */
export function loadResvg(pluginRoot = PLUGIN_ROOT) {
  return load('@resvg/resvg-js', pluginRoot);
}
