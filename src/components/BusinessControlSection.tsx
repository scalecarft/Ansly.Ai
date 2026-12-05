import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Calendar,
  Check,
  Clock,
  ClipboardCheck,
  DollarSign,
  MapPin,
  Moon,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { BUSINESS_RULES, type BusinessRuleOption } from '../ansly/data';

const SPRING_SETTLE = { type: 'spring', stiffness: 135, damping: 22 } as const;

function RuleRowIcon({ id }: { id: BusinessRuleOption['id'] }) {
  switch (id) {
    case 'hours':
      return <Clock size={16} />;
    case 'area':
      return <MapPin size={16} />;
    case 'availability':
      return <Calendar size={16} />;
    case 'qualification':
      return <ClipboardCheck size={16} />;
    case 'pricing':
      return <DollarSign size={16} />;
    case 'after-hours':
      return <Moon size={16} />;
    case 'fallback':
    default:
      return <UserCheck size={16} />;
  }
}

function buildBehaviorPreview(
  ruleId: BusinessRuleOption['id'],
  state: Record<string, boolean>,
): string {
  switch (ruleId) {
    case 'hours':
      if (state['holiday-greeting']) {
        return 'Holiday queue is active: Ansly greets callers politely, records heating or cooling symptoms, and sets expectations for the next scheduled dispatch opening.';
      }
      return state['saturday-dispatch']
        ? 'Ansly checks Mon–Fri 7:30 AM – 6:00 PM availability and offers Saturday morning diagnostic windows when open.'
        : 'Ansly restricts bookings strictly to Mon–Fri weekday dispatch windows and queues weekend calls for Monday morning.';
    case 'area':
      if (state['verify-zip'] && state['strict-radius']) {
        return 'Before suggesting any appointment time, Ansly verifies the homeowner ZIP code and declines requests outside your 25-mile service boundary without wasting a crew slot.';
      }
      if (state['commercial-radius']) {
        return 'Residential requests outside the standard zone are flagged politely, while commercial HVAC inquiries outside radius route directly for owner review.';
      }
      return 'Ansly captures full property address and ZIP code upfront so dispatch sees exact drive distance before confirming.';
    case 'availability':
      return state['no-overbook']
        ? `Ansly protects existing routes${state['travel-buffer'] ? ' with 30-minute travel buffers' : ''} and shifts callers onto a priority waitlist whenever days are full.`
        : 'Ansly leaves open schedule slots selectable according to calendar availability and logs manual override requests for staff.';
    case 'qualification': {
      const steps: string[] = [];
      if (state['system-type']) steps.push('equipment type and symptoms');
      if (state['homeowner-check']) steps.push('property and decision-maker confirmation');
      if (state['access-notes']) steps.push('gate codes, pets, or text-first instructions');
      return steps.length > 0
        ? `Before closing intake, Ansly confirms ${steps.join(', ')}.`
        : 'Minimal intake mode: Ansly takes caller contact details and callback preference without extra qualification steps.';
    }
    case 'pricing':
      if (state['block-phone-quote']) {
        return state['disclose-diag']
          ? 'Ansly clearly explains your diagnostic fee policy, avoids guessing replacement prices over the phone, and confirms techs review repair pricing before starting work.'
          : 'Ansly avoids quoting prices over the phone and schedules an estimator callback or diagnostic visit instead.';
      }
      return 'Ansly shares general service call guidance configured for your shop while logging estimator callback notes for full replacements.';
    case 'after-hours':
      return state['screen-emergency']
        ? `Evening callers are screened for active no-heat, water leaks, or extreme conditions${state['after-hours-fee'] ? ' with after-hours rate disclosure upfront' : ''}, while routine checks hold for morning.`
        : 'After-hours callers are acknowledged on the first ring and queued consistently for the next morning dispatch window.';
    case 'fallback':
    default:
      return state['safety-escalation']
        ? 'Gas odors trigger immediate safety guidance and urgent alerts; billing, parts, and human-request calls route directly to your office callback list.'
        : 'Billing and warranty questions are logged cleanly for office staff follow-up instead of keeping callers stuck in automated prompts.';
  }
}

export function BusinessControlSection() {
  const reduceMotion = useReducedMotion();
  const [activeRuleId, setActiveRuleId] = useState<BusinessRuleOption['id']>('hours');
  const [ruleToggleState, setRuleToggleState] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const rule of BUSINESS_RULES) {
      for (const toggle of rule.toggles) {
        initial[toggle.id] = toggle.defaultOn;
      }
    }
    return initial;
  });

  const activeRule = BUSINESS_RULES.find((r) => r.id === activeRuleId) || BUSINESS_RULES[0];

  const handleToggleRule = (toggleId: string) => {
    setRuleToggleState((prev) => ({
      ...prev,
      [toggleId]: !prev[toggleId],
    }));
  };

  const behaviorPreview = useMemo(
    () => buildBehaviorPreview(activeRule.id, ruleToggleState),
    [activeRule.id, ruleToggleState],
  );

  return (
    <section
      id="business-control"
      data-section-id="business-control"
      className="site-section"
      aria-labelledby="business-control-heading"
    >
      <div className="site-container">
        <motion.div
          className="section-head"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={SPRING_SETTLE}
        >
          <div className="sandbox-disclosure-line">
            <span>Interactive Configuration Preview</span>
            <span aria-hidden="true">·</span>
            <span>Production rules are finalized with you during implementation</span>
          </div>
          <h2 id="business-control-heading" className="section-title" style={{ textWrap: 'balance' }}>
            Your business doesn’t work for Ansly. Ansly works for your business.
          </h2>
          <p className="section-sub">
            Toggle any operational guardrail below to inspect how Ansly adapts its answers, service boundaries, and human handoffs.
          </p>
        </motion.div>

        <motion.div
          className="glass-surface control-panel-wrap v2-control-grid"
          initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.978 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...SPRING_SETTLE, delay: 0.08 }}
        >
          <div className="control-rules-list" role="tablist" aria-label="HVAC business control rules">
            {BUSINESS_RULES.map((rule) => {
              const active = activeRuleId === rule.id;
              return (
                <button
                  key={rule.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`rule-tab-${rule.id}`}
                  className={`control-rule-row${active ? ' active' : ''}`}
                  onClick={() => setActiveRuleId(rule.id)}
                >
                  <span className="control-rule-icon">
                    <RuleRowIcon id={rule.id} />
                  </span>
                  <div className="control-rule-text">
                    <strong>{rule.title}</strong>
                    <span>{rule.description}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="control-settings-card" role="tabpanel" aria-label={`${activeRule.title} settings`}>
            <div className="settings-card-header">
              <span className="brand-logo settings-card-logo">
                <img
                  src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                  alt="Ansly"
                  className="brand-logo-img"
                />
              </span>
              <span className="settings-card-label">HVAC Rule Preview</span>
            </div>

            <div className="settings-card-body">
              <div className="settings-sidebar-mini" aria-hidden="true">
                {BUSINESS_RULES.map((r) => (
                  <div
                    key={r.id}
                    className={`settings-mini-nav${r.id === activeRuleId ? ' current' : ''}`}
                  >
                    <RuleRowIcon id={r.id} />
                    <span>{r.title.split(' ')[0]}</span>
                  </div>
                ))}
              </div>

              <div className="settings-toggles-pane">
                <h3 className="settings-pane-title">{activeRule.panelTitle}</h3>
                <div className="settings-toggles-list">
                  {activeRule.toggles.map((t) => {
                    const checked = Boolean(ruleToggleState[t.id]);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        data-testid={`rule-toggle-${t.id}`}
                        className={`settings-toggle-item${checked ? ' on' : ''}`}
                        onClick={() => handleToggleRule(t.id)}
                      >
                        <span className={`settings-check-circle${checked ? ' on' : ''}`}>
                          {checked && <Check size={12} strokeWidth={3} />}
                        </span>
                        <span className="settings-toggle-label">{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Dynamic Rule Behavior Simulation */}
                <div className="control-behavior-preview" aria-live="polite" data-testid="rule-behavior-preview">
                  <div className="control-behavior-head">
                    <Sparkles size={14} />
                    <span>Live rule behavior preview</span>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={behaviorPreview}
                      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.18 }}
                    >
                      {behaviorPreview}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
