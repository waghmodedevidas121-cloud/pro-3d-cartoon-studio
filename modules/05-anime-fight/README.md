# anime-fight: a free skill

The seven rules from the video "I Gave Claude $0 to Make an Anime Fight", written for your own Claude.

It is a short rulebook. There is no engine, no model and no character in it: Claude writes the animation in your
project, and the heroes are yours. Your first punch will look rough. That is normal, the rules are for the next ones.

## Install

Copy the `anime-fight` folder into `~/.claude/skills/` (Windows: `%USERPROFILE%\.claude\skills\`) and start Claude Code
again.

## Prompts to copy

**The first punch**

> Use the anime-fight skill. Make one punch, 4 seconds: two simple characters on a field. 12 frames of wind-up, 2
> frames of strike, 3 frames of stop. Show me the frames around the hit.

**When it looks weak**

> Look at every frame around the hit. Which of the seven rules is the weakest? Fix only that one and show me before
> and after.

**A short fight**

> Now a 10-second fight: <who> against <who>, in <place>. One of them loses because of <something small>.
