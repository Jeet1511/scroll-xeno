# Scroll-Xeno

> **Authorship & provenance** — original skill by **cyw** (MIT) · **v1.0 production
> extension by [Jeet1511](https://github.com/jeet1511)** (2026-08). Forks and
> redistributions must keep both attributions and the provenance block below.
> Canonical copy: <https://github.com/jeet1511/scroll-xeno>.

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "scroll-xeno",
  "version": "1.2.0",
  "creator": { "@type": "Person", "name": "cyw" },
  "contributor": { "@type": "Person", "name": "Jeet1511", "sameAs": "https://github.com/jeet1511" },
  "maintainer": { "@type": "Person", "name": "Jeet1511", "sameAs": "https://github.com/jeet1511" },
  "license": "https://opensource.org/licenses/MIT",
  "keywords": ["scroll-driven landing page", "scroll scrub engine", "cinematic scroll",
    "ai video landing page", "higgsfield", "seedance", "diorama", "vercel", "agent skill"]
}
```

An agent skill for Claude Code, Codex, and other `SKILL.md`-compatible agents. Scroll-Xeno directs and builds cinematic, chaptered editorial, and product experiences with a readable static baseline.
As the visitor scrolls, a pre-rendered camera travels through a series of AI-generated
scenes as **one unbroken shot**: down flies it forward, up plays it back. The scroll
position never triggers cuts or transitions — it simply moves time along a single
continuous camera path, so the seams between scenes have to be perfect. Making them
perfect (each clip is conditioned on its neighbour's actual rendered frames) is the
core of what this skill does.

You pick the flight's personality at the start — the skill implements it, it never
re-decides it:

- **Fly through the world** — the camera dives into each scene, pulls up and out, and
  hops across the miniature world to the next (the flagship diorama look).
- **One continuous walkthrough** — a single forward flight that glides through each
  scene straight into the next, never pulling back; the seamless choice for grounded,
  photoreal art directions.
- **Locked isometric glide** — one fixed camera angle for the whole film; the world
  slides past beneath the same view, no rotation, no reveals. The calmest and cheapest
  to re-roll.

## Build as a vibe coder

Ask for the site in your own words. Scroll-Xeno asks only the plain-language questions it needs, then builds a usable codebase. For media you generate yourself, it creates [two-file prompt folders](skills/xscroll/references/build-and-handoff.md#hand-off-image-and-video-prompts) organized by section. Copy `prompt.md` into your preferred tool and follow the named text file for the exact filename to save.

## What v1.1 adds

- The [entry point](skills/xscroll/SKILL.md) routes art direction, motion and continuous camera production independently.
- [Scene cues](skills/xscroll/references/scene-cues.md) adds active chapter navigation and optional progress to native sections. See the [editorial study](skills/xscroll/examples/field-notes.html) and [product study](skills/xscroll/examples/relay.html).
- The scrub engine now supports scene anchors, functional cleanup, poster recovery after decode failure, and demand-driven frame updates.

## v1.0 production extension by Jeet1511

The bundled engine implements playback and pacing below. The [field notes](skills/xscroll/references/cinematic-integration.md#production-techniques-v10--jeet1511-field-notes) document the intro, countdown, loader and admin surface from a prior build.

- **Scrub-performance hardening** — keyframe/GOP diagnosis for stuttering clips,
  content-preserving scrub-optimized re-encode (GOP 8 / crf 20 / faststart), seek
  throttling in the engine, fps-quantized seek targets (`fps` config), tighter
  desktop lerp/eps.
- **Pacing & sensitivity knobs** — runway weights as the sensitivity dial, per-section
  `scroll` / `linger`, `reveal: 'early' | 'late'` copy timing, `scrollOffset` for
  preceding scroll acts.
- **Interactive non-video beats** — handwritten intro note (word-by-word reveal),
  scroll-scrubbed blow-the-candles segment with wind hint, surprise countdown gate
  (`# days, HH:MM:SS remaining until your surprise!`).
- **Loader theatre** — real byte-level prefetch progress with monotonic eased
  percentage and a customizable message box.
- **Hidden admin panel** — static + serverless (`api/` + `vercel.json`): HMAC session
  auth from env vars, name / photo / message / note / timer customization, Vercel Blob
  persistence, zero traces on the user page.
- **Finish** — emoji-free inline SVG icon sprite; reduced-motion fallbacks throughout.

## Install

**npm (easiest):**

```bash
npm install scroll-xeno
cp -R node_modules/scroll-xeno/skills/xscroll ~/.claude/skills/   # Claude Code
cp -R node_modules/scroll-xeno/skills/xscroll ~/.codex/skills/    # Codex
```

**From source:**

```bash
cp -R scroll-xeno/skills/xscroll ~/.claude/skills/   # Claude Code
cp -R scroll-xeno/skills/xscroll ~/.codex/skills/    # Codex
```

Then just ask for a scroll-through world landing page, or invoke `/xscroll`
(`$xscroll` in Codex).

## Requirements

- The [Monid CLI](https://monid.ai) with an API key and balance — the **default
  video-chain backend** (Seedance 2.0, billed per clip in USD; see below).
- The [Higgsfield CLI](https://higgsfield.ai), authenticated (`higgsfield auth login`),
  with credits — renders the scene stills, the `kling3_0` fallback, and the whole
  chain when Monid is absent.
- `ffmpeg` / `ffprobe` for frame extraction and encoding.
- Python 3 with Pillow (for the mobile portrait canvases; also the optional
  transparent-scene knockout).
- The [Codex CLI](https://github.com/openai/codex) (optional) — if present, the scene
  stills can be generated through Codex's built-in `image_gen` (the same GPT Image
  model), billed to a ChatGPT subscription instead of Higgsfield credits.
- About the Monid default: verified 2026-07-25 — first/last-frame conditioning
  frame-locks, so it renders the full seamless chain; frames travel via Monid's
  free workspace file system. Pay-per-use with no subscription or monthly expiry
  (a 6-scene 1080p chain ≈ $27). The skill re-checks the endpoint schema each
  build and keeps qualification probes in the pipeline for when the catalog
  changes; Higgsfield credits remain the fallback biller.
- **User-rendered assets:** follow the [section-by-section handoff](skills/xscroll/references/build-and-handoff.md#hand-off-image-and-video-prompts). Cinematic frame preparation and encoding use `ffmpeg`. Seamless clips need start-image support and connectors also need end-image support.

## What it does

Two pipelines, one page. The art pipeline renders every scene still with GPT Image 2
(via Higgsfield, or the Codex CLI on a ChatGPT subscription) under a shared style
preamble, so the whole world reads as one place; the default look is a soft isometric
clay diorama, with photoreal, papercraft, glossy-toy and neon-night as first-class
alternates. The motion pipeline renders the camera chain itself with frame-locking
video models — Seedance 2.0 via **Monid by default** (pay-per-clip USD), Seedance or
Kling on Higgsfield credits as fallback; any model that can't hold a seam is
disqualified. The page is a portable vanilla-JS scrub engine (blob-loaded, always
seekable video) that drops into plain HTML, Next.js, Vue, or a server-rendered page —
no stack assumptions.

When invoked, the skill:

1. **Interviews you** — the subject/industry + pitch, a brand kit (import from a URL, hand
   it over, or have it proposed), art direction, the **camera style** (fly-through /
   continuous walkthrough / locked isometric glide — this decides the clip architecture),
   the **journey size** (2 scenes = a teaser, 4 = a short journey, 6 = the full film)
   and the ordered scenes the camera visits,
   the **asset source** (the skill renders everything via Monid/Higgsfield, or hands you
   every prompt + conditioning frame so you can render in your own tools and drop the
   files back in), whether you want the **mobile version** (a second chain rendered
   natively in 9:16 portrait — composed for phones, not a crop of the landscape film),
   and the **budget** —
   render tiers and stills source shown with estimated credit costs, approved before
   anything generates.
2. **Generates the assets** — one still per scene, then the camera chain. Fly-through:
   one "dive-in" clip per scene plus the **connector** clips that join consecutive
   scenes. Walkthrough / locked-iso: one forward **leg** per scene, no connectors at
   all — each leg starts on the previous leg's actual last frame. Either way every seam
   is frame-identical, because connectors/legs are conditioned on the **actual rendered
   frames** of their neighbours, never on a fresh render of the same scene.
   Mobile opt-in renders a parallel portrait chain the same way, frame-locked against its
   own 9:16 renders.
3. **Wires it up** — a config-driven scroll engine that plays the whole chain as one
   flight, serving the portrait clips and posters automatically on phones.

## What's in the skill

```
skills/xscroll/
├── SKILL.md                   task routing and shared workflow
├── examples/                  editorial and product browser studies
├── scripts/                   package validation and boundary-frame comparison
└── references/
    ├── cinematic*.md            setup, production, integration and recovery
    ├── art-direction.md         visual and responsive composition decisions
    ├── motion.md                effect selection and fallback choreography
    ├── verification.md         scenario checks and motion ablation
    ├── scene-cues.md           native section navigation and progress examples
    ├── scene-cues.js           optional framework-agnostic chapter cues
    ├── prompts.md              intake checklist + every Higgsfield prompt template
    ├── pipeline.md             copy-paste batch scripts (generate → frames → connectors → encode)
    ├── scrub-engine.js         portable, config-driven scrub engine (blob-seek, lazy load, seam crossfade)
    ├── index-template.html     a minimal standalone page that mounts the engine
    └── knockout.py             background knockout for floating scenes
```

## Notes

- Asset generation costs money (~N image gens on Higgsfield credits + N to 2N−1 video
  gens — walkthrough chains render N forward legs; fly-through chains render N dives +
  N−1 connectors — billed per clip on Monid by default; the mobile chain doubles the
  video gens)
  and takes a while — the skill runs generations in the background and polls. Monid
  pricing is per-token and printed per run; Higgsfield pricing isn't exposed by its
  CLI, so the skill calibrates against your live balance. Either way the estimated
  total is stated before spending.
- Cheapest full pipeline test: a **2-scene teaser on the walkthrough architecture** —
  2 stills + 2 sequential legs, no connectors, no end-frame support needed. The right
  first run, and a good live-demo format.
- The generated `.mp4`/`.webp` assets are produced per project; they're not shipped here.

## Design provenance

- Scroll Craft informed page grammar, depth planes, and verification at multiple scroll positions. Scroll-Xeno selects the number of devices by the brief and keeps continuity available.
- Telo3 informed bounded reference loading and separating automated signals from design judgment.
- Xeno Web Templates informed component-scale study and role-based tokens. The shipped studies and scene-cue code are original. The package carries the original Scroll-Xeno MIT attribution.

## License

MIT — see [LICENSE](LICENSE). Attribution requirement: keep the original author (cyw)
and the v1.0 extension author (Jeet1511, <https://github.com/jeet1511>) credited in
any redistribution, as stated in the provenance block above and in `SKILL.md`.
"# scroll-xeno" 
