# Episode 5: Free Sample

**Logline:** Roz wears a fake mustache to get more free cheese, and the lonely man at the stand decides she is his best friend.

Runtime 2:00, 9:16 animated. 257 spoken words. No intro, no theme, no music. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:16.2 | Close on Roz, chewing. She has never been so happy. The sample stand: FREE CHEESE, 1 PER CUSTOMER. | **ROZ:** That is the best cheese I've ever had in my life.<br>**OTIS:** You're eight.<br>**ROZ:** It's been a long eight years, Otis.<br>**ROZ:** Can I have another one?<br>**STAN:** Sorry, kid. One per customer.<br>**ROZ:** What if I cry?<br>**STAN:** People cry here all the time. | Chewing |
| 0:16.2-0:32.3 | Roz walks up in a fake mustache. Stan stares. The mustache slips. The other kids watch from the next aisle. | **ROZ:** Hello. I am a man.<br>**STAN:** What do you do for work?<br>**ROZ:** Taxes.<br>**STAN:** What kind?<br>**ROZ:** The big ones.<br>**STAN:** Rough year for the big ones.<br>**ROZ:** Tell me about it.<br>**OTIS:** There is no way. | Footsteps |
| 0:32.3-0:39.4 | She needs a name. She looks up. The sign says GARLIC BREAD. | **STAN:** You got a name, buddy?<br>**ROZ:** Gary.<br>**STAN:** Gary what?<br>**ROZ:** Gary Bread. | Store hum |
| 0:39.4-0:52.1 | Stan opens up and starts to cry. Roz is only looking at the cheese. | **STAN:** You look like a guy with a boat.<br>**ROZ:** I have so many boats.<br>**STAN:** Gary, do you ever feel like you gave your whole life to cheese?<br>**ROZ:** I would love that.<br>**STAN:** You want a job? | Chewing |
| 0:52.1-0:53.3 | Black screen. ON-SCREEN: THREE HOURS LATER. |  | Thud |
| 0:53.3-1:06.4 | Roz is behind the stand in a tie and a GARY name tag. Otis, Bea and Walt have come to get her. | **BEA:** Roz, we have to go home.<br>**ROZ:** I can't. I'm closing tonight.<br>**OTIS:** You're eight!<br>**ROZ:** I have a mortgage, Otis!<br>**OTIS:** What's a mortgage?<br>**ROZ:** I don't know! A man made me sign it!<br>**WALT:** Let him go. He's got a family now. | Store hum |
| 1:06.4-1:19.7 | Otis asks for cheese. Slow push in on Roz as she hears herself. | **OTIS:** Fine. Can I at least have some cheese?<br>**ROZ:** One per customer.<br>**OTIS:** I'm your best friend!<br>**ROZ:** If I do it for you, I have to do it for everybody.<br>**ROZ:** Oh no. I'm Gary. | Silence |
| 1:19.7-1:35.9 | Stan runs in, thrilled. Roz peels the mustache off. Nobody speaks for a long time. | **STAN:** Gary! My wife is so excited to see the boats!<br>**ROZ:** Stan. I'm not a man. I'm a little girl.<br>**STAN:** So, there's no boats.<br>**ROZ:** There's no boats.<br>**STAN:** I told everybody about the boats. | Mustache rip, ticking |
| 1:35.9-1:49.0 | One long, still shot. Roz and Stan sit on milk crates and eat the cheese. | **STAN:** I gave you the good parking spot.<br>**ROZ:** I know. I can't drive.<br>**ROZ:** This cheese isn't even that good.<br>**STAN:** No. It's really not. | Chewing |
| 1:49.0-2:00.0 | Gus walks up in the same mustache. Stan's face slowly lights up. | **GUS:** Hello. I am also a man.<br>**STAN:** Do you like boats?<br>**GUS:** I need the bathroom.<br>**STAN:** I hear you, brother. | Footsteps |

## Metadata

- **Title:** She Wore a Fake Mustache for Free Cheese and Got a Job
- **Caption:** His name is Gary Bread. #cartoon #funny #shorts
- **Pinned comment:** Do you like boats?

## Rebuild

Run from `kids-05-free-sample/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
