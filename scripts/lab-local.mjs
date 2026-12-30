// Sigma Lab and 4lphaSim on this machine, for trying them by hand: the lab service, a sign-in server and the web app.
//   node scripts/lab-local.mjs          with the app's own model: every sentence typed to Sigma uses its key
//   node scripts/lab-local.mjs --mock   with the scripted stand-in: free, knows a few sentences only
// Nothing here can trade or move money: the sign-in server has no database and no signer, deploy and manual trading are
// off. Saved strategies and simulations stay in .strategy-data/; a sign-in ends when this stops. Ctrl+C stops all three.
import { spawn, spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { connect } from 'node:net';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = resolve(import.meta.dirname, '..'), mock = process.argv.includes('--mock'), WEB = 3463, PLANE = 4328, LAB = 4530;
const stop = (why) => { console.error(why); process.exit(1); };
const tls = join(process.env.LOCALAPPDATA ?? '', '4lpha', 'SOL', 'Manual', 'tls'), cert = join(tls, 'server.pem'), key = join(tls, 'server-key.pem');
if (!existsSync(cert) || !existsSync(key)) stop('No local certificate yet: run scripts/manual-local/start.ps1 of the main checkout once, it makes one.');

/** Only the named settings of the project's .env, for the web process alone. Values are never printed. */
function named(names) {
  const file = [root, root.split(/[\\/]\.claude[\\/]worktrees[\\/]/)[0]].map((dir) => join(dir, '.env')).find((f) => existsSync(f)), out = {};
  for (const line of file ? readFileSync(file, 'utf8').split(/\r?\n/) : []) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
    if (m && names.includes(m[1])) out[m[1]] = /^(['"])(.*)\1$/.exec(m[2])?.[2] ?? m[2].replace(/\s+#.*$/, '').trim();
  }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v));
}
const model = mock ? { LLM_PROVIDER: 'mock' } : named(['LLM_API_KEY', 'LLM_MODEL', 'LLM_BASE_URL']);
if (!mock && !model.LLM_API_KEY) stop('No LLM_API_KEY in the project .env. Add --mock to try it without a model.');

const answers = (port, host) => new Promise((done) => { const s = connect(port, host); s.once('connect', () => { s.destroy(); done(true); }); s.once('error', () => done(false)); });
/** "localhost" is either of the two, and the web server picks one. */
const taken = async (port) => (await Promise.all(['127.0.0.1', '::1'].map((host) => answers(port, host)))).includes(true);
for (const port of [WEB, PLANE, LAB]) if (await taken(port)) stop(`Port ${port} is in use: is another copy of this running?`);

const os = Object.fromEntries(['PATH', 'Path', 'SystemRoot', 'ComSpec', 'TEMP', 'TMP', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'PATHEXT', 'SystemDrive'].flatMap((k) => (process.env[k] ? [[k, process.env[k]]] : [])));
const children = [];
let ending = false;
function end(code) {
  if (ending) return;
  ending = true;
  for (const c of children) if (c.exitCode === null) { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(c.pid), '/t', '/f'], { stdio: 'ignore' }); else c.kill(); }
  process.exit(code);
}
function run(name, args, cwd, env) {
  const child = spawn(process.execPath, args, { cwd, env: { ...os, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  const show = (chunk) => { for (const line of String(chunk).split(/\r?\n/)) if (line.trim()) console.log(`[${name}] ${line}`); };
  child.stdout.on('data', show); child.stderr.on('data', show);
  child.once('exit', (code) => { if (!ending) { console.error(`${name} stopped (${code}).`); end(1); } });
  children.push(child);
}
process.on('SIGINT', () => end(0)); process.on('SIGTERM', () => end(0)); process.on('SIGHUP', () => end(0));

run('lab', ['scripts/lab-server.ts'], root, { LAB_PORT: String(LAB), LAB_RECORD_ENABLED: '1', LAB_SIM_ENABLED: '1', LAB_PUBLISH_ENABLED: '1', ...(process.env.LAB_DATA_DIR ? { LAB_DATA_DIR: process.env.LAB_DATA_DIR } : {}) });
run('sign-in', ['src/main.ts'], root, { PORT: String(PLANE), PLANE_LOOPBACK_ONLY: '1', SIWS_DOMAIN: `localhost:${WEB}`, SESSION_SECRET: randomBytes(48).toString('hex'), OWNER_ACTIONS_ENABLED: '0', MANUAL_TRADING_ENABLED: '0' });
run('web', ['node_modules/next/dist/bin/next', 'dev', '--hostname', 'localhost', '--port', String(WEB), '--experimental-https', '--experimental-https-key', key, '--experimental-https-cert', cert], join(root, 'web'),
  { NEXT_TELEMETRY_DISABLED: '1', PLANE_URL: `http://127.0.0.1:${PLANE}`, LAB_ENABLED: '1', LAB_URL: `http://127.0.0.1:${LAB}`, ...named(['WEB_SOLANA_RPC_URL', 'COINGECKO_API']), ...model });

for (let i = 0; i < 240 && !(await taken(WEB) && await taken(LAB) && await taken(PLANE)); i++) await delay(500);
console.log(`\nReady: https://localhost:${WEB}/copilot   (${mock ? 'scripted stand-in, free' : 'the app\'s model: typed sentences use its key'})\nCtrl+C stops everything.\n`);
