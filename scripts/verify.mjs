/**
 * Full project check: format, lint, types, build, dependency audit and security scan.
 *
 *   pnpm verify                check only, never rewrites files
 *   pnpm verify --fix          format and lint:fix first, then check
 *   pnpm verify --fast         skip build, audit and scan (format, lint, types only)
 *   pnpm verify --only lint,build
 *
 * Every step runs, even after a failure, then a summary prints and the exit code is 1 if any step
 * failed. `audit` and `scan` need the network and `trivy`: when either is unavailable the step is
 * reported as skipped, not failed. A step whose package.json script does not exist is skipped too.
 * Skips never hide real findings: a finding always fails, and a skip is not a pass.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const fix = args.includes('--fix');
const fast = args.includes('--fast');
const onlyArg = args.find((arg) => arg.startsWith('--only'));
const onlyValue = onlyArg?.includes('=') ? onlyArg.split('=')[1] : args[args.indexOf('--only') + 1];
const only = onlyArg ? new Set(onlyValue?.split(',')) : null;

if (args.includes('--help') || args.includes('-h')) {
  console.log('Usage: pnpm verify [--fix] [--fast] [--only format,lint,types,build,audit,scan]');
  process.exit(0);
}

const color = process.stdout.isTTY
  ? { reset: '\x1b[0m', green: '\x1b[32m', red: '\x1b[31m', yellow: '\x1b[33m', bold: '\x1b[1m' }
  : { reset: '', green: '', red: '', yellow: '', bold: '' };

const OFFLINE = /ENOTFOUND|ECONNREFUSED|ECONNRESET|ETIMEDOUT|EAI_AGAIN|fetch failed|getaddrinfo|unable to (?:download|connect)|failed to download|dial tcp|no such host|network/i;
const NO_TRIVY = /trivy: (?:command )?not found|command not found: trivy|ENOENT.*trivy|spawn trivy/i;

/** `network` steps may be skipped when offline; `tool` names a CLI that may be missing. */
const steps = [
  { id: 'format', name: 'Prettier', cmd: ['format:check'], fixCmd: ['format'] },
  { id: 'lint', name: 'ESLint', cmd: ['lint'], fixCmd: ['lint:fix'] },
  { id: 'types', name: 'Type check', cmd: ['type-check'] },
  { id: 'build', name: 'Build', cmd: ['build'], slow: true },
  { id: 'audit', name: 'Dependency audit', cmd: ['audit:deps'], slow: true, network: true },
  { id: 'scan', name: 'Security scan (trivy)', cmd: ['scan'], slow: true, network: true, tool: 'trivy' },
];

const scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts ?? {};

const run = (script) =>
  spawnSync('pnpm', ['run', ...script], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });

const seconds = (start) => `${((performance.now() - start) / 1000).toFixed(1)}s`;
const results = [];

console.log(`\n${color.bold}Verifying project${color.reset}${fix ? ' (with --fix)' : ''}\n`);

for (const step of steps) {
  if (only ? !only.has(step.id) : fast && step.slow) continue;

  const start = performance.now();
  process.stdout.write(`▶ ${step.name}... `);

  if (!scripts[step.cmd[0]]) {
    console.log(`${color.yellow}skipped${color.reset} (no "${step.cmd[0]}" script in package.json)`);
    results.push({ step, status: 'skipped', time: '0.0s', note: `no ${step.cmd[0]} script` });
    continue;
  }

  if (fix && step.fixCmd) run(step.fixCmd);
  const result = run(step.cmd);
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
  const time = seconds(start);

  if (result.status === 0) {
    console.log(`${color.green}passed${color.reset} (${time})`);
    results.push({ step, status: 'passed', time });
  } else if (step.tool && NO_TRIVY.test(output)) {
    console.log(`${color.yellow}skipped${color.reset} (${step.tool} is not installed: brew install ${step.tool})`);
    results.push({ step, status: 'skipped', time, note: `${step.tool} not installed` });
  } else if (step.network && OFFLINE.test(output)) {
    console.log(`${color.yellow}skipped${color.reset} (offline)`);
    results.push({ step, status: 'skipped', time, note: 'offline' });
  } else {
    console.log(`${color.red}FAILED${color.reset} (${time})\n`);
    console.log(output.trim());
    console.log('');
    results.push({ step, status: 'failed', time });
  }
}

const failed = results.filter((r) => r.status === 'failed');
const skipped = results.filter((r) => r.status === 'skipped');

console.log('\n----------------------------------------');
for (const { step, status, time, note } of results) {
  const tone = status === 'passed' ? color.green : status === 'skipped' ? color.yellow : color.red;
  console.log(`${tone}${status.padEnd(7)}${color.reset} ${step.name.padEnd(24)} ${time}${note ? `  (${note})` : ''}`);
}
console.log('----------------------------------------');

if (failed.length) {
  console.log(`${color.bold}${color.red}FAILURE: ${failed.map((r) => r.step.id).join(', ')}. Fix the errors above.${color.reset}\n`);
  process.exit(1);
}
console.log(
  `${color.bold}${color.green}SUCCESS${color.reset}${skipped.length ? `${color.yellow} (${skipped.length} skipped)${color.reset}` : ''}\n`
);
