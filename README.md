# SONARA · Forma

![Forma by Sonara, a vermilion sculpture folded like a pleated ribbon](public/images/share.jpg)

**A one-page release for a 2:24 instrumental single.** Play *Forma* and its cover starts to move. Scroll through the opening in the sculpture and its grooves become a landscape. The sun crosses the frame, slips into eclipse and turns into a record that settles behind the sleeve. At the end the waveform curls back on itself, framing an invitation to play again.

Built for The Moon Devs’ Vibe Coder Intern UI/UX Design Experience challenge, **Option 1 · Release Page**. Sonara is the artist identity created for this project. The earlier film concept lives on the [short-film branch](https://github.com/karna7777/Sonara/tree/short-film).

[Single · MP3](public/media/forma.mp3) · [Cover · 2400 × 2400 JPG](public/images/forma-cover.jpg) · [Art direction and asset notes](CREATIVE_DIRECTION.md)

| Pulse · 0:17 | Drift · 0:52 | Reprise · 1:18 |
| --- | --- | --- |
| ![Vermilion waves under a low sun](public/images/print-pulse.webp) | ![Silver ripples under an eclipse](public/images/print-drift.webp) | ![A record in place of the sun](public/images/print-reprise.webp) |

## Run it

Use Node.js 24 and npm. The release is self-contained. No accounts, API keys or asset generation steps are required.

```sh
git clone https://github.com/karna7777/Sonara.git
cd Sonara
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). For a production preview, run `npm run build` followed by `npm run preview`. Serve the resulting `dist/` at the root of a static host with byte-range support for seeking. Set Astro’s `site` to the real origin when publishing for absolute social image URLs.

## A listening guide

The cover is ready to use on the first frame. A brief light passes across the pleats on a fresh visit. Scrolling, turning the sculpture or starting the music takes over immediately. Deep links, reduced motion and slow starts skip the lighting cue.

1. Press **Play**. Bass opens the folds, the middle frequencies twist the ribbon, and the plucked high notes sharpen the highlights. Try muting the player while the track runs.
2. Scroll slowly or choose **Explore the sound**. Select **Pulse**, **Drift** or **Reprise** to move the camera. Use **Play from** on the scene itself to hear that passage. The underline tracks the view. The compact player names the passage you’re hearing. Browsing leaves playback alone.
3. Try going backwards from the sleeve. The record lifts out of the jacket and returns to the sky. Use **About** or **Credits** to skip the whole sequence.
4. Open **Art mode** and drag the form. Seek to **0:52** for the strings, then **1:18** to catch the return of the beat. **Save frame** renders a 2000 × 2000 PNG with the playback time.
5. A compact player keeps the same track in reach while you read the notes. Download the music or sleeve from **About**. **Share** copies the page address or opens device sharing when available.
6. At the foot of the page, **Play from start** brings the original cover back and restarts the single. **Back to top** makes the same trip without touching the music.

Use Space to play or pause from the page. Focus the waveform and press Left or Right to skip five seconds. Focus the sculpture to turn with the arrow keys and reset with Home. Escape exits Art mode or closes sharing. On devices that reserve volume for physical controls, use the device buttons and the player’s mute switch.

## Three movements

| View | Listen for | Watch for |
| --- | --- | --- |
| Pulse | The kick entering at 0:17 | The leading edges of bass notes and plucks send rings out from the sun. The light reaches the near folds last. |
| Drift | Strings exposed at 0:52 | The cloth lengthens into silver folds. Layers of fine light around the shadow bend with the strings. |
| Reprise | Percussion returning just after 1:18 | Grooves appear on the eclipsing disc as the landscape curves. The label turns once every eight seconds of playback. |

The camera moves on native scroll. Each scene can respond to any part of the recording, so you can try the same passage in different light. Before you play, the scroll position samples the score silently.

## How it works

Astro builds a static page. Strict TypeScript enhances the native audio element. CSS handles the responsive layout and the vinyl sleeve reveal. WebGL 2 generates the sculpture directly from vertex and instance indices, with no model downloads or animation library.

| Source | Responsibility |
| --- | --- |
| [Release](src/content/release.ts) and [components](src/components) | Metadata, cover, player, liner notes, credits and sharing |
| [Player](src/scripts/player.ts) | Playback state, seek before play, mute, gain, repeat, media metadata, errors and compact controls |
| [Analysis](tools/analyze.mjs) and [timing](src/scripts/media.ts) | Waveform and three frequency bands sampled from the finished MP3 at 30 Hz |
| [Shaders](src/art) and [artwork](src/scripts/artwork.ts) | Geometry, material, playback synchronization, drag, keyboard rotation and frame capture |
| [Camera](src/scripts/performance.ts) and [landscape](src/art/performance) | Native scroll position, aperture, sky, displaced surface, particles and the handoff to the illustrated record |
| [Closing print](src/scripts/coda.ts) | Canvas 2D engraving of the measured waveform, one revolution over the full recording |
| [Styles](src/styles) | Paper and ink palette, typography, desktop and mobile layouts |

The visualization reads the media clock and interpolates the stored frequency measurements. It stays synchronized after a seek and works muted. The page never needs microphone access. The recording loads on explicit play or seek. Before playback, each movement link previews the same terrain and lighting as its musical cue. The fabric, corona and particles complete whole cycles over the track, so repeat brings them back into phase.

The shaders calculate position and slope together. While the camera travels through the cover, the landscape renders only within the opening’s bounds. Drawing resolution adapts to frame times, then returns to full detail at rest. The rendering loop sleeps while paused and idle, offscreen, or in a background tab.

Reduced motion and browsers without WebGL 2 get three playable prints in place of the camera travel. They use the same controls and music cues. Reduced motion holds the opening pose and allows deliberate rotation. Without WebGL 2, the rendered cover retains the color cue and Art mode offers the original sleeve download. Without JavaScript, native audio controls and both download links remain.

## Verification

```sh
npm run check
npm test
npx playwright install chromium webkit
npm run test:e2e
```

The browser suite builds the site, starts an isolated preview on port 4339 and tests Chromium and mobile WebKit. It covers real audio playback, seeking, loop and replay, interrupted loading, keyboard controls, artwork export where supported, reflow, timed music cues, reverse travel, sleeve clearance, touch targets, replay from the closing print, sharing, downloads and fallbacks. It also checks the canvas edges, scene position and footer during viewport changes, and switches motion preferences mid-session.

To regenerate the waveform and the small analysis file after changing the recording, install FFmpeg and run `node tools/analyze.mjs`. The optional `FFMPEG` environment variable selects the executable. Review the color cue in [media.ts](src/scripts/media.ts) against the new arrangement.

## Credits and media

- **Music** · *Forma* was generated with OpenAI Sound for this project. The local release is a 320 kbps stereo MP3 with embedded cover artwork. The single is distributed directly from the page.
- **Design and development** · Supreet, with Codex.
- **Artwork** · Original procedural geometry and lighting, custom SVG mark and icons, and a CSS vinyl illustration. The cover, still and social image use the same sculpture. The three fallback prints are captures of the custom WebGL landscape. The record sleeve is an illustration of a digital release.
- **Typography** · Self-hosted Fontsource subsets of [Newsreader](public/fonts/newsreader-LICENSE.txt) and [Instrument Sans](public/fonts/instrument-sans-LICENSE.txt), both under the SIL Open Font License.
