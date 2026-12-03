// Rung Rush — hand-in program for the make.fun word-game bounty.
//
// What this file does, in one sentence: it stages the finished game and its
// screenshots into the grader's output directory and writes the dossier
// (schema makefun/dossier/v1) that the gate scorer compares byte for byte.
//
// Run it from the repository root:
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output; when it is
// unset the program targets /output itself. The dossier is produced by
// buildDossier from vendor/makefun-game.ts, the house library, which is
// copied from the kit unchanged — this file only drives it with the caps
// from the competition's gate.json.
//
// Node 22 only, standard library only, no network, no build step. The file
// is erasable TypeScript, so `node main.ts` runs it as-is.

import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

/** The caps the competition's gate.json hands to buildDossier. */
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

/** Where the output goes when MAKEFUN_OUTPUT_DIR is not set (the grader's /output). */
const DEFAULT_OUTPUT_DIR = '/output';

/** The two trees this program hands in, relative to the repository root. */
const HAND_IN_DIRS = ['game', 'screenshots'];

/**
 * Make sure the program runs under Node 22, the runtime the grader uses.
 * When the current runtime is already Node 22 there is nothing to do.
 * Otherwise, if a `node22` binary is on PATH, re-run this same program
 * under it (with the same arguments) and hand its exit code back, so the
 * dossier is always built by Node 22. When no such binary exists, carry on
 * with the runtime at hand: the dossier builder only needs the standard
 * library, and refusing here would break local grader simulations.
 */
function handOverToNode22(): void {
  const major = Number.parseInt(process.version.slice(1).split('.')[0] ?? '', 10);
  if (major === 22 || process.env.MAKEFUN_NODE22_TRIED === '1') return;
  const probe = spawnSync('node22', ['--version'], { encoding: 'utf8' });
  if (probe.error !== undefined || probe.status !== 0) return;
  const rerun = spawnSync('node22', process.argv.slice(1), {
    stdio: 'inherit',
    env: { ...process.env, MAKEFUN_NODE22_TRIED: '1' },
  });
  process.exit(rerun.status ?? 1);
}

/** The directory this file lives in — the repository root. */
function repoRoot(): string {
  return resolve(fileURLToPath(new URL('.', import.meta.url)));
}

/** The output directory: MAKEFUN_OUTPUT_DIR, or /output when it is unset. */
function outputDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR);
}

/**
 * Stage a clean output directory: drop whatever was there (a stale run's
 * files must never leak into the hand-in), then copy game/ and
 * screenshots/ over byte for byte.
 *
 * Only the ENTRIES inside the output directory are removed — never the
 * directory itself. In the grader the output directory is a root-owned
 * mount point the program's user (65534:65534) cannot remove, rename,
 * recreate or chmod, so rmSync(out, { recursive: true }) fails with
 * EACCES and the run exits 1; the directory also starts empty, so there
 * is nothing to clear beyond its entries.
 */
function stageHandIn(root: string, out: string): void {
  if (out === root) {
    throw new Error('refusing to use the repository root itself as the output directory');
  }
  mkdirSync(out, { recursive: true });
  for (const entry of readdirSync(out)) {
    rmSync(join(out, entry), { recursive: true, force: true });
  }
  for (const dir of HAND_IN_DIRS) {
    cpSync(join(root, dir), join(out, dir), { recursive: true });
  }
}

/**
 * Build the dossier from the staged output and write it as dossier.json.
 * buildDossier throws when the staged entry breaks a cap (too many files,
 * a screenshot over its byte cap, no images at all, ...); that error is
 * reported on stderr and the program exits 1 with no dossier written.
 */
function writeDossier(out: string): number {
  const dossier = buildDossier(out, DOSSIER_CAPS);
  writeFileSync(join(out, 'dossier.json'), dossier);
  return dossier.length;
}

function main(): number {
  handOverToNode22();
  const root = repoRoot();
  const out = outputDir();
  try {
    stageHandIn(root, out);
    const bytes = writeDossier(out);
    console.log(`wrote ${join(out, 'dossier.json')} (${bytes} bytes)`);
    return 0;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    console.error(`main.ts: no dossier.json written: ${reason}`);
    return 1;
  }
}

process.exit(main());
