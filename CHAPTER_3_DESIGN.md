# Chapter 3 — The Last Over

## Research before story and implementation

Research reviewed on 6 December 2026. These are first-party sources from creators, publishers and cricket's lawmaker. They inform original design; this chapter does not reproduce another game's levels or assets.

- [Playdead / Jeppe Carlsen, Limbo: Balancing Fun and Frustration in Puzzle Design](https://www.gdcvault.com/play/1013665/Limbo-Balancing-Fun-and-Frustration). The published session overview discusses challenge, accessibility and learning through failure. The overview was reviewed, not a full video transcript. Application: visible attack tells, safe retry points, observable machinery and explicit reasons for failure.
- [Maddy Thorson, Celeste & Forgiveness](https://www.mattmakesgames.com/articles/celeste_and_forgiveness/index.html). Small timing and positioning allowances help demanding movement reflect player intent. Application: preserve Tukloo's buffered jumping and coyote time; do not make combat difficulty depend on awkward input loss.
- [Thomas Grip / Frictional Games, Puzzles in Horror Games Part 5](https://frictionalgames.com/2009-09-puzzles-in-horror-games-part-5/). The article weighs enjoyment, cleverness and coherence with the fictional world, and distinguishes knowing a solution from discovering it. Application: cricket balls, rails, copper contacts, counterweights and rivet tools all belong to the same factory story. Alternate quiet thought, precision timing and combat.
- [Doinksoft / Devolver Digital, Gunbrella](https://www.devolverdigital.com/games/gunbrella). Its official page describes side-scrolling combat that combines movement and a tool with multiple uses. Application: Tukloo's bat is both a cricket tool and a projectile deflector; his coil blaster works in combat and machinery encounters. Tukloo's world, weapons and characters remain original.
- [Marylebone Cricket Club, Laws of Cricket](https://lawsofcricket.lords.org/), [official 2026 code](https://www.lords.org/getmedia/a4ef9f77-2a25-4f5b-a286-4601f08e6334/Laws-of-Cricket-2017-Code-4th-Edition-%282026%29_5.pdf). Reference for the six-ball over, wicket concept and boundary four/six distinction. The chapter uses an explicitly arcade factory cricket challenge, not a complete simulation of every law. Bat timing, delivery speed, shot choice, bounce and boundary crossing are playable.

## Story written before design implementation

The mill empties into a railway yard. Tukloo recognises three stumps painted on a factory door. Years ago, Mira made a cricket pitch here, using a broken conveyor belt for the crease. Their last game ended when the siren called everyone indoors. Neither child came back to finish it.

Now the old groundskeeper is polishing the same red ball. He tips a faded cap. “Rook,” he says. He sees Tukloo's red shoes and lifts his bowling arm.

A note is tied around the old bat: “Little brother. If the factory wakes, don't fight the whole factory. Change the game.” Under the words are Mira's three crooked stars.

The factory once built lamps for the coastal railway. Its night train is the only route through the hills. But the machines are locked into a broken alarm: load, fire, reload, repeat. The Umpire, an overhead inspection crane, still believes every moving thing has crossed a forbidden line.

Tukloo plays the missing over. The first door opens. Rook follows him along a maintenance walkway, bowling practice balls toward old pressure switches. A salvaged coil tool lets Tukloo answer the sentries' shots. A well-timed bat stroke can return a rivet to its source. Copper crates become cover and then conductors; cricket stops being a separate game and becomes a way of understanding the factory.

On the roof, chalk stars surround a second crease. Mira was here. The last over is harder: faster deliveries, a second 16-run target, and the storm close enough to touch.

At the heart of the works, the Umpire lowers its shield. Tukloo cannot overpower it. He must return its own fire, use the opening, and keep his feet clear of its ground pulses. The broken alarm finally falls silent.

Rook rolls one last ball toward Tukloo. He leaves it beside the stumps. This time the game is finished.

The train's lamp blinks twice. Mira's signal. Through a speaking tube comes a crackling voice: “Still batting, little brother?” Tukloo takes the night train toward the glass marsh, with the bat over his shoulder and her ribbon tied around its handle.

## Playable design

Original chapter: 15,000 world units; ten linked trials and eleven safe banks/checkpoints. Hard mode is the chapter's designed baseline. Real delivery timing and attack patterns determine success. No hidden automatic wins or position teleports are part of play.

| Trial | Task and pressure | Required outcome |
|---|---|---|
| Workers' over | Collect the bat, play six deliveries, choose drive or loft and protect the wicket. | Reach the target using both shot styles. |
| Loading bay | Take the coil blaster; use crates as real projectile cover and answer sentry fire. | Disable both sentries. |
| Conveyor forge | Reverse belts, read stamping-machine tells, cross the presses. | Catch the far brake. |
| Crossfire foundry | Use cover, movement and returned rivets against an armoured guard. | Disable the sentries; frontal normal fire cannot bypass armour. |
| Gravity crane | Load the heavy plate, board the moving gantry and fight across a wet chasm. | Reach the far bank and disable its drone. |
| Ricochet hall | Use cricket strokes to route balls to low/high pressure receivers in the indicated order. | Complete the low–loft–low relay. |
| Generator vault | Fight while repositioning copper cover onto two pairs of contacts. | Both circuits connected and guards disabled. |
| Rooftop over | A second six-delivery challenge with faster, varied bowling and a 16-run score target. | Complete the roof over using both styles. |
| The Umpire | Read a burst, return a projectile to open the shield, then shoot the exposed core while avoiding ground pulses. | Defeat all three phases. |
| Night-train escape | Ignite the departure mechanism and jump a rising route before the door's charge expires. | Reach the safe high landing and the train. |

## Controls and feedback

- A/D or arrows move; Space jumps; E uses or drags.
- F swings the bat / returns a nearby projectile. The stroke has a cooldown and a short active contact window.
- V switches drive/loft for cricket and ball-routing tasks.
- X fires the coil blaster. Holding X repeats shots, but heat limits sustained fire. Enemy fire is telegraphed and blocked by real cover.
- Three health points, a brief hit-protection window, and checkpoint retries. Cricket has its own wickets and over restart; losing a cricket wicket does not erase chapter progress.
- Fixed HUD slots show score, delivery, health, heat and shot style. Optional hints have three levels. Touch exposes the same actions without moving the message panel.

## Water direction

Replace generic falling streaks with small accelerated drops, short velocity trails and separate depth layers. A world drop finds the first actual surface below its emitter. Impact produces a crown/small ballistic spray on stone, or an expanding, fading ellipse on water. Water ripples begin at impact positions; they are not unrelated looping circles. Keep the decorative simulation deterministic and pause it with the game.

## Verification plan

Check batting contact and misses, four/six boundaries, six-delivery completion, wicket reset, both shot styles, weapon cooldown/heat, enemy telegraphs, cover occlusion, returned shots, shield openings, physical crane travel, copper contacts, safe checkpoint restoration, hints and touch controls. Verify a complete keyboard route using production physics and inputs. A known solution proves feasibility; first-time difficulty still needs player feedback.

## Verified implementation

The entrance-to-train route completes with production physics and keyboard inputs, all three memories and zero deaths. The automated expert solution takes 211.46 seconds; this is not an estimate for a first playthrough. Its input events and intermediate milestones are saved in `output/chapter-3-route-proof.json`.

Browser checks pass for the cricket, weapons, cover, armour, boss, weighted crane, water impacts, pause, saved inventory and defeated-boss restoration. Factory touch controls fit landscape and portrait phones in the 16:9 stage. Shared checks pass for all 45 chapter checkpoint spawns, fullscreen entry, fixed message slots in Chapters 1–3, hints, living scenery, audible sound and chapter transitions. The existing Chapter 1 and Chapter 2 solution routes still pass.


## Audiovisual revision

The yard, foundry and rooftops now use separate wide paintings, with camera travel and independently animated industrial depth layers. The continuous drone soundscape has been replaced by an original soft piano-and-strings instrumental and distinct bat, ball-bounce and wicket Foley. Music and effects have separate saved volume sliders in Pause. Walking uses articulated legs and planted feet; batting has a full follow-through independent of the hit window. These changes preserve production physics and the 16-run target in both overs. The full keyboard route still completes with all three memories and no deaths.
