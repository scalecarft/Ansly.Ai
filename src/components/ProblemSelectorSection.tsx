import { useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  Check,
  ChevronRight,
  Compass,
  Headset,
  MoonStar,
  PhoneMissed,
  Radio,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { HVAC_PROBLEMS, type HvacProblemItem } from '../ansly/data';

interface ProblemSelectorSectionProps {
  onExploreProblemAction: (problem: HvacProblemItem) => void;
}

function ProblemIcon({ id, size = 18 }: { id: string; size?: number }) {
  switch (id) {
    case 'interruptions':
      return <Wrench size={size} strokeWidth={2} />;
    case 'missed-inquiries':
      return <PhoneMissed size={size} strokeWidth={2} />;
    case 'overloaded-office':
      return <Headset size={size} strokeWidth={2} />;
    case 'after-hours':
      return <MoonStar size={size} strokeWidth={2} />;
    case 'scheduling-workload':
      return <CalendarClock size={size} strokeWidth={2} />;
    case 'exploring-ai':
    default:
      return <Compass size={size} strokeWidth={2} />;
  }
}

export function ProblemSelectorSection({ onExploreProblemAction }: ProblemSelectorSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 24%'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 92,
    damping: 24,
    mass: 0.55,
  });

  const stageScale = useTransform(smoothScroll, [0, 1], [0.955, 1]);
  const stageLiftY = useTransform(smoothScroll, [0, 1], [36, 0]);
  const headLiftY = useTransform(smoothScroll, [0, 1], [24, 0]);

  const [selectedId, setSelectedId] = useState<string>(HVAC_PROBLEMS[0].id);
  const activeIdx = Math.max(
    0,
    HVAC_PROBLEMS.findIndex((p) => p.id === selectedId),
  );
  const selected = HVAC_PROBLEMS[activeIdx] || HVAC_PROBLEMS[0];

  const stepProblem = (dir: -1 | 1) => {
    const nextIdx = (activeIdx + dir + HVAC_PROBLEMS.length) % HVAC_PROBLEMS.length;
    setSelectedId(HVAC_PROBLEMS[nextIdx].id);
  };

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <section
      id="problem-id"
      ref={sectionRef}
      data-section-id="problem-id"
      className="site-section problem-section-luxe"
      aria-labelledby="problem-heading"
    >
      <div className="site-container">
        <motion.div
          className="section-head problem-head-luxe"
          style={reduceMotion ? undefined : { y: headLiftY }}
        >
          <div className="sandbox-disclosure-line">
            <Wrench size={14} aria-hidden="true" />
            <span>Operational Bottleneck Diagnostic</span>
            <span aria-hidden="true">·</span>
            <span>Six HVAC phone realities</span>
          </div>
          <h2 id="problem-heading" className="section-title problem-display-title">
            What’s taking up your time?
          </h2>
          <p className="section-sub problem-lead-copy">
            Select the bottleneck costing your shop the most focus today—or step through each stage to
            inspect how Ansly absorbs the load without breaking your dispatch rules.
          </p>
        </motion.div>

        <motion.div
          className="problem-selector-grid problem-stage-shell"
          style={reduceMotion ? undefined : { scale: stageScale, y: stageLiftY }}
        >
          {/* Left Column: 6 Sculpted Icon Selector Cards */}
          <div className="problem-options-col" role="tablist" aria-label="HVAC business challenges">
            {HVAC_PROBLEMS.map((item, idx) => {
              const active = item.id === selected.id;
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`problem-tab-${item.id}`}
                  className={`control-rule-row problem-option-card${active ? ' active' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  {active && (
                    <motion.span
                      layoutId="problem-active-highlight"
                      className="problem-option-halo"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="problem-icon-exponent" aria-hidden="true">
                    <ProblemIcon id={item.id} size={18} />
                  </span>
                  <div className="problem-option-body">
                    <div className="problem-option-top">
                      <span className="problem-num-idx">{numLabel}</span>
                      <strong>{item.title}</strong>
                    </div>
                    {item.focusLine && <span className="problem-focus-line">{item.focusLine}</span>}
                  </div>
                  <ChevronRight
                    size={16}
                    className={`problem-option-chevron${active ? ' active' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* Right Column: 3-Act Architectural Story Panel */}
          <div
            className="glass-surface problem-detail-panel problem-detail-luxe"
            role="tabpanel"
            aria-label={selected.title}
          >
            <motion.div
              key={selected.id}
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease }}
              className="problem-detail-inner"
            >
                <div className="problem-detail-header">
                  <div className="problem-detail-title-group">
                    <span className="problem-detail-emblem" aria-hidden="true">
                      <ProblemIcon id={selected.id} size={22} />
                    </span>
                    <div>
                      <span className="problem-detail-index">
                        Bottleneck {String(activeIdx + 1).padStart(2, '0')} /{' '}
                        {String(HVAC_PROBLEMS.length).padStart(2, '0')}
                      </span>
                      <h3 className="problem-detail-kicker">{selected.title}</h3>
                    </div>
                  </div>

                  <div className="problem-step-nav">
                    <button
                      type="button"
                      className="audio-icon-btn"
                      aria-label="Previous operational bottleneck"
                      onClick={() => stepProblem(-1)}
                    >
                      <ArrowLeft size={15} />
                    </button>
                    <button
                      type="button"
                      className="audio-icon-btn"
                      aria-label="Next operational bottleneck"
                      onClick={() => stepProblem(1)}
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>

                <div className="problem-story-blocks problem-story-luxe">
                  <div className="problem-story-row problem-stage-row">
                    <div className="problem-stage-badge" aria-hidden="true">
                      <Radio size={15} />
                    </div>
                    <div className="problem-stage-copy">
                      <span className="problem-block-label">01 · Field reality</span>
                      <p>{selected.situation}</p>
                    </div>
                  </div>

                  <div className="problem-story-row problem-stage-row">
                    <div className="problem-stage-badge impact" aria-hidden="true">
                      <AlertTriangle size={15} />
                    </div>
                    <div className="problem-stage-copy">
                      <span className="problem-block-label">02 · Operational cost</span>
                      <p>{selected.consequences}</p>
                    </div>
                  </div>

                  <div className="problem-story-row problem-stage-row resolution">
                    <div className="problem-stage-badge resolved" aria-hidden="true">
                      <ShieldCheck size={16} />
                    </div>
                    <div className="problem-stage-copy">
                      <span className="problem-block-label">03 · How Ansly resolves it</span>
                      <p>{selected.howAnslyHelps}</p>
                      {selected.resolutionHighlights && selected.resolutionHighlights.length > 0 && (
                        <div className="problem-exponents-strip">
                          {selected.resolutionHighlights.map((highlight) => (
                            <span key={highlight} className="problem-exponent-item">
                              <Check size={13} strokeWidth={2.4} aria-hidden="true" />
                              <span>{highlight}</span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="problem-detail-footer">
                  <button
                    type="button"
                    className="light-pill-btn problem-cta-btn"
                    onClick={() => onExploreProblemAction(selected)}
                  >
                    <span>{selected.demoLabel}</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
