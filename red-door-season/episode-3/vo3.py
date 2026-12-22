from kokoro_onnx import Kokoro
import soundfile as sf,numpy as np,json
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin');N='bm_george'
L=[('a1',N,"Three knocks. In the middle of the night."),
('a2',N,"Sam counted the people in his house. His mother. His little brother, Ben. And himself. Three."),
('b1',N,"That morning, Sam had broken a window. And he had said... that Ben did it."),('b2',N,"Ben cried until he fell asleep."),
('c1',N,"It was coming from the closet. And the closet... had never been red."),('c2',N,"Sam pulled the blanket over his head. That is what blankets are for."),
('d1',N,"Four knocks."),('d2',N,"He counted again. His mother. Ben. Himself."),('d3',N,"Then who... was the fourth?"),
('e1',N,"When he looked again, the closet was open."),('e2',N,"He moved the light to the left. Nothing. To the right. Nothing."),('e3',N,"Then he moved it... up."),
('f1',N,"It leaned down, very close. And in his brother's voice, it asked him."),('f2','bf_lily',"Who broke the window?"),('f3',N,"He could have told the truth. It would have taken two words."),('f4','bf_emma',"Ben did."),
('g1',N,"The light came on. The closet was only a closet. And his mother was at the door."),('g3','bf_isabella',"Sam? Who are you talking to?"),('g4',N,"He pointed to his brother's bed. There was no bed."),('g5','bf_isabella',"Sweetheart. Who's Ben?"),
('h1',N,"And from inside the wall, very small... two knocks."),('h3',N,"How many people... are in your house?"),('ben','bf_lily',"Sam?")]
m={}
for n,v,s in L:
    x,sr=k.create(s,voice=v,speed=.8 if v==N else .78,lang='en-gb');i=np.where(np.abs(x)>.012)[0];x=x[max(0,i[0]-600):i[-1]+2400]
    p={'f2':1.22,'ben':1.3,'f4':1.2}.get(n,.95 if v==N else 1)     # children up, narrator slightly down
    x=np.interp(np.arange(0,len(x)-1,p),np.arange(len(x)),x);sf.write(f'e3/{n}.wav',x,sr);m[n]=round(len(x)/sr-.08,2)
json.dump(m,open('e3/dur.json','w'));print(m,sum(m.values()))
