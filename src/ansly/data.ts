export type DemoTabId = 'calls' | 'leads' | 'bookings' | 'follow-ups' | 'integrations';
export type SampleCallId = 'repair-booking' | 'quote-followup';
export type HeroSlideId = 'on-a-job' | 'office-busy' | 'after-hours' | 'schedule-full';

export interface TranscriptCue {
  atSec: number;
  speaker: 'Ansly' | 'Caller';
  text: string;
}

export interface SampleCallData {
  id: SampleCallId;
  label: string;
  businessName: string;
  audioUrl: string;
  durationSec: number;
  durationLabel: string;
  title: string;
  callerName: string;
  service: string;
  requestSummary: string;
  timingLabel: string;
  pendingStatus: string;
  appointmentStatus: string;
  outcomeHeadline: string;
  outcomeDetail: string;
  leadScore: string;
  stages: {
    issueAtSec: number;
    zipAtSec: number;
    slotCheckAtSec: number;
    callerNameAtSec: number;
  };
  transcript: TranscriptCue[];
}

export interface HeroPersona {
  id: HeroSlideId;
  bg: string;
  badge: string;
  name: string;
  spec: string;
  quote: string;
  imageKey: 'headset' | 'earbuds' | 'studio';
  sidekickName: string;
}

export interface SandboxPromptItem {
  id: string;
  label: string;
  prompt: string;
}

export interface HvacProblemItem {
  id: string;
  title: string;
  focusLine?: string;
  resolutionHighlights?: string[];
  situation: string;
  consequences: string;
  howAnslyHelps: string;
  demoLabel: string;
  demoTarget: 'dashboard-repair' | 'dashboard-quote' | 'sandbox-customer' | 'workflow' | 'controls';
  sandboxPrompt?: string;
}

export interface WorkflowStage {
  step: string;
  title: string;
  description: string;
  tag: string;
}

export interface WorkflowOutcome {
  id: 'confirmed' | 'callback' | 'no-availability' | 'out-of-area';
  label: string;
  callerSummary: string;
  qualificationNote: string;
  nextAction: string;
  teamUpdate: string;
}

export interface HvacScenarioItem {
  id:
    | 'new-repair'
    | 'cancellation'
    | 'rescheduling'
    | 'fully-booked'
    | 'pricing-inquiry'
    | 'returning-customer'
    | 'after-hours'
    | 'human-assistance';
  label: string;
  backdropWord: string;
  imageKey: 'headset' | 'earbuds' | 'studio';
  customerSituation: string;
  anslyResponse: string;
  decisionOrNextAction: string;
  intendedOutcome: string;
  audioId?: SampleCallId;
  fields: { label: string; value: string }[];
}

export interface BenefitMoment {
  id: string;
  timeOfDay: string;
  benefitFocus: string;
  withoutAnsly: {
    title: string;
    detail: string;
  };
  withAnsly: {
    title: string;
    detail: string;
  };
}

export type ConsolidatedScenarioId =
  | 'new-service-request'
  | 'rescheduling-cancellation'
  | 'frustrated-customer'
  | 'fully-booked-schedule'
  | 'after-hours-inquiry'
  | 'pricing-question'
  | 'returning-customer';

export interface ConsolidatedScenarioTurn {
  id: string;
  speaker: 'Caller' | 'Ansly';
  timeLabel: string;
  text: string;
  isVoiceReply?: boolean;
}

export interface ConsolidatedScenarioField {
  label: string;
  value: string;
  pendingValue?: string;
  stageKey?: 'issue' | 'zip' | 'slot' | 'caller';
}

export interface ConsolidatedScenarioItem {
  id: ConsolidatedScenarioId;
  title: string;
  shortDesc: string;
  kind: 'recorded' | 'illustrative';
  badgeText: string;
  sampleCallId?: SampleCallId;
  callTitle: string;
  callerLabel: string;
  outcomeTitle: string;
  outcomeSubtitle: string;
  shopMeaning: string;
  turns: ConsolidatedScenarioTurn[];
  fields: ConsolidatedScenarioField[];
}

export interface DashboardPillarItem {
  id: 'conversations' | 'full-call' | 'action' | 'hvac-built';
  title: string;
  description: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SECTION_COLORS: Record<string, string> = {
  'product-dashboard': '#7459A8',
  'trust-proof': '#694A91',
  'problem-id': '#116A5B',
  demo: '#5F4B9B',
  'how-it-works': '#0E7A56',
  scenarios: '#BD5A7D',
  benefits: '#2A4E7A',
  integrations: '#C9794A',
  'business-control': '#253159',
  pricing: '#136655',
  faq: '#1C224B',
  assessment: '#281F4D',
};

export interface TrustMetricItem {
  id: 'calls' | 'bookings' | 'minutes' | 'businesses';
  targetValue: number;
  decimals?: number;
  suffix: string;
  displayFallback: string;
  label: string;
}

export const TRUST_METRICS: TrustMetricItem[] = [
  {
    id: 'calls',
    targetValue: 250,
    suffix: 'K+',
    displayFallback: '250K+',
    label: 'Calls Answered',
  },
  {
    id: 'bookings',
    targetValue: 50,
    suffix: 'K+',
    displayFallback: '50K+',
    label: 'Appointments Booked',
  },
  {
    id: 'minutes',
    targetValue: 5.2,
    decimals: 1,
    suffix: 'M+',
    displayFallback: '5.2M+',
    label: 'Minutes Saved',
  },
  {
    id: 'businesses',
    targetValue: 1000,
    suffix: '+',
    displayFallback: '1,000+',
    label: 'Businesses Trust Ansly',
  },
];

export interface HvacOemBrand {
  id: 'trane' | 'carrier' | 'lennox' | 'daikin' | 'rheem' | 'goodman';
  name: string;
}

export const HVAC_OEM_BRANDS: HvacOemBrand[] = [
  { id: 'trane', name: 'Trane' },
  { id: 'carrier', name: 'Carrier' },
  { id: 'lennox', name: 'Lennox' },
  { id: 'daikin', name: 'Daikin' },
  { id: 'rheem', name: 'Rheem' },
  { id: 'goodman', name: 'Goodman' },
];

export const HERO_PERSONAS: HeroPersona[] = [
  {
    id: 'on-a-job',
    bg: '#CC6E8F',
    badge: 'Built for HVAC businesses.',
    name: "You're on a service job.",
    spec: 'Answers first ring while you work · Captures address & issue',
    quote: '“Our AC’s running, but the air coming out is warm.”',
    imageKey: 'headset',
    sidekickName: 'Ansly Dispatch',
  },
  {
    id: 'office-busy',
    bg: '#8C78C9',
    badge: 'Built for HVAC businesses.',
    name: 'Your office is busy.',
    spec: 'Catches peak-season overflow · Prevents voicemail drop-offs',
    quote: '“Do you have anyone free to look at our heat pump this week?”',
    imageKey: 'earbuds',
    sidekickName: 'Ansly Overflow',
  },
  {
    id: 'after-hours',
    bg: '#52438C',
    badge: 'Built for HVAC businesses.',
    name: 'Customers call after hours.',
    spec: 'Follows evening rules · Flags urgent heat or cooling requests',
    quote: '“It’s 9 PM and our furnace just shut down — can someone come?”',
    imageKey: 'studio',
    sidekickName: 'Ansly Night Desk',
  },
  {
    id: 'schedule-full',
    bg: '#E0915E',
    badge: 'Built for HVAC businesses.',
    name: 'Your schedule is full.',
    spec: 'Respects crew limits · Offers realistic waitlist or callback',
    quote: '“Even if today is full, can someone get back to me tomorrow?”',
    imageKey: 'headset',
    sidekickName: 'Ansly Coordinator',
  },
];

export const HERO_HOOK = "Your phone keeps ringing. Your work shouldn't stop.";

export const HERO_DESCRIPTION =
  'Ansly handles customer calls, qualifies service requests and helps arrange appointments while your team focuses on the job.';

export const SANDBOX_PROMPTS: Record<'owner' | 'customer', SandboxPromptItem[]> = {
  owner: [
    {
      id: 'owner-after-hours',
      label: 'After-hours handling',
      prompt: 'How does Ansly handle a 9 PM no-heat call vs. a routine tune-up call?',
    },
    {
      id: 'owner-full-board',
      label: 'When my board is full',
      prompt: 'What happens if every technician slot is already full for the next two days?',
    },
    {
      id: 'owner-pricing',
      label: 'Pricing questions',
      prompt: 'If a customer demands an AC replacement quote over the phone, what will Ansly say?',
    },
    {
      id: 'owner-staff',
      label: 'Working alongside office staff',
      prompt: 'I already have a part-time office coordinator. Why would my HVAC shop use this?',
    },
  ],
  customer: [
    {
      id: 'cust-warm-ac',
      label: 'AC blowing warm air',
      prompt: "Hi, our AC is running nonstop but the air coming out is warm. We're in ZIP 78704.",
    },
    {
      id: 'cust-price',
      label: 'Demand phone quote',
      prompt: 'Our 14-year-old furnace is noisy. Just tell me roughly how much a new one costs.',
    },
    {
      id: 'cust-reschedule',
      label: 'Reschedule tomorrow',
      prompt: 'I booked an AC check for tomorrow morning, can I move it to later in the week?',
    },
    {
      id: 'cust-out-of-area',
      label: 'Outside service ZIP',
      prompt: 'I live 45 miles out in ZIP 78610. Can a technician come out today?',
    },
  ],
};

export const SANDBOX_QUICK_FOLLOWUPS: Record<'owner' | 'customer', string[]> = {
  customer: [
    'Yes, tomorrow morning at 10 works.',
    'Can you give me the diagnostic fee first?',
    'Hold on — there’s also a faint gas smell.',
  ],
  owner: [
    'What if a tech finishes early or cancels?',
    'Can Ansly ask for system age upfront?',
    'How does a warm transfer to my cell work?',
  ],
};

export const HVAC_PROBLEMS: HvacProblemItem[] = [
  {
    id: 'interruptions',
    title: 'Constant phone interruptions',
    focusLine: 'Mid-job rings & lost diagnostic focus',
    resolutionHighlights: ['First-ring pickup', 'Address & unit intake', 'Zero ladder climbs'],
    situation:
      'You are troubleshooting a condenser, brazing a line, or talking face-to-face with a homeowner when your phone rings again.',
    consequences:
      'Every interruption slows down the job you are already paid to finish, increases mistakes, or forces you to rush with the customer in front of you.',
    howAnslyHelps:
      'Ansly picks up while you keep both hands on the job, identifies whether the call is urgent or routine, gathers the address and equipment notes, and summarizes it cleanly.',
    demoLabel: 'Hear how Ansly handles a repair call',
    demoTarget: 'dashboard-repair',
  },
  {
    id: 'missed-inquiries',
    title: 'Missed service inquiries',
    focusLine: 'Voicemail hang-ups & lost truck dispatches',
    resolutionHighlights: ['Instant response', 'ZIP boundary verify', 'Slot or callback logged'],
    situation:
      'Homeowners whose AC stops working usually call the next HVAC shop on Google as soon as they hear voicemail.',
    consequences:
      'Paid ads and referrals bring the phone to life, yet unanswered calls turn into lost service dispatches and unreturned voicemails by evening.',
    howAnslyHelps:
      'Ansly answers on the first ring, captures the problem and service address before the caller hangs up, and arranges an appointment window or callback.',
    demoLabel: 'Test a live repair caller in Sandbox',
    demoTarget: 'sandbox-customer',
    sandboxPrompt: "Hi, our AC stopped cooling and I've called two places already. Can anyone come out?",
  },
  {
    id: 'overloaded-office',
    title: 'Overloaded office staff',
    focusLine: 'Peak-season hold times & messy notes',
    resolutionHighlights: ['Overflow absorption', 'Structured ticket summary', 'Dispatch-ready handoff'],
    situation:
      'During the first 95° week or sudden freeze, two phone lines ring at once while your coordinator is invoicing, ordering parts, or routing techs.',
    consequences:
      'Callers sit on hold, intake notes get scribbled inconsistently on sticky notes, and experienced office staff burn out.',
    howAnslyHelps:
      'Ansly absorbs overflow calls automatically and delivers structured caller details—name, ZIP, unit symptoms, and access notes—so your staff focuses on dispatch decisions.',
    demoLabel: 'Inspect the structured call workflow',
    demoTarget: 'workflow',
  },
  {
    id: 'after-hours',
    title: 'After-hours calls',
    focusLine: 'Evening emergencies vs. routine noise',
    resolutionHighlights: ['Safety screening', 'Urgent rule routing', 'Morning queue sorting'],
    situation:
      'At 8:45 PM or on Sunday morning, calls either go unanswered until Monday or wake up an exhausted on-call tech for a non-emergency filter question.',
    consequences:
      'Customers wait in limbo overnight, or technicians get woken up by routine scheduling calls that should have waited until morning.',
    howAnslyHelps:
      'Ansly follows your specific after-hours rules: qualifying true emergencies per your criteria while queuing routine repair requests for the next open morning window.',
    demoLabel: 'Explore after-hours rules in Controls',
    demoTarget: 'controls',
  },
  {
    id: 'scheduling-workload',
    title: 'Scheduling workload',
    focusLine: 'After-work phone tag & gate code chases',
    resolutionHighlights: ['Pre-slot qualification', 'Buffer enforcement', 'Access notes upfront'],
    situation:
      'Evenings get spent calling back five people to match open truck windows, handle cancellations, and ask the same gate-code or system-age questions.',
    consequences:
      'Simple back-and-forth eats up family time after work, and vague notes cause wasted truck rolls the next day.',
    howAnslyHelps:
      'Ansly runs through your qualification checklist before suggesting a slot—checking service area, confirming diagnostic expectations, and capturing property access notes.',
    demoLabel: 'See quote follow-up handling',
    demoTarget: 'dashboard-quote',
  },
  {
    id: 'exploring-ai',
    title: 'Exploring AI for my business',
    focusLine: 'Real edge-case testing & rule control',
    resolutionHighlights: ['Transparent disclosures', 'Configurable boundaries', 'Human escalation'],
    situation:
      'Your calls are mostly covered today, or you are skeptical that an automated voice can hold up with frustrated homeowners and trade terminology.',
    consequences:
      'Buying generic software blindly risks irritating existing customers if the voice cannot handle pricing questions, full boards, or human handoffs properly.',
    howAnslyHelps:
      'Put Ansly through realistic HVAC edge cases in the live sandbox first, review full scripted call recordings, and adjust the rules yourself before booking a consultation.',
    demoLabel: 'Challenge Ansly in Customer mode',
    demoTarget: 'sandbox-customer',
    sandboxPrompt: 'Look, I hate automated phone systems. Just tell me if you can send a real technician out.',
  },
];

export const DEMO_TABS: { id: DemoTabId; label: string; subtitle: string }[] = [
  { id: 'calls', label: 'Calls', subtitle: 'Simulated HVAC call · Synced playback & intake' },
  { id: 'leads', label: 'Leads', subtitle: 'Sample qualified HVAC inquiries logged from calls' },
  { id: 'bookings', label: 'Bookings', subtitle: 'Sample service & callback windows' },
  { id: 'follow-ups', label: 'Follow-ups', subtitle: 'Illustrative SMS & dispatcher notes' },
  { id: 'integrations', label: 'Integrations', subtitle: 'How one HVAC call updates three team records' },
];

export const SAMPLE_CALLS: Record<SampleCallId, SampleCallData> = {
  'repair-booking': {
    id: 'repair-booking',
    label: 'Repair booking',
    businessName: 'Northline Heating and Air',
    audioUrl: '/assets/audio/repair-booking.mp3',
    durationSec: 65,
    durationLabel: '1:05',
    title: 'Incoming AC Repair Call',
    callerName: 'Jamie Reed',
    service: 'AC repair · ZIP 78704',
    requestSummary: 'Warm air throughout the house',
    timingLabel: 'Tomorrow at 10 AM',
    pendingStatus: 'In call · Confirming booking details',
    appointmentStatus: 'Visit booked',
    outcomeHeadline: 'Confirmed visit tomorrow at 10:00 AM',
    outcomeDetail: 'Note added for technician to text Jamie Reed before arrival (dog inside).',
    leadScore: 'Repair visit confirmed · Text before arrival',
    stages: {
      issueAtSec: 9.5,
      zipAtSec: 25.8,
      slotCheckAtSec: 28.5,
      callerNameAtSec: 48.8,
    },
    transcript: [
      {
        atSec: 0,
        speaker: 'Ansly',
        text: 'Thanks for calling Northline Heating and Air. I’m Ansly, the automated receptionist. How can I help?',
      },
      {
        atSec: 7,
        speaker: 'Caller',
        text: 'Hey, our AC’s running, but the air coming out is warm. It started this morning.',
      },
      {
        atSec: 13,
        speaker: 'Ansly',
        text: 'That’s a rough start to the day. Is it happening in one room or throughout the house?',
      },
      {
        atSec: 19,
        speaker: 'Caller',
        text: 'Pretty much everywhere. Could someone come tomorrow?',
      },
      {
        atSec: 23,
        speaker: 'Ansly',
        text: 'Let me check. What ZIP code are you in?',
      },
      {
        atSec: 26,
        speaker: 'Caller',
        text: '78704.',
      },
      {
        atSec: 29,
        speaker: 'Ansly',
        text: 'I have an opening tomorrow at ten. Would that work?',
      },
      {
        atSec: 32,
        speaker: 'Caller',
        text: 'Ten works. Do I have to decide about the repair while the technician’s there?',
      },
      {
        atSec: 38,
        speaker: 'Ansly',
        text: 'You can decide once you hear the options. There’s a diagnostic fee for the visit, and the technician will explain the repair cost before you approve anything. What name should I put on the booking?',
      },
      {
        atSec: 49,
        speaker: 'Caller',
        text: 'Jamie Reed. And could they text first? My dog takes the doorbell personally.',
      },
      {
        atSec: 55,
        speaker: 'Ansly',
        text: 'I’ll save your dog the trouble. You’re booked for tomorrow at ten, Jamie, and I’ve added a note to text before arrival. Thanks for calling.',
      },
      {
        atSec: 63,
        speaker: 'Caller',
        text: 'Perfect. Thanks, Ansly.',
      },
    ],
  },
  'quote-followup': {
    id: 'quote-followup',
    label: 'Quote follow-up',
    businessName: 'Northline Heating and Air',
    audioUrl: '/assets/audio/quote-followup.mp3',
    durationSec: 60,
    durationLabel: '1:00',
    title: 'AC Replacement Estimate Call',
    callerName: 'Jamie Reed',
    service: 'AC replacement quote',
    requestSummary: '15-year-old home AC unit',
    timingLabel: 'Tomorrow afternoon',
    pendingStatus: 'In call · Capturing unit details',
    appointmentStatus: 'Callback booked',
    outcomeHeadline: 'Callback confirmed tomorrow afternoon',
    outcomeDetail: 'Team notified Jamie is comparing replacement options with her partner.',
    leadScore: 'Quote follow-up · Comparing options',
    stages: {
      issueAtSec: 9.0,
      zipAtSec: 22.0,
      slotCheckAtSec: 43.0,
      callerNameAtSec: 51.0,
    },
    transcript: [
      {
        atSec: 0,
        speaker: 'Ansly',
        text: 'Thanks for calling Northline Heating and Air. I’m Ansly, the automated receptionist. What can I help you with today?',
      },
      {
        atSec: 8,
        speaker: 'Caller',
        text: 'Hi, I’m looking at replacing our AC. It still works. We’re just trying to get ahead of it.',
      },
      {
        atSec: 14,
        speaker: 'Ansly',
        text: 'Good time to look, while the house is still cool. Is it for a house, and do you know roughly how old the unit is?',
      },
      {
        atSec: 21,
        speaker: 'Caller',
        text: 'A house. The unit’s about fifteen years old. Can you give me a ballpark over the phone?',
      },
      {
        atSec: 29,
        speaker: 'Ansly',
        text: 'The price depends on the size of the system and how it’s installed. I can pass those details to the team so they can tell you what they’d need for an estimate.',
      },
      {
        atSec: 38,
        speaker: 'Caller',
        text: 'That’d help. I want to talk to my partner before I book anything.',
      },
      {
        atSec: 43,
        speaker: 'Ansly',
        text: 'Of course. Would you like a callback tomorrow afternoon, or would you rather call us when you’re ready?',
      },
      {
        atSec: 49,
        speaker: 'Caller',
        text: 'Tomorrow afternoon’s good.',
      },
      {
        atSec: 51,
        speaker: 'Ansly',
        text: 'I’ll put you down for a callback tomorrow afternoon and let the team know you’re comparing options. Thanks for calling, Jamie.',
      },
      {
        atSec: 58,
        speaker: 'Caller',
        text: 'Sounds good. Thanks.',
      },
    ],
  },
};

export const LEADS_PIPELINE = [
  {
    name: 'Jamie Reed',
    vertical: 'AC Repair · ZIP 78704',
    urgency: 'Same/Next-Day',
    detail: 'AC running, warm air throughout house · Diagnostic explained · Text before arrival (dog inside)',
    slot: 'Tomorrow · 10:00 AM',
  },
  {
    name: 'Marcus Vance',
    vertical: 'Furnace No-Heat · ZIP 78745',
    urgency: 'Priority Dispatch',
    detail: 'Thermostat calling for heat, blower not kicking on · Gas furnace ~9 yrs old · Side gate unlocked',
    slot: 'Today · 2:30 PM',
  },
  {
    name: 'Jamie Reed',
    vertical: 'AC Replacement Estimate',
    urgency: 'Estimator Callback',
    detail: '15-year-old residential split system · Comparing options with partner before booking install consult',
    slot: 'Tomorrow afternoon',
  },
];

export const FOLLOWUP_MESSAGES = [
  {
    recipient: 'Jamie Reed',
    channel: 'Illustrative SMS Confirmation',
    time: 'Post-call recap example',
    body: 'Hi Jamie, your Northline Heating and Air diagnostic visit in 78704 is scheduled for tomorrow at 10:00 AM. Our tech will text before arrival.',
  },
  {
    recipient: 'Dispatch & Estimator Team',
    channel: 'Illustrative Internal Summary',
    time: 'Structured handoff log',
    body: 'AC Repair: Jamie Reed (78704, tomorrow 10 AM, text first — dog). Estimate Callback: 15-yr home unit, caller reviewing options with partner before booking.',
  },
];

export const HOW_IT_WORKS_STAGES: WorkflowStage[] = [
  {
    step: '01',
    title: 'Answer the call',
    description:
      'Ansly picks up in your HVAC company’s name instead of sending the caller to voicemail or putting them on hold.',
    tag: 'First contact',
  },
  {
    step: '02',
    title: 'Understand and qualify the request',
    description:
      'Clarifies whether the call is repair, replacement, rescheduling, or urgent heating/cooling loss, and checks ZIP code boundaries.',
    tag: 'HVAC intake',
  },
  {
    step: '03',
    title: 'Arrange the appropriate next action',
    description:
      'Books an open visit window when your rules allow, logs a callback, or lets an out-of-area caller know upfront.',
    tag: 'Rule-guided',
  },
  {
    step: '04',
    title: 'Keep the team informed',
    description:
      'Delivers a clean summary of equipment symptoms, homeowner contact info, access notes, and what was agreed upon.',
    tag: 'Structured summary',
  },
];

export const WORKFLOW_OUTCOMES: WorkflowOutcome[] = [
  {
    id: 'confirmed',
    label: 'Appointment confirmed',
    callerSummary: 'Homeowner in ZIP 78704 · AC blowing warm air through whole house',
    qualificationNote: 'Confirmed in-area ZIP · Diagnostic fee policy shared cleanly',
    nextAction: 'Reserved Tomorrow 10:00 AM repair window',
    teamUpdate: 'Dispatch receives address, warm-air symptom summary, and text-first note.',
  },
  {
    id: 'callback',
    label: 'Callback requested',
    callerSummary: 'Caller comparing replacement options for a 15-year-old home unit',
    qualificationNote: 'No ballpark guessed over the phone · Estimator follow-up preferred',
    nextAction: 'Scheduled estimator callback window for tomorrow afternoon',
    teamUpdate: 'Estimator receives system age and home type before returning the call.',
  },
  {
    id: 'no-availability',
    label: 'No suitable availability',
    callerSummary: 'Heatwave peak · Same-day & next-day technician windows already filled',
    qualificationNote: 'Checked board limits · Did not double-book existing truck routes',
    nextAction: 'Offered earliest realistic opening or priority cancellation waitlist',
    teamUpdate: 'Coordinator receives priority waitlist note if a route clears earlier.',
  },
  {
    id: 'out-of-area',
    label: 'Customer outside the service area',
    callerSummary: 'Caller located 42 miles outside configured county/ZIP boundary',
    qualificationNote: 'Verified ZIP before promising truck availability',
    nextAction: 'Polite boundary explanation · Inquiry logged without creating false booking',
    teamUpdate: 'Logged out-of-area request so technicians never waste a long drive.',
  },
];

export const HVAC_SCENARIOS: HvacScenarioItem[] = [
  {
    id: 'new-repair',
    label: 'New repair request',
    backdropWord: 'REPAIR',
    imageKey: 'headset',
    customerSituation:
      '“Our AC is running nonstop, but the air coming out of the vents is warm since this morning.”',
    anslyResponse:
      'Checks whether it affects the whole house, verifies service ZIP 78704, explains the diagnostic fee policy, and offers tomorrow at 10:00 AM.',
    decisionOrNextAction: 'Locks the 10:00 AM diagnostic window and captures the homeowner’s request to text instead of ringing the bell.',
    intendedOutcome: 'Technician arrives prepared without interrupting the crew on today’s job.',
    audioId: 'repair-booking',
    fields: [
      { label: 'Service type', value: 'AC diagnostic & repair' },
      { label: 'ZIP check', value: '78704 · Confirmed in area' },
      { label: 'Action', value: 'Booked Tomorrow 10:00 AM' },
    ],
  },
  {
    id: 'cancellation',
    label: 'Cancellation',
    backdropWord: 'CANCEL',
    imageKey: 'earbuds',
    customerSituation:
      '“Something came up at work today and I won’t be home for our afternoon furnace tune-up.”',
    anslyResponse:
      'Confirms the caller’s name and existing visit time, notes the cancellation without friction, and asks if they want to rebook later in the week.',
    decisionOrNextAction: 'Flags the freed afternoon slot for dispatch so another waiting customer can fill it.',
    intendedOutcome: 'Avoids wasted truck rolls while leaving the customer on good terms.',
    fields: [
      { label: 'Call type', value: 'Same-day cancellation' },
      { label: 'Freed slot', value: 'Today · 2:00 PM window' },
      { label: 'Follow-up', value: 'Waitlist backfill alert sent' },
    ],
  },
  {
    id: 'rescheduling',
    label: 'Rescheduling',
    backdropWord: 'RESCHEDULE',
    imageKey: 'studio',
    customerSituation:
      '“Can I push Thursday morning’s duct inspection to Friday afternoon instead?”',
    anslyResponse:
      'Checks technician availability rules for Friday afternoon, confirms the updated window, and repeats the new arrival time back clearly.',
    decisionOrNextAction: 'Updates the requested slot note and sends an updated team schedule alert.',
    intendedOutcome: 'Keeps the calendar tidy without five back-and-forth voicemails.',
    fields: [
      { label: 'Previous slot', value: 'Thu · 9:00 AM' },
      { label: 'Updated request', value: 'Fri · 1:30 PM – 3:30 PM' },
      { label: 'Status', value: 'Reschedule confirmed in rules' },
    ],
  },
  {
    id: 'fully-booked',
    label: 'Fully booked schedule',
    backdropWord: 'CAPACITY',
    imageKey: 'headset',
    customerSituation:
      '“My AC just quit in 98-degree weather. Can you squeeze someone in before 3 PM today?”',
    anslyResponse:
      'Explains transparently that today’s routes are full, checks urgent conditions (elderly residents or heat risk), and offers the first morning opening plus waitlist priority.',
    decisionOrNextAction: 'Places the caller on the priority callback queue without overbooking technicians.',
    intendedOutcome: 'Honest expectations for the caller and protected crew hours.',
    fields: [
      { label: 'Board state', value: 'Today full · 0 open slots' },
      { label: 'Next option', value: 'Tomorrow 8:00 AM or waitlist' },
      { label: 'Protection', value: 'Zero double-booked routes' },
    ],
  },
  {
    id: 'pricing-inquiry',
    label: 'Pricing inquiry',
    backdropWord: 'QUOTE',
    imageKey: 'earbuds',
    customerSituation:
      '“Our unit is 15 years old and still running. Can you just give me a ballpark over the phone to replace it?”',
    anslyResponse:
      'Explains clearly that replacement pricing depends on tonnage, ductwork, and installation setup rather than guessing a wrong number on the phone.',
    decisionOrNextAction: 'Captures unit age and home details and books a callback tomorrow afternoon when the caller is ready.',
    intendedOutcome: 'Protects estimate margin and gives your estimator qualified pre-call context.',
    audioId: 'quote-followup',
    fields: [
      { label: 'Equipment', value: '15-year-old home AC unit' },
      { label: 'Rule followed', value: 'No guessed phone quotes' },
      { label: 'Action', value: 'Callback tomorrow afternoon' },
    ],
  },
  {
    id: 'returning-customer',
    label: 'Returning customer',
    backdropWord: 'RETURN',
    imageKey: 'studio',
    customerSituation:
      '“Hi, Northline installed our heat pump two years ago. We’re ready to schedule our seasonal tune-up.”',
    anslyResponse:
      'Welcomes the returning customer, verifies the property address on file, notes existing equipment details, and offers an open maintenance window.',
    decisionOrNextAction: 'Links the tune-up request with prior property context for the tech.',
    intendedOutcome: 'Returning clients feel recognized instead of re-explaining their history.',
    fields: [
      { label: 'Account', value: 'Returning maintenance client' },
      { label: 'System note', value: '2-yr-old heat pump check' },
      { label: 'Action', value: 'Maintenance window arranged' },
    ],
  },
  {
    id: 'after-hours',
    label: 'After-hours inquiry',
    backdropWord: 'NIGHT',
    imageKey: 'headset',
    customerSituation:
      '“It’s 9:15 PM and our thermostat screen is blank and the house is getting cold.”',
    anslyResponse:
      'Gathers safety checks first (confirms no gas odor or burning smell), logs the no-heat symptoms, and follows your configured evening dispatch or morning-queue rule.',
    decisionOrNextAction: 'Routes urgent safety escalation if triggered, or locks the first morning call window.',
    intendedOutcome: 'Round-the-clock responsiveness without waking crews over non-urgent requests.',
    fields: [
      { label: 'Call time', value: '9:15 PM · After-hours rule' },
      { label: 'Urgency check', value: 'No-heat symptom screened' },
      { label: 'Action', value: 'Priority on-call or 7:30 AM slot' },
    ],
  },
  {
    id: 'human-assistance',
    label: 'Human assistance',
    backdropWord: 'HANDOFF',
    imageKey: 'earbuds',
    customerSituation:
      '“I need to talk to someone about an invoice line item from last Tuesday’s compressor repair.”',
    anslyResponse:
      'Recognizes immediately that billing disputes and vendor issues belong with a human staff member rather than an automated booking script.',
    decisionOrNextAction: 'Transfers to your office line during business hours or logs a priority billing callback.',
    intendedOutcome: 'No robotic loops — callers who need a real person reach one promptly.',
    fields: [
      { label: 'Request type', value: 'Invoice & billing question' },
      { label: 'Guardrail', value: 'Human escalation triggered' },
      { label: 'Action', value: 'Warm transfer / office callback' },
    ],
  },
];

export const BENEFITS_TIMELINE: BenefitMoment[] = [
  {
    id: 'morning-dispatch',
    timeOfDay: '7:45 AM · Morning dispatch',
    benefitFocus: 'Structured customer information',
    withoutAnsly: {
      title: 'Six overnight voicemails with missing details',
      detail: 'Two callers hung up without leaving an address, and crews leave the shop before half the callbacks happen.',
    },
    withAnsly: {
      title: 'Pre-screened overnight notes waiting at 7:30 AM',
      detail: 'Names, ZIP codes, AC or heat symptoms, and urgent flags arrive organized before morning huddles start.',
    },
  },
  {
    id: 'on-the-job',
    timeOfDay: '11:15 AM · Up in the attic / rooftop',
    benefitFocus: 'Fewer routine interruptions',
    withoutAnsly: {
      title: 'Phone buzzes mid-diagnostic',
      detail: 'Either ignore a hot lead while working on a unit, or climb down sweaty to scribble a phone number on a clipboard.',
    },
    withAnsly: {
      title: 'Stay on the job while calls get answered',
      detail: 'Ansly picks up immediately, asks the first intake questions, and only surfaces calls that meet your urgent transfer rules.',
    },
  },
  {
    id: 'peak-rush',
    timeOfDay: '2:30 PM · Peak summer / winter rush',
    benefitFocus: 'Additional support for office staff',
    withoutAnsly: {
      title: 'Two callers waiting while staff check parts',
      detail: 'Front-desk staff juggle parts suppliers, dispatch updates, and impatient callers on hold.',
    },
    withAnsly: {
      title: 'Overflow line absorbed calmly',
      detail: 'Ansly handles concurrent routine calls and appointment coordination so your office staff isn’t pulled in four directions.',
    },
  },
  {
    id: 'appointment-check',
    timeOfDay: '4:40 PM · Reschedules & full board',
    benefitFocus: 'Appointment coordination',
    withoutAnsly: {
      title: 'Phone tag over slot changes',
      detail: 'Cancellations and time switches linger in voicemail until after business hours.',
    },
    withAnsly: {
      title: 'Next-step clarity on every line',
      detail: 'Reschedules, waitlists, and out-of-area inquiries are resolved on the spot within your schedule limits.',
    },
  },
  {
    id: 'after-hours',
    timeOfDay: '8:50 PM · Evening & weekend calls',
    benefitFocus: 'Configured after-hours coverage',
    withoutAnsly: {
      title: 'Voicemail or burned-out on-call rotation',
      detail: 'Callers keep dialing competitors, or an on-call tech wakes up for someone asking about Tuesday tune-up availability.',
    },
    withAnsly: {
      title: 'Evening coverage tailored to your rules',
      detail: 'Configured coverage handles after-hours questions consistently and routes only genuine urgent cases per your setup.',
    },
  },
];

export interface BusinessRuleOption {
  id:
    | 'hours'
    | 'area'
    | 'availability'
    | 'qualification'
    | 'pricing'
    | 'after-hours'
    | 'fallback';
  title: string;
  description: string;
  panelTitle: string;
  toggles: { id: string; label: string; defaultOn: boolean }[];
}

export const BUSINESS_RULES: BusinessRuleOption[] = [
  {
    id: 'hours',
    title: 'Business hours',
    description: 'Define standard dispatch hours and weekend reception windows.',
    panelTitle: 'Operating hours rules',
    toggles: [
      { id: 'weekday-hours', label: 'Standard dispatch: Mon–Fri 7:30 AM – 6:00 PM', defaultOn: true },
      { id: 'saturday-dispatch', label: 'Allow Saturday morning diagnostic windows', defaultOn: true },
      { id: 'holiday-greeting', label: 'Apply holiday greeting & next-day queue automatically', defaultOn: false },
    ],
  },
  {
    id: 'area',
    title: 'Service areas',
    description: 'Set the ZIP codes and mileage limits your trucks cover.',
    panelTitle: 'Coverage & ZIP boundaries',
    toggles: [
      { id: 'verify-zip', label: 'Confirm caller ZIP code before offering any slot', defaultOn: true },
      { id: 'strict-radius', label: 'Decline jobs beyond 25-mile dispatch zone politely', defaultOn: true },
      { id: 'commercial-radius', label: 'Flag large commercial leads outside radius for owner review', defaultOn: false },
    ],
  },
  {
    id: 'availability',
    title: 'Appointment availability',
    description: 'Control crew buffers, capacity limits, and full-schedule handling.',
    panelTitle: 'Schedule protection',
    toggles: [
      { id: 'travel-buffer', label: 'Keep 30-min travel buffer between service windows', defaultOn: true },
      { id: 'reschedules', label: 'Allow routine cancellations and reschedules on the call', defaultOn: true },
      { id: 'no-overbook', label: 'Offer priority waitlist instead of overbooking full days', defaultOn: true },
    ],
  },
  {
    id: 'qualification',
    title: 'Qualification requirements',
    description: 'Choose the exact HVAC details Ansly must collect upfront.',
    panelTitle: 'Required intake questions',
    toggles: [
      { id: 'system-type', label: 'Ask system type (AC, heat pump, furnace) & symptoms', defaultOn: true },
      { id: 'homeowner-check', label: 'Confirm property type & decision-maker availability', defaultOn: true },
      { id: 'access-notes', label: 'Collect gate codes, pets, or text-before-arrival notes', defaultOn: true },
    ],
  },
  {
    id: 'pricing',
    title: 'Pricing boundaries',
    description: 'Decide what fees Ansly mentions and when to hold for an estimator.',
    panelTitle: 'Fee & quote guardrails',
    toggles: [
      { id: 'disclose-diag', label: 'Mention standard diagnostic fee policy clearly', defaultOn: true },
      { id: 'block-phone-quote', label: 'Never guess system replacement pricing over the phone', defaultOn: true },
      { id: 'approve-first', label: 'Confirm technician quotes repairs onsite before work begins', defaultOn: true },
    ],
  },
  {
    id: 'after-hours',
    title: 'After-hours handling',
    description: 'Separate emergency calls from routine overnight requests.',
    panelTitle: 'Evening & weekend behavior',
    toggles: [
      { id: 'screen-emergency', label: 'Screen for active no-heat, water leak, or extreme temperature', defaultOn: true },
      { id: 'morning-queue', label: 'Queue non-urgent repair calls for next morning pickup', defaultOn: true },
      { id: 'after-hours-fee', label: 'Disclose after-hours dispatch rate before confirming', defaultOn: false },
    ],
  },
  {
    id: 'fallback',
    title: 'Human callback procedures',
    description: 'Trigger transfers or team alerts whenever human judgment is needed.',
    panelTitle: 'Escalation & handoff rules',
    toggles: [
      { id: 'billing-handoff', label: 'Route invoice, warranty, and parts inquiries to office staff', defaultOn: true },
      { id: 'safety-escalation', label: 'Immediate safety guidance + urgent alert for gas odors', defaultOn: true },
      { id: 'frustrated-caller', label: 'Offer direct human callback anytime caller asks for a person', defaultOn: true },
    ],
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Will my customers accept an AI voice?',
    answer:
      'Most homeowners care most about reaching someone clear, polite, and helpful on the first ring instead of hitting voicemail. We encourage you to listen to the sample HVAC calls in the Product Dashboard above — and configure Ansly to tell callers upfront that it is the automated receptionist.',
  },
  {
    question: 'What if Ansly makes a booking mistake?',
    answer:
      'Ansly operates inside strict rules you define — required ZIP codes, diagnostic fee disclosures, buffer times, and approval boundaries. Every call generates a written summary and transcript for your team, and anything ambiguous routes to a callback instead of guessing a slot.',
  },
  {
    question: 'Do I need to replace my office staff?',
    answer:
      'No. Ansly is designed to back up busy coordinators and technicians by handling overflow calls, after-hours questions, and routine intake so your staff can spend their time dispatching crews, invoicing, and serving walk-ins or complex jobs.',
  },
  {
    question: 'Can I keep my existing phone number?',
    answer:
      'Yes. Most HVAC businesses keep their primary phone number and use conditional or overflow call forwarding — ringing Ansly only when your line is busy, unanswered after a few rings, or outside office hours.',
  },
  {
    question: 'What happens when my schedule is full?',
    answer:
      'Ansly will not blindly double-book your technicians. When no suitable windows remain, it explains current capacity politely, captures the caller’s details, and puts them on your callback or cancellation waitlist according to your rules.',
  },
  {
    question: 'Can it handle cancellations?',
    answer:
      'Yes. Callers can report cancellations or request reschedules naturally, freeing up open time on your board and notifying dispatch immediately with the caller’s name and original window.',
  },
  {
    question: 'Can it recognize returning customers?',
    answer:
      'When connected with compatible customer records or lookup workflows during implementation, Ansly can reference existing contact and property details so returning homeowners don’t have to repeat everything from scratch.',
  },
  {
    question: 'What happens when human assistance is needed?',
    answer:
      'Whenever a caller asks to speak with a person, calls about billing or an active technician ETA, or reports a safety issue like a gas smell, Ansly follows your escalation path — warm-transferring during open hours or flagging an urgent human callback.',
  },
  {
    question: 'Can it work with my existing software?',
    answer:
      'Ansly can connect with common CRM, calendar, dispatch, and webhook tools such as Google Calendar, Cal.com, HubSpot, ServiceTitan, Jobber, Housecall Pro, Make, and Zapier depending on your plan and API access — exact compatibility is confirmed during consultation.',
  },
  {
    question: 'Can I test it before committing?',
    answer:
      'Yes. You can open the Product Dashboard right below the hero, listen to full sample HVAC calls, inspect how business settings shape behavior, and bring your own edge cases into a 20-minute consultation.',
  },
  {
    question: 'How much does it cost?',
    answer:
      'Because HVAC call volume, after-hours forwarding rules, and dispatch integrations vary between owner-operators and multi-truck shops, pricing is tailored and reviewed transparently during your 20-minute consultation rather than forcing a one-size-fits-all rate.',
  },
  {
    question: 'What does implementation involve?',
    answer:
      'During onboarding with ScaleCraft, we review your service area, business hours, diagnostic fee policy, forwarding setup, and escalation numbers, then test your call flows with you before routing live customer calls.',
  },
];

export const ASSESSMENT_BENEFITS = [
  'Catching missed calls while crews are on jobs',
  'Covering evenings and weekends cleanly',
  'Reducing front-desk phone interruptions',
  'Collecting consistent ZIP and issue details',
  'Protecting estimate callbacks without guessing pricing',
];

export const ASSESSMENT_HESITATIONS = [
  'Callers might prefer a human right away',
  'Concern about booking mistakes or wrong slots',
  'Integration with our current dispatch software',
  'Unsure whether call volume justifies it yet',
  'Cost vs. existing office setup',
];

export interface IntegrationNodeData {
  id: string;
  category: string;
  subtitle?: string;
  positionClass: string;
  tools: { id: string; name: string }[];
}

export const INTEGRATION_NODES: IntegrationNodeData[] = [
  {
    id: 'crm',
    category: 'CRM',
    positionClass: 'pos-top-left',
    tools: [
      { id: 'servicetitan', name: 'ServiceTitan' },
      { id: 'hubspot', name: 'HubSpot' },
    ],
  },
  {
    id: 'calendar',
    category: 'Calendar',
    positionClass: 'pos-top-right',
    tools: [
      { id: 'gcal', name: 'Google Calendar' },
      { id: 'calcom', name: 'Cal.com' },
    ],
  },
  {
    id: 'phone',
    category: 'Phone',
    subtitle: 'Call handling & call routing',
    positionClass: 'pos-mid-left',
    tools: [],
  },
  {
    id: 'dispatch',
    category: 'Dispatch',
    positionClass: 'pos-mid-right',
    tools: [
      { id: 'jobber', name: 'Jobber' },
      { id: 'housecall', name: 'Housecall Pro' },
    ],
  },
  {
    id: 'messaging',
    category: 'Messaging',
    subtitle: 'SMS & email follow-ups',
    positionClass: 'pos-bot-left',
    tools: [],
  },
  {
    id: 'webhooks',
    category: 'API / Webhooks',
    positionClass: 'pos-bot-right',
    tools: [
      { id: 'make', name: 'Make' },
      { id: 'zapier', name: 'Zapier' },
    ],
  },
];

export const CONSOLIDATED_SCENARIOS: ConsolidatedScenarioItem[] = [
  {
    id: 'new-service-request',
    title: 'New service request',
    shortDesc: 'A homeowner needs an HVAC repair visit.',
    kind: 'recorded',
    badgeText: 'Recorded sample call · 1:05',
    sampleCallId: 'repair-booking',
    callTitle: 'Incoming AC Repair Call',
    callerLabel: 'Jamie Reed · Homeowner',
    outcomeTitle: 'Call Outcome: Service Scheduled',
    outcomeSubtitle: 'Ansly qualified the warm-air issue, verified ZIP 78704, and booked tomorrow at 10:00 AM.',
    shopMeaning:
      'What this means for your shop: Your technician keeps working uninterrupted while a qualified diagnostic visit—and the customer’s text-first dog note—lands cleanly on your schedule.',
    turns: [
      {
        id: 'nsr-1',
        speaker: 'Ansly',
        timeLabel: '0:00',
        text: 'Thanks for calling Northline Heating and Air. I’m Ansly, the automated receptionist. How can I help?',
        isVoiceReply: true,
      },
      {
        id: 'nsr-2',
        speaker: 'Caller',
        timeLabel: '0:07',
        text: 'Hey, our AC’s running, but the air coming out is warm. It started this morning.',
      },
      {
        id: 'nsr-3',
        speaker: 'Ansly',
        timeLabel: '0:13',
        text: 'That’s a rough start to the day. Is it happening in one room or throughout the house?',
        isVoiceReply: true,
      },
      {
        id: 'nsr-4',
        speaker: 'Caller',
        timeLabel: '0:26',
        text: 'Pretty much everywhere. 78704. Ten tomorrow works — just have them text first because of my dog.',
      },
    ],
    fields: [
      {
        label: 'Service',
        value: 'AC repair (warm air)',
        pendingValue: 'Listening for AC symptom…',
        stageKey: 'issue',
      },
      {
        label: 'Scheduled',
        value: 'Tomorrow, 10:00 AM',
        pendingValue: 'Checking open tech window…',
        stageKey: 'slot',
      },
      {
        label: 'Priority',
        value: 'Standard repair · Text first',
        pendingValue: 'Confirming visit policy…',
        stageKey: 'caller',
      },
      {
        label: 'ZIP Code',
        value: '78704 (In area)',
        pendingValue: 'Verifying service area…',
        stageKey: 'zip',
      },
    ],
  },
  {
    id: 'rescheduling-cancellation',
    title: 'Rescheduling and cancellation',
    shortDesc: 'A customer needs to move or cancel a visit.',
    kind: 'illustrative',
    badgeText: 'Illustrative demonstration',
    callTitle: 'Appointment Move Request',
    callerLabel: 'Homeowner · Existing booking',
    outcomeTitle: 'Call Outcome: Schedule Updated & Slot Freed',
    outcomeSubtitle: 'Ansly moved Thursday morning’s check to Friday at 1:30 PM and flagged the opened slot.',
    shopMeaning:
      'What this means for your shop: Zero endless phone tag over simple slot changes, and dispatch sees the freed Thursday opening right away so another waiting homeowner can take it.',
    turns: [
      {
        id: 'rc-1',
        speaker: 'Caller',
        timeLabel: 'Turn 1',
        text: 'Hi, something came up at work. Can I move our Thursday morning AC check to Friday afternoon instead?',
      },
      {
        id: 'rc-2',
        speaker: 'Ansly',
        timeLabel: 'Turn 2',
        text: 'Of course—let’s take care of that. Looking at Friday afternoon, we have a 1:30 PM to 3:30 PM window open. Would that fit your day?',
        isVoiceReply: true,
      },
      {
        id: 'rc-3',
        speaker: 'Caller',
        timeLabel: 'Turn 3',
        text: 'Friday at 1:30 works great. Do I need to call anyone else to confirm?',
      },
      {
        id: 'rc-4',
        speaker: 'Ansly',
        timeLabel: 'Turn 4',
        text: 'All set—I’ve updated your request to Friday between 1:30 and 3:30 PM and notified the dispatch team that Thursday at 9:00 AM is open again.',
        isVoiceReply: true,
      },
    ],
    fields: [
      { label: 'Service', value: 'Seasonal AC check' },
      { label: 'Scheduled', value: 'Moved to Fri, 1:30 PM' },
      { label: 'Freed Slot', value: 'Thu 9:00 AM opened' },
      { label: 'Handoff', value: 'Dispatch backfill alert' },
    ],
  },
  {
    id: 'frustrated-customer',
    title: 'Frustrated customer',
    shortDesc: 'An upset caller needs clear answers quickly.',
    kind: 'illustrative',
    badgeText: 'Illustrative demonstration',
    callTitle: 'Escalated Follow-Up Call',
    callerLabel: 'Homeowner · Repeat visit concern',
    outcomeTitle: 'Call Outcome: Calm De-Escalation & Priority Handoff',
    outcomeSubtitle: 'Ansly acknowledged the frustration, captured the issue, and flagged an urgent office callback.',
    shopMeaning:
      'What this means for your shop: An angry caller never hits a dead-end menu or robotic loop—they feel heard right away while your coordinator gets full context before calling back.',
    turns: [
      {
        id: 'fc-1',
        speaker: 'Caller',
        timeLabel: 'Turn 1',
        text: 'Look, someone was out here two days ago and our upstairs hallway is still warm. I don’t want another generic answering service!',
      },
      {
        id: 'fc-2',
        speaker: 'Ansly',
        timeLabel: 'Turn 2',
        text: 'I hear your frustration—nobody wants to deal with a warm house right after a visit. Let me make sure your recent service note reaches our lead dispatcher directly.',
        isVoiceReply: true,
      },
      {
        id: 'fc-3',
        speaker: 'Caller',
        timeLabel: 'Turn 3',
        text: 'Please have a real manager call me back within the hour. Address is 412 Cedar Ridge.',
      },
      {
        id: 'fc-4',
        speaker: 'Ansly',
        timeLabel: 'Turn 4',
        text: 'Got it, 412 Cedar Ridge. I’m marking this as a priority repeat-service callback for our dispatch lead right now so a real person reaches out promptly.',
        isVoiceReply: true,
      },
    ],
    fields: [
      { label: 'Situation', value: 'Post-visit warm hallway' },
      { label: 'Action', value: 'Priority manager callback' },
      { label: 'Priority', value: 'Urgent · Human escalation' },
      { label: 'Address', value: '412 Cedar Ridge' },
    ],
  },
  {
    id: 'fully-booked-schedule',
    title: 'Fully booked schedule',
    shortDesc: 'High seasonal demand with zero open slots today.',
    kind: 'illustrative',
    badgeText: 'Illustrative demonstration',
    callTitle: 'Peak-Season Overflow Request',
    callerLabel: 'Homeowner · Heatwave inquiry',
    outcomeTitle: 'Call Outcome: Honest Capacity & Waitlist Logged',
    outcomeSubtitle: 'Ansly avoided double-booking today’s trucks and reserved priority waitlist + 8:00 AM tomorrow.',
    shopMeaning:
      'What this means for your shop: Your crews never get double-booked during a 98-degree rush, yet you still lock tomorrow morning’s job and catch cancellation backfills automatically.',
    turns: [
      {
        id: 'fb-1',
        speaker: 'Caller',
        timeLabel: 'Turn 1',
        text: 'My AC just stopped cooling and it’s already 96 degrees outside. Can you squeeze a truck in before 4 PM today?',
      },
      {
        id: 'fb-2',
        speaker: 'Ansly',
        timeLabel: 'Turn 2',
        text: 'I understand how urgent that is. Every technician route is full through this evening, so I don’t want to promise a slot we can’t keep. Is anyone in the home medically at risk from the heat?',
        isVoiceReply: true,
      },
      {
        id: 'fb-3',
        speaker: 'Caller',
        timeLabel: 'Turn 3',
        text: 'No, everyone is okay—we just don’t want to wait three days if someone cancels.',
      },
      {
        id: 'fb-4',
        speaker: 'Ansly',
        timeLabel: 'Turn 4',
        text: 'Glad everyone is safe. I can reserve our first 8:00 AM diagnostic slot tomorrow and place you on today’s cancellation waitlist if a tech finishes early.',
        isVoiceReply: true,
      },
    ],
    fields: [
      { label: 'Board State', value: 'Today full (0 open slots)' },
      { label: 'Scheduled', value: 'Tomorrow, 8:00 AM + Waitlist' },
      { label: 'Priority', value: 'Comfort urgency · No risk' },
      { label: 'Protection', value: 'Zero route overbooking' },
    ],
  },
  {
    id: 'after-hours-inquiry',
    title: 'After-hours inquiry',
    shortDesc: 'An urgent HVAC issue outside business hours.',
    kind: 'illustrative',
    badgeText: 'Illustrative demonstration',
    callTitle: '9:15 PM No-Heat Screening Call',
    callerLabel: 'Homeowner · Evening call',
    outcomeTitle: 'Call Outcome: Safety Screened & Morning Dispatch Set',
    outcomeSubtitle: 'Ansly checked for gas odors, screened urgency per your evening rules, and queued 7:30 AM.',
    shopMeaning:
      'What this means for your shop: Nighttime callers get answered instead of calling a competitor, while your on-call tech only gets woken up for emergencies matching your rules.',
    turns: [
      {
        id: 'ah-1',
        speaker: 'Caller',
        timeLabel: 'Turn 1',
        text: 'Hi, it’s after nine and our furnace isn’t turning on. The thermostat screen went blank too.',
      },
      {
        id: 'ah-2',
        speaker: 'Ansly',
        timeLabel: 'Turn 2',
        text: 'Thanks for calling Northline Heating and Air’s after-hours line. First, for safety—do you smell any gas or burning odor anywhere near the unit?',
        isVoiceReply: true,
      },
      {
        id: 'ah-3',
        speaker: 'Caller',
        timeLabel: 'Turn 3',
        text: 'No gas smell at all, just getting chilly in here. Can someone look first thing tomorrow?',
      },
      {
        id: 'ah-4',
        speaker: 'Ansly',
        timeLabel: 'Turn 4',
        text: 'Glad there’s no odor. Per our evening dispatch rules, I’ve queued your blank-thermostat no-heat check for our 7:30 AM morning dispatch window and tagged it ready for review.',
        isVoiceReply: true,
      },
    ],
    fields: [
      { label: 'Service', value: 'No heat · Blank thermostat' },
      { label: 'Safety Check', value: 'No gas or burning odor' },
      { label: 'Action', value: '7:30 AM morning queue' },
      { label: 'Rule Applied', value: 'After-hours screening' },
    ],
  },
  {
    id: 'pricing-question',
    title: 'Pricing question',
    shortDesc: 'A customer asks about replacement pricing or options.',
    kind: 'recorded',
    badgeText: 'Recorded sample call · 1:00',
    sampleCallId: 'quote-followup',
    callTitle: 'AC Replacement Estimate Call',
    callerLabel: 'Jamie Reed · Homeowner',
    outcomeTitle: 'Call Outcome: Estimate Callback Booked',
    outcomeSubtitle: 'Ansly avoided guessing phone pricing, logged a 15-year-old unit, and set a callback tomorrow.',
    shopMeaning:
      'What this means for your shop: Never lose margin to rough phone guesswork—your estimator calls back informed with equipment age and homeowner decision timing.',
    turns: [
      {
        id: 'pq-1',
        speaker: 'Ansly',
        timeLabel: '0:00',
        text: 'Thanks for calling Northline Heating and Air. I’m Ansly, the automated receptionist. What can I help you with today?',
        isVoiceReply: true,
      },
      {
        id: 'pq-2',
        speaker: 'Caller',
        timeLabel: '0:21',
        text: 'A house. The unit’s about fifteen years old. Can you give me a ballpark over the phone?',
      },
      {
        id: 'pq-3',
        speaker: 'Ansly',
        timeLabel: '0:29',
        text: 'The price depends on the size of the system and how it’s installed. I can pass those details to the team so they can tell you what they’d need for an estimate.',
        isVoiceReply: true,
      },
      {
        id: 'pq-4',
        speaker: 'Caller',
        timeLabel: '0:49',
        text: 'Tomorrow afternoon’s good. I want to talk to my partner before I book anything.',
      },
    ],
    fields: [
      {
        label: 'Service',
        value: 'AC replacement quote',
        pendingValue: 'Listening for inquiry scope…',
        stageKey: 'issue',
      },
      {
        label: 'Scheduled',
        value: 'Callback tomorrow afternoon',
        pendingValue: 'Confirming callback preference…',
        stageKey: 'slot',
      },
      {
        label: 'Equipment',
        value: '15-yr residential AC unit',
        pendingValue: 'Asking system age & home…',
        stageKey: 'zip',
      },
      {
        label: 'Caller',
        value: 'Jamie Reed · Comparing options',
        pendingValue: 'Confirming caller details…',
        stageKey: 'caller',
      },
    ],
  },
  {
    id: 'returning-customer',
    title: 'Returning customer',
    shortDesc: 'An existing homeowner calls back for seasonal service.',
    kind: 'illustrative',
    badgeText: 'Illustrative demonstration',
    callTitle: 'Maintenance Plan Tune-Up Call',
    callerLabel: 'Returning client · Existing system',
    outcomeTitle: 'Call Outcome: Maintenance Visit Linked',
    outcomeSubtitle: 'Ansly confirmed existing property details, logged the 2-year-old heat pump, and arranged a check.',
    shopMeaning:
      'What this means for your shop: Repeat customers feel remembered instead of repeating their history, while your tech sees prior equipment context before arriving.',
    turns: [
      {
        id: 'ret-1',
        speaker: 'Caller',
        timeLabel: 'Turn 1',
        text: 'Hi! Northline installed our heat pump two years ago at 805 Elmwood. We’re ready to book our spring tune-up.',
      },
      {
        id: 'ret-2',
        speaker: 'Ansly',
        timeLabel: 'Turn 2',
        text: 'Great to hear from you again! I’ll note 805 Elmwood and your two-year-old heat pump so the tech has your install history ready. Does Tuesday morning work for the tune-up?',
        isVoiceReply: true,
      },
      {
        id: 'ret-3',
        speaker: 'Caller',
        timeLabel: 'Turn 3',
        text: 'Tuesday at 9:30 AM works—same gate code on the side fence.',
      },
      {
        id: 'ret-4',
        speaker: 'Ansly',
        timeLabel: 'Turn 4',
        text: 'Perfect, you’re down for Tuesday at 9:30 AM with your side-fence gate reminder included. Thanks for staying with Northline!',
        isVoiceReply: true,
      },
    ],
    fields: [
      { label: 'Account', value: 'Returning maintenance client' },
      { label: 'Scheduled', value: 'Tuesday, 9:30 AM' },
      { label: 'System', value: '2-yr-old heat pump' },
      { label: 'Access Note', value: '805 Elmwood · Side gate' },
    ],
  },
];

export const DASHBOARD_PILLARS: DashboardPillarItem[] = [
  {
    id: 'conversations',
    title: 'Real HVAC Conversations',
    description: 'See real customer calls, not generic scripts.',
  },
  {
    id: 'full-call',
    title: 'Handles the Full Call',
    description: 'Answers, qualifies, schedules, and more.',
  },
  {
    id: 'action',
    title: 'Takes Action for You',
    description: 'Books service, updates your schedule, and keeps customers in the loop.',
  },
  {
    id: 'hvac-built',
    title: 'Built for HVAC Businesses',
    description: 'Trained on real HVAC scenarios, services, and customer needs.',
  },
];
