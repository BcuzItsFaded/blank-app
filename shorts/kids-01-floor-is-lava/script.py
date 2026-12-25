"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz y=Gus's mom
One situation: only the person who started the game can end it, and she went home."""
LINES = {
 'u1':('u',"Can we stop playing now?"), 'b1':('b',"No. Roz started it. Only Roz can say when it's over."), 'u2':('u',"So where's Roz?"), 'b2':('b',"She went home."),
 'o1':('o',"She walked home?"), 'b3':('b',"Yeah."), 'o2':('o',"On the floor?"), 'w1':('w',"She was so young."),
 'u3':('u',"I can't feel my legs."), 'w2':('w',"That's how it starts."), 'u8':('u',"I found a chip in the couch."), 'w5':('w',"Is it good?"), 'u9':('u',"It was a penny."),
 'o3':('o',"You guys, it's carpet. I'm getting down."),
 'b4':('b',"Go ahead, Otis. But if you touch it, you're out, and we can't talk to you until Monday."), 'o4':('o',"It does look kind of hot."),
 'y1':('y',"Hi, kids. Lift your feet."), 'y2':('y',"What? What's wrong?"), 'w3':('w',"She doesn't know."), 'b5':('b',"Gus. It should come from you."),
 'u4':('u',"Mom. You're standing in lava."), 'y3':('y',"For how long?"), 'u5':('u',"Since you came in."), 'y4':('y',"Is that bad?"), 'w4':('w',"It's not great."), 'y5':('y',"I thought it was my new slippers."),
 'o6':('o',"There's no room up here."), 'u10':('u',"She's my mom!"), 'w6':('w',"She's had a long life, Gus."), 'y11':('y',"I'm thirty-four."),
 'y6':('y',"And only Roz can stop it?"), 'b6':('b',"Only Roz."), 'y7':('y',"Did you call her?"), 'b7':('b',"Nobody said we could call her."),
 'r1':('r',"Hello?"), 'b8':('b',"Roz! You're alive!"), 'r2':('r',"Who is this?"), 'b9':('b',"You have to say the game is over!"), 'r3':('r',"What do I get?"), 'b10':('b',"You can have Gus's bike."), 'u6':('u',"Mom!"), 'y8':('y',"Give her the bike, Gus."),
 'r4':('r',"Okay. Game over."), 'y9':('y',"Oh, that is so much better."), 'r5':('r',"The floor is water."), 'y10':('y',"I can't swim!"), 'u7':('u',"That was my bike."),
}
SPEED = {'b2':.9,'o1':.95,'b3':.9,'o2':.82,'w1':.8,'u3':.9,'w2':.82,'o4':.8,'y1':1.05,'w3':.82,'b5':.85,'u4':.85,'y3':.8,'y4':.85,'w4':.8,'y5':.82,'y7':.9,'b7':.85,'r1':.95,'r2':.95,'r3':.82,'b10':.95,'y8':.92,'r4':.85,'y9':.85,'r5':.8,'u7':.78,'u8':.88,'w5':.85,'u9':.78,'o6':.88,'w6':.8,'y11':.82}
SHOTS = [
 ('couch',[('u1',1.6),('b1',.3),('u2',.4),('b2',.4),('o1',.7),('b3',.4),('o2',.7),('w1',2.0)],1.0),
 ('later',[],1.4),
 ('stuck',[('u3',.8),('w2',.6),('u8',1.0),('w5',1.5),('u9',.7),('o3',1.1),('b4',.4),('o4',2.0)],.8),
 ('mom',[('y1',1.6),('y2',1.5),('w3',.5),('b5',.6),('u4',.8),('y3',1.2),('u5',.4),('y4',.6),('w4',.5),('y5',1.0),('o6',1.0),('u10',.25),('w6',.5),('y11',1.0)],.7),
 ('squeeze',[('y6',1.7),('b6',.3),('y7',.7),('b7',2.2)],.6),
 ('call',[('r1',.7),('b8',.2),('r2',.4),('b9',.2),('r3',.9),('b10',.5),('u6',.15),('y8',.3)],.6),
 ('back',[('r4',1.8),('y9',1.3),('r5',1.2),('y10',.5)],.7), ('tag',[('u7',2.2)],1.6),
]
TOTAL = 120.0
