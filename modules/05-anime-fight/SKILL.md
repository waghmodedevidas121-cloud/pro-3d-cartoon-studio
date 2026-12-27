---
name: anime-fight
description: Rules for animating a punch or a short anime-style fight from code, without a video generator - wind-up, strike, impact, reaction, close-ups, and how to check the frames. Use when someone wants a punch, a kick, a duel or an anime fight scene, or says that a hit looks weak.
---

# Anime fight

Do not start with "an epic fight". Make **one punch** that people can feel. A fight is a few good punches in a row.

This is a set of rules, not an engine. You write the animation yourself, in whatever the user already has: three.js,
Blender, a 2D canvas. The characters, the place and the style are the user's own. Ask what they want before you draw.

## The seven rules

Frames are for 24 frames a second. Treat them as a starting point and adjust by eye.

1. **Wind up.** Before a punch goes forward, it goes back: weight on the back foot, hip turned away. About 12 frames,
   and hold it. The viewer should be worried before anything happens.
2. **Skip the middle.** Start, end, nothing slow in between. The strike itself is about 2 frames. The eye draws the
   rest.
3. **The fist leaves last.** Foot, hip, shoulder, fist, one after the other, like a whip. If the arm moves alone, the
   punch has no weight.
4. **Stop the world.** When the fist lands, everything freezes for about 3 frames. Just long enough to notice that it
   hurts.
5. **He has to sell it.** The one who is hit decides how strong the punch was. Head first, then the shoulders, the feet
   go last. If a punch looks weak, fix the victim before the attacker.
6. **Break something.** Somebody has to pay for the hit: the grass, the ground, a wall, one good rock.
7. **Get too close.** Put one very close shot next to the hit: an eye, a fist, a shoe digging in.

## Order of work

1. Ask who fights, where, and what small thing decides the end (an untied shoe is enough).
2. Make one punch with two simple figures, no effects. Show it to the user.
3. Go through the seven rules. Say which one is the weakest and fix only that. Show it again.
4. When the punch works in plain grey, add the look, the place, dust and sound.
5. Then build the fight: three to five exchanges, no two the same. Let the fighters move across the place instead of
   standing and trading blows.

## Look at the frames

You cannot judge a punch from the code. Render the frames from a little before the hit to a little after it and open
them. Ask:

- Do elbows and knees bend the right way?
- Does the fist really touch, without going through?
- Are both fighters easy to read as shapes?
- With the sound off, is it clear who hit whom, and how hard?

Name what is wrong in plain words, change one number, render the same shot again. Expect several rounds: the first
try is always poor.

## Make it your own

Do not copy characters or scenes from a show, a game or another channel. Two people the viewer can tell apart by their
outline, one habit for each, and one funny detail do more than a hundred effects.
