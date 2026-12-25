# Episode 2: Final Sale

**Logline:** Five kids sneak around a mall after closing and learn the mannequins take turns being people. Then they check their own receipts.

Runtime 2:00, 9:16 animated. 191 spoken words. Slate 34.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:04.9 | Shop window, four mannequins. The kids stand in front. Behind them, one blinks. ON-SCREEN: THEY TAKE TURNS. | **GUS:** That dummy just blinked.<br>**WALT:** Takes one to know one. | Toy-box notes, click |
| 0:04.9-0:06.6 | Cut-paper title: EPISODE 2, FINAL SALE |  | Thud, theme |
| 0:06.6-0:11.2 | The kids march through the mall. Roz strolls past a PLEASE READ sign. | **NARRATOR:** Roz never reads the fine print. Or any print. | Walk-in tune, steps |
| 0:11.2-0:15.3 | Close on Otis, then Roz. | **OTIS:** Wait. Didn't we die last week?<br>**ROZ:** New week, new us! | Tune |
| 0:15.3-0:27.3 | The kids look up at the loudspeaker. The lights drop in three steps. | **LOUDSPEAKER:** Attention, shoppers. The mall is now closed. Go be sad at home.<br>**ROZ:** Free mall!<br>**BEA:** Five minutes. Then we go home.<br>**GUS:** Can I pee first?<br>**BEA:** Nope. | Chime, clunks |
| 0:27.3-0:32.8 | Channel 6 News. Headline: MALL CLOSED. | **CHIP DUNKLEY:** Breaking news. The mall is closed. Families are being forced to talk to each other. | News jingle |
| 0:32.8-0:41.6 | Dark clothes shop. Walt reads a tag. The mannequins have turned to look. | **WALT:** This one says, returned. Like my stepdad.<br>**OTIS:** Guys, they moved.<br>**GUS:** So did my dentist. Nobody cares. | Hum, clicks |
| 0:41.6-0:46.1 | Close on the mannequin in the red beret. Her head tips. Her eyes find us. | **THE MANNEQUIN:** Excuse me. Is it my turn yet? | Creaks, strings |
| 0:46.1-0:47.5 | All five kids scream, arms in the air. |  | Sting |
| 0:47.5-0:57.1 | The mannequin explains, politely. Bea asks. | **THE MANNEQUIN:** Everyone gets one turn as a person. Then you come back.<br>**BEA:** How do you know when it's over?<br>**THE MANNEQUIN:** It's on your receipt. | Low piano |
| 0:57.1-1:04.7 | Walt, Gus and Otis each hold up a receipt: SOUP INCLUDED, SLIGHTLY DENTED, RETURN BY 9:00 TONIGHT. | **WALT:** One boy. Soup included.<br>**GUS:** One boy. Slightly dented.<br>**OTIS:** Return by nine o'clock. Tonight! | Paper |
| 1:04.7-1:06.4 | Clock: 8:59. |  | Ticks |
| 1:06.4-1:08.7 | They sprint past the shops. | **BEA:** Run! | Fast steps, heartbeat |
| 1:08.7-1:13.5 | They hit the exit. The shutter is down. Walt has a legal concern. | **BEA:** It's locked!<br>**WALT:** That's a fire code violation. | Metal crash |
| 1:13.5-1:15.6 | The mannequins are nearer each time the picture jumps. |  | Four clicks |
| 1:15.6-1:21.8 | The kids eat their receipts. | **ROZ:** No receipt, no return. Eat it!<br>**GUS:** Mine needs ketchup. | Ticks, chewing |
| 1:21.8-1:26.4 | 9:00. Eyes shut. Nothing happens. They cheer. | **ROZ:** Ha! We beat capitalism! | Bell, bright notes |
| 1:26.4-1:29.2 | The shutter lifts. They step up to the door. Red lights. |  | Tune cut off by beeps |
| 1:29.2-1:37.6 | Red flashes. Bea turns to Roz. | **LOUDSPEAKER:** Unpaid items must go back on the shelf.<br>**BEA:** Roz. What did the receipt say?<br>**ROZ:** I don't know. I ate it. | Beeps |
| 1:37.6-1:42.5 | One by one the kids go stiff and plastic, smiling. Only their eyes move. |  | Creaks, five clicks |
| 1:42.5-1:50.0 | The mannequins, now in full color, walk out into the night. The kids' eyes follow. | **THE MANNEQUIN:** Finally. Our turn to have jobs and back pain. | Tune, slowed down |
| 1:50.0-1:50.8 | Black. |  | Silence |
| 1:50.8-2:00.0 | Morning. The kids are in the shop window under NEW ARRIVALS. A new kid walks up and looks. ON-SCREEN: KEEP YOUR RECEIPT. | **OTIS:** I told you they moved.<br>**ROZ:** Still worth it.<br>**GUS:** Plastic or not, I have to pee. | Tune, steps, whoosh into the opening shot |

## Director's breakdown

- **Palette:** warm cream mall by day, flat violet after closing, red only for the alarm. Mannequins are washed-out plastic versions of real colors.
- **Clue trail:** the blink, the tag marked returned, the kids' joke about last week, the receipts.
- **Shots:** the table above is the shot list (23 shots, 120.0 s).
- **Camera:** front-on staging, hard cuts to each speaker.
- **Performance:** kids are loud and flappy. Mannequins are polite and barely move, and never threaten anyone.
- **Safe zones:** story-critical faces and all text sit between 15% and 75% of the height.

## Metadata

- **Title:** The Mannequins Take Turns
- **Caption:** Check your receipt before 9:00. #scarystories #animation #shorts
- **Pinned comment:** What would your receipt say?

## Rebuild

    python voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
