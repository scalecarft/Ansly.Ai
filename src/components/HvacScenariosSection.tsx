import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  CalendarX2,
  Clock,
  DollarSign,
  Headset,
  MessageCircle,
  Moon,
  PhoneCall,
  Play,
  RefreshCw,
  Repeat,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import type { CutoutState } from '../ansly/assets';
import { HVAC_SCENARIOS, type HvacScenarioItem, type SampleCallId } from '../ansly/data';

interface HvacScenariosSectionProps {
  cutouts: CutoutState;
  onPlaySampleAudio: (callId: SampleCallId) => void;
}

const SPRING_SETTLE = { type: 'spring', stiffness: 135, damping: 22 } as const;

function ScenarioIcon({ id }: { id: HvacScenarioItem['id'] }) {
  switch (id) {
    case 'new-repair':
      return <Wrench size={14} />;
    case 'cancellation':
      return <CalendarX2 size={14} />;
    case 'rescheduling':
      return <RefreshCw size={14} />;
    case 'fully-booked':
      return <Clock size={14} />;
    case 'pricing-inquiry':
      return <DollarSign size={14} />;
    case 'returning-customer':
      return <Repeat size={14} />;
    case 'after-hours':
      return <Moon size={14} />;
    case 'human-assistance':
    default:
      return <Headset size={14} />;
  }
}

export function HvacScenariosSection({
  cutouts,
  onPlaySampleAudio,
}: HvacScenariosSectionProps) {
  const reduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<HvacScenarioItem['id']>(HVAC_SCENARIOS[0].id);

  const activeScenario =
    HVAC_SCENARIOS.find((s) => s.id === activeId) || HVAC_SCENARIOS[0];
  const cutout = cutouts.main[activeScenario.imageKey];

  return (
    <section
      id="scenarios"
      data-section-id="scenarios"
      className="site-section"
      aria-labelledby="scenarios-heading"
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
            <span>Illustrative HVAC Scenario Library</span>
            <span aria-hidden="true">·</span>
            <span>8 real-world call situations</span>
          </div>
          <h2 id="scenarios-heading" className="section-title" style={{ textWrap: 'balance' }}>
            Anyone can answer a call. Handling it is a different story.
          </h2>

          <div className="vertical-tabs scenarios-tab-wrap" role="tablist" aria-label="HVAC call scenarios">
            {HVAC_SCENARIOS.map((sc) => {
              const selected = sc.id === activeScenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`scenario-tab-${sc.id}`}
                  className={`demo-tab-btn${selected ? ' active' : ''}`}
                  onClick={() => setActiveId(sc.id)}
                >
                  <ScenarioIcon id={sc.id} />
                  <span>{sc.label}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        <motion.div
          className="solutions-stage glass-surface"
          initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.978 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...SPRING_SETTLE, delay: 0.08 }}
        >
          <div className="solutions-visual">
            <div className="solutions-backdrop-word" aria-hidden="true">
              {activeScenario.backdropWord}
            </div>
            <img
              src={cutout.url}
              alt={activeScenario.label}
              className="solutions-cutout-img"
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeScenario.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
              className="solutions-dialogue"
              role="tabpanel"
              aria-label={activeScenario.label}
            >
              <div className="dialogue-bubble caller">
                <span className="mini-badge icon-badge">
                  <MessageCircle size={12} />
                  <span>Customer situation</span>
                </span>
                <p>{activeScenario.customerSituation}</p>
              </div>

              <div className="dialogue-bubble ansly">
                <span className="mini-badge icon-badge">
                  <PhoneCall size={12} />
                  <span>Ansly response</span>
                </span>
                <p>{activeScenario.anslyResponse}</p>
              </div>

              <div className="sub-card">
                <div className="scenario-meta-split">
                  <div>
                    <div className="sub-card-head" style={{ marginBottom: 6 }}>
                      <ShieldAlert size={15} />
                      <span>Decision or next action</span>
                    </div>
                    <p className="trio-copy" style={{ opacity: 0.94 }}>
                      {activeScenario.decisionOrNextAction}
                    </p>
                  </div>
                  <div>
                    <div className="sub-card-head" style={{ marginBottom: 6 }}>
                      <span>Intended outcome</span>
                    </div>
                    <p className="trio-copy" style={{ opacity: 0.94 }}>
                      {activeScenario.intendedOutcome}
                    </p>
                  </div>
                </div>

                <div className="captured-fields" style={{ marginTop: 14 }}>
                  {activeScenario.fields.map((f) => (
                    <div key={f.label} className="captured-pill">
                      <span>{f.label}:</span>
                      <strong>{f.value}</strong>
                    </div>
                  ))}
                </div>

                {activeScenario.audioId && (
                  <div style={{ marginTop: 14 }}>
                    <button
                      type="button"
                      className="light-pill-btn"
                      onClick={() => onPlaySampleAudio(activeScenario.audioId!)}
                    >
                      <Play size={14} />
                      <span>Hear matching sample call</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
