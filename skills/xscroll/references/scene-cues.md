# Scene cues

Use this dependency-free module for vertical, in-flow stories. It tells navigation which section is current and makes progress available to optional decorative layers. The reading line sits about a third down the viewport, with a last-scene override at the bottom for short endings. Content, links, reading order and focus stay native.

1. Give each in-flow section a unique `id` and `data-scene`.
2. Write real anchor links and set `data-scene-link="section-id"` on links that should reflect the current section. Use `scroll-margin-block-start` for fixed headers.
3. Mark only scenes that need a progress input with `data-scene-progress`. Put consuming styles inside `prefers-reduced-motion: no-preference` and use a readable baseline. `--scene-progress` describes position within that scene, with 0 at its top and 1 at its bottom. The root exposes `data-active-scene`.
4. Import `mountSceneCues` from [scene-cues.js](scene-cues.js) in a module script and mount it once per root. Call the returned function on unmount. Keep geometry in normal vertical flow and scope decorative transforms to descendants. Multiple roots can mount independently.

For a native sticky composition, keep the scene itself in flow and place its decorative canvas inside. Measure the sticky travel separately if the visual needs frame-exact timing. Use the [cinematic engine](scrub-engine.js) for video decoding and seek control.

## Browser checks

Serve the package over HTTP. Open the [editorial example](../examples/field-notes.html) and [product example](../examples/relay.html). Inspect top, middle and final scenes at desktop and narrow widths. Open a chapter directly by hash, go backward, tab through the links, and retest with reduced motion and with JavaScript disabled. The examples use the same module with different information architecture, visual identity and motion intensity. Adapt individual decisions to the brief.
