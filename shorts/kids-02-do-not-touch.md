# Episode 2: Do Not Touch

**Logline:** A comic so valuable that nobody is allowed to read it goes missing, and Roz is eating lunch on it.

Runtime 2:00, 9:16 animated. 230 spoken words. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:06.9 | Dot's Comics. One comic in a glass case: THE AMAZING MOP. Gus stares at it. | **DOT:** Do not touch it. Do not look at it. Do not think about it.<br>**GUS:** I'm thinking about it!<br>**DOT:** Stop! | Choir, boing |
| 0:06.9-0:13.8 | Show intro, one kid per bar, then the ODDSOCK town sign. | **GUS:** Welcome to Oddsock! | Theme |
| 0:13.8-0:15.6 | Title card. |  | Thud |
| 0:15.6-0:30.4 | Dot explains the rules of the comic. | **WALT:** What's it about?<br>**DOT:** Nobody knows. Reading it would ruin it.<br>**OTIS:** So it's a book nobody can read?<br>**DOT:** Yes. It's my favorite.<br>**WALT:** I only read soup labels.<br>**DOT:** Any good?<br>**WALT:** The ending is salty. | Shop bell |
| 0:30.4-0:42.3 | Each kid as a superhero, in a cape. ON-SCREEN: each hero name. | **BEA:** If I had powers, I'd be The Clipboard!<br>**ROZ:** Snack Attack!<br>**WALT:** I am The Broth.<br>**GUS:** Captain Hold It!<br>**OTIS:** Told You So Boy. Nobody ever calls. | Whoosh, fanfare |
| 0:42.3-0:49.1 | The case is empty. Bea takes over. | **DOT:** My comic! It's gone!<br>**BEA:** Nobody leave! I've always wanted to say that. | Gasp, dun dun dun |
| 0:49.1-1:08.3 | A police line-up: Mister Honk, the crying pizza mascot and Mr. Dibble. | **BEA:** Where were you today?<br>**MISTER HONK:** Honk.<br>**GUS:** He wants a lawyer.<br>**BEA:** And you, pizza?<br>**WALT:** He's always like that.<br>**MR. DIBBLE:** I thought this was the bank.<br>**BEA:** What's in your pocket?<br>**MR. DIBBLE:** Pizza.<br>**BEA:** And the other pocket?<br>**MR. DIBBLE:** Backup pizza. | Detective music |
| 1:08.3-1:14.2 | Headline: COMIC GONE. Chip is weeping. | **CHIP DUNKLEY:** Breaking news. A comic book is missing. Grown men are crying. One of them is me. | News jingle |
| 1:14.2-1:31.6 | Roz is eating a sandwich. Her placemat is the comic. | **OTIS:** Roz. What's under your sandwich?<br>**ROZ:** A placemat.<br>**DOT:** That placemat is worth a million dollars!<br>**ROZ:** Now it has jam.<br>**OTIS:** Didn't you see the signs?<br>**ROZ:** What signs?<br>**DOT:** There were nine signs!<br>**ROZ:** Oh. I ate those. | Splat, sad trombone |
| 1:31.6-1:38.0 | Mr. Dibble and Principal Plum bid with paddles. | **MR. DIBBLE:** The only one with jam? Two million!<br>**PRINCIPAL PLUM:** Three million!<br>**DOT:** Everybody! Get more jam! | Gavel |
| 1:38.0-1:40.4 | Everyone covers everything in jam. ON-SCREEN: JAM! |  | Splats |
| 1:40.4-1:49.8 | Otis finally opens the comic. It is all jam. | **OTIS:** You can read it now. It's all sticky pages and no words.<br>**DOT:** Then it's perfect.<br>**ROZ:** Can I lick it?<br>**DOT:** Fine. One corner. | Choir |
| 1:49.8-2:00.0 | Gus finds the bathroom, behind a velvet rope. The door says NEVER USED. ON-SCREEN: TO BE CONTINUED, DO NOT TOUCH. | **GUS:** Excuse me. Where's the bathroom?<br>**DOT:** Do not touch it. Do not look at it. Do not think about it.<br>**GUS:** I'm thinking about it! | Sad trombone |

## Metadata

- **Title:** Nobody Is Allowed to Read This Comic
- **Caption:** The ending is salty. #cartoon #funny #shorts
- **Pinned comment:** What's your superhero name?

## Rebuild

Run from `kids-02-do-not-touch/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
