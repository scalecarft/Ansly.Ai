import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Briefcase,
  Building2,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  Clock,
  Copy,
  Download,
  HelpCircle,
  MessageCircle,
  PhoneCall,
  PhoneIncoming,
  Scissors,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { CutoutState } from '../ansly/assets';
import {
  FAQ_ITEMS,
  HOW_IT_WORKS_STEPS,
  VERTICAL_SOLUTIONS,
  type VerticalId,
} from '../ansly/data';
import {
  computeCallBrief,
  PLANNER_PRESETS,
  type GreetingTone,
  type PlannerPreset,
} from '../ansly/planner';
import { IntegrationsSection } from './IntegrationsSection';

interface MarketingSectionsProps {
  cutouts: CutoutState;
  onOpenIntegrationsDemo: () => void;
  onOpenTrial: () => void;
  onScrollTop: () => void;
}

const TONE_OPTIONS: { id: GreetingTone; label: string }[] = [
  { id: 'warm', label: 'Warm Reception' },
  { id: 'dispatch', label: 'Rapid Dispatch' },
  { id: 'executive', label: 'Executive Desk' },
];

export function MarketingSections({
  cutouts,
  onOpenIntegrationsDemo,
  onOpenTrial,
  onScrollTop,
}: MarketingSectionsProps) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [activeVerticalId, setActiveVerticalId] = useState<VerticalId>('home-services');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Executive Call Coverage Studio state (live reactive!)
  const [activePresetId, setActivePresetId] = useState<string>('hvac');
  const [businessName, setBusinessName] = useState('');
  const [callsPerDay, setCallsPerDay] = useState(15);
  const [minutesPerCall, setMinutesPerCall] = useState(3);
  const [daysPerMonth, setDaysPerMonth] = useState(22);
  const [tone, setTone] = useState<GreetingTone>('warm');
  const [briefCreated, setBriefCreated] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  const briefResult = computeCallBrief({
    businessName,
    callsPerDay,
    minutesPerCall,
    daysPerMonth,
    tone,
  });

  const activeVertical =
    VERTICAL_SOLUTIONS.find((v) => v.id === activeVerticalId) || VERTICAL_SOLUTIONS[0];
  const verticalCutout = cutouts.main[activeVertical.imageKey];

  const handleSelectPreset = (preset: PlannerPreset) => {
    setActivePresetId(preset.id);
    setBusinessName(preset.businessName);
    setCallsPerDay(preset.callsPerDay);
    setMinutesPerCall(preset.minutesPerCall);
    setDaysPerMonth(preset.daysPerMonth);
    setTone(preset.tone);
    setBriefCreated(true);
  };

  const handlePlannerSubmit = (e: FormEvent) => {
    e.preventDefault();
    setBriefCreated(true);
  };

  const handleCopyGreeting = async () => {
    try {
      await navigator.clipboard.writeText(briefResult.greetingScript);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([briefResult.briefText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${briefResult.cleanBusinessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-ansly-brief.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* How It Works */}
      <section
        id="how-it-works"
        data-section-id="how-it-works"
        className="site-section"
        aria-labelledby="how-heading"
      >
        <div className="site-container">
          <div className="section-head">
            <span className="section-eyebrow">How it works</span>
            <h2 id="how-heading" className="section-title">
              From first ring to booked visit.
            </h2>
            <p className="section-sub">
              Jamie calls with a broken AC. Ansly takes the repair details and finds a time for a technician.
            </p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const active = activeStepIdx === idx;
              const StepIcon = idx === 0 ? PhoneCall : idx === 1 ? ClipboardList : CalendarCheck2;
              return (
                <button
                  key={item.step}
                  type="button"
                  className={`glass-surface step-card${active ? ' active' : ''}`}
                  onClick={() => setActiveStepIdx(idx)}
                >
                  <div className="step-card-top">
                    <div className="step-num-group">
                      <span className="step-icon-tile">
                        <StepIcon size={17} />
                      </span>
                      <span className="step-num">{item.step}</span>
                    </div>
                    <span className="mini-badge">{item.tag}</span>
                  </div>
                  <h3 className="step-title">{item.title}</h3>
                  <p className="step-desc">{item.description}</p>
                  <div className="step-quote">
                    <PhoneIncoming size={14} />
                    <span>{item.sampleLine}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* In Your Business / Solutions */}
      <section
        id="solutions"
        data-section-id="solutions"
        className="site-section"
        aria-labelledby="solutions-heading"
      >
        <div className="site-container">
          <div className="section-head">
            <span className="section-eyebrow">In your business</span>
            <h2 id="solutions-heading" className="section-title">
              Every caller has a different question.
            </h2>
            <div className="vertical-tabs" role="tablist" aria-label="Business categories">
              {VERTICAL_SOLUTIONS.map((vert) => {
                const VertIcon =
                  vert.id === 'home-services'
                    ? Wrench
                    : vert.id === 'salons-studios'
                      ? Scissors
                      : Briefcase;
                return (
                  <button
                    key={vert.id}
                    type="button"
                    role="tab"
                    aria-selected={vert.id === activeVerticalId}
                    className={`demo-tab-btn${vert.id === activeVerticalId ? ' active' : ''}`}
                    onClick={() => setActiveVerticalId(vert.id)}
                  >
                    <VertIcon size={15} />
                    <span>{vert.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="solutions-stage glass-surface">
            <div className="solutions-visual">
              <div className="solutions-backdrop-word" aria-hidden="true">
                {activeVertical.label.split(' ')[0].toUpperCase()}
              </div>
              <img
                src={verticalCutout.url}
                alt={activeVertical.label}
                className="solutions-cutout-img"
              />
            </div>

            <div className="solutions-dialogue">
              <div className="dialogue-bubble caller">
                <span className="mini-badge icon-badge">
                  <MessageCircle size={12} />
                  <span>Caller asks</span>
                </span>
                <p>{activeVertical.callerQuote}</p>
              </div>

              <div className="dialogue-bubble ansly">
                <span className="mini-badge icon-badge">
                  <PhoneCall size={12} />
                  <span>Ansly responds</span>
                </span>
                <p>{activeVertical.anslyQuestion}</p>
              </div>

              <div className="sub-card">
                <div className="sub-card-head">
                  <Sparkles size={16} />
                  <span>{activeVertical.recordTitle}</span>
                </div>
                <p className="trio-copy" style={{ marginBottom: 10 }}>
                  {activeVertical.recordDetails}
                </p>
                <div className="captured-fields">
                  {activeVertical.capturedFields.map((f) => (
                    <div key={f.label} className="captured-pill">
                      <span>{f.label}:</span>
                      <strong>{f.value}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Circular Workflow Integrations & Business Control Rules */}
      <IntegrationsSection
        sidekickUrl={cutouts.sidekick.url}
        onOpenIntegrationsDemo={onOpenIntegrationsDemo}
      />

      {/* Executive Call Coverage Studio / Pricing */}
      <section
        id="pricing"
        data-section-id="pricing"
        className="site-section"
        aria-labelledby="planner-heading"
      >
        <div className="site-container">
          <div className="section-head">
            <span className="section-eyebrow">Call coverage studio</span>
            <h2 id="planner-heading" className="section-title">
              Plan your call coverage.
            </h2>
            <p className="section-sub">
              Pick a business preset or slide your daily call volume to preview real-time hours saved, capacity load, and a custom greeting script.
            </p>
          </div>

          <div className="planner-grid">
            <form className="glass-surface planner-form executive" onSubmit={handlePlannerSubmit}>
              <div className="planner-card-header">
                <h3 className="workspace-title">Coverage configurator</h3>
                <span className="mini-badge">Live calculation</span>
              </div>

              {/* Quick Business Presets */}
              <div className="planner-presets" role="group" aria-label="Quick business presets">
                {PLANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`planner-preset-btn${activePresetId === preset.id ? ' active' : ''}`}
                    onClick={() => handleSelectPreset(preset)}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <label className="planner-field">
                <span className="planner-label-icon">
                  <Building2 size={14} />
                  <span>Business name</span>
                </span>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => {
                    setActivePresetId('');
                    setBusinessName(e.target.value);
                  }}
                  placeholder="e.g. Cherry Hill Heating & Cooling"
                />
              </label>

              {/* Interactive Range Sliders */}
              <div className="planner-sliders-stack">
                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <PhoneIncoming size={14} />
                      <span>Incoming calls / day</span>
                    </span>
                    <strong className="slider-val-pill">{callsPerDay} calls</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={120}
                    value={callsPerDay}
                    aria-label="Incoming calls per day"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('');
                      setCallsPerDay(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <Clock size={14} />
                      <span>Average call duration</span>
                    </span>
                    <strong className="slider-val-pill">{minutesPerCall} min</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={minutesPerCall}
                    aria-label="Minutes per call"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('');
                      setMinutesPerCall(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <CalendarDays size={14} />
                      <span>Coverage days / month</span>
                    </span>
                    <strong className="slider-val-pill">{daysPerMonth} days</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={31}
                    value={daysPerMonth}
                    aria-label="Days per month"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('');
                      setDaysPerMonth(Number(e.target.value));
                    }}
                  />
                </div>
              </div>

              {/* Greeting Voice Tone Selector */}
              <div className="planner-tone-block">
                <span className="planner-label-icon" style={{ fontSize: 13.5, fontWeight: 500 }}>
                  <Sparkles size={14} />
                  <span>AI voice style</span>
                </span>
                <div className="planner-tone-pills" role="radiogroup" aria-label="AI greeting voice style">
                  {TONE_OPTIONS.map((t) => {
                    const selected = tone === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        className={`tone-pill-btn${selected ? ' active' : ''}`}
                        onClick={() => setTone(t.id)}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="planner-actions">
                <button type="submit" className="light-pill-btn">
                  <span>Lock coverage brief</span>
                  <ArrowRight size={16} />
                </button>
                <span className="privacy-note">Calculated locally in browser · Instant export</span>
              </div>
            </form>

            {/* Executive Coverage Brief Output */}
            <div className="glass-surface planner-output executive" aria-live="polite">
              <div className="planner-output-head">
                <div>
                  <span className="mini-badge">
                    {briefCreated ? 'Custom brief locked' : 'Live coverage projection'}
                  </span>
                  <h3 className="workspace-title" style={{ marginTop: 8 }}>
                    {briefResult.cleanBusinessName}
                  </h3>
                </div>

                <div className="coverage-gauge-wrap">
                  <div className="coverage-ring" aria-hidden="true">
                    <svg viewBox="0 0 44 44" className="coverage-ring-svg">
                      <circle cx="22" cy="22" r="18" className="coverage-ring-track" />
                      <circle
                        cx="22"
                        cy="22"
                        r="18"
                        className="coverage-ring-fill"
                        strokeDasharray={`${(briefResult.coverageUtilizationPct / 100) * 113.1} 113.1`}
                      />
                    </svg>
                    <span className="coverage-ring-pct">{briefResult.coverageUtilizationPct}%</span>
                  </div>
                  <span className="tier-pill">{briefResult.recommendedPlan} coverage</span>
                </div>
              </div>

              {/* 4-Card Executive Metric Grid */}
              <div className="metrics-quad">
                <div className="metric-box">
                  <span className="metric-label-row">
                    <PhoneCall size={13} />
                    <span>Monthly calls</span>
                  </span>
                  <strong data-testid="monthly-calls">{briefResult.monthlyCalls.toLocaleString()}</strong>
                </div>
                <div className="metric-box">
                  <span className="metric-label-row">
                    <Clock size={13} />
                    <span>Monthly minutes</span>
                  </span>
                  <strong data-testid="monthly-minutes">{briefResult.monthlyMinutes.toLocaleString()}</strong>
                </div>
                <div className="metric-box">
                  <span className="metric-label-row">
                    <Sparkles size={13} />
                    <span>Time returned</span>
                  </span>
                  <strong>{briefResult.hoursSaved} hrs</strong>
                  <em className="metric-sub-note">~{briefResult.weeklyHoursSaved} hrs/wk</em>
                </div>
                <div className="metric-box">
                  <span className="metric-label-row">
                    <ShieldCheck size={13} />
                    <span>Calls rescued</span>
                  </span>
                  <strong>{briefResult.missedCallsPrevented}</strong>
                  <em className="metric-sub-note">First-ring pickup</em>
                </div>
              </div>

              {/* Capacity Headroom Bar */}
              <div className="capacity-bar-card">
                <div className="capacity-bar-top">
                  <span>{briefResult.recommendedPlan} tier headroom</span>
                  <strong>{briefResult.coverageUtilizationPct}% utilized</strong>
                </div>
                <div className="capacity-bar-track">
                  <div
                    className="capacity-bar-fill"
                    style={{ width: `${briefResult.coverageUtilizationPct}%` }}
                  />
                </div>
              </div>

              <div className="sub-card">
                <div className="sub-card-head" style={{ justifyContent: 'space-between' }}>
                  <span className="planner-label-icon">
                    <Sparkles size={15} />
                    <span>Generated AI Greeting ({tone})</span>
                  </span>
                  <button
                    type="button"
                    className="copy-script-btn"
                    onClick={() => void handleCopyGreeting()}
                  >
                    {copiedScript ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedScript ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="greeting-preview">{briefResult.greetingScript}</p>
              </div>

              <div className="planner-output-actions">
                <button type="button" className="light-pill-btn" onClick={handleDownloadBrief}>
                  <Download size={16} />
                  <span>Download brief (.txt)</span>
                </button>
                <button type="button" className="ghost-action-btn" onClick={onOpenTrial}>
                  <Check size={16} />
                  <span>Test this greeting live</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Common Questions + Footer */}
      <section
        id="faq"
        data-section-id="faq"
        className="site-section faq-section"
        aria-labelledby="faq-heading"
      >
        <div className="site-container">
          <div className="section-head">
            <span className="section-eyebrow">Common questions</span>
            <h2 id="faq-heading" className="section-title">
              Straight answers before you try it.
            </h2>
          </div>

          <div className="faq-list">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={item.question} className={`glass-surface faq-item${open ? ' open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={open}
                    onClick={() => setOpenFaqIdx(open ? null : idx)}
                  >
                    <span className="faq-q-left">
                      <HelpCircle size={17} style={{ opacity: 0.72, flexShrink: 0 }} />
                      <span>{item.question}</span>
                    </span>
                    <ChevronDown
                      size={18}
                      style={{
                        transform: open ? 'rotate(180deg)' : 'none',
                        transition: 'transform 0.22s',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  {open && <p className="faq-answer">{item.answer}</p>}
                </div>
              );
            })}
          </div>

          <footer className="site-footer">
            <div className="footer-brand">
              <span className="brand-logo footer-logo">
                <img
                  src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                  alt="Ansly"
                  className="brand-logo-img"
                />
              </span>
              <span className="footer-tagline">AI voice agent for local businesses</span>
            </div>

            <div className="footer-links">
              <a href="#product-demo">Workspace</a>
              <a href="#how-it-works">How it works</a>
              <a href="#solutions">Solutions</a>
              <a href="#pricing">Call planner</a>
              <button type="button" className="back-top-btn" onClick={onScrollTop}>
                <span>Back to top</span>
                <ArrowUp size={15} />
              </button>
            </div>
          </footer>
        </div>
      </section>
    </>
  );
}
