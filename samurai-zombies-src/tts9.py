import json, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
SC=[[('1a',"If the dead wake up in feudal armor, forget everything zombie movies taught you."),('1b',"A regular zombie shuffles."),('1c',"A samurai zombie holds a line, takes stairs without tripping, and wears lacquered plates that turn a kitchen knife into a bad joke.")],
[('2a',"First rule: lose the open street."),('2b',"You aren't outrunning disciplined footwork on a wide road, and you definitely aren't winning a sword fight against something that doesn't feel lactic acid."),('2c',"Duck into a side alley, a cramped stairwell, anywhere a long blade catches on pipes and low ceilings."),('2d',"Reach wins in a courtyard. Clutter wins in a hallway.")],
[('3a',"Second: don't trust shoji screens or thin sliding doors."),('3b',"Great for airflow. Useless against a shoulder check."),('3c',"Put heavy furniture behind a real frame, or keep moving upward."),('3d',"Armor is loud and heavy on narrow concrete steps. Listen before you turn a corner."),('3e',"Bamboo cords, iron plates, and wet sandals give away an ambush long before a groan does.")],
[('4a',"Third: skip the museum katana."),('4b',"You'll chip the edge on a helmet rim, or get it stuck, and spend five fatal seconds yanking it free."),('4c',"Raid a home center instead."),('4d',"A heavy crowbar hooks under a chin guard and pries a helmet loose."),('4e',"A fiberglass sledgehammer sends shock straight through lacquered wood without getting stuck."),('4f',"Wrap your forearms in thick magazines and duct tape. Not to stop a clean cut. Just to survive a sloppy grab.")],
[('5a',"Fourth: watch the rain."),('5b',"Traditional lacing soaks up water, swells, and drags them down, while slick temple stone wrecks their footing."),('5c',"Use slopes, wet tile, and bottlenecks."),('5d',"Never fight three abreast.")],
[('6a',"Last thing: head for high concrete, not a scenic wooden shrine."),('6b',"Shrines burn, rot, and have four exits you can't watch at once."),('6c',"A mid-rise rooftop with one steel door buys you sleep."),('6d',"And if you hear a conch shell down the block..."),('6e',"don't peek."),('6f',"They didn't forget how to flank.")]]
TM={'s':[],'l':{},'d':{}}; t=1.2
for sc in SC:
    TM['s'].append(round(t-1.0,2))
    for key,txt in sc:
        s,sr=k.create(txt,voice='bm_george',speed=1.0 if key!='6e' else .85,lang='en-us'); sf.write(f'vo9/{key}.wav',s,sr); d=round(len(s)/sr,2)
        TM['l'][key]=round(t,2); TM['d'][key]=d; t+=d+(.55 if key!='6d' else 1.2)
    t+=1.4
TM['total']=round(t+2.5,1); json.dump(TM,open('vo9/timing.json','w'),indent=1); print(TM['s'],TM['total'])
