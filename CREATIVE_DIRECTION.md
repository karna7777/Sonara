# SONARA / Forma

**Sound becomes visual art.** The listener should recognize a single, see its cover and know how to play it in one glance. The reward for staying is a print they can make from their favorite moment.

## The sleeve

Imagine one sheet of pleated vermilion material suspended over warm stock. The grooves recall a record under a light. The open center gives the eye a place to rest. The five ellipses of the Sonara mark repeat the rhythm of the folds.

On wide screens the left edge aligns “New single”, *Forma*, the byline and the circular play control. Leave air between the final letter and the widest moving fold. On portrait screens the artwork comes first and the centered title and waveform sit under it. Keep play within the first viewport even at 320 × 568. The page opens silently and the still is a complete composition.

Let a single soft light rake across the pleats for 1.05 seconds as the title settles. Keep the controls live throughout. Skip the light on deep links, reduced motion and delayed first draws. The first gesture takes precedence. On taller touch screens a brief rotation hint sits above the shadow.

| Role | Direction |
| --- | --- |
| Paper, ink and accent | `#F5F4EF`, `#191918`, `#E73E1E` |
| Title and liner notes | Newsreader, light optical weight, tight tracking. Italic for the byline and second phrase of the liner notes |
| Controls and facts | Instrument Sans with tabular playback time and restrained uppercase labels |
| Art mode | Warm black `#151412`, ivory controls and a brighter progress mark. Keep transport and exit visible |
| Liner notes | The sleeve returns as a square print. A grooved record slips out as the visitor scrolls. The release is digital only |

## Through the cover

The opening composition doubles as the first shot of a continuous camera move. The cover, landscape and sleeve share the same grooves. The listener can go directly to the release details at any time.

| Position | Action |
| --- | --- |
| Opening | Keep the player and artwork immediately available. Scrolling brings the sculpture to the center, unwinds its folds and opens a view through its rim. |
| Pulse · 0:17 | The camera passes through the cover and travels over vermilion fabric. Each attack lights the atmosphere around the sun and then the ridges, from back to front. |
| Drift · 0:52 | The camera turns. An eclipse cools the surface to silver. The strings draw long folds and fine threads of light around the corona. The italic title crosses to the opposite side. |
| Reprise · 1:18 | Amber light returns. The existing shadow takes on grooves, a glossy finish and a rotating label, then slips into its sleeve. |
| Closing print | After the credits, the opening waveform wraps into a ring around the title. The inner edge recalls the first view through the cover. Play from start brings the listener back to the opening note. |

The vertical camera path is native scroll in both directions. The three titles are listening cues. A navigation link changes the view and **Play from** changes the audio time. Underline the scene in view. Name the actual passage in the compact player, including Intro before the first cue. Before playback, scroll position samples the recorded energies between cues, without requesting the MP3. During playback, bass lifts the surface, the middle band bends the crests and treble brings out small reflections and suspended particles. The colors and the eclipse follow scroll position.

Use the same canvas and depth buffer through the transition. The landscape is a perspective grid with more geometry near the camera. The recording supplies a one-dimensional texture along its depth. The vinyl is one HTML element positioned relative to the sleeve, transformed to track the projected sun until it comes to rest. Keep the projected moon and the record aligned until the disc begins its descent. Complete the lateral move before the drop. Reveal the notes only once the computed disc edge clears the text column, in either direction. On phones, center the sun above the chapter name and keep the controls reachable with one hand.

Reduced motion, very short windows and devices without WebGL 2 get a shorter triptych of playable prints. Preserve the current passage through a phone rotation or a motion preference change. Keep the level of detail adaptive during motion. At rest, draw a sharp final frame and sleep.

## The score

The material responds to the finished recording. During the opening the glassy plucks catch small highlights. The low end enters around 0:17 and the folds open. From 0:52 the strings are exposed and the surface cools to pearl silver. At 1:18.56 the first kick brings back the red. At 2:02 the drums fall away. The last notes leave the sculpture in its opening pose.

Each seek should land on the same pose at the same time and rotation. Five cycles of the underlying surface close over 144 seconds. The recorded amplitudes make each pass different. Hand rotation adds an offset to the musical motion. Muting changes the sound level alone.

| Input | Visual response |
| --- | --- |
| Low pass at 125 Hz | Width of the ribbon section |
| 220–1800 Hz | Smoothed angular twist of the section |
| High pass at 4500 Hz | Intensity of highlights across the grooves |
| Time within the string passage | Blend from vermilion to silver and back |
| Drag, arrow keys, reset | Rotate the model about two axes or restore the authored view |

The landscape uses a texture derived from the same measurements. For each tenth of a second, keep the strongest bass, midrange and attack. Calculate attacks from the increase in bass and treble so sustained notes leave room for percussion. Sample past points at increasing delays across the sky and from the horizon to the foreground. Seeking restores the corresponding wave without waiting for a simulation to catch up.

The closing print interpolates six strands between each of the 116 waveform samples. Rasterize once at the display size and rotate the print from the media clock. One turn lasts exactly one song. Keep it stationary for reduced motion.

The listener can stop the track, find a pose on the waveform and save it in Art mode. Render the print from the mesh at 2000 × 2000, with title and timestamp in opposite corners. The player and page controls stay outside the print.

## Release assets

| File under `public/` | Spec and purpose |
| --- | --- |
| `media/forma.mp3` | 2:24, 48 kHz stereo, 320 kbps, OpenAI Sound instrumental with embedded 800 px sleeve |
| `media/forma.bin` | 4,320 interleaved low, middle and high samples at 30 Hz. Three unsigned bytes per frame |
| `images/forma.webp` | 1360 px square transparent render of the initial pose. Used before the shader draws and as the fallback |
| `images/forma-cover.jpg` | 2400 px square download with the printed title, Sonara, SNR — 001 and running time |
| `images/sleeve.webp` | 960 px square sleeve for liner notes and media sessions |
| `images/print-{pulse,drift,reprise}.webp` | Three 720 px square captures of the landscape for the accessible static sequence |
| `images/share.jpg` | 1200 × 630 horizontal composition for link previews |
| `sonara.svg` and `fonts/` | Orbit mark, self-hosted Newsreader and Instrument Sans with licenses |

The full-width waveform uses 116 measured bars from `src/content/wave.json`. Generate both analysis assets together with `tools/analyze.mjs`. The initial print uses phase 2.43, zero turn and energy, and zoom 0.85. A key light from upper left and two narrower reflections describe the ridges in `src/art/ink.frag`.

## Review criteria

- A visitor can play, pause, seek, mute, repeat or download without opening Art mode. About and Credits are native anchors. The compact transport uses the same audio element.
- Scroll through all three shots, then reverse direction. Verify the current time never changes from scrolling and that the record returns to the same position. Test each cue from silence and while playing.
- Try the string break at 1:05 with sound muted and on. The print should match. Check the frame export after rotation and the return to vermilion at 1:19.
- Inspect the title gap, waveform, thumb reach and dark controls on a short phone, tablet, laptop and landscape phone. Rotate the device during playback.
- Respect reduced motion. Stop GPU work outside the visible area and reduce drawing resolution on slow devices. Preserve the artwork, native player and download paths if scripts or WebGL are unavailable.
- Share the current page and provide the actual files. Add external listening services only after real release URLs exist.
