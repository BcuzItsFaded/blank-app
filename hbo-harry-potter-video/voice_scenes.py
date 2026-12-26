# narration (script word for word) -> voice.wav, lines.json, film/lines.js
import json, numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
k=Kokoro('/root/media/models/kokoro-v1.0.onnx','/root/media/models/voices-v1.0.bin')
SC=[["Imagine discovering that the most powerful dark wizard in history murdered your parents, attempted to kill you as a baby, and somehow destroyed himself instead.","You survived with nothing more than a mysterious scar.","This is HBO's reimagining of Harry Potter."],
["On Halloween night in 1981, Lord Voldemort attacks the Potter family, murdering James and Lily Potter.","But when he attempts to kill their infant son, something extraordinary happens.","Voldemort is defeated, and Harry survives.","Professor Dumbledore arranges for the orphaned child to live with his only remaining close relatives, the Dursleys."],
["Growing up, Harry is constantly mistreated by his Uncle Vernon, Aunt Petunia and spoiled cousin Dudley.","He's forced to sleep inside a cupboard beneath the stairs.","But strange things keep happening around him.","He mysteriously appears on his school's rooftop.","And during a visit to the zoo, he somehow causes a snake to escape its enclosure."],
["Soon, mysterious letters begin arriving addressed specifically to Harry.","Uncle Vernon desperately tries to destroy them.","But the more letters he destroys, the more appear.","Eventually, he takes the entire family to an isolated refuge, convinced nobody can find them.","Unfortunately for Vernon, someone knows exactly where Harry is."],
["On Harry's eleventh birthday, an enormous man named Rubeus Hagrid arrives carrying a birthday cake.","He reveals that Harry is a wizard and has been accepted into Hogwarts School of Witchcraft and Wizardry.","Harry also discovers that his parents were murdered by Voldemort.","And throughout the magical world, he's already famous."],
["Hagrid introduces Harry to Diagon Alley and takes him inside Gringotts Wizarding Bank.","There, Harry discovers the fortune his parents left behind.","But Hagrid has another assignment.","Under Dumbledore's orders, he retrieves a mysterious package from a heavily protected vault.","Later, someone breaks into that very vault."],
["Inside Ollivander's wand shop, Harry struggles to find a suitable wand.","Eventually, one chooses him.","But Ollivander reveals something deeply unsettling.","Harry's wand shares a magical connection with the wand belonging to Voldemort.","The same dark wizard responsible for the scar on his forehead."],
["At King's Cross Station, the Weasley family helps Harry discover Platform Nine and Three-Quarters.","Aboard the Hogwarts Express, he befriends Ron Weasley.","He also encounters the incredibly intelligent Hermione Granger, the nervous Neville Longbottom and an arrogant young wizard named Draco Malfoy.","For the first time, Harry begins finding people who accept him."],
["Upon arriving at Hogwarts, Professor McGonagall explains that the Sorting Hat will determine which house each student belongs to.","Gryffindor.","Hufflepuff.","Ravenclaw.","Or Slytherin.","Harry desperately wants to avoid Slytherin, the house associated with Voldemort.","After considering his abilities, the magical hat finally places Harry in Gryffindor, alongside Ron."],
["But during the welcoming feast, Harry looks toward Professor Snape.","Suddenly, his lightning-shaped scar begins burning.","Something inside Hogwarts appears connected to the darkest moment of his life.","Harry has finally found somewhere he belongs.","But somewhere inside the school he considers home, a dangerous secret is waiting to be uncovered."]]
GAP={1:.35,4:.25,5:.3,9:.25,14:.2,17:.25,23:.3,24:.3,27:.3,29:.3,31:.3,39:.35,40:.35,41:.35,42:.35,43:.3,46:.35,47:.3,48:.3}
PH=lambda l:k.tokenizer.phonemize(l.replace('Slytherin','Slitherin').replace('1981','nineteen eighty-one').replace('Voldemort','Voldamort'),'en-us').replace(k.tokenizer.phonemize('McGonagall','en-us'),'məɡˈɑːnəɡəl')
flat=[(si,l) for si,ls in enumerate(SC) for l in ls]
import sys; SP=float(sys.argv[1])
cl=[librosa.effects.trim(k.create(PH(l),voice='am_michael',speed=SP,lang='en-us',is_phonemes=True)[0],top_db=38)[0] for _,l in flat]
t=0.5; meta=[]; parts=[np.zeros(12000)]
for i,((si,l),c) in enumerate(zip(flat,cl)):
    last=i+1==len(flat) or flat[i+1][0]!=si
    g=0.5 if last else GAP.get(i,0.15)
    if i+1==len(flat): g=2.7
    n=int(g*24000); meta.append(dict(text=l,s=round(t,2),e=round(t+len(c)/24000,2),sc=si)); parts+=[c,np.zeros(n)]; t+=(len(c)+n)/24000
print('END',round(t,2),sum(len(l.split()) for _,l in flat))
sf.write('voice.wav',np.concatenate(parts).astype(np.float32),24000); json.dump(meta,open('lines.json','w'),indent=0)
open('film/lines.js','w').write('const L = '+json.dumps([[m['s'],m['e'],m['text']] for m in meta])+';\n')
for i,m in enumerate(meta): print(i,m['s'],m['e'],m['text'][:46])
