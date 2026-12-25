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
SAY = {'x1':"Kiss me.", 'i4':"I'm too young for responsibilities!", 'i5':"Ask my parents first!", 'x3':"Finally! I've been hungry since eighteen ninety-two!", 'i7':"Aaaaaaah!"}   # what the voice is given when spelling matters
SPEED = {'b1':1.08,'i1':.92,'g1':.8,'s1':.82,'i2':1.0,'i3':.82,'x1':.674,'b2':.88,'i4':1.05,'x2':.8,'i5':1.05,'s2':.88,'g2':.85,'b3':.9,'x3':.9,'i6':.88,'x4':.8,'z1':.78,'i7':.8,'g3':.78}
CUT = {'x1':[(0,.16)],'b2':[(0,.08)],'g1':[(0,.12)],'g2':[(1.12,1.40)],'g3':[(0,.10)]}   # seconds to silence: the voice sometimes hums before a word
SHOTS = [
 ('title',[],2.2), ('play',[('b1',5.2),('i1',1.5),('g1',2.8)],3.2),
 ('house',[('s1',7.2),('i2',.7)],2.6), ('gnome',[('i3',12.5)],3.0),
 ('walk',[('x1',5.0),('b2',4.2),('i4',.8)],3.4), ('bed',[('x2',10.0),('i5',.8)],5.4),
 ('garage',[('s2',3.0),('g2',1.8),('b3',1.3)],5.6), ('pizza',[('x3',11.0),('i6',1.3),('x4',1.5)],1.8),
 ('twist',[('z1',7.4),('i7',1.9),('g3',1.2)],2.4), ('black',[],1.4),
]
TOTAL = 160.0
