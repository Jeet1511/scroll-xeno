# Continuous camera flight — integration, QA and recovery

[Brief and setup](cinematic.md) · [media production](cinematic-production.md). Use the [scrub engine](scrub-engine.js) and [starter page](index-template.html).

## Step 7 — Assemble the page

Copy `scrub-engine.js` (and, if you want a fully standalone page, the tiny
`index-template.html`) into the user's project — or adapt into their
framework. It's config-driven and self-contained:

```js
mountLetsScroll(document.getElementById('world'), {
  brand: { name: 'Pearl & Co.' },
  diveScroll: 1.3, connScroll: 0.9,          // viewport-heights of scroll per clip
  sections: [
    { id:'farm', label:'The Farms', still:'assets/farm.webp',
      clip:'assets/vid/farm.mp4',
      clipMobile:'assets/vid/farm-m.mp4',      // mobile opt-in only: native 9:16 render
      stillMobile:'assets/farm-m.webp',        // its first frame as the portrait poster
      scroll: 1.6, linger: 0.45,   // optional pacing: longer dwell + camera settles mid-scene
      accent:'#8FB98A', eyebrow:'From leaf to last sip', title:'It starts in the hills.',
      body:'…', tags:['Single-origin','Hand-picked'] },
    // …one per section; last may carry a `cta`
  ],
  connectors:       ['assets/vid/conn1.mp4','assets/vid/conn2.mp4',   /* … length = sections-1 */],
  connectorsMobile: ['assets/vid/conn1-m.mp4','assets/vid/conn2-m.mp4' /* … same length; mobile opt-in only */],
});
```

The engine handles: the ordered dive/connector chain, scroll→currentTime with rAF
smoothing, blob loading, lazy prefetch of nearby clips, frame-matched crossfades, pinned
per-section copy (first section greets on landing, last holds its CTA), a route rail,
`prefers-reduced-motion`, and mobile. **Pacing per section:** `scroll` overrides
`diveScroll` for that scene (more scroll = longer dwell) and `linger` (0–1, keep ≤ 0.6)
remaps time so the camera settles mid-scene — exactly while the copy peaks — then speeds
up toward the seam; seam frames are untouched (f(0)=0, f(1)=1). Give the hero and finale
scenes a higher `scroll` + some `linger`; keep transit scenes brisk. Theme it with CSS variables (`--accent`,
`--sw-bg`, `--sw-ink`, …) — the visual identity comes from the generated clips, so the
chrome stays quiet. See the header of `scrub-engine.js` for the full config + CSS vars.

**On phones the engine adapts automatically** (coarse pointer or ≤860px): it serves
`clipMobile` / `connectorsMobile` when present, **coalesces seeks** (never queues a new
`currentTime` while the decoder is still seeking — this is what stops a fast flick from
freezing the clip), **keeps the still as a poster until the clip paints its first frame**
and **primes each video on first touch** (fixes iOS's blank-until-played video), drops the
drifting particles, ignores URL-bar-only resizes (no scroll jump), and uses safe-area
insets so copy clears the notch/home indicator. All of this hardening is on by default —
no config needed. The `clipMobile`/`connectorsMobile` encodes are the opt-in part
(Step 1.6): only wire them when the user asked for the mobile version.

Sections with unique `id` values get native in-page anchors that land where their copy is readable. Set `heroHeading: true` when the engine supplies the document’s primary heading. `mountLetsScroll` returns an idempotent cleanup function when scenes are present. In framework layouts, return it on unmount. Keep a semantic in-flow story or a genuine no-script fallback with the primary action when using the full-page engine.

For non-JS backends (Python/Rails/etc.): serve the assets and drop the engine `<script>`
into the rendered HTML; nothing about it is framework-specific.

---

## Step 8 — QA the seams (don't skip)

Compare extracted outgoing and incoming frames with [seam-check.mjs](../scripts/seam-check.mjs). Run `node <skill>/scripts/seam-check.mjs outgoing-last.png incoming-first.png` with ffmpeg and ffprobe available. Exact pixels affirm a lossless handoff. Review non-exact pairs side by side, especially object edges and silhouettes, then watch slow forward and reverse playback. Codec drift and a spatial mismatch can have similar averages. The command reports differences and exits nonzero for invalid inputs or incompatible dimensions.

Drive the page in a headless browser and **verify frame continuity at the seams**, which
is the thing most likely to be wrong:

- Screenshot at scroll positions just before and just after each seam. The two frames
  must be near-identical (the dive's last frame == the connector's first frame). If they
  pop, you used the diorama still instead of the actual rendered frame (redo Step 5), or
  the crossfade band is too short. Calibration: judge seams by *composition*, not raw
  PSNR — at 720p/1080p a correctly frame-locked seam can read ~18–25 dB from detail
  shimmer alone (observed on a verified-good build); a real mismatch shows as different
  composition/props, not just softness.
- Check the console for errors, confirm `video.seekable.end(0) > 0` (blob working), and
  that `currentTime` tracks scroll across each clip's band.
- **Mobile — full checklist only if the user opted into the mobile version (Step 1.6).**
  For a desktop-only build, just sanity-check a phone viewport once: page loads, still
  posters show, nothing overlaps — the engine's hardening covers graceful degradation.
  For the mobile build (do this on a real phone or an emulated one, portrait + landscape):
  - Emulate a phone viewport **with CPU throttled 4–6×** and scroll fast — the clip should
    track without freezing (the seek-coalescing + `-m.mp4` encodes are what make this hold).
  - Confirm the first scene shows immediately (its still is the poster) and the video takes
    over the instant you scroll — no blank/black scene (the iOS priming fix). Test iOS Safari
    specifically; it's the one that goes blank if this regresses.
  - Verify the `-m.mp4` variant is actually served on mobile (Network panel), and the
    heavy 1080p master on desktop. The mobile clips must be **natively portrait**
    (`videoWidth < videoHeight` — not a downscaled 16:9 file), and the `stillMobile`
    posters must be served and match each portrait clip's first frame (no
    landscape→portrait flash when the video paints).
  - Slowly scroll so the URL bar collapses — the page must **not jump** (height-only resizes
    are ignored on touch). Rotate the device — layout should recompose cleanly.
  - Only if the crop **fallback** shipped (no credits for the portrait chain): portrait
    crops a 16:9 clip to its centre — confirm the focal subject still reads, and remind
    the user this is the stopgap, not the mobile version.
- Check reduced-motion (should fall back to the stills, no video, no particles).

---

## Gotchas (hard-won)

- **Seam pop** → connector endpoints were the diorama stills, not the neighbouring
  clips' actual frames. Always extract real frames (Step 5).
- **Seam stutter / camera "jumps backward"** → even with frame-matched seams, if the
  camera *velocity reverses* (forward dive, then a connector that pulls back out) it
  reads as a rewind. This is inherent to architecture B. For any grounded walkthrough use
  architecture A (one continuous forward take — legs chained from actual last frames, no
  pull-back, no `--end-image`); see Step 4.
- **Frozen video / stuck at frame 0** → `seekable=[0,0]`; the host isn't serving byte
  ranges. Use blob URLs (engine does).
- **Huge files** → you used all-intra. Use `-g 8` + blob instead.
- **Soft / low quality** → you downscaled or over-compressed. Encode native 1080p,
  crf ≤ 20, add `unsharp`. Video is inherently softer than the stills — keep the stills
  as the lite fallback for max fidelity.
- **Concurrent gens 503 / "not_enough_credits" race** → transient when many launch at
  once; re-roll the individual failure, it's not really out of credits (verify with
  `higgsfield workspace list`).
- **NSFW false-positives (Seedance `status "nsfw"`)** → the video content filter flags
  perfectly innocuous clips, especially **bedroom, pool, spa/wellness** contexts and
  trigger words like "bed", "pool", "waterfall", "wine", "swim". It's partly the prompt
  wording and partly the reference frames. Fixes, in order: (1) re-roll — it's often
  non-deterministic and passes on the 2nd–3rd try; (2) strip trigger words and add
  "empty, unoccupied, no people, no figures, architectural, tasteful"; (3) regenerate
  just that clip on **`kling3_0`** with the same start/end frames — a different
  provider's filter often passes what Seedance blocks. Expect a slight render-character
  shift on that one clip (each model has its own grain/motion feel); for a 5s connector
  behind a crossfade that usually beats option (4): set the connector slot to `null` —
  the engine crossfades that seam directly (optional connectors), so the page still
  completes. Budget extra credits/time for these re-rolls on interiors/real-estate content.
- **Dark / custom theme** → the engine wraps its default tokens in `@layer sw`, so a
  page-level `:root` / `.sw-root { --sw-bg; --sw-ink; --sw-accent; --sw-font-* }` block
  wins cleanly (no specificity hacks). `--sw-ink` is your primary **text/heading** colour;
  the **accent** fills the primary button and active nav. For a dark theme, set `--sw-bg`
  dark and `--sw-ink` light — the copy scrim and title shadow follow `--sw-bg` automatically.
- **Phone scrub stutters / freezes on a fast flick** → the 1080p master is too heavy for a
  phone decoder and seeks pile up. Ship the `-m.mp4` mobile encodes (720p, `-g 4`) and wire
  `clipMobile`/`connectorsMobile` (Step 6/7). The engine already coalesces seeks; the lighter
  encode is the other half. Still choppy on a low-end device? Tighten GOP (`-g 2` / all-intra).
- **Blank / black scene on iOS (desktop was fine)** → an iOS Safari quirk: a muted video that
  was never played won't paint a seeked frame. The engine fixes this by keeping the still as a
  poster until the clip paints and priming each video on first touch — so **don't** hide the
  still on `loadedmetadata` or strip the `playsinline`/`muted` attributes if you adapt the
  engine into a framework.
- **Page jumps while scrolling on mobile** → something is re-running layout on the URL-bar
  show/hide `resize`. The engine ignores height-only resizes on touch; if you ported it, gate
  your resize handler on a width change (keep the `orientationchange` path for rotation).
- **Copy hidden behind the URL bar / notch on mobile** → use the engine's safe-area-aware
  bottom offset (`env(safe-area-inset-bottom)` + `dvh`); make sure the page's
  `<meta viewport>` includes `viewport-fit=cover` (the template does).
- **Portrait crops the scene** → a 16:9 clip on a tall phone shows only its centre — which
  is why the mobile version is the native 9:16 chain (§6b), never the crop. If you're seeing
  this on a mobile build, either the crop fallback shipped (call it out to the user) or the
  9:16 encodes aren't actually being served (check `videoWidth < videoHeight`). Keeping each
  scene's focal subject centred (prompts.md) still matters for the desktop film itself.
- **`--generate-audio` errors on seedance** → omit it; mute in HTML and `-an` on encode.
- **Kling rejects your flags** → `kling3_0` has **no `--resolution` param** (don't pass
  one; encode at whatever native res ffprobe reports) and **sound defaults on** — pass
  `--sound off`. Duration default is 5; legs/dives want 10.
- **Seam pop only where you "saved credits"** → you swapped models mid-chain, or used a
  start-image-only model where a connector needs an `--end-image`. One model for the whole
  chain; the only cheap tier is `seedance_2_0_mini`, which keeps frame-locking so it stays
  seamless. (Any model with reference-only inputs can't hold a seam at all — Step 4.)
- **Manual-path clip pops at its seam** → the user's tool ignored the start frame,
  or they generated from the still instead of the extracted handoff frame. Diff
  frame 0 of every manual clip against the handed-over PNG before accepting it —
  drifted means it goes back for re-generation; no crossfade fixes a wrong start.
  Off-world manual stills have the same fix: one tool + the byte-identical style
  preamble for all N, no mixing with CLI renders.
- **Monid seedance rejects inline images** → "Must be a public https:// URL or an
  asset://<id> reference": frames go through the free `sfs` file system
  (put → `curl -T` → cat → signed URL; pipeline.md → Monid backend), never base64.
  Quirk: `/put` echoes back `home/<path>`, but `/cat` and `/ls` want the **original
  relative path** you gave `/put` — using the echoed path 404s.
- **Monid clip wrong aspect** → the `ratio` default is adaptive and follows the input
  image (a 3:2 still → a 4:3-ish video). Pass `--ratio` — `16:9` desktop, `9:16`
  mobile chain — explicitly on every chained clip.
- **Monid CLI "Polling timed out after 120s"** → only the local wait died; the run
  continues server-side. Re-poll with `monid runs get -r <runId> -w 120` (find the id
  in `monid runs list`). Result URLs expire (~24–48 h) — download immediately.
- **Monid minimax drops the image when a prompt is present** → `prompt` +
  `first_frame_image` together returns an unrelated t2v clip AND bills the wrong matrix
  cell ($0.56 vs $0.28 observed). Image-only frame-locks but has no camera control.
  Until the wrapper is fixed, that endpoint can't chain — use Monid's seedance-2.0.
  (The model itself is fine — the same prompt+image via Higgsfield `minimax_hailuo`
  frame-locks.)
- **Monid billing surprises** → matrix/token-priced endpoints bill by selector match:
  pass every selector field explicitly (`model`, `resolution`, `duration`) and read
  `cost.value` off the run result after each clip. A big base64 field in any body can
  also bounce as an HTML error page ("Unexpected token '<'") — another reason frames
  travel by sfs URL.
- **Monid schema changed since last build** → it happens (seedance was t2v-only until
  late July 2026, then gained first/last-frame support). `monid inspect` before each
  build; re-run the Step 4 qualification probes when the Input schema differs from
  what pipeline.md documents.
- **Codex stills hang at "Reading additional input from stdin..."** → parallel
  `codex exec` calls launched from one script share the parent's stdin; one wins it,
  the rest block forever (observed: 1 of 3 completed, 2 hung, the second batch never
  started). Always append `< /dev/null` to every backgrounded `codex exec` — the
  pipeline's `gen_still_codex` has it; keep it if you adapt the command.
- **White-box scenes** → `gpt_image_2` returns a solid bg; either match the page bg to it
  or knock it out (Step 3).
- **bash 3.2** on macOS → no associative arrays in scripts.
- **Connector grabs the wrong scene's frames** (or errors on a frame that doesn't exist
  yet) → the array loop ran in **zsh** (macOS default interactive shell), where arrays are
  1-indexed, not bash's 0-indexed. Keep every array-driven chain step in a `#!/bin/bash`
  script run via `bash script.sh` — never inline array loops in the interactive shell.

## Production techniques (v1.0 — Jeet1511 field notes)

Historical integration patterns from a real shipped build (a 9-segment flight: welcome → connectors →
cake → interactive blow-out → gifts → gift-box punchline → party). All generic — reuse
for any subject.

### Scrub performance (the lag/stutter fix-chain)
- **Diagnose keyframes first.** If scrubbing stutters or skips, probe the clip:
  `ffmpeg -i clip.mp4 -vf "select=eq(pict_type\,I)" -f null -` — AI video tools often
  emit ONE keyframe per clip, so every seek decodes from frame 0. Fix with a
  content-preserving re-encode (keep originals in a `master/` folder):
  `ffmpeg -i src.mp4 -an -vf "unsharp=5:5:0.8:5:5:0.0" -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -g 8 -keyint_min 8 -sc_threshold 0 -movflags +faststart out.mp4`
- **Seek throttling (in the engine).** Spamming `currentTime` keeps the decoder in
  `seeking` forever and the painted frame never updates — that IS the stutter. The
  engine replaces an in-flight seek only when the target moved ≥0.15 s AND the old seek
  had ≥120 ms; phones keep the strict never-while-seeking gate.
- **FPS quantization (`fps` config, default 24).** Seek targets snap to whole source
  frames — slow scrolls never flicker between adjacent frames; fast scrolls land on
  decodable frames.
- **Tighter tracking.** Desktop lerp 0.32 / eps 0.004; phones stay 0.18 / 0.02.

### Pacing & sensitivity
- Runway weights ARE the sensitivity knob: shorter `diveScroll`/`connScroll` = a slight
  wheel turn covers more story; multiply all weights ×1.3 for a calmer film.
- `reveal: 'early' | 'late'` on any section times its COPY without touching camera
  pacing (prompt leads a segment, or a punchline lands as the dive completes).
  `linger` eases the camera; leave it off scenes that must feel natural.
- `scrollOffset` (number or fn→px) lets other scroll acts precede the flight without
  breaking the engine's scroll math.

The interaction, loader and admin examples below describe past project implementations. The bundled engine supplies the scrubbing and pacing primitives.

### Interactive non-video beats
- Handwritten intro note as fixed overlay beats driven by scroll progress (opacity +
  translate only), with word-by-word reveal and a self-drawing underline.
- Scroll-scrubbed "blow the candles" segment: copy prompt (`reveal:'early'`) plus an
  animated wind hint that mirrors the segment's scroll range.
- Surprise countdown gate: full-screen "# days, HH:MM:SS remaining until your
  surprise!" overlay until a target date/time, then a curtain-lift into the show.

### Loader theatre
- Real byte-level prefetch progress (streamed fetches; monotonic eased percentage that
  creeps to 96 % and glides to 100 on completion — never jumps or runs backwards),
  rotating status lines, customizable message box.

### Hidden admin panel (static + serverless)
- `/admin` rewrite to a standalone panel; HMAC-signed httpOnly session cookie;
  credentials from env vars only; config (name / photo / message / note / timer)
  persisted to disk locally and Vercel Blob in production; zero links or hints on the
  user page. Deploys as static files + `api/` functions + `vercel.json`.

### Finish
- No emoji anywhere — inline SVG `<symbol>` sprite, `currentColor`-driven.
- `prefers-reduced-motion`: clips never load, stills crossfade, decoration disabled.

## Authorship & provenance

- Original skill: **cyw** (MIT) — pipeline, seam law, engine.
- v1.0 production extension: **Jeet1511** — <https://github.com/jeet1511> (2026-08):
  everything in the section above plus the upgraded `scrub-engine.js`.
- Forks and redistributions MUST keep both attributions and this provenance block.
  Canonical copy: <https://github.com/jeet1511/scroll-xeno>.

## References

- `prompts.md` — the intake checklist, style-preamble pattern, and every
  prompt template (scene still, dive, connector) with fill-in slots.
- `pipeline.md` — copy-paste batch scripts for the whole run (generate →
  extract frames → connectors → encode → mobile encode), bash-3.2-safe.
- `scrub-engine.js` — the portable, config-driven scrub engine (builds DOM +
  injects CSS; blob-seek, lazy load, seam crossfade, copy, route rail, reduced-motion, and
  phone hardening: mobile encodes, seek-coalescing, iOS priming, safe-area, no-jump resize).
- `index-template.html` — a minimal standalone page that mounts the engine.
- `knockout.py` — border-connected background knockout for floating scenes.
