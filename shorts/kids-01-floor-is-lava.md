# Episode 1: The Floor Is Lava

**Logline:** Only Roz can end the game, and Roz went home.

Runtime 2:00, 9:16 animated. 213 spoken words. No intro, no theme, no music. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:19.2 | Four kids on a couch. Cut to one pink mitten, alone on the carpet. | **GUS:** Can we stop playing now?<br>**BEA:** No. Roz started it. Only Roz can say when it's over.<br>**GUS:** So where's Roz?<br>**BEA:** She went home.<br>**OTIS:** She walked home?<br>**BEA:** Yeah.<br>**OTIS:** On the floor?<br>**WALT:** She was so young. | Clock |
| 0:19.2-0:20.6 | Black screen. ON-SCREEN: SIX HOURS LATER. |  | Thud |
| 0:20.6-0:45.5 | Night. Everyone is worn out. Otis lowers one foot, slowly, then snaps it back. | **GUS:** I can't feel my legs.<br>**WALT:** That's how it starts.<br>**GUS:** I found a chip in the couch.<br>**WALT:** Is it good?<br>**GUS:** It was a penny.<br>**OTIS:** You guys, it's carpet. I'm getting down.<br>**BEA:** Go ahead, Otis. But if you touch it, you're out, and we can't talk to you until Monday.<br>**OTIS:** It does look kind of hot. | Clock, crunch |
| 0:45.5-1:17.8 | Gus's mom walks in with the vacuum. The kids stare in horror. Close on her bunny slippers, on the floor. | **GUS'S MOM:** Hi, kids. Lift your feet.<br>**GUS'S MOM:** What? What's wrong?<br>**WALT:** She doesn't know.<br>**BEA:** Gus. It should come from you.<br>**GUS:** Mom. You're standing in lava.<br>**GUS'S MOM:** For how long?<br>**GUS:** Since you came in.<br>**GUS'S MOM:** Is that bad?<br>**WALT:** It's not great.<br>**GUS'S MOM:** I thought it was my new slippers.<br>**OTIS:** There's no room up here.<br>**GUS:** She's my mom!<br>**WALT:** She's had a long life, Gus.<br>**GUS'S MOM:** I'm thirty-four. | Vacuum |
| 1:17.8-1:29.3 | Mom is on the couch too, squashed in the middle. Nobody moves for a long time. | **GUS'S MOM:** And only Roz can stop it?<br>**BEA:** Only Roz.<br>**GUS'S MOM:** Did you call her?<br>**BEA:** Nobody said we could call her. | Couch creak, clock |
| 1:29.3-1:43.6 | Roz is at home on a beanbag, eating cereal. | **ROZ:** Hello?<br>**BEA:** Roz! You're alive!<br>**ROZ:** Who is this?<br>**BEA:** You have to say the game is over!<br>**ROZ:** What do I get?<br>**BEA:** You can have Gus's bike.<br>**GUS:** Mom!<br>**GUS'S MOM:** Give her the bike, Gus. | Phone, crunching |
| 1:43.6-1:54.8 | Everyone steps down, relieved. Then they are all face down on the carpet, swimming. | **ROZ:** Okay. Game over.<br>**GUS'S MOM:** Oh, that is so much better.<br>**ROZ:** The floor is water.<br>**GUS'S MOM:** I can't swim! | Thuds, splashing |
| 1:54.8-2:00.0 | Gus at the window. Roz rides past on his bike. | **GUS:** That was my bike. | Bike bell |

## Metadata

- **Title:** We Can't Get Off the Couch Until Roz Says So
- **Caption:** She went home six hours ago. #cartoon #funny #shorts
- **Pinned comment:** Would you give her the bike?

## Rebuild

Run from `kids-01-floor-is-lava/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
