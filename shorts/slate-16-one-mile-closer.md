# One Mile Closer

**Logline:** Bea never stops for anyone. Towing her friends home, she keeps passing the same man with his thumb out, always one mile closer, and learns too late what he was pointing at.

Runtime 2:00, 9:16 animated. 173 spoken words. Slate 16.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:04.1 | Golden street. Bea pedals her bike, towing Gus, Walt and Otis in a red wagon, past a pale man with his thumb out. ON-SCREEN: SAME MAN. EVERY MILE. | **GUS:** That guy again!<br>**WALT:** That's the third time. | Tires, low drone, whoosh |
| 0:04.1-0:06.1 | Cut-paper title: ONE MILE CLOSER |  | Thud, four-note theme |
| 0:06.1-0:14.3 | Bright day in town. Gus squirms. Bea does not slow down. | **KEEPER (V.O.):** Bea never stops for anyone. No matter who asks.<br>**GUS:** Can we stop? I have to pee.<br>**BEA:** Nope. | Birds, walk-in tune |
| 0:14.3-0:21.5 | HOME 5 sign. The man stands on the sidewalk. Bea gives him a bored look. | **KEEPER (V.O.):** Five miles from home, they saw a man with his thumb out.<br>**BEA:** Nope. No room. | Low note, whoosh |
| 0:21.5-0:27.2 | The boys watch him go by. Otis is sure. Nobody listens. | **WALT:** He looks sad.<br>**OTIS:** Guys, that's a ghost.<br>**GUS:** You say that about everyone. | Birds |
| 0:27.2-0:30.2 | HOME 4. Golden sky. Same man, same pose, bigger in frame. | **GUS:** Hey, same guy! | Low note, whoosh |
| 0:30.2-0:35.7 | The boys talk it over. | **WALT:** How did he get ahead of us?<br>**OTIS:** Because he's a ghost!<br>**GUS:** Or he's twins. | Tires |
| 0:35.7-0:39.6 | HOME 3. Orange sky. The wagon sags and Bea strains. | **BEA:** Why is this wagon so heavy? | Creaks |
| 0:39.6-0:42.2 | Gus, proud, to camera. | **GUS:** I had two lunches. | Creaks |
| 0:42.2-0:51.7 | Black fingers curl over Gus's shoulder, one by one. Walt has both hands on his soup. Gus's eyes drift back. | **GUS:** Walt, stop touching my shoulder.<br>**WALT:** I'm holding soup. With both hands.<br>**GUS:** Huh. | Heartbeat, strings |
| 0:51.7-0:56.1 | HOME 2. Red sky. The man jabs a finger at each of them, beside a white memorial bike. | **WALT:** Is he counting us? | Falling notes |
| 0:56.1-0:58.3 | Rider's view. HOME 1. Purple sky. He is in the middle of the road, growing larger. | **BEA:** Move! | Fast heartbeat |
| 0:58.3-1:02.8 | White flash. His face fills the frame as he counts. | **THE MAN:** One. Two. Three. Four. Five. | Rush of air |
| 1:02.8-1:07.3 | Bea is shaken. The boys disagree with the count. | **GUS:** But there's only four of us.<br>**WALT:** He's bad at math. | Tires |
| 1:07.3-1:11.2 | Bike dropped. All four run in. The door stays open a beat too long, then slams. |  | Crash, steps, slam |
| 1:11.2-1:13.0 | Three bolts slide home. |  | Three clacks |
| 1:13.0-1:17.8 | He is at the window, thumb out. The kids jump. | **GUS:** He followed us home!<br>**BEA:** What do you want from us? | Low piano notes |
| 1:17.8-1:23.9 | Close on him, then on the thumb. It points past the kids. | **KEEPER (V.O.):** He was never asking for a ride.<br>**KEEPER (V.O.):** He was pointing. | Two falling notes |
| 1:23.9-1:34.4 | The kids line up and count off, smiling. A long pause. A fifth voice answers. The room darkens. | **BEA:** Okay. Is everybody in?<br>**WALT:** One.<br>**OTIS:** Two.<br>**GUS:** Three.<br>**BEA:** Four.<br>**THE PASSENGER:** Five. | Clock, then a low boom |
| 1:34.4-1:37.5 | Flashes of miles 5, 4 and 3: a braided, person-shaped hole sat in the wagon the whole time. Back to the kids. Their eyes slide sideways. |  | Booms, heartbeat, faint bell |
| 1:37.5-1:40.9 | The hole in the paper stands at the end of their line. | **THE PASSENGER:** Thank you for the ride. | High strings |
| 1:40.9-1:42.3 | White eyes snap open. A thin smile. |  | Sting |
| 1:42.3-1:43.4 | Black. |  | Silence |
| 1:43.4-1:51.9 | The Keeper, in silhouette on the moon, snips one doll from a paper chain. | **KEEPER (V.O.):** Bea was so sure what he wanted, she never asked him.<br>**KEEPER (V.O.):** I'm the Keeper. Mind the edges. | Theme, scissors |
| 1:51.9-1:60.0 | HOME 5, daytime. The man and all four kids stand pale with their thumbs out. A new rider passes with something on the back. ON-SCREEN: THEY'RE NOT HITCHHIKING. | **OTIS:** I told you he was a ghost.<br>**GUS:** I still have to pee. | Birds, bell, whoosh into the opening shot |

## Director's breakdown

- **Palette:** the sample's daytime town. The sky steps from blue to gold, orange, red and purple, one flat color per mile. Pure black is only for the passenger.
- **Clue trail:** the heavy wagon, the fingers on Gus, the man's count of five, the slow door.
- **Shots:** the table above is the shot list (25 shots, 120.0 s).
- **Camera:** front-on cutout staging, hard cuts, stepped punch-ins.
- **Edit:** poses hold at 12 fps. The longest pause is between "Four" and "Five".
- **Performance:** jokes are played deadpan and never wink at the danger. The man is worried, never threatening. The passenger is polite.
- **Safe zones:** story-critical faces and all text sit between 15% and 75% of the height.

## Metadata

- **Title:** There Were Only Four of Us
- **Caption:** Four kids. One wagon. He counted five. #scarystories #animation #shorts
- **Pinned comment:** When did you spot the fifth one?

## Rebuild

    python voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
