// Character config tests import extensionless files (Metro style), so bundle them first with esbuild.
// esbuild ships inside Expo's dependency tree; if it is missing, the test is skipped with a clear message.
const path = require('path');
const os = require('os');
const fs = require('fs');
const { spawnSync } = require('child_process');

let esbuild;
try {
  esbuild = require('esbuild');
} catch (e) {
  console.log('Skipping character tests: esbuild not found. Run "npm install" first (or "npm i -D esbuild").');
  process.exit(0);
}

const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'shrimpy-')), 'character.test.mjs');
esbuild.buildSync({
  entryPoints: [path.join(__dirname, '..', 'tests', 'character.test.mjs')],
  bundle: true,
  platform: 'node',
  format: 'esm',
  outfile: out,
  logLevel: 'warning',
});
const res = spawnSync(process.execPath, ['--no-warnings', '--test', out], { stdio: 'inherit' });
process.exit(res.status === null ? 1 : res.status);
