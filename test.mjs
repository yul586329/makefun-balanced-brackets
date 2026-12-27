import {spawnSync} from 'node:child_process';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url));
let pass=0,fail=0;
function run(input,argFile){
  const args=[path.join(dir,'main.ts')];
  if(argFile){const f=path.join(os.tmpdir(),'b4-'+process.pid+'-'+Math.random()+'.txt');fs.writeFileSync(f,input);args.push(f);
    const r=spawnSync(process.execPath,args);fs.unlinkSync(f);return r;}
  return spawnSync(process.execPath,args,{input});
}
function eq(name,input,expected,argFile=false){
  const r=run(input,argFile);const got=r.stdout;
  const exp=Buffer.isBuffer(expected)?expected:Buffer.from(expected);
  if(r.status===0&&got.equals(exp)){pass++;console.log('ok',name)}
  else{fail++;console.log('FAIL',name,'status',r.status,'got',JSON.stringify(got.toString()),'exp',JSON.stringify(exp.toString()),r.stderr.toString())}
}
function done(){console.log(`\n${pass} passed, ${fail} failed`);process.exit(fail?1:0)}

eq('stdin mixed','()\n([{}])\n([)]\n\nabc(def[ghi])\n((\n)(','true\ntrue\nfalse\ntrue\ntrue\nfalse\nfalse\n');
eq('no trailing','{[()]}','true\n');
eq('empty input no output','','');
eq('single empty line','\n','true\n');
eq('trailing blank line','()\n\n','true\ntrue\n');
eq('crossed','([)]\n{(})\n][','false\nfalse\nfalse\n');
eq('other chars+emoji','a(b[c]d)e😀\nno brackets here','true\ntrue\n');
eq('file arg','((()))\n(()','true\nfalse\n',true);
eq('deep nest','('.repeat(10000)+')'.repeat(10000),'true\n');
done();
