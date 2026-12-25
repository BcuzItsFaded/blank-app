"""Dialogue and shot timing. b=Bea w=Walt u=Gus o=Otis r=Roz d=Dot, comic store owner m=Mr. Dibble
One situation: Gus ruined the rarest comic in the world, and they have to hide it."""
LINES = {
 'd1':('d',"This is the rarest comic in the world."), 'd12':('d',"I sold my house to buy it."), 'o1':('o',"Where do you live now?"), 'd2':('d',"Here."), 'd3':('d',"I'm going to lunch. Don't touch it."),
 'u1':('u',"I'm touching it."), 'o2':('o',"Since when?"), 'u2':('u',"Since we got here."),
 'w1':('w',"There's jam on it."), 'b1':('b',"It's fine. We just wipe it off."), 'b2':('b',"It's fine. That was only his face."), 'o3':('o',"His face came off?"), 'b3':('b',"We'll draw him a new one. Who can draw?"),
 'r1':('r',"I can draw a horse."), 'b4':('b',"He's not a horse."), 'r2':('r',"He is now."), 'o4':('o',"That's a potato."), 'r3':('r',"He's sitting down."),
 'b7':('b',"Okay. Nobody say anything."),
 'd4':('d',"I'm back!"), 'u4':('u',"It was jam!"), 'b8':('b',"He means hello."), 'd5':('d',"Why is he a horse?"), 'b5':('b',"He was always a horse."), 'd6':('d',"No, he wasn't."), 'w2':('w',"Maybe you've changed."), 'd7':('d',"I have been really tired."), 'd8':('d',"Look at him. He's so brave."), 'r4':('r',"He's sitting down."),
 'm1':('m',"How much for the horse?"), 'd9':('d',"He's not for sale."), 'm2':('m',"I'll give you my house."), 'd10':('d',"How many bathrooms?"), 'm3':('m',"Two."), 'd11':('d',"He's all yours."),
 'o5':('o',"We have to tell him."), 'b6':('b',"Tell him what?"), 'o6':('o',"That it's a potato."), 'w3':('w',"He's happy, Otis."),
 'm4':('m',"This is the rarest comic in the world."), 'm7':('m',"I gave up my house for it."), 'o7':('o',"Where do you live now?"), 'm5':('m',"Here."), 'm6':('m',"I'm going to lunch. Don't touch it."), 'u3':('u',"I'm touching it."),
}
SPEED = {'d1':.95,'o1':.9,'d2':.8,'u1':.78,'u2':.85,'w1':.82,'b1':.95,'b2':.88,'o3':.95,'r1':.88,'r2':.85,'o4':.85,'r3':.88,'d5':.82,'b5':.95,'d6':.88,'w2':.78,'d7':.8,'d8':.78,'r4':.85,'m1':.9,'d9':.85,'m2':.92,'d10':.82,'m3':.85,'d11':1.0,'o6':.9,'w3':.8,'m4':.95,'o7':.88,'m5':.78,'u3':.75,'d12':.92,'m7':.9,'b7':.85,'u4':1.05,'b8':.9}
SHOTS = [
 ('case',[('d1',.9),('d12',.4),('o1',.5),('d2',.6),('d3',1.3)],1.0), ('alone',[('u1',2.3),('o2',.8),('u2',.4)],.7),
 ('oops',[('w1',.6),('b1',.4),('b2',1.8),('o3',.4),('b3',.4),('r1',1.4),('b4',.5),('r2',.5)],.6), ('horse',[('o4',1.9),('r3',.5),('b7',1.3)],.5),
 ('home',[('d4',.6),('u4',.2),('b8',.4),('d5',1.9),('b5',.4),('d6',.4),('w2',.9),('d7',1.8),('d8',1.0),('r4',.5)],.6),
 ('sale',[('m1',1.0),('d9',.4),('m2',.6),('d10',1.2),('m3',.3),('d11',.3)],.6), ('tell',[('o5',.4),('b6',.4),('o6',.4),('w3',.7)],.9),
 ('later',[],1.3), ('again',[('m4',.8),('m7',.4),('o7',.5),('m5',.6),('m6',1.3)],1.0), ('tag',[('u3',2.4)],1.5),
]
TOTAL = 120.0
