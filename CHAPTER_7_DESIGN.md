# VII — The Windroad Riders

The winter engine has restarted the road above the clouds. Tukloo follows Mira’s red courier ribbons through the Windkeepers’ stations. Her parcel holds a replacement star lens for the observatory. The road is broken: the right mount, a repaired machine and a little trust matter more than speed alone.

A red utility rover carries weight. A teal bicycle lends its pedals to generators and a rising ferry. Ash, a patient chestnut horse, trusts a quiet traveller who fills his trough. The patrol machines mistake the parcel for stolen light. Brann, the road’s friendly wrestling keeper, teaches Tukloo to wait through a feint and return a committed grab. After three clean throws, Brann lends the rescue rover. Its mail crate counterweights a bridge. A fresh mount, Moss, carries the last signal toward the observatory.

The final beacon answers: Mira has been here. The next room contains a sky without stars and a moon still turning.

## Twelve linked trials

16,800 units, thirteen checkpoints and three optional memories. A/D steers or walks; Space jumps on foot/bicycle/horse; E mounts, safely dismounts, uses devices or drags cargo; hold L brakes/guards/calms; F parries or counters a wrestling grab; X fires the coil; V changes bicycle gearing. Touch exposes the same actions. Keep fullscreen entry and the fixed 16:9 stage and message slots.

1. Weight the service plate and release the depot.
2. Mount the rover; a real run-up supplies the momentum to break the timber barricade. Weak impacts do not open it.
3. Stop the heavy rover on the weighbridge, hold its brake, then cross the released bridge.
4. Dock the bicycle and pedal in low gear to charge a generator. High gear supplies speed rather than the needed torque.
5. Change to high gear and jump the broken wind viaduct. Headwind and real gaps reward control.
6. Fill Ash’s trough, dismount and hold a quiet stance beside him until he trusts you.
7. Ride Ash over a low hurdle and a broad ravine. A galloping jump has more reach than a standing hop.
8. Use the coil, cover and returned shots to disable the causeway’s two sentries. Keep warm aim tells distinct from cool friendly light.
9. Accept Brann’s friendly wrestling bout. Hold guard, recognise committed grabs rather than feints, and counter three times. Failure resets the bout, not the chapter’s discoveries.
10. Drive beneath the mail loading cradle, hitch its real crate to the rescue rover, tow it to the bridge receiver, detach it and leave its mass on the plate.
11. Dock the next bicycle on the rising ferry and pedal its lift across the shaft. E releases the coupling at the upper bank.
12. Mount Moss, clear the last ravines and charge both observatory beacons with real coil shots. Deliver the courier route.

## Physics and recovery

Mounted actors use the full vehicle width and height for collision, distinct acceleration/friction, and different jump reach. A car cannot bunny-hop. L applies strong braking. Dismounting requires a supported slow stop and a clear place to stand. Mounted drawing replaces the walking pose with seated or pedalling legs. Bicycle wheels/pedals and a horse’s four articulated legs follow simulated movement. Headlights, muzzle flashes and lamps light small areas without washing out the road.

Cargo is an actual box. A hitch constraint places it behind the rover and its mass only counts after detaching on the receiver. The pedestrian bridge remains latched. Moving ferry support carries bike and rider together. Safe retries restore foot dimensions, local accessible mounts, an uncoupled ferry and recoverable unsorted cargo; completed discoveries and disabled sentries persist. Old Chapter 7 snapshots are rejected by layout version.

Robot presentation is shared with Chapter 3: rounded head, white eyes with pupils/blinks, humanoid jointed limbs, breathing, weapon recoil from actual firing timestamps, coloured aim/fire states, shield and grounded collapse. Keep existing Chapter 3 combat timing and projectile collision intact. No decorative rendering may mutate game state.

## Validation

Use isolated mechanism checks plus a full production-keyboard route without actor/state injection. Check mounts and jump differences, real loading/receiver conditions, feint/counter timing, moving support, retry/save recovery, progressive hints, touch actions and fixed 16:9 layout. Recheck existing factory combat and its full keyboard route after replacing its sentry drawing.

Verified results: all twelve trials, three memories, zero deaths and full health through the production-keyboard route (127.76 seconds, a known solution). Chapter III’s existing complete route remains 211.46 seconds with all memories and zero deaths. Mechanism, checkpoint, real touch, fixed UI, audio and browser regression checks pass. Exact art prompts are in `CHAPTER_7_ART_PROMPTS.md`.
