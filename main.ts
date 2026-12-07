// Midnight Ramen — the entry program (Node 22, standard library only).
// It hands the game in: copies this directory's game/ and screenshots/ to /output and
// writes /output/dossier.json, the summary the judge reads, with the vendored make.fun
// library. The game itself is plain static files a desktop browser loads offline.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps, as the kit's gate states them: the dossier is at most 1.5 MiB,
// at most 4 screenshots of 256 KiB each, game/ at most 993 entries and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** A short, plain list of what would make buildDossier refuse, for a local run. */
function quickProblems(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) found.push('game/index.html is missing');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string) => {
    for (const e of readdirSync(path, { withFileTypes: true })) {
      entries += 1;
      const p = join(path, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile()) bytes += lstatSync(p).size;
      else found.push(`game/${e.name} is not a plain file`);
    }
  };
  if (existsSync(gameDir)) walk(gameDir);
  if (entries > 993) found.push(`game/ has ${entries} entries (max 993)`);
  if (bytes > 50331648) found.push(`game/ files total ${bytes} bytes (max 50331648)`);
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    found.push('screenshots/ is missing');
  } else {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort();
    if (shots.length === 0) found.push('screenshots/ holds no image');
    if (shots.length > 4) found.push(`screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > 262144) found.push(`screenshots/${name} is ${size} bytes (max 262144)`);
      if (!/\.(png|jpe?g)$/i.test(name)) found.push(`screenshots/${name} is not a PNG or JPEG`);
    }
  }
  return found;
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`dossier written to ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = quickProblems(out);
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry.');
  for (const p of problems) console.error(`  ${p}`);
  console.error(`(buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}
