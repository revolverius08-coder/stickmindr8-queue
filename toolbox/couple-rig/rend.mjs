import fs from 'node:fs'; import path from 'node:path'; import {spawnSync} from 'node:child_process';
import {chromium} from '/home/claude/work/aitrends-2d-studio/node_modules/playwright/index.mjs';
const [,, anim, outdir, frames, fps='24', ...rest]=process.argv; // frames: "0,1,2" times in seconds OR "a:b" with fps
fs.mkdirSync(outdir,{recursive:true});
const b=await chromium.launch({args:['--disable-dev-shm-usage']});
const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file:///home/claude/couple/harness.html');
let times;
if(frames.includes(':')){const [a,z]=frames.split(':').map(Number);times=[];for(let t=a;t<z-1e-9;t+=1/Number(fps))times.push(t);}else times=frames.split(',').map(Number);
const opt=rest[0]?JSON.parse(rest[0]):{};
let i=0;
for(const t of times){await p.evaluate(([t,o])=>window.render(t,o),[t,opt]);
 const buf=await p.locator('#c').screenshot({type:'png'});fs.writeFileSync(path.join(outdir,`f_${String(i++).padStart(4,'0')}.png`),buf);}
fs.writeFileSync(path.join(outdir,'joints.json'),JSON.stringify(await p.evaluate(()=>window.JOINTS)));
await b.close();console.log('frames',i);
