// PreToolUse guard tests (CLAUDE.md §6A). The commands below are inert test DATA fed to the hook
// on stdin; nothing here is executed. SYNTHETIC only.
'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { spawnSync } = require('child_process');

const HOOK = path.join(__dirname, '..', '..', '.claude', 'hooks', 'block-env-inspection.js');

function run(event) {
  const res = spawnSync(process.execPath, [HOOK], { input: typeof event === 'string' ? event : JSON.stringify(event), encoding: 'utf8' });
  return { code: res.status, err: res.stderr };
}
const bash = (command) => run({ tool_name: 'Bash', tool_input: { command } });
const ps = (command) => run({ tool_name: 'PowerShell', tool_input: { command } });

const BLOCKED_SHELL = [
  // the exact class of command behind the incident: naive delimiter split over env files
  'for b in Brands/RDD/.env Brands/_shared/.env; do echo "== $b"; cut -d= -f1 $b | grep -v "^#"; done',
  'cut -d= -f1 Brands/RDD/.env',
  'cat .env',
  'cat Brands/SS/.env',
  'head -n 5 .env.local',
  'grep -n TOKEN Brands/_shared/.env',
  'sed -n 1,5p ./Brands/RDD/.env',
  'awk -F: \'{print $1}\' Brands/RDD/.env',
  'type Brands\\RDD\\.env',
  'cp Brands/RDD/.env /tmp/x',
  'printenv',
  'printenv SOME_API_TOKEN',
  'env',
  'env | sort',
  'set',
  'export -p',
  'echo $BIGCOMMERCE_ACCESS_TOKEN',
  'echo "${KLAVIYO_API_KEY}"',
  'curl -H "X-Auth-Token: $TOKEN" https://api.example.test',
  'curl -H "Authorization: Bearer abc123" https://api.example.test',
];
const BLOCKED_PS = [
  'Get-Content Brands\\RDD\\.env',
  'gc .env',
  'Select-String -Path Brands\\_shared\\.env -Pattern TOKEN',
  'Get-ChildItem Env:',
  'gci env:',
  '[Environment]::GetEnvironmentVariables()',
  '[IO.File]::ReadAllText(".env")',
  'Write-Host $env:KLAVIYO_API_KEY | Out-String',
  'Import-Csv .env',
];
const ALLOWED = [
  'ls Brands/RDD/.env',
  'git check-ignore Brands/RDD/.env',
  'cat .env.example',
  'cat Brands/RDD/.env.example',
  'npm run credentials:status',
  'node platform/common/credential-status.js',
  'node -e "const {loadEnv}=require(\'./x\');loadEnv(\'Brands/RDD/.env\')"',
  'cat README.md',
  'grep -n "loadEnv" platform/common/env.js',
  'env FOO=1 node script.js',
  'set -e',
  'npm test',
  'git status --short',
];

for (const c of BLOCKED_SHELL) {
  test(`blocks (bash): ${c.slice(0, 60)}`, () => {
    const r = bash(c);
    assert.strictEqual(r.code, 2, `expected block for: ${c}`);
    assert.ok(/credentials:status/.test(r.err));
  });
}
for (const c of BLOCKED_PS) {
  test(`blocks (powershell): ${c.slice(0, 60)}`, () => {
    assert.strictEqual(ps(c).code, 2, `expected block for: ${c}`);
  });
}
for (const c of ALLOWED) {
  test(`allows: ${c.slice(0, 60)}`, () => {
    assert.strictEqual(bash(c).code, 0, `expected allow for: ${c}`);
  });
}

test('blocks Read of env files; allows examples and ordinary files', () => {
  assert.strictEqual(run({ tool_name: 'Read', tool_input: { file_path: 'C:\\x\\Brands\\RDD\\.env' } }).code, 2);
  assert.strictEqual(run({ tool_name: 'Read', tool_input: { file_path: '/x/.env.local' } }).code, 2);
  assert.strictEqual(run({ tool_name: 'Read', tool_input: { file_path: '/x/.env.example' } }).code, 0);
  assert.strictEqual(run({ tool_name: 'Read', tool_input: { file_path: '/x/platform/common/env.js' } }).code, 0);
});

test('blocks Grep aimed at env files; allows normal Grep', () => {
  assert.strictEqual(run({ tool_name: 'Grep', tool_input: { pattern: 'TOKEN', path: '/x/Brands/RDD/.env' } }).code, 2);
  assert.strictEqual(run({ tool_name: 'Grep', tool_input: { pattern: 'TOKEN', glob: '**/.env' } }).code, 2);
  assert.strictEqual(run({ tool_name: 'Grep', tool_input: { pattern: 'loadEnv', path: '/x/platform' } }).code, 0);
});

test('other tools are untouched; malformed input fails open (documented limitation)', () => {
  assert.strictEqual(run({ tool_name: 'Edit', tool_input: { file_path: '/x/a.js' } }).code, 0);
  assert.strictEqual(run('not json').code, 0);
});

test('guard message never contains the command text or any value', () => {
  const r = bash('cat Brands/RDD/.env  # SYNTHETICSECRET1234567890');
  assert.strictEqual(r.code, 2);
  assert.strictEqual(r.err.includes('SYNTHETICSECRET'), false);
});
