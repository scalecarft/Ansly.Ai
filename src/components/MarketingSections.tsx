import { useEffect, useRef, useState, type FormEvent } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUp,
  Briefcase,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Copy,
  DollarSign,
  Download,
  HelpCircle,
  Mail,
  Percent,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import type { CutoutState } from '../ansly/assets';
import {
  ASSESSMENT_BENEFITS,
  ASSESSMENT_HESITATIONS,
  FAQ_ITEMS,
  type SampleCallId,
} from '../ansly/data';
import {
  computeCallBrief,
  PLANNER_PRESETS,
  type GreetingTone,
  type PlannerPreset,
} from '../ansly/planner';
import { WorkflowSection } from './WorkflowSection';
import { HvacScenariosSection } from './HvacScenariosSection';
import { BenefitsTimelineSection } from './BenefitsTimelineSection';
import { IntegrationsSection } from './IntegrationsSection';
import { BusinessControlSection } from './BusinessControlSection';

export interface AssessmentState {
  selectedBenefits: string[];
  customBenefit: string;
  selectedHesitations: string[];
  customHesitation: string;
  shareConsent: boolean;
}

interface MarketingSectionsProps {
  cutouts: CutoutState;
  assessment: AssessmentState;
  onAssessmentChange: (next: AssessmentState) => void;
  onPlayScenarioAudio: (callId: SampleCallId) => void;
  onOpenIntegrationsDemo: () => void;
  onOpenConsultation: () => void;
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  onScrollTop: () => void;
}

const TONE_OPTIONS: { id: GreetingTone; label: string }[] = [
  { id: 'warm', label: 'Warm Reception' },
  { id: 'dispatch', label: 'Rapid Dispatch' },
  { id: 'executive', label: 'Executive Desk' },
];

const SPRING_SETTLE = { type: 'spring', stiffness: 135, damping: 22 } as const;

function AnimatedMetricNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
}: {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (reduceMotion) {
      currentRef.current = value;
      setDisplay(value);
      return;
    }
    const startVal = currentRef.current;
    const targetVal = value;
    if (Math.abs(targetVal - startVal) < 0.001) {
      setDisplay(targetVal);
      return;
    }

    const duration = 320;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = startVal + (targetVal - startVal) * eased;
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        currentRef.current = targetVal;
        setDisplay(targetVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, reduceMotion]);

  const formatted =
    decimals > 0
      ? Number(display.toFixed(decimals)).toLocaleString('en-US', {
          minimumFractionDigits: 0,
          maximumFractionDigits: decimals,
        })
      : Math.round(display).toLocaleString('en-US');

  return (
    <>
      {prefix}
      {formatted}
      {suffix}
    </>
  );
}

export function MarketingSections({
  cutouts,
  assessment,
  onAssessmentChange,
  onPlayScenarioAudio,
  onOpenIntegrationsDemo,
  onOpenConsultation,
  onOpenPrivacy,
  onOpenTerms,
  onScrollTop,
}: MarketingSectionsProps) {
  const reduceMotion = useReducedMotion();
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Section 10: HVAC Business Impact Calculator state (default Small HVAC team)
  const defaultPreset = PLANNER_PRESETS[1];
  const [activePresetId, setActivePresetId] = useState<string>(defaultPreset.id);
  const [businessName, setBusinessName] = useState(defaultPreset.businessName);
  const [callsPerDay, setCallsPerDay] = useState(defaultPreset.callsPerDay);
  const [daysPerMonth, setDaysPerMonth] = useState(defaultPreset.daysPerMonth);
  const [minutesPerCall, setMinutesPerCall] = useState(defaultPreset.minutesPerCall);
  const [missedCallPct, setMissedCallPct] = useState(defaultPreset.missedCallPct);
  const [recoverablePct, setRecoverablePct] = useState(defaultPreset.recoverablePct);
  const [conversionRatePct, setConversionRatePct] = useState(defaultPreset.conversionRatePct);
  const [avgJobRevenue, setAvgJobRevenue] = useState(defaultPreset.avgJobRevenue);
  const [tone, setTone] = useState<GreetingTone>(defaultPreset.tone);
  const [copiedScript, setCopiedScript] = useState(false);

  const briefResult = computeCallBrief({
    businessName,
    callsPerDay,
    minutesPerCall,
    daysPerMonth,
    missedCallPct,
    recoverablePct,
    conversionRatePct,
    avgJobRevenue,
    tone,
  });

  const handleSelectPreset = (preset: PlannerPreset) => {
    setActivePresetId(preset.id);
    setBusinessName(preset.businessName);
    setCallsPerDay(preset.callsPerDay);
    setDaysPerMonth(preset.daysPerMonth);
    setMinutesPerCall(preset.minutesPerCall);
    setMissedCallPct(preset.missedCallPct);
    setRecoverablePct(preset.recoverablePct);
    setConversionRatePct(preset.conversionRatePct);
    setAvgJobRevenue(preset.avgJobRevenue);
    setTone(preset.tone);
  };

  const handlePlannerSubmit = (e: FormEvent) => {
    e.preventDefault();
    onOpenConsultation();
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
    link.download = `${briefResult.cleanBusinessName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-ansly-worksheet.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const toggleBenefit = (item: string) => {
    const exists = assessment.selectedBenefits.includes(item);
    onAssessmentChange({
      ...assessment,
      selectedBenefits: exists
        ? assessment.selectedBenefits.filter((b) => b !== item)
        : [...assessment.selectedBenefits, item],
    });
  };

  const toggleHesitation = (item: string) => {
    const exists = assessment.selectedHesitations.includes(item);
    onAssessmentChange({
      ...assessment,
      selectedHesitations: exists
        ? assessment.selectedHesitations.filter((h) => h !== item)
        : [...assessment.selectedHesitations, item],
    });
  };

  return (
    <>
      {/* SECTION 05: How It Works */}
      <WorkflowSection />

      {/* SECTION 06: Real HVAC Conversations (8 Scenarios) */}
      <HvacScenariosSection cutouts={cutouts} onPlaySampleAudio={onPlayScenarioAudio} />

      {/* SECTION 07: Business Benefits Timeline */}
      <BenefitsTimelineSection />

      {/* SECTION 08: Integrations Ecosystem (STRICTLY LOCKED) */}
      <IntegrationsSection
        sidekickUrl={cutouts.sidekick.url}
        onOpenIntegrationsDemo={onOpenIntegrationsDemo}
      />

      {/* SECTION 09: Business Control & Customization */}
      <BusinessControlSection />

      {/* SECTION 10: Business Impact Calculator */}
      <section
        id="business-impact"
        data-section-id="pricing"
        className="site-section"
        aria-labelledby="planner-heading"
      >
        <div className="site-container">
          <motion.div
            className="section-head"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={SPRING_SETTLE}
          >
            <span className="section-eyebrow">Business impact worksheet</span>
            <h2 id="planner-heading" className="section-title" style={{ textWrap: 'balance' }}>
              Let’s put your business into the equation.
            </h2>
            <p className="section-sub">
              Pick an HVAC shop profile or enter your own assumptions to explore monthly call workload and illustrative missed-call recovery.
            </p>
          </motion.div>

          <motion.div
            className="planner-grid"
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ ...SPRING_SETTLE, delay: 0.08 }}
          >
            <form className="glass-surface planner-form executive" onSubmit={handlePlannerSubmit}>
              <div className="planner-card-header">
                <h3 className="workspace-title">Shop assumptions</h3>
                <span className="mini-badge">All 7 inputs live</span>
              </div>

              {/* 4 HVAC Presets */}
              <div className="planner-presets" role="group" aria-label="HVAC shop presets">
                {PLANNER_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    data-testid={`preset-${preset.id}`}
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
                  <span>HVAC business name (for sample greeting)</span>
                </span>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => {
                    setActivePresetId('custom');
                    setBusinessName(e.target.value);
                  }}
                  placeholder="e.g. Northline Heating & Air"
                />
              </label>

              {/* 7 Interactive Calculation Sliders */}
              <div className="planner-sliders-stack">
                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <PhoneIncoming size={14} />
                      <span>1. Incoming calls per day</span>
                    </span>
                    <strong className="slider-val-pill">{callsPerDay} / day</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={120}
                    value={callsPerDay}
                    aria-label="Incoming calls per day"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setCallsPerDay(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <CalendarDays size={14} />
                      <span>2. Operating days per month</span>
                    </span>
                    <strong className="slider-val-pill">{daysPerMonth} days</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={31}
                    value={daysPerMonth}
                    aria-label="Operating days per month"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setDaysPerMonth(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <Clock size={14} />
                      <span>3. Average call duration (min)</span>
                    </span>
                    <strong className="slider-val-pill">{minutesPerCall} min</strong>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    value={minutesPerCall}
                    aria-label="Average call duration in minutes"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setMinutesPerCall(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <PhoneMissed size={14} />
                      <span>4. Estimated missed-call rate (%)</span>
                    </span>
                    <strong className="slider-val-pill">{missedCallPct}%</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={missedCallPct}
                    aria-label="Estimated missed-call rate percentage"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setMissedCallPct(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <Percent size={14} />
                      <span>5. Assumed recoverable-call rate (%)</span>
                    </span>
                    <strong className="slider-val-pill">{recoverablePct}%</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={recoverablePct}
                    aria-label="Assumed recoverable-call rate percentage"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setRecoverablePct(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <TrendingUp size={14} />
                      <span>6. Recovered call-to-job conversion rate (%)</span>
                    </span>
                    <strong className="slider-val-pill">{conversionRatePct}%</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={conversionRatePct}
                    aria-label="Recovered call to job conversion rate percentage"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setConversionRatePct(Number(e.target.value));
                    }}
                  />
                </div>

                <div className="slider-control-row">
                  <div className="slider-label-row">
                    <span className="planner-label-icon">
                      <DollarSign size={14} />
                      <span>7. Average revenue per job ($)</span>
                    </span>
                    <strong className="slider-val-pill">${avgJobRevenue.toLocaleString()}</strong>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={2500}
                    step={10}
                    value={avgJobRevenue}
                    aria-label="Average revenue per job in dollars"
                    className="planner-range"
                    onChange={(e) => {
                      setActivePresetId('custom');
                      setAvgJobRevenue(Number(e.target.value));
                    }}
                  />
                </div>
              </div>

              <div className="planner-tone-block">
                <span className="planner-label-icon" style={{ fontSize: 13.5, fontWeight: 500 }}>
                  <Sparkles size={14} />
                  <span>Sample greeting voice style</span>
                </span>
                <div className="planner-tone-pills" role="radiogroup" aria-label="AI greeting style">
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
            </form>

            {/* Right Output Column */}
            <div className="glass-surface planner-output executive" aria-live="polite">
              <div className="planner-output-head">
                <div>
                  <span className="mini-badge">Assumption-based illustration</span>
                  <h3 className="workspace-title" style={{ marginTop: 8 }}>
                    {briefResult.cleanBusinessName}
                  </h3>
                </div>
              </div>

              {/* 5 Exact Formula Outputs */}
              <div className="metrics-quad">
                <div className="metric-box">
                  <span className="metric-label-row">
                    <PhoneCall size={13} />
                    <span>Monthly calls</span>
                  </span>
                  <strong data-testid="calc-monthly-calls">
                    <AnimatedMetricNumber value={briefResult.monthlyCalls} />
                  </strong>
                  <em className="metric-sub-note">calls / day × operating days</em>
                </div>

                <div className="metric-box">
                  <span className="metric-label-row">
                    <Clock size={13} />
                    <span>Est. monthly call workload</span>
                  </span>
                  <strong data-testid="calc-workload-hours">
                    <AnimatedMetricNumber
                      value={briefResult.monthlyCallWorkloadHours}
                      decimals={1}
                      suffix=" hrs"
                    />
                  </strong>
                  <em className="metric-sub-note">
                    {briefResult.monthlyMinutes.toLocaleString()} min · not guaranteed savings
                  </em>
                </div>

                <div className="metric-box">
                  <span className="metric-label-row">
                    <PhoneMissed size={13} />
                    <span>Potential recovered calls</span>
                  </span>
                  <strong data-testid="calc-recovered-calls">
                    <AnimatedMetricNumber value={briefResult.potentialRecoveredCalls} decimals={1} />
                  </strong>
                  <em className="metric-sub-note">missed rate × recoverable %</em>
                </div>

                <div className="metric-box">
                  <span className="metric-label-row">
                    <Briefcase size={13} />
                    <span>Potential additional jobs</span>
                  </span>
                  <strong data-testid="calc-additional-jobs">
                    <AnimatedMetricNumber value={briefResult.potentialAdditionalJobs} decimals={1} />
                  </strong>
                  <em className="metric-sub-note">recovered calls × conversion %</em>
                </div>
              </div>

              <div className="metric-box revenue-opportunity-box">
                <span className="metric-label-row">
                  <DollarSign size={14} />
                  <span>Illustrative revenue opportunity (not actual bookings or profit)</span>
                </span>
                <strong data-testid="calc-revenue-opportunity">
                  <AnimatedMetricNumber
                    value={briefResult.illustrativeRevenueOpportunity}
                    prefix="$"
                  />
                </strong>
                <em className="metric-sub-note">
                  Derived strictly from your entered assumptions ({briefResult.potentialAdditionalJobs} potential jobs × ${avgJobRevenue.toLocaleString()} avg job).
                </em>
              </div>

              <div className="sub-card">
                <div className="sub-card-head" style={{ justifyContent: 'space-between' }}>
                  <span className="planner-label-icon">
                    <Sparkles size={15} />
                    <span>Sample HVAC Greeting ({tone})</span>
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

              <p className="privacy-note">
                Disclosure: Figures are planning estimates based solely on your sliders—real outcomes depend on call mix, seasonality, pricing, and dispatch capacity.
              </p>

              <div className="planner-output-actions">
                <button type="button" className="light-pill-btn" onClick={handleDownloadBrief}>
                  <Download size={16} />
                  <span>Download worksheet (.txt)</span>
                </button>
                <button type="button" className="ghost-action-btn" onClick={onOpenConsultation}>
                  <span>Review with ScaleCraft</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 11: 12-Item HVAC Owner FAQ */}
      <section
        id="faq"
        data-section-id="faq"
        className="site-section faq-section"
        aria-labelledby="faq-heading"
      >
        <div className="site-container">
          <motion.div
            className="section-head"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={SPRING_SETTLE}
          >
            <span className="section-eyebrow">Common questions</span>
            <h2 id="faq-heading" className="section-title">
              Straight answers before you try it.
            </h2>
          </motion.div>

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
                        transition: 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)',
                        flexShrink: 0,
                      }}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: 'hidden' }}
                      >
                        <p className="faq-answer">{item.answer}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 12 & 13: Personal Assessment, Consultation CTA & Footer */}
      <section
        id="assessment"
        data-section-id="assessment"
        className="site-section assessment-section"
        aria-labelledby="assessment-heading"
      >
        <div className="site-container">
          <motion.div
            className="section-head"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={SPRING_SETTLE}
          >
            <span className="section-eyebrow">Self-evaluation &amp; consultation</span>
            <h2 id="assessment-heading" className="section-title" style={{ textWrap: 'balance' }}>
              Forget our opinion. What’s yours?
            </h2>
            <p className="section-sub">
              Jot down what sounds helpful—and what still gives you pause. Answering is completely optional; you can book a 20-minute consultation directly at any time.
            </p>
          </motion.div>

          <motion.div
            className="glass-surface assessment-card"
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ ...SPRING_SETTLE, delay: 0.08 }}
          >
            <div className="assessment-grid">
              {/* Optional Question 1 */}
              <div className="sub-card">
                <h3 className="settings-pane-title" style={{ marginBottom: 10 }}>
                  1. Where do you think Ansly could benefit your business? (Optional)
                </h3>
                <div className="assessment-chips">
                  {ASSESSMENT_BENEFITS.map((item) => {
                    const selected = assessment.selectedBenefits.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={selected}
                        className={`assessment-chip${selected ? ' selected' : ''}`}
                        onClick={() => toggleBenefit(item)}
                      >
                        {selected && <Check size={13} />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={assessment.customBenefit}
                  onChange={(e) =>
                    onAssessmentChange({ ...assessment, customBenefit: e.target.value })
                  }
                  placeholder="Optional custom note (e.g. Friday afternoon dispatch spikes)…"
                  aria-label="Custom benefit note"
                  className="assessment-input"
                />
              </div>

              {/* Optional Question 2 */}
              <div className="sub-card">
                <h3 className="settings-pane-title" style={{ marginBottom: 10 }}>
                  2. What would stop you or make you hesitate before trying it? (Optional)
                </h3>
                <div className="assessment-chips">
                  {ASSESSMENT_HESITATIONS.map((item) => {
                    const selected = assessment.selectedHesitations.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={selected}
                        className={`assessment-chip${selected ? ' selected' : ''}`}
                        onClick={() => toggleHesitation(item)}
                      >
                        {selected && <Check size={13} />}
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={assessment.customHesitation}
                  onChange={(e) =>
                    onAssessmentChange({ ...assessment, customHesitation: e.target.value })
                  }
                  placeholder="Optional concern we should address honestly on the call…"
                  aria-label="Custom hesitation or question"
                  className="assessment-input"
                />
              </div>
            </div>

            <div className="assessment-footer">
              <label className="consent-checkbox-label">
                <input
                  type="checkbox"
                  checked={assessment.shareConsent}
                  onChange={(e) =>
                    onAssessmentChange({ ...assessment, shareConsent: e.target.checked })
                  }
                />
                <span>
                  Optionally attach my selected notes above when booking (unchecked = stays private in your browser only).
                </span>
              </label>

              <button
                type="button"
                data-testid="assessment-book-cta"
                className="light-pill-btn"
                onClick={onOpenConsultation}
              >
                <span>Book a free 20-minute consultation</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </motion.div>

          {/* SECTION 13: Footer */}
          <footer className="site-footer">
            <div className="footer-brand">
              <span className="brand-logo footer-logo">
                <img
                  src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                  alt="Ansly"
                  className="brand-logo-img"
                />
              </span>
              <div className="footer-meta-col">
                <span className="footer-tagline">
                  AI voice agent by <strong>ScaleCraft</strong> for HVAC businesses
                </span>
                <a href="mailto:scalecarft@gmail.com" className="footer-email-link">
                  <Mail size={13} />
                  <span>scalecarft@gmail.com</span>
                </a>
              </div>
            </div>

            <div className="footer-links">
              <a href="#product-dashboard">Product Dashboard</a>
              <a href="#how-it-works">How it works</a>
              <a href="#integrations">Integrations</a>
              <a href="#business-impact">Business impact</a>
              <a href="#faq">FAQ</a>
              <button type="button" className="footer-legal-btn" onClick={onOpenPrivacy}>
                Privacy Policy
              </button>
              <button type="button" className="footer-legal-btn" onClick={onOpenTerms}>
                Terms
              </button>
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
