// Renders film.html to it_learned_my_voice.mp4.   node render.js
// Stills only:  node render.js stills OUT_DIR 1,8,30
const {chromium}=require('playwright');
const {spawn,execFileSync}=require('child_process');
const path=require('path'), fs=require('fs');
const dir=__dirname, FPS=24, SECONDS=120;
const pcm=execFileSync('ffmpeg',['-v','error','-i',path.join(dir,'voices_only.mp3'),'-ac','1','-ar','8000','-f','s16le','-'],{maxBuffer:1e8});
const envArr=[];
for(let i=0;i+160<=pcm.length;i+=160){let s=0;for(let j=0;j<160;j+=2){const v=pcm.readInt16LE(i+j)/32768;s+=v*v}envArr.push(Math.sqrt(s/80))}
(async()=>{
  const b=await chromium.launch(), p=await b.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.join(dir,'film.html'));
  await p.evaluate(e=>{ENV=e},envArr);
  const grab=async t=>Buffer.from((await p.evaluate(t=>render(t),t)).split(',')[1],'base64');
  if(process.argv[2]==='stills'){
    for(const t of process.argv[4].split(','))fs.writeFileSync(path.join(process.argv[3],`s_${t}.jpg`),await grab(+t));
  }else{
    const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',String(FPS),'-i','-','-i',path.join(dir,'full_mix.mp3'),
      '-c:v','libx264','-preset','medium','-crf','23','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',String(SECONDS),'-movflags','+faststart',
      path.join(dir,'it_learned_my_voice.mp4')],{stdio:['pipe','inherit','inherit']});
    for(let f=0;f<FPS*SECONDS;f++){
      if(!ff.stdin.write(await grab(f/FPS)))await new Promise(r=>ff.stdin.once('drain',r));
      if(f%480===0)console.log('frame',f,errs[0]||'');
    }
    ff.stdin.end();await new Promise(r=>ff.on('close',r));
  }
  console.log(errs.length?errs.slice(0,3).join('\n'):'no errors');await b.close();
})();
