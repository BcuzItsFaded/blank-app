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
 'i1':[("Nobody touches these.",.92,0,1.2,.24),("They're for Santa.",.92,.5,1.25)], 'g1':[("Even the broken ones?",.95,.5,1.35)], 's1':[("You broke them yourself.",.93,-.5,1.15)],
 'b1':[("We should catch Santa delivering presents!",1.04,2.5,1.35)], 'i2':[("Tonight, we're becoming famous.",.88,-.5,1.3)], 'g2':[("/kˈæn fˈeɪməs pˈipəl ˈit kˈʊkiz/?",.92,.5,1.3)],
 'i3':[("Behold!",.8,2,1.4,.3),("The real Santa Claus!",.9,1,1.4)], 's2':[("Santa shops in the wrong size.",.95,-.5,1.15)], 'b2':[("Your beard is falling off.",.95,.5,1.25)],
 'i4':[("Gus!",.9,3,1.2,.18),("Where are Santa's cookies?!",1,3,1.4)], 'g3':[("They were getting lonely.",.86,0,1.3)], 's3':[("All twelve of them?",.88,0,1.3)],
 'b3':[("Santa's going to cancel Christmas!",1.04,4,1.4)], 'i5':[("Quick!",.95,3,1.2,.08),("Find something edible!",1.02,3,1.4)], 'g4':[("We have leftover spaghetti.",.92,0,1.25)],
 's4':[("He actually ate it.",.9,0,1.3)], 'b4':[("What does the note say?",.95,1,1.3)], 'i6':[("Needs more garlic.",.85,-.5,1.2)],
 'g5':[("Santa understands me.",.86,.5,1.35)], 'i7':[("What am I supposed to do with this?!",.98,4,1.4)], 's5':[("Make more cookies.",.88,-.5,1.2)],
}
TAKES = {'i1': 4, 'g1': 2, 's1': 2, 'b1': 1, 'i2': 2, 'g2': 0, 'i3': 1, 's2': 4, 'b2': 0, 'i4': 0, 'g3': 0, 's3': 0, 'b3': 0, 'i5': 1, 'g4': 1, 's4': 1, 'b4': 1, 'i6': 2, 'g5': 4, 'i7': 5, 's5': 2}
SHOTS = [
 ('plate',[('i1',6.6),('g1',.9),('s1',.9)],4.8), ('plan',[('b1',3.4),('i2',1.0),('g2',.9)],3.2),
 ('santa',[('i3',2.0),('s2',2.6),('b2',1.3)],5.2), ('wait',[('i4',9.6),('g3',.8),('s3',.8)],3.4),
 ('kitchen',[('b3',3.6),('i5',.6),('g4',3.6)],7.0), ('night',[],10.5),
 ('morning',[('s4',4.6),('b4',.9),('i6',2.2)],3.6), ('gifts',[('g5',5.4),('i7',5.4),('s5',1.0)],5.6), ('black',[],1.5),
]
TOTAL = 150.0
