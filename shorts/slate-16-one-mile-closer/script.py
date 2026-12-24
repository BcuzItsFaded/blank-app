"""Single source for dialogue, voices and shot timing."""
# name: (speaker, text)   w=Wren  k=Keeper  g=the man with his thumb out  p=the passenger
LINES = {
 'w1':('w',"That's the third time I've passed him."),
 'k1':('k',"Wren Abbott rides home at midnight, and she never stops for anyone."),
 'k2':('k',"Five miles from home, she saw a man with his thumb out."), 'w2':('w',"Nope. Not tonight."),
 'k3':('k',"At four miles, she saw him again."), 'w3':('w',"How did he get ahead of me?"),
 'w4':('w',"Why is this bike so heavy?"), 'w5':('w',"I didn't touch that."),
 'k3b':('k',"Every mile, he was waiting. Every mile, he was closer to her door."),
 'w6':('w',"Stop following me!"), 'k4':('k',"She pedaled harder. The bike only got heavier."),
 'w7':('w',"Move! Move!"), 'g1':('g',"Not me."),
 'w8':('w',"Locked. I'm safe."), 'w9':('w',"What do you want from me?"),
 'k5':('k',"He was never asking for a ride."), 'k6':('k',"He was pointing."),
 'p1':('p',"Thank you for the ride."),
 'k7':('k',"She was so sure what he wanted from her,"), 'k8':('k',"she never asked what he was trying to tell her."),
 'k9':('k',"I'm the Keeper. Mind the edges."),
}
VOICE = {'w':('af_heart',1.10,.86),'k':('bm_george',.90,.98),'g':('am_adam',.92,.66),'p':('af_nova',1.28,.58)}  # voice, pitch, speed
# shot: ([(line, pause before it)], tail)
SHOTS = [
 ('hook',[('w1',1.0)],.7), ('title',[],2.2),
 ('ride',[('k1',.8)],.8), ('mile5',[('k2',.5),('w2',.6)],1.6),
 ('mile4',[('k3',.8)],1.6), ('ahead',[('w3',.5)],.9),
 ('mile3',[('w4',2.2)],1.0), ('bell',[('w5',1.7)],.9), ('waiting',[('k3b',.5)],.8),
 ('mile2',[('w6',1.9)],1.5), ('hand',[('k4',.6)],2.6),
 ('mile1',[('w7',1.0)],.5), ('through',[('g1',.9)],1.3),
 ('house',[],3.6), ('locks',[],2.0), ('safe',[('w8',.7)],1.3), ('window',[('w9',1.6)],1.0),
 ('thumb',[('k5',.8),('k6',.7)],1.0), ('realize',[],3.2), ('behind',[('p1',1.5)],.5), ('eyes',[],1.5), ('black',[],1.2),
 ('keeper',[('k7',.8),('k8',.25),('k9',.8)],.9), ('loop',[],4.2),
]
TOTAL = 120.0
