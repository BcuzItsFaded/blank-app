# Episode 3: The Cookie Knows

**Logline:** The fortune cookies at Golden Noodle know the kids a little too well.

Runtime 2:00, 9:16 animated. 206 spoken words. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:07.1 | Golden Noodle restaurant. Five kids, five fortune cookies. Gus reads his. | **GUS:** It says, you will need the bathroom.<br>**GUS:** How does it know?<br>**WALT:** Everyone knows, Gus. | Crack, boing |
| 0:07.1-0:14.2 | Show intro, one kid per bar, then the ODDSOCK town sign. | **GUS:** Welcome to Oddsock! | Theme |
| 0:14.2-0:16.2 | Title card with a giant cookie. |  | Thud |
| 0:16.2-0:29.1 | Mrs. Lin takes the order. Bea unrolls a very long plan. | **MRS. LIN:** Welcome to Golden Noodle! What can I get you?<br>**BEA:** I made a chart.<br>**OTIS:** It's a menu, Bea.<br>**BEA:** It's a dinner strategy.<br>**WALT:** Soup, please.<br>**MRS. LIN:** We have nine kinds. | Door chime |
| 0:29.1-0:34.1 | Nine bowls of soup land in front of Walt, one by one, in heavenly light. ON-SCREEN: 1 to 9. | **WALT:** I live here now. | Notes going up, choir |
| 0:34.1-0:44.1 | Roz is chewing something. | **ROZ:** I ate the chopsticks.<br>**MRS. LIN:** That's okay. Most people start with the food.<br>**ROZ:** Can I eat the table?<br>**MRS. LIN:** The table is extra. | Crunch |
| 0:44.1-0:53.9 | They open the cookies. | **BEA:** It says, you are not in charge of dinner.<br>**ROZ:** Mine was crunchy.<br>**OTIS:** You ate the paper!<br>**ROZ:** Now I'm full of wisdom. | Cracks |
| 0:53.9-1:00.5 | Otis does not believe in cookies. The cookie knew he would say that. Silence. | **OTIS:** Guys, cookies can't see the future.<br>**WALT:** Mine says, Otis will say that. | Clock, boing |
| 1:00.5-1:06.0 | Headline: COOKIES KNOW. | **CHIP DUNKLEY:** Breaking news. My cookie was empty. I have never felt so understood. | News jingle |
| 1:06.0-1:15.1 | The whole town is outside reading fortunes in the snow. | **MR. DIBBLE:** It says, call your brother!<br>**GUS'S MOM:** Mine says, the floor was never lava!<br>**PRINCIPAL PLUM:** Mine says, hire fewer geese.<br>**MISTER HONK:** Honk! | Fast music |
| 1:15.1-1:25.0 | Otis asks who writes them. | **OTIS:** Who writes these?<br>**MRS. LIN:** Not me. Fortune cookies aren't even from China. They're from California.<br>**WALT:** California knows my name? | Tune |
| 1:25.0-1:39.1 | The kitchen. A girl at a typewriter beside a mountain of cookies. | **MEI:** Hi. I'm Mei. I write them.<br>**OTIS:** How do you know all about us?<br>**MEI:** You're very loud.<br>**GUS:** Are you a wizard?<br>**MEI:** I'm nine.<br>**BEA:** Do you need a manager?<br>**MEI:** I need a nap. | Typing, choir |
| 1:39.1-1:47.4 | Mei gives Otis his own cookie. He tears up. ON-SCREEN: SOMEBODY FINALLY LISTENED. | **MEI:** This one's for you.<br>**OTIS:** It says, somebody finally listened.<br>**MEI:** Sorry, what? | Soft piano, sad trombone |
| 1:47.4-2:00.0 | Gus waits outside the bathroom, opening cookies. The pile grows. Mister Honk is in the bath. ON-SCREEN: TO BE CONTINUED, THE COOKIE SAID SO. | **GUS:** It says, not yet.<br>**GUS:** It says, nope.<br>**MISTER HONK:** Honk.<br>**GUS:** What did yours say?<br>**MISTER HONK:** Honk.<br>**GUS:** Lucky. | Cracks, sad trombone |

## Metadata

- **Title:** These Fortune Cookies Know Too Much
- **Caption:** It says, call your brother. #cartoon #funny #shorts
- **Pinned comment:** What would your cookie say?

## Rebuild

Run from `kids-03-cookie-knows/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
