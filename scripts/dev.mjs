import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const paths = ['server.mjs', 'src', 'public'];
const controller = new AbortController();

async function fingerprint(path) {
  try {
    const file = await stat(join(root, path));
    if (file.isFile()) return [path, file.size, file.mtimeMs];
    const entries = await readdir(join(root, path), { withFileTypes: true });
    return Promise.all(entries.filter(entry => !entry.name.startsWith('.') && !entry.isSymbolicLink())
      .sort((left, right) => left.name.localeCompare(right.name))
      .map(entry => fingerprint(join(path, entry.name))));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

const snapshot = async () => JSON.stringify(await Promise.all(paths.map(fingerprint)));

function start() {
  const server = spawn(process.execPath, ['server.mjs', '--live-reload'], { cwd: root, stdio: 'inherit' });
  server.on('error', error => console.error('Server lokal gagal dimulai:', error.message));
  return server;
}

async function stop(server) {
  if (!server?.pid || server.exitCode !== null || server.signalCode !== null) return;
  const exited = once(server, 'exit');
  server.kill();
  await exited;
}

process.once('SIGINT', () => controller.abort());
process.once('SIGTERM', () => controller.abort());

let previous = await snapshot();
let server = start();

try {
  while (!controller.signal.aborted) {
    await setTimeout(750, undefined, { signal: controller.signal });
    const current = await snapshot();
    if (current !== previous) {
      previous = current;
      await stop(server);
      if (!controller.signal.aborted) server = start();
    }
  }
} catch (error) {
  if (error.name !== 'AbortError') {
    console.error('Pemantauan ALAN terhenti:', error.message);
    process.exitCode = 1;
  }
} finally {
  await stop(server);
}
