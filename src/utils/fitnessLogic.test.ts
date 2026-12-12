import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXERCISE_GUIDES,
  WORKOUT_SESSIONS,
  filterExercises,
  filterWorkouts,
  parseRouteHash,
  validateContactForm,
} from '../data/fitnessData';
import { FITNESS_ASSISTANT_SYSTEM_INSTRUCTION } from './chatValidation';

test('parseRouteHash resolves all five pages and defaults unknown hashes to home', () => {
  assert.equal(parseRouteHash(''), 'home');
  assert.equal(parseRouteHash('#home'), 'home');
  assert.equal(parseRouteHash('#workouts'), 'workouts');
  assert.equal(parseRouteHash('#guide'), 'guide');
  assert.equal(parseRouteHash('#assistant'), 'assistant');
  assert.equal(parseRouteHash('#about'), 'about');
  assert.equal(parseRouteHash('#unknown-route'), 'home');
});

test('filterWorkouts filters by category and every session includes a rest reminder', () => {
  assert.equal(filterWorkouts(WORKOUT_SESSIONS, 'All').length, WORKOUT_SESSIONS.length);
  const mobility = filterWorkouts(WORKOUT_SESSIONS, 'Mobility');
  assert.ok(mobility.length >= 1);
  assert.ok(mobility.every((item) => item.category === 'Mobility'));

  for (const session of WORKOUT_SESSIONS) {
    assert.ok(session.restReminder.trim().length > 10, `${session.id} needs a rest reminder`);
    assert.ok(session.steps.length >= 3, `${session.id} needs guided steps`);
  }
});

test('filterExercises filters by focus area and search query and includes safety tips', () => {
  const upper = filterExercises(EXERCISE_GUIDES, 'Upper Body', '');
  assert.ok(upper.length >= 1);
  assert.ok(upper.every((item) => item.focus === 'Upper Body'));

  const wallPushupSearch = filterExercises(EXERCISE_GUIDES, 'All', 'wall push-ups');
  assert.equal(wallPushupSearch.length, 1);
  assert.equal(wallPushupSearch[0].id, 'wall-pushups');

  const wallMentions = filterExercises(EXERCISE_GUIDES, 'All', 'wall');
  assert.ok(wallMentions.some((item) => item.id === 'wall-pushups'));

  for (const exercise of EXERCISE_GUIDES) {
    assert.ok(exercise.safetyTip.trim().length > 10, `${exercise.id} needs a safety tip`);
  }
});

test('validateContactForm enforces required fields and valid email format', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    topic: 'General',
    message: 'Short',
  });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Alex Morgan',
    email: 'alex@example.com',
    topic: 'Workout Suggestion',
    message: 'I really enjoy the gentle evening stretch session.',
  });
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.errors, {});
});

test('FITNESS_ASSISTANT_SYSTEM_INSTRUCTION includes required safety and rest guardrails', () => {
  const text = FITNESS_ASSISTANT_SYSTEM_INSTRUCTION.toLowerCase();
  assert.match(text, /age-appropriate/);
  assert.match(text, /rest/);
  assert.match(text, /trusted adult/);
  assert.match(text, /never diagnose/);
});
