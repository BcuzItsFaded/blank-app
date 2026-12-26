"""Dialogue and shot timing. i=Milo b=Benny s=Sofia g=Gus n=Miss Vesper z=the gnome"""
LINES = {
 'n1':('n',"Good evening. I'm the babysitter."), 'i1':('i',"The door's open."), 'n2':('n',"I'm going to need somebody to say it."), 'b1':('b',"Nobody say it."), 'g1':('g',"Come in!"),
 'b2':('b',"She's a vampire!"), 'i2':('i',"She's a babysitter. They all look like that."), 's1':('s',"She hasn't blinked since seven."), 'g2':('g',"She has nice teeth."),
 'n3':('n',"Don't forget the back ones."), 'b3':('b',"That toothbrush is floating!"), 'i3':('i',"It's probably electric."),
 'i4':('i',"Okay. She's a vampire. Nobody panic."), 's2':('s',"Vampires hate garlic."), 'g3':('g',"We had garlic bread."), 'i5':('i',"You ate our weapon?!"),
 'i6':('i',"BEGONE, CREATURE OF THE NIGHT!"), 'n4':('n',"That's a flashlight. It's bedtime."), 'g4':('g',"Hello."), 'n5':('n',"Brush them again."),
 'i7':('i',"PLEASE DON'T BITE ME! BITE BENNY!"), 'b4':('b',"WHY ME?!"), 'n6':('n',"Bite you? I want you to go to bed."),
 'n7':('n',"Four hundred years of babysitting. Nobody ever sleeps."), 's3':('s',"So you're just tired?"), 'n8':('n',"Do I look rested to you?"),
 'i8':('i',"Once upon a time..."), 'g5':('g',"What happens next?"),
 'i9':('i',"We beat a vampire. Nothing scares me now."), 'z1':('z',"Hello, Milo. I'm the day shift."), 'b5':('b',"Nobody say it."), 'g6':('g',"Come in!"), 'i10':('i',"GUS!"),
}
ACT = {   # how each line is played: (words, pace, semitones, liveliness, pause after, stretch)
 'n1':[("Good evening.",.94,-.5,1.3,.22),("I'm the babysitter.",.96,-.5,1.25)], 'i1':[("The door's open.",1.05,0,1.3)], 'n2':[("I'm going to need somebody to say it.",1.0,0,1.35)],
 'b1':[("Nobody say it.",1.12,.5,1.2)], 'g1':[("Come in!",1.02,2,1.45)],
 'b2':[("She's a vampire!",1.1,3,1.45)], 'i2':[("She's a babysitter.",1.06,.5,1.35,.08),("They all look like that.",1.06,0,1.35)], 's1':[("She hasn't blinked since seven.",1.0,-.5,1.3)], 'g2':[("She has nice teeth.",.98,.5,1.4)],
 'n3':[("Don't forget the back ones.",1.0,.5,1.35)], 'b3':[("That toothbrush is floating!",1.12,4,1.45)], 'i3':[("It's probably electric.",1.0,-.5,1.35)],
 'i4':[("Okay.",1.0,0,1.2,.12),("She's a vampire.",1.05,.5,1.3,.12),("Nobody panic.",1.08,1.5,1.4)], 's2':[("Vampires hate garlic.",1.0,0,1.3)], 'g3':[("We had garlic bread.",.98,0,1.35)], 'i5':[("You ate our weapon?!",1.05,3,1.45)],
 'i6':[("Begone,",.95,3,1.3,.1),("creature of the night!",1.0,3,1.5)], 'n4':[("That's a flashlight.",1.0,0,1.3,.2),("It's bedtime.",.98,-.5,1.3)], 'g4':[("Hello.",.92,0,1.4)], 'n5':[("Brush them again.",.94,1,1.4)],
 'i7':[("Please don't bite me!",1.1,4,1.4,.08),("Bite Benny!",1.05,4,1.45)], 'b4':[("Why me?!",1.0,4,1.5)], 'n6':[("Bite you?",.98,2,1.45,.18),("I want you to go to bed.",.98,.5,1.4)],
 'n7':[("Four hundred years of babysitting.",1.0,0,1.35,.2),("Nobody ever sleeps.",.95,.5,1.4)], 's3':[("So you're just tired?",1.0,.5,1.35)], 'n8':[("Do I look rested to you?",1.0,.5,1.45)],
 'i8':[("Once upon a time.",.98,.5,1.4)], 'g5':[("What happens next?",1.0,1,1.45)],
 'i9':[("We beat a vampire.",1.05,.5,1.4,.12),("Nothing scares me now.",1.04,.5,1.4)], 'z1':[("Hello, Milo. I'm the day shift.",.92,.5,1.35)], 'b5':[("Nobody say it.",1.12,1,1.2)], 'g6':[("Come in!",1.0,2,1.5)], 'i10':[("Gus!",.95,4,1.3,0,1.7)],
}
EXTRA = {'q1':('i',"Aaah!"),'q2':('b',"Aaah!")}   # wordless screams: the hallway
CLIP = {'g1':.12,'g6':.12,'g4':.12,'g2':.1}
HUSH = {'b4':.12}
TAKES = {'n1': 2, 'i1': 0, 'n2': 3, 'b1': 1, 'g1': 4, 'b2': 2, 'i2': 4, 's1': 5, 'g2': 4, 'n3': 5, 'b3': 2, 'i3': 2, 'i4': 2, 's2': 5, 'g3': 1, 'i5': 0, 'i6': 1, 'n4': 0, 'g4': 1, 'n5': 1, 'i7': 2, 'b4': 2, 'n6': 4, 'n7': 2, 's3': 2, 'n8': 4, 'i8': 1, 'g5': 0, 'i9': 4, 'z1': 1, 'b5': 3, 'g6': 0, 'i10': 1, 'q1': 4, 'q2': 3}
SHOTS = [
 ('door',[('n1',2.2),('i1',.35),('n2',.4),('b1',.35),('g1',.35)],5.6),
 ('couch',[('b2',2.0),('i2',.25),('s1',.4),('g2',2.6)],2.2),
 ('bath',[('n3',2.0),('b3',1.3),('i3',.5)],2.4),
 ('kitchen',[('i4',.9),('s2',.3),('g3',.45),('i5',.5)],1.9),
 ('trap',[('i6',1.9),('n4',.6),('g4',3.6),('n5',2.2)],1.5),
 ('chase',[],6.6),
 ('bed',[('i7',1.5),('b4',.15),('n6',.6),('n7',1.1),('s3',.4),('n8',.55),('i8',2.2),('g5',2.0)],2.6),
 ('morning',[('i9',2.6),('z1',2.6),('b5',.45),('g6',.4),('i10',.5)],.25), ('black',[],1.3),
]
TOTAL = 120.3
