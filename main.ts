// Works in both CommonJS and ESM (.ts module type follows package.json);
// getBuiltinModule exists since Node 22.3, require is the fallback.
const fs = process.getBuiltinModule ? process.getBuiltinModule('fs') : require('fs');
const s = fs.readFileSync(process.argv[2] || 0, 'utf8');
if (s.length) {
  const lines = s.split('\n');
  if (s.endsWith('\n')) lines.pop();
  const close = { ')': '(', ']': '[', '}': '{' };
  const out = new Array(lines.length);
  for (let i = 0; i < lines.length; i++) {
    const stack = [];
    let ok = true;
    for (const c of lines[i]) {
      if (c === '(' || c === '[' || c === '{') stack.push(c);
      else if (c === ')' || c === ']' || c === '}') {
        if (stack.pop() !== close[c]) { ok = false; break; }
      }
    }
    out[i] = ok && stack.length === 0 ? 'true' : 'false';
  }
  process.stdout.write(out.join('\n') + '\n');
}
