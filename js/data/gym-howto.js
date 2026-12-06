// How to do each gym lift and finisher: step-by-step form cues and common
// mistakes. Pure data, keyed by lift id. Written for this app — never paste
// text from other apps, books or sites. Short enough to read between sets.

export const GYM_HOWTO = {
  // ---------------------------------------------------------------- squat --
  'leg-press': {
    steps: [
      'Sit with your back and hips flat on the pad. Feet hip-width on the middle of the platform, toes turned out slightly.',
      'Press the platform up and release the safety handles.',
      'Bend the knees to lower the platform, knees tracking over the toes.',
      'Stop just before your lower back starts to peel off the pad, then press back up without locking the knees hard.',
      'Re-engage the safety handles before you get out.',
    ],
    mistakes: ['Lowering so deep that the hips roll up off the seat.', 'Knees caving inwards on the way up.', 'Snapping the knees straight at the top.'],
  },
  'goblet-squat': {
    steps: [
      'Hold one dumbbell upright against your chest, both hands cupping the top end.',
      'Feet a little wider than hips, toes turned out slightly.',
      'Breathe in and brace, then sit down between your heels, keeping the chest tall.',
      'Go as low as you can while your back stays flat. Elbows end up inside the knees.',
      'Drive up through the whole foot.',
    ],
    mistakes: ['Heels lifting off the floor.', 'The dumbbell drifting away from the chest.', 'Rounding the lower back at the bottom.'],
  },
  'back-squat': {
    steps: [
      'Set the rack hooks at mid-chest height and the safety pins just below your lowest squat depth.',
      'Step under the bar so it sits across your upper back, below the bony bump of the neck. Grip just outside your shoulders.',
      'Stand the bar up, take two or three small steps back, and set your feet as for the goblet squat.',
      'Big breath into the belly, brace, and sit down between your heels with knees following the toes.',
      'Drive up, keeping chest and hips rising together. Breathe out at the top, then reset.',
    ],
    mistakes: ['Skipping the safety pins.', 'Hips shooting up first, which turns the squat into a good morning.', 'Walking the bar out with long, wandering steps.'],
  },
  // ---------------------------------------------------------------- hinge --
  'back-extension': {
    steps: [
      'Set the pad so its top edge sits just below your hip crease, leaving room to bend at the hips.',
      'Hook your heels under the foot rollers and cross your arms over your chest.',
      'Hinge forward at the hips with a flat back until you feel the hamstrings stretch.',
      'Squeeze the glutes to rise until your body forms one straight line, then stop.',
      'Once the top of the range is easy, hold a plate to your chest.',
    ],
    mistakes: ['Arching past straight at the top.', 'The pad set so high that you bend at the waist instead of the hips.', 'Bouncing out of the bottom.'],
  },
  'db-rdl': {
    steps: [
      'Stand tall with a dumbbell in each hand in front of your thighs, knees soft.',
      'Push your hips straight back as if closing a car door with your backside.',
      'Let the dumbbells slide down the front of your legs, back flat and shins nearly vertical.',
      'Stop when you feel a strong hamstring stretch, usually around mid-shin.',
      'Drive the hips forward to stand up, finishing with a glute squeeze.',
    ],
    mistakes: ['Bending the knees until it becomes a squat.', 'Rounding the back to reach lower.', 'Letting the weights swing away from the legs.'],
  },
  'trap-bar-deadlift': {
    steps: [
      'Step into the centre of the bar so the handles line up with the middle of your feet.',
      'Hinge and bend the knees to grip the handles. Arms straight, chest up.',
      'Brace, squeeze the handles and pull the slack out until the bar is just about to move.',
      'Push the floor away, standing up with hips and shoulders rising together.',
      'Lower by pushing the hips back first, under control, all the way to the floor.',
    ],
    mistakes: ['Standing off-centre so the bar tips.', 'Yanking the bar off the floor.', 'Leaning back at the top.'],
  },
  'barbell-deadlift': {
    steps: [
      'Stand with the bar over the middle of your feet, feet about hip-width.',
      'Hinge down and grip just outside your legs. Bend the knees until your shins touch the bar.',
      'Flatten your back, chest up, and pull the slack out of the bar.',
      'Push the floor away, keeping the bar close and dragging it up your legs.',
      'Stand tall without leaning back, then lower the same way: hips back, then knees.',
    ],
    mistakes: ['Starting with the bar too far forward over the toes.', 'Rounding the lower back off the floor.', 'Letting the hips rise before the bar moves.'],
  },
  // ------------------------------------------------------------------ hip --
  'glute-drive': {
    steps: [
      'Sit in the machine with your upper back on the pad and the belt across your hip bones.',
      'Feet flat, about hip-width, so the shins are vertical at the top.',
      'Tuck your chin and keep your ribs down.',
      'Drive through the heels to lift the hips until your torso is level, squeeze the glutes for a second, then lower slowly.',
    ],
    mistakes: ['Arching the lower back to get higher.', 'Feet so close that the quads take over.', 'Rushing the lowering.'],
  },
  'db-hip-thrust': {
    steps: [
      'Sit on the floor with the bottom of your shoulder blades against the long edge of a bench.',
      'Place a dumbbell across your hip crease and hold it steady with both hands.',
      'Feet flat, about hip-width. Tuck the chin.',
      'Drive the hips up until your torso and thighs form a line, squeeze, then lower until your backside nearly touches the floor.',
    ],
    mistakes: ['The bench sliding: push it against a wall or rack.', 'Pushing through the toes.', 'Overarching at the top.'],
  },
  'barbell-hip-thrust': {
    steps: [
      'Set up as for the dumbbell hip thrust, with a padded barbell rolled over your legs to the hip crease.',
      'Hold the bar with both hands just outside the hips.',
      'Tuck the chin, brace and drive through the heels to lift.',
      'Lock out with a glute squeeze, ribs down, then lower under control.',
    ],
    mistakes: ['No pad, so the bar digs in and you hold back.', 'Overarching the back to finish.', 'Shins angled so far forward that the hamstrings cramp.'],
  },
  // ----------------------------------------------------------------- push --
  'chest-press': {
    steps: [
      'Adjust the seat so the handles line up with the middle of your chest.',
      'Sit tall and set the shoulder blades back and down against the pad.',
      'Press the handles out until your arms are straight but not locked.',
      'Return slowly until you feel a light chest stretch, keeping the shoulders back.',
    ],
    mistakes: ['Seat so low that the handles sit at the neck.', 'Shoulders rolling forward at the end of the press.', 'Letting the stack crash between reps.'],
  },
  'db-bench-press': {
    steps: [
      'Sit on the end of a flat bench with the dumbbells on your thighs. Lie back, bringing them up to your chest.',
      'Set the shoulder blades back and down, feet flat on the floor.',
      'Press the dumbbells up over your chest.',
      'Lower to the sides of the chest with forearms vertical and elbows about 45° from your body.',
      'To finish, bring the weights to the chest and sit up with them on your thighs, rather than dropping them out wide.',
    ],
    mistakes: ['Flaring the elbows straight out to the sides.', 'Bouncing the weights at the bottom.', 'Dropping the dumbbells to the side at the end.'],
  },
  'barbell-bench-press': {
    steps: [
      'Set the safety arms just below chest height, or have a spotter. Lie with your eyes under the bar.',
      'Grip slightly wider than your shoulders, shoulder blades pinched, feet planted.',
      'Unrack the bar to straight arms over your shoulders.',
      'Lower to the lower chest with elbows tucked about 45°, touch lightly, then press back up and slightly back towards the rack.',
      'Re-rack by pressing to lockout first, then moving the bar back into the hooks.',
    ],
    mistakes: ['Training without safeties or a spotter.', 'Bouncing the bar off the chest.', 'Feet floating, so the body shifts on the bench.'],
  },
  'shoulder-press-machine': {
    steps: [
      'Set the seat so the handles start around chin height.',
      'Sit with your back flat against the pad and grip the handles.',
      'Press overhead until your arms are almost straight, without shrugging the shoulders to your ears.',
      'Lower slowly back to chin height.',
    ],
    mistakes: ['Seat so low that you start with the hands below the shoulders.', 'Arching away from the back pad.', 'Shrugging through the press.'],
  },
  'db-shoulder-press': {
    steps: [
      'Set a bench upright. Sit with your back against it and the dumbbells at shoulder height, palms forward or slightly in.',
      'Brace the stomach so your lower back stays on the pad.',
      'Press up and slightly in until the arms are straight overhead.',
      'Lower until the dumbbells are level with your ears or chin.',
    ],
    mistakes: ['Arching hard off the bench.', 'Clanging the dumbbells together at the top.', 'Stopping each rep halfway down.'],
  },
  'barbell-ohp': {
    steps: [
      'Set the bar in the rack at upper-chest height. Grip just outside your shoulders, forearms vertical.',
      'Unrack with the bar resting on your front shoulders, feet hip-width.',
      'Squeeze the glutes and brace. Pull your head back slightly and press the bar up past your face.',
      'Once it passes your forehead, move your head forward under the bar and lock out overhead.',
      'Lower back to the front of the shoulders under control.',
    ],
    mistakes: ['Leaning back to turn it into an incline press.', 'Pressing the bar out and around the face.', 'Loose legs and stomach.'],
  },
  'incline-db-press': {
    steps: [
      'Set a bench to a low incline, one or two notches up.',
      'Bring the dumbbells to your shoulders as you lie back. Shoulder blades back, feet flat.',
      'Press up over the upper chest.',
      'Lower to the upper chest with elbows slightly tucked.',
    ],
    mistakes: ['Bench so steep that it becomes a shoulder press.', 'Elbows flared to 90°.', 'Losing control of the weights at the bottom.'],
  },
  // ----------------------------------------------------------------- pull --
  'seated-cable-row': {
    steps: [
      'Sit with your feet braced and knees slightly bent. Take the handle with straight arms.',
      'Sit tall, chest up, shoulders relaxed down.',
      'Pull the handle to your lower ribs, driving the elbows back past the body.',
      'Pause, then let the arms straighten and the shoulder blades spread before the next rep.',
    ],
    mistakes: ['Rocking the torso back and forth to move the weight.', 'Shrugging the shoulders up.', 'Short reps that never let the arms straighten.'],
  },
  'lat-pulldown': {
    steps: [
      'Set the thigh pad so your legs are locked in. Grip the bar a little wider than your shoulders.',
      'Sit with a slight lean back and your chest lifted.',
      'Pull the bar to your upper chest, driving the elbows down towards your back pockets.',
      'Let it rise slowly until your arms are straight and you feel the lats stretch.',
    ],
    mistakes: ['Pulling the bar behind the neck.', 'Swinging back to drag the weight down.', 'Stopping the bar at the chin.'],
  },
  'one-arm-db-row': {
    steps: [
      'Put one knee and the same-side hand on a flat bench, back flat and level.',
      'Hold the dumbbell in the other hand with a straight arm.',
      'Row the dumbbell towards your hip, keeping the elbow close to your side.',
      'Lower until the arm is straight and the shoulder blade stretches forward. Do all reps, then switch sides.',
    ],
    mistakes: ['Twisting the torso open to lift more.', 'Pulling up to the armpit instead of the hip.', 'Back rounding or sagging.'],
  },
  'barbell-row': {
    steps: [
      'Deadlift the bar to standing, then hinge forward with soft knees until your torso is about 45°.',
      'Grip just outside the legs, back flat, bar hanging under the shoulders.',
      'Pull the bar to your lower ribs, elbows back.',
      'Lower under control without letting the torso rise.',
    ],
    mistakes: ['Standing up more each rep to cheat the weight.', 'Rounding the lower back.', 'Jerking the bar up with the hips.'],
  },
  // ----------------------------------------------------------------- legs --
  'leg-curl': {
    steps: [
      'Adjust the machine so your knees line up with its pivot point and the pad sits just above your heels.',
      'Hold the handles and keep your hips pressed down (lying) or back (seated).',
      'Curl the pad as far as you can.',
      'Pause briefly, then lower slowly over about three seconds.',
    ],
    mistakes: ['Hips lifting to finish the curl.', 'Letting the stack drop.', 'Pad set on the calves instead of near the heels.'],
  },
  'leg-extension': {
    steps: [
      'Set the back rest so your knees line up with the machine’s pivot, and the shin pad sits just above your ankles.',
      'Hold the handles and sit back.',
      'Straighten the legs fully and pause for a second at the top.',
      'Lower slowly. Stop short of the stack touching to keep tension.',
    ],
    mistakes: ['Kicking the weight up with momentum.', 'Knees out of line with the pivot.', 'Lifting the hips off the seat.'],
  },
  'db-split-squat': {
    steps: [
      'Hold a dumbbell in each hand. Take a long step forward and lift the back heel, so you are in a staggered stance.',
      'Keep your torso tall and weight mostly on the front foot.',
      'Drop the back knee straight down towards the floor.',
      'Push through the front foot to rise. Finish all reps, then switch legs.',
    ],
    mistakes: ['Stance so short that the front heel lifts.', 'Front knee caving inward.', 'Pushing mostly off the back foot.'],
  },
  'db-walking-lunge': {
    steps: [
      'Hold a dumbbell in each hand and stand tall.',
      'Step forward far enough that the front shin stays close to vertical.',
      'Lower until the back knee nearly touches the floor.',
      'Drive through the front foot and bring the back leg through into the next step. Count reps per leg.',
    ],
    mistakes: ['Tiny steps that load the knee.', 'Wobbling side to side: walk as if on train tracks, not a tightrope.', 'Slamming the back knee into the floor.'],
  },
  'db-bulgarian-split-squat': {
    steps: [
      'Stand about two feet in front of a bench. Rest the top of your back foot on it, laces down.',
      'Hold a dumbbell in each hand, torso tall or leaning slightly forward.',
      'Lower straight down until the front thigh is about level.',
      'Drive up through the front foot. Finish all reps, then switch legs.',
    ],
    mistakes: ['Front foot too close, so the knee jams forward.', 'Pushing off the back foot.', 'Starting too heavy: balance comes first.'],
  },
  // ----------------------------------------------------------------- core --
  'pallof-press': {
    steps: [
      'Set a cable handle at chest height. Stand side-on to the machine and step out until the cable is taut.',
      'Hold the handle at your chest with both hands, feet shoulder-width, knees soft.',
      'Press the handle straight out in front of you and hold for a breath while the cable tries to twist you.',
      'Bring it back to the chest. Finish all reps, then turn around for the other side.',
    ],
    mistakes: ['Letting the hips or shoulders rotate towards the stack.', 'Standing too close, so there is no tension.', 'Holding the breath for the whole set.'],
  },
  'cable-crunch': {
    steps: [
      'Attach a rope to a high pulley. Kneel facing the machine and hold the rope beside your head.',
      'Hinge forward slightly at the hips and hold that hip angle.',
      'Curl your ribs down towards your hips, rounding the spine, elbows heading towards the thighs.',
      'Uncurl slowly back to the start.',
    ],
    mistakes: ['Sitting back on the heels to pull with the hips.', 'Pulling the rope with the arms.', 'Moving fast and losing the curl.'],
  },
  'hanging-knee-raise': {
    steps: [
      'Stand on the captain’s chair steps, back against the pad, forearms on the arm pads, and grip the handles.',
      'Let the legs hang straight and still.',
      'Raise the knees towards the chest, tilting the pelvis up at the top.',
      'Lower slowly until the legs hang straight again, without swinging.',
    ],
    mistakes: ['Swinging the legs to build momentum.', 'Only lifting the thighs to level without curling the pelvis.', 'Shrugging into the arm pads.'],
  },
  'hanging-leg-raise': {
    steps: [
      'Set up on the captain’s chair as for the knee raise.',
      'Keep the legs straight and together.',
      'Raise them to at least hip height, curling the pelvis up at the top.',
      'Lower slowly over about two seconds.',
    ],
    mistakes: ['Bending the knees as you tire.', 'Arching the back off the pad.', 'Dropping the legs fast.'],
  },
  'suitcase-carry': {
    steps: [
      'Pick up one heavy dumbbell from the floor with a flat back, as in a deadlift.',
      'Stand tall with shoulders level and the free arm relaxed or out to the side.',
      'Walk slowly for the prescribed time without leaning towards or away from the weight.',
      'Put it down with a flat back, switch hands and repeat.',
    ],
    mistakes: ['Leaning away to counterbalance.', 'Shrugging the loaded shoulder.', 'Rushing the walk so the weight swings.'],
  },
  'ab-wheel-rollout': {
    steps: [
      'Kneel on a mat with the wheel under your shoulders, arms straight.',
      'Tuck the pelvis slightly and pull the ribs down, as in a plank.',
      'Roll forward slowly, letting the hips follow, only as far as you can keep the back from sagging.',
      'Pull the wheel back towards the knees using the stomach, not by sitting the hips back.',
    ],
    mistakes: ['The lower back sagging at full stretch.', 'Leading with the hips on the way back.', 'Going further than you can control.'],
  },
  // -------------------------------------------------------------- stamina --
  'rower-intervals': {
    steps: [
      'Strap your feet in with the strap across the widest part of the foot. Set the damper to about 4 or 5.',
      'Each stroke: push with the legs, then swing the body back slightly, then pull the handle to the bottom of the ribs.',
      'Return in reverse: arms away, body forward, then bend the knees.',
      'Work hard for the work time, then row gently or rest for the rest time.',
    ],
    mistakes: ['Pulling with the arms before the legs have driven.', 'Damper on 10, which just tires the back.', 'Bending the knees before the handle passes them.'],
  },
  'bike-intervals': {
    steps: [
      'Set the seat so your knee is slightly bent at the bottom of the pedal stroke.',
      'Warm up for two minutes at an easy pace.',
      'For each work interval, raise the resistance or cadence to a level you can just hold.',
      'For the rest interval, spin easy without stopping.',
    ],
    mistakes: ['Seat too low, which loads the knees.', 'Going all-out on the first round and fading.', 'Stopping dead during the rest.'],
  },
  'sled-push': {
    steps: [
      'Load the sled lightly to start. Hold the tall handles with arms long.',
      'Lean in until your body is at about 45°, with a straight line from head to back foot.',
      'Drive with short, quick steps, pushing through the balls of the feet.',
      'Push for the work time, then walk back or rest for the rest time.',
    ],
    mistakes: ['Standing too upright, which pushes the sled into the floor.', 'Long, slow strides.', 'Loading so heavy that it stops moving.'],
  },
}
