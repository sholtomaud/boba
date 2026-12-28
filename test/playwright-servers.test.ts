import assert from 'node:assert/strict';
import test from 'node:test';
import config from '../template/playwright.config.js';

// Vite 8.4+ exits when a second preview server starts for the same project,
// config file and mode, so each preview server needs a mode of its own.
test('each Playwright preview server runs in its own Vite mode', () => {
  const modes = config.webServer
    .map(({ command }) => command.match(/npm run preview -- (.*)$/)?.[1])
    .filter((args) => args !== undefined)
    .map((args) => args.match(/--mode (\S+)/)?.[1] ?? 'production');

  assert.equal(modes.length, 2);
  assert.equal(new Set(modes).size, modes.length, `modes: ${modes}`);
});
