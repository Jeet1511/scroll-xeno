# Build and media handoff

Start with a short conversation in the user's language. Ask only for what you still need.

- “What are you building? What kind of site or app do you have in mind?”
- “Who is it for?” Ask about age, gender or other audience details only when relevant to the brief. Accept “everyone.”
- “Why are you building it? What should someone do or understand when they get there?”
- When images or video matter, ask what they already have and whether they want prompts to use in their own tools.

Use ordinary chat. Reuse what the user already told you, take routine design decisions, and start when you have enough. Ask technical questions in terms of what the person sees. For example, “Should the camera feel like one unbroken trip, or should each section have its own shot?”

## Start a usable codebase

Inspect the current project and follow its framework and conventions. In an empty folder, choose the simplest stack that fits. Give pages, styles, interactions and shared components their usual homes. Give each section one purpose and a stable anchor. Build the actual site and primary interactions early. Use approved media, stills or unobtrusive placeholders so the page works while renders are pending. Preview it and check the normal entry point, primary action, and narrow and wide layouts. Keep building while the user makes media.

## Hand off image and video prompts

Put `media/` beside the code. Number section folders in page order. Create the media folders the section needs:

```text
media/
  01-opening/
    image/
      prompt.md
      flower.txt
    video/
      prompt.md
      balloon.txt
  02-our-story/
    image/
      prompt.md
      garden.txt
```

- Put only the paste-ready prompt in `prompt.md`. Give it a clear subject, framing, style and aspect ratio. For video, describe motion and duration in plain language.
- Put the instructions in a plain text file with the asset's base name. `flower.txt` tells the user to copy `prompt.md`, paste it into their preferred image tool, generate the image, and save it beside those files as `flower.png`. A video can use `balloon.txt` and `balloon.mp4`.
- Use one deliverable per folder. Give an additional shot, connector or portrait version its own named folder using the same `image/` or `video/` layout. Keep manifests, specs, checklists and temporary files outside the handoff tree.
- When a clip needs a reference, put the real conditioning frames in a separate project folder. Say which file to add as the start or end image in the named text file. Prepare dependent prompts when their frames are ready.
- When media arrives, check names, type, aspect and visual fit. For continuous flights, check the boundary frames too. Wire verified assets into the app's normal asset locations. Keep prompts outside the deployed asset tree.

Write the files directly or run the dependency-free [media handoff script](../scripts/media-handoff.mjs). Point the user to the first folder and tell them what to save. The folders themselves are the handoff.

```sh
node /path/to/xscroll/scripts/media-handoff.mjs ./media /path/to/plan.json
```

Keep the plan outside `media/`, or pass `-` instead of a plan path to read JSON from standard input. The plan is a list of outputs. Optional `startFrame` and `endFrame` values are video-only project paths written into the save instructions.

```json
[
  {
    "section": "01-opening",
    "type": "image",
    "file": "flower.png",
    "prompt": "A red poppy in cool morning light, photographed from above. Wide 3:2 crop with empty space on the left."
  },
  {
    "section": "01-opening",
    "type": "video",
    "file": "balloon.mp4",
    "prompt": "A yellow balloon rises past an open window. Hold the camera still. Five seconds, 16:9, no audio."
  }
]
```
