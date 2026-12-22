from kokoro_onnx import Kokoro
import soundfile as sf,json,numpy as np
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
L=dict(
a1="That door wasn't there yesterday.",
a2="He had walked this road a thousand times. Always away from something.",
b1="Away from dinners.",b2="Away from friends.",b3="Away from his own mother, waving at a train.",b4="And he never, ever, looked back.",
c1="So when he opened the door... he saw himself.",c2="And far behind him, on the hill... he saw something else.",
d1="He turned around. Nothing was there.",d2="So he shut the door, and walked a little faster.",
e1="But the door was waiting for him.",e2="And this time, the thing was closer.",
f1="So he ran.",f2="Door, after door, after door. Closer. And closer.",f3="Until it was standing right behind him.",
g1="There was only one way to get rid of what was behind him.",g2="Go through... and shut the door.",
h1="For a moment, everything was quiet.",h2="Then he saw his hands.",
i1="And through the door, he saw a stranger, walking away.",i2="He tried to warn her.",i3="But all she saw... was a monster.",
j1="You see, it had never been hunting him.",j2="It was only the last person who never looked back... begging him to stop.",
k1="She ran, all the way down the road.",k2="And there, in the middle of an empty field, was a door.",k3="It wasn't there yesterday.")
m={}
for n,s in L.items():
    x,sr=k.create(s,voice='bm_george',speed=.86,lang='en-gb')
    i=np.where(np.abs(x)>.012)[0];x=x[max(0,i[0]-600):i[-1]+2400];sf.write(f'{n}.wav',x,sr);m[n]=round(len(x)/sr,2)
x,sr=k.create("Wait!",voice='bm_lewis',speed=.6,lang='en-gb');i=np.where(np.abs(x)>.012)[0];sf.write('wait.wav',x[i[0]:i[-1]+1500],sr);m['wait']=round((i[-1]-i[0])/sr,2)
print(m,sum(m.values()),sum(len(s.split()) for s in L.values()))
