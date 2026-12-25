# Episode 4: Substitute Goose

**Logline:** A goose walks into class, and it would be rude to say so.

Runtime 2:00, 9:16 animated. 174 spoken words. No intro, no theme, no music. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:03.9 | Five kids at their desks, waiting. | **BEA:** The substitute's late. | Room hum |
| 0:03.9-0:20.2 | A goose in a tie waddles to the board. Nobody says anything for a while. | **GOOSE:** Honk.<br>**OTIS:** That's a goose.<br>**BEA:** Otis! You can't just say that.<br>**OTIS:** Why not?<br>**BEA:** What if he's the substitute?<br>**WALT:** Geese don't wear ties, Otis. | Waddling, clock |
| 0:20.2-0:37.1 | Principal Plum negotiates his pay. | **PRINCIPAL PLUM:** There you are. I've been calling you all morning.<br>**GOOSE:** Honk.<br>**PRINCIPAL PLUM:** That's more than we agreed on.<br>**GOOSE:** Honk.<br>**PRINCIPAL PLUM:** Fine. And dental.<br>**OTIS:** He doesn't have teeth!<br>**PRINCIPAL PLUM:** That is between him and his dentist. | Footsteps |
| 0:37.1-0:57.0 | Bea takes notes. Otis objects. The board now says OTIS STAYS AFTER SCHOOL. | **BEA:** So, what are we learning today?<br>**GOOSE:** Honk.<br>**BEA:** Is that going to be on the test?<br>**GOOSE:** Honk.<br>**BEA:** It's on the test.<br>**OTIS:** This is crazy! He can't teach us! He's a bird!<br>**GOOSE:** Honk.<br>**WALT:** Oh. You got detention. | Chalk |
| 0:57.0-1:17.0 | Just Otis and the goose. The clock ticks. Otis finally has a listener. | **OTIS:** I know you're a goose.<br>**OTIS:** Nobody ever listens to me. I'm always right, and nobody cares.<br>**GOOSE:** Honk.<br>**OTIS:** Wow.<br>**OTIS:** I never thought of it like that. | Clock |
| 1:17.0-1:18.3 | Black screen. ON-SCREEN: THE NEXT MORNING. |  | Thud |
| 1:18.3-1:37.4 | The real substitute arrives. Otis is wearing a tie like the goose's. | **REAL SUBSTITUTE:** Hi! Sorry I'm late. I'm the substitute.<br>**OTIS:** We already have one.<br>**REAL SUBSTITUTE:** That's a goose.<br>**OTIS:** You can't just say that.<br>**REAL SUBSTITUTE:** But he's a goose.<br>**OTIS:** He has a name.<br>**REAL SUBSTITUTE:** What is it?<br>**OTIS:** Goose. | Footsteps |
| 1:37.4-1:44.9 | Principal Plum takes a side. | **PRINCIPAL PLUM:** Is there a problem?<br>**REAL SUBSTITUTE:** There's a goose teaching this class!<br>**PRINCIPAL PLUM:** And you're a day late. | Room hum |
| 1:44.9-1:48.7 | The goose flies away over the town with his briefcase. |  | Wings, wind |
| 1:48.7-2:00.0 | One feather on the floor. The class keeps waiting. | **REAL SUBSTITUTE:** So, can I have the job?<br>**OTIS:** He's coming back.<br>**WALT:** He has dental. | Clock |

## Metadata

- **Title:** Our Substitute Teacher Is a Goose
- **Caption:** He has dental. #cartoon #funny #shorts
- **Pinned comment:** Would you say something?

## Rebuild

Run from `kids-04-substitute-goose/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
