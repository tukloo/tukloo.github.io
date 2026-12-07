# Chapter IV — The Glass Marsh: A Map of Moonlight

## Story

The night train stops where the tracks disappear beneath lilies. Tukloo steps onto a platform of green glass. Factory vapour drifts above the reeds, hiding the moon from an abandoned botanical garden.

Mira has left a pressed leaf in the station lamp. Its veins make a map, but half the paths are drawn in amber and half in blue. On the back: “Some roads only exist in the light you bring.”

The glasshouses once collected moonlight for the coastal railway. Their lamps have gone dark. A heron of living glass still guards the orchard, mistaking every traveller for someone who has come to steal its last reflection.

Tukloo changes the colour of his lantern. A bridge appears where the water was empty. Beyond it, the old garden answers one instrument at a time: a weighted ferry, a shutter held by a stone, pipes that breathe the fog away, a song written between the stars.

At the heart of the marsh is a lunar engine with three empty collectors. Mira has marked each with a crooked star. They do not need more light. They need the right light, arriving by the right path.

When the engine wakes, the heron lowers its head. Moonlight runs along the leaf’s veins and lays a final path across the water. The factory haze thins. On the far bank, the pressed leaf begins to glow from inside.

Beneath it is the first root of a tree larger than the station. A red thread is caught around it. Mira is still ahead. Tukloo ties the leaf into his scarf and steps beneath the giant.

## Linked adventure

16,400 world units, twelve trials, thirteen safe checkpoints, three optional story memories. New mechanics use the existing movement, jump buffering and physics. E interacts or drags; L switches amber/cyan; H offers three progressive hints. Colour names and symbols accompany colour cues.

| Trial | Puzzle | Physical/observable condition |
| --- | --- | --- |
| Station lens | Turn a mirror and select amber light. | A reflected ray must reach the elevated receiver and charge it. |
| Loaded ferry | A low glass arch prevents an empty, high-floating raft passing. | Load the iron ballast, choose the middle tide, ride below the arch and jump to the high bank. |
| Chromatic causeway | Different bridges exist under different lantern filters. | Use cyan, reach the permanent stone island, then amber to reach the bank. |
| Glasshouse shutter | Two mirrors share a beam powered through a weighted shutter. | Leave a crate on the shutter plate, then align the two real reflections. |
| Breathing pipes | Three coupled three-position valves drive the mist fans. | Match the visible 2–1–2 routing diagram and purge the garden. |
| Heron orchard | Amber freezes the guardian, but cyan is needed for the crossing. | Position the lantern jar on the ward to supply amber independently of Tukloo’s filter. |
| Weighing bells | Two broad pans compare total mass. | Balance 1+2 against 3 to power a real moving lift. |
| Star-song | Two colours reveal halves of a constellation. | Follow its glyph order through four bells; incorrect notes restart the song. |
| Travelling mirror | A mirror on a movable block routes light to a high relay. | Rotate it, move it directly beneath the fixed mirror, then send cyan through the route. |
| Water-clock aqueduct | Four moving reed platforms cross a deep channel. | Arrest the tide temporarily, traverse the platforms and catch the far latch. |
| Lunar engine | A weighted shutter, rotating mirror and colour changes feed three collectors. | Charge upper amber, far cyan and lower amber during the shutter’s open phase. Earlier discoveries power the engine. |
| Moonpath | The full chapter’s light and timing rules return together. | Start the engine’s charge, change filters at safe stone islands and reach the root gate before it fades. |

## Fairness and persistence

Receivers latch when solved. Gates prevent bypassing required trials. Colour bridges update their collision with their appearance. Moving platforms carry player and cargo. The ferry returns to its dock when empty; ballast remains recoverable. The lift returns without abandoning riders. Active song attempts, predator movement and timers reset on retry; solved puzzles, filters, clues and correctly placed boxes persist. Final high-bank checkpoint latches the exit safely. Older Chapter 4 snapshots restart at the new layout entrance while completed best scores remain.

Use first-time play feedback to tune difficulty. An automated route with only production keyboard input will establish feasibility, not a claimed first-play duration.

## Art and sound

Wide original moonlit-marsh and glasshouse paintings, layered reeds, fireflies, glass ribs, soft water reflections, visible light paths and a living heron. Keep the fixed HUD and reading slots. Preserve soft instrumental music and separate volume controls. Mechanism sounds remain brief and quiet.

Chapter 3 also gains a human groundskeeper bowler and real vent pipes emitting expanding, drifting gas/steam puffs. Exhaust is atmospheric; it does not add an unannounced combat hazard.


## Verified implementation

The complete keyboard-only route finishes all twelve trials, collects all three memories and records zero deaths. The known solution takes 166.53 seconds, with input events and milestones saved in `output/chapter-4-route-proof.json`. This proves feasibility rather than estimating first-play difficulty. Individual browser checks pass for reflected rays, bridge collision/filter agreement, loaded shutters, coupled pipes, the independent lantern ward, physical lift travel, star-song rejection/acceptance, portable optics, all lunar collectors, all thirteen safe checkpoints, saved discoveries, progressive hints and touch filters. Shared checkpoint regression now covers 55 spawns across all ten chapters.
