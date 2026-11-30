// main.ts — the hand-in program for Emberfall Hollow (Node 22, stdlib only).
// It copies game/ and screenshots/ from beside this file into the output
// directory and writes dossier.json with the vendored make.fun library.
// The output directory comes from MAKEFUN_OUTPUT_DIR and nothing else:
// the program throws when it is unset and never falls back to ./output.
// Outside the grader: MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, chmodSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outDir) {
  throw new Error('MAKEFUN_OUTPUT_DIR is not set; refusing to write anywhere else');
}

// Create the output directory (recursive mkdir only — never remove it).
mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, buildDossier(outDir, caps));
  // The dossier file itself is the only chmod in this program, and it is
  // guarded: a grader-owned directory must never make a write fail.
  try {
    chmodSync(dossierPath, 0o644);
  } catch {
    // Permissions are best-effort only; the dossier bytes are what matter.
  }
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(refusalReport(outDir, caps));
  process.exitCode = 1;
}

// ---- refusal detail helpers (used only to explain a DossierError) ----

import { lstatSync, openSync, readSync, closeSync, readdirSync } from 'node:fs';

/**
 * A short human-readable report of why buildDossier refused this entry:
 * every cap it can check by listing directories and reading the first
 * bytes of each screenshot. Only runs after a DossierError, never on the
 * happy path, so it cannot change the dossier bytes.
 */
function refusalReport(dir: string, caps: DossierCaps): string {
  const lines: string[] = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const stack: string[] = [''];
  try {
    while (stack.length > 0) {
      const rel = stack.pop() as string;
      for (const e of readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true })) {
        entries++;
        const path = rel === '' ? e.name : `${rel}/${e.name}`;
        const st = lstatSync(join(gameDir, path));
        if (st.isDirectory()) stack.push(path);
        else if (st.isFile()) bytes += st.size;
        else lines.push(`dossier: game/${path} is not a plain file`);
        if (Buffer.byteLength(path) > 1000) lines.push(`dossier cap: game/${path} is over 1000 path bytes`);
      }
    }
  } catch {
    lines.push('dossier: game/ cannot be read');
  }
  if (entries > (caps.game_max_files ?? 993)) lines.push(`dossier cap: game/ has ${entries} entries (max ${caps.game_max_files ?? 993})`);
  if (bytes > (caps.game_max_bytes ?? 50331648)) lines.push(`dossier cap: game/ is ${bytes} bytes (max ${caps.game_max_bytes ?? 50331648})`);
  const shotsDir = join(dir, 'screenshots');
  try {
    const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
    const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) lines.push('dossier: screenshots/ holds no image');
    if (shots.length > maxShots) lines.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots})`);
    const pngHead = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of shots) {
      const path = join(shotsDir, name);
      const size = lstatSync(path).size;
      if (size > maxShotBytes) lines.push(`dossier cap: screenshots/${name} is ${size} bytes (max ${maxShotBytes})`);
      const head = Buffer.alloc(8);
      const fd = openSync(path, 'r');
      try {
        readSync(fd, head, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      if (!head.equals(pngHead) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        lines.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  } catch {
    lines.push('dossier: screenshots/ cannot be read');
  }
  return lines.length === 0 ? 'main.ts: buildDossier refused without further detail' : lines.join('\n');
}

