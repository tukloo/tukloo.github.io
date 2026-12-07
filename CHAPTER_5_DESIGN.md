# Chapter V — Beneath the Giant: The Heartwood Pact

## Reddit research before design

Reviewed on 6 December 2026. These are individual community opinions, not representative player research or proof of design quality. The mechanics, characters, story and artwork below are original.

- [How to design a clever puzzle — r/gamedesign](https://www.reddit.com/r/gamedesign/comments/13wsyq8/): search-indexed discussion emphasises learning consequences of consistent mechanics, useful feedback and avoiding tricks. Application: weight depends on distance, growing roots carry actors, and Nim supplies the same one-unit weight wherever he perches. Keep each rule visible.
- [Puzzle games without padding and repetition — r/puzzlevideogames](https://www.reddit.com/r/puzzlevideogames/comments/1tvi19w/): search-indexed comments disagree about repetition, but several value compact challenges and different applications over filler. Application: fourteen short trials combine a small set of mechanics, with a return gondola rather than a long walk through solved rooms. Direct page loading for these two threads was unavailable; indexed discussion excerpts were reviewed.
- [Favourite puzzle games and why — r/puzzlevideogames](https://www.reddit.com/r/puzzlevideogames/comments/1i4l44u/top_3_puzzle_games_of_all_time_and_why/): the accessible thread discusses discovery, atmosphere, secrets, narrative and learning rules that already existed. Application: the locked heartwood door is seen before its purpose is understood, and visited again after the tree and companion have changed its meaning.

## Story

The glowing leaf leads beneath a tree larger than the station. Tukloo finds a teacup caught in a root. For a moment he thinks it is Mira’s: the same crooked blue flower, the same chipped handle. A seed rests inside it.

A little beetle is trapped under the gardener’s root cage. Its belly shines like a green lantern. Tukloo shifts a weight and releases the brake. The beetle opens its wings, circles his scarf, and lands on his shoulder. He calls it Nim.

Three dim lights beat behind the tree’s bark. The door between them bears a drawing of a child and a winged seed. Under it, Mira has written: “Do not wake the giant alone.”

Tukloo’s leaf flute can ask the roots to grow or rest. Nim can wait where Tukloo cannot stand, lending a little weight and a little light. Together they turn the nursery’s balance, carry rain into a dry root, and lure the hollow owl away from the dream cradle. Nothing in the tree needs to be defeated. It needs to be understood.

The seed heart, rain heart and dream heart wake one by one. Sap lanterns light a path back through the canopy. An enormous seed gondola lifts them above the rooms they have changed.

At the old door, Tukloo stands on the child’s mark. Nim settles on the winged seed. The three hearts answer their song. Inside the bark is a memory of Mira watering a seed in a teacup. The giant is not her tree, but it remembers the same small beginning.

A red thread runs onward into a frozen spring. Nim presses one warm seed into Tukloo’s scarf, then follows the newly lit roots home. Tukloo takes the seed toward the stillwater crossing. Small things can carry a very long way.

## Playable chapter

An 11,800-unit layered world, fourteen trials and fourteen checkpoint states. The outbound route explores the roots; a safe, stoppable seed gondola returns above the world to the heartwood door. Three optional memories. Existing movement and forgiving jumps remain.

- L plays GROW / REST on the leaf flute. Roots move continuously and carry their riders. Thorns unfurl under GROW and retract under REST; visible growth and collision agree.
- F asks Nim to perch on a nearby marked branch, or calls him back from any perch. Nim supplies one unit of weight, can hold a root clutch and can lure the owl with his light. His position is animated, not an instant invisible switch.
- E operates mechanisms or drags physical seed/stone weights. H supplies three progressive clues. All actions have touch controls and fixed status text.

| Trial | Discovery or combination |
| --- | --- |
| The long little lever | Place a seed far from the pivot; mass times distance releases the entrance brake. |
| A light in a cage | Leave a real counterweight on the cage plate, then release Nim. |
| First root ascent | Board a resting root and ask it to grow into a real lift. |
| The hollow door | See the three-heart lock; use Nim and your own weight to open the lower route. |
| The nursery balance | A heavier seed and/or Nim’s distant perch supply enough torque for the nursery bridge. |
| The seed heart | Grow three root steps, ask Nim to hold their clutch, then REST the thorn buds before crossing. |
| The rain well | Leave Nim on a pump while routing water to the dry well; ride its watered root upward. |
| The thorn gallery | Rest the flowers to cross, then let Nim hold the rain chime while you grow its heart. |
| The leaf carousel | Observe moving leaves, then REST to freeze a usable crossing. |
| The hollow owl | Put Nim’s protected light on a decoy perch before passing under the owl. |
| The dream cradle | Grow a root lift, let Nim hold it high, then REST the obstructing thorns and reach the shrine. |
| Packing the skyseed | Three hearts, a physical seed cargo and Nim aboard prepare the return gondola. |
| The returning forest | GROW moves the gondola, REST stops it; rise above the old rooms, return and descend to the hub. |
| The heartwood pact | Recombine Nim’s perch, the child’s pressure mark and the tree’s song at the door seen earlier. |

## Fairness and recovery

No global countdown, ammunition or companion damage. The owl is telegraphed and the entry bank is safe. Solved hearts and gates persist. Retry brings Nim back, recovers the ferry cargo and returns the gondola to a supported checkpoint. The final hub checkpoint is protected by its return prerequisite. Chapter 5 uses its own checkpoint proximity and floor tests for the return journey, and its final exit also requires the heartwood lock to be solved. Older layout snapshots restart at the new entrance while best completed scores remain.

Verify an entire route with only production keyboard input. Cover physical growth/carry, real torque, companion arrival at perches, the three hearts, owl behaviour, cargo and return travel, layered checkpoints, hints, saves and touch controls. Known-solution completion demonstrates feasibility, not a first-time duration.


## Verified route

A complete solution using only production keyboard input wakes all three hearts, loads Nim and a physical seed aboard the gondola, returns to the old hub, opens the heartwood door and collects all three optional memories with zero deaths. Its known-solution duration is 138.57 seconds, not a first-play estimate. Input events and milestones are saved in `output/chapter-5-route-proof.json`. Individual browser checks cover companion arrival, actual torque, growth/carry, independent root clutches, routed rain, owl luring, cargo and gondola recovery, all fourteen supported checkpoint states, progressive hints and touch controls.
