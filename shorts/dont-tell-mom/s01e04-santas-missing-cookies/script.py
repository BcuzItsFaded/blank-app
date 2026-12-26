"""Dialogue (word for word from the series script) and shot timing. i=Milo b=Benny s=Sofia g=Gus"""
LINES = {
 'i1':('i',"Nobody touches these. They're for Santa."), 'g1':('g',"Even the broken ones?"), 's1':('s',"You broke them yourself."),
 'b1':('b',"We should catch Santa delivering presents!"), 'i2':('i',"Tonight, we're becoming famous."), 'g2':('g',"Can famous people eat cookies?"),
 'i3':('i',"Behold! The real Santa Claus!"), 's2':('s',"Santa shops in the wrong size."), 'b2':('b',"Your beard is falling off."),
 'i4':('i',"Gus! Where are Santa's cookies?!"), 'g3':('g',"They were getting lonely."), 's3':('s',"All twelve of them?"),
 'b3':('b',"Santa's going to cancel Christmas!"), 'i5':('i',"Quick! Find something edible!"), 'g4':('g',"We have leftover spaghetti."),
 's4':('s',"He actually ate it."), 'b4':('b',"What does the note say?"), 'i6':('i',"Needs more garlic."),
 'g5':('g',"Santa understands me."), 'i7':('i',"WHAT AM I SUPPOSED TO DO WITH THIS?!"), 's5':('s',"Make more cookies."),
}
ACT = {   # how each line is played: (words, pace, semitones, liveliness, pause after, stretch)
 'i1':[("Nobody touches these!",1.06,1.5,1.35,.1),("They're for Santa.",1.0,0,1.25)], 'g1':[("Even the broken ones?",1.06,.5,1.4)], 's1':[("You broke them yourself.",1.04,-.5,1.25)],
 'b1':[("We should catch Santa delivering presents!",1.12,3,1.45)], 'i2':[("Tonight, we're becoming famous.",.98,-.5,1.4)], 'g2':[("/kˈæn fˈeɪməs pˈipəl ˈit kˈʊkiz/?",1.04,.5,1.4)],
 'i3':[("Behold!",.9,2,1.5,.16),("The real Santa Claus!",1.0,1,1.5)], 's2':[("Santa shops in the wrong size.",1.06,-.5,1.25)], 'b2':[("Your beard is falling off.",1.05,1,1.35)],
 'i4':[("Gus!",1.0,3,1.2,.08),("Where are Santa's cookies?!",1.1,3,1.45)], 'g3':[("They were getting lonely.",.96,0,1.4)], 's3':[("All twelve of them?",.96,.5,1.4)],
 'b3':[("Santa's going to cancel Christmas!",1.12,4,1.45)], 'i5':[("Quick!",1.05,3,1.2,.04),("Find something edible!",1.12,3,1.45)], 'g4':[("We have leftover spaghetti.",1.02,0,1.35)],
 's4':[("He actually ate it.",.98,.5,1.4)], 'b4':[("What does the note say?",1.06,1.5,1.4)], 'i6':[("Needs more garlic.",.94,-.5,1.3)],
 'g5':[("Santa understands me.",.94,.5,1.45)], 'i7':[("What am I supposed to do with this?!",1.08,4,1.45)], 's5':[("Make more cookies.",.95,-.5,1.3)],
}
EXTRA = {'q1':('b',"Waaah!"),'q2':('i',"Waah!")}   # wordless yelps: the tree, the trap
TAKES = {'i1': 4, 'g1': 0, 's1': 3, 'b1': 2, 'i2': 4, 'g2': 2, 'i3': 1, 's2': 5, 'b2': 1, 'i4': 0, 'g3': 2, 's3': 4, 'b3': 1, 'i5': 2, 'g4': 4, 's4': 2, 'b4': 1, 'i6': 4, 'g5': 0, 'i7': 5, 's5': 2, 'q1': 2, 'q2': 3}
SHOTS = [
 ('plate',[('i1',2.75),('g1',.3),('s1',.25)],5.6), ('plan',[('b1',2.5),('i2',1.0),('g2',.6)],2.9),
 ('santa',[('i3',1.3),('s2',2.15),('b2',.3)],4.7), ('wait',[('i4',8.7),('g3',.3),('s3',.5)],2.0),
 ('kitchen',[('b3',1.1),('i5',.4),('g4',2.7)],3.4), ('night',[],8.0),
 ('morning',[('s4',5.3),('b4',.25),('i6',1.5)],2.9), ('gifts',[('g5',3.0),('i7',4.9),('s5',.6)],4.65), ('black',[],1.4),
]
TOTAL = 113.4
