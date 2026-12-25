"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz s=Stan i=Inspector Crumb m=Mr. Dibble q=Principal Plum n=Chip h=Mister Honk"""
LINES = {
 's1':('s',"One sample per customer!"), 'r1':('r',"I'm a different customer."), 'o1':('o',"That's Roz in a mustache."), 's2':('s',"Welcome, sir!"),
 'u0':('u',"Welcome to Oddsock!"),
 'b1':('b',"I made a list. Milk. Bread. Order."), 'o2':('o',"Order isn't food."), 'b2':('b',"It is at my house."), 'u1':('u',"Where's the bathroom?"), 's3':('s',"Past aisle nine. Left at the cheese. Then ask again."),
 'w1':('w',"Go on without me."),
 'r2':('r',"One for Grandma, please."), 's4':('s',"Of course, ma'am!"), 'r3':('r',"One for my business."), 's5':('s',"Right away, boss!"), 'r4':('r',"I'm a lamp."), 's6':('s',"Lamps eat free!"),
 'u2':('u',"Is this still the store?"), 'h1':('h',"Honk."), 'u3':('u',"He says, four more days."),
 'o3':('o',"Roz! You ate one of everything!"), 'r5':('r',"Not the mops. I'm saving those."),
 'i1':('i',"Nobody move! Food inspector!"), 'b3':('b',"Finally. A professional."), 'i2':('i',"This child contains nine hundred snacks. By law, she is a restaurant."), 'r6':('r',"I'd like to thank my mouth."), 'w2':('w',"Do you have soup?"), 'r7':('r',"Somewhere."),
 'n1':('n',"Breaking news. A new restaurant is open. It is eight years old."), 'n2':('n',"I waited two hours. It waved at me."),
 'b4':('b',"Name?"), 'h2':('h',"Honk."), 'b5':('b',"Honk, party of one."), 'm1':('m',"What's good here?"), 'r8':('r',"Nothing. I ate it."), 'm2':('m',"I'll have that!"),
 'o4':('o',"There's no food! She ate it all!"), 'q1':('q',"It's very exclusive."), 'r9':('r',"Does anybody want a high five?"), 'q2':('q',"Five stars."), 'm3':('m',"Can I get one to go?"),
 'r10':('r',"I'm hungry."), 'i3':('i',"A hungry restaurant? You're closed!"), 'r11':('r',"One sample, please."), 's7':('s',"Welcome back, sir!"),
 'u4':('u',"The bathroom! I made it!"), 's8':('s',"One per customer. The goose just went."), 'h3':('h',"Honk."), 'u5':('u',"I'm a different customer."), 's9':('s',"Nice try, Gus."),
}
SHOTS = [
 ('hook',[('s1',.6),('r1',.5),('o1',.4),('s2',.5)],.7), ('intro',[('u0',4.6)],.6), ('title',[],1.8),
 ('list',[('b1',.5),('o2',.4),('b2',.4),('u1',.4),('s3',.4)],.7), ('soup',[('w1',1.5)],1.1),
 ('disguise',[('r2',.5),('s4',.4),('r3',.5),('s5',.4),('r4',.6),('s6',.5)],.6), ('aisle',[('u2',1.0),('h1',.5),('u3',.4)],.9),
 ('full',[('o3',.5),('r5',.4)],.6), ('law',[('i1',.5),('b3',.4),('i2',.5),('r6',.6),('w2',.5),('r7',.5)],.8), ('news',[('n1',.5),('n2',.5)],.8),
 ('open',[('b4',.6),('h2',.4),('b5',.4),('m1',.5),('r8',.4),('m2',.4)],.6), ('stars',[('o4',.4),('q1',.4),('r9',.6),('q2',.9),('m3',.6)],.8),
 ('closed',[('r10',.6),('i3',.5)],.7), ('again',[('r11',.6),('s7',.4)],.7),
 ('tag',[('u4',.6),('s8',.5),('h3',.5),('u5',.9),('s9',.6)],2.4),
]
TOTAL = 120.0
