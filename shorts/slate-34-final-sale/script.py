"""Single source for dialogue, voices and shot timing."""
# name: (speaker, text)   b=Bea  w=Walt  u=Gus  o=Otis  r=Roz  k=narrator  a=mall loudspeaker  d=the mannequin
LINES = {
 'n1':('n',"Breaking news. The mall is closed. Families are being forced to talk to each other."), 'w4':('w',"That's a fire code violation."),
 'u1':('u',"That dummy just blinked."), 'w1':('w',"Takes one to know one."),
 'k1':('k',"Roz never reads the fine print. Or any print."),
 'o1':('o',"Wait. Didn't we die last week?"), 'r1':('r',"New week, new us!"),
 'a1':('a',"Attention, shoppers. The mall is now closed. Go be sad at home."), 'r2':('r',"Free mall!"), 'b1':('b',"Five minutes. Then we go home."), 'u2':('u',"Can I pee first?"), 'b2':('b',"Nope."),
 'w2':('w',"This one says, returned. Like my stepdad."), 'o2':('o',"Guys, they moved."), 'u3':('u',"So did my dentist. Nobody cares."),
 'd1':('d',"Excuse me. Is it my turn yet?"),
 'd2':('d',"Everyone gets one turn as a person. Then you come back."), 'b3':('b',"How do you know when it's over?"), 'd3':('d',"It's on your receipt."),
 'w3':('w',"One boy. Soup included."), 'u4':('u',"One boy. Slightly dented."), 'o3':('o',"Return by nine o'clock. Tonight!"),
 'b4':('b',"Run!"), 'b5':('b',"It's locked!"),
 'r3':('r',"No receipt, no return. Eat it!"), 'u5':('u',"Mine needs ketchup."), 'r4':('r',"Ha! We beat capitalism!"),
 'a2':('a',"Unpaid items must go back on the shelf."), 'b6':('b',"Roz. What did the receipt say?"), 'r5':('r',"I don't know. I ate it."),
 'd4':('d',"Finally. Our turn to have jobs and back pain."),
 'o4':('o',"I told you they moved."), 'r6':('r',"Still worth it."), 'u6':('u',"Plastic or not, I have to pee."),
}
VOICE = {'b':('af_nova',1.20,.78),'w':('am_adam',1.30,.72),'u':('am_puck',1.25,.68),'r':('af_sky',1.34,.76),'o':('am_eric',1.38,.72),'k':('bm_george',.90,.98),'a':('af_sarah',1.0,.92),'d':('af_bella',1.16,.66),'n':('am_fenrir',1.02,1.0)}  # voice, pitch, speed
# shot: ([(line, pause before it)], tail)
SHOTS = [
 ('hook',[('u1',.9),('w1',.35)],1.0), ('title',[],1.9), ('walk',[('k1',.5)],.6), ('died',[('o1',.3),('r1',.3)],.6),
 ('close',[('a1',1.0),('r2',.8),('b1',.4),('u2',.35),('b2',.3)],.7), ('news',[('n1',.5)],.5), ('shop',[('w2',1.0),('o2',.6),('u3',.35)],.8),
 ('alive',[('d1',1.6)],.3), ('scream',[],1.6), ('rule',[('d2',.5),('b3',.4),('d3',.4)],1.0),
 ('rcpt',[('w3',.7),('u4',.5),('o3',.5)],.7), ('clock',[],2.0), ('run',[('b4',.2)],1.6), ('gate',[('b5',.9),('w4',.4)],.8), ('near',[],2.4),
 ('eat',[('r3',.3),('u5',1.8)],.9), ('nine',[('r4',2.4)],.7), ('exit',[],3.2), ('alarm',[('a2',.7),('b6',.6),('r5',.5)],1.2), ('turn',[],5.6),
 ('leave',[('d4',1.7)],2.2), ('black',[],.9), ('loop',[('o4',1.8),('r6',.4),('u6',.5)],2.6),
]
TOTAL = 120.0
