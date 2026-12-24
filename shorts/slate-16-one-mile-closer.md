# One Mile Closer

**Logline:** A cyclist who never stops for anyone keeps passing the same man with his thumb out, always one mile closer to her home, and learns too late that he was never asking for a ride.

Runtime 2:00, 9:16 animated. 135 spoken words. Slate 16.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:04.0 | Night road. Wren rides past a pale man with his thumb out. ON-SCREEN: SAME MAN. EVERY MILE. | **WREN:** That's the third time I've passed him. | Tires, low drone, whoosh |
| 0:04.0-0:06.8 | Cut-paper title: ONE MILE CLOSER / THE CUT OUT ZONE |  | Thud, four-note theme |
| 0:06.8-0:13.5 | Wren rides alone, smiling. Wide, then closer. | **KEEPER (V.O.):** Wren Abbott rides home at midnight, and she never stops for anyone. | Crickets, owl |
| 0:13.5-0:22.1 | HOME 5 sign. The man stands by the road. Wren gives him a bored look and rides on. | **KEEPER (V.O.):** Five miles from home, she saw a man with his thumb out.<br>**WREN:** Nope. Not tonight. | Low note, whoosh |
| 0:22.1-0:27.9 | HOME 4. Same man, same pose, nearer the road. Her smile goes. | **KEEPER (V.O.):** At four miles, she saw him again. | Low note, whoosh |
| 0:27.9-0:30.9 | Close on Wren glancing back, then ahead. | **WREN:** How did he get ahead of me? | Tires |
| 0:30.9-0:36.6 | HOME 3. The bike wobbles as if loaded. She strains. | **WREN:** Why is this bike so heavy? | Straining creaks |
| 0:36.6-0:41.1 | Close on the bell. It rings with no hand on it. Cut to her face. | **WREN:** I didn't touch that. | DING |
| 0:41.1-0:47.6 | Three held shots of the man at 4, 3 and 2, each closer. | **KEEPER (V.O.):** Every mile, he was waiting. Every mile, he was closer to her door. | Falling notes |
| 0:47.6-0:53.2 | HOME 2. He mouths silent words beside a white memorial bike. She yells. | **WREN:** Stop following me! | Rising strings |
| 0:53.2-1:00.6 | She pedals hard. Close: black fingers curl over her shoulder, one by one. She does not notice. | **KEEPER (V.O.):** She pedaled harder. The bike only got heavier. | Heartbeat |
| 1:00.6-1:03.5 | Rider's view. HOME 1. He stands in the middle of the road, growing larger. | **WREN:** Move! Move! | Fast heartbeat |
| 1:03.5-1:07.9 | White flash as she passes through him. His face fills the frame, then hers, shaken. | **THE MAN:** Not me. | Rush of air, drone |
| 1:07.9-1:12.6 | She drops the bike and runs in. The door stays open a beat too long, then slams. |  | Bike crash, steps, slam |
| 1:12.6-1:15.2 | Three bolts slide home. |  | Three clacks |
| 1:15.2-1:19.0 | Inside. She breathes out and smiles. | **WREN:** Locked. I'm safe. | Clock |
| 1:19.0-1:23.5 | He is at the window, thumb out. She jumps. | **WREN:** What do you want from me? | Low piano notes |
| 1:23.5-1:30.5 | Close on him, then on the thumb. It points past her. | **KEEPER (V.O.):** He was never asking for a ride.<br>**KEEPER (V.O.):** He was pointing. | Two falling notes |
| 1:30.5-1:34.7 | Flashes of miles 5, 4 and 3: a braided, person-shaped hole sat behind her the whole time. Back to Wren. Her eyes slide sideways. |  | Heartbeat, faint bell |
| 1:34.7-1:39.2 | The hole in the paper stands at her shoulder. | **THE PASSENGER:** Thank you for the ride. | High strings |
| 1:39.2-1:41.2 | White eyes snap open. A thin smile. |  | Sting |
| 1:41.2-1:42.8 | Black. |  | Silence |
| 1:42.8-1:54.5 | The Keeper, in silhouette on the moon, snips one doll from a paper chain. | **KEEPER (V.O.):** She was so sure what he wanted from her,<br>**KEEPER (V.O.):** she never asked what he was trying to tell her.<br>**KEEPER (V.O.):** I'm the Keeper. Mind the edges. | Theme, scissors |
| 1:54.5-2:00.0 | HOME 5 again. The man and a pale Wren both hold out their thumbs as a new rider passes, with something on the back. ON-SCREEN: THEY'RE NOT HITCHHIKING. |  | Bell, whoosh into the opening shot |

## Director's breakdown

- **Palette:** navy night, orange jacket, teal helmet, pale blue ghosts, pure black for the passenger.
- **Clue trail:** the heavy bike, the bell, the fingers, "Not me", the slow door. His thumb points back along her route each time.
- **Shots:** the table above is the shot list (24 shots, 120.0 s).
- **Camera:** static cutout staging with hard cuts and stepped punch-ins; no smooth moves.
- **Edit:** poses hold at 12 fps. The longest holds come just before the passenger speaks.
- **Performance:** Wren is dismissive, then angry, then very quiet. The man is worried, never threatening. The passenger is polite.
- **Safe zones:** story-critical faces and all text sit between 15% and 75% of the height.

## Metadata

- **Title:** He Was Never Asking for a Ride
- **Caption:** She passed the same man every mile. She should have looked at his hand. #scarystories #animation #shorts
- **Pinned comment:** How many clues did you catch before the window?

## Rebuild

    python voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
