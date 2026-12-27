#!/usr/bin/env node
// SOC Cartoon Pro CLI:
//   node cartoon.mjs inspect clips/beat01_uppercut.js 0.2 1.3 0.1   (Live 0.1s beat inspection — zero MP4!)
//   node cartoon.mjs audit clips/demo_10s.js
//   node cartoon.mjs stills clips/demo_10s.js
//   node cartoon.mjs determinism clips/demo_10s.js
//   node cartoon.mjs render clips/demo_10s.js
//   node cartoon.mjs render-fast clips/demo_10s.js [vo.wav] [chunk_sec=7]

import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const [cmd, clipArg, ...rest] = process.argv.slice(2);

if (!['inspect', 'stills', 'determinism', 'render', 'audit', 'render-fast'].includes(cmd) || !clipArg) {
  console.error('Usage:\n  node cartoon.mjs inspect <clips/name.js> <tStart> <tEnd> [step=0.1]\n  node cartoon.mjs <audit|stills|determinism|render|render-fast> <clips/name.js>');
  process.exit(1);
}

const clipPath = path.resolve(ROOT, clipArg);
if (!existsSync(clipPath)) {
  console.error('Clip not found:', clipPath);
  process.exit(1);
}

if (cmd === 'audit') {
  const auditor = path.join(ROOT, 'kit', 'audit_scene.py');
  const res = spawnSync('python3', [auditor, clipArg], { cwd: ROOT, stdio: 'inherit' });
  process.exit(res.status ?? 1);
}
if (cmd === 'render-fast') {
  const chunker = path.join(ROOT, 'kit', 'chunk_render.py');
  const res = spawnSync('python3', [chunker, clipArg, ...rest], { cwd: ROOT, stdio: 'inherit' });
  process.exit(res.status ?? 1);
}
if (cmd === 'inspect') {
  const inspector = path.join(ROOT, 'kit', 'live_inspect.py');
  const res = spawnSync('python3', [inspector, clipArg, rest[0] || '0.0', rest[1] || '1.1', rest[2] || '0.1'], { cwd: ROOT, stdio: 'inherit' });
  process.exit(res.status ?? 1);
}

const driver = path.join(ROOT, 'kit', 'capture_driver.py');
const res = spawnSync('python3', [driver, cmd, clipArg], { cwd: ROOT, stdio: 'inherit' });
process.exit(res.status ?? 1);
