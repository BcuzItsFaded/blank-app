"""Kokoro voices + phoneme timings for lip-sync.
Usage: python voices.py kokoro-v1.0.onnx voices-v1.0.bin OUT_DIR
Writes OUT_DIR/<id>.wav (48 kHz) and lines.json with visemes in seconds."""
import sys, json, onnx, numpy as np, soundfile as sf, onnxruntime as ort
from pathlib import Path
from scipy import signal
from kokoro_onnx import Kokoro
model, vbin, out = sys.argv[1], sys.argv[2], Path(sys.argv[3]); out.mkdir(exist_ok=True, parents=True)
SR = 48000
# id, who, spoken text, subtitle, speed
LINES = [
 ("m1","marlo","Rule one of night delivery. Never be late.",None,1.02),
 ("b1","bea","One box left, Marlo. Thirteenth floor, Halftone Tower.",None,1.02),
 ("m2","marlo","Who orders something at three in the morning?",None,1.12),
 ("b2","bea","Somebody called... Gloom.",None,.92),
 ("m3","marlo","Gloom who?",None,1.0),
 ("g1","gloom","Marlo.",None,.72),
 ("m4","marlo","Bea? My shadow just said my name.",None,.98),
 ("b3","bea","Then run, honey.",None,.95),
 ("g2","gloom","Wait!",None,.85),
 ("m5","marlo","Nope! Nope, nope, nope!",None,1.18),
 ("g3","gloom","The box!",None,.85),
 ("m6","marlo","You can't have it! It needs a signature!",None,1.15),
 ("m7","marlo","Okay. Okay! What do you want?",None,1.05),
 ("g4","gloom","To sign for it.",None,.92),
 ("m8","marlo","What?",None,.9),
 ("g5","gloom","I'm Gloom. Thirteenth floor. You ran right past my building.",None,1.0),
 ("m9","marlo","You chased me for nine blocks!",None,1.1),
 ("g6","gloom","You are very fast.",None,.92),
 ("m10","marlo","A night light? But you're... the dark.","A night-light? But you're... the dark.",.98),
 ("g7","gloom","I know.",None,.85),
 ("g8","gloom","It's scary in here.",None,.88),
 ("b4","bea","Marlo, honey? Did you get the signature?",None,1.0),
 ("m11","marlo","Yeah, Bea. Five stars.",None,.92),
]
# voice, pitch factor (playback rate)
CAST = {"marlo":("af_bella",1.05),"bea":("bf_emma",.93),"gloom":("am_fenrir",.80)}
# expose the per-phoneme duration tensor
g = onnx.load(model)
cand = [n for n in g.graph.node if n.op_type=="Round"] or [n for n in g.graph.node if n.op_type=="Clip"]
print("duration nodes:", [(n.name,n.op_type,n.output[0]) for n in cand])
dur = cand[0].output[0]
g.graph.output.append(onnx.helper.make_tensor_value_info(dur, onnx.TensorProto.FLOAT, None))
o = ort.SessionOptions(); o.intra_op_num_threads = 4
sess = ort.InferenceSession(g.SerializeToString(), o, providers=["CPUExecutionProvider"])
names = [i.name for i in sess.get_inputs()]; print(names)
k = Kokoro(model, vbin)
def vis(p):
    if p in "pbm": return "M"
    if p in "fv": return "F"
    if p in "ɑaæʌAIɐW": return "A"
    if p in "ɛeiɪᵻEj": return "E"
    if p in "oɔOɒQ": return "O"
    if p in "uʊwɹɝɚəɜ": return "U" if p in "uʊwɹ" else "S"
    if p in "lnðθ": return "L"
    if p.isalpha() or p in "ʃʒʧʤɡŋɾʔ": return "S"
    return None   # stress marks extend the neighbour; punctuation closes
res=[]
for id,who,text,sub,sp in LINES:
    v,pitch = CAST[who]
    ph = k.tokenizer.phonemize(text, "en-us"); tok = k.tokenizer.tokenize(ph)
    chars=[c for c in ph if c in k.tokenizer.vocab]; assert len(chars)==len(tok)
    style = k.get_voice_style(v)[len(tok)]
    inp={}
    for n in sess.get_inputs():
        if "speed" in n.name: inp[n.name]=np.array([sp],np.float32 if "float" in n.type else np.int32)
        elif "style" in n.name: inp[n.name]=np.asarray(style,np.float32).reshape(1,-1)
        else: inp[n.name]=np.array([[0,*tok,0]],np.int64)
    a,d = sess.run([sess.get_outputs()[0].name,dur],inp); a=a.squeeze(); d=d.squeeze().astype(float)
    unit=len(a)/24000/d.sum(); t=np.concatenate([[0],np.cumsum(d)])*unit/pitch
    a=signal.resample_poly(a, int(round(2000/pitch)), 1000); 
    loud=np.flatnonzero(abs(a)>.012*abs(a).max()/.5); s=max(loud[0]-960,0); e=min(loud[-1]+3000,len(a))
    a=a[s:e]; a=a*(.6/abs(a).max()); off=s/SR
    a[-800:]*=np.linspace(1,0,800)
    V=[]
    for i,c in enumerate(chars):
        m=vis(c); t0,t1=t[i+1]-off,t[i+2]-off
        if c in "ˈˌː" : 
            if c=="ː" and V: V[-1][1]=round(t1,3)
            continue
        if m is None: m="X"
        V.append([round(t0,3),round(t1,3),m])
    env=[float(np.sqrt(np.mean(a[i:i+2000]**2))) for i in range(0,len(a),2000)]
    sf.write(out/f"{id}.wav",a,SR)
    res.append(dict(id=id,who=who,text=sub or text,dur=round(len(a)/SR,3),vis=V,env=[round(x/.25,2) for x in env]))
    print(id,who,round(len(a)/SR,2),round(d.sum()),ph)
json.dump(res,open(out/"lines.json","w"),ensure_ascii=False); print("total",sum(r["dur"] for r in res))
