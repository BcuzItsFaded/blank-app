"""Single source for dialogue, voices and shot timing."""
# name: (speaker, text)   b=Bea  w=Walt  u=Gus  o=Otis  r=Roz  k=narrator  g=the man with his thumb out  p=the passenger
LINES = {
 'n1':('n',"Breaking news. A local man is standing. More at eleven."), 'o6':('o',"She walked through a door!"), 'u13':('u',"It was open!"), 'u14':('u',"You're welcome!"),
 'u1':('u',"That guy again!"), 'w1':('w',"Third time. Great cardio."),
 'k1':('k',"Bea never stops for anyone. No matter who asks."), 'u2':('u',"Can we stop? I have to pee."), 'b1':('b',"Nope."), 'r1':('r',"Faster!"),
 'k2':('k',"Five miles from home, they saw a man with his thumb out."), 'b2':('b',"Nope. We're at capacity."),
 'w2':('w',"He looks like my dad at the grocery store."), 'o1':('o',"Guys, that's a ghost."), 'u3':('u',"You said that about my grandma."),
 'u4':('u',"Hey, same guy!"), 'w3':('w',"How did he get ahead of us?"), 'o2':('o',"Because he's a ghost!"), 'u5':('u',"Or he has a bus pass."),
 'b3':('b',"Why is this wagon so heavy?"), 'u6':('u',"I had three lunches. It's a condition."),
 'u7':('u',"Walt, stop touching my shoulder."), 'w4':('w',"I'm holding soup. With both hands."), 'u8':('u',"Then who's being so nice to me?"),
 'w5':('w',"Is he counting us?"), 'r2':('r',"Go through him!"), 'b4':('b',"Move!"), 'g1':('g',"One. Two. Three. Four. Five. Six."),
 'u9':('u',"But there's only five of us."), 'w6':('w',"Must be from our school."),
 'u10':('u',"He followed us home!"), 'b5':('b',"We already gave at school!"),
 'k5':('k',"He was never asking for a ride."), 'k6':('k',"He was pointing."),
 'b6':('b',"Okay. Is everybody in?"), 'w7':('w',"One."), 'o3':('o',"Two."), 'u11':('u',"Three."), 'r3':('r',"Four."), 'b7':('b',"Five."), 'p1':('p',"Six."),
 'p2':('p',"Thank you for the ride."),
 'o4':('o',"I told you he was a ghost."), 'r4':('r',"Worth it."), 'u12':('u',"Can ghosts pee? Asking for me."),
}
VOICE = {'b':('af_nova',1.20,.78),'w':('am_adam',1.30,.72),'u':('am_puck',1.25,.68),'r':('af_sky',1.34,.76),'o':('am_eric',1.38,.72),'k':('bm_george',.90,.98),'g':('am_adam',.92,.66),'p':('af_bella',1.30,.56),'n':('am_fenrir',1.02,1.0)}  # voice, pitch, speed
# shot: ([(line, pause before it)], tail)
SHOTS = [
 ('hook',[('u1',.7),('w1',.3)],.7), ('title',[],2.0),
 ('ride',[('k1',.6),('u2',.5),('b1',.3),('r1',.35)],.7), ('mile5',[('k2',.4),('b2',.6)],.9), ('boys1',[('w2',.4),('o1',.35),('u3',.35),('o6',.3),('u13',.3)],.9),
 ('mile4',[('u4',1.2)],.7), ('boys2',[('w3',.3),('o2',.3),('u5',.35)],.8), ('news',[('n1',.5)],.5),
 ('mile3',[('b3',1.5)],.4), ('lunch',[('u6',.3)],1.0),
 ('hand',[('u7',1.9),('w4',.5),('u8',.9)],1.6),
 ('mile2',[('w5',1.7)],1.4), ('mile1',[('r2',.5),('b4',.3)],.4), ('through',[('g1',.8)],.8), ('math',[('u9',.5),('w6',.4)],.9),
 ('house',[],4.0), ('locks',[],1.8), ('window',[('u10',.8),('b5',.5)],.9),
 ('thumb',[('k5',.7),('k6',.7)],1.0),
 ('count',[('b6',.8),('w7',.5),('o3',.4),('u11',.4),('r3',.4),('b7',.4),('p1',1.6)],1.1), ('realize',[],3.2), ('behind',[('p2',1.2),('u14',.6)],.7), ('eyes',[],1.4), ('black',[],1.1),
 ('loop',[('o4',2.0),('r4',.4),('u12',.5)],2.4),
]
TOTAL = 120.0
