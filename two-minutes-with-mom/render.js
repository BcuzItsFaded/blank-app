// Renders film.html to two_minutes_with_mom.mp4, one browser per CPU core.   node render.js
// Stills only:  node render.js stills OUT_DIR 1,8,30
const {chromium}=require('playwright');
const {spawn,execFileSync}=require('child_process');
const path=require('path'), fs=require('fs'), os=require('os');
const dir=__dirname, FPS=24, SECONDS=120, J=f=>path.join(dir,f);
const pcm=execFileSync('ffmpeg',['-v','error','-i',J('voices_only.mp3'),'-ac','1','-ar','8000','-f','s16le','-'],{maxBuffer:1e8});
const envArr=[];
for(let i=0;i+160<=pcm.length;i+=160){let s=0;for(let j=0;j<160;j+=2){const v=pcm.readInt16LE(i+j)/32768;s+=v*v}envArr.push(Math.sqrt(s/80))}
const cues=JSON.parse(fs.readFileSync(J('cues.json')));
const errs=[];
async function open(){const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+J('film.html'));await p.evaluate(async([e,c])=>{ENV=e;CUES=c;await document.fonts.load('40px Caveat')},[envArr,cues]);
  return {b,grab:async t=>Buffer.from((await p.evaluate(t=>render(t),t)).split(',')[1],'base64')}}
(async()=>{
  const workers=Math.max(1,os.cpus().length);
  if(process.argv[2]==='stills'){
    const ts=process.argv[4].split(',');
    await Promise.all([...Array(Math.min(workers,ts.length))].map(async(_,w)=>{const {b,grab}=await open();
      for(let i=w;i<ts.length;i+=workers)fs.writeFileSync(path.join(process.argv[3],`s_${ts[i]}.jpg`),await grab(+ts[i]));await b.close()}));
  }else{
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'film-')),total=FPS*SECONDS,size=Math.ceil(total/workers);
    await Promise.all([...Array(workers)].map(async(_,w)=>{const {b,grab}=await open();
      const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-i','-','-c:v','libx264','-threads','1','-preset','fast','-crf','24','-pix_fmt','yuv420p',path.join(tmp,`${w}.mp4`)],{stdio:['pipe','inherit','inherit']});
      for(let f=w*size;f<Math.min(total,(w+1)*size);f++)if(!ff.stdin.write(await grab(f/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
      ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('part',w,'done')}));
    fs.writeFileSync(path.join(tmp,'list.txt'),[...Array(workers)].map((_,w)=>`file '${w}.mp4'`).join('\n'));
    execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i',path.join(tmp,'list.txt'),'-i',J('full_mix.mp3'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(SECONDS),'-movflags','+faststart',J('two_minutes_with_mom.mp4')]);
    fs.rmSync(tmp,{recursive:true});
  }
  console.log(errs.length?[...new Set(errs)].slice(0,4).join('\n'):'no errors');
})();
