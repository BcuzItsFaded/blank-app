import json, math
BG="#0F172A"
cuts=[
 dict(id="hook",type="hero_title",in_seconds=0,out_seconds=4,text="How Neural Networks Learn",subtitle="In 30 seconds",backgroundColor=BG),
 dict(id="guess",type="callout",in_seconds=4,out_seconds=9,title="Step 1: Guess",text="Show the network a photo. With random weights, it guesses: \"dog\". The photo is a cat.",callout_type="info",accentColor="#22D3EE",backgroundColor=BG),
 dict(id="error",type="stat_card",in_seconds=9,out_seconds=13,stat="92% wrong",subtitle="Step 2: Measure the error with a loss function",accentColor="#F97316",backgroundColor=BG),
 dict(id="backprop",type="callout",in_seconds=13,out_seconds=18,title="Step 3: Backpropagate",text="Trace the blame backward. Nudge every weight a tiny step in the direction that shrinks the error.",callout_type="tip",accentColor="#A78BFA",backgroundColor=BG),
 dict(id="loss",type="line_chart",in_seconds=18,out_seconds=25,title="Repeat millions of times: loss falls",
      chartSeries=[dict(label="Loss",data=[dict(x=i,y=round(2.4*math.exp(-i/9)+0.08,3)) for i in range(0,41,2)])],
      chartColors=["#34D399"],showGrid=True,xLabel="Training steps",yLabel="Loss",backgroundColor=BG),
 dict(id="close",type="text_card",in_seconds=25,out_seconds=30,text="Guess. Measure. Adjust. Repeat.",color="#F8FAFC",backgroundColor=BG),
]
script=[("Neural networks learn by trial and error.",0.4),("First, they guess. With random weights, the answer is wrong.",4.2),
("Next, a loss function measures just how wrong.",9.2),("Then backpropagation traces the blame backward, nudging every weight a little.",13.2),
("Repeat that millions of times, and the loss keeps falling.",18.2),("Guess. Measure. Adjust. Repeat.",25.5)]
caps=[]
for line,t0 in script:
    ws=line.split(); dur=0.36
    for i,w in enumerate(ws):
        caps.append(dict(word=w,startMs=int((t0+i*dur)*1000),endMs=int((t0+(i+1)*dur)*1000),pageBreakAfter=(i==len(ws)-1)))
json.dump(dict(theme="flat-motion-graphics",cuts=cuts,overlays=[],captions=caps,audio={},
  captionStyle=dict(wordsPerPage=4,fontSize=44,bottomOffset=30)),open("props.json","w"),indent=1)
