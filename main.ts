import { cpSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolve, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const source = resolve(repository);
if (output === source || source.startsWith(output + sep) || ['game', 'screenshots', 'vendor', '.git'].some(name => output === join(source,name) || output.startsWith(join(source,name) + sep))) {
  throw new Error('MAKEFUN_OUTPUT_DIR must be a separate output directory, not a source directory or its ancestor.');
}
mkdirSync(output, { recursive: true });
// A rebuild must describe exactly today's tree, including deleted source files and screenshots.
for (const name of ['game', 'screenshots', 'dossier.json']) rmSync(join(output, name), { recursive: true, force: true });
cpSync(join(repository, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
cpSync(join(repository, 'screenshots'), join(output, 'screenshots'), { recursive: true });
try {
  const dossier = buildDossier(output, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 });
  writeFileSync(join(output, 'dossier.json'), dossier);
  console.log('Stellar Drift packaged in ' + output);
} catch (error) {
  console.error('Unable to build dossier: ' + (error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
}
