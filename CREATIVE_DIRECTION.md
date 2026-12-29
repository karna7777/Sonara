# SONARA

**The future remembers what we forget.**

Stage 1 · Creative direction for The Moon Devs release page challenge · For review

## The shot to build the site around

We open on a listening dish at sea. A red lamp burns at the end of a long concrete causeway. As the signal comes in, the dish slips out of focus. We discover that the entire landscape has been seen through a cold window.

**A handprint clears in the condensation. The hand that makes it arrives nine seconds later.**

For an instant the palm covers the lamp. Scroll back a fraction and the hand is gone, the print still there. At the end of the page we return to the window. The lamp is visible through the palm again.

Call this sequence **Nine Seconds Early**. The ninth transmission is a memory from the near future. A locked camera and one exact cut let the visitor test that premise by scrolling back and forth. The clue was in the cover all along.

[Art direction](#art-direction) · [Storyboard](#storyboard-and-motion-score) · [Assets](#cinematic-asset-manifest) · [Build plan](#build-plan) · [Roadmap](#priorities-and-cost) · [Acceptance tests](#challenge-acceptance-map)

### What we are releasing

The nine-second gap develops the brief's ninth transmission into a visible event. The following names, running time and date are proposed fiction. Keep the two kinds of release information visibly separate.

| On the page | Proposed copy and purpose |
| --- | --- |
| First frame | **SONARA** · A psychological sci-fi short film · *The future remembers what we forget.* |
| Primary action | **▷ Watch trailer · 00:27**. The deliverable is an original motion-design teaser, playable on this page. |
| Public availability | **Concept trailer online** once the file is live. The full film is fictional. No ticketing or streaming claims. |
| Film details | **14 min · English · Fictional premiere · 9 September 2031**. Keep the fictional label beside the date, including on small screens. |
| Release links | **Watch trailer** → `#trailer`, **Film details** → `#story`, **Credits** → `#credits`, **Download poster** → a real local JPEG, **Share trailer** → the page URL with `#trailer`. |

The concept label belongs in the first screen's small print and again with the credits. The Moon Devs is the hiring challenge context. Do not imply a commission, production credit or endorsement.

## Art direction

**Photograph a working coast at the end of a night shift.** Wet concrete, silver salt on the glass, a low tide, a graphite sky and a little amber spill from a practical light. The dish is a worn, near-white crescent against the water. Its rim almost reads as a second moon. A railing gives it scale. No star field, invented interface, spaceship or digital glitch is needed.

The composition has two constants. The lens stays at the operator's eye level. The only saturated red in a shot belongs to the signal. Keep the red lamp fixed in screen space while focus changes. Let the line of the causeway lead the eye from the title to the lamp. Carry that same diagonal into the portrait, player still and poster.

### Frame and type

- **Wide frame.** Twelve columns, 5.5vw outer margins, 20px gutters, spacing steps of 4, 8, 12, 20, 32, 52 and 84px. Reserve the left six columns for copy and let the title reach into column eight. Align the lamp to 69% across and 46% down. Keep the lower left of the water almost black. No panel behind the title.
- **Title.** Set SONARA as selectable uppercase text in **Newsreader Medium**, upright, initially 11.5vw with 0.065em tracking. Aim for about 55% of the frame width. Adjust the O–N, A–R and R–A spaces optically at final font load. Echo the dish's curve in the O. Keep every letter whole. The tension comes from precise spacing and the scale of the sea.
- **Editorial.** Use the same face for headings at 48–104px and the closing line in italic at 40–80px. **Instrument Sans** Regular and Medium at 18–21px, 1.55 line height and 46–58 characters per line for prose. Actions at 16px Medium. Use the system monospace at 12–13px with 0.08em tracking and tabular figures for times and technical captions only.
- **Font delivery.** Self-host licensed Latin WOFF2 subsets. Include the license files and only the styles used. Test Georgia, Arial and system mono fallbacks with the same line breaks. Drop the italic file first if needed.
- **Controls.** A solid ivory play triangle, generous hit area and a fine underline that extends on focus or hover. Text labels stay visible. The header contains a small home link and the direct links Film, Trailer and Credits. Use the large title as the initial home identity and introduce the compact name once it leaves. No persistent chapter counter.

| Token | Value | Assignment |
| --- | --- | --- |
| Ink | `#080909` | Page, player surround and darkest photographic values |
| Paper | `#E8E5DE` | Titles, text, controls and focus outline on ink |
| Sea | `#162126` | Shadow detail and cool reflected light |
| Mist | `#A1A8A8` | Secondary text. About 8.2:1 on ink and 6.8:1 on sea |
| Metal | `#777D80` | Rules and decorative registration marks |
| Signal | `#C83E38` | The lamp, then the ninth waveform peak. Never body copy or the sole indicator of state |

The ratios above are for flat colors. Grade the text side of each photograph separately and test the lightest point under every label. Bake fine grain into the plates once. Preserve clean type, uninterrupted blacks and silence outside the player.

## Storyboard and motion score

The first three chapters share one lens. Story, premiere and credits give the eye a rest. The final image answers the first. Each chapter has a real anchor and a legible still composition.

### 00 · The Arrival · `#arrival`

**Frame.** In the upper right the dish rises out of the sea. Low on the left stack the film descriptor, title, tagline and trailer action. Leave open water between the last A and the causeway. Put the small concept label and a simple “The transmission ↓” link on the bottom edge. The first paint must already work as the cover.

**Motion.** On first load only, settle the title baseline by 8px under a shallow clip over 680ms. Resolve a slight optical softness in the exterior over the same interval. The CTA is present and usable throughout. On departure the title passes behind the dark foreground sill. The sea holds steady. No loader, forced intro or sound prompt.

### 01 · The Transmission · `#transmission`

**Frame.** From the lamp, an ivory trace travels left along the horizon. Eight close returns and one displaced red peak. In the space vacated by the title, set “Eight memories came from the past.” Then “The ninth came from nine seconds ahead.” Two restrained captions read **Station 04:17:00** and **Recording 04:17:09**.

**Motion.** Unmask one authored SVG path from the lamp toward the copy. The ninth peak reaches the end as the second line appears. Retire the trace into the horizon. Crossfade the sharp exterior into an identically framed photograph focused on the pane. Small droplets replace the islands of light. No looping equalizer. The graphic represents the story and makes no claim to analyse the trailer audio.

### 02 · The Unknown · `#unknown`

**Frame.** Lose almost all type. A clear palm and five separate finger marks interrupt the wet surface. The lamp is framed in the center of the palm. A cuff and a real hand will enter from the lower right. Keep the wrist attached to the edge of the shot.

**The signature cut.** Hold the empty print long enough to read its shape. Advance the station clock while the recording time stays fixed. At equality, cut in one frame to the hand pressed against its own print. The lamp is eclipsed. Reverse across that exact boundary to reopen the pin of red. Use a photographed contact pose. Never stretch, slide or morph fingers into position.

The nine seconds belong to the story clock. Readers choose the pace and can stop anywhere. No countdown runs in real time. Put the meaning in the document as well, with the two still captions “04:17:00 — A print forms on the glass.” and “04:17:09 — Her hand reaches it.”

#### How the cut is timed

On wide screens the stills share one sticky, viewport-high stage underneath three normal-flow chapters. Start with heights of 100, 100 and 200svh. Call the measured tops of Arrival, Transmission and Unknown **0**, **1** and **2**. The stage releases at **3**, one stage height before the end of the group. Interpolate locally between measured positions so resizing and deep links land on the intended shots.

| Scroll position | Direction of photography |
| --- | --- |
| 0–0.25 | Hold the cover. The first slight scroll has breathing room. |
| 0.25–1 | Clip the title out by 0.68. Draw the trace from 0.50. Both lines and times are settled at 1. |
| 1–1.25 | Hold the complete transmission, including on anchor arrival. |
| 1.25–1.65 | Withdraw the trace. Exchange exterior for wet glass, aligned on the lamp. |
| 1.65–1.85 | Dissolve from plain condensation to the empty print. If the intermediate glass shot is cut, dissolve straight from sea to print over 1.25–1.85. |
| 1.85–2.18 | Hold the print at station time 04:17:00. Both times remain readable. |
| 2.18–2.82 | Advance the station caption in whole seconds from 00 to 09. A restrained 3% optical push pivots around the lamp across all registered layers. |
| 2.82–3 | Switch to contact when the station reaches 09. Hold, then release the stage into the dark of the sleeve. |

Compute the shot and clock from the same clamped progress on every update. Round elapsed seconds down and use an explicit contact threshold at 2.82 so the lamp never vanishes early. Ease only focus and the optical push. No independent timers, delayed scrub, scroll snapping or wheel handlers. If contact is still decoding, hold the print and show its text alternative.

### 03 · The Story · `#story`

**Frame.** Match the sleeve to the shadow side of a close portrait of the operator. Crop one eye at the far right, leaving columns 2–6 for the synopsis and a quiet definition list of film details. Use a single heading, **Nine seconds early**.

> At a coastal listening station, Ira Sen archives human memories as radio signals. Eight recordings arrive on her night shift. The ninth is her own, timestamped nine seconds in the future.
>
> A handprint blooms on the cold window. Ira watches her fingers settle into it. As the gap between memory and event begins to close, she tries to make one choice the recording hasn't already made for her.

**Motion.** Let normal page movement carry the sleeve away. The edge of the incoming portrait uncovers a narrow catchlight over the first 25% of its passage. The text stays still within its column. Follow the synopsis with the film details, release status and poster download.

### 04 · The Premiere · `#trailer`

**Frame.** A wide 16:9 projection on ink. Inside it compose a 2.39:1 picture with intentional black bars. In the paused cover the empty causeway points to the play mark. A small line above reads **Concept trailer · 00:27**.

**Motion.** The portrait's crop opens to the player width over the approach. Keep the player rectangle, poster and controls stable. Stop page effects during playback. Let the cut at second 18 be the loudest visual event on the site. See the trailer edit and controls below.

### 05 · Behind the Signal · `#credits`

**Frame.** Set **Fictional production credits · SONARA concept project** above two offset columns. Give names the scale of a title card and roles the weight of captions. Proposed fictional billing follows.

| Role | Name |
| --- | --- |
| Written and directed by | Ada Rell |
| Ira Sen played by | Nila Vey |
| Cinematography | Oren Ives |
| Editing | Mina Orr |
| Sound design | Emile Saye |

**Motion.** A thin rule aligned to the player's lower edge narrows to the width of the credits. Keep the names in ordinary reading order. No automatic crawl. List actual site, asset and type attributions separately when known.

### 06 · The Final Transmission · `#final`

**Frame.** Return to the exact opening coordinates. The light now shines through the empty handprint. The closing line is the original tagline. Offer **Watch trailer** or **Replay trailer** after completion, **Share trailer** and **Back to top**.

**Motion.** Open a horizontal crop from the credits rule to the full pane over the first 60% of entry. The light stays steady. End on a still frame and let the page end naturally. Back to top returns to the clear exterior, completing the cut.

## Cinematic asset manifest

**Inventory at review.** The project directory was empty, with no Git metadata, application, assets, media rights records or client release URLs. Everything below is a production specification. Nothing has been sourced or rendered. Use original work, cleared contributions or explicitly licensed material. Record creator, consent where applicable, source, license, edits and credit requirements alongside the masters.

**First camera test.** Lock a camera in front of a cold, misted pane. From the camera side press a hand to it, remove it and hold. Photograph the contact and the mark without moving the lens. Present the two stills in reverse order. Use the same contact silhouette to refine the mark if it reads poorly. Composite the same distant lamp behind both. Check that a viewer can tell which arrived first with the clocks hidden.

**Shared prompt for photography or image generation if available** — “Psychological science fiction photographed on a working tidal coast just before dawn. Human eye height, restrained 35mm negative, cold pewter daylight, deep blacks with detail, salt, wet concrete, one practical red point, quiet weather, plausible scale. No text, logos, flares or overlays.” Use this with the shot directions below. Always typeset separately.

| ID and use | Master and delivery | Shot direction or production prompt |
| --- | --- | --- |
| E · Exterior, cover and trailer | 3840×2160 wide and 2160×3840 portrait. Responsive stills | “A solitary white parabolic receiver in profile on a concrete pier, turbine-sized, rim like a crescent, maintenance rail and a red obstruction light at its base. Black tidal water fills the near left. Long diagonal walkway, low silver sky.” Recompose the portrait from the same location. |
| G · Focus change, 01 | Same two canvases as E | “Condensation on observation glass in crisp focus, large irregular beads near the edges, cool grazing light.” Composite over a softened E. Leave the lamp recognizable. This intermediate plate can be omitted. |
| P · Empty print, 02 and 06 | Same canvases and crop as G | Clear a life-size handprint in G from the practical take. Separate the fingertips, retain fine rivulets. Cool exterior visible through the palm with the lamp at its center. No human in frame. |
| H · Contact, 02 | Same canvases and crop as P | Use the real hand and attached dark wool sleeve from the same take. Warm rim along the knuckles from camera left. Match fingertips, cuff direction and droplets to P. Occlude the entire red point. |
| I · Ira, 03 and trailer | 3200×2400 master. 4:5 and 16:9 crops | “Adult night archivist in a charcoal wool overshirt, close side portrait through glass, lifted eyes toward the right, silver reflection in one eye, faint tungsten light at the ear, left half falling to black.” A reflection in the pane can replace the portrait if no cleared likeness is available. |
| W · Ninth return, 01 | Inline SVG, 1200×96 viewBox and 340×72 mobile redraw | Trace a single hairline with eight short, uneven returns and one separated peak. Use paper against the dark sea, signal red on the last crest. Keep time labels in HTML. |
| T · Surface and light | 1024×1024 monochrome grain tile, 16-bit grading masks at E size. Master files only | Sample fine original noise. Apply lightly in midtones. Dodge the practical highlights, burn the type area and check gradients after compression. No live grain or lighting overlay. |
| K · Downloadable key art | 2400×3600 master → 1600×2400 sRGB JPEG | Recut portrait E with faint condensation at the edges. Keep the answer hidden. Dish high, ink water low, ivory title and tagline, short-film descriptor, concept label and fictional billing at the foot. |
| S · Link preview and site icon | 1200×630 JPEG and 64×64 SVG | Crop E to title left, lamp right, high-contrast at thumbnail size. Use a single ivory dish arc and red dot on ink for the icon. |
| V · Player cover and controls | 1600×900 JPEG, 24×24 SVG icons | Empty pier from E in the same grade and matte as frame one. No baked controls. Draw play, pause, replay, audio, captions and fullscreen states on one grid. |
| A · Original sound | 27s stereo 48kHz WAV master, AAC in the MP4 | Record or design surf against pilings, a quiet relay, damp palm contact and the air leaving a room. Preserve headroom. No music, borrowed recordings or ambient page audio. |
| M · Trailer and text alternatives | 1920×1080, 24fps, 648 frames. H.264 MP4 with front-loaded metadata. English WebVTT and descriptive HTML transcript | Use the edit below. Keep titles readable at phone size. Caption the meaningful sounds and include time cards, action and final text in the transcript. |

**Registration and exports.** E/G/P/H form one set per orientation. Mark the lamp at (69%, 46%) wide and (54%, 42%) portrait in each master. Apply the same crop, object position and transform origin to the full set. Verify a difference overlay at phone, tablet, desktop and ultrawide sizes. Never generate P and H independently. Export AVIF with WebP alternatives at 960, 1440, 1920 and 2560px wide for landscape and 480, 768 and 1080px for portrait. Select by aspect ratio and rendered size. Use only necessary sizes for I. Keep print masters, raw recordings and unused takes out of the public build.

### Trailer edit · 27 seconds

Make a short film out of still photography, field sound and type. Show the print at second 9 and the hand at second 18, exactly 216 frames apart. No live 3D, footage service or video generation is required.

| Time | Picture | Sound |
| --- | --- | --- |
| 00–04 | E. Hold the empty pier, then a slow push along its diagonal. | Tidal wash, close and low. |
| 04–09 | The horizon becomes W. “Transmission 09” followed by “Received 04:17:00”. | Eight soft relay ticks, then a gap. |
| 09–14 | Cut to P. The lamp shines through a print on an empty pane. | One relay click and a damp contact sound, already too early. |
| 14–18 | Cut to Ira's eye. “Recorded 04:17:09”. Cut back to P just before contact. | Room tone contracts to silence. |
| 18–21 | H at 18.000s. The lamp vanishes. Hold, then cut to ink. | Silence at impact. A thin wash of sea returns. |
| 21–27 | SONARA, then the tagline. End on one second of stillness. | Tide recedes to silence. |

### One player, every entrance

- Start with one inline `<video controls playsinline preload="none">`, a poster, captions, descriptive transcript and a direct MP4 link. Keep the chapter addressable without JavaScript. A shared URL or a navigation link lands on the poster silently.
- Explicit **Watch trailer** activation goes directly to the player, focuses it without extra scrolling and requests playback in the same user gesture. Use an instant anchor jump so the viewer misses no frames. If playback is blocked, leave a focused Play control and the poster. Replay resets to zero. Never start audio on entry, scroll or focus.
- Once handlers are ready, enhance with labeled play/pause, elapsed and total time, seek range, mute, volume range, captions and enter/exit fullscreen. Mirror actual media events, including seeking, buffering, ending and errors. Preserve native controls until enhancement succeeds. Use native system volume and video fullscreen on platforms that require them.
- Keep controls visible on pause, touch and keyboard focus. Support Enter/Space on buttons, arrow keys on focused ranges and normal Escape behavior in fullscreen. Pause when entirely offscreen or the tab is hidden. Resuming takes an explicit action. An error exposes Retry, the file link and transcript.
- Share the deployed URL with the trailer fragment through the device share sheet, then offer Copy link or a selectable URL if sharing is unsupported. Respect cancellation. Announce successful copying only after it succeeds.

## Build plan

### Architecture decision

Use **Astro in static output mode, strict TypeScript, custom CSS and npm**. One release, a handful of interactive controls and no server data justify a static document. Astro gives each chapter its own template and emits HTML before any motion code runs. The host only needs to serve static files and video range requests. Pin a compatible Node LTS and commit the lockfile during foundation work.

Next.js with TypeScript would make sense if this grows into a release catalog with shared React features. Here the interaction is a small mapping from scroll position to photographs. Native sticky positioning and one animation frame per change are enough. CSS variables and scoped styles cover the art direction without Tailwind. Leave Lenis, Framer Motion, Three.js and React Three Fiber out. Consider GSAP ScrollTrigger only if a measured timing problem survives the simpler prototype. Keep one system responsible for the same movement.

**Proposed structure for Stage 2 onward**

```text
src/
  pages/index.astro                 document, metadata, chapter order
  content/film.ts                   typed copy, credits, status, links, media IDs
  components/chapters/              Arrival, Transmission, Unknown, Story,
                                    Premiere, Credits, FinalTransmission
  components/                       FrameSequence, SiteNav, FilmStill, TrailerPlayer
  styles/                           tokens.css, base.css, motion.css
  scripts/                          sequence.ts, progress.ts, player.ts, share.ts
  assets/stills/                    art-directed source crops for the build
public/                             fonts, media, captions, poster, social preview, icon
production/                         asset ledger, edit list, master locations
tests/                              progress boundaries, browser journeys
```

Each chapter owns its markup and local styles. FrameSequence wraps 00–02. On desktop, overlap its sticky image plane and the column of normal-flow chapters in one grid cell. This keeps the height of the stage out of the scroll distance. Keep links in document flow so tabbing to them brings them into view. Limit clips to noninteractive elements.

A pure function in `progress.ts` maps measured scroll to image, clock and normalized effect values. Test it in both directions. The DOM adapter in `sequence.ts` reads geometry on resize, font settlement and page restoration, batches writes in one animation frame and sleeps outside the sequence. On teardown or a preference change, disconnect observers, remove listeners, cancel pending frames and clear inline motion styles.

### The phone cut

- **Portrait.** Four columns, 20px gutters at the edges, 16px at 360px and below. Place the title across the quiet upper sky at roughly 19vw, dish and lamp in the middle, tagline and full-width trailer action on dark water within the safe area. Keep Film, Trailer and Credits as visible links. Let short screens grow to fit.
- **Pacing.** On narrow screens let 00 and 01 scroll normally. Give only 02 a sticky frame, initially 165svh of total height. Reveal the print on entry, advance the clock over 18–82% of the available travel and hold contact to release. Keep fingertips below the top inset, the wrist above the clock band and the lamp stationary. No touch-drag requirement.
- **Reading.** Stack the portrait above the synopsis. Use 36–54px headings, 17–18px prose and short metadata rows. Put the timeline and controls on their own rows below the full-width video if cramped. Credits become role/name pairs. Finish with the portrait print, tagline and stacked actions.
- **Short landscape, zoom or reduced capability.** If the copy or critical image cannot fit, show the two dated stills in flow. Prioritize a reachable trailer. Recheck on rotation without resetting the visitor's place.

### Accessibility and performance gates

| Gate | Acceptance test |
| --- | --- |
| Baseline | With scripts off, read all chapters in order, compare P and H, follow the anchors, play the trailer with native controls and download the poster. Enable sticky choreography only after measurement and asset readiness. |
| Motion | With reduced motion, remove entrance clips, sticky travel, clock animation, optical effects and animated jumps. Show the dated pair. Apply the same treatment for data-saving mode where detectable and as the default if enhancement fails. The explicit trailer remains available. |
| Keyboard and assistive technology | Include a skip link to film details, one h1, logical headings and visible focus that clears navigation. Keep actions at least 44×44 CSS px. Hide decorative duplicates and moving digits from assistive technology. Read the dated captions once. No live updates per frame. Test the player with keyboard and VoiceOver. |
| Readability | Target WCAG AA, 4.5:1 for normal text, 3:1 for large text and control boundaries. Verify every photographic state, 200% zoom, 320px reflow and touch without hover. Use text with the signal color. |
| First load | Target ≤600 KB transferred on a cold phone load through first cover paint, including ≤300 KB for the selected E and ≤40 KB compressed first-party JS. Give only the matching cover high priority. Reserve dimensions, preload just the upright display subset, defer secondary fonts. |
| Later loads | Request the next plate near the scene, decode before the cut and release unneeded layers. Keep at most two full-size plates composited at once. Lazy-load I and the player poster. No trailer bytes before intent. Target ≤8 MB for M. |
| Responsiveness | Aim for LCP ≤2.5s, CLS ≤0.1 and INP ≤200ms at the 75th percentile when field data exists. Before release use throttled mobile lab runs, network inspection and interaction traces. Profile forward and reverse at 60Hz. Remove live blur, oversized textures and idle work before adding effects. |

### Priorities and cost

**Essential for release** — A finished cover, truthful availability, working links, an original playable trailer with accessible controls and text alternatives, synopsis, metadata, labeled credits and responsive navigation. Include the dated pair as the minimum expression of the film's idea.

**Creative priority** — Spend discretionary time on registering the lamp, staging the focus exchange and perfecting the reversible contact cut. Protect the shot before adding secondary movement.

**First cuts** — The portrait reveal, animated rules, opening type clip, extra grain pass and intermediate G plate. All can become stills or disappear without removing information. Avoid adding another environment until the core route passes.

No time limit was supplied. The following is a **20-hour planning allowance after review**, assuming access to a usable exterior, a practical hand take and an editor capable of MP4 export. Acquisition, permissions and review can add time. If the available window is shorter, use the dated pair, a simple SVG and native video controls first.

| Stage | Allowance | Deliverable and exit test |
| --- | --- | --- |
| 1 · Direction | Current | Review the handprint sequence, release fiction, art feasibility and stack. Stop before scaffolding. |
| 2 · Foundation | 2h | Confirm the art and encoding route. Test the P/H alignment at two aspect ratios. Set up build, tokens, typed content, seven semantic anchors and the static path. |
| 3 · Hero | 3h | Finish E, both crops, type and trailer entry. Check the first screen on a phone and laptop before expanding motion. |
| 4 · Storytelling | 3h | Finish P/H, the clock and trace. Prove the same cut on reverse and reload at each anchor. If registration fails, ship the two-shot cut in flow. |
| 5 · Release | 6h | Edit and encode M, master sound, caption, build player and finish synopsis, credits, poster and links. Verify from both trailer CTAs. |
| 6 · Refinement | 1h | Tune the cut, focus, spacing and interaction states. Add optional reveals only with remaining time. |
| 7 · Mobile and QA | 3h | Test portrait, landscape, reduced motion, slow network, zoom, keyboard, screen reader and performance budgets. These checks start in Stage 2. |
| 8 · Delivery | 2h | Build cleanly, check asset rights and link targets, document commands and media replacement. Test a preview in Safari, Chrome and Firefox. Verify the chosen host and deploy when authorized. |

### Risks and practical alternatives

| Risk or trigger | Response |
| --- | --- |
| No matching photography or generation access | Build E from an original silhouetted dish, pier, mist and textured water. Use the actual hand take or a single traced contact silhouette to derive both P and H. Prove the mark at 320px before making variants. |
| The clock or mark is missed in a fast scroll | Put the event in the synopsis. In a quick viewing test ask which came first. If ambiguous, extend the empty-print hold or use the dated diptych. Never trap the scroll. |
| Sticky jitter, slow decoding or missing graphics support | Switch to the still sequence. Use a pre-softened plate for G. Keep the sticky parent free of transforms and clipping ancestors. All routes work without WebGL. |
| Trailer production stalls | No supplied footage or encoder pipeline exists. FFmpeg was absent from the initial shell path. Verify an available editor or encoder in Stage 2 with a short sound-and-picture test. A hard-cut still edit with original sound is sufficient. An empty player fails release. |
| Host or browser limits seeking, volume or fullscreen | Test MP4 MIME type and byte ranges on the deployed URL, including a seek near the end. Fall back to native playback, device controls and the direct file. |
| No external destination or share permission | Use real local release assets and the canonical trailer URL. Omit unsupported destinations and expose a selectable link. Never publish dummy links, dates presented as real or simulated confirmations. |

## Challenge acceptance map

| Requirement | Where the reviewer encounters it | Proof on the finished build |
| --- | --- | --- |
| Cinematic cover | 00 and poster K | Recognizable title, format and one dominant image before scrolling at 390×844 and 1440×900. |
| Functional trailer | 00 and 06 lead to 04 | Start, pause, seek, change volume or mute, toggle captions, enter and exit fullscreen, replay. Check the shared URL stays silent. |
| Clear release information | 00, 03 and 04 | A viewer can distinguish the available 27-second trailer from the fictional 14-minute film and premiere. |
| Synopsis | 03, also reachable from Film | The premise, protagonist and stakes remain readable without running the sequence. |
| Production credits | 05 | Roles, names and fictional status are visible together. Real asset credits remain distinct. |
| Relevant release links | 03, 04 and 06 | Open the downloaded JPEG and MP4. Paste the shared link in a new tab and land at the trailer. |
| Excellent mobile experience | Entire route | Test at 320, 390 and 768px, rotate during 02, then check on iOS Safari and Android Chrome. No lost actions, overlap, side scroll or hover dependency. |
| Distinctive execution | 00–02 and 06 | A viewer can describe the impossible handprint after one pass. The lamp disappears at contact and returns at the same position on reverse. |

**Stage 1 ends here.** The next decision is whether the print arriving before the hand is strong enough to carry the cover, trailer and closing image. Prove that one cut first when implementation is approved.
