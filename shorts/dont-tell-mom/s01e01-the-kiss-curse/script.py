"""Dialogue (word for word from the series script) and shot timing. i=Milo b=Benny s=Sofia g=Gus x=Ghost z=Gnome"""
LINES = {
 'b1':('b',"Guys! My brother said if you kiss someone at midnight, a ghost follows you forever!"), 'i1':('i',"That's ridiculous. Who would believe that?"), 'g1':('g',"Does kissing a cheeseburger count?"),
 's1':('s',"Unless you're scared."), 'i2':('i',"I'm not scared of anything!"), 'i3':('i',"Why does it taste like onions?"),
 'x1':('x',"Kiiiiiiss meeee..."), 'b2':('b',"Congratulations, Milo. You're officially haunted by a girlfriend."), 'i4':('i',"I'M TOO YOUNG FOR RESPONSIBILITIES!"),
 'x2':('x',"Give me a kiss!"), 'i5':('i',"ASK MY PARENTS FIRST!"),
 's2':('s',"Maybe the ghost just needs someone to love."), 'g2':('g',"I love pizza. Give it a pizza."), 'b3':('b',"That's the dumbest idea I've ever heard."),
 'x3':('x',"Finally! I've been hungry since 1892!"), 'i6':('i',"Wait. You wanted food?"), 'x4':('x',"No. But this is better."),
 'z1':('z',"What about our second date?"), 'i7':('i',"AAAAAAH!"), 'g3':('g',"Aw. They're adorable."),
}
ACT = {   # how each line is played: (words, pace, semitones, liveliness, pause after, stretch)
 'b1':[("Guys!",.95,2,1.2,.06),("My brother said, if you kiss someone at midnight,",1.08,0,1.15,.14),("a ghost follows you forever!",.92,1,1.35)],
 'i1':[("That's ridiculous. Who would believe that?",1,0,1.2)], 'g1':[("Does kissing a cheeseburger count?",.98,0,1.2)],
 's1':[("Unless,",.85,0,1.1,.16),("you're scared.",.88,-1,1.1)], 'i2':[("I'm not scared of anything!",1,1.5,1.3)], 'i3':[("Why does it taste like onions?",.94,0,1.25)],
 'x1':[("Kiss me.",.9,1,1.3,0,3)], 'b2':[("Congratulations, Milo.",.93,0,1.1,.28),("You're officially haunted by a girlfriend.",.95,0,1.25)],
 'i4':[("I'm too young for responsibilities!",1.02,3,1.4)], 'x2':[("Give me a kiss!",.95,1,1.4)], 'i5':[("Ask my parents first!",1,4,1.35)],
 's2':[("Maybe the ghost just needs someone to love.",.95,0,1.2)], 'g2':[("I love pizza.",.95,0,1.25,.38),("Give it a pizza.",.95,0,1.2)], 'b3':[("That's the dumbest idea I've ever heard.",.86,-1,1.2)],
 'x3':[("Finally! I've been hungry since eighteen ninety-two!",.95,1,1.35)], 'i6':[("Wait.",.9,0,1.1,.4),("You wanted food?",.95,2,1.4)], 'x4':[("No. But this is better.",.85,0,1.35)],
 'z1':[("What about our second date?",.92,0,1.3)], 'i7':[("Aah!",.9,6,1.2,0,7)], 'g3':[("Aww, they're adorable.",.95,0,1.35)],
}
TAKES = {'b1': 2, 'i1': 2, 'g1': 2, 's1': 0, 'i2': 2, 'i3': 4, 'x1': 0, 'b2': 1, 'i4': 2, 'x2': 0, 'i5': 4, 's2': 4, 'g2': 0, 'b3': 4, 'x3': 3, 'i6': 0, 'x4': 2, 'z1': 1, 'i7': 2, 'g3': 0}   # the take that sounded best
SHOTS = [
 ('title',[],2.2), ('play',[('b1',5.2),('i1',1.5),('g1',2.8)],3.2),
 ('house',[('s1',7.2),('i2',.7)],2.6), ('gnome',[('i3',12.5)],3.0),
 ('walk',[('x1',5.0),('b2',4.2),('i4',.8)],3.4), ('bed',[('x2',10.0),('i5',.8)],5.4),
 ('garage',[('s2',3.0),('g2',1.8),('b3',1.3)],5.6), ('pizza',[('x3',11.0),('i6',1.3),('x4',1.5)],1.8),
 ('twist',[('z1',7.4),('i7',1.9),('g3',1.2)],2.4), ('black',[],1.4),
]
TOTAL = 160.0
