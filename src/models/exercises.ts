import { DeckKey, Exercise, SheetKey, SpriteCoord, TempoKey, TempoPhase } from './types';

export const DECKS: Record<DeckKey, Exercise[]> = {
  warmup: [
    { id: 'wu-1', num: 1, title: 'Jumping Jacks / Brisk March', muscle: 'Full-Body Blood Flow', equip: 'Bodyweight', target: '60 sec', pose: 'jumping-jacks', url: 'https://www.youtube.com/watch?v=uLVt6u15L98', cues: 'Land softly on balls of feet and sweep arms overhead.', breath: 'Rhythmic nasal breathing.', warn: 'Keep knees soft on landing.' },
    { id: 'wu-2', num: 2, title: 'Cat-Cow to Thoracic Reach', muscle: 'Spine & Upper Back', equip: 'Bodyweight', target: '6 reps + 5/side', pose: 'cat-cow', url: 'https://www.youtube.com/watch?v=qSmuPsi1_9g', cues: 'Alternate arching and rounding spine, then rotate elbow toward ceiling.', breath: 'Inhale belly drop; exhale round & twist.', warn: 'Stay within pain-free spinal range.' },
    { id: 'wu-3', num: 3, title: 'Scapular Wall Slides', muscle: 'Shoulders & Rotator Cuffs', equip: 'Bodyweight / Wall', target: '10 circles + 8 slides', pose: 'wall-slides', url: 'https://www.youtube.com/watch?v=tWDGEyMWv10', cues: 'Keep lower back flat against wall and slide wrists upward without shrugging.', breath: 'Inhale arms up; exhale elbows down.', warn: 'Keep ribs tucked—do not arch lower back.' },
    { id: 'wu-4', num: 4, title: "World's Greatest Stretch", muscle: 'Hips, Hamstrings & Spine', equip: 'Bodyweight', target: '4 reps/side', pose: 'worlds-greatest', url: 'https://www.youtube.com/watch?v=-CiWQ2IvY34', cues: 'Deep lunge, opposite hand down, rotate inside arm to ceiling, straighten front leg.', breath: 'Exhale as you reach toward ceiling.', warn: 'Keep back leg strong; do not bounce.' },
    { id: 'wu-5', num: 5, title: 'Bodyweight Squats to Calf Raise', muscle: 'Knees, Ankles & Glutes', equip: 'Bodyweight', target: '12-15 reps', pose: 'squat-calf', url: 'https://www.youtube.com/watch?v=1W0DlNuJbsc', cues: 'Sit hips back with knees over toes, then rise onto tiptoes at the top.', breath: 'Inhale down; exhale onto tiptoes.', warn: 'Keep heels flat during the squat.' }
  ],
  workoutA: [
    { id: 'a-1', num: 1, title: 'Feet-Elevated Decline Push-Ups', muscle: 'Upper & Mid Chest', equip: 'Bodyweight + Chair', target: '3-4 sets, near failure', sets: 4, pose: 'decline-pushup', url: 'https://www.youtube.com/watch?v=5QFjmotLfW4', cues: 'Feet on chair/bed, 45° elbow angle, brace abs and glutes.', breath: 'Inhale lowering; exhale pressing up.', warn: 'Keep shoulders depressed away from ears.' },
    { id: 'a-2', num: 2, title: 'Pull-Ups', muscle: 'Lats Width', equip: 'Pull-Up Bar', target: '3-4 sets, near failure', sets: 4, pose: 'pullup', url: 'https://www.youtube.com/watch?v=l6-aIZTbAR0', cues: 'Start from dead hang, depress shoulder blades, pull elbows to ribs.', breath: 'Inhale at bottom; exhale pulling chin over bar.', warn: 'No swinging or kipping.' },
    { id: 'a-3', num: 3, title: 'Bulgarian Split Squats (5 kg)', muscle: 'Quads & Glutes', equip: '5 kg Dumbbells', target: '3 sets, 10-12/leg', sets: 3, pose: 'bulgarian-split', url: 'https://www.youtube.com/watch?v=hiLF_pF3EJM', cues: 'Back foot top on chair, hip-width stance, drive through front heel.', breath: 'Inhale descending; exhale standing up.', warn: 'Keep front knee tracking over toes.' },
    { id: 'a-4', num: 4, title: 'Single-Leg Romanian Deadlifts (5 kg)', muscle: 'Hamstring Hip Hinge', equip: '5 kg Dumbbells', target: '3 sets, 10-12/leg', sets: 3, pose: 'single-leg-rdl', url: 'https://www.youtube.com/watch?v=R_fJ6H3FlVw', cues: 'Soft standing knee, hinge hips back, keep dumbbell close to shin.', breath: 'Inhale hinging; exhale squeezing glutes tall.', warn: 'Keep hips square; stop before lower back rounds.' },
    { id: 'a-5', num: 5, title: 'Lateral Raises (3 kg)', muscle: 'Side Delts', equip: '3 kg Dumbbells', target: '3 sets, 15-20 reps', sets: 3, pose: 'lateral-raise', url: 'https://www.youtube.com/watch?v=Kl3LEzQ5Zqs', cues: 'Slight 10° torso lean, soft elbows, lift out to shoulder height.', breath: 'Exhale raising; inhale 3s lowering.', warn: 'Do not shrug traps or swing torso.' },
    { id: 'a-6', num: 6, title: 'Hammer Curls (5 kg)', muscle: 'Brachialis & Biceps', equip: '5 kg Dumbbells', target: '3 sets, 12-15 reps', sets: 3, pose: 'hammer-curl', url: 'https://www.youtube.com/watch?v=6JKqBKuGaPc', cues: 'Palms facing each other, elbows pinned strictly to ribs.', breath: 'Exhale curling; inhale lowering slowly.', warn: 'No swinging elbows forward.' },
    { id: 'a-7', num: 7, title: 'Wrist Curls (5 kg) & Reverse Curls (3 kg)', muscle: 'Forearms', equip: '5 kg & 3 kg DBs', target: '3 sets, 12-15 reps', sets: 3, pose: 'wrist-reverse-curl', url: 'https://www.youtube.com/watch?v=sKXqNO2KQp8', cues: 'Palms-up wrist curls on thighs + overhand reverse curls.', breath: 'Exhale curling up; inhale lowering.', warn: 'Use light weight and slow control—no jerking.' },
    { id: 'a-8', num: 8, title: 'Standing Single-Leg Calf Raises (5 kg)', muscle: 'Gastrocnemius', equip: '5 kg Dumbbells', target: '3 sets, 15-20/leg', sets: 3, pose: 'standing-calf', url: 'https://www.youtube.com/watch?v=ElcvJ0kjt6c', cues: 'Straight knee on step edge, drop heel deep, pause 1s at bottom.', breath: 'Inhale heel drop; exhale pressing onto tiptoes.', warn: 'Do not bounce off Achilles tendon.' },
    { id: 'a-9', num: 9, title: 'Hanging Knee Raises', muscle: 'Lower Abs', equip: 'Pull-Up Bar', target: '3 sets, near failure', sets: 3, pose: 'hanging-knee-raise', url: 'https://www.youtube.com/watch?v=l7OroezzX9k', cues: 'Shoulders engaged, curl pelvis upward toward chest.', breath: 'Exhale curling knees up; inhale lowering.', warn: 'Stop at bottom before legs swing behind.' }
  ],
  workoutB: [
    { id: 'b-1', num: 1, title: 'Pike Push-Ups', muscle: 'Front Delts', equip: 'Bodyweight', target: '3 sets, 8-12 reps', sets: 3, pose: 'pike-pushup', url: 'https://www.youtube.com/watch?v=lIZ_C4VJnmc', cues: 'Inverted V with hips high; lower head forward in front of hands.', breath: 'Inhale lowering; exhale pressing up.', warn: 'Keep elbows tucked inward.' },
    { id: 'b-2', num: 2, title: 'Diamond Push-Ups', muscle: 'Lower Chest & Triceps', equip: 'Bodyweight', target: '3 sets, near failure', sets: 3, pose: 'diamond-pushup', url: 'https://www.youtube.com/watch?v=kGhDnFwMY3E', cues: 'Hands together under center of chest, elbows tucked to ribs.', breath: 'Inhale down; exhale up.', warn: 'Widen hands 2-3 inches if wrists hurt.' },
    { id: 'b-3', num: 3, title: 'Chin-Ups', muscle: 'Lats & Biceps', equip: 'Pull-Up Bar', target: '3 sets, near failure', sets: 3, pose: 'chinup', url: 'https://www.youtube.com/watch?v=e1YSApl-QcM', cues: 'Underhand shoulder-width grip, chest proud, pull elbows to hips.', breath: 'Inhale dead hang; exhale clearing bar.', warn: 'Avoid rounding upper back at top.' },
    { id: 'b-4', num: 4, title: 'Single-Arm Dumbbell Rows (5 kg)', muscle: 'Mid-Back Thickness', equip: '5 kg Dumbbells', target: '3 sets, 12-15/arm', sets: 3, pose: 'single-arm-row', url: 'https://www.youtube.com/watch?v=dFzUjzfih7k', cues: 'Flat back braced on chair, row dumbbell in arc to hip pocket.', breath: 'Exhale rowing up; inhale extending.', warn: 'Keep shoulders square—do not twist torso.' },
    { id: 'b-5', num: 5, title: 'Goblet Squats (5 kg) & Reverse Lunges', muscle: 'Quads & Glutes', equip: '5 kg Dumbbells', target: '3 sets, 12-15 / 10-12/leg', sets: 3, pose: 'goblet-lunge', url: 'https://www.youtube.com/watch?v=lRYBbchqxtI', cues: 'Sit deep between heels on squats; step straight back on lunges.', breath: 'Inhale down; exhale standing tall.', warn: 'Keep heels flat on squats.' },
    { id: 'b-6', num: 6, title: 'Towel Sliding Leg Curls & Single-Leg Glute Bridges (5 kg)', muscle: 'Hamstrings & Glutes', equip: '5 kg DB + Towel', target: '3 sets, 10-12 / 12-15', sets: 3, pose: 'sliding-curl-bridge', url: 'https://www.youtube.com/watch?v=kT0OQ48HUq8', cues: 'Heels on towel with hips lifted; drive through heel on bridges.', breath: 'Exhale curling/bridging; inhale lowering.', warn: 'Tuck ribs down—do not arch lower back.' },
    { id: 'b-7', num: 7, title: 'Rear Delt Flyes (3 kg) & Overhead Tricep Extensions (5 kg)', muscle: 'Rear Delts & Tricep Long Head', equip: '3 kg & 5 kg DBs', target: '3 sets, 15-20 reps', sets: 3, pose: 'rear-delt-tricep', url: 'https://www.youtube.com/watch?v=LsT-bR_zxLo', cues: 'Hinge parallel for flyes; elbows tucked by head for overhead ext.', breath: 'Exhale on effort; inhale on return.', warn: 'Keep neck neutral; avoid flaring elbows.' },
    { id: 'b-8', num: 8, title: 'Regular Palms-Up Bicep Curls (5 kg)', muscle: 'Biceps', equip: '5 kg Dumbbells', target: '3 sets, 12-15 reps', sets: 3, pose: 'regular-bicep-curl', url: 'https://www.youtube.com/watch?v=iui51E31sX8', cues: 'Full palms-up grip, elbows pinned vertically at ribs.', breath: 'Exhale curling; inhale 3s lowering.', warn: 'No swinging elbows or leaning back.' },
    { id: 'b-9', num: 9, title: 'Seated Bent-Knee Calf Raises (5 kg)', muscle: 'Soleus', equip: '5 kg Dumbbells', target: '3 sets, 15-20 reps', sets: 3, pose: 'seated-calf', url: 'https://www.youtube.com/watch?v=BxfKOyI8sUg', cues: '90° knees seated, balls of feet on book/step, 5 kg DB on knees.', breath: 'Inhale heel drop; exhale pressing up.', warn: 'Pause 1s at bottom stretch.' },
    { id: 'b-10', num: 10, title: 'Plank, Crunches & Russian Twists', muscle: 'Full Core & Obliques', equip: 'Bodyweight / 5 kg', target: '3 sets, 45-60s / 15-20 reps', sets: 3, pose: 'plank-crunch-twist', url: 'https://www.youtube.com/watch?v=v25dawSzRTM', cues: 'Posterior pelvic tilt on plank; curl ribcage on crunches; rotate torso on twists.', breath: 'Steady breaths on plank; exhale on crunch/twist.', warn: 'Keep fist-gap under chin; plant heels if back tires.' }
  ]
};

export const ALL_EXERCISES: Exercise[] = [
  ...DECKS.warmup,
  ...DECKS.workoutA,
  ...DECKS.workoutB,
];

export const MAIN_EXERCISES: Exercise[] = [
  ...DECKS.workoutA,
  ...DECKS.workoutB,
];

export const SHEET_KEYS: SheetKey[] = ['sheet1', 'sheet2', 'sheet3', 'sheet4'];

export const SPRITE_MAP: Record<string, SpriteCoord> = {
  'a-1': { sheet: 'sheet1', col: 0, row: 0 },
  'a-2': { sheet: 'sheet1', col: 1, row: 0 },
  'a-3': { sheet: 'sheet1', col: 2, row: 0 },
  'a-4': { sheet: 'sheet1', col: 0, row: 1 },
  'a-5': { sheet: 'sheet1', col: 1, row: 1 },
  'a-6': { sheet: 'sheet1', col: 2, row: 1 },
  'a-7': { sheet: 'sheet2', col: 0, row: 0 },
  'a-8': { sheet: 'sheet2', col: 1, row: 0 },
  'a-9': { sheet: 'sheet2', col: 2, row: 0 },
  'wu-1': { sheet: 'sheet2', col: 0, row: 1 },
  'wu-2': { sheet: 'sheet2', col: 1, row: 1 },
  'wu-3': { sheet: 'sheet2', col: 2, row: 1 },
  'wu-4': { sheet: 'sheet3', col: 0, row: 0 },
  'wu-5': { sheet: 'sheet3', col: 1, row: 0 },
  'b-1': { sheet: 'sheet3', col: 2, row: 0 },
  'b-2': { sheet: 'sheet3', col: 0, row: 1 },
  'b-3': { sheet: 'sheet3', col: 1, row: 1 },
  'b-4': { sheet: 'sheet3', col: 2, row: 1 },
  'b-5': { sheet: 'sheet4', col: 0, row: 0 },
  'b-6': { sheet: 'sheet4', col: 1, row: 0 },
  'b-7': { sheet: 'sheet4', col: 2, row: 0 },
  'b-8': { sheet: 'sheet4', col: 0, row: 1 },
  'b-9': { sheet: 'sheet4', col: 1, row: 1 },
  'b-10': { sheet: 'sheet4', col: 2, row: 1 },
};

export const TEMPOS: Record<TempoKey, TempoPhase[]> = {
  '3-1-1': [
    { s: 'L1', l: 'LOWER 1', f: 330, c: '#f59e0b' },
    { s: 'L2', l: 'LOWER 2', f: 310, c: '#f59e0b' },
    { s: 'L3', l: 'LOWER 3', f: 290, c: '#f59e0b' },
    { s: 'HOLD', l: 'PAUSE', f: 440, c: '#78716c' },
    { s: 'UP', l: 'LIFT!', f: 784, c: '#16a34a' },
  ],
  '2-0-1': [
    { s: 'L1', l: 'LOWER 1', f: 330, c: '#f59e0b' },
    { s: 'L2', l: 'LOWER 2', f: 290, c: '#f59e0b' },
    { s: 'UP', l: 'LIFT!', f: 784, c: '#16a34a' },
  ],
  '4-1-1': [
    { s: 'L1', l: 'LOWER 1', f: 340, c: '#f59e0b' },
    { s: 'L2', l: 'LOWER 2', f: 320, c: '#f59e0b' },
    { s: 'L3', l: 'LOWER 3', f: 300, c: '#f59e0b' },
    { s: 'L4', l: 'LOWER 4', f: 280, c: '#f59e0b' },
    { s: 'HOLD', l: 'PAUSE', f: 440, c: '#78716c' },
    { s: 'UP', l: 'LIFT!', f: 784, c: '#16a34a' },
  ],
};