"""Dialogue (word for word from the series script) and shot timing. i=Milo b=Benny s=Sofia g=Gus k=Sock Monster u=Underwear Monster"""
LINES = {
 'b1':('b',"Your sock just breathed."), 'i1':('i',"That's called ventilation."), 'g1':('g',"Mine does that after gym."),
 'b2':('b',"Seven days without washing summons the laundry monster."), 's1':('s',"How many days, Milo?"), 'i2':('i',"Does today count?"),
 'k1':('k',"FREE ME FROM THIS STINK!"), 'i3':('i',"Even my socks are complaining."), 'g2':('g',"Want a pretzel?"),
 's2':('s',"It wants a bath."), 'i4':('i',"Relax. I'll fix this disgusting situation."), 'b3':('b',"That's air freshener, not soap!"),
 'k2':('k',"NOW I SMELL LIKE ROTTEN FLOWERS!"), 'i5':('i',"EVERYBODY RUN!"), 'g3':('g',"Wait, my pretzel!"),
 's3':('s',"Into the washing machine."), 'k3':('k',"Finally! Warm water!"), 'b4':('b',"Is it safe now?"),
 'i6':('i',"My laundry problems are officially over."), 'u1':('u',"Excuse me. It's my turn."), 'i7':('i',"MOOOOOM!"),
}
ACT = {   # how each line is played: (words, pace, semitones, liveliness, pause after, stretch)
 'b1':[("Your sock just breathed.",.86,1,1.25)], 'i1':[("That's called ventilation.",.95,0,1.2)], 'g1':[("Mine does that after gym.",.95,0,1.2)],
 'b2':[("Seven days without washing,",.95,0,1.15,.12),("summons the laundry monster.",.9,1,1.35)], 's1':[("How many days, Milo?",.92,-.5,1.15)], 'i2':[("Does today count?",.92,1,1.3)],
 'k1':[("Free me from this stink!",.9,1,1.35)], 'i3':[("Even my socks are complaining.",.95,-.5,1.15)], 'g2':[("Want a pretzel?",.95,1,1.35)],
 's2':[("It wants a bath.",.9,0,1.15)], 'i4':[("Relax.",.85,-1,1.1,.22),("I'll fix this disgusting situation.",.98,0,1.2)], 'b3':[("That's air freshener, not soap!",1.05,4,1.35)],
 'k2':[("Now I smell like rotten flowers!",.92,1.5,1.4)], 'i5':[("Everybody run!",.98,5,1.3,0,1.1)], 'g3':[("Wait!",.95,3,1.2,.08),("My pretzel!",.95,3,1.4)],
 's3':[("Into the washing machine.",.95,0,1.15)], 'k3':[("Finally. Warm water.",.95,2,1.35)], 'b4':[("Is it safe now?",.9,1,1.25)],
 'i6':[("My laundry problems,",.95,0,1.2,.1),("are officially over.",.86,-1,1.15)], 'u1':[("Excuse me.",.92,1,1.3,.3),("It's my turn.",.92,0,1.3)], 'i7':[("Mom.",1.1,5,1.15,0,4.5)],
 'q1':[('Aaaah!',1.1,5,1.2)], 'q2':[('Waaah!',1.1,5,1.2)], 'q3':[('Aah!',.95,4,1.2)],
}
EXTRA = {'q1': ('b', 'Aaaah!'), 'q2': ('i', 'Waaah!'), 'q3': ('s', 'Aah!')}   # sounds without words, placed in audio.py
TAKES = {'b1': 3, 'i1': 2, 'g1': 0, 'b2': 5, 's1': 0, 'i2': 1, 'k1': 4, 'i3': 5, 'g2': 1, 's2': 3, 'i4': 2, 'b3': 1, 'k2': 3, 'i5': 3, 'g3': 3, 's3': 3, 'k3': 0, 'b4': 0, 'i6': 0, 'u1': 2, 'i7': 2, 'q1': 2, 'q2': 2, 'q3': 2}   # the take that sounded best
SHOTS = [
 ('sock',[('b1',8.2),('i1',1.2),('g1',1.2)],4.2), ('basket',[('b2',6.2),('s1',1.0),('i2',4.2)],5.0),
 ('awake',[('k1',7.6),('i3',2.6),('g2',1.3)],5.4), ('garage',[('s2',4.0),('i4',1.2),('b3',3.0)],8.0),
 ('chase',[('k2',3.0),('i5',.6),('g3',4.2)],7.0), ('laundry',[('s3',3.4),('k3',2.6),('b4',4.0)],9.0),
 ('twist',[('i6',4.4),('u1',3.8),('i7',2.6)],.5), ('black',[],1.6),
]
TOTAL = 150.0
