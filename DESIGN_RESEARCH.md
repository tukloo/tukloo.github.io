# Tukloo: research and the Bellkeeper’s Loop

This is a focused study of developer material for puzzle adventures, exploration and atmospheric tension. It is not a claim to have played or surveyed every adventure game. The implementation changes the current Chapter 1; Chapter 2 retains its hydraulic challenge layout. The existing painted environments and soundscape are retained.

## Primary sources and the decisions they informed

| Developer material | Relevant principle | Applied in Tukloo |
| --- | --- | --- |
| [Jeppe Carlsen / Playdead: Limbo — Balancing Fun and Frustration in Puzzle Design](https://gdcvault.com/play/1013665/Limbo-Balancing-Fun-and-Frustration) | The talk’s published overview frames challenge, accessibility and learning from failure together. | Failure clears temporary echoes and resets displaced weights while retaining earned bells and discovered information. Physical gates and visible sensors communicate failed conditions. |
| [Kelsey Beachum: Sparking Curiosity-Driven Exploration Through Narrative in Outer Wilds](https://www.gdcvault.com/play/1027008) | The published talk overview describes progression motivated by curiosity and an unfolding world rather than assigned missions. | A shared-power hub branches into a loft, crypt and canopy. Inscriptions and Mira’s drawing are examined voluntarily, and the journal records only discovered information. The canopy and crypt can be completed in either order after reaching the western wing. |
| [Jonathan Blow interview on PlayStation Blog: The Witness](https://blog.playstation.com/archive/2015/09/21/the-witness-creator-jonathan-blow-on-creating-one-of-2016s-most-intriguing-games/) | Blow connects visual attention with meaningful interaction and describes discovering a world’s consistent rules. | Visible power cables, balance load readings, coupled ring motion, watcher alert meters, and three input lamps on the final loom reveal cause and effect. Difficulty comes from combining these rules. |
| [Thomas Grip / Frictional Games: 9 Years, 9 Lessons on Horror](https://frictionalgames.com/2019-10-9-years-9-lessons-on-horror/) | Grip describes why isolated monsters or surprise alone can become annoying without supporting context and player agency. | Watchers respond to visible light with a readable warning period. The player can cover the flame or leave an illuminated echo as a decoy. Observation rooms are safe enough for experimentation. |

These are design applications and inferences from the sources, not copied puzzles, characters or layouts. The source review used the published GDC overviews and the developer interview/blog text; it does not claim a full viewing of gated videos.

## Why the previous stage felt straightforward

The earlier stage was a long corridor of isolated actions. A nearby switch usually completed the obstacle, successful mechanisms often stayed latched without further thought, and the objective or pause screen frequently gave away the procedure. Adding more distance, faster hazards or narrower landings did not address that structure.

The new stage is spatially smaller but has a more connected solution space. The same current powers different rooms, the same lantern affects threats and machinery, and the same echo applies to weight, light, timing and the final route.

## Current stage: The Bellkeeper’s Loop

- One distributor can power the west loft, lower crypt, canopy or outer door. It cannot power all of them at once.
- The western bell introduces the relationship between visible light and the watcher. Its discovery unlocks the lantern’s echo.
- **Q** records up to six seconds of movement and lantern state. Pressing Q again releases one looping echo for eighteen seconds. Starting another recording replaces the previous echo.
- The echo has one person’s weight on a plate, including through a supported box. It does not move boxes or replay interaction-button presses.
- The crypt’s two arms need exactly three units each. The player must leave remembered weight behind while reaching the bell. A box cannot simply be abandoned anywhere on a generic switch.
- Each canopy ring turns itself and its neighbour. A pattern found in the western loft identifies the target. The finite state graph contains 32 reachable configurations, including the target.
- The outer door requires all three remembered bells and current allocated to the door. A tall physical gate prevents a jump from the canopy from bypassing the hub.
- At the glass eye, remembered light can sustain a bridge and draw a watcher while the live player crosses with the lantern covered.
- The final loom combines a recent illuminated footstep, a currently remembered dark footstep, and the live player’s illuminated presence at the crank. A stationary echo at the dark pad cannot satisfy the sequence.
- Return releases let the player leave the crypt or loom room if an echo expires. These releases open only the return passage; they cannot satisfy a bell or the loom. The journal pauses the world and preserves read clues. Pause offers optional, progressive nudges rather than showing an answer immediately.

```mermaid
flowchart LR
  Power[Shared distributor] --> West[West loft]
  Power --> Crypt[Lower crypt]
  Power --> Canopy[Canopy rings]
  West --> Sun[First bell + echo ability]
  West --> Clue[Observed ring pattern]
  Sun --> Balance[Remembered weight]
  Balance --> Crypt
  Crypt --> Moon[Second bell]
  Clue --> Canopy
  Canopy --> Star[Third bell]
  Sun --> Door[Three bells + door current]
  Moon --> Door
  Star --> Door
  Door --> Eye[Remembered light / live shadow]
  Eye --> Loom[Recorded lit-to-dark route + living flame]
  Loom --> Exit[Mill passage]
```

## Feedback, failure and accessibility

Inputs are shown on the keyboard strip and as labelled touch buttons. The status strip reports bells, the current power destination, recording/playback time and the covered/lit lantern state. The watcher has a visible alert buildup. The balance reports actual loads. The loom displays its three inputs individually.

The three safe checkpoints mark the hub, the watcher passage and the loom. Death or a retry removes temporary recordings, returns weights to recoverable positions and preserves earned bells. Restoring a save does not resurrect a ghost or a partially elapsed timing window. The previous corridor’s saves restart the new layout; other chapters and completed best scores are kept.

## Verification and limits

`npm run test:echo` checks the real engine with key input, including lift boarding, lantern gating, coupled-ring motion, exact weight, sampled recordings, bridge crossing, a complete moving-echo finale, incomplete-goal rejection, the upper-route bypass, save restoration and safe checkpoints. The small ring graph is exhaustively enumerated. Tests position the player or objects at some section fixtures to isolate conditions; this is not a claim that a human blind playthrough has been completed.

The broader suites cover the remaining chapters, the mill’s waterwheel, sound output, fullscreen, device aspect ratios and touch controls. Human blind playtests are still the right way to assess whether the intended discoveries feel satisfying and to tune hint pacing. Automated checks establish mechanics and solvability, not a guarantee of how difficult every player will find the stage.
