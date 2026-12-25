"""Dialogue (word for word from the series script) and shot timing. i=Milo b=Benny s=Sofia g=Gus v=Toilet Monster p=Principal"""
LINES = {
 'b1':('b',"There's something living inside toilet number three!"), 'i1':('i',"Probably Gus's lunch from yesterday."), 'g1':('g',"Those burritos were delicious."), 's1':('s',"That's not something to be proud of."),
 'v1':('v',"Feed meeeee..."), 'b2':('b',"IT TALKS!"), 'g2':('g',"Finally, somebody who understands me."),
 'v2':('v',"I've been hungry for fifty years!"), 'i2':('i',"Have you tried the cafeteria?"), 'v3':('v',"I'm hungry, not desperate."),
 'v4':('v',"DISGUSTING!"), 's2':('s',"What exactly do you eat?"), 'v5':('v',"Homework!"),
 'i3':('i',"We're never doing homework again!"), 'b3':('b',"This is the greatest supernatural discovery in history!"), 'v6':('v',"MORE HOMEWORK!"),
 's3':('s',"Algebra. Works every time."),
 'p1':('p',"Who's responsible for this mess?"), 'g3':('g',"Why is it always me?!"),
 'v7':('v',"Did you finish your homework?"), 'i4':('i',"Oh, you've got to be kidding me!"), 'v8':('v',"You forgot question seven."), 'i5':('i',"AAAAAAH!"),
}
SAY = {'v1':"Feed... me.", 'b2':"It talks!", 'v4':"Disgusting!", 'v6':"More homework!", 'g3':"Why is it always me?!", 'i5':"Aaaaaaah!"}
SPEED = {'b1':1.08,'i1':.9,'g1':.78,'s1':.84,'v1':.62,'b2':1.0,'g2':.78,'v2':.95,'i2':.9,'v3':.8,'v4':.85,'s2':.86,'v5':.85,'i3':1.0,'b3':1.02,'v6':.8,'s3':.78,'p1':.86,'g3':.92,'v7':.8,'i4':.95,'v8':.76,'i5':.8}
CUT = {'g3':[(0,.10),(1.52,1.64)],'g1':[(0,.17)],'g2':[(0,.18)],'b2':[(0,.06)]}   # seconds to silence: the voice sometimes hums before a word
SHOTS = [
 ('title',[],2.0), ('hall',[('b1',3.8),('i1',1.2),('g1',1.2),('s1',1.0)],2.2),
 ('enter',[('v1',6.6),('b2',.6),('g2',1.7)],1.2), ('lid',[('v2',5.2),('i2',1.4),('v3',1.4)],1.8),
 ('nugget',[('v4',6.4),('s2',1.6),('v5',1.2)],4.2), ('feast',[('i3',4.2),('b3',.8),('v6',6.0)],1.8),
 ('chase',[('s3',15.4)],4.0), ('mess',[('p1',4.6),('g3',3.2)],2.0),
 ('morning',[('v7',6.4),('i4',1.4),('v8',1.3),('i5',.6)],.9), ('black',[],1.5),
]
TOTAL = 150.0
