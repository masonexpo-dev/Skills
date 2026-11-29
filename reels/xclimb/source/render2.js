const {chromium}=require('playwright');const fs=require('fs');const {spawn}=require('child_process');
(async()=>{const [,,name,mode,out]=process.argv;const d=process.cwd();
const plan=JSON.parse(fs.readFileSync(`${d}/${name}-plan.json`));
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+d+'/reel2.html');await p.evaluate(()=>document.fonts.ready);
await p.evaluate(pl=>window.setup(pl),plan);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
if(mode==='stills'){let i=0;for(const s of plan.scenes){const t=Math.min(s.t1-0.05,s.t0+Math.max(1.6,(s.t1-s.t0)*0.8));await p.evaluate(t=>window.render(t),t);await p.screenshot({path:`${d}/${name}-st-${String(++i).padStart(2,'0')}.jpg`,type:'jpeg',quality:80});}
 for(const t of (process.argv[5]||'').split(',').filter(Boolean)){await p.evaluate(t=>window.render(+t),t);await p.screenshot({path:`${d}/${name}-at-${t}.jpg`,type:'jpeg',quality:80});}
 await b.close();return;}
const fps=30,N=Math.ceil(plan.total*fps);
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-i',`${d}/${name}-tight.wav`,'-c:v','libx264','-preset','medium','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',`${d}/${out||name+'-styled.mp4'}`],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i++){await p.evaluate(t=>window.render(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:90});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done');})();
