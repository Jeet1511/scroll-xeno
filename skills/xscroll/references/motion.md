# Motion and interaction

Write a short cue sheet only for substantial motion. For each beat, name its purpose, input, focal element, starting and resting states, how it reverses or can be interrupted, and what narrow, reduced-motion and failed-media visitors see. A cue is ready when removing it leaves the core action usable. Keep one leading motion per beat and leave quiet intervals for reading.

| Need | Smallest useful mechanism | Keep or drop the effect |
| --- | --- | --- |
| A state or relationship changed | CSS transition on the affected control or panel | Keep the state instantly legible and expose it semantically. Preserve focus during interruption. |
| A headline or image needs an entrance | CSS keyframes or an observer / WAAPI on decoration | Start with content visible, gate only the enhancement. Preserve unbroken accessible text if words are split visually. |
| Depth conveys scale | Translate separate crop-safe planes with restrained travel | Build the depth into the still composition. Skip pointer depth on coarse input. |
| Scroll reveals useful detail | Native sticky section plus progress, or a scroll/view timeline when supported | Keep an in-flow chapter sequence. Use the optional [scene cues](scene-cues.md) for navigation and state. |
| A wide sequence needs side-by-side comparison | In-flow overflow with visible controls, or a responsive grid | Keep swipe, keyboard, focus and spatial orientation. Use a pinned track only when the interaction adds meaning. |
| A multi-element timeline must synchronize and reverse | Existing timeline library or a scoped WAAPI timeline | Budget pin/runway, document failure behavior and destroy the instance on unmount. Disable smoothing if it harms input or anchors. |
| Camera movement is the story | [Video scrub](cinematic.md), with exact conditioning frames when continuity is required | Preserve stills and labels. Use native mobile composition for footage that cannot crop safely. |
| A model needs actual rotation, material change or simulation | SVG for DOM-addressable shapes, Canvas for many 2D marks, WebGL for true interactive 3D | Supply a still or equivalent semantic control. Cap device pixel ratio and suspend rendering offscreen and on hidden tabs. |

Treat hover, cursor replacement, magnetic motion and physics as optional feedback. Use the real hit target and visible focus styles. Keep controls stationary when the visitor needs precision. If a loader is justified, distinguish real progress from waiting and let failure resolve to readable content. Prefer transforms and opacity for repeated updates and measure paint-heavy masks, filters, video decode and canvas fills on the representative device.

For one difficult scene, prototype the highest-risk effect with final-scale media before expanding it. If the result is unstable after a targeted fix, reduce layers, retire pinning, or move to a simpler technique that preserves the beat. Check the still composition after making the change.
