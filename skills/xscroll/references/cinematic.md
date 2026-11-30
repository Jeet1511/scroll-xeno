# Continuous camera flight

Use this route only if camera continuity serves the brief. For supplied assets, start at the manual route and run only relevant local tool checks. Historical model names and rates below describe prior builds. Verify provider schemas, rates, permissions and credits before sending assets or creating paid jobs.

**Stages:** 0–1 below, [2–6: media production](cinematic-production.md), [7–8: assembly, QA and recovery](cinematic-integration.md).

## Step 0 — Bootstrap

First identify the asset path in [Step 1](#step-1--interview-the-user). On the supplied path, probe the files and skip provider tooling. On the manual path, use local preparation and validation. In both cases, start with the files already available and request only missing inputs.

1. **Monid CLI — the default video-chain backend.** Check `monid --version`,
   `monid keys list` (active key) and `monid balance` — the chain is billed per
   clip in USD (Step 1.8 has the numbers; a 1080p N=6 chain ≈ $27). If the CLI is
   missing or the balance can't cover the chain, say so and fall back to
   rendering the chain on Higgsfield credits instead — same model, same
   pipeline, different biller (Step 4 → Monid backend).
2. **Higgsfield CLI — still required even on the Monid path**: it renders the
   scene stills (`gpt_image_2`) and is the home of the `kling3_0` NSFW fallback
   and the fallback chain. If `higgsfield` is not on `$PATH`, install per the
   `higgsfield-generate` skill. If `higgsfield workspace list` fails auth, ask the user
   to run `higgsfield auth login` (interactive OAuth — you cannot run it) and, if needed,
   `higgsfield workspace set <id>`. Confirm credits cover the stills (~N image
   gens) — plus N legs for architecture A or 2N−1 clips for B if the chain falls back here.
3. **ffmpeg / ffprobe** on `$PATH` (frame extraction + encoding).
4. **An image tool** for background knockout if you want floating scenes: PIL
   (`python3 -c "import PIL"`), or `cwebp`/`sips`. Optional — see Step 3.
5. **(Optional) Codex CLI** — if `codex` is on `$PATH` (≥ 0.125) and
   `codex login status` reports a ChatGPT login, the scene stills can be generated
   through Codex's built-in `image_gen` (the same gpt-image-2 model) billed to the
   user's ChatGPT subscription instead of Higgsfield credits — offer it at
   Step 1.8, command in Step 2. Absence just removes the option.
6. **Manual or supplied asset path** (Step 1.7) — if the user will render the assets themselves,
   skip items 1, 2 and 5 entirely (no Monid/Higgsfield/Codex needed); only
   ffmpeg/ffprobe (item 3) and, for the optional knockout, PIL (item 4) matter.
7. Caveats: macOS ships **bash 3.2** (no `declare -A`); don't use associative arrays in
   scripts. Higgsfield generations take **3–8 min each** — always run them detached
   (background) and poll, never a foreground blocking call. Reference-by-job-UUID is
   rejected by media flags — pass **local file paths** to `--image/--start-image/--end-image`.
   Video models differ in accepted params (e.g. Kling has no `--resolution`) and in whether
   they support start/end-image conditioning at all — before batching, confirm the chosen
   model's schema with `higgsfield model get <job_type>` and see the Step 4 model table.

---

## Step 1 — Interview the user

Start with the [plain-language conversation](build-and-handoff.md) and reuse those answers. Use the decisions below only when they affect this flight. Start assembling the site while media is being prepared.

1. **Subject** (ask openly, not multiple-choice) — "What should this world be about? Your
   business, a client's, or any idea — a word or a sentence is fine." Capture the
   industry/product + a one-line pitch (e.g. "a bubble tea company, from leaf to last
   sip"), and a brand name if they have one; otherwise you'll propose one below.
2. **Brand kit** — offer three paths, pick one:
   - Import from a URL: `higgsfield marketing-studio brand-kits fetch --url <site> --wait`
     (pulls name, colours, tone). Then read it back with `brand-kits list --json`.
   - The user hands you palette + name + tone directly.
   - You propose a palette + name and let them approve.
   Capture **4–6 named hex values**, a display name, and a tone word or two.
3. **Art direction** — default is "soft matte low-poly **clay diorama**, isometric,
   tilt-shift miniature, warm light." Offer alternatives (flat papercraft, glossy toy,
   claymation, neon night). Whatever is chosen becomes the shared **style preamble**
   reused verbatim in every scene prompt (this is what makes the world cohesive).
4. **Camera style.** Use the chosen path or infer it from complete footage. When still undecided, ask by feel in plain chat and record the answer as `CAMERA`. The options map to the Step 4
   architectures — Step 4 then *implements* the choice, it never re-decides it:
   - **"Fly through the world"** — the camera dives into each scene, pulls up and
     out, and hops across the miniature world to the next; angles change
     constantly, big expressive aerial moves (this is the flagship-demo look).
     → Architecture B. Recommend as the default for diorama/miniature art
     directions.
   - **"One continuous walkthrough"** — a single forward flight that glides
     through each scene straight into the next, never pulling back; expressive
     but always-forward moves per scene (camera grammar table). → Architecture A.
     Recommend as the default for grounded/photoreal art directions.
   - **"Locked isometric glide"** — the camera keeps one fixed angle for the whole
     film, Emons-style; the world slides past/toward it, no rotation, no reveals.
     → Architecture A + the locked-iso clause in every leg prompt (prompts.md).
   State the trade-off in one line each (B reverses direction at seams — charming
   in miniature, jarring in realism; locked-iso is the calmest and cheapest to
   re-roll; walkthrough sits between).
5. **The journey (sections).** If the count changes cost or scope and remains undecided, ask in plain chat.
   Three sizes, **6 is the maximum** — record the count as `N`:
   - **2 scenes** — teaser, one opener and one CTA. 2 stills, 2 A legs or 3 B clips.
   - **4 scenes** — short journey. 4 stills, 4 A legs or 7 B clips.
   - **6 scenes** — full film. 6 stills, 6 A legs or 11 B clips.
   Then propose that many scenes derived from the subject's own value chain and let
   the user edit. Boba example at N=6: farms → pearl kitchen → flagship shop →
   delivery → community plaza → the hero product. Each section needs: a short subject
   description (what's IN the diorama), an eyebrow, a headline, one line of body, and
   0–3 tag pills. The last section is usually the hero product + the CTA.
6. **Mobile version.** Reuse suitable supplied footage. If new portrait generation changes cost or scope, ask in plain chat:
   *"Want a mobile-optimized version too? The mobile version is a second camera chain
   rendered natively in **9:16 portrait** — composed for phones, not a crop of the
   landscape film — which roughly doubles the Higgsfield credit spend (state the
   estimated number)."*
   Options: "Desktop only" / "Desktop + mobile (native 9:16 — ~2× credits)". The
   credit cost must be stated to the user, not just implied.
   What the answer gates:
   - **Yes** → render the parallel 9:16 portrait chain and ship it as the mobile variants
     (Step 6 / pipeline.md §6b): portrait start canvases → 9:16 dives + connectors
     frame-locked against their own renders → 720-wide `-m.mp4` encodes → `stillMobile`
     portrait posters. Wire `clipMobile`/`connectorsMobile`/`stillMobile` (Step 7); run
     the full mobile QA (Step 8). Budget N extra legs for A or 2N−1 clips for B, plus rerolls.
     **Never ship the centre-crop as the mobile version by default** — if credits can't
     cover the portrait chain, say so and offer the crop encodes (pipeline.md §6) as an
     explicitly-labelled stopgap the user must approve.
   - **No** → skip the mobile encodes and wiring entirely. The engine's phone hardening
     (seek-coalescing, iOS priming, safe-area CSS) is always on regardless — that's not
     a "mobile version," it's just the page not breaking when a phone visits — so a
     desktop-only build still degrades gracefully.

7. **Asset source.** Record `ASSET_SOURCE` from the assets and instructions already provided. Ask who renders only when unresolved.

   - **Supplied** — inspect every provided clip and still, map scene order and detect existing joins. Probe dimensions, duration, fps and boundary frames. Proceed to [encoding](cinematic-production.md#step-6--encode-for-smooth-scrubbing) or [assembly](cinematic-integration.md#step-7--assemble-the-page) when ready. For partial media, request only missing assets or agree to intentional cuts or posters. Use provider setup only if the brief calls for new provider renders.
   - **Skill renders** — the skill renders everything itself: stills via
     Higgsfield `gpt_image_2` (or Codex `image_gen`), the video chain via Monid
     with Higgsfield as fallback biller. Item 8 prices this path.
   - **User renders** — use the [media handoff folders](build-and-handoff.md#hand-off-image-and-video-prompts). The user copies each prompt into their preferred tool and saves the named result in that folder. A seamless video tool must support a start image and, for the dive-and-connector route, an end image on connectors. If the tool supports start images alone, offer the continuous forward route or agree to intentional cuts.

8. **Budget — engines shown by cost, decided before anything renders.** On the
   **supplied** path, skip provider budgeting when assets are complete. On the **manual** path (item 7) there is nothing to bill here — the spend happens in
   the user's own tools — so skip the tier/backend picks below; just state the
   workload they're signing up to produce `N` stills plus `N` clips for A or `2N−1` for B, doubled where a new portrait chain is required, plus reroll headroom and get a go. On the **automatic** path:
   describe the render choices in plain language, then compute and state the
   estimated total for the selected architecture and aspect ratios, including reroll headroom, and get approval before generating.
   - **Video tier** (roster only — every option frame-locks seams, Step 4):

     | Tier | Model | Rough cost |
     |---|---|---|
     | Draft / previz | `seedance_2_0_mini` (720p) | ~¼ of Standard |
     | Standard (default) | `seedance_2_0` (1080p) | baseline |
     | Alternate | `kling3_0` (720p native) | ≈ Standard; different look + content filter |

     Draft doubles as the previz path: run the whole chain cheap, approve the
     journey, re-render final legs on Standard (pipeline.md Notes) — suggest it
     unprompted when the balance reads tight.
   - **Backend — Monid is the DEFAULT biller for the chain** (Step 0.1; wiring
     in pipeline.md → Monid backend). Same Seedance 2.0, per-clip USD instead of
     credits. Token-priced `width × height × 24 × seconds / 1024` at $7/1M
     (480p/720p) or $7.7/1M (1080p) — measured: 1080p 8s dive ≈ $2.99, 5s
     connector ≈ $1.87; 720p ≈ $1.21 / $0.76; 480p ≈ $0.28 / $0.35. An N=6
     desktop chain ≈ $27 at 1080p / ~$11 at 720p vs Higgsfield Plus-monthly ≈
     $32 / $16 — ~15% cheaper per clip, parity with Plus-annual; structurally
     better for one-off builds (pay-per-use, no monthly expiry). On Monid the
     Draft/previz tier is simply the **same endpoint at 480p** — no model swap,
     so previz→final stays one-model by construction. State `monid balance`
     against the estimate; **fall back to Higgsfield credits** (per-model tiers
     above) when the user prefers their subscription, the balance is short, or
     the model must be `kling3_0` (Higgsfield-only). It's the same underlying
     model (`seedance_2_0` ≙ Monid's `seedance-2.0`), so finishing a stranded
     chain on the other biller is a reasonable rescue — but the serving stacks
     differ and cross-provider seam character is **untested**: eyeball the first
     rescued seam before rendering the rest, same as any model swap.
   - **Stills source** (only offer if the Codex CLI is present, Step 0.5):
     Higgsfield `gpt_image_2` (spends credits) vs **Codex `image_gen`** — the same
     gpt-image-2 model billed to the ChatGPT subscription (zero credits; counts
     toward Codex usage limits; 1536×1024 output — exactly 3:2, slightly under
     Higgsfield's 2k). Stills are plain PNGs handed to `--start-image`, so the
     video chain is indifferent to their source. Command in Step 2. **One source
     for all N stills of a build** — the two render with slightly different
     character (verified: Codex runs warmer/lighter), and mixing sources across
     scenes reads as style drift, same reason the video chain uses one model.
   - **Calibrate costs, don't guess.** The CLI exposes no pricing and plans differ.
     Run ONE still and ONE video first, diff `higgsfield workspace list` before/
     after, extrapolate to the full run, and warn the user whenever the estimate
     exceeds ~70% of the balance. (Observed on a plus plan, 2026-07: Standard
     video ≈ 40–55 credits, still ≈ 15.) A real `not_enough_credits` mid-run is
     recoverable (finished clips survive; resume after top-up) but ugly — the
     whole point of this step is that the user decides *before* the spend.

If the user names a video model outside the roster, honor it **only if it can
frame-lock seams** (Step 4). This route aims for seamless output, so a model that
can't frame-lock is declined with a one-line why, not substituted in — use a qualified roster model or settle on a clearly intentional cut.

Keep the scroll mechanic fixed (continuous fly-through) — that's the point of the skill.
See `prompts.md` for the intake checklist and copy structure.

---
