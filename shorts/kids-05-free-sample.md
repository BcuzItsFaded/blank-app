# Episode 5: Free Sample

**Logline:** Roz eats one of every sample in the supermarket and legally becomes a restaurant.

Runtime 2:00, 9:16 animated. 216 spoken words. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:08.6 | The supermarket sample stand: FREE SAMPLES, 1 PER CUSTOMER. Roz comes back in a mustache. | **STAN:** One sample per customer!<br>**ROZ:** I'm a different customer.<br>**OTIS:** That's Roz in a mustache.<br>**STAN:** Welcome, sir! | Shop music, munching, boing |
| 0:08.6-0:15.0 | Show intro, one kid per bar, then the ODDSOCK town sign. | **GUS:** Welcome to Oddsock! | Theme |
| 0:15.0-0:16.7 | Title card with a giant cheese cube. |  | Thud |
| 0:16.7-0:28.8 | Aisle 1: BEGINNINGS. Bea has a list. Gus needs directions. | **BEA:** I made a list. Milk. Bread. Order.<br>**OTIS:** Order isn't food.<br>**BEA:** It is at my house.<br>**GUS:** Where's the bathroom?<br>**STAN:** Past aisle nine. Left at the cheese. Then ask again. | Scanner beeps |
| 0:28.8-0:32.7 | Aisle 7. A mountain of soup cans in golden light. Walt weeps with joy. | **WALT:** Go on without me. | Choir |
| 0:32.7-0:44.2 | Roz returns as a grandma, a businessman and a lamp. Stan believes all three. The plate gets emptier. | **ROZ:** One for Grandma, please.<br>**STAN:** Of course, ma'am!<br>**ROZ:** One for my business.<br>**STAN:** Right away, boss!<br>**ROZ:** I'm a lamp.<br>**STAN:** Lamps eat free! | Whooshes, scanner beeps |
| 0:44.2-0:50.1 | Aisle 212: SAND. Gus is lost. Mister Honk rolls by in a shopping cart. | **GUS:** Is this still the store?<br>**MISTER HONK:** Honk.<br>**GUS:** He says, four more days. | Wind, squeaky wheel |
| 0:50.1-0:55.4 | Every shelf in the store is empty. Four mops are left behind Roz. | **OTIS:** Roz! You ate one of everything!<br>**ROZ:** Not the mops. I'm saving those. | Dun dun dun |
| 0:55.4-1:10.7 | Inspector Crumb arrives and hangs an OPEN sign on Roz. | **INSPECTOR CRUMB:** Nobody move! Food inspector!<br>**BEA:** Finally. A professional.<br>**INSPECTOR CRUMB:** This child contains nine hundred snacks. By law, she is a restaurant.<br>**ROZ:** I'd like to thank my mouth.<br>**WALT:** Do you have soup?<br>**ROZ:** Somewhere. | Stamp, win jingle |
| 1:10.7-1:18.0 | Headline: NEW RESTAURANT. | **CHIP DUNKLEY:** Breaking news. A new restaurant is open. It is eight years old.<br>**CHIP DUNKLEY:** I waited two hours. It waved at me. | News jingle |
| 1:18.0-1:27.6 | CHEZ ROZ, with an awning. Bea runs the door. There is a queue. | **BEA:** Name?<br>**MISTER HONK:** Honk.<br>**BEA:** Honk, party of one.<br>**MR. DIBBLE:** What's good here?<br>**ROZ:** Nothing. I ate it.<br>**MR. DIBBLE:** I'll have that! | Shop music, bell |
| 1:27.6-1:38.8 | Principal Plum and Mr. Dibble review the restaurant. Roz gives a high five. Five stars appear. | **OTIS:** There's no food! She ate it all!<br>**PRINCIPAL PLUM:** It's very exclusive.<br>**ROZ:** Does anybody want a high five?<br>**PRINCIPAL PLUM:** Five stars.<br>**MR. DIBBLE:** Can I get one to go? | Slap, five notes |
| 1:38.8-1:43.7 | Roz's stomach rumbles. The sign flips to CLOSED. | **ROZ:** I'm hungry.<br>**INSPECTOR CRUMB:** A hungry restaurant? You're closed! | Rumble, stamp |
| 1:43.7-1:48.1 | Back at the sample stand, in the mustache, with the CLOSED sign still on. | **ROZ:** One sample, please.<br>**STAN:** Welcome back, sir! | Shop music |
| 1:48.1-1:60.0 | Gus finally finds the bathroom. A stand in front of it: BATHROOM, 1 PER CUSTOMER. Gus tries the mustache. ON-SCREEN: TO BE CONTINUED, WHILE SUPPLIES LAST. | **GUS:** The bathroom! I made it!<br>**STAN:** One per customer. The goose just went.<br>**MISTER HONK:** Honk.<br>**GUS:** I'm a different customer.<br>**STAN:** Nice try, Gus. | Sad trombone |

## Metadata

- **Title:** She Ate So Many Free Samples She Became a Restaurant
- **Caption:** Lamps eat free. #cartoon #funny #shorts
- **Pinned comment:** What disguise would you use?

## Rebuild

Run from `kids-05-free-sample/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
