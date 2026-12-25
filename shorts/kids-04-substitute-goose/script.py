"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz h=the goose q=Principal Plum t=the real substitute
One situation: a goose walks into class, and it would be rude to say so."""
LINES = {
 'b1':('b',"The substitute's late."), 'h1':('h',"Honk."), 'o1':('o',"That's a goose."), 'b2':('b',"Otis! You can't just say that."), 'o2':('o',"Why not?"), 'b3':('b',"What if he's the substitute?"), 'w1':('w',"Geese don't wear ties, Otis."),
 'q1':('q',"There you are. I've been calling you all morning."), 'h2':('h',"Honk."), 'q2':('q',"That's more than we agreed on."), 'h3':('h',"Honk."), 'q3':('q',"Fine. And dental."), 'o3':('o',"He doesn't have teeth!"), 'q4':('q',"That is between him and his dentist."),
 'b4':('b',"So, what are we learning today?"), 'h6':('h',"Honk."), 'b5':('b',"Is that going to be on the test?"), 'h7':('h',"Honk."), 'b6':('b',"It's on the test."),
 'o4':('o',"This is crazy! He can't teach us! He's a bird!"), 'h4':('h',"Honk."), 'w2':('w',"Oh. You got detention."),
 'o5':('o',"I know you're a goose."), 'o6':('o',"Nobody ever listens to me. I'm always right, and nobody cares."), 'h5':('h',"Honk."), 'o7':('o',"Wow."), 'o8':('o',"I never thought of it like that."),
 't1':('t',"Hi! Sorry I'm late. I'm the substitute."), 'o9':('o',"We already have one."), 't2':('t',"That's a goose."), 'o10':('o',"You can't just say that."), 't3':('t',"But he's a goose."), 'o11':('o',"He has a name."), 't4':('t',"What is it?"), 'o12':('o',"Goose."),
 'q5':('q',"Is there a problem?"), 't5':('t',"There's a goose teaching this class!"), 'q6':('q',"And you're a day late."),
 't6':('t',"So, can I have the job?"), 'o13':('o',"He's coming back."), 'w3':('w',"He has dental."),
}
SPEED = {'b1':.9,'o1':.8,'b2':.95,'o2':.95,'b3':.88,'w1':.8,'q1':.95,'q2':.85,'q3':.85,'q4':.85,'o4':1.05,'w2':.78,'o5':.8,'o6':.82,'o7':.75,'o8':.78,'t1':1.0,'o9':.85,'t2':.85,'o10':.82,'t3':.9,'o11':.85,'t4':.9,'o12':.75,'q5':.9,'q6':.85,'t6':.9,'o13':.78,'w3':.75,'b4':.92,'b5':.9,'b6':.85}
SHOTS = [
 ('late',[('b1',1.2)],.6), ('enter',[('h1',2.6),('o1',1.4),('b2',.3),('o2',.4),('b3',.4),('w1',.7)],.8),
 ('plum',[('q1',1.0),('h2',.5),('q2',.8),('h3',.8),('q3',1.0),('o3',.15),('q4',.7)],.8), ('bird',[('b4',.4),('h6',1.0),('b5',.5),('h7',.8),('b6',.7),('o4',.5),('h4',1.8),('w2',.9)],.9),
 ('detention',[('o5',3.0),('o6',1.8),('h5',1.6),('o7',1.5),('o8',.8)],1.3), ('later',[],1.2),
 ('real',[('t1',.9),('o9',1.1),('t2',.7),('o10',1.0),('t3',.4),('o11',.4),('t4',.5),('o12',1.6)],.5),
 ('problem',[('q5',.8),('t5',.2),('q6',1.0)],.5), ('fly',[],3.4), ('tag',[('t6',1.8),('o13',1.0),('w3',1.4)],1.6),
]
TOTAL = 120.0
