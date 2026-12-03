export type DemoTabId = 'calls' | 'leads' | 'bookings' | 'follow-ups' | 'integrations' | 'ask-ansly';
export type SampleCallId = 'repair-booking' | 'quote-followup';
export type VerticalId = 'home-services' | 'salons-studios' | 'professional-offices';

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
  transcript: TranscriptCue[];
}

export interface HeroPersona {
  id: VerticalId;
  bg: string;
  badge: string;
  name: string;
  spec: string;
  quote: string;
  imageKey: 'headset' | 'earbuds' | 'studio';
  sidekickName: string;
}

export interface VerticalSolution {
  id: VerticalId;
  label: string;
  callerQuote: string;
  anslyQuestion: string;
  recordTitle: string;
  recordDetails: string;
  capturedFields: { label: string; value: string }[];
  imageKey: 'headset' | 'earbuds' | 'studio';
}

export interface HowItWorksStep {
  step: string;
  title: string;
  description: string;
  sampleLine: string;
  tag: string;
}

export interface AnslyQaItem {
  question: string;
  answer: string;
  actionTab?: DemoTabId;
  triggerSampleCall?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SECTION_COLORS: Record<string, string> = {
  demo: '#5F4B9B',
  'how-it-works': '#0E7A56',
  solutions: '#BD5A7D',
  integrations: '#C9794A',
  pricing: '#136655',
  faq: '#1C224B',
};

export const HERO_PERSONAS: HeroPersona[] = [
  {
    id: 'home-services',
    bg: '#CC6E8F',
    badge: 'Home Services AI',
    name: 'HVAC & Repair',
    spec: 'Answers first ring · Captures ZIP 78704 · Books 10 AM visit',
    quote: '“Our AC’s running, but the air coming out is warm.”',
    imageKey: 'headset',
    sidekickName: 'Ansly Dispatch',
  },
  {
    id: 'salons-studios',
    bg: '#8C78C9',
    badge: 'Salons & Studios AI',
    name: 'Front Desk Concierge',
    spec: 'Matches stylists · Fills Fridays · Sends SMS confirmation',
    quote: '“Could you fit me in for a haircut on Friday?”',
    imageKey: 'earbuds',
    sidekickName: 'Ansly Concierge',
  },
  {
    id: 'professional-offices',
    bg: '#E0915E',
    badge: 'Professional Offices AI',
    name: 'Client Intake Desk',
    spec: 'Qualifies consults · Logs callback · Syncs team calendar',
    quote: '“I’d like to book a first consultation.”',
    imageKey: 'studio',
    sidekickName: 'Ansly Intake',
  },
];

export const HERO_DESCRIPTION =
  'Never miss a call again. Turn every call into revenue — Ansly answers callers, qualifies leads, and books visits while you’re on the job.';

export const DEMO_TABS: { id: DemoTabId; label: string; subtitle: string }[] = [
  { id: 'calls', label: 'Calls', subtitle: 'Incoming call · Live sample playback' },
  { id: 'leads', label: 'Leads', subtitle: 'Qualified caller records captured on the line' },
  { id: 'bookings', label: 'Bookings', subtitle: 'Confirmed calendar slots without phone tag' },
  { id: 'follow-ups', label: 'Follow-ups', subtitle: 'Instant SMS recaps and callback reminders' },
  { id: 'integrations', label: 'Integrations', subtitle: 'One call, three synced team updates' },
  { id: 'ask-ansly', label: 'Ask Ansly', subtitle: 'Quick answers about call handling and setup' },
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
    vertical: 'HVAC Repair · 78704',
    urgency: 'Urgent',
    detail: 'AC running, warm air throughout house · Text before arrival',
    slot: 'Tomorrow · 10:00 AM',
  },
  {
    name: 'Elena Morales',
    vertical: 'Salon Studio',
    urgency: 'New client',
    detail: 'Balayage + trim · Prefers stylist Jordan',
    slot: 'Friday · 1:15 PM',
  },
  {
    name: 'Jamie Reed',
    vertical: 'AC Replacement Quote',
    urgency: 'Follow-up',
    detail: '15-year-old home unit · Comparing options before booking',
    slot: 'Tomorrow afternoon',
  },
];

export const FOLLOWUP_MESSAGES = [
  {
    recipient: 'Jamie Reed',
    channel: 'SMS Confirmation',
    time: 'Sent 12s after hang-up',
    body: 'Hi Jamie, your Northline Heating and Air AC visit in 78704 is confirmed for tomorrow at 10:00 AM. Our tech will text before arrival.',
  },
  {
    recipient: 'Dispatch & Estimator Team',
    channel: 'CRM & Team Digest',
    time: 'Instant sync',
    body: 'Repair booked: Jamie Reed (Tomorrow 10 AM, text first — dog). Estimate lead: 15-yr house unit, callback scheduled tomorrow afternoon.',
  },
];

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    step: '01',
    title: 'Answer the call',
    description:
      'Ansly greets the caller in your business name and finds out what they need.',
    sampleLine: '“Thanks for calling Cherry Hill Heating — how can I help today?”',
    tag: 'First ring pickup',
  },
  {
    step: '02',
    title: 'Get the details',
    description:
      'A few focused questions capture the caller’s name, service request, and preferred time.',
    sampleLine: 'Captures Jamie Reed · AC repair · 418 Oakridge Ln · Gate #2491',
    tag: 'Structured intake',
  },
  {
    step: '03',
    title: 'Book the next step',
    description:
      'Ansly helps the caller choose a time and keeps the appointment details together for your team.',
    sampleLine: 'Booked Tomorrow 10:00 AM · Confirmation text delivered',
    tag: 'Calendar + SMS',
  },
];

export const VERTICAL_SOLUTIONS: VerticalSolution[] = [
  {
    id: 'home-services',
    label: 'Home services',
    callerQuote: '“Our air conditioner stopped working this morning.”',
    anslyQuestion: '“What’s the service address, and when can a technician come by?”',
    recordTitle: 'AC repair visit',
    recordDetails: 'Address, repair request, and access instructions',
    capturedFields: [
      { label: 'Service', value: 'Emergency AC repair' },
      { label: 'Address', value: '418 Oakridge Lane' },
      { label: 'Access', value: 'Gate code #2491 · Pets inside' },
    ],
    imageKey: 'headset',
  },
  {
    id: 'salons-studios',
    label: 'Salons & studios',
    callerQuote: '“Could you fit me in for a haircut on Friday?”',
    anslyQuestion: '“Which service would you like, and do you have a stylist in mind?”',
    recordTitle: 'Haircut appointment',
    recordDetails: 'Service, preferred stylist, and available time',
    capturedFields: [
      { label: 'Service', value: 'Wash, cut & blow-dry' },
      { label: 'Stylist', value: 'Jordan (or first available)' },
      { label: 'Slot', value: 'Friday · 1:15 PM confirmed' },
    ],
    imageKey: 'earbuds',
  },
  {
    id: 'professional-offices',
    label: 'Professional offices',
    callerQuote: '“I’d like to book a first consultation.”',
    anslyQuestion: '“What would you like to discuss, and when are you free to talk?”',
    recordTitle: 'Introductory consultation',
    recordDetails: 'Caller name, reason for calling, and callback number',
    capturedFields: [
      { label: 'Topic', value: 'Initial client onboarding' },
      { label: 'Callback', value: '(555) 284-1903' },
      { label: 'Window', value: 'Thu 2:30 PM – 4:00 PM' },
    ],
    imageKey: 'studio',
  },
];

export const ANSLY_QA: AnslyQaItem[] = [
  {
    question: 'What does Ansly do?',
    answer:
      'Ansly answers inbound calls in your business name on the first ring, asks focused intake questions, books visits on your calendar, and sends a clear summary to your team.',
  },
  {
    question: 'Can it book appointments?',
    answer:
      'Yes. During the live call, Ansly checks your open booking windows, confirms a time with the caller, and drops the appointment straight onto your calendar.',
    actionTab: 'bookings',
  },
  {
    question: "What if a caller isn't ready?",
    answer:
      'If a caller only wants pricing info or needs time to decide, Ansly logs them as a warm lead, records their questions, and schedules a clear follow-up.',
    actionTab: 'follow-ups',
  },
  {
    question: 'Would it fit my business?',
    answer:
      'Ansly adapts directly to home services, salons & studios, clinics, and local offices — using your services, tone, and scheduling rules.',
  },
  {
    question: 'How do I estimate call usage?',
    answer:
      'Multiply your daily calls by average call length and active business days in the Call Planner below to get your monthly minute estimate and greeting.',
  },
  {
    question: 'Can I hear a sample call?',
    answer:
      'Yes — starting the Repair booking (1:05) call with Northline Heating and Air and live word-by-word captions.',
    actionTab: 'calls',
    triggerSampleCall: true,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What happens when a customer calls my business?',
    answer:
      'Ansly answers in your business name on the first ring, listens naturally, asks focused intake questions for the job or service, and helps the caller book an available time slot.',
  },
  {
    question: 'Can Ansly book appointments during the call?',
    answer:
      'Yes. Ansly checks your preferred hours and booking rules in real time, confirms a concrete slot with the caller, and sends a confirmation text immediately after.',
  },
  {
    question: 'What does my team receive afterward?',
    answer:
      'For every call, your team gets a structured record containing the caller’s name, phone number, service request, access notes, scheduled appointment, and follow-up status.',
  },
  {
    question: 'Does Ansly work for different types of local businesses?',
    answer:
      'Yes. Local trades, HVAC/plumbing teams, salons, med-spas, clinics, and consulting offices configure custom questions and greetings in minutes.',
  },
  {
    question: 'What does the call planner calculate?',
    answer:
      'It calculates your monthly call volume, total receptionist minutes needed, hours saved off the phone, and drafts a custom AI greeting tailored to your business name.',
  },
  {
    question: 'How do I get started?',
    answer:
      'Build your call brief in the planner below or launch a free Ansly workspace from the top bar — no credit card or complex setup required.',
  },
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

export interface BusinessRuleOption {
  id: 'rules' | 'area' | 'availability' | 'fallback' | 'records';
  title: string;
  description: string;
  panelTitle: string;
  toggles: { id: string; label: string; defaultOn: boolean }[];
}

export const BUSINESS_RULES: BusinessRuleOption[] = [
  {
    id: 'rules',
    title: 'Business rules',
    description: 'Choose what Ansly can book, when to escalate, and how to handle special requests.',
    panelTitle: 'Call handling rules',
    toggles: [
      { id: 'book-appts', label: 'Book service appointments', defaultOn: true },
      { id: 'reschedules', label: 'Handle cancellations & reschedules', defaultOn: true },
      { id: 'urgent-transfer', label: 'Transfer to a person for urgent issues', defaultOn: false },
    ],
  },
  {
    id: 'area',
    title: 'Service area',
    description: 'Set the locations and zip codes you serve.',
    panelTitle: 'Coverage & zip filters',
    toggles: [
      { id: 'metro-radius', label: 'Accept jobs within 25 miles of Cherry Hill', defaultOn: true },
      { id: 'verify-zip', label: 'Verify service address before quoting slots', defaultOn: true },
      { id: 'out-of-area', label: 'Offer waitlist note for outside zones', defaultOn: false },
    ],
  },
  {
    id: 'availability',
    title: 'Availability',
    description: "Use your team's schedule and booking limits.",
    panelTitle: 'Team calendar rules',
    toggles: [
      { id: 'buffer', label: 'Reserve 30-min travel buffer between jobs', defaultOn: true },
      { id: 'after-hours', label: 'Queue next-morning visits after 6:00 PM', defaultOn: true },
      { id: 'weekend', label: 'Open emergency Saturday dispatch slots', defaultOn: false },
    ],
  },
  {
    id: 'fallback',
    title: 'Human fallback',
    description: 'Automatically request a callback or transfer when needed.',
    panelTitle: 'Escalation & handoff',
    toggles: [
      { id: 'live-transfer', label: 'Warm transfer billing & vendor calls', defaultOn: true },
      { id: 'vip-ring', label: 'Ring on-call manager for gas or leak alerts', defaultOn: true },
      { id: 'voicemail-backup', label: 'Send instant SMS if team misses handoff', defaultOn: true },
    ],
  },
  {
    id: 'records',
    title: 'Call records',
    description: 'Keep a clear log of calls, details, and next steps for your team.',
    panelTitle: 'Post-call summaries',
    toggles: [
      { id: 'sync-crm', label: 'Attach caller issue & access notes to CRM', defaultOn: true },
      { id: 'sms-recap', label: 'Send team dispatch digest after every call', defaultOn: true },
      { id: 'audio-archive', label: 'Include searchable call transcript link', defaultOn: true },
    ],
  },
];

