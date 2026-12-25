"""Single source for dialogue, voices and shot timing."""
# name: (speaker, text)   b=Bea  w=Walt  u=Gus  o=Otis  r=Roz  k=Keeper  g=the man with his thumb out  p=the passenger
LINES = {
 'u1':('u',"That guy again!"), 'w1':('w',"That's the third time."),
 'k1':('k',"Bea never stops for anyone. No matter who asks."), 'u2':('u',"Can we stop? I have to pee."), 'b1':('b',"Nope."), 'r1':('r',"Faster!"),
 'k2':('k',"Five miles from home, they saw a man with his thumb out."), 'b2':('b',"Nope. No room."),
 'w2':('w',"He looks sad."), 'o1':('o',"Guys, that's a ghost."), 'u3':('u',"You say that about everyone."),
 'u4':('u',"Hey, same guy!"), 'w3':('w',"How did he get ahead of us?"), 'o2':('o',"Because he's a ghost!"), 'u5':('u',"Or he's twins."),
 'b3':('b',"Why is this wagon so heavy?"), 'u6':('u',"I had two lunches."),
 'u7':('u',"Walt, stop touching my shoulder."), 'w4':('w',"I'm holding soup. With both hands."), 'u8':('u',"Huh."),
 'w5':('w',"Is he counting us?"), 'r2':('r',"Go through him!"), 'b4':('b',"Move!"), 'g1':('g',"One. Two. Three. Four. Five. Six."),
 'u9':('u',"But there's only five of us."), 'w6':('w',"He's bad at math."),
 'u10':('u',"He followed us home!"), 'b5':('b',"What do you want from us?"),
 'k5':('k',"He was never asking for a ride."), 'k6':('k',"He was pointing."),
 'b6':('b',"Okay. Is everybody in?"), 'w7':('w',"One."), 'o3':('o',"Two."), 'u11':('u',"Three."), 'r3':('r',"Four."), 'b7':('b',"Five."), 'p1':('p',"Six."),
 'p2':('p',"Thank you for the ride."),
 'k7':('k',"Bea was so sure what he wanted, she never asked him."), 'k9':('k',"I'm the Keeper. Mind the edges."),
 'o4':('o',"I told you he was a ghost."), 'r4':('r',"Worth it."), 'u12':('u',"I still have to pee."),
}
VOICE = {'b':('af_nova',1.20,.78),'w':('am_adam',1.30,.72),'u':('am_puck',1.25,.68),'r':('af_sky',1.34,.76),'o':('am_eric',1.38,.72),'k':('bm_george',.90,.98),'g':('am_adam',.92,.66),'p':('af_bella',1.30,.56)}  # voice, pitch, speed
# shot: ([(line, pause before it)], tail)
SHOTS = [
 ('hook',[('u1',.7),('w1',.3)],.7), ('title',[],2.0),
 ('ride',[('k1',.6),('u2',.5),('b1',.3),('r1',.35)],.7), ('mile5',[('k2',.4),('b2',.6)],.9), ('boys1',[('w2',.4),('o1',.35),('u3',.35)],.8),
 ('mile4',[('u4',1.2)],.7), ('boys2',[('w3',.3),('o2',.3),('u5',.35)],.8),
 ('mile3',[('b3',1.5)],.4), ('lunch',[('u6',.3)],1.0),
 ('hand',[('u7',1.9),('w4',.5),('u8',.9)],1.6),
 ('mile2',[('w5',1.7)],1.4), ('mile1',[('r2',.5),('b4',.3)],.4), ('through',[('g1',.8)],.8), ('math',[('u9',.5),('w6',.4)],.9),
 ('house',[],4.0), ('locks',[],1.8), ('window',[('u10',.8),('b5',.5)],.9),
 ('thumb',[('k5',.7),('k6',.7)],1.0),
 ('count',[('b6',.8),('w7',.5),('o3',.4),('u11',.4),('r3',.4),('b7',.4),('p1',1.6)],1.1), ('realize',[],3.2), ('behind',[('p2',1.2)],.5), ('eyes',[],1.4), ('black',[],1.1),
 ('keeper',[('k7',.8),('k9',.8)],.9), ('loop',[('o4',2.0),('r4',.4),('u12',.5)],2.4),
]
TOTAL = 120.0
