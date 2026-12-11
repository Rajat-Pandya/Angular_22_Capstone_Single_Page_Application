import { spawn } from 'node:child_process';

const api = spawn(process.execPath, ['mock-api/server.mjs'], {
  stdio: 'inherit',
});

const ngCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const ng = spawn(ngCommand, ['ng', 'serve', '--proxy-config', 'proxy.conf.json'], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

function shutdown(code = 0) {
  api.kill();
  ng.kill();
  process.exit(code);
}

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
ng.on('exit', (code) => shutdown(code ?? 0));
