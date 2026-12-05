import test from 'node:test';
import assert from 'node:assert/strict';
import { removeWhiteBackgroundFromImageData } from './cutout';
import {
  ASSESSMENT_BENEFITS,
  ASSESSMENT_HESITATIONS,
  BENEFITS_TIMELINE,
  BUSINESS_RULES,
  CONSOLIDATED_SCENARIOS,
  DASHBOARD_PILLARS,
  DEMO_TABS,
  FAQ_ITEMS,
  HERO_PERSONAS,
  HOW_IT_WORKS_STAGES,
  HVAC_OEM_BRANDS,
  HVAC_PROBLEMS,
  HVAC_SCENARIOS,
  INTEGRATION_NODES,
  SAMPLE_CALLS,
  SANDBOX_PROMPTS,
  TRUST_METRICS,
  WORKFLOW_OUTCOMES,
} from './data';
import {
  computeCallBrief,
  formatCallClock,
  getActiveTranscriptCueIndex,
  PLANNER_PRESETS,
} from './planner';
import { CALL_VOICE_MANIFESTS } from './callScripts';
import { getRetellDeploymentConfig, RETELL_DEPLOYMENT_CHECKLIST } from './retellConfig';
import { computeTranscriptViewState, isOutcomeConfirmed } from './transcript';

test('removeWhiteBackgroundFromImageData clears border white pixels while keeping interior highlights', () => {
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

  for (let y = 1; y <= 3; y++) {
    for (let x = 1; x <= 3; x++) {
      setPx(x, y, 40, 80, 180, 255);
    }
  }
  setPx(2, 2, 255, 255, 255, 255);

  const bounds = removeWhiteBackgroundFromImageData(data, w, h);

  assert.equal(data[3], 0);
  assert.equal(data[(1 * w + 1) * 4 + 3], 255);
  assert.equal(data[(2 * w + 2) * 4 + 3], 255);
  assert.deepEqual(bounds, { minX: 1, minY: 1, maxX: 3, maxY: 3, width: 3, height: 3 });
});

test('computeCallBrief calculates all 5 V2 HVAC impact formulas accurately', () => {
  const brief = computeCallBrief({
    businessName: '',
    callsPerDay: 20,
    daysPerMonth: 25,
    minutesPerCall: 3,
    missedCallPct: 30,
    recoverablePct: 50,
    conversionRatePct: 40,
    avgJobRevenue: 400,
    tone: 'warm',
  });

  // 20 * 25 = 500 monthly calls
  assert.equal(brief.cleanBusinessName, 'Northline Heating & Air');
  assert.equal(brief.monthlyCalls, 500);
  // 500 * 3 = 1500 min => 25.0 hrs
  assert.equal(brief.monthlyMinutes, 1500);
  assert.equal(brief.monthlyCallWorkloadHours, 25);
  // 500 * 0.30 * 0.50 = 75 recovered calls
  assert.equal(brief.potentialRecoveredCalls, 75);
  // 75 * 0.40 = 30 additional jobs
  assert.equal(brief.potentialAdditionalJobs, 30);
  // 30 * 400 = $12,000 illustrative revenue opportunity
  assert.equal(brief.illustrativeRevenueOpportunity, 12000);
  assert.ok(brief.greetingScript.includes('Northline Heating & Air'));
  assert.ok(brief.briefText.includes('NOT GUARANTEED RESULTS OR PROFIT'));
  assert.equal(brief.greetingScript.includes('Ashley'), false);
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

  const blank = computeTranscriptViewState(repair.turns, 0, false);
  assert.equal(blank.visibleTurns.length, 0);
  assert.equal(blank.activeSpeaker, null);
  assert.equal(isOutcomeConfirmed(repair.outcomeConfirmedAtSec, 0, false), false);

  const opening = computeTranscriptViewState(repair.turns, 0.05, true);
  assert.equal(opening.visibleTurns.length, 1);
  assert.equal(opening.activeSpeaker, 'Ansly');
  assert.equal(opening.visibleTurns[0].visibleWords[0].text, 'Thanks');
  assert.equal(opening.visibleTurns[0].visibleWords[0].isCurrent, true);

  const inPause = computeTranscriptViewState(repair.turns, 6.75, true);
  assert.equal(inPause.visibleTurns.length, 1);
  assert.equal(inPause.isPausedBetweenTurns, true);
  assert.equal(inPause.visibleTurns[0].visibleWords.length, repair.turns[0].words.length);

  const jamieTurn = computeTranscriptViewState(repair.turns, 7.5, true);
  assert.equal(jamieTurn.visibleTurns.length, 2);
  assert.equal(jamieTurn.activeSpeaker, 'Jamie');

  assert.equal(
    isOutcomeConfirmed(repair.outcomeConfirmedAtSec, repair.outcomeConfirmedAtSec - 1, true),
    false,
  );
  assert.equal(
    isOutcomeConfirmed(repair.outcomeConfirmedAtSec, repair.outcomeConfirmedAtSec + 0.1, true),
    true,
  );
  assert.equal(
    isOutcomeConfirmed(quote.outcomeConfirmedAtSec, quote.outcomeConfirmedAtSec + 0.1, true),
    true,
  );
});

test('ansly V2 HVAC funnel datasets satisfy section specifications and contain zero non-HVAC terminology', () => {
  assert.equal(HERO_PERSONAS.length, 4);
  assert.equal(TRUST_METRICS.length, 4);
  assert.equal(HVAC_OEM_BRANDS.length, 6);
  assert.equal(SANDBOX_PROMPTS.owner.length, 4);
  assert.equal(SANDBOX_PROMPTS.customer.length, 4);
  assert.equal(HVAC_PROBLEMS.length, 6);
  assert.equal(DEMO_TABS.length, 5);
  assert.equal(HOW_IT_WORKS_STAGES.length, 4);
  assert.equal(WORKFLOW_OUTCOMES.length, 4);
  assert.equal(HVAC_SCENARIOS.length, 8);
  assert.equal(BENEFITS_TIMELINE.length, 5);
  assert.equal(INTEGRATION_NODES.length, 6);
  assert.equal(BUSINESS_RULES.length, 7);
  assert.equal(PLANNER_PRESETS.length, 4);
  assert.equal(FAQ_ITEMS.length, 12);
  assert.ok(ASSESSMENT_BENEFITS.length >= 4);
  assert.ok(ASSESSMENT_HESITATIONS.length >= 4);

  // Guard against stray salon / ashley leakage in data strings
  const serialized = JSON.stringify({
    HERO_PERSONAS,
    HVAC_PROBLEMS,
    HOW_IT_WORKS_STAGES,
    HVAC_SCENARIOS,
    BENEFITS_TIMELINE,
    BUSINESS_RULES,
    FAQ_ITEMS,
    CONSOLIDATED_SCENARIOS,
    DASHBOARD_PILLARS,
  }).toLowerCase();
  assert.equal(serialized.includes('salon'), false);
  assert.equal(serialized.includes('ashley'), false);
});

test('consolidated product dashboard scenarios and pre-deployment Retell config meet specification', () => {
  assert.equal(CONSOLIDATED_SCENARIOS.length, 7);
  assert.deepEqual(
    CONSOLIDATED_SCENARIOS.map((s) => s.title),
    [
      'New service request',
      'Rescheduling and cancellation',
      'Frustrated customer',
      'Fully booked schedule',
      'After-hours inquiry',
      'Pricing question',
      'Returning customer',
    ],
  );

  const recorded = CONSOLIDATED_SCENARIOS.filter((s) => s.kind === 'recorded');
  const illustrative = CONSOLIDATED_SCENARIOS.filter((s) => s.kind === 'illustrative');
  assert.equal(recorded.length, 2);
  assert.equal(illustrative.length, 5);
  assert.equal(recorded[0].sampleCallId, 'repair-booking');
  assert.equal(recorded[1].sampleCallId, 'quote-followup');

  for (const s of CONSOLIDATED_SCENARIOS) {
    assert.ok(s.turns.length >= 3);
    assert.ok(s.fields.length === 4);
    assert.ok(s.outcomeTitle.length > 0);
    assert.ok(s.shopMeaning.length > 0);
  }

  assert.equal(DASHBOARD_PILLARS.length, 4);

  const retellCfg = getRetellDeploymentConfig();
  assert.equal(retellCfg.isConfigured, false);
  assert.equal(retellCfg.agentId, null);
  assert.equal(retellCfg.environmentLabel, 'Awaiting Retell deployment config');
  assert.equal(retellCfg.tokenEndpoint, '/api/retell/create-web-call');
  assert.ok(RETELL_DEPLOYMENT_CHECKLIST.length >= 3);
});

