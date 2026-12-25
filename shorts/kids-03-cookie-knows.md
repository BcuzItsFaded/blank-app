# Episode 3: The Cookie Knows

**Logline:** A fortune cookie warns Bea about a big mistake, so she refuses to do anything at all.

Runtime 2:00, 9:16 animated. 174 spoken words. No intro, no theme, no music. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:12.7 | Golden Noodle. ON-SCREEN note: YOU ARE ABOUT TO MAKE A BIG MISTAKE. | **BEA:** It says, you are about to make a big mistake.<br>**OTIS:** It's just a cookie, Bea.<br>**BEA:** I don't make mistakes.<br>**WALT:** Not yet. | Cookie crack |
| 0:12.7-0:22.7 | Mr. Dibble, alone at the next table, reads his. He thinks. He gets up and leaves. | **MR. DIBBLE:** Mine says, you're doing great. Go for it.<br>**MR. DIBBLE:** Okay. | Cookie crack, footsteps |
| 0:22.7-0:48.0 | Mrs. Lin waits. Bea studies the question from every side. | **MRS. LIN:** Do you kids want dessert?<br>**BEA:** What happens if I say yes?<br>**MRS. LIN:** You get dessert.<br>**BEA:** And then what?<br>**MRS. LIN:** Then you eat it.<br>**OTIS:** Bea, let's just go home.<br>**BEA:** What if going home is the mistake?<br>**ROZ:** What if staying is the mistake?<br>**BEA:** Why would you say that? | Restaurant hum |
| 0:48.0-0:49.6 | Black screen. ON-SCREEN: FOUR HOURS LATER. |  | Thud |
| 0:49.6-1:10.8 | Lights down, cookies everywhere, Walt and Gus asleep. ON-SCREEN note: GO HOME, BEA. | **MRS. LIN:** Kids, we're closing.<br>**BEA:** One more cookie.<br>**BEA:** It says, go home, Bea.<br>**OTIS:** How does it know your name?<br>**ROZ:** Ask it if I'm pretty.<br>**GUS:** It says, please stop talking to the cookies. | Cookie cracks |
| 1:10.8-1:31.5 | Mei, nine, is typing fortunes at a small desk. Far away, a tuba. | **MEI:** Hi.<br>**OTIS:** You write these?<br>**MEI:** I'm nine. I'm not allowed to use the stove.<br>**BEA:** So what's my big mistake?<br>**MEI:** Oh. That one wasn't for you. It was for the man behind you.<br>**OTIS:** The man who said, go for it?<br>**MEI:** Uh oh. | Typing, distant tuba |
| 1:31.5-1:48.7 | Snowy street. Mr. Dibble plays his song. The kids watch. It does not end. | **MR. DIBBLE:** I quit my job and bought a tuba!<br>**BEA:** So it wasn't me. I've still never made a mistake.<br>**MR. DIBBLE:** This is my song. | A very bad tuba |
| 1:48.7-2:00.0 | Mr. Dibble opens one more cookie. | **MR. DIBBLE:** It says, please stop.<br>**MR. DIBBLE:** How does it know? | Wind |

## Metadata

- **Title:** The Cookie Said She Was About to Make a Big Mistake
- **Caption:** Never go for it. #cartoon #funny #shorts
- **Pinned comment:** What would your cookie say?

## Rebuild

Run from `kids-03-cookie-knows/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
