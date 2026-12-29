# SONARA

![Sonara — a solitary figure facing the listening station at dawn](public/images/sonara.jpg)

**A psychological science-fiction short film concept.** A listening station receives a memory nine seconds before it happens.

Built for **The Moon Devs Vibe Coder Intern** UI/UX Design Experience challenge, Option 1 · Release Page. The available release is an original 27-second concept trailer. The full film, premiere date and production credits are fictional.

[Trailer MP4](public/media/sonara.mp4) · [Film poster](public/media/sonara-poster.jpg) · [Creative blueprint](CREATIVE_DIRECTION.md)

## Run locally

Use Node.js 24 LTS and npm. All runtime media and fonts ship in the repository. No API keys, database or media generation step are required.

```sh
git clone https://github.com/karna7777/Sonara.git
cd Sonara
npm ci
npm run dev
```

Open [localhost:4321](http://localhost:4321). The header links directly to the film, trailer and credits. **Watch trailer** starts playback in one gesture. A shared `#trailer` link opens silently.

## What to try

1. Turn on **Sound** with the waveform in the header. Listen for the relay as the ninth signal arrives. The trailer takes over the audio when played.
2. Scroll to the wet glass. Watch the red beacon at **04:17:09**, then scroll back a few pixels. The contact cut and clock share one scroll position, so the sequence works in either direction.
3. Play the trailer. The handprint appears at second 9 and the hand at second 18. The same nine seconds pass at your own pace on the page.
4. Try reduced motion. The sequence becomes a pair of captioned photographs. The release links, transcript and native player also work with JavaScript disabled.

## Design and engineering

The opening, handprint and last frame share one red point of light. The artwork has separate wide, square and portrait compositions so the title and the lone figure can keep their space. Large Newsreader lettering, Instrument Sans labels and a small amount of monospace type carry the visual hierarchy.

Astro builds a static HTML document. CSS handles composition and sticky framing. TypeScript maps native scroll position to the camera push, signal, clock and contact cut. It schedules work on demand via animation frames. There is no client framework or WebGL requirement.

| Location | Responsibility |
| --- | --- |
| [src/content/film.ts](src/content/film.ts) | Release metadata, media paths and fictional billing |
| [src/components/chapters](src/components/chapters) | Seven chapters from the coast to the final transmission |
| [src/scripts/progress.ts](src/scripts/progress.ts) and [sequence.ts](src/scripts/sequence.ts) | Reversible timing, layout measurement and motion preferences |
| [src/scripts/player.ts](src/scripts/player.ts) | Playback, captions, seeking, volume, fullscreen and opt-in sound |
| [src/styles](src/styles) | Design tokens, type, art direction and responsive layouts |
| [public/media](public/media) | H.264/AAC trailer, WebVTT captions, poster and sound cues |

## Verification

```sh
npm run check
npm test
npx playwright install chromium webkit
npm run test:e2e
```

The unit tests cover the exact contact threshold and reverse traversal. The browser suite builds the production site, starts a temporary preview and exercises desktop Chromium and a phone viewport in WebKit. It checks navigation, silent entry, reflow, playback, captions, keyboard operation, reduced motion, poster download, sharing fallback and the no-script path. Fullscreen and the volume slider are tested on desktop. Mobile platforms may provide their own fullscreen and volume controls.

For an interactive production preview run `npm run build` followed by `npm run preview`. To host the build, publish **dist/** at the origin root on a static host that supports MP4 byte-range requests and WebVTT. Set Astro’s `site` in [astro.config.mjs](astro.config.mjs) to the public origin for absolute social preview metadata.

## Media and attribution

- **Artwork** · Original AI-assisted stills created for SONARA with OpenAI ImageGen. The coast, observation room, Ira portrait, hand and matching print are fictional. WebP encodes keep the three cover variants under 210 KB each.
- **Motion and sound** · The 24 fps teaser was edited from those stills with original typography, an audio-derived waveform and timed camera moves using Canvas and FFmpeg. Original ambience and effects were created with OpenAI Sound. The coastal loop is crossfaded, and the relay and contact cues are short edits from the trailer mix. No third-party film clips or commercial recordings are included.
- **Typography** · Self-hosted Latin subsets via Fontsource. [Newsreader](public/fonts/newsreader-LICENSE.txt) and [Instrument Sans](public/fonts/instrument-sans-LICENSE.txt) are distributed under the SIL Open Font License.
- **Graphics** · The orbital mark, navigation icons, waveform and time scale are original SVG and CSS work.

The Moon Devs is named solely to identify the hiring challenge. No production affiliation or distribution agreement is implied.
