import { readFileSync } from 'node:fs';

// Per line: are (), [] and {} balanced and properly nested (no crossing
// like ([)])? Prints true/false per line. Non-bracket characters are
// ignored; an empty line is balanced. Empty input prints nothing, and a
// single trailing newline does not create an extra line.
const OPEN: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

function balanced(line: string): boolean {
  const stack: string[] = [];
  for (const ch of line) {
    if (ch === '(' || ch === '[' || ch === '{') {
      stack.push(ch);
    } else if (ch in OPEN) {
      if (stack.pop() !== OPEN[ch]) return false;
    }
  }
  return stack.length === 0;
}

const text: string = readFileSync(process.argv[2] ?? 0, 'utf8');
const lines: string[] = text === '' ? [] : text.replace(/\n$/, '').split('\n');

for (const line of lines) {
  process.stdout.write(String(balanced(line)) + '\n');
}
