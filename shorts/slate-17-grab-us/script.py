"""Single source for dialogue, voices and shot timing."""
# name: (speaker, text)   b=Bea w=Walt u=Gus o=Otis r=Roz k=Keeper c=the claw machine m=Mr. Dibble, manager v=the other Gus
LINES = {
 'c1':('c',"Gus."), 'u1':('u',"That machine just said my name!"), 'w1':('w',"It says Grab Us. You can't read."),
 'k1':('k',"Gus has carried one sock his whole life. Nobody ever asked why."),
 'o1':('o',"Every time we go indoors, we die!"), 'b1':('b',"They have pizza."), 'o2':('o',"Okay."),
 'm1':('m',"Welcome to Pizza Dungeon. Nobody has died here today."), 'o3':('o',"Today?"),
 'c2':('c',"Gus. I have your other sock."), 'u2':('u',"There's another one?"),
 'r1':('r',"Ooh. Fine print!"), 'b2':('b',"Read it."), 'r2':('r',"Never."), 'w2':('w',"It says, take one, leave one."),
 'u3':('u',"I won a ham!"), 'w3':('w',"Where's my soup?"),
 'u4':('u',"I won teeth!"), 'o4':('o',"My headphones! Ew. Is that your real voice?"),
 'b3':('b',"Your machine is robbing us!"), 'm2':('m',"That's not ours. It just showed up and started paying rent."),
 'u5':('u',"I got the sock!"), 'v1':('v',"Finally. I've been in there since Tuesday."),
 'b4':('b',"Which one is the real Gus?"), 'w4':('w',"The real one has to pee."), 'u6':('u',"I have to pee!"), 'v2':('v',"I have to pee!"),
 'r3':('r',"Let's keep both!"), 'c3':('c',"Take one. Leave one."), 'u7':('u',"Guys?"),
 'w5':('w',"Do you still have to pee?"), 'v3':('v',"No."),
 'o5':('o',"That's not Gus!"), 'r4':('r',"Yeah, but he shares his ham."),
 'k7':('k',"Nobody listened to Gus until he stopped complaining."), 'k9':('k',"I'm the Keeper. Mind the edges."),
 'u8':('u',"Guys? Now I really have to pee."), 'm3':('m',"Not in there, you don't."),
}
VOICE = {'b':('af_nova',1.20,.78),'w':('am_adam',1.30,.72),'u':('am_puck',1.25,.68),'r':('af_sky',1.34,.76),'o':('am_eric',1.38,.72),'k':('bm_george',.90,.98),
 'c':('am_onyx',.86,.86),'m':('am_michael',.93,.92),'v':('am_puck',1.22,.70)}  # voice, pitch, speed
# shot: ([(line, pause before it)], tail)
SHOTS = [
 ('hook',[('c1',.8),('u1',.5),('w1',.35)],.8), ('title',[],1.9), ('walk',[('k1',.4)],.5), ('doors',[('o1',.4),('b1',.35),('o2',.5)],.6),
 ('door',[('m1',.8),('o3',.4)],.7), ('call',[('c2',.8),('u2',.4)],.7), ('print',[('r1',.3),('b2',.3),('r2',.4),('w2',.4)],.7),
 ('ham',[('u3',2.2),('w3',1.2)],1.0), ('teeth',[('u4',1.7),('o4',1.1)],1.0), ('rob',[('b3',.3),('m2',.4)],1.2),
 ('sock',[('u5',2.0),('v1',2.0)],.4), ('two',[],1.7), ('which',[('b4',.3),('w4',.4),('u6',.4),('v2',.3)],.9),
 ('both',[('r3',.2),('c3',.6)],.6), ('take',[('u7',1.5)],1.5), ('quiet',[('w5',1.0),('v3',1.1)],2.2), ('home',[('o5',.5),('r4',.4)],1.2),
 ('black',[],.8), ('keeper',[('k7',.8),('k9',.8)],.9), ('loop',[('u8',1.6),('m3',.6)],2.4),
]
TOTAL = 120.0
