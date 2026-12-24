# One Mile Closer

**Logline:** Bea never stops for anyone. Towing her friends home, she keeps passing the same man with his thumb out, always one mile closer, and learns too late what he was pointing at.

Runtime 2:00, 9:16 animated. 154 spoken words. Slate 16.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:04.3 | Golden street. Bea pedals her bike, towing Walt and Gus in a red wagon, past a pale man with his thumb out. ON-SCREEN: SAME MAN. EVERY MILE. | **GUS:** That guy again!<br>**WALT:** That's the third time. | Tires, low drone, whoosh |
| 0:04.3-0:06.5 | Cut-paper title: ONE MILE CLOSER / THE CUT OUT ZONE |  | Thud, four-note theme |
| 0:06.5-0:15.0 | Bright day in town. Gus squirms. Bea does not slow down. | **KEEPER (V.O.):** Bea never stops for anyone. No matter who asks.<br>**GUS:** Can we stop? I have to pee.<br>**BEA:** Nope. | Birds, walk-in tune |
| 0:15.0-0:22.3 | HOME 5 sign. The man stands on the sidewalk. Bea gives him a bored look. | **KEEPER (V.O.):** Five miles from home, they saw a man with his thumb out.<br>**BEA:** Nope. No room. | Low note, whoosh |
| 0:22.3-0:26.4 | Walt and Gus watch him go by. | **WALT:** He looks sad.<br>**GUS:** He looks see-through. | Birds |
| 0:26.4-0:29.6 | HOME 4. Golden sky. Same man, same pose, bigger in frame. | **GUS:** Hey, same guy! | Low note, whoosh |
| 0:29.6-0:33.7 | Walt and Gus talk it over. | **WALT:** How did he get ahead of us?<br>**GUS:** Maybe he's twins. | Tires |
| 0:33.7-0:37.9 | HOME 3. Orange sky. The wagon sags and Bea strains. | **BEA:** Why is this wagon so heavy? | Creaks |
| 0:37.9-0:40.6 | Gus, proud, to camera. | **GUS:** I had two lunches. | Creaks |
| 0:40.6-0:50.7 | Black fingers curl over Gus's shoulder, one by one. Walt has both hands on his soup. Gus's eyes drift back. | **GUS:** Walt, stop touching my shoulder.<br>**WALT:** I'm holding soup. With both hands.<br>**GUS:** Huh. | Heartbeat, strings |
| 0:50.7-0:55.4 | HOME 2. Red sky. The man jabs a finger at each of them, beside a white memorial bike. | **WALT:** Is he counting us? | Falling notes |
| 0:55.4-0:57.9 | Rider's view. HOME 1. Purple sky. He is in the middle of the road, growing larger. | **BEA:** Move! | Fast heartbeat |
| 0:57.9-1:02.0 | White flash. His face fills the frame as he counts. | **THE MAN:** One. Two. Three. Four. | Rush of air |
| 1:02.0-1:06.7 | Bea is shaken. Gus and Walt disagree with the count. | **GUS:** But there's only three of us.<br>**WALT:** He's bad at math. | Tires |
| 1:06.7-1:11.1 | Bike dropped. All three run in. The door stays open a beat too long, then slams. |  | Crash, steps, slam |
| 1:11.1-1:13.1 | Three bolts slide home. |  | Three clacks |
| 1:13.1-1:18.2 | He is at the window, thumb out. The kids jump. | **GUS:** He followed us home!<br>**BEA:** What do you want from us? | Low piano notes |
| 1:18.2-1:24.5 | Close on him, then on the thumb. It points past the kids. | **KEEPER (V.O.):** He was never asking for a ride.<br>**KEEPER (V.O.):** He was pointing. | Two falling notes |
| 1:24.5-1:34.6 | The kids line up and count off, smiling. A long pause. A fourth voice answers. The room darkens. | **BEA:** Okay. Is everybody in?<br>**WALT:** One.<br>**GUS:** Two.<br>**BEA:** Three.<br>**THE PASSENGER:** Four. | Clock, then a low boom |
| 1:34.6-1:38.1 | Flashes of miles 5, 4 and 3: a braided, person-shaped hole sat in the wagon the whole time. Back to the kids. Their eyes slide sideways. |  | Booms, heartbeat, faint bell |
| 1:38.1-1:41.6 | The hole in the paper stands at the end of their line. | **THE PASSENGER:** Thank you for the ride. | High strings |
| 1:41.6-1:43.2 | White eyes snap open. A thin smile. |  | Sting |
| 1:43.2-1:44.4 | Black. |  | Silence |
| 1:44.4-1:53.2 | The Keeper, in silhouette on the moon, snips one doll from a paper chain. | **KEEPER (V.O.):** Bea was so sure what he wanted, she never asked him.<br>**KEEPER (V.O.):** I'm the Keeper. Mind the edges. | Theme, scissors |
| 1:53.2-1:60.0 | HOME 5, daytime. The man, Bea, Walt and Gus all stand pale with their thumbs out. A new rider passes with something on the back. ON-SCREEN: THEY'RE NOT HITCHHIKING. | **GUS:** I still have to pee. | Birds, bell, whoosh into the opening shot |

## Director's breakdown

- **Palette:** the sample's daytime town. The sky steps from blue to gold, orange, red and purple, one flat color per mile. Pure black is only for the passenger.
- **Clue trail:** the heavy wagon, the fingers on Gus, the man's count of four, the slow door.
- **Shots:** the table above is the shot list (25 shots, 120.0 s).
- **Camera:** front-on cutout staging, hard cuts, stepped punch-ins.
- **Edit:** poses hold at 12 fps. The longest pause is between "Three" and "Four".
- **Performance:** jokes are played deadpan and never wink at the danger. The man is worried, never threatening. The passenger is polite.
- **Safe zones:** story-critical faces and all text sit between 15% and 75% of the height.

## Metadata

- **Title:** There Were Only Three of Us
- **Caption:** Three kids. One wagon. He counted four. #scarystories #animation #shorts
- **Pinned comment:** When did you spot the fourth one?

## Rebuild

    python voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
