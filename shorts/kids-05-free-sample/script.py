"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz s=Stan
One situation, no intro, no music: Roz wants more cheese, Stan wants a friend."""
LINES = {
 'r1':('r',"That is the best cheese I've ever had in my life."), 'o1':('o',"You're eight."), 'r2':('r',"It's been a long eight years, Otis."),
 'r3':('r',"Can I have another one?"), 's1':('s',"Sorry, kid. One per customer."), 'r4':('r',"What if I cry?"), 's2':('s',"People cry here all the time."),
 'r8':('r',"Hello. I am a man."), 's3':('s',"What do you do for work?"), 'r9':('r',"Taxes."), 's4':('s',"What kind?"), 'r10':('r',"The big ones."), 's5':('s',"Rough year for the big ones."), 'r11':('r',"Tell me about it."), 'o2':('o',"There is no way."),
 's6':('s',"You got a name, buddy?"), 'r12':('r',"Gary."), 's7':('s',"Gary what?"), 'r13':('r',"Gary Bread."),
 's8':('s',"You look like a guy with a boat."), 'r14':('r',"I have so many boats."), 's9':('s',"Gary, do you ever feel like you gave your whole life to cheese?"), 'r15':('r',"I would love that."), 's10':('s',"You want a job?"),
 'b1':('b',"Roz, we have to go home."), 'r16':('r',"I can't. I'm closing tonight."), 'o3':('o',"You're eight!"), 'r17':('r',"I have a mortgage, Otis!"), 'o4':('o',"What's a mortgage?"), 'r18':('r',"I don't know! A man made me sign it!"), 'w1':('w',"Let him go. He's got a family now."),
 'o5':('o',"Fine. Can I at least have some cheese?"), 'r19':('r',"One per customer."), 'o7':('o',"I'm your best friend!"), 'r20':('r',"If I do it for you, I have to do it for everybody."), 'r21':('r',"Oh no. I'm Gary."),
 's11':('s',"Gary! My wife is so excited to see the boats!"), 'r22':('r',"Stan. I'm not a man. I'm a little girl."), 's12':('s',"So, there's no boats."), 'r23':('r',"There's no boats."), 's13':('s',"I told everybody about the boats."),
 's14':('s',"I gave you the good parking spot."), 'r24':('r',"I know. I can't drive."), 'r25':('r',"This cheese isn't even that good."), 's15':('s',"No. It's really not."),
 'u4':('u',"Hello. I am also a man."), 's16':('s',"Do you like boats?"), 'u5':('u',"I need the bathroom."), 's17':('s',"I hear you, brother."),
}
SPEED = {'r1':.86,'r2':.85,'r8':.82,'r9':.85,'s5':.85,'r11':.85,'s6':.92,'r13':.85,'s9':.80,'r15':1.0,'s10':.88,'r17':1.1,'r18':1.12,'r19':.88,'r20':.95,'r21':.72,'s11':1.08,'r22':.86,'s12':.72,'r23':.76,'s13':.76,'s14':.80,'r24':.82,'r25':.84,'s15':.80,'u4':.84,'s16':.80,'u5':.95,'s17':.80}
SHOTS = [
 ('stand',[('r1',1.3),('o1',.35),('r2',.3),('r3',.5),('s1',.2),('r4',.3),('s2',.35)],.7),
 ('man',[('r8',.8),('s3',1.7),('r9',.6),('s4',.25),('r10',.7),('s5',1.0),('r11',.35),('o2',.3)],.4),
 ('name',[('s6',.2),('r12',1.3),('s7',.25),('r13',1.1)],.5),
 ('boat',[('s8',.4),('r14',.15),('s9',.8),('r15',.3),('s10',1.2)],.7),
 ('later',[],1.5),
 ('gary',[('b1',.5),('r16',.3),('o3',.15),('r17',.1),('o4',.35),('r18',.1),('w1',.6)],.5),
 ('one',[('o5',.2),('r19',.7),('o7',.25),('r20',.25),('r21',1.5)],.7),
 ('truth',[('s11',.3),('r22',1.0),('s12',2.0),('r23',.6),('s13',.8)],.8),
 ('crates',[('s14',1.2),('r24',.6),('r25',1.7),('s15',.7)],1.0),
 ('tag',[('u4',1.0),('s16',1.8),('u5',.7),('s17',.7)],1.3),
]
TOTAL = 120.0
