"""Single source for dialogue, voices and shot timing."""
# name: (speaker, text)   b=Bea w=Walt u=Gus o=Otis r=Roz h=Mister Honk q=Principal Plum m=Mr. Dibble n=Chip Dunkley
LINES = {
 'h1':('h',"Honk."), 'o1':('o',"Guys. Our teacher is a goose."), 'w1':('w',"And you're late. So who's the problem?"),
 'u1':('u',"Welcome to Oddsock!"),
 'q1':('q',"Class, this is Mister Honk. He comes highly recommended."), 'o2':('o',"By who?"), 'q2':('q',"Other geese."),
 'h2':('h',"Honk."), 'b1':('b',"Will this be on the test?"), 'h3':('h',"Honk honk."), 'b2':('b',"Oh no. He said yes."),
 'u2':('u',"Mister Honk, may I go to the bathroom?"), 'h4':('h',"Honk."), 'u3':('u',"He said, I don't know, can I?"), 'o3':('o',"You speak goose?"), 'u4':('u',"It was this or French."),
 'w2':('w',"I got an A plus. I just wrote honk."), 'b3':('b',"I got a B! I wrote honk in cursive!"), 'r1':('r',"I ate mine."),
 'o4':('o',"He's a goose! He bit the mailman!"), 'q3':('q',"He's very passionate."), 'o5':('o',"He laid an egg!"), 'q4':('q',"We call that a pop quiz."),
 'n1':('n',"Breaking news. A goose is teacher of the year. I went to college for nine years."),
 'm1':('m',"My son won't eat vegetables. What do I do?"), 'h5':('h',"Honk."), 'm2':('m',"You're right. I should call my brother."),
 'o6':('o',"Look at him! Feathers! A beak! He's standing in a pond!"), 'b4':('b',"Otis. We know."), 'w3':('w',"We were being polite."), 'h6':('h',"Honk."), 'r2':('r',"You made a goose cry!"),
 'o7':('o',"Wait! You're the best teacher I ever had!"), 'h7':('h',"Honk. Honk honk."), 'o8':('o',"What did he say?"), 'u5':('u',"He said, you still have homework."),
 'h8':('h',"Honk!"),
 'q5':('q',"Class, meet your new teacher."), 'w4':('w',"Finally. Someone I can talk to."),
 'u6':('u',"Finally! A bathroom!"), 'h9':('h',"Honk!"), 'u7':('u',"Sorry, sir!"),
}
VOICE = {'b':('af_nova',1.20,.78),'w':('am_adam',1.30,.72),'u':('am_puck',1.25,.68),'r':('af_sky',1.34,.76),'o':('am_eric',1.38,.72),
 'q':('af_sarah',.97,.92),'m':('am_michael',.93,.92),'n':('am_fenrir',1.02,1.0)}  # voice, pitch, speed. The goose is synthesised.
# shot: ([(line, pause before it)], tail)
SHOTS = [
 ('hook',[('h1',.9),('o1',.6),('w1',.4)],.8), ('intro',[('u1',4.6)],.6), ('title',[],1.8),
 ('meet',[('q1',.5),('o2',.4),('q2',.4)],1.1), ('math',[('h2',.7),('b1',.4),('h3',.5),('b2',.4)],1.0),
 ('pee',[('u2',.4),('h4',.5),('u3',.5),('o3',.5),('u4',.35)],1.1), ('grades',[('w2',.5),('b3',.4),('r1',.4)],1.5),
 ('office',[('o4',.4),('q3',.4),('o5',.4),('q4',.4)],1.1), ('news',[('n1',.5)],.7), ('parents',[('m1',.7),('h5',.6),('m2',1.2)],1.3),
 ('reveal',[('o6',.4),('b4',2.0),('w3',.4),('h6',.8),('r2',.8)],.6), ('bye',[('o7',.9),('h7',.5),('o8',.5),('u5',.35)],1.0),
 ('fly',[('h8',.3)],2.4), ('soup',[('q5',.6),('w4',1.2)],1.3), ('tag',[('u6',.8),('h9',.8),('u7',.35)],2.6),
]
TOTAL = 120.0
