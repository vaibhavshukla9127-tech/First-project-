export type PageId = 'home' | 'workouts' | 'guide' | 'assistant' | 'about';

export interface NavItem {
  id: PageId;
  label: string;
  mobileLabel: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', mobileLabel: 'Home' },
  { id: 'workouts', label: 'Workouts', mobileLabel: 'Workouts' },
  { id: 'guide', label: 'Guide', mobileLabel: 'Guide' },
  { id: 'assistant', label: 'AI Assistant', mobileLabel: 'AI Chat' },
  { id: 'about', label: 'About', mobileLabel: 'About' },
];

export const HERO_IMAGE = '/src/assets/images/hero_home_workout_1797060957566.jpg';

export type WorkoutCategory = 'All' | 'Morning' | 'Mobility' | 'Light Cardio' | 'Cool Down';

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  'All',
  'Morning',
  'Mobility',
  'Light Cardio',
  'Cool Down',
];

export interface SessionStep {
  title: string;
  seconds: number;
  kind: 'move' | 'rest';
  cue: string;
}

export interface WorkoutSession {
  id: string;
  title: string;
  category: Exclude<WorkoutCategory, 'All'>;
  durationMinutes: number;
  level: string;
  spaceNeeded: string;
  summary: string;
  restReminder: string;
  image?: string;
  imageAlt?: string;
  steps: SessionStep[];
}

export const WORKOUT_SESSIONS: WorkoutSession[] = [
  {
    id: 'morning-wakeup',
    title: 'Morning Wake-Up Flow',
    category: 'Morning',
    durationMinutes: 8,
    level: 'Gentle Beginner',
    spaceNeeded: 'Standing or Mat',
    summary:
      'A calm sequence of easy reaches, gentle neck and shoulder circles, and slow marching to wake up stiff joints without rushing.',
    restReminder: 'Take a 20-second breather between moves and sip water whenever you like.',
    image: '/src/assets/images/workout_morning_mobility_1797060958634.jpg',
    imageAlt: 'Calm dark navy home stretching corner with a rolled mat and water bottle',
    steps: [
      {
        title: 'Deep Overhead Reach',
        seconds: 40,
        kind: 'move',
        cue: 'Inhale slowly as arms lift overhead, then lower gently with relaxed shoulders.',
      },
      {
        title: 'Shoulder Rolls & Breath',
        seconds: 40,
        kind: 'move',
        cue: 'Roll shoulders smoothly backward, then forward, keeping your neck relaxed.',
      },
      {
        title: 'Rest & Hydrate',
        seconds: 20,
        kind: 'rest',
        cue: 'Shake out your hands, breathe steadily, and pause longer if needed.',
      },
      {
        title: 'Easy Marching in Place',
        seconds: 45,
        kind: 'move',
        cue: 'Lift knees comfortably at a light conversational pace with natural arm swings.',
      },
      {
        title: 'Gentle Side Bends',
        seconds: 40,
        kind: 'move',
        cue: 'Reach lightly to one side, pause for a breath, and switch smoothly.',
      },
    ],
  },
  {
    id: 'gentle-low-impact-cardio',
    title: 'Gentle Low-Impact Rhythm',
    category: 'Light Cardio',
    durationMinutes: 10,
    level: 'Beginner Friendly',
    spaceNeeded: 'Open Floor Space',
    summary:
      'Zero-jumping, knee-friendly stepping movements designed to raise your energy gently while keeping breathing steady and comfortable.',
    restReminder: 'Built-in 25-second rest breaks keep your heart rate comfortable—pause anytime.',
    image: '/src/assets/images/workout_gentle_cardio_1797060958125.jpg',
    imageAlt: 'Minimalist dark home workout space with subtle blue and purple ambient lighting',
    steps: [
      {
        title: 'Side-to-Side Step Touch',
        seconds: 45,
        kind: 'move',
        cue: 'Step smoothly left and right with soft knees and relaxed arms.',
      },
      {
        title: 'Rest & Check Your Breath',
        seconds: 25,
        kind: 'rest',
        cue: 'You should be able to speak in full sentences comfortably.',
      },
      {
        title: 'Heel Taps with Arm Swing',
        seconds: 45,
        kind: 'move',
        cue: 'Tap alternate heels lightly in front while swinging elbows naturally.',
      },
      {
        title: 'Rest & Sip Water',
        seconds: 25,
        kind: 'rest',
        cue: 'Slow down and let your shoulders drop before the next step.',
      },
      {
        title: 'Easy Walk-Out Cool Down',
        seconds: 45,
        kind: 'move',
        cue: 'March slowly in place, letting your pace settle into calm breathing.',
      },
    ],
  },
  {
    id: 'evening-stretch-unwind',
    title: 'Evening Stretch & Unwind',
    category: 'Cool Down',
    durationMinutes: 9,
    level: 'All Ages',
    spaceNeeded: 'Mat or Carpet',
    summary:
      'Slow floor and seated stretches paired with calm breathing to ease everyday tension from school, work, or screen time.',
    restReminder: 'Move slowly and stop short of any sharp stretch—comfort always comes first.',
    image: '/src/assets/images/workout_evening_unwind_1797060958966.jpg',
    imageAlt: 'Serene dark midnight-navy home recovery nook with a cushioned mat',
    steps: [
      {
        title: 'Cat-Cow Spinal Mobility',
        seconds: 45,
        kind: 'move',
        cue: 'On hands and knees, round and gently arch your back in rhythm with your breath.',
      },
      {
        title: 'Rest in Child’s Pose',
        seconds: 30,
        kind: 'rest',
        cue: 'Sit hips comfortably toward heels and let your forehead rest calmly.',
      },
      {
        title: 'Seated Gentle Torso Twist',
        seconds: 45,
        kind: 'move',
        cue: 'Sit tall, turn lightly toward one side for 3 slow breaths, then switch.',
      },
      {
        title: 'Calm Box Breathing',
        seconds: 60,
        kind: 'rest',
        cue: 'Breathe in for 4 counts, hold softly for 4, exhale for 4, rest for 4.',
      },
    ],
  },
  {
    id: 'desk-study-mobility',
    title: 'Desk & Study Mobility Reset',
    category: 'Mobility',
    durationMinutes: 6,
    level: 'All Ages',
    spaceNeeded: 'Next to a Chair',
    summary:
      'A quick standing reset for shoulders, wrists, upper back, and hips after sitting at a desk or using a phone.',
    restReminder: 'Shake out arms and pause for 15 seconds between stretches to keep joints relaxed.',
    steps: [
      {
        title: 'Wrist & Finger Circles',
        seconds: 35,
        kind: 'move',
        cue: 'Draw slow circles with both wrists and gently open and close your fingers.',
      },
      {
        title: 'Chest Opener Stretch',
        seconds: 40,
        kind: 'move',
        cue: 'Interlace fingers gently behind your back or rest hands on hips and lift chest.',
      },
      {
        title: 'Brief Rest Pause',
        seconds: 15,
        kind: 'rest',
        cue: 'Blink, relax your jaw, and take two full breaths.',
      },
      {
        title: 'Standing Hip Circles',
        seconds: 40,
        kind: 'move',
        cue: 'With feet hip-width apart, trace gentle slow circles in each direction.',
      },
    ],
  },
  {
    id: 'core-posture-basics',
    title: 'Core & Posture Foundations',
    category: 'Mobility',
    durationMinutes: 8,
    level: 'Gentle Beginner',
    spaceNeeded: 'Mat or Firm Rug',
    summary:
      'Controlled, low-strain movements that help practice steady posture and gentle trunk stability without crunches or strain.',
    restReminder: 'Rest flat on your back for 25 seconds after each movement to reset your posture.',
    steps: [
      {
        title: 'Gentle Glute Bridge',
        seconds: 40,
        kind: 'move',
        cue: 'Lie on your back with knees bent, lift hips smoothly a few inches, and lower slowly.',
      },
      {
        title: 'Rest & Relax Lower Back',
        seconds: 25,
        kind: 'rest',
        cue: 'Keep knees bent and let your breath move into your belly.',
      },
      {
        title: 'Slow Bird-Dog Reach',
        seconds: 45,
        kind: 'move',
        cue: 'From hands and knees, extend one arm or leg at a time with calm control.',
      },
      {
        title: 'Final Breathing Rest',
        seconds: 30,
        kind: 'rest',
        cue: 'Sit or lie comfortably and notice how relaxed your shoulders feel.',
      },
    ],
  },
  {
    id: 'balance-stability-practice',
    title: 'Everyday Balance Practice',
    category: 'Morning',
    durationMinutes: 7,
    level: 'Beginner Friendly',
    spaceNeeded: 'Near a Wall or Chair',
    summary:
      'Simple supported balance drills using a nearby wall or sturdy chair to practice steady ankles, knees, and focus.',
    restReminder: 'Always keep a sturdy chair or wall within reach and take breaks anytime.',
    steps: [
      {
        title: 'Supported Calf Raises',
        seconds: 40,
        kind: 'move',
        cue: 'Rest fingertips lightly on a wall or chair, rise gently onto toes, and lower slowly.',
      },
      {
        title: 'Rest & Ankle Shake',
        seconds: 20,
        kind: 'rest',
        cue: 'Step away lightly and roll each ankle gently.',
      },
      {
        title: 'Heel-to-Toe Stance',
        seconds: 40,
        kind: 'move',
        cue: 'Stand with one foot slightly ahead of the other, eyes focused on a steady spot.',
      },
      {
        title: 'Supported Single-Foot Lift',
        seconds: 40,
        kind: 'move',
        cue: 'Hold the chair back and lift one foot just an inch off the floor; switch sides halfway.',
      },
    ],
  },
];

export type ExerciseFocus =
  | 'All'
  | 'Warm-Up'
  | 'Upper Body'
  | 'Lower Body'
  | 'Core & Balance'
  | 'Stretching';

export const EXERCISE_FOCUS_AREAS: ExerciseFocus[] = [
  'All',
  'Warm-Up',
  'Upper Body',
  'Lower Body',
  'Core & Balance',
  'Stretching',
];

export interface ExerciseGuideItem {
  id: string;
  name: string;
  focus: Exclude<ExerciseFocus, 'All'>;
  recommendedPace: string;
  setup: string;
  steps: string[];
  techniqueCue: string;
  safetyTip: string;
}

export const EXERCISE_GUIDES: ExerciseGuideItem[] = [
  {
    id: 'marching-in-place',
    name: 'Marching in Place',
    focus: 'Warm-Up',
    recommendedPace: '30–45 seconds at a relaxed pace',
    setup: 'Stand tall with feet hip-width apart on a flat, non-slip surface.',
    steps: [
      'Lift your right knee comfortably while swinging your left arm naturally.',
      'Lower your foot softly onto the floor and switch sides smoothly.',
      'Keep your gaze forward and your breathing even throughout.',
    ],
    techniqueCue: 'Land softly through the whole foot rather than stomping.',
    safetyTip:
      'Hold the back of a sturdy chair if you prefer extra balance support, and slow down if you feel winded.',
  },
  {
    id: 'shoulder-rolls-circles',
    name: 'Shoulder Rolls & Arm Circles',
    focus: 'Warm-Up',
    recommendedPace: '6–8 slow circles each direction',
    setup: 'Stand or sit tall with arms resting comfortably at your sides.',
    steps: [
      'Gently shrug shoulders up toward your ears, roll them back, and let them drop down.',
      'After a few rolls, draw small, comfortable circles with relaxed arms.',
      'Reverse direction slowly without tensing your neck.',
    ],
    techniqueCue: 'Keep circles small and smooth—wider is not better if your shoulders feel tight.',
    safetyTip:
      'Stop immediately if you feel pinching or sharp discomfort in your shoulder joints.',
  },
  {
    id: 'wall-pushups',
    name: 'Wall Push-Ups',
    focus: 'Upper Body',
    recommendedPace: '6–10 slow, controlled repetitions',
    setup: 'Stand an arm’s length from a clear, sturdy wall with palms flat at chest height.',
    steps: [
      'Keep your body in a gentle straight line from head to heels.',
      'Slowly bend your elbows to bring your chest closer to the wall.',
      'Press smoothly back to the starting position without locking your elbows.',
    ],
    techniqueCue: 'Keep elbows angled slightly downward rather than flared straight out to the sides.',
    safetyTip:
      'Wear non-slip footwear or go barefoot on a grippy surface so your feet never slide away from the wall.',
  },
  {
    id: 'chair-assisted-squats',
    name: 'Chair-Assisted Sit-to-Stand',
    focus: 'Lower Body',
    recommendedPace: '6–10 unhurried repetitions',
    setup: 'Stand in front of a sturdy, non-rolling chair with feet about shoulder-width apart.',
    steps: [
      'Shift hips gently back as if sitting down, tapping the chair lightly with control.',
      'Keep your chest upright and knees tracking smoothly in line with your toes.',
      'Press through both feet to stand back up evenly and breathe out.',
    ],
    techniqueCue: 'Lower slowly instead of dropping into the chair.',
    safetyTip:
      'Place the chair against a wall so it cannot shift, and stop if your knees feel strained.',
  },
  {
    id: 'standing-calf-raises',
    name: 'Supported Calf Raises',
    focus: 'Lower Body',
    recommendedPace: '8–12 smooth lifts with pauses',
    setup: 'Stand behind a sturdy chair or facing a wall, resting fingertips lightly for balance.',
    steps: [
      'Press evenly through the balls of your feet to lift both heels slightly off the floor.',
      'Pause briefly at a comfortable height while keeping ankles steady.',
      'Lower heels slowly all the way back down before the next lift.',
    ],
    techniqueCue: 'Keep weight balanced across your whole forefoot rather than rolling outward.',
    safetyTip:
      'Take a break right away if your calves start to cramp or feel overly tight.',
  },
  {
    id: 'bird-dog-reach',
    name: 'Gentle Bird-Dog Reach',
    focus: 'Core & Balance',
    recommendedPace: '4–6 slow reaches per side',
    setup: 'Start on hands and knees on a cushioned mat with wrists under shoulders and knees under hips.',
    steps: [
      'Keep your back neutral and gently tighten your midsection as if bracing for a soft tap.',
      'Slide one foot back along the floor or lift it just a few inches off the mat.',
      'Return slowly to the center, rest a moment, and repeat on the opposite side.',
    ],
    techniqueCue: 'Focus on keeping your hips level rather than lifting your leg high.',
    safetyTip:
      'Place a folded towel under your knees for extra cushion, or practice one limb at a time.',
  },
  {
    id: 'cat-cow-mobility',
    name: 'Cat-Cow Spinal Stretch',
    focus: 'Stretching',
    recommendedPace: '5–8 slow breath-led cycles',
    setup: 'Begin on hands and knees on a soft mat, or seated comfortably in a chair with hands on thighs.',
    steps: [
      'Inhale gently, lift your chest slightly, and look softly forward.',
      'Exhale slowly, round your upper back comfortably, and let your head relax downward.',
      'Move only within a comfortable range that feels soothing.',
    ],
    techniqueCue: 'Let your breath set the speed of every transition.',
    safetyTip:
      'Never force your neck or lower back; skip the kneeling version if your wrists feel sensitive.',
  },
  {
    id: 'box-breathing',
    name: 'Calm Box Breathing',
    focus: 'Stretching',
    recommendedPace: '4–6 relaxed breathing cycles',
    setup: 'Sit comfortably in a chair or lie on a mat with shoulders resting down.',
    steps: [
      'Inhale quietly through your nose for a relaxed count of 4.',
      'Pause gently for a count of 4 without holding tension in your chest.',
      'Exhale smoothly for a count of 4, then rest softly for 4 before repeating.',
    ],
    techniqueCue: 'Shorten the count to 3 seconds if 4 feels too long—breathing should feel effortless.',
    safetyTip:
      'Return to normal natural breathing immediately if you ever feel lightheaded.',
  },
];

export const STARTER_PROMPTS: string[] = [
  'Suggest a gentle 10-minute stretch after sitting at a desk',
  'How can a beginner build a safe home routine with rest days?',
  'What is a simple warm-up before light home movement?',
  'Tips for staying hydrated and pacing myself at home',
];

export function parseRouteHash(hash: string): PageId {
  const cleaned = hash.replace(/^#\/?/, '').trim().toLowerCase();
  switch (cleaned) {
    case 'workouts':
      return 'workouts';
    case 'guide':
      return 'guide';
    case 'assistant':
      return 'assistant';
    case 'about':
      return 'about';
    default:
      return 'home';
  }
}

export function filterWorkouts(
  sessions: WorkoutSession[],
  category: WorkoutCategory
): WorkoutSession[] {
  if (category === 'All') {
    return sessions;
  }
  return sessions.filter((session) => session.category === category);
}

export function filterExercises(
  exercises: ExerciseGuideItem[],
  focus: ExerciseFocus,
  query: string
): ExerciseGuideItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return exercises.filter((item) => {
    const matchesFocus = focus === 'All' || item.focus === focus;
    if (!matchesFocus) return false;
    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.focus.toLowerCase().includes(normalizedQuery) ||
      item.techniqueCue.toLowerCase().includes(normalizedQuery) ||
      item.setup.toLowerCase().includes(normalizedQuery)
    );
  });
}

export interface ContactFormValues {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactValidationResult {
  ok: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!values.email.trim() || !SIMPLE_EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please include a short message (at least 10 characters).';
  }

  return {
    ok: Object.keys(errors).length === 0,
    errors,
  };
}
