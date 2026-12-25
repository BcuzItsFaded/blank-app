# Episode 2: Do Not Touch

**Logline:** Gus ruins the rarest comic in the world, and the repair makes it worth a house.

Runtime 2:00, 9:16 animated. 195 spoken words. No intro, no theme, no music. For kids.

## Timed script

| Time | Visual | Dialogue | SFX |
|---|---|---|---|
| 0:00.0-0:13.0 | Dot's Comics. SOUP MAN #1 on a stand. Gus's hand is already on it. Dot's sleeping bag is on the floor. | **DOT:** This is the rarest comic in the world.<br>**DOT:** I sold my house to buy it.<br>**OTIS:** Where do you live now?<br>**DOT:** Here.<br>**DOT:** I'm going to lunch. Don't touch it. | Shop hum, door bell |
| 0:13.0-0:21.2 | Dot has left. Nobody moves. | **GUS:** I'm touching it.<br>**OTIS:** Since when?<br>**GUS:** Since we got here. | Clock |
| 0:21.2-0:42.4 | The cover is covered in jam. Bea wipes it. Now Soup Man has no face. | **WALT:** There's jam on it.<br>**BEA:** It's fine. We just wipe it off.<br>**BEA:** It's fine. That was only his face.<br>**OTIS:** His face came off?<br>**BEA:** We'll draw him a new one. Who can draw?<br>**ROZ:** I can draw a horse.<br>**BEA:** He's not a horse.<br>**ROZ:** He is now. | Splat, wiping |
| 0:42.4-0:52.3 | Held shot of the new cover: a brown lump with legs. | **OTIS:** That's a potato.<br>**ROZ:** He's sitting down.<br>**BEA:** Okay. Nobody say anything. | Clock |
| 0:52.3-1:17.3 | Dot comes back and looks at it for a very long time. Then she hugs it. | **DOT:** I'm back!<br>**GUS:** It was jam!<br>**BEA:** He means hello.<br>**DOT:** Why is he a horse?<br>**BEA:** He was always a horse.<br>**DOT:** No, he wasn't.<br>**WALT:** Maybe you've changed.<br>**DOT:** I have been really tired.<br>**DOT:** Look at him. He's so brave.<br>**ROZ:** He's sitting down. | Door bell, clock |
| 1:17.3-1:30.4 | Mr. Dibble offers his house. Dot leaves at top speed. | **MR. DIBBLE:** How much for the horse?<br>**DOT:** He's not for sale.<br>**MR. DIBBLE:** I'll give you my house.<br>**DOT:** How many bathrooms?<br>**MR. DIBBLE:** Two.<br>**DOT:** He's all yours. | Fast footsteps |
| 1:30.4-1:39.0 | Mr. Dibble rocks the comic like a baby. The kids whisper. | **OTIS:** We have to tell him.<br>**BEA:** Tell him what?<br>**OTIS:** That it's a potato.<br>**WALT:** He's happy, Otis. | Shop hum |
| 1:39.0-1:40.4 | Black screen. ON-SCREEN: ONE WEEK LATER. |  | Thud |
| 1:40.4-1:54.3 | The first scene again, shot for shot, with Mr. Dibble in Dot's place. | **MR. DIBBLE:** This is the rarest comic in the world.<br>**MR. DIBBLE:** I gave up my house for it.<br>**OTIS:** Where do you live now?<br>**MR. DIBBLE:** Here.<br>**MR. DIBBLE:** I'm going to lunch. Don't touch it. | Shop hum, door bell |
| 1:54.3-2:00.0 | Nobody moves. Gus has his hand on it. | **GUS:** I'm touching it. | Clock |

## Metadata

- **Title:** He Touched the Rarest Comic in the World
- **Caption:** He's sitting down. #cartoon #funny #shorts
- **Pinned comment:** Horse or potato?

## Rebuild

Run from `kids-02-do-not-touch/`:

    python ../kids-shared/voices.py <kokoro_model_dir> <voice_dir>
    python audio.py <voice_dir> <work_dir>
    node render.js <work_dir>/timeline.json <frames_dir>
    ffmpeg -framerate 12 -i <frames_dir>/f%04d.png -i <work_dir>/mix.wav -vf fps=24 -c:v libx264 -pix_fmt yuv420p -c:a aac out.mp4
