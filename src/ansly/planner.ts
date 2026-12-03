import type { TranscriptCue } from './data';

export type GreetingTone = 'warm' | 'dispatch' | 'executive';

export interface CallPlannerInput {
  businessName: string;
  callsPerDay: number;
  minutesPerCall: number;
  daysPerMonth: number;
  tone?: GreetingTone;
}

export interface CallBriefResult {
  cleanBusinessName: string;
  monthlyCalls: number;
  monthlyMinutes: number;
  hoursSaved: number;
  weeklyHoursSaved: number;
  missedCallsPrevented: number;
  coverageUtilizationPct: number;
  recommendedPlan: 'Starter' | 'Growth' | 'Scale';
  tone: GreetingTone;
  greetingScript: string;
  briefText: string;
}

export interface PlannerPreset {
  id: string;
  label: string;
  businessName: string;
  callsPerDay: number;
  minutesPerCall: number;
  daysPerMonth: number;
  tone: GreetingTone;
}

export const PLANNER_PRESETS: PlannerPreset[] = [
  {
    id: 'hvac',
    label: 'Home Services',
    businessName: 'Cherry Hill Heating & Cooling',
    callsPerDay: 15,
    minutesPerCall: 3,
    daysPerMonth: 22,
    tone: 'dispatch',
  },
  {
    id: 'salon',
    label: 'Salon & Studio',
    businessName: 'Atelier Lumina Studio',
    callsPerDay: 24,
    minutesPerCall: 3,
    daysPerMonth: 26,
    tone: 'warm',
  },
  {
    id: 'office',
    label: 'Multi-Team Office',
    businessName: 'Crestline Property Group',
    callsPerDay: 48,
    minutesPerCall: 4,
    daysPerMonth: 24,
    tone: 'executive',
  },
];

export function clampPositiveInt(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function buildGreetingScript(cleanBusinessName: string, tone: GreetingTone): string {
  switch (tone) {
    case 'dispatch':
      return `“You’ve reached ${cleanBusinessName} dispatch — this is Ansly. Share your address and what needs service, and I’ll lock in our next available technician.”`;
    case 'executive':
      return `“Good day and thank you for calling ${cleanBusinessName}. This is Ansly, your virtual coordinator — how may I schedule or direct your inquiry?”`;
    case 'warm':
    default:
      return `“Thanks for calling ${cleanBusinessName}, this is Ansly. I can book your visit, capture repair notes, or arrange a quick callback — how can I help today?”`;
  }
}

export function computeCallBrief(input: CallPlannerInput): CallBriefResult {
  const cleanBusinessName = input.businessName.trim() || 'Cherry Hill Heating & Cooling';
  const callsPerDay = clampPositiveInt(input.callsPerDay, 1, 500, 15);
  const minutesPerCall = clampPositiveInt(input.minutesPerCall, 1, 30, 3);
  const daysPerMonth = clampPositiveInt(input.daysPerMonth, 1, 31, 22);
  const tone: GreetingTone = input.tone ?? 'warm';

  const monthlyCalls = callsPerDay * daysPerMonth;
  const monthlyMinutes = monthlyCalls * minutesPerCall;
  const hoursSaved = Math.round((monthlyMinutes / 60) * 10) / 10;
  const weeklyHoursSaved = Math.round((hoursSaved / 4.3) * 10) / 10;
  const missedCallsPrevented = Math.max(1, Math.round(monthlyCalls * 0.32));

  let recommendedPlan: CallBriefResult['recommendedPlan'] = 'Starter';
  let tierCapacityMinutes = 500;
  if (monthlyMinutes > 3500) {
    recommendedPlan = 'Scale';
    tierCapacityMinutes = 10000;
  } else if (monthlyMinutes > 500) {
    recommendedPlan = 'Growth';
    tierCapacityMinutes = 3500;
  }

  const coverageUtilizationPct = Math.min(
    100,
    Math.max(8, Math.round((monthlyMinutes / tierCapacityMinutes) * 100)),
  );

  const greetingScript = buildGreetingScript(cleanBusinessName, tone);

  const briefText = [
    `ANSLY AI VOICE RECEPTIONIST BRIEF`,
    `Business: ${cleanBusinessName}`,
    `Voice style: ${tone}`,
    `----------------------------------------`,
    `Daily incoming calls: ${callsPerDay}`,
    `Average minutes per call: ${minutesPerCall}`,
    `Active days per month: ${daysPerMonth}`,
    ``,
    `ESTIMATED COVERAGE`,
    `Monthly calls answered: ${monthlyCalls.toLocaleString()} calls`,
    `Monthly AI voice minutes: ${monthlyMinutes.toLocaleString()} min`,
    `Staff phone time saved: ~${hoursSaved} hrs/mo (${weeklyHoursSaved} hrs/wk)`,
    `Estimated missed calls prevented: ~${missedCallsPrevented} calls/mo`,
    `Recommended tier: ${recommendedPlan} (${coverageUtilizationPct}% tier load)`,
    ``,
    `CUSTOM AI GREETING`,
    greetingScript,
  ].join('\n');

  return {
    cleanBusinessName,
    monthlyCalls,
    monthlyMinutes,
    hoursSaved,
    weeklyHoursSaved,
    missedCallsPrevented,
    coverageUtilizationPct,
    recommendedPlan,
    tone,
    greetingScript,
    briefText,
  };
}

export function getActiveTranscriptCueIndex(cues: TranscriptCue[], elapsedSec: number): number {
  let active = 0;
  for (let i = 0; i < cues.length; i++) {
    if (elapsedSec >= cues[i].atSec) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

export function formatCallClock(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
