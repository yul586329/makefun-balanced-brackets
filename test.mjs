import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const main = fileURLToPath(new URL('./main.ts', import.meta.url));

function run(input) {
  const res = spawnSync(process.execPath, [main], { input: Buffer.from(input) });
  assert.equal(res.status, 0, res.stderr?.toString());
  return res.stdout.toString();
}

const cases = [
  ['', ''], // empty input: no lines, no output
  ['\n', 'true\n'], // one empty line is balanced
  ['()\n', 'true\n'],
  ['([]{})\n', 'true\n'], // proper nesting
  ['([)]\n', 'false\n'], // crossing
  ['{[}]\n', 'false\n'], // crossing, other pair
  ['((\n', 'false\n'], // unclosed
  ['())\n', 'false\n'], // extra closing
  [')(\n', 'false\n'], // closing before opening
  [']\n', 'false\n'],
  ['a(b[c]d)e\n', 'true\n'], // non-brackets ignored
  ['no brackets here\n', 'true\n'],
  ['<([{}])>\n', 'true\n'], // angle brackets are not counted
  ['()\r\n(]\r\n', 'true\nfalse\n'], // CRLF lines
  ['()', 'true\n'], // no trailing newline in input
  ['()\n\n[]\n', 'true\ntrue\ntrue\n'], // blank line in the middle
  ['('.repeat(1000) + ')'.repeat(1000) + '\n', 'true\n'], // deep nesting
  ['('.repeat(1000) + ']'.repeat(1000) + '\n', 'false\n'],
];

for (const [input, expected] of cases) {
  assert.equal(run(input), expected, JSON.stringify(input.slice(0, 40)));
}
// File argument argv[2] instead of stdin.
const dir = mkdtempSync(join(tmpdir(), 'brackets-'));
const file = join(dir, 'in.txt');
writeFileSync(file, '([])\n([)]\n');
const fileRes = spawnSync(process.execPath, [main, file], { input: Buffer.from('(((\n') });
assert.equal(fileRes.status, 0, fileRes.stderr?.toString());
assert.equal(fileRes.stdout.toString(), 'true\nfalse\n');

console.log(`brackets: ${cases.length + 1} cases passed`);
