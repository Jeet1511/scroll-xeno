# Verification

Use the supported preview and real content. Capture viewport, motion setting, input method, and scene or time in the evidence. Use a desktop view and the narrowest expected supported view. Include a wide or mid-width view when the crop/layout changes there.

| Route | Exercise | Required evidence |
| --- | --- | --- |
| Editorial or product story | Read the opener, middle proof and ending. Navigate deep links, reverse direction and use the keyboard | Screens or observations at the three scenes, visible focus and primary action, consistent navigation and no horizontal page overflow |
| Quiet interface | Complete the main task, hit loading/empty/error/success as applicable, zoom or narrow the viewport | State changes communicated, focus order and recovery observable, layout visible at real content density |
| Continuous flight | Start, slow seek, fast reverse, check each join, reach final CTA, then repeat with media blocked and reduced motion | Frame-pair check near joins, poster and CTA availability, video request behavior and measured file/decode cost where tooling supports it |

Perform a **motion ablation** on an expressive scene. View the same content with motion enabled and reduced or disabled. If the story becomes clearer in the quieter version, identify the competing element and adjust it. If they communicate different information, add the missing cue to the static composition or copy. For pinning, test exit in both directions and when arriving by anchor. Test touching the actual page on a real device when iOS decode or browser-bar behavior matters. Emulation remains useful for viewport and input checks.

Measure only what was run. Use network logs for media bytes, interaction traces for costly frames, and meaningful contrast checks at the actual text background. Static contrast, focus visibility, semantics and content reflow require their own checks. An automated signal can locate a defect for review.

For maintainers, run `npm test` from the package root. Use the **Browser checks** in [scene cues](scene-cues.md) for the runnable examples. Paid provider qualification belongs to the [cinematic production route](cinematic-production.md), using current schema and authorized assets.
