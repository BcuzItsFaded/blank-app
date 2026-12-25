# Episode 4: Substitute Goose

**Logline:** The new substitute teacher is a goose. Otis is the only one rude enough to mention it.

Runtime 2:00, 9:16 animated. 205 spoken words. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:07.4 | A goose in a tie stands in a kiddie pool in front of a blackboard: MISTER HONK. Otis arrives late. | **MISTER HONK:** Honk.<br>**OTIS:** Guys. Our teacher is a goose.<br>**WALT:** And you're late. So who's the problem? | School bell, boing |
| 0:07.4-0:14.8 | Show intro. One kid per bar: GUS has to go, BEA is in charge, WALT loves soup, ROZ ate the rules, OTIS is always right. The ODDSOCK town sign drops in. | **GUS:** Welcome to Oddsock! | Original theme |
| 0:14.8-0:16.9 | Title card on a blackboard: EPISODE 4, SUBSTITUTE GOOSE. The goose pops up. |  | Thud, boing |
| 0:16.9-0:24.8 | Principal Plum presents the new teacher. | **PRINCIPAL PLUM:** Class, this is Mister Honk. He comes highly recommended.<br>**OTIS:** By who?<br>**PRINCIPAL PLUM:** Other geese. | Tune, boing |
| 0:24.8-0:33.0 | Blackboard: 2 + 2 = HONK. 7 x 3 = HONK. BREAD = GOOD. Bea panics. | **MISTER HONK:** Honk.<br>**BEA:** Will this be on the test?<br>**MISTER HONK:** Honk honk.<br>**BEA:** Oh no. He said yes. | Pencil scratches |
| 0:33.0-0:43.4 | Gus wiggles and asks. Blackboard: NO WIGGLING. | **GUS:** Mister Honk, may I go to the bathroom?<br>**MISTER HONK:** Honk.<br>**GUS:** He said, I don't know, can I?<br>**OTIS:** You speak goose?<br>**GUS:** It was this or French. | Tune, boing |
| 0:43.4-0:52.6 | Tests come back. Walt holds up an A+, Bea a B. Gus's paper says PEE. Roz is chewing. | **WALT:** I got an A plus. I just wrote honk.<br>**BEA:** I got a B! I wrote honk in cursive!<br>**ROZ:** I ate mine. | Win jingle, sad trombone |
| 0:52.6-1:01.5 | Otis complains. There is an egg on the principal's desk. It says QUIZ. | **OTIS:** He's a goose! He bit the mailman!<br>**PRINCIPAL PLUM:** He's very passionate.<br>**OTIS:** He laid an egg!<br>**PRINCIPAL PLUM:** We call that a pop quiz. | Clock, boing |
| 1:01.5-1:07.3 | Channel 6 News. Headline: GOOSE WINS AWARD. | **CHIP DUNKLEY:** Breaking news. A goose is teacher of the year. I went to college for nine years. | News jingle |
| 1:07.3-1:17.7 | Parents night. Mr. Dibble asks for advice, gets a honk, and weeps. | **MR. DIBBLE:** My son won't eat vegetables. What do I do?<br>**MISTER HONK:** Honk.<br>**MR. DIBBLE:** You're right. I should call my brother. | Gentle tune |
| 1:17.7-1:30.7 | Otis stands on his chair and points out everything. A gasp. A long silence. They all knew. The goose cries. | **OTIS:** Look at him! Feathers! A beak! He's standing in a pond!<br>**BEA:** Otis. We know.<br>**WALT:** We were being polite.<br>**MISTER HONK:** Honk.<br>**ROZ:** You made a goose cry! | Gasp, clock, sad trombone |
| 1:30.7-1:40.5 | The goose leaves with a suitcase of bread. Otis says sorry. | **OTIS:** Wait! You're the best teacher I ever had!<br>**MISTER HONK:** Honk. Honk honk.<br>**OTIS:** What did he say?<br>**GUS:** He said, you still have homework. | Soft piano |
| 1:40.5-1:44.3 | The goose runs, takes off, and leaves a goose-shaped hole in the wall. | **MISTER HONK:** Honk! | Running feet, crash |
| 1:44.3-1:51.7 | Principal Plum introduces the next teacher: a can of soup in a tie. Otis lets it go. | **PRINCIPAL PLUM:** Class, meet your new teacher.<br>**WALT:** Finally. Someone I can talk to. | Tune |
| 1:51.7-2:00.0 | Gus finally reaches a bathroom. Mister Honk is in the bubble bath. ON-SCREEN: TO BE HONKTINUED. | **GUS:** Finally! A bathroom!<br>**MISTER HONK:** Honk!<br>**GUS:** Sorry, sir! | Squeak, honk, slam, bell |

## Metadata

- **Title:** Our Substitute Teacher Is a Goose
- **Caption:** 2 + 2 = honk. #cartoon #funny #shorts
- **Pinned comment:** What grade would Mister Honk give you?

## Rebuild

    python voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
