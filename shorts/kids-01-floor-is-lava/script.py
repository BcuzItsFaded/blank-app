"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz y=Gus's mom m=Mr. Dibble q=Principal Plum n=Chip h=Mister Honk"""
LINES = {
 'r1':('r',"The floor is lava!"), 'o1':('o',"It's carpet."), 'w1':('w',"That's what lava wants you to think."), 'o8':('o',"It has a stain shaped like Gus."), 'u9':('u',"That was a good nap."),
 'u0':('u',"Welcome to Oddsock!"),
 'b1':('b',"Rule one. Nobody touches the floor."), 'u2':('u',"For how long?"), 'b2':('b',"Until I finish the paperwork."), 'u3':('u',"But I have to pee."), 'b3':('b',"There's a form for that."),
 'w2':('w',"My soup is still down there."), 'w3':('w',"Be brave, little guy."), 'o5':('o',"You could just pick it up."), 'w5':('w',"And lose two friends?"),
 'y1':('y',"Kids! Dinner!"), 'r2':('r',"The floor is lava!"), 'y2':('y',"Oh no! I just mopped it!"), 'y3':('y',"Linda? It's lava. Tell everyone."), 'y4':('y',"No, Linda. Not lamb. Lava."),
 'n1':('n',"Breaking news. The floor is lava. I am standing on my co-host."), 'n2':('n',"She is fine. She says, ow."),
 'm1':('m',"I've been up here since lunch."), 'q3':('q',"I'm late for a meeting. It's on that roof."), 'o2':('o',"It's snow! You're all hiding from snow!"), 'q1':('q',"That is exactly what lava would say."),
 'o3':('o',"Look! I'm standing on it!"), 'm2':('m',"He's lava proof!"), 'q2':('q',"Carry us!"), 'm3':('m',"I'll pay you in pizza!"),
 'r5':('r',"Go left! No, the other left!"), 'w6':('w',"Nice up here."), 'o4':('o',"I hate being right."),
 'u4':('u',"Otis! Take me to the bathroom!"), 'o6':('o',"You have legs."), 'u8':('u',"They're busy!"), 'h1':('h',"Honk."), 'u5':('u',"How did he get in there?"), 'w4':('w',"He's a goose. He took the ceiling."),
 'r3':('r',"Okay! The floor is floor again!"), 'o7':('o',"It was always floor!"), 'u6':('u',"Finally!"), 'r4':('r',"The ceiling is lava!"), 'u7':('u',"So. Close."), 'h2':('h',"Honk."),
}
SHOTS = [
 ('hook',[('r1',.8),('o1',.9),('w1',.4),('o8',.4),('u9',.4)],.7), ('intro',[('u0',4.6)],.6), ('title',[],1.8),
 ('rules',[('b1',.4),('u2',.3),('b2',.3),('u3',.4),('b3',.3)],.5), ('door',[],2.2), ('soup',[('w2',.4),('w3',.9),('o5',.5),('w5',.4)],1.1),
 ('mom',[('y1',.6),('r2',.4),('y2',.7),('y3',.7),('y4',.6)],.7), ('news',[('n1',.5),('n2',.5)],.7),
 ('street',[('m1',.8),('q3',.4),('o2',.4),('q1',.4)],1.0), ('proof',[('o3',.4),('m2',1.1),('q2',.3),('m3',.3)],.4), ('tower',[('r5',.5),('w6',.4),('o4',1.6)],1.3),
 ('ask',[('u4',.5),('o6',.4),('u8',.3)],.4), ('trek',[('h1',2.2),('u5',.4),('w4',.4)],1.1),
 ('again',[('r3',.4),('o7',.4),('u6',.5)],.3), ('ceiling',[('r4',.2)],1.3), ('tag',[('u7',1.7),('h2',.7)],2.4),
]
TOTAL = 120.0
