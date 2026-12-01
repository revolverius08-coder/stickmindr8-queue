import { chromium } from '/home/claude/work/aitrends-2d-studio/node_modules/playwright/index.mjs';
import fs from 'fs'; import { spawn } from 'child_process';
const mode = process.argv[2], FPS = 24;
const b = await chromium.launch({ channel: 'chrome', args: ['--no-sandbox','--enable-unsafe-webgpu','--enable-unsafe-swiftshader','--use-webgpu-adapter=swiftshader','--enable-features=Vulkan','--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('console', m => { const t = m.text(); if (!/deprecated|Instance reference|Device Lost|Message:|Reason:|^$|404/.test(t)) console.log('console:', t.slice(0, 200)); }); p.on('pageerror', e => console.log('pageerror', String(e).slice(0, 300)));
await p.goto('http://localhost:8765/v16.html'); await p.waitForFunction('window.R&&window.R.ready', null, { timeout: 180000 });
const st = await p.evaluate('window.R'); console.log(JSON.stringify(st)); if (st.err) process.exit(1);
const grab = async i => Buffer.from((await p.evaluate(`window.frame(${i})`)).split(',')[1], 'base64');
if (mode === 'test') { for (const i of process.argv[3].split(',').map(Number)) { const t0 = Date.now(); fs.writeFileSync(`/tmp/gputest/t_${i}.jpg`, await grab(i)); console.log('frame', i, Date.now() - t0, 'ms'); } }
else { const a = +process.argv[3], bnd = +process.argv[4], out = process.argv[5]; const ff = spawn('ffmpeg', ['-y','-v','error','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-preset','veryfast','-crf','22','-pix_fmt','yuv420p',out+'.tmp.mp4'], { stdio: ['pipe','inherit','inherit'] }); const t0 = Date.now();
  for (let i = a; i < bnd; i++) { const buf = await grab(i); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if ((i - a) % 24 == 0) console.log('f', i, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); fs.renameSync(out+'.tmp.mp4', out); }
await b.close(); process.exit(0);
