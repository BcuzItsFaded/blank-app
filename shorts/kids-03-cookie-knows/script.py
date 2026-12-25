"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz l=Mrs. Lin e=Mei m=Mr. Dibble q=Principal Plum n=Chip h=Mister Honk"""
LINES = {
 'u1':('u',"It says, you will need the bathroom."), 'u2':('u',"How does it know?"), 'w1':('w',"Everyone knows, Gus."),
 'u0':('u',"Welcome to Oddsock!"),
 'l1':('l',"Welcome to Golden Noodle! What can I get you?"), 'b1':('b',"I made a chart."), 'o6':('o',"It's a menu, Bea."), 'b3':('b',"It's a dinner strategy."), 'w2':('w',"Soup, please."), 'l2':('l',"We have nine kinds."), 'w3':('w',"I live here now."),
 'r1':('r',"I ate the chopsticks."), 'l3':('l',"That's okay. Most people start with the food."), 'r3':('r',"Can I eat the table?"), 'l5':('l',"The table is extra."),
 'b2':('b',"It says, you are not in charge of dinner."), 'r2':('r',"Mine was crunchy."), 'o1':('o',"You ate the paper!"), 'r4':('r',"Now I'm full of wisdom."),
 'o2':('o',"Guys, cookies can't see the future."), 'w4':('w',"Mine says, Otis will say that."),
 'n1':('n',"Breaking news. My cookie was empty. I have never felt so understood."),
 'm1':('m',"It says, call your brother!"), 'y1':('y',"Mine says, the floor was never lava!"), 'q1':('q',"Mine says, hire fewer geese."), 'h1':('h',"Honk!"),
 'o3':('o',"Who writes these?"), 'l4':('l',"Not me. Fortune cookies aren't even from China. They're from California."), 'w5':('w',"California knows my name?"),
 'e1':('e',"Hi. I'm Mei. I write them."), 'o4':('o',"How do you know all about us?"), 'e2':('e',"You're very loud."), 'u3':('u',"Are you a wizard?"), 'e3':('e',"I'm nine."), 'b4':('b',"Do you need a manager?"), 'e6':('e',"I need a nap."),
 'e4':('e',"This one's for you."), 'o5':('o',"It says, somebody finally listened."), 'e5':('e',"Sorry, what?"),
 'u4':('u',"It says, not yet."), 'u5':('u',"It says, nope."), 'h2':('h',"Honk."), 'u6':('u',"What did yours say?"), 'h3':('h',"Honk."), 'u7':('u',"Lucky."),
}
SHOTS = [
 ('hook',[('u1',.7),('u2',.6),('w1',.4)],.8), ('intro',[('u0',4.6)],.6), ('title',[],1.8),
 ('order',[('l1',.6),('b1',.4),('o6',.5),('b3',.3),('w2',.7),('l2',.3)],.3), ('nine',[('w3',2.6)],.8), ('sticks',[('r1',.4),('l3',.5),('r3',.4),('l5',.4)],.9),
 ('cookies',[('b2',.6),('r2',.7),('o1',.3),('r4',.4)],.8), ('future',[('o2',.4),('w4',.6)],1.3), ('news',[('n1',.5)],.9),
 ('panic',[('m1',.7),('y1',.4),('q1',.4),('h1',.4)],.7), ('who',[('o3',.4),('l4',.4),('w5',.5)],.9),
 ('kitchen',[('e1',1.0),('o4',.4),('e2',.5),('u3',.6),('e3',.4),('b4',.5),('e6',.4)],.8), ('kind',[('e4',.5),('o5',.8),('e5',1.0)],1.2),
 ('tag',[('u4',1.2),('u5',1.1),('h2',.9),('u6',.5),('h3',.4),('u7',.4)],2.4),
]
TOTAL = 120.0
