import type { TranscriptCue } from './data';

export type GreetingTone = 'warm' | 'dispatch' | 'executive';

export interface CallPlannerInput {
  businessName: string;
  callsPerDay: number;
  minutesPerCall: number;
  daysPerMonth: number;
  missedCallPct: number;
  recoverablePct: number;
  conversionRatePct: number;
  avgJobRevenue: number;
  tone?: GreetingTone;
}

export interface CallBriefResult {
  cleanBusinessName: string;
  callsPerDay: number;
  minutesPerCall: number;
  daysPerMonth: number;
  missedCallPct: number;
  recoverablePct: number;
  conversionRatePct: number;
  avgJobRevenue: number;
  monthlyCalls: number;
  monthlyMinutes: number;
  monthlyCallWorkloadHours: number;
  potentialRecoveredCalls: number;
  potentialAdditionalJobs: number;
  illustrativeRevenueOpportunity: number;
  tone: GreetingTone;
  greetingScript: string;
  briefText: string;
}

export interface PlannerPreset {
  id: 'owner-operator' | 'small-team' | 'growing-hvac' | 'custom';
  label: string;
  businessName: string;
  callsPerDay: number;
  daysPerMonth: number;
  minutesPerCall: number;
  missedCallPct: number;
  recoverablePct: number;
  conversionRatePct: number;
  avgJobRevenue: number;
  tone: GreetingTone;
}

export const PLANNER_PRESETS: PlannerPreset[] = [
  {
    id: 'owner-operator',
    label: 'Owner-operator',
    businessName: 'Northline Heating & Air',
    callsPerDay: 8,
    daysPerMonth: 24,
    minutesPerCall: 3,
    missedCallPct: 35,
    recoverablePct: 60,
    conversionRatePct: 45,
    avgJobRevenue: 320,
    tone: 'warm',
  },
  {
    id: 'small-team',
    label: 'Small HVAC team',
    businessName: 'Cherry Hill Heating & Cooling',
    callsPerDay: 18,
    daysPerMonth: 25,
    minutesPerCall: 3,
    missedCallPct: 28,
    recoverablePct: 65,
    conversionRatePct: 45,
    avgJobRevenue: 380,
    tone: 'dispatch',
  },
  {
    id: 'growing-hvac',
    label: 'Growing HVAC company',
    businessName: 'Crestline Mechanical & HVAC',
    callsPerDay: 42,
    daysPerMonth: 26,
    minutesPerCall: 4,
    missedCallPct: 22,
    recoverablePct: 70,
    conversionRatePct: 40,
    avgJobRevenue: 450,
    tone: 'executive',
  },
  {
    id: 'custom',
    label: 'Custom business',
    businessName: 'Your HVAC Company',
    callsPerDay: 15,
    daysPerMonth: 22,
    minutesPerCall: 3,
    missedCallPct: 25,
    recoverablePct: 60,
    conversionRatePct: 40,
    avgJobRevenue: 350,
    tone: 'warm',
  },
];

export function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function buildGreetingScript(cleanBusinessName: string, tone: GreetingTone): string {
  switch (tone) {
    case 'dispatch':
      return `“You’ve reached ${cleanBusinessName} dispatch — I’m Ansly, the automated receptionist. Share your service address and whether it’s cooling or heating, and I’ll check our next technician window.”`;
    case 'executive':
      return `“Thank you for calling ${cleanBusinessName}. I’m Ansly, the automated coordinator — are you calling for a service repair, maintenance, or an installation estimate?”`;
    case 'warm':
    default:
      return `“Thanks for calling ${cleanBusinessName}, I’m Ansly. I can collect your heating or cooling issue, check service availability, or arrange a callback from the team — how can I help today?”`;
  }
}

export function computeCallBrief(input: CallPlannerInput): CallBriefResult {
  const cleanBusinessName = input.businessName.trim() || 'Northline Heating & Air';
  const callsPerDay = clampNumber(input.callsPerDay, 1, 500, 18);
  const minutesPerCall = clampNumber(input.minutesPerCall, 1, 30, 3);
  const daysPerMonth = clampNumber(input.daysPerMonth, 1, 31, 25);
  const missedCallPct = clampNumber(input.missedCallPct, 0, 100, 28);
  const recoverablePct = clampNumber(input.recoverablePct, 0, 100, 65);
  const conversionRatePct = clampNumber(input.conversionRatePct, 0, 100, 45);
  const avgJobRevenue = clampNumber(input.avgJobRevenue, 50, 15000, 380);
  const tone: GreetingTone = input.tone ?? 'warm';

  // Exact Section 10 formulas
  const monthlyCalls = callsPerDay * daysPerMonth;
  const monthlyMinutes = monthlyCalls * minutesPerCall;
  const monthlyCallWorkloadHours = Math.round(((monthlyCalls * minutesPerCall) / 60) * 10) / 10;
  const potentialRecoveredCalls =
    Math.round(monthlyCalls * (missedCallPct / 100) * (recoverablePct / 100) * 10) / 10;
  const potentialAdditionalJobs =
    Math.round(potentialRecoveredCalls * (conversionRatePct / 100) * 10) / 10;
  const illustrativeRevenueOpportunity = Math.round(potentialAdditionalJobs * avgJobRevenue);

  const greetingScript = buildGreetingScript(cleanBusinessName, tone);

  const briefText = [
    `ANSLY BY SCALECRAFT — HVAC CALL COVERAGE & IMPACT WORKSHEET`,
    `Business: ${cleanBusinessName}`,
    `Voice style: ${tone}`,
    `----------------------------------------`,
    `ASSUMPTIONS ENTERED`,
    `Incoming calls per day: ${callsPerDay}`,
    `Operating days per month: ${daysPerMonth}`,
    `Average call duration: ${minutesPerCall} min`,
    `Estimated missed-call rate: ${missedCallPct}%`,
    `Assumed recoverable-call rate: ${recoverablePct}%`,
    `Recovered call-to-job conversion rate: ${conversionRatePct}%`,
    `Average revenue per job: $${avgJobRevenue.toLocaleString()}`,
    ``,
    `ILLUSTRATIVE WORKSHEET OUTPUTS (NOT GUARANTEED RESULTS OR PROFIT)`,
    `Monthly calls: ${monthlyCalls.toLocaleString()} calls`,
    `Estimated monthly call workload: ${monthlyCallWorkloadHours} hrs (${monthlyMinutes.toLocaleString()} min)`,
    `Potential recovered calls: ${potentialRecoveredCalls}`,
    `Potential additional jobs: ${potentialAdditionalJobs}`,
    `Illustrative revenue opportunity: $${illustrativeRevenueOpportunity.toLocaleString()}`,
    ``,
    `DISCLOSURE`,
    `Figures are planning illustrations derived strictly from the assumptions above.`,
    `They do not represent guaranteed time savings, actual bookings, or profit.`,
    ``,
    `SAMPLE HVAC GREETING`,
    greetingScript,
  ].join('\n');

  return {
    cleanBusinessName,
    callsPerDay,
    minutesPerCall,
    daysPerMonth,
    missedCallPct,
    recoverablePct,
    conversionRatePct,
    avgJobRevenue,
    monthlyCalls,
    monthlyMinutes,
    monthlyCallWorkloadHours,
    potentialRecoveredCalls,
    potentialAdditionalJobs,
    illustrativeRevenueOpportunity,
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
