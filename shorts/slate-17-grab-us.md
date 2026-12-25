# Episode 3: Grab Us

**Logline:** Gus has always carried one sock. A claw machine says it has the other one, and it is not lying.

Runtime 2:00, 9:16 animated. 183 spoken words. Slate 17.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:07.3 | A claw machine called GRAB US glows. Its prize flap moves like a mouth. ON-SCREEN: IT KNOWS YOU. | **THE MACHINE:** Gus.<br>**GUS:** That machine just said my name!<br>**WALT:** It says Grab Us. You can't read. | Arcade beeps, hum |
| 0:07.3-0:09.3 | Cut-paper title: EPISODE 3, GRAB US |  | Thud, theme |
| 0:09.3-0:15.4 | Snowy mountain town. The kids march along. Gus waves his sock. | **KEEPER (V.O.):** Gus has carried one sock his whole life. Nobody ever asked why. | Walk-in tune, wind |
| 0:15.4-0:21.7 | Outside Pizza Dungeon, a castle with a pizza sign. Otis panics, then hears about the pizza. | **OTIS:** Every time we go indoors, we die!<br>**BEA:** They have pizza.<br>**OTIS:** Okay. | Tune |
| 0:21.7-0:28.7 | Mr. Dibble, tired, in a paper pizza hat. Behind him: a crying pizza mascot and a sign, DAYS WITHOUT AN INCIDENT: 0. | **MR. DIBBLE:** Welcome to Pizza Dungeon. Nobody has died here today.<br>**OTIS:** Today? | Door bell, arcade |
| 0:28.7-0:34.0 | The machine speaks. A sock stands up among the toys. | **THE MACHINE:** Gus. I have your other sock.<br>**GUS:** There's another one? | Low note |
| 0:34.0-0:40.8 | Roz spots fine print and will not read it. Walt does. Sign: TAKE ONE. LEAVE ONE. | **ROZ:** Ooh. Fine print!<br>**BEA:** Read it.<br>**ROZ:** Never.<br>**WALT:** It says, take one, leave one. | Arcade |
| 0:40.8-0:47.6 | Gus wins a ham. A claw drops from the ceiling and takes Walt's soup. | **GUS:** I won a ham!<br>**WALT:** Where's my soup? | Motor, win jingle, snatch |
| 0:47.6-0:55.1 | Gus wins false teeth. The claw takes Otis's headphones. | **GUS:** I won teeth!<br>**OTIS:** My headphones! Ew. Is that your real voice? | Motor, win jingle, snatch, boing |
| 0:55.1-1:03.3 | Bea complains. Mr. Dibble shrugs. | **BEA:** Your machine is robbing us!<br>**MR. DIBBLE:** That's not ours. It just showed up and started paying rent. | Boing |
| 1:03.3-1:11.4 | Gus wins the sock. It rises, and there is a leg in it. A second Gus comes up. | **GUS:** I got the sock!<br>**OTHER GUS:** Finally. I've been in there since Tuesday. | Heartbeat, creaks |
| 1:11.4-1:13.2 | Six kids scream. |  | Sting |
| 1:13.2-1:21.6 | Bea and Walt try to work it out. Both Guses hop. | **BEA:** Which one is the real Gus?<br>**WALT:** The real one has to pee.<br>**GUS:** I have to pee!<br>**OTHER GUS:** I have to pee! | Ticks, boing |
| 1:21.6-1:26.2 | Roz has an idea. The machine shakes, red. | **ROZ:** Let's keep both!<br>**THE MACHINE:** Take one. Leave one. | Drone, clunk |
| 1:26.2-1:30.0 | The claw lifts one Gus out through the ceiling. The other one smiles. | **GUS:** Guys? | Motor, strings |
| 1:30.0-1:36.8 | A gap in the line. Walt asks the remaining Gus. Everyone's eyes slide toward him. | **WALT:** Do you still have to pee?<br>**OTHER GUS:** No. | Ticks, two falling notes |
| 1:36.8-1:41.8 | Snowy walk home. Otis objects. Roz eats ham. The new Gus smiles at us. | **OTIS:** That's not Gus!<br>**ROZ:** Yeah, but he shares his ham. | Tune, slowed down |
| 1:41.8-1:42.7 | Black. |  | Silence |
| 1:42.7-1:51.5 | The Keeper, in silhouette on the moon, snips one doll from a paper chain. | **KEEPER (V.O.):** Nobody listened to Gus until he stopped complaining.<br>**KEEPER (V.O.):** I'm the Keeper. Mind the edges. | Theme, scissors |
| 1:51.5-1:60.0 | Gus is inside the machine, banging on the glass. Mr. Dibble mops. ON-SCREEN: TAKE ONE. LEAVE ONE. | **GUS:** Guys? Now I really have to pee.<br>**MR. DIBBLE:** Not in there, you don't. | Thumps, boing, whoosh into the opening shot |

## Director's breakdown

- **Palette:** purple arcade with red and gold, against a white and blue snowy town.
- **Clue trail:** the single sock, take one leave one, the swaps, and the bandage: the other Gus is a mirror image, so his is on the opposite cheek.
- **Shots:** the table above is the shot list (20 shots, 120.0 s).
- **Camera:** front-on staging, hard cuts to each speaker.
- **Performance:** kids shout, adults are half asleep. The other Gus never blinks once he has won.
- **Safe zones:** story-critical faces and all text sit between 15% and 75% of the height.

## Metadata

- **Title:** The Claw Machine Knows His Name
- **Caption:** Take one. Leave one. #scarystories #animation #shorts
- **Pinned comment:** When did you notice his bandage?

## Rebuild

    python voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
