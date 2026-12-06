// How to do each skill: step-by-step form cues and common mistakes. Pure data,
// keyed by skill id. Written for this app — never paste text from other apps,
// books or sites. Keep steps short enough to read mid-set on a phone.

export const HOWTO = {
  // ------------------------------------------------------------------ Push --
  'push-wall-pushup': {
    steps: [
      'Stand an arm’s length from a wall, hands on it at chest height, a little wider than your shoulders.',
      'Brace so heels, hips and head form one line.',
      'Bend the elbows to bring your chest towards the wall, elbows angled back rather than flared.',
      'Press back until the arms are straight, keeping the line.',
    ],
    mistakes: ['Hips drifting back so you bend at the waist.', 'Head poking forward to reach the wall first.'],
  },
  'push-incline-pushup': {
    steps: [
      'Hands on a sturdy raised edge — a counter, table or stair — slightly wider than your shoulders.',
      'Walk the feet back until the body is a straight plank.',
      'Lower the chest to the edge with elbows about 45° from the body.',
      'Press away to straight arms. Use a lower surface as the reps get easy.',
    ],
    mistakes: ['Sagging hips or a piked bottom.', 'Stopping halfway instead of touching the edge.', 'Using a surface that can slide.'],
  },
  'push-full-pushup': {
    steps: [
      'Hands on the floor under the shoulders, fingers spread, legs straight behind you.',
      'Squeeze the glutes and brace the stomach to make one rigid plank.',
      'Lower until the chest lightly touches the floor, elbows tracking back at about 45°.',
      'Push the floor away to full lockout, shoulder blades spreading at the top.',
    ],
    mistakes: ['Elbows flaring straight out to the sides.', 'Hips touching down before the chest.', 'Half reps that stop a few centimetres short.'],
  },
  'push-diamond-pushup': {
    steps: [
      'From a push-up plank, bring the hands together under the sternum so thumbs and index fingers form a diamond.',
      'Keep the body rigid and lower the chest towards the hands.',
      'Let the elbows travel back along the ribs, not out wide.',
      'Press to full lockout.',
    ],
    mistakes: ['Wrists collapsing because the hands sit too far forward.', 'Elbows splaying wide, which shifts the work off the triceps.'],
  },
  'push-archer-pushup': {
    steps: [
      'Set the hands about twice shoulder width, fingers turned slightly out.',
      'Shift your weight towards one hand and bend that elbow while the other arm stays straight.',
      'Lower until the chest is near the working hand; the straight arm only steadies.',
      'Press back up and alternate sides, or finish all reps on one side first.',
    ],
    mistakes: ['Bending the "straight" arm to share the load.', 'Twisting the hips towards the working side.'],
  },
  'push-one-arm-pushup': {
    steps: [
      'Feet wide for a stable base, one hand under the chest, the other behind the back.',
      'Brace hard through the trunk and squeeze the glutes to resist rotation.',
      'Lower under control with the elbow tucked close to the ribs.',
      'Press up without letting the hips twist. Start on an incline if the floor is too much.',
    ],
    mistakes: ['Rotating the torso open to cheat the press.', 'Feet too narrow, so balance fails before strength.'],
  },
  'push-bench-dip': {
    steps: [
      'Sit on the edge of a sturdy bench or chair, hands beside the hips, fingers forward.',
      'Slide the hips off the edge, knees bent and feet flat.',
      'Bend the elbows straight back until the upper arms are about parallel to the floor.',
      'Press back up, keeping the shoulders away from the ears.',
    ],
    mistakes: ['Dropping too deep, which strains the front of the shoulder.', 'Shrugging the shoulders up at the bottom.', 'Using a chair that can tip or roll.'],
  },
  'push-bar-dip': {
    steps: [
      'Jump to straight arms on the bars, shoulders pressed down, body slightly forward.',
      'Lower with control, elbows tracking back.',
      'Stop when the upper arms are about parallel to the floor.',
      'Drive up to a full lockout and reset the shoulders before the next rep.',
    ],
    mistakes: ['Going as deep as possible from day one.', 'Swinging the legs to get out of the bottom.'],
  },
  'push-ring-dip': {
    steps: [
      'Support yourself on the rings with straight arms, rings close to the body and turned slightly out.',
      'Lower slowly, keeping the rings tight to the ribs.',
      'Pause at upper arms parallel to the floor.',
      'Press up and finish with the rings turned out and arms locked.',
    ],
    mistakes: ['Letting the rings drift wide, which loads the shoulder joint.', 'Bouncing out of the bottom.'],
  },
  'push-pike-pushup': {
    steps: [
      'Start in a push-up position and walk the feet in until the hips are high, body like an upside-down V.',
      'Look back towards the feet so the head can travel in front of the hands.',
      'Bend the elbows to lower the crown of the head towards the floor, a little ahead of the hands.',
      'Press back to straight arms, pushing the hips up.',
    ],
    mistakes: ['Hips dropping so it turns into a normal push-up.', 'Elbows flaring wide.', 'Landing the forehead instead of the crown.'],
  },

  // ------------------------------------------------------------------ Pull --
  'pull-dead-hang': {
    steps: [
      'Grip the bar just wider than your shoulders, thumbs around it.',
      'Lift the feet and hang with straight arms.',
      'Keep a light pull on the shoulders so they don’t sink right up to the ears.',
      'Breathe steadily and step down before the grip gives out.',
    ],
    mistakes: ['Hanging completely limp in the shoulders.', 'Dropping off at grip failure instead of stepping down.'],
  },
  'pull-aussie-row': {
    steps: [
      'Set a bar or rings at about hip height and lie underneath, gripping just wider than the shoulders.',
      'Straighten the body from heels to head, heels on the floor.',
      'Pull the chest to the bar, squeezing the shoulder blades together.',
      'Lower to straight arms with control.',
    ],
    mistakes: ['Hips sagging so only the chest rises.', 'Pulling with the neck to reach the bar.'],
  },
  'pull-scapular-pull': {
    steps: [
      'Hang from the bar with straight arms.',
      'Without bending the elbows, pull the shoulder blades down and back so the body rises a few centimetres.',
      'Pause, then let the shoulders rise back to a full hang under control.',
    ],
    mistakes: ['Bending the elbows to make the movement bigger.', 'Swinging instead of a clean lift.'],
  },
  'pull-negative-pullup': {
    steps: [
      'Use a step or a jump to get the chin over the bar.',
      'Take your feet off and hold the top for a moment.',
      'Lower as slowly as you can, aiming for five seconds, until the arms are straight.',
      'Step back up for the next rep; don’t try to pull up.',
    ],
    mistakes: ['Dropping fast through the bottom half.', 'Rushing the reps — slow is the whole point here.'],
  },
  'pull-pullup': {
    steps: [
      'Hang with an overhand grip just wider than the shoulders.',
      'Start by pulling the shoulder blades down, then drive the elbows towards the ribs.',
      'Pull until the chin clears the bar without craning the neck.',
      'Lower to a full hang with control.',
    ],
    mistakes: ['Kicking or swinging for momentum.', 'Stopping short of a full hang at the bottom.', 'Reaching the chin up instead of pulling the body up.'],
  },
  'pull-wide-pullup': {
    steps: [
      'Grip about one and a half times shoulder width.',
      'Pull the shoulder blades down first.',
      'Drive the elbows down towards the hips, chest towards the bar.',
      'Lower fully between reps.',
    ],
    mistakes: ['Going so wide that the shoulders ache.', 'Cutting the range short at the top.'],
  },
  'pull-archer-pullup': {
    steps: [
      'Take a wide grip on the bar.',
      'Pull towards one hand while the other arm straightens out along the bar.',
      'Get the chin over the working hand.',
      'Lower with control and switch sides.',
    ],
    mistakes: ['The assisting arm bending and doing half the work.', 'Turning the body instead of pulling straight up.'],
  },
  'pull-one-arm-negative': {
    steps: [
      'Get to the top of a pull-up with both hands, then let go with one.',
      'Hold the top briefly with the working arm, the elbow tight to the body.',
      'Lower as slowly as you can to a straight arm.',
      'End the set as soon as you can’t control the speed.',
    ],
    mistakes: ['Dropping the last third of the way.', 'Doing these before archer pull-ups are solid — elbows need the build-up.'],
  },
  'pull-one-arm-pullup': {
    steps: [
      'Hang from one hand, the free hand on your chest or behind you.',
      'Brace the trunk to stop the body spinning.',
      'Pull the shoulder down, then drive the elbow to the ribs until the chin passes the bar.',
      'Lower under full control.',
    ],
    mistakes: ['Training to failure often — the elbow tendons need recovery.', 'Kipping or twisting to get over.'],
  },
  'pull-doorframe-row': {
    steps: [
      'Stand in an open doorway and grip both sides of the frame at chest height.',
      'Walk the feet forward to just under the frame and lean back with straight arms and a straight body.',
      'Squeeze the shoulder blades together, then bend the elbows to pull the chest towards the frame.',
      'Lower back to straight arms. Feet further forward makes it harder.',
    ],
    mistakes: ['Pulling only with the arms and never moving the shoulder blades.', 'Bending at the hips instead of keeping one line.'],
  },
  'pull-table-row': {
    steps: [
      'Check the table first: it must be solid and must not tip when you pull on one edge.',
      'Lie underneath with the chest below the edge and grip it with both hands.',
      'Straighten the body, heels on the floor, and pull the chest up to the edge.',
      'Lower until the arms are straight.',
    ],
    mistakes: ['Using a light or folding table that can tip on you.', 'Hips sagging so only the chest rises.'],
  },
  'pull-sliding-pulldown': {
    steps: [
      'Lie face down on a smooth floor with arms stretched overhead, hands on the floor (or on a towel if the floor grips).',
      'Put a towel or old t-shirt under the hips and thighs so the body slides.',
      'Press the hands into the floor and pull with the lats to drag the body forward towards the hands.',
      'Walk the hands back out and repeat.',
    ],
    mistakes: ['Bending the elbows a lot so it becomes an arm exercise.', 'Using a floor with too much friction to slide.'],
  },
  'pull-elevated-table-row': {
    steps: [
      'Set up a table row, then put your heels on a chair so the body is level.',
      'Keep the body rigid from heels to head.',
      'Pull the chest to the table edge.',
      'Lower to straight arms with control.',
    ],
    mistakes: ['Hips dropping at the top of each rep.', 'Placing the chair where it can slide.'],
  },
  'pull-table-row-hold': {
    steps: [
      'Set up a table row and pull the chest up to the edge.',
      'Hold that top position: elbows tight to the ribs, shoulder blades squeezed.',
      'Keep the body straight and breathe while you hold.',
      'Lower slowly when the time is up.',
    ],
    mistakes: ['Letting the chest sink a little at a time during the hold.', 'Holding the breath.'],
  },
  'pull-flexed-arm-hang': {
    steps: [
      'Use a step or jump to get the chin above the bar.',
      'Hold that top position with the shoulders pulled down, away from the ears.',
      'Keep the elbows tight and the legs still.',
      'Lower slowly when the time is up.',
    ],
    mistakes: ['Resting the chin on the bar.', 'Shrugging the shoulders up to hold the position.'],
  },
  'pull-lockoff-90': {
    steps: [
      'Pull up to the top, then lower until the elbows are at a right angle.',
      'Hold there with the shoulders down and the body still.',
      'Keep both arms sharing the load evenly.',
      'Lower slowly out of the hold.',
    ],
    mistakes: ['Sinking slowly instead of holding the angle.', 'Swinging the legs to stay up.'],
  },
  'pull-offset-lockoff': {
    steps: [
      'Hang a towel over the bar. One hand grips the bar, the other the towel lower down.',
      'Pull up and hold with the bar arm bent at about 90°.',
      'The towel hand only steadies; the bar arm does the work.',
      'Lower slowly and switch sides. Log the weaker side.',
    ],
    mistakes: ['Pulling hard on the towel so it becomes a two-arm hold.', 'Letting the body rotate away from the bar arm.'],
  },
  'pull-one-arm-lockoff': {
    steps: [
      'Get to the top of a pull-up with both hands, then let go with one.',
      'Hold with the working elbow bent and tight to the body.',
      'Brace the trunk against rotation.',
      'Lower slowly out of the hold — never drop from it. Log the weaker side.',
    ],
    mistakes: ['Attempting it before offset lock-offs are solid.', 'Dropping out of the hold onto a straight arm.'],
  },

  // ------------------------------------------------------------------ Core --
  'core-plank': {
    steps: [
      'Forearms on the floor under the shoulders, legs straight behind you.',
      'Tuck the pelvis slightly, squeeze the glutes and pull the ribs down.',
      'Push the floor away so the upper back doesn’t sag between the shoulder blades.',
      'Breathe steadily for the whole hold.',
    ],
    mistakes: ['Hips sagging towards the floor.', 'Hips piked high to make it easier.', 'Holding the breath.'],
  },
  'core-hollow-hold': {
    steps: [
      'Lie on your back and press the lower back flat into the floor.',
      'Lift the shoulders and legs off the floor, arms reaching past the ears.',
      'Hold a shallow banana shape with the lower back still pressed down.',
      'Bend the knees or bring the arms forward to make it easier.',
    ],
    mistakes: ['The lower back lifting off the floor.', 'Chin tucked hard into the chest.'],
  },
  'core-knee-raise': {
    steps: [
      'Lie on your back, hands by your sides, lower back pressed down.',
      'Bring the knees towards the chest, curling the pelvis off the floor at the top.',
      'Lower the feet slowly until they almost touch the floor.',
    ],
    mistakes: ['Swinging the legs with momentum.', 'Letting the lower back arch as the feet come down.'],
  },
  'core-leg-raise': {
    steps: [
      'Lie on your back with straight legs, lower back pressed into the floor.',
      'Raise the legs together until they are vertical.',
      'Lower them slowly; stop before the lower back starts to lift.',
    ],
    mistakes: ['Dropping the legs quickly.', 'Arching the back at the bottom of the range.'],
  },
  'core-tuck-lsit': {
    steps: [
      'Sit between two sturdy raised surfaces, or on the floor with hands beside the hips.',
      'Lock the elbows and push down so the shoulders drop away from the ears.',
      'Lift the hips and feet, knees tucked to the chest.',
      'Hold, breathing steadily.',
    ],
    mistakes: ['Bent elbows.', 'Shoulders shrugged up instead of pressed down.'],
  },
  'core-hanging-leg-raise': {
    steps: [
      'Hang from the bar with straight arms, shoulders lightly engaged.',
      'Without swinging, raise the straight legs to at least hip height.',
      'Lower slowly and pause at the bottom to kill any swing.',
    ],
    mistakes: ['Using a swing to throw the legs up.', 'Bending the knees as the set gets hard.'],
  },
  'core-lsit': {
    steps: [
      'Set up as for a tuck L-sit.',
      'Push down hard and extend both legs straight out in front.',
      'Lock the knees, point the toes and keep the legs level.',
      'Hold with the shoulders pressed down.',
    ],
    mistakes: ['Knees bending.', 'Leaning far back to balance.'],
  },
  'core-dragon-flag-tuck': {
    steps: [
      'Lie on a bench and grip a solid anchor behind your head.',
      'Roll up onto the upper back so the body rests only on the shoulders, knees tucked.',
      'Lower the body as one piece, keeping the hips extended.',
      'Stop before the lower back touches, then come back up.',
    ],
    mistakes: ['Piking at the hips.', 'Resting the weight on the neck instead of the upper back.', 'An anchor that can move.'],
  },
  'core-dragon-flag': {
    steps: [
      'Set up as for the tuck version.',
      'Extend the legs so the body is one straight line from the shoulders.',
      'Lower slowly as a rigid plank.',
      'Raise back up without bending at the hips.',
    ],
    mistakes: ['Bending at the hips to make it easier.', 'Dropping the last part of the way.'],
  },
  'core-v-sit': {
    steps: [
      'Start from a solid L-sit.',
      'Push down harder and lean the shoulders back slightly.',
      'Lift the straight legs above horizontal towards a V.',
      'Hold briefly, then lower to the L.',
    ],
    mistakes: ['Attempting it without a long L-sit.', 'Bending the knees to get the legs higher.'],
  },
  'core-dead-bug': {
    steps: [
      'Lie on your back with arms straight up and knees bent at 90° over the hips.',
      'Press the lower back into the floor.',
      'Slowly lower one arm overhead and the opposite leg towards the floor.',
      'Return and switch sides. One rep is both sides.',
    ],
    mistakes: ['The lower back arching as the limbs move.', 'Moving fast instead of with control.'],
  },
  'core-side-plank': {
    steps: [
      'Lie on your side with the elbow under the shoulder, legs stacked.',
      'Lift the hips so the body forms a straight line.',
      'Keep the hips high and pushed forward slightly.',
      'Hold, then switch sides. Log the weaker side.',
    ],
    mistakes: ['Hips dropping or drifting back.', 'Shoulder sinking into the elbow.'],
  },
  'core-arch-hold': {
    steps: [
      'Lie face down with arms reaching overhead.',
      'Squeeze the glutes and lift the arms, chest and legs a little off the floor.',
      'Reach long through the fingers and toes; keep the neck in line.',
      'Hold, breathing steadily.',
    ],
    mistakes: ['Cranking the head up to look forward.', 'Bending the knees to lift the feet higher.'],
  },
  'core-hollow-rock': {
    steps: [
      'Get into a hollow hold.',
      'Keep the shape locked and rock gently from the shoulders to the hips.',
      'Each rock forward and back is one rep.',
    ],
    mistakes: ['Losing the shape so the body folds.', 'Swinging the arms to drive the rock.'],
  },

  // ------------------------------------------------------------------ Legs --
  'legs-squat': {
    steps: [
      'Stand with feet about shoulder width, toes turned out slightly.',
      'Sit the hips down and back, knees following the line of the toes.',
      'Go as deep as you can with heels flat and chest up.',
      'Drive up through the whole foot to standing.',
    ],
    mistakes: ['Heels lifting off the floor.', 'Knees caving inwards.'],
  },
  'legs-calf-raise': {
    steps: [
      'Stand with the balls of the feet on a step, heels hanging off.',
      'Lower the heels for a full stretch.',
      'Rise as high as you can and pause at the top.',
    ],
    mistakes: ['Bouncing out of the bottom.', 'Rushing through a small range.'],
  },
  'legs-single-calf-raise': {
    steps: [
      'Stand on one foot on a step, fingertips on a wall for balance only.',
      'Lower the heel for a full stretch.',
      'Rise to the top and pause, then switch legs.',
    ],
    mistakes: ['Pulling on the wall to help.', 'Rolling onto the outside of the foot.'],
  },
  'legs-split-squat': {
    steps: [
      'Take a long stride, back heel lifted.',
      'Lower straight down until the back knee is just above the floor.',
      'Keep the torso upright and the front knee over the foot.',
      'Drive up through the front foot. Finish one side, then the other.',
    ],
    mistakes: ['A stance so short that the front heel lifts.', 'Front knee collapsing inwards.'],
  },
  'legs-jump-squat': {
    steps: [
      'Squat to a comfortable depth.',
      'Drive up explosively and leave the floor.',
      'Land softly on the balls of the feet, sinking into the next squat.',
    ],
    mistakes: ['Landing with stiff legs.', 'Knees caving in on landing.'],
  },
  'legs-bulgarian-split-squat': {
    steps: [
      'Stand in front of a bench or chair and rest the top of the back foot on it.',
      'Lower until the front thigh is about parallel to the floor.',
      'Keep the front shin close to vertical, torso slightly forward.',
      'Drive up through the front heel.',
    ],
    mistakes: ['Standing too close so the knee travels far past the toes.', 'Pushing off the back foot.'],
  },
  'legs-nordic-negative': {
    steps: [
      'Kneel on a cushion and anchor the heels under a heavy sofa or with a partner.',
      'Keep the hips straight so the body is one line from knees to head.',
      'Lean forward as slowly as possible, resisting with the hamstrings.',
      'Catch yourself with your hands and push back up.',
    ],
    mistakes: ['Bending at the hips to shorten the lever.', 'Doing too many — hamstrings get very sore from these.'],
  },
  'legs-assisted-pistol': {
    steps: [
      'Stand on one leg holding a doorframe or post.',
      'Extend the other leg forward and lower into a one-leg squat.',
      'Use the arms only as much as you need.',
      'Stand back up, taking a little less help each week.',
    ],
    mistakes: ['Pulling up with the arms instead of pushing with the leg.', 'The standing knee caving inwards.'],
  },
  'legs-nordic-curl': {
    steps: [
      'Set up as for a Nordic negative.',
      'Lower slowly with hips extended.',
      'From the bottom, pull yourself back up with the hamstrings alone.',
    ],
    mistakes: ['Hinging at the hips to cheat back up.', 'Bouncing off the hands.'],
  },
  'legs-pistol-squat': {
    steps: [
      'Stand on one leg with the other straight out in front.',
      'Reach the arms forward for balance and sit down to full depth.',
      'Keep the free leg off the floor.',
      'Stand up without bouncing.',
    ],
    mistakes: ['The heel lifting — work on ankle mobility.', 'Collapsing at the bottom.'],
  },
  'legs-shrimp-squat': {
    steps: [
      'Stand on one leg and hold the other foot behind you.',
      'Lower until the back knee touches the floor lightly.',
      'Keep the torso fairly upright.',
      'Drive back up through the standing leg.',
    ],
    mistakes: ['Slamming the back knee into the floor.', 'Leaning far forward to balance.'],
  },
  'legs-glute-bridge': {
    steps: [
      'Lie on your back with knees bent and feet flat, hip width apart.',
      'Brace so the ribs stay down.',
      'Push through the heels to lift the hips until knees, hips and shoulders line up.',
      'Squeeze the glutes at the top, then lower.',
    ],
    mistakes: ['Arching the lower back to lift higher.', 'Pushing through the toes.'],
  },
  'legs-single-leg-bridge': {
    steps: [
      'Set up as for a glute bridge, then straighten one leg.',
      'Push through the planted heel to lift the hips.',
      'Keep the hips level at the top.',
      'Lower and repeat, then switch sides.',
    ],
    mistakes: ['The free side of the pelvis dropping.', 'Twisting to get higher.'],
  },
  'legs-cossack-squat': {
    steps: [
      'Take a very wide stance, toes turned out slightly.',
      'Shift your weight over one leg and squat down on it, the other leg straight with toes pointing up.',
      'Keep the heel of the bent leg on the floor.',
      'Push back to the middle and switch sides.',
    ],
    mistakes: ['The heel of the working leg lifting.', 'Folding the chest down onto the thigh.'],
  },

  // -------------------------------------------------------- Shoulder Health --
  'sh-scap-pushup': {
    steps: [
      'Get into a push-up plank with straight arms.',
      'Keeping the elbows locked, let the chest sink so the shoulder blades come together.',
      'Push the floor away so the shoulder blades spread apart and the upper back rounds slightly.',
      'Move slowly through the full range.',
    ],
    mistakes: ['Bending the elbows.', 'Moving the hips instead of the shoulder blades.'],
  },
  'sh-wall-slide': {
    steps: [
      'Stand with your back to a wall, or face it with forearms on it.',
      'Start with the elbows bent at shoulder height.',
      'Slide the arms up the wall as far as you can without shrugging or arching the back.',
      'Slide back down, drawing the shoulder blades down.',
    ],
    mistakes: ['Shrugging the shoulders towards the ears.', 'Arching the lower back to reach higher.'],
  },
  'sh-side-lying-er': {
    steps: [
      'Lie on your side, top elbow bent to 90° and resting on your side, a rolled towel under it.',
      'Keep the elbow pinned and rotate the forearm up towards the ceiling.',
      'Lower slowly. A water bottle adds load when it gets easy.',
      'Finish one side, then the other.',
    ],
    mistakes: ['Lifting the elbow off the body.', 'Rolling the torso back to fake the range.'],
  },
  'sh-prone-ytw': {
    steps: [
      'Lie face down, forehead on a folded towel, arms on the floor.',
      'Lift the arms a little in a Y shape, thumbs up, leading with the shoulder blades.',
      'Lower, then lift in a T, then a W with elbows bent.',
      'One Y, T and W together is one rep.',
    ],
    mistakes: ['Big lifts that arch the back.', 'Shrugging instead of drawing the shoulder blades down.'],
  },
  'sh-reverse-snow-angel': {
    steps: [
      'Lie face down with arms by your sides, hands hovering just off the floor.',
      'Sweep the arms slowly out to the sides and overhead, keeping them hovering.',
      'Turn the palms as needed to stay comfortable, then sweep back.',
    ],
    mistakes: ['Letting the hands rest on the floor halfway.', 'Rushing — slow is the point.'],
  },
  'sh-band-pull-apart': {
    steps: [
      'Hold a light band at shoulder height with straight arms, hands shoulder width apart.',
      'Pull the band apart until it touches the chest, squeezing the shoulder blades together.',
      'Return slowly.',
    ],
    mistakes: ['Bending the elbows to make it easier.', 'Ribs flaring up as the arms go back.'],
  },
  'sh-band-external-rotation': {
    steps: [
      'Anchor a light band at elbow height and stand side-on to it.',
      'With the outside hand, hold the band, elbow at 90° and a towel between elbow and ribs.',
      'Rotate the forearm outwards, keeping the elbow in place.',
      'Return slowly, then switch sides.',
    ],
    mistakes: ['The elbow drifting away from the body.', 'Using a band so heavy that the torso turns.'],
  },
  'sh-band-face-pull': {
    steps: [
      'Anchor a band at head height and hold it with both hands, palms down.',
      'Pull towards your forehead, elbows high and wide.',
      'At the end, rotate the hands back so the knuckles point behind you.',
      'Return slowly.',
    ],
    mistakes: ['Pulling to the chest with low elbows.', 'Leaning back to move the band.'],
  },

  // ---------------------------------------------------------------- Mobility --
  'mob-wrist-prep': {
    steps: [
      'Kneel with your hands on the floor, fingers forward.',
      'Rock the weight gently forward and back over the hands.',
      'Repeat with the fingers pointing sideways and then back towards the knees.',
      'Finish with a few palm-up wrist circles.',
    ],
    mistakes: ['Pushing into sharp pain.', 'Skipping it before handstand or planche work.'],
  },
  'mob-shoulder-dislocate': {
    steps: [
      'Hold a towel or light band with a very wide grip in front of the hips.',
      'With straight arms, lift it overhead and on round behind you as far as is comfortable.',
      'Bring it back the same way.',
      'Narrow the grip only when the full circle is easy.',
    ],
    mistakes: ['Bending the elbows to get through.', 'Narrowing the grip too soon.'],
  },
  'mob-open-book': {
    steps: [
      'Lie on your side with knees bent and stacked, arms straight out in front, palms together.',
      'Keep the knees together and sweep the top arm up and over to the other side.',
      'Let the upper back rotate and the eyes follow the hand.',
      'Return and repeat, then switch sides.',
    ],
    mistakes: ['The knees coming apart.', 'Forcing the arm to the floor.'],
  },
  'mob-deep-squat-hold': {
    steps: [
      'Squat as deep as you can with heels on the floor.',
      'Keep the chest up and use the elbows to ease the knees out.',
      'Relax and breathe into the bottom position.',
      'Hold a doorframe for balance if needed.',
    ],
    mistakes: ['Heels lifting.', 'A rounded back slumping onto the knees.'],
  },
  'mob-hip-flexor-stretch': {
    steps: [
      'Kneel on one knee with the other foot forward.',
      'Tuck the pelvis under and squeeze the glute of the kneeling leg.',
      'Shift forward slightly until you feel a stretch at the front of the hip.',
      'Hold, then switch sides. Log the shorter side.',
    ],
    mistakes: ['Lunging forward with an arched back instead of tucking the pelvis.', 'Kneeling on a hard floor without padding.'],
  },
  'mob-pike-fold': {
    steps: [
      'Stand or sit with the legs together and straight.',
      'Hinge from the hips with a long spine, reaching the chest towards the legs.',
      'Bend the knees a little if the back has to round a lot.',
      'Breathe and let the fold deepen slowly.',
    ],
    mistakes: ['Rounding the back to reach the toes.', 'Bouncing.'],
  },
  'mob-frog-stretch': {
    steps: [
      'Kneel on all fours on a soft surface, knees wide.',
      'Keep the shins parallel and ankles in line with the knees.',
      'Ease the hips back until you feel a stretch in the inner thighs.',
      'Hold, breathing slowly.',
    ],
    mistakes: ['Knees on a hard floor.', 'Forcing the hips back into pain.'],
  },
  'mob-bridge-hold': {
    steps: [
      'Lie on your back, feet flat, hands beside the head with fingers pointing to the shoulders.',
      'Press through the hands and feet to lift into a bridge.',
      'Push the chest towards the wall behind you to open the shoulders.',
      'Hold, then lower carefully onto the upper back.',
    ],
    mistakes: ['All of the bend coming from the lower back.', 'Coming down onto the head.'],
  },
  'mob-pancake': {
    steps: [
      'Sit with the legs wide and straight, knees and toes pointing up.',
      'Tilt the pelvis forward and walk the hands out in front.',
      'Lead with the chest, keeping the spine long.',
      'Hold and breathe.',
    ],
    mistakes: ['Rounding the back to get the head down.', 'Knees rolling inwards.'],
  },

  // ------------------------------------------------------------ Hand Balance --
  'hb-crow': {
    steps: [
      'Squat and plant the hands shoulder width apart, fingers spread.',
      'Bend the elbows slightly and place the knees high on the backs of the upper arms.',
      'Round the upper back and lean forward until the feet float.',
      'Look a little ahead of the hands, not straight down.',
    ],
    mistakes: ['Leaning too far without a cushion in front of you.', 'Knees sliding down the arms.'],
  },
  'hb-wall-plank': {
    steps: [
      'Start in a push-up position with your feet against a wall.',
      'Walk the feet up the wall to about hip height, keeping the arms straight.',
      'Stack the hips over the shoulders and push the floor away.',
      'Hold, then walk down carefully.',
    ],
    mistakes: ['Bent elbows.', 'Sagging between the shoulders.'],
  },
  'hb-wall-handstand-chest': {
    steps: [
      'Walk the feet up the wall while walking the hands towards it.',
      'Get the chest and toes close to the wall with the body straight.',
      'Push tall through the shoulders, ribs pulled in.',
      'Walk down, or turn out sideways to come down.',
    ],
    mistakes: ['An arched back, banana shape.', 'Hands too far from the wall.'],
  },
  'hb-wall-handstand-back': {
    steps: [
      'Place the hands a hand-length from the wall and kick up so the heels land lightly on it.',
      'Push tall and squeeze the legs together.',
      'Try to take the heels off the wall for moments at a time.',
      'Come down the way you went up.',
    ],
    mistakes: ['Leaning the whole body weight onto the wall.', 'Hands too far away, which forces an arch.'],
  },
  'hb-kickup': {
    steps: [
      'Learn to bail first: turn one hand and step out of the handstand sideways.',
      'From a lunge, place the hands and kick the back leg up while the front leg follows.',
      'Use just enough force to reach the stack.',
      'Count a rep for every controlled entry.',
    ],
    mistakes: ['Kicking hard and falling over.', 'Not knowing how to bail before practising.'],
  },
  'hb-freestanding-handstand': {
    steps: [
      'Kick up away from the wall.',
      'Press the fingers into the floor to stop over-balancing; press the heel of the hand to stop under-balancing.',
      'Keep the body stacked and tight.',
      'Bail out with a turn when you lose it.',
    ],
    mistakes: ['Correcting with the hips instead of the hands.', 'Bent elbows.'],
  },
  'hb-wall-hspu-negative': {
    steps: [
      'Get into a chest-to-wall or back-to-wall handstand with a pad under your head.',
      'Lower slowly towards the floor with the elbows angled forward.',
      'Touch the head gently, then come down out of the handstand.',
      'Reset for the next rep.',
    ],
    mistakes: ['Dropping the last stretch onto the head.', 'Elbows flaring wide.'],
  },
  'hb-wall-hspu': {
    steps: [
      'In a wall handstand, lower the head gently to a pad.',
      'Keep the elbows angled forward rather than flared.',
      'Press back to full lockout.',
    ],
    mistakes: ['Kicking off the wall to finish the press.', 'Partial range.'],
  },
  'hb-freestanding-hspu': {
    steps: [
      'Hold a freestanding handstand.',
      'Lower slowly while keeping balance.',
      'Press back up to a stacked handstand.',
    ],
    mistakes: ['Trying it before the freestanding hold is reliable.', 'Losing the stack at the bottom.'],
  },

  // ------------------------------------------------------------ Straight Arm --
  'sa-support-hold': {
    steps: [
      'Use dip bars, parallettes or two sturdy chairs of equal height.',
      'Press up to straight arms with the shoulders pushed down.',
      'Lock the elbows and keep the body still.',
      'Hold, breathing steadily.',
    ],
    mistakes: ['Shoulders shrugged up.', 'Using chairs that can slide apart or tip.'],
  },
  'sa-skin-the-cat': {
    steps: [
      'Hang from rings or a bar.',
      'Tuck the knees and rotate backwards, bringing the legs through the arms.',
      'Lower slowly towards a stretched shoulder position, only as far as is comfortable.',
      'Return the same way.',
    ],
    mistakes: ['Dropping into the stretch quickly.', 'Going deeper than the shoulders allow.'],
  },
  'sa-tuck-back-lever': {
    steps: [
      'From skin the cat, stop when the body is horizontal and facing down.',
      'Keep the knees tucked and the arms straight.',
      'Hold the position level.',
    ],
    mistakes: ['Bending the arms.', 'Hips dropping below horizontal.'],
  },
  'sa-tuck-front-lever': {
    steps: [
      'Hang from the bar and pull the shoulders down.',
      'Tuck the knees to the chest and lift the hips, with straight arms, until the back is level.',
      'Push the bar towards your hips to hold.',
    ],
    mistakes: ['Bending the arms.', 'A rounded back with the hips sagging.'],
  },
  'sa-adv-tuck-back-lever': {
    steps: [
      'From a tuck back lever, open the hips so the back is flat.',
      'Keep the knees bent.',
      'Hold level with straight arms.',
    ],
    mistakes: ['Hips dropping.', 'Arms bending.'],
  },
  'sa-adv-tuck-front-lever': {
    steps: [
      'From a tuck front lever, flatten the back and push the hips back.',
      'Keep the knees bent at about 90°.',
      'Hold level.',
    ],
    mistakes: ['Hips dropping below the shoulders.', 'Bent elbows.'],
  },
  'sa-tuck-planche': {
    steps: [
      'Hands on the floor or parallettes, elbows locked.',
      'Lean the shoulders forward past the hands and push the floor away.',
      'Lift the feet with the knees tucked.',
      'Hold with straight arms.',
    ],
    mistakes: ['Bending the elbows.', 'Not leaning far enough forward.'],
  },
  'sa-back-lever': {
    steps: [
      'Progress from the advanced tuck by extending the legs, often in a straddle first.',
      'Hold the body straight and level.',
      'Keep the arms straight.',
    ],
    mistakes: ['A sagging middle.', 'Training it without solid shoulder preparation.'],
  },
  'sa-straddle-front-lever': {
    steps: [
      'From an advanced tuck front lever, extend the legs out wide.',
      'Keep the hips level with the shoulders.',
      'Hold with straight arms.',
    ],
    mistakes: ['Hips piking up.', 'Bent elbows.'],
  },
  'sa-adv-tuck-planche': {
    steps: [
      'From a tuck planche, open the hips so the back is flat.',
      'Lean further forward to balance.',
      'Hold with straight arms.',
    ],
    mistakes: ['A rounded back.', 'Not leaning enough.'],
  },
  'sa-front-lever': {
    steps: [
      'From a straddle front lever, bring the legs together.',
      'Keep the body in one line, level with the floor.',
      'Hold with straight arms.',
    ],
    mistakes: ['Hips dropping.', 'Bent arms.'],
  },
  'sa-straddle-planche': {
    steps: [
      'From an advanced tuck planche, extend the legs wide.',
      'Lean further forward to balance.',
      'Hold with straight arms.',
    ],
    mistakes: ['Bent elbows.', 'Hips sagging.'],
  },
  'sa-full-planche': {
    steps: [
      'From a straddle planche, bring the legs together.',
      'Lean far forward and keep the body straight.',
      'Hold with straight arms.',
    ],
    mistakes: ['Bent elbows.', 'Piking at the hips.'],
  },

  // ----------------------------------------------------------------- Fingers --
  'fing-repeaters-assisted': {
    steps: [
      'Warm up first: easy pulling, wrist circles, then a few very light hangs.',
      'Put a chair in front of the hangboard. Grip the edge with an open hand and keep your feet on the chair, taking about half your weight.',
      'Hang 7 seconds, rest 3 seconds, six times. That is one set. Do 3 sets with 3 minutes between them.',
      'Every hang should feel comfortable. Take more weight on your feet if it doesn’t.',
    ],
    mistakes: ['Crimping the fingers over the edge.', 'Taking the feet off to make it harder.', 'Training through finger pain.'],
  },
  'fing-repeaters-light': {
    steps: [
      'Warm up as for stage 1.',
      'Same set-up, but only your toes rest on the chair, taking a little weight.',
      'Hang 7 seconds, rest 3 seconds, six times per set; 3 sets with 3 minutes between them.',
      'Use the toes to keep every hang smooth.',
    ],
    mistakes: ['Rushing into this stage.', 'Letting the grip close into a crimp as you tire.'],
  },
  'fing-repeaters-bodyweight': {
    steps: [
      'Warm up as for the earlier stages.',
      'Hang at full bodyweight from a 20 mm edge with an open hand.',
      'Hang 7 seconds, rest 3 seconds, six times per set; 3 sets with 3 minutes between them.',
      'Stop the set if your grip changes or anything hurts.',
    ],
    mistakes: ['Adding weight or a smaller edge on your own schedule.', 'Doing it on the same day as hard climbing.'],
  },
}
