import json, subprocess, soundfile as sf, sys
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
LN=[('1a','S',"Remember this? Mom never let us read it after sunset."),('1b','D',"She probably didn't want us staying up all night."),
('2a','D',"Hello?"),('2b','V',"Looking for someone?"),('2c','V',"Daniel and Sarah! My favorite little friends!"),('2d','S',"How do you know our names?"),('2e','V',"You don't remember me?"),('2f','V',"That's disappointing."),
('3a','D',"Sarah, we're leaving."),('3b','V',"Three games. Win them, and you may leave."),('3c','S',"What happens if we lose?"),('3d','V',"Every story needs characters."),
('4a','V',"You have ten seconds to hide!"),('4b','V',"Ten."),('4c','V',"Nine."),('4d','V',"Eight."),('4e','V',"Three."),('4f','V',"Two."),('4g','V',"One."),('4h','V',"You always hide here."),
('5a','K',"Will you come back tomorrow?"),('5b','V',"I'll never leave."),('5c','V',"Having fun, Daniel?"),('5d','S',"Daniel! In here!"),
('6a','S',"Daniel! I'm trapped in here!"),('6b','V',"One is your sister. The other belongs to me."),('6c','S',"Daniel, please help me!"),('6d','S',"Don't listen to her!"),('6e','V',"Two games down. One to go."),
('7a','D',"The creature enters our world through unfinished stories."),('7b','S',"Never allow him to write the ending."),('7c','M',"This story is finished. You cannot stay here."),('7d','D',"Mom trapped him inside the book."),('7e','S',"And we accidentally let him out."),
('8a','B',"The final chapter."),('8b','C',"The final chapter."),('8c','V',"Welcome to our grand finale!"),
('9a','V',"Read the final page."),('9b','S',"Don't read it!"),('9c','V',"Every story must have an ending."),('9d','D',"The games were over. The mysterious visitor returned to his own world."),('9e','V',"That's not how the story ends!"),('9f','D',"The house returned to normal, and Daniel and Sarah were finally free."),('9g','V',"After everything we've been through... you're leaving me?"),
('10a','S',"It's seven in the morning."),('10b','D',"Get your things. We're leaving."),
('11a','S',"Daniel... look at this."),('11b','V',"You wrote such a wonderful ending."),('11c','V',"But every great story deserves a sequel."),
('12a','V',"Miss me?"),('12b','V',"Who's playing next?")]
V={'D':('am_michael',1.0,1.0),'S':('af_heart',1.03,1.02),'V':('bm_lewis',.86,.86),'K':('af_heart',1.02,1.3),'M':('bf_emma',.94,.97),'B':('am_puck',.9,1.42),'C':('am_puck',.86,.72)}
SH={'5d','6a','6c','6d','9b','9e'}; SL={'4h','12a','12b','9g','2f'}
O={}
for key,w,txt in LN:
    v,sp,p=V[w]; sp*=1.1 if key in SH else .92 if key in SL else 1
    a,sr=k.create(txt.replace('...',','),voice=v,speed=sp,lang='en-us'); sf.write('/tmp/_c.wav',a,sr); pp=p*(1.05 if key in SH else 1)
    subprocess.run(['ffmpeg','-y','-v','error','-i','/tmp/_c.wav','-af',f'rubberband=pitch={pp}:formant=shifted,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=44100',f'vo42/{key}.wav'],check=True)
    x,sr=sf.read(f'vo42/{key}.wav'); O[key]=[w,round(len(x)/sr,2),txt]
json.dump(O,open('vo42/raw.json','w'),indent=1); print(' '.join(f'{q}:{O[q][1]}' for q in O)); print(sum(o[1] for o in O.values()))
