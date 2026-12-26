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
SAY = {'k1':"Free me, from this stink!", 'k2':"Now I smell like rotten flowers!", 'i5':"Everybody run!"}
PHON = {'i7':'mˈɑm!'}
HOLD = {'i7':.75}
SPEED = {'b1':.92,'i1':.86,'g1':.94,'b2':1.0,'s1':.84,'i2':.86,'k1':.79,'i3':.88,'g2':.97,'s2':.82,'i4':.95,'b3':1.04,'k2':.92,'i5':1.0,'g3':.92,'s3':.82,'k3':.86,'b4':.92,'i6':.9,'u1':.86,'i7':.79}
CUT = {'g2':[(0,.13)]}   # seconds to silence: the voice sometimes hums before a word
SHOTS = [
 ('sock',[('b1',8.2),('i1',1.2),('g1',1.2)],4.2), ('basket',[('b2',6.2),('s1',1.0),('i2',4.2)],5.0),
 ('awake',[('k1',7.6),('i3',2.6),('g2',1.3)],5.4), ('garage',[('s2',4.0),('i4',1.2),('b3',3.0)],8.0),
 ('chase',[('k2',3.0),('i5',.6),('g3',4.2)],7.0), ('laundry',[('s3',3.4),('k3',2.6),('b4',4.0)],9.0),
 ('twist',[('i6',4.4),('u1',3.8),('i7',2.6)],.5), ('black',[],1.6),
]
TOTAL = 150.0
