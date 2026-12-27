---
name: cartoon-starter
description: Makes a finished 15-20 second 3D cartoon clip (an .mp4 with ink outlines and two-tone shading) from one sentence, on the user's own computer. Use it whenever the user wants a cartoon, an animation, an animated short, a character that walks, waves, points or talks, a clip for YouTube Shorts, TikTok or Reels, wants to change a clip or character made here, or asks to set up the cartoon starter, even if they only describe a scene such as "my character walks in and says hi".
argument-hint: "[one sentence about your clip]"
---

# Cartoon Starter

Turn the user's sentence into a short cartoon clip. The kit already knows how to draw, act, film and save the video. Your job is the directing: what happens, when, and how it looks.

The user is often a beginner. Use plain words, don't show them code unless they ask, and keep them out of the technical side.

This runs on the user's own computer, in the Code tab of the Claude desktop app or in Claude Code. If this session can't run commands on their computer (for example a chat on claude.ai), tell them to open the Code tab of the Claude desktop app, choose a folder for their videos, and ask again there. Then stop.

The program comes with this plugin, in `${CLAUDE_SKILL_DIR}/template` (`${CLAUDE_SKILL_DIR}` is the folder this SKILL.md is in). Step 1 copies it into a project folder, called **P** below, inside the folder this session has open, next to the user's own files. Every file named below (`cartoon.mjs`, `clips/`, `out/`, `voice/`, `RULES.md`) is in P. Step 1 shows how to find P; after that, every command runs from inside P (`cd` into it first).

## The steps

1. **Get ready.** Node.js comes first: check `node --version`. If `node` is missing or older than version 20, offer to install it for them. Say that Node.js is the free program the starter runs on, that installing it accepts its free license, and wait for a yes:
   - **Windows:** `winget install --id OpenJS.NodeJS.LTS --exact --source winget --accept-source-agreements --accept-package-agreements`. Tell them before you start that Windows may ask for permission, that the window can hide behind the app, and that they click Yes. It can take a few minutes.
   - **Mac:** if `brew --version` works, `brew install node`.
   - **No winget, no brew, or it fails:** ask them to download the LTS version from https://nodejs.org and install it. Don't get it from any other site.

   This session doesn't know a newly installed Node.js yet. On Windows, use its full path in place of `node` until the app is opened again: in PowerShell `& "$env:ProgramFiles\nodejs\node.exe"`, in Bash `"/c/Program Files/nodejs/node.exe"`. If that doesn't work, ask them to quit Claude completely and open it again.

   Then, in the folder this session has open, run `node "${CLAUDE_SKILL_DIR}/scripts/make-project.mjs"`. Do it every time, because it takes a second: it finds the project folder P or makes one called `cartoon-starter`, says where it is, and never changes the user's own files. When it makes a new one, tell the user in one line that their videos and files will be in that folder. If P has no `node_modules` folder yet, run `node cartoon.mjs setup` in P. It downloads two free packages (three and playwright-core) from npm, so tell the user that first.
2. **Read `RULES.md`.** Those are the user's own rules from earlier clips. They win over anything written here.
3. **Plan the clip.** Fill in what the user did not say with good choices instead of asking a list of questions. Ask only when there is no idea at all to work from. Tell them the plan in two or three short lines.
4. **Write `clips/<name>.js`.** Start from `clips/hello.js`, which is a complete working example. Use a short name with no spaces.
5. **Make the stills:** `node cartoon.mjs stills <name>`. Fix everything it lists under "Worth fixing" and run it again.
6. **Look at the sheet yourself** (`out/<name>-stills.jpg`) and go through the checklist below. Fix what you find before the user sees it. To look closely at single moments, add `--at 2.5,6`. That saves a separate picture, `out/<name>-close.jpg`.
7. **Show the user the sheet and ask for their OK.** Say what happens in each picture in a few words. Wait for a yes, because changing a still takes seconds and it saves them from rendering the wrong video. If they ask for changes and say to go straight to the video, make the new stills, check them yourself and render without asking again.
8. **Render:** `node cartoon.mjs render <name>`. Tell them where the video is. Older videos are kept, so a new one may be called `-v2`.
9. **When the user corrects something,** fix it, and if it is a taste that will matter next time ("my shirts are always blue"), add it to `RULES.md` in one plain line (the first rule in a section replaces its "Nothing yet" line) and tell them you did. A change that is only about this clip is not a rule. That is how this gets better with every clip.

## The checklist for the stills

- Does it tell the story they asked for, without needing an explanation?
- Is something happening within the first half second, with the right face?
- Is the whole head in the picture whenever the character stands still?
- Can every title be read, and is the face uncovered?
- When they point, do they clearly point at the right thing? Is the waving hand inside the picture?
- Does a title cover a prop or the sign? The kit checks faces, but not your own props.
- Is the sign beside them, not behind them?
- Do the clothes stand out from the background (no green shirt on green grass)? If the user wants that colour, use a much darker or lighter shade, or change `place.grass`.

## What a clip file can hold

Times are in seconds. Places are `[left/right, back/front]` in metres: `[0, 0]` is the middle, negative is left or further back. The character is about 1.7 tall. The kit checks every word and tells you if an option is misspelled.

| Part | Options |
|---|---|
| `format` | `'short'` (tall, 1080x1920) or `'wide'` (1920x1080) |
| `seconds` | 2 to 20. The end card adds 1.7 |
| `look.head` | `block`, `round`, `tall`, `wide`, `drop` |
| `look.top` | `none`, `sprout`, `spikes`, `short`, `long`, `ponytail`, `cap`, `beanie` |
| `look.outfit` | `hoodie`, `tee`, `overalls` (always long trousers) |
| `look.bottoms` | `pants`, `shorts` |
| `look.glasses`, `look.blush` | `true` or `false` |
| `look.colors` | `skin`, `hair` (also the sprout), `hat` (cap or beanie), `shirt`, `pants`, `shoes`, `detail` (strings, buttons, laces), each like `'#ff8800'` |
| `place.mood` | `day` or `golden` (sunset) |
| `place.grass` | Another grass colour, like `'#7cc950'` |
| `place.sign` | `{ text: 'TWO\nLINES', x: 0.5, z: -0.8 }`. Short words read best |
| `start` | `'left'` or `'right'` starts just outside that side of the picture, ready to walk in. Or a place, `[x, z]`: about -0.95 is already half in the picture in the tall format |
| `facing` | Which way they look at 0 s, if not at the camera: `left`, `right` or `away` |
| `feel` | The face in the very first picture: `calm`, `happy`, `excited`, `surprised`, `sad`, `angry` |
| `camera` | One smooth move: `from` and `to` are `wide`, `full`, `medium` or `close`; `angle` and `angleTo` in degrees (-60 to 60); `focus: [x, z]` is what it looks at; `follow: true` goes with the character |
| `voice`, `voiceAt` | A file in the voice folder, and when it starts |
| `narrator` | `true` if the voice is a storyteller, so the mouth stays closed |
| `subtitles` | `false` hides the words of `talk` |
| `endCard` | `false` removes the "Made with SunOfCode" card |

**`beats`** are the acting. Each has `at` and `do`, and can have `feel` to change the face from that moment on.

| `do` | What it needs |
|---|---|
| `walk` | `to: [x, z]`. Takes about 1 second per 0.8 metres; leave `for` out and the timing is natural. Afterwards they turn to the camera, which takes another half second. Use `then: 'sign'`, `'left'`, `'right'`, `'away'` or `'stay'` for something else |
| `turn` | `to`: `camera`, `left`, `right`, `away`, `sign` or `[x, z]`. The face stays turned towards the viewer, except with `away` |
| `wave` | `for`, and `hand`: `left`, `right` or `both`. Both hands is the way to show real excitement. The hands come down during the last 0.4 s; a wave that lasts until the end of the clip stays up |
| `point` | `for`, and `to`: `sign`, `camera`, `up`, `left`, `right` or `[x, y, z]`. `hand` is chosen for you; set it to `left` or `right` to change it |
| `stand` | Nothing. Use it with `feel` to change the face |

**`talk`** is `{ at, text }`, with `for` if you want to set the length. **`titles`** are `{ text, at, for, where, size, color }`, where `where` is `top`, `middle` or `bottom`.

## Directing that works

- Give it a shape: something happens right away, then a turn or a surprise, then a last line or look. Even 15 seconds needs a reason to keep watching.
- Let one thing happen at a time, and leave about half a second between moves so each one can be read.
- Change the face when the story changes. The feeling should land just before the words.
- People say about 2.5 to 3 words a second. Keep lines short.
- In the tall format the picture is narrow. With `full`, keep everything important between about -0.75 and 0.75. Put the character a little to one side (around -0.35) when there is a sign on the other side (around 0.45).
- Their left hand is on the right side of the picture. Near the left edge, wave with the left hand.
- Two raised hands need about 0.6 on each side. In the tall format, use a `wide` frame for that moment, or stand in the middle.
- Subtitles sit near the bottom, just under the feet, so keep titles at the `top` when there is talking.
- With a sign or prop on the right, an `angle` of about 5 to 15 shows more of the face when they turn to it. On the left, use -5 to -15.
- The character already has the big head and short body of a kid.
- A cap or beanie suits every head except `drop`, where it turns into a pointed hat. A ponytail hangs on their left side. It shows from the front and when they walk in from the right, but not when they walk in from the left.
- A slow push from `wide` to `full`, or from `full` to `medium`, suits nearly every clip.

## Using the user's voice

Ask them to put the recording in the `voice` folder (.mp3, .wav or .m4a; a phone recording is fine). Then run `node cartoon.mjs listen voice/<file>`. It prints when each part of the talking starts and stops, so you can line up the beats with the words: add `voiceAt` to those times. You can't hear the recording, so ask the user what they say in it. Until you know, plan around the pauses. Set `voice` in the clip and the mouth follows the sound. Use `talk` as well if they want subtitles, with `at` and `for` matching the parts. Leave about half a second after the last word.

Only use a voice the user has the right to use. If there is no voice, the mouth moves with the words in `talk` and the video has no sound. Say so when you hand it over.

## Small props

For something simple that the story needs (a balloon, a ball, a box), export `extras` next to the clip. It gets the kit's own tools, so props have the same look:

```js
export function extras({ V, solid, blob, tube, toon, add }) {
  const ball = add(solid(blob(0.16, 0.16, 0.16), '#ff5a7a'));   // blob(half width, half height, half depth, roundness: 2 = ball, 8 = box)
  return t => ball.position.set(0.5, 0.16 + Math.abs(Math.sin(t * 3)) * 0.5, 0);   // runs for every picture; t is the time in seconds
}
```

- `solid(shape, colour)` gives a shape its shading and outline.
- `tube([V(0,0,0), V(0,0.5,0), V(0.1,1,0)], 0.03, toon('#ffffff'))` is a bendy stick through those points, 0.03 thick.
- `skin(around, up, (angle, v) => V(x, y, z))` makes any closed round shape, such as a cup: `angle` goes around (0 is the front) and `v` goes from 0 at the bottom to 1 at the top.
- `THREE` is there too. Put parts in an `add(new THREE.Group())` to move them together.
- Keep props beside the character, and let them arrive or bounce when the story gets to them.

Work out every position from `t` alone, with no random numbers and no adding up between pictures. Stills and video then always match.

## What this starter does not do

There is one character, one place and the moves above. It has no fights, powers, running, holding things, second character, other places, music or sound effects. When the user asks for one of those, say so plainly and offer the closest clip that does work. Don't rewrite the `kit` folder to force it, because the result usually looks broken and the clips stop matching each other.

Don't copy characters, logos or voices that belong to someone else. Help the user make their own.

## When you hand over the video

Say where the file is and how long it is, and ask them to watch it once with the sound on, because you can't hear it. The video uses exactly the same drawing as the stills, so there is no need to check it picture by picture. The first time, if the end card is in it, also mention that the last second says "Made with SunOfCode" and that you can take it out if they like.
