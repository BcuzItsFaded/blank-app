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
ACT = {   # how each line is played: (words, pace, semitones, liveliness, pause after, stretch)
 'b1':[("There's something living inside toilet number three!",1.06,3,1.35)], 'i1':[("Probably Gus's lunch from yesterday.",.95,0,1.15)], 'g1':[("Those burritos were delicious.",.92,0,1.25)], 's1':[("That's not something to be proud of.",.95,-.5,1.1)],
 'v1':[("/fˈid mˈi/",.9,0,1.2,0,3)], 'b2':[("It, talks!",.95,3,1.3,.1945)], 'g2':[("Finally.",.88,0,1.2,.2),("Somebody who understands me.",.95,0,1.25)],
 'v2':[("I've been hungry for fifty years!",.95,0,1.3)], 'i2':[("Have you tried the cafeteria?",.98,0,1.25)], 'v3':[("I'm hungry, not desperate.",.86,0,1.25)],
 'v4':[("Disgusting!",.85,1,1.3)], 's2':[("What exactly do you eat?",.95,0,1.2)], 'v5':[("Home work!",.9,1,1.3,0.0724)],
 'i3':[("We're never doing homework again!",1.02,3,1.4)], 'b3':[("This is the greatest supernatural discovery in history!",1.08,3,1.35)], 'v6':[("More homework!",1.2,1.5,1.3,0,1.35)],
 's3':[("Algebra.",.88,0,1.1,.4),("Works every time.",.92,-1,1.15)], 'p1':[("Who's responsible for this mess?",.92,0,1.3)], 'g3':[("Why is it always me?!",1.02,3,1.4)],
 'v7':[("Did you finish your homework?",.9,0,1.3)], 'i4':[("Oh, you've got to be kidding me!",1,2,1.4)], 'v8':[("You forgot question seven.",.85,0,1.2)], 'i5':[("Aah!",.9,7,1.2,0,7)],
 'q1':[('Aaaah!',1.1,5,1.2)], 'q2':[('Waaah!',1.1,5,1.2)], 'q3':[('Aah!',0.95,4,1.2)],
}
EXTRA = {'q1': ('b', 'Aaaah!'), 'q2': ('i', 'Waaah!'), 'q3': ('s', 'Aah!')}   # sounds without words, placed in audio.py
TAKES = {'b1': 2, 'i1': 5, 'g1': 0, 's1': 3, 'v1': 2, 'b2': 0, 'g2': 0, 'v2': 4, 'i2': 4, 'v3': 2, 'v4': 0, 's2': 3, 'v5': 0, 'i3': 5, 'b3': 5, 'v6': 2, 's3': 2, 'p1': 2, 'g3': 1, 'v7': 2, 'i4': 1, 'v8': 0, 'i5': 2, 'q1': 2, 'q2': 2, 'q3': 2}   # the take that sounded best
SHOTS = [
 ('title',[],2.0), ('hall',[('b1',3.8),('i1',1.2),('g1',1.2),('s1',1.0)],2.2),
 ('enter',[('v1',6.6),('b2',.6),('g2',1.7)],1.2), ('lid',[('v2',5.2),('i2',1.4),('v3',1.4)],1.8),
 ('nugget',[('v4',6.4),('s2',1.6),('v5',1.2)],4.2), ('feast',[('i3',4.2),('b3',.8),('v6',6.0)],1.8),
 ('chase',[('s3',15.4)],4.0), ('mess',[('p1',4.6),('g3',3.2)],2.0),
 ('morning',[('v7',6.4),('i4',1.4),('v8',1.3),('i5',.6)],.9), ('black',[],1.5),
]
TOTAL = 150.0
