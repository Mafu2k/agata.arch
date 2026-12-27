import { spawn, spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const NEXT = 'node_modules/next/dist/bin/next';
const { PANEL_PASSWORD, PANEL_SECRET, ...buildEnv } = process.env;

rmSync('.local-data/e2e', { recursive: true, force: true });

const build = spawnSync(process.execPath, [NEXT, 'build'], { stdio: 'inherit', env: buildEnv });
if (build.status !== 0) process.exit(build.status ?? 1);

const server = spawn(process.execPath, [NEXT, 'start', '-p', process.argv[2]], {
  stdio: 'inherit',
  env: { ...buildEnv, PANEL_PASSWORD, PANEL_SECRET },
});
server.on('exit', (code) => process.exit(code ?? 0));
