# Episode 1: The Floor Is Lava

**Logline:** Roz starts a game in Gus's living room and the whole town believes it.

Runtime 2:00, 9:16 animated. 212 spoken words. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:11.5 | Gus's living room. Roz is up on the couch. | **ROZ:** The floor is lava!<br>**OTIS:** It's carpet.<br>**WALT:** That's what lava wants you to think.<br>**OTIS:** It has a stain shaped like Gus.<br>**GUS:** That was a good nap. | Dun dun dun, boing |
| 0:11.5-0:18.8 | Show intro, one kid per bar, then the ODDSOCK town sign. | **GUS:** Welcome to Oddsock! | Theme |
| 0:18.8-0:20.8 | Title card over bubbling lava. |  | Thud |
| 0:20.8-0:31.6 | All five on the couch. The carpet is now lava. Bea has a clipboard. | **BEA:** Rule one. Nobody touches the floor.<br>**GUS:** For how long?<br>**BEA:** Until I finish the paperwork.<br>**GUS:** But I have to pee.<br>**BEA:** There's a form for that. | Bubbles |
| 0:31.6-0:34.0 | The hallway to the bathroom, very long, all lava. ON-SCREEN: SO FAR. |  | Dun dun dun |
| 0:34.0-0:43.7 | Walt's soup, alone on the carpet, in a beam of light. It sheds one tear. | **WALT:** My soup is still down there.<br>**WALT:** Be brave, little guy.<br>**OTIS:** You could just pick it up.<br>**WALT:** And lose two friends? | Choir |
| 0:43.7-0:55.2 | Gus's mom comes in, hears the news, and jumps on a stool with her phone. | **GUS'S MOM:** Kids! Dinner!<br>**ROZ:** The floor is lava!<br>**GUS'S MOM:** Oh no! I just mopped it!<br>**GUS'S MOM:** Linda? It's lava. Tell everyone.<br>**GUS'S MOM:** No, Linda. Not lamb. Lava. | Doorbell, boing |
| 0:55.2-1:02.2 | Headline: FLOOR IS LAVA. Chip stands on his co-host. | **CHIP DUNKLEY:** Breaking news. The floor is lava. I am standing on my co-host.<br>**CHIP DUNKLEY:** She is fine. She says, ow. | News jingle |
| 1:02.2-1:13.9 | Downtown in the snow. Mr. Dibble is on a mailbox, Principal Plum on a car. | **MR. DIBBLE:** I've been up here since lunch.<br>**PRINCIPAL PLUM:** I'm late for a meeting. It's on that roof.<br>**OTIS:** It's snow! You're all hiding from snow!<br>**PRINCIPAL PLUM:** That is exactly what lava would say. | Tune |
| 1:13.9-1:21.9 | Otis jumps up and down on the ground. The town gasps, and draws the wrong conclusion. | **OTIS:** Look! I'm standing on it!<br>**MR. DIBBLE:** He's lava proof!<br>**PRINCIPAL PLUM:** Carry us!<br>**MR. DIBBLE:** I'll pay you in pizza! | Stomps, gasp |
| 1:21.9-1:30.4 | Everyone in town is stacked on Otis's head. The camera travels all the way down to him. | **ROZ:** Go left! No, the other left!<br>**WALT:** Nice up here.<br>**OTIS:** I hate being right. | Creaks, sad trombone |
| 1:30.4-1:36.0 | Back on the couch, Gus begs. | **GUS:** Otis! Take me to the bathroom!<br>**OTIS:** You have legs.<br>**GUS:** They're busy! | Tune |
| 1:36.0-1:44.2 | Otis carries Gus over the lava like a hero. ON-SCREEN: NEVER GIVE UP. The bathroom opens. Mister Honk is in the bath. | **MISTER HONK:** Honk.<br>**GUS:** How did he get in there?<br>**WALT:** He's a goose. He took the ceiling. | Heroic music, squeak |
| 1:44.2-1:50.0 | Roz calls it off. Gus runs for it. | **ROZ:** Okay! The floor is floor again!<br>**OTIS:** It was always floor!<br>**GUS:** Finally! | Win jingle |
| 1:50.0-1:53.3 | Everyone hits the carpet. | **ROZ:** The ceiling is lava! | Five thuds |
| 1:53.3-1:60.0 | Gus crawls to the bathroom door. A honk from inside. ON-SCREEN: TO BE CONTINUED, LYING DOWN. | **GUS:** So. Close.<br>**MISTER HONK:** Honk. | Sad trombone |

## Metadata

- **Title:** The Whole Town Thinks the Floor Is Lava
- **Caption:** It's carpet. #cartoon #funny #shorts
- **Pinned comment:** How long would you last?

## Rebuild

Run from `kids-01-floor-is-lava/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
