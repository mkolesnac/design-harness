/**
 * What the keep-run hook saves: the run the payload's session is on, the answers an
 * `AskUserQuestion` call brought, and the run's folder. Which answers are withheld:
 * `tools/run/runLib.mjs` → `answersOf`.
 *
 * Unlike the other hooks it does not wait for design-harness.json: `/design-harness:init`
 * runs before the file is written. Its gate is the saved run itself: a session that
 * started or resumed none has nothing to save.
 */
import { answersOf } from '../../tools/run/runLib.mjs';
import { currentRun, keep } from '../../tools/run/runStore.mjs';
import { projectContext } from '../projectRoot.mjs';
import { sessionRoot } from './gate.mjs';

/** Saves what `payload` brings to its session's run; returns the run, or null where there is none. */
export function keepRun(payload, { env = process.env, cwd = process.cwd() } = {}) {
  if (!payload || typeof payload.session_id !== 'string') return null;
  const root = sessionRoot(payload, { env, cwd });
  if (!root) return null;
  const { stateDir } = projectContext(root);
  const run = currentRun(stateDir, payload.session_id);
  if (!run) return null;
  const answers = payload.tool_name === 'AskUserQuestion' ? answersOf(payload.tool_input, payload.tool_response) : [];
  keep(stateDir, run, answers);
  return run;
}
