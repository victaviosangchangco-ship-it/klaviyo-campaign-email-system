#!/usr/bin/env node
// ---------------------------------------------------------------------------
// block-env-inspection.js — Claude Code PreToolUse guard (CLAUDE.md §6A).
//
// Blocks the shell/file-tool patterns that expose credential values to the model:
//   * reading an env file (.env, .env.local, ...) with a text/search/copy tool
//   * dumping the environment (env, printenv, set, Get-ChildItem Env:, ...)
//   * echoing secret-named variables
//   * secrets placed in header arguments (visible in process listings)
//
// To inspect configuration SAFELY use:  npm run credentials:status
//   (platform/common/credential-status.js — key names + PRESENT/MISSING/INVALID only)
//
// Protocol: reads the hook JSON from stdin; exit 2 + stderr message = block.
//
// KNOWN LIMITS (also in CLAUDE.md §6A): this is a pattern guard, not a sandbox.
//   - `node`/`python` scripts are allowed (loaders legitimately read env files);
//     a script that deliberately prints a value is not detectable here.
//   - Obfuscated or indirect commands (variables, encoded strings) can evade it.
//   - It fails OPEN on malformed hook input so a harness change cannot break all tooling.
// ---------------------------------------------------------------------------

'use strict';

const EXAMPLE_SUFFIX = /\.(?:example|sample|template|dist)$/i;
// A path/token that names an env file: .env, .env.local, Brands/RDD/.env, ...
const ENV_TOKEN = /(?:^|[\s"'`=\/\\(,])(\.env(?:\.[A-Za-z0-9_-]+)*)(?=$|[\s"'`;|&)<>,])/g;

const READERS =
  /(?:^|[\s;|&(`])(?:cat|type|more|less|head|tail|cut|awk|gawk|sed|grep|egrep|fgrep|rg|ag|ack|strings|xxd|od|hexdump|base64|tac|nl|sort|uniq|tr|paste|column|jq|yq|source|findstr|sls|select-string|get-content|gc|cp|copy|copy-item|mv|move-item|scp|curl|wget|cmp|diff|comm)(?=\s|$)|ReadAll(?:Text|Lines|Bytes)|\[(?:System\.)?IO\.File\]::Open|Import-Csv|ConvertFrom-StringData/i;

function mentionsEnvFile(text) {
  ENV_TOKEN.lastIndex = 0;
  let m;
  while ((m = ENV_TOKEN.exec(text))) {
    if (!EXAMPLE_SUFFIX.test(m[1])) return true;
  }
  return false;
}

function isEnvPath(p) {
  if (typeof p !== 'string') return false;
  const base = p.replace(/\\/g, '/').split('/').pop() || '';
  return /^\.env(\..+)?$/.test(base) && !EXAMPLE_SUFFIX.test(base);
}

const SENSITIVE_VAR = '[A-Za-z0-9_]*(?:TOKEN|SECRET|PASSWORD|PASSWD|API_?KEY|CREDENTIAL|PRIVATE_?KEY)[A-Za-z0-9_]*';

function evaluateCommand(cmd) {
  const c = String(cmd || '');
  const isNode = /^\s*(?:cd\s+[^;&|]+(?:&&|;)\s*)?(?:node|python3?|py)\b/i.test(c);

  // 1. env-file read/copy/search with a text tool (node/python loaders are allowed)
  if (!isNode && mentionsEnvFile(c) && READERS.test(c)) {
    return 'reading an environment file with a text/search/copy tool can print credential values';
  }
  // 2. environment dumps
  if (/(?:^|[\s;|&(`])(?:printenv|export\s+-p|declare\s+-x)(?=\s|$|[;|&)])/i.test(c)) return 'dumping environment variables';
  if (/(?:^|[;|&(`]\s*|^\s*)(?:env|set)\s*(?:$|[;|&)])/i.test(c)) return 'dumping environment variables';
  if (/\b(?:Get-ChildItem|gci|dir|ls|Get-Item|gi)\s+(?:-Path\s+)?['"]?\$?env:/i.test(c)) return 'listing the PowerShell Env: drive';
  if (/\[(?:System\.)?Environment\]::GetEnvironmentVariables?\s*\(/i.test(c) && !/GetEnvironmentVariable\s*\(\s*['"][A-Za-z0-9_]+['"]\s*\)\s*(?:-eq|-ne|-match)/i.test(c)) {
    return 'reading environment variables via .NET';
  }
  // 3. echoing secret-named variables
  const sens = new RegExp(`\\$(?:\\{)?(?:env:)?${SENSITIVE_VAR}`, 'i');
  if (/(?:^|[\s;|&(`])(?:echo|printf|print|write-host|write-output|write-error)\b/i.test(c) && sens.test(c)) {
    return 'echoing a secret-named variable';
  }
  if (new RegExp(`\\$env:${SENSITIVE_VAR}(?!\\s*=[^=])`, 'i').test(c) && /(?:write-|out-|echo|format-|select-|\|)/i.test(c)) {
    return 'writing a secret-named environment variable to output';
  }
  // 4. credentials in header/arg position (visible in process listings)
  if (/X-Auth-Token\s*:\s*\S/i.test(c)) return 'credential in an X-Auth-Token header argument';
  if (/Authorization\s*:\s*(?:Bearer|Basic|Klaviyo-API-Key|Token)\s+\S/i.test(c)) return 'credential in an Authorization header argument';
  return null;
}

function evaluate(event) {
  const tool = event && event.tool_name;
  const input = (event && event.tool_input) || {};
  if (tool === 'Bash' || tool === 'PowerShell') return evaluateCommand(input.command);
  if (tool === 'Read') return isEnvPath(input.file_path) ? 'Read of an environment file' : null;
  if (tool === 'Grep') {
    if (isEnvPath(input.path) || mentionsEnvFile(String(input.glob || '')) || mentionsEnvFile(String(input.path || ''))) {
      return 'Grep targeting an environment file';
    }
  }
  return null;
}

function main() {
  let raw = '';
  process.stdin.setEncoding('utf8');
  process.stdin.on('data', (d) => { raw += d; });
  process.stdin.on('end', () => {
    let event;
    try { event = JSON.parse(raw); } catch { process.exit(0); } // fail open on malformed input
    let reason = null;
    try { reason = evaluate(event); } catch { process.exit(0); }
    if (reason) {
      process.stderr.write(
        `BLOCKED by FRG credential guard (CLAUDE.md §6A): ${reason}.\n` +
          'Use `npm run credentials:status` for key names + PRESENT/MISSING/INVALID. ' +
          'Do not retry through another tool; ask the user if a value genuinely must be checked.\n'
      );
      process.exit(2);
    }
    process.exit(0);
  });
}

module.exports = { evaluate, evaluateCommand, isEnvPath, mentionsEnvFile };

if (require.main === module) main();
