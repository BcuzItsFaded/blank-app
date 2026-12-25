"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz l=Mrs. Lin e=Mei m=Mr. Dibble
One situation: a cookie tells Bea she is about to make a big mistake, so she refuses to do anything."""
LINES = {
 'b1':('b',"It says, you are about to make a big mistake."), 'o1':('o',"It's just a cookie, Bea."), 'b2':('b',"I don't make mistakes."), 'w1':('w',"Not yet."),
 'm1':('m',"Mine says, you're doing great. Go for it."), 'm2':('m',"Okay."),
 'l1':('l',"Do you kids want dessert?"), 'b3':('b',"What happens if I say yes?"), 'l2':('l',"You get dessert."), 'b4':('b',"And then what?"), 'l3':('l',"Then you eat it."),
 'o2':('o',"Bea, let's just go home."), 'b5':('b',"What if going home is the mistake?"), 'r1':('r',"What if staying is the mistake?"), 'b6':('b',"Why would you say that?"),
 'l4':('l',"Kids, we're closing."), 'b7':('b',"One more cookie."), 'b8':('b',"It says, go home, Bea."), 'o3':('o',"How does it know your name?"), 'r2':('r',"Ask it if I'm pretty."), 'u1':('u',"It says, please stop talking to the cookies."),
 'e1':('e',"Hi."), 'o4':('o',"You write these?"), 'e2':('e',"I'm nine. I'm not allowed to use the stove."), 'b9':('b',"So what's my big mistake?"), 'e3':('e',"Oh. That one wasn't for you. It was for the man behind you."),
 'o5':('o',"The man who said, go for it?"), 'e4':('e',"Uh oh."),
 'm3':('m',"I quit my job and bought a tuba!"), 'b10':('b',"So it wasn't me. I've still never made a mistake."), 'm4':('m',"This is my song."), 'm5':('m',"It says, please stop."), 'm6':('m',"How does it know?"),
}
SPEED = {'b1':.85,'o1':.95,'b2':.88,'w1':.75,'m1':.85,'m2':.8,'b3':.82,'l2':.92,'b4':.82,'l3':.85,'b5':.92,'r1':.82,'b6':.85,'l4':.9,'b7':.85,'b8':.85,'o3':.92,'r2':.9,'u1':.85,'e1':.85,'e2':.92,'b9':.9,'o5':.88,'e4':.78,'m3':1.05,'b10':.9,'m4':.88,'m5':.82,'m6':.78}
SHOTS = [
 ('cookie',[('b1',1.4),('o1',.4),('b2',.5),('w1',.8)],1.0), ('dibble',[('m1',.9),('m2',2.2)],1.5),
 ('dessert',[('l1',.6),('b3',2.0),('l2',.5),('b4',.6),('l3',.9),('o2',.6),('b5',.3),('r1',.9),('b6',1.5)],.8),
 ('later',[],1.4), ('night',[('l4',1.5),('b7',.8),('b8',1.4),('o3',.7),('r2',.6),('u1',1.8)],1.6),
 ('kitchen',[('e1',1.8),('o4',.8),('e2',.4),('b9',.6),('e3',.6),('o5',1.5),('e4',.9)],.8),
 ('tuba',[('m3',.9),('b10',1.9),('m4',.8)],5.2), ('tag',[('m5',3.2),('m6',1.6)],1.8),
]
TOTAL = 120.0
