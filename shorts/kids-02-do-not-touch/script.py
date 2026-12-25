"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz d=Dot, comic store owner m=Mr. Dibble q=Principal Plum n=Chip h=Mister Honk"""
LINES = {
 'd1':('d',"Do not touch it. Do not look at it. Do not think about it."), 'u1':('u',"I'm thinking about it!"), 'd2':('d',"Stop!"),
 'u0':('u',"Welcome to Oddsock!"),
 'w1':('w',"What's it about?"), 'd3':('d',"Nobody knows. Reading it would ruin it."), 'o1':('o',"So it's a book nobody can read?"), 'd4':('d',"Yes. It's my favorite."), 'w4':('w',"I only read soup labels."), 'd10':('d',"Any good?"), 'w5':('w',"The ending is salty."),
 'b1':('b',"If I had powers, I'd be The Clipboard!"), 'r1':('r',"Snack Attack!"), 'w2':('w',"I am The Broth."), 'u2':('u',"Captain Hold It!"), 'o2':('o',"Told You So Boy. Nobody ever calls."),
 'd5':('d',"My comic! It's gone!"), 'b2':('b',"Nobody leave! I've always wanted to say that."),
 'b3':('b',"Where were you today?"), 'h1':('h',"Honk."), 'u3':('u',"He wants a lawyer."), 'b4':('b',"And you, pizza?"), 'w3':('w',"He's always like that."), 'm1':('m',"I thought this was the bank."), 'b6':('b',"What's in your pocket?"), 'm3':('m',"Pizza."), 'b7':('b',"And the other pocket?"), 'm4':('m',"Backup pizza."),
 'n1':('n',"Breaking news. A comic book is missing. Grown men are crying. One of them is me."),
 'o3':('o',"Roz. What's under your sandwich?"), 'r2':('r',"A placemat."), 'd6':('d',"That placemat is worth a million dollars!"), 'r3':('r',"Now it has jam."), 'o5':('o',"Didn't you see the signs?"), 'r4':('r',"What signs?"), 'd11':('d',"There were nine signs!"), 'r5':('r',"Oh. I ate those."),
 'm2':('m',"The only one with jam? Two million!"), 'q1':('q',"Three million!"), 'd7':('d',"Everybody! Get more jam!"),
 'o4':('o',"You can read it now. It's all sticky pages and no words."), 'd8':('d',"Then it's perfect."), 'r6':('r',"Can I lick it?"), 'd12':('d',"Fine. One corner."),
 'u4':('u',"Excuse me. Where's the bathroom?"), 'd9':('d',"Do not touch it. Do not look at it. Do not think about it."), 'u5':('u',"I'm thinking about it!"),
}
SHOTS = [
 ('hook',[('d1',.7),('u1',.5),('d2',.2)],.6), ('intro',[('u0',4.6)],.6), ('title',[],1.8),
 ('store',[('w1',.6),('d3',.4),('o1',.4),('d4',.4),('w4',.5),('d10',.4),('w5',.4)],.8), ('heroes',[('b1',.4),('r1',.5),('w2',.6),('u2',.6),('o2',.6)],.8),
 ('gone',[('d5',.9),('b2',.9)],.7), ('lineup',[('b3',.6),('h1',.5),('u3',.4),('b4',.6),('w3',1.2),('m1',.6),('b6',.4),('m3',.4),('b7',.4),('m4',.5)],.9), ('news',[('n1',.5)],.8),
 ('found',[('o3',.7),('r2',.4),('d6',.5),('r3',.5),('o5',.9),('r4',.4),('d11',.3),('r5',.6)],1.0), ('auction',[('m2',.3),('q1',.3),('d7',.5)],.3), ('jam',[],2.4),
 ('read',[('o4',.4),('d8',.4),('r6',.4),('d12',.7)],.7), ('tag',[('u4',.8),('d9',.4),('u5',.4)],2.4),
]
TOTAL = 120.0
