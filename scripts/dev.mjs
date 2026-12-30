import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

// Accept both Vite-style (--port=3000 --host=0.0.0.0) and Next-style (-p 3000 -H 0.0.0.0) args
const args = process.argv.slice(2);
let port = process.env.DEFAULT_APP_PORT || '3000';
let host = '0.0.0.0';

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg.startsWith('--port=')) {
    port = arg.slice('--port='.length);
  } else if ((arg === '-p' || arg === '--port') && args[i + 1]) {
    port = args[i + 1];
    i += 1;
  } else if (arg.startsWith('--host=')) {
    host = arg.slice('--host='.length);
  } else if ((arg === '-H' || arg === '--host') && args[i + 1]) {
    host = args[i + 1];
    i += 1;
  }
}

// Clear stale Next.js dev lock if a prior process exited abruptly
const lockPath = path.resolve(process.cwd(), '.next', 'dev', 'lock');
if (fs.existsSync(lockPath)) {
  try {
    fs.unlinkSync(lockPath);
  } catch {
    // Ignore if locked by active process
  }
}

const nextBin = path.resolve(process.cwd(), 'node_modules', '.bin', 'next');
const child = spawn(nextBin, ['dev', '-p', String(port), '-H', host], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_ENV: 'development',
  },
});

const shutdown = (signal) => {
  if (!child.killed) {
    child.kill(signal);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
