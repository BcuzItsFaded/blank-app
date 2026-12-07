import json, sys, re, soundfile as sf
from kokoro_onnx import Kokoro
M='../.claude/animation-skills/kit/models/'
k=Kokoro(M+'kokoro-v1.0.onnx',M+'voices-v1.0.bin')
L=[
 "Imagine discovering that your entire identity is built on someone else's memories, while the most dangerous man alive is planning to become a god.",
 "That's the story of Final Fantasy VII.",
 "The game begins in Midgar, a massive industrial city controlled by the Shinra Corporation. Shinra extracts Mako energy from the planet's Lifestream, slowly draining the world's life force.",
 "Cloud Strife, a mercenary who claims to be a former elite SOLDIER, joins an environmental resistance group called AVALANCHE, led by Barret Wallace.",
 "Alongside his childhood friend Tifa, Cloud helps destroy Shinra's Mako reactors.",
 "But their mission becomes something much bigger.",
 "Cloud meets Aerith, a mysterious flower seller who is the last known descendant of the Cetra, an ancient civilization capable of communicating with the planet.",
 "After rescuing Aerith from Shinra, the group discovers that Sephiroth, a legendary SOLDIER believed to be dead, has apparently returned.",
 "Years earlier, Sephiroth discovered that he was created through experiments involving Jenova, an extraterrestrial organism that nearly destroyed the Cetra.",
 "Believing himself to be the rightful heir to the planet, Sephiroth went insane and burned Cloud's hometown of Nibelheim.",
 "Now, his plan is to summon Meteor, a massive celestial object capable of catastrophically injuring the planet.",
 "When the Lifestream gathers to heal the wound, Sephiroth intends to absorb its energy and become a god.",
 "Aerith attempts to stop him by summoning Holy, the ultimate defensive magic.",
 "But in one of gaming's most heartbreaking moments, Sephiroth descends from above and kills her.",
 "Meanwhile, Cloud begins questioning his own memories.",
 "The truth is that Cloud never became a SOLDIER. He was an ordinary Shinra infantryman who accompanied his friend Zack Fair to Nibelheim.",
 "Despite his lower rank, Cloud managed to defeat Sephiroth during the original incident.",
 "Afterward, Cloud and Zack were subjected to horrific experiments. Zack eventually escaped with Cloud but was killed by Shinra troops.",
 "Traumatized and mentally unstable, Cloud constructed a false identity influenced by Zack's experiences and his own desire to become a hero.",
 "With Tifa's help, Cloud finally reconstructs his true memories and accepts who he really is.",
 "The group travels into the Northern Crater, where they defeat Sephiroth.",
 "However, Meteor is already approaching Midgar, and Holy alone cannot stop it.",
 "The planet's Lifestream rises to assist Holy, with Aerith's presence suggesting that she continues helping the planet even after death.",
 "Five hundred years later, Red XIII and his descendants overlook the ruins of Midgar, now reclaimed by nature.",
 "Final Fantasy VII isn't simply about saving the world.",
 "It's about identity, grief, corporate greed, environmental destruction, and discovering that you don't need to be the person you imagined yourself to be to become a hero.",
 "And that's why Final Fantasy VII remains one of the most influential R P Gs ever created.",
]
SAY=[("Cetra","Setra"),("SOLDIER","soldier"),("AVALANCHE","Avalanche"),("Red XIII","Red Thirteen"),("Final Fantasy VII","Final Fantasy Seven"),("Nibelheim","Nibelhime")]
GAP=[.5,.5,.55,.4,.35,.5,.45,.35,.4,.35,.4,.35,.4,.7,.5,.4,.35,.4,.35,.35,.4,.35,.4,.7,.5,.4,.4]
sp=float(sys.argv[1]) if len(sys.argv)>1 else 1.2
out=[]; t=.8
for i,txt in enumerate(L):
    s=txt
    for a,b in SAY: s=s.replace(a,b)
    x,sr=k.create(s,voice='bm_george',speed=sp,lang='en-gb'); d=len(x)/sr
    if i: t+=GAP[i]
    sf.write(f'audio/v{i}.wav',x,sr)
    out.append(dict(i=i,t=round(t,2),dur=round(d,2),sr=sr,text=txt)); t+=d
print('END',round(t,2))
json.dump(out,open('audio/voice.json','w'),indent=1)
