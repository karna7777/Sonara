# SONARA

Read [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) and check the working tree before editing. The active project is *Forma*, an instrumental single by Sonara. The earlier film implementation is preserved on the `short-film` branch. Keep that history intact.

## Design

- Make the single, artist and play action clear immediately. Protect the paper background, oversized Newsreader title, Instrument Sans controls and pleated vermilion sculpture.
- Keep one musical subject. Tie animation to the recording or a listener action. Keep Art mode optional, retain native scrolling and let the silent cover stand on its own.
- Preserve the continuous move from the cover through Pulse, Drift and Reprise into the sleeve. Navigation and scrolling control the view. Only explicit audio actions change playback. Retain the playable prints for reduced motion and WebGL fallback.
- Preserve the separately composed portrait layout, room for the moving silhouette, visible controls and dark liner notes. Avoid extra panels and ornamental controls.
- Keep the OpenAI Sound credit, local media, font licenses and project identity accurate. Use verified release links only.

## Engineering

- Use static Astro, strict TypeScript, local CSS and the existing WebGL 2 shaders. Keep release facts in `src/content/release.ts`. Separate transport, rendering and measurement.
- Use a single audio element as the clock. Never autoplay. Keep the waveform, rotation, color cue and capture synchronized across seeking, muting, repeat and pause.
- Regenerate the analysis and waveform together after audio edits. Recheck musical cues, sleeve, metadata and duration.
- Keep native controls without JavaScript, the still without WebGL, reduced motion, touch scrolling and keyboard access. Suspend unnecessary drawing. Never commit credentials, generation state, build output or browser traces.

## Handoff

Run `npm run check`, `npm test` and `npm run test:e2e` for release changes. Inspect actual desktop and phone renders, playback recovery, downloads, Art mode and fallbacks. Update README and creative notes when behavior or attribution changes. Report any unverified paths.
