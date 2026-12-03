import test from 'node:test';
import assert from 'node:assert/strict';
import { removeWhiteBackgroundFromImageData } from './cutout';
import { ANSLY_QA, DEMO_TABS, SAMPLE_CALLS, VERTICAL_SOLUTIONS, HERO_PERSONAS, FAQ_ITEMS, INTEGRATION_NODES, BUSINESS_RULES } from './data';
import { computeCallBrief, formatCallClock, getActiveTranscriptCueIndex, PLANNER_PRESETS } from './planner';
import { CALL_VOICE_MANIFESTS } from './callScripts';
import { computeTranscriptViewState, isOutcomeConfirmed } from './transcript';

test('removeWhiteBackgroundFromImageData clears border white pixels while keeping interior highlights', () => {
  // 5x5 RGBA image: white border around a 3x3 dark outline holding a white interior highlight at (2,2)
  const w = 5;
  const h = 5;
  const data = new Uint8ClampedArray(w * h * 4);

  const setPx = (x: number, y: number, r: number, g: number, b: number, a = 255) => {
    const off = (y * w + x) * 4;
    data[off] = r;
    data[off + 1] = g;
    data[off + 2] = b;
    data[off + 3] = a;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      setPx(x, y, 255, 255, 255, 255);
    }
  }

  // Dark 3x3 ring (1..3, 1..3)
  for (let y = 1; y <= 3; y++) {
    for (let x = 1; x <= 3; x++) {
      setPx(x, y, 40, 80, 180, 255);
    }
  }
  // Pure white interior eye highlight at (2, 2)
  setPx(2, 2, 255, 255, 255, 255);

  const bounds = removeWhiteBackgroundFromImageData(data, w, h);

  // Corner exterior white pixel should be transparent
  assert.equal(data[3], 0);
  // Dark ring pixel at (1, 1) stays opaque
  assert.equal(data[(1 * w + 1) * 4 + 3], 255);
  // Interior white highlight at (2, 2) stays opaque (enclosed by dark ring)
  assert.equal(data[(2 * w + 2) * 4 + 3], 255);
  // Tight bounding box should be [1..3] -> 3x3
  assert.deepEqual(bounds, { minX: 1, minY: 1, maxX: 3, maxY: 3, width: 3, height: 3 });
});

test('computeCallBrief calculates monthly call coverage, utilization, and greeting tones accurately', () => {
  const defaultBrief = computeCallBrief({
    businessName: '',
    callsPerDay: 15,
    minutesPerCall: 3,
    daysPerMonth: 22,
  });
  assert.equal(defaultBrief.cleanBusinessName, 'Cherry Hill Heating & Cooling');
  assert.equal(defaultBrief.monthlyCalls, 330);
  assert.equal(defaultBrief.monthlyMinutes, 990);
  assert.equal(defaultBrief.hoursSaved, 16.5);
  assert.equal(defaultBrief.missedCallsPrevented, 106);
  assert.equal(defaultBrief.coverageUtilizationPct, 28);
  assert.equal(defaultBrief.recommendedPlan, 'Growth');
  assert.ok(defaultBrief.greetingScript.includes('Cherry Hill Heating & Cooling'));
  assert.ok(defaultBrief.greetingScript.includes('Ansly'));
  assert.equal(defaultBrief.greetingScript.includes('Ashley'), false);

  const starterBrief = computeCallBrief({
    businessName: 'Studio Verde',
    callsPerDay: 5,
    minutesPerCall: 2,
    daysPerMonth: 20,
    tone: 'dispatch',
  });
  assert.equal(starterBrief.monthlyMinutes, 200);
  assert.equal(starterBrief.recommendedPlan, 'Starter');
  assert.ok(starterBrief.greetingScript.includes('dispatch'));

  const scaleBrief = computeCallBrief({
    businessName: 'Metro Group',
    callsPerDay: 60,
    minutesPerCall: 4,
    daysPerMonth: 24,
    tone: 'executive',
  });
  assert.equal(scaleBrief.recommendedPlan, 'Scale');
  assert.ok(scaleBrief.greetingScript.includes('virtual coordinator'));
});

test('transcript cue lookup and clock formatting match sample call timelines', () => {
  const cues = SAMPLE_CALLS['repair-booking'].transcript;
  assert.equal(getActiveTranscriptCueIndex(cues, 0), 0);
  assert.equal(getActiveTranscriptCueIndex(cues, 8), 1);
  assert.equal(getActiveTranscriptCueIndex(cues, 38), 8);
  assert.equal(getActiveTranscriptCueIndex(cues, 64), cues.length - 1);

  assert.equal(formatCallClock(0), '0:00');
  assert.equal(formatCallClock(65), '1:05');
  assert.equal(formatCallClock(75), '1:15');
});

test('word-by-word transcript state starts blank, reveals words cleanly, holds pauses, and confirms outcomes', () => {
  const repair = CALL_VOICE_MANIFESTS['repair-booking'];
  const quote = CALL_VOICE_MANIFESTS['quote-followup'];

  // Blank before Play is pressed
  const blank = computeTranscriptViewState(repair.turns, 0, false);
  assert.equal(blank.visibleTurns.length, 0);
  assert.equal(blank.activeSpeaker, null);
  assert.equal(isOutcomeConfirmed(repair.outcomeConfirmedAtSec, 0, false), false);

  // Opening word when Play begins
  const opening = computeTranscriptViewState(repair.turns, 0.05, true);
  assert.equal(opening.visibleTurns.length, 1);
  assert.equal(opening.activeSpeaker, 'Ansly');
  assert.equal(opening.visibleTurns[0].visibleWords[0].text, 'Thanks');
  assert.equal(opening.visibleTurns[0].visibleWords[0].isCurrent, true);

  // Inter-turn pause after Ansly's opening question (around 6.75s) keeps words visible
  const inPause = computeTranscriptViewState(repair.turns, 6.75, true);
  assert.equal(inPause.visibleTurns.length, 1);
  assert.equal(inPause.isPausedBetweenTurns, true);
  assert.equal(inPause.visibleTurns[0].visibleWords.length, repair.turns[0].words.length);

  // Switches speaker label when Jamie speaks
  const jamieTurn = computeTranscriptViewState(repair.turns, 7.5, true);
  assert.equal(jamieTurn.visibleTurns.length, 2);
  assert.equal(jamieTurn.activeSpeaker, 'Jamie');

  // Outcome triggers right when Ansly confirms booking/callback
  assert.equal(isOutcomeConfirmed(repair.outcomeConfirmedAtSec, repair.outcomeConfirmedAtSec - 1, true), false);
  assert.equal(isOutcomeConfirmed(repair.outcomeConfirmedAtSec, repair.outcomeConfirmedAtSec + 0.1, true), true);
  assert.equal(isOutcomeConfirmed(quote.outcomeConfirmedAtSec, quote.outcomeConfirmedAtSec + 0.1, true), true);
});

test('ansly content dataset covers personas, verticals, workflow nodes, rule toggles, presets, tabs, and FAQs', () => {
  assert.equal(HERO_PERSONAS.length, 3);
  assert.equal(VERTICAL_SOLUTIONS.length, 3);
  assert.equal(INTEGRATION_NODES.length, 6);
  assert.equal(BUSINESS_RULES.length, 5);
  assert.equal(PLANNER_PRESETS.length, 3);
  assert.equal(FAQ_ITEMS.length, 6);
  assert.equal(DEMO_TABS.some((t) => t.id === 'ask-ansly'), true);
  assert.equal(ANSLY_QA.length, 6);
});
