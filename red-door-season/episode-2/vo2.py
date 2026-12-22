from kokoro_onnx import Kokoro
import soundfile as sf,numpy as np,json
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
N='bm_george'
L=[('a1',N,"She only wanted somewhere to hide."),('a2',N,"So she opened the red door... and stepped into her own front hall."),('a3',N,"The same clock. The same stairs. The same coat hook, with her name on it."),
('b1',N,"She had not been home in six years. Not since the argument."),('b2',N,"She always meant to say sorry. She always said... tomorrow."),
('c1','bf_emma',"Hello?"),('c2',N,"And from the kitchen, her sister answered."),('c3','bf_lily',"In here."),
('d1',N,"There were four chairs at the table. Her mother. Her father. Her sister. All facing the wall."),('d2','bf_lily',"You're late."),('d3',N,"She looked at the clock. It was running backward."),('d4',N,"She looked at the photographs. In every one, she was fading."),
('e1','bf_emma',"Turn around. Please. I came to say sorry."),('e2',N,"And slowly, all of them turned."),('e3',N,"They had no faces. Only paper, smooth and white."),
('f1',N,"She had been gone so long... that she could not remember them."),('f2',N,"She ran for the door. But there was only a hook, with her name on it."),('f3',N,"And her coat was already hanging there."),
('g1',N,"Far away, in the real house, a phone began to ring. Her sister picked it up."),('g2',N,"There was no voice. Only static... and one word, that sounded like sorry.")]
m={}
for n,v,s in L:
    x,sr=k.create(s,voice=v,speed=.86 if v==N else .82,lang='en-gb');i=np.where(np.abs(x)>.012)[0];x=x[max(0,i[0]-600):i[-1]+2400];sf.write(f'e2/{n}.wav',x,sr);m[n]=round(len(x)/sr-.08,2)
json.dump(m,open('e2/dur.json','w'));print(m,sum(m.values()))
