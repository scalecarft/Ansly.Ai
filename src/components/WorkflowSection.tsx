import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  PhoneCall,
  Send,
} from 'lucide-react';
import { HOW_IT_WORKS_STAGES, WORKFLOW_OUTCOMES, type WorkflowOutcome } from '../ansly/data';

const SPRING_SETTLE = { type: 'spring', stiffness: 135, damping: 22 } as const;

export function WorkflowSection() {
  const reduceMotion = useReducedMotion();
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [activeOutcomeId, setActiveOutcomeId] = useState<WorkflowOutcome['id']>('confirmed');

  const activeOutcome =
    WORKFLOW_OUTCOMES.find((o) => o.id === activeOutcomeId) || WORKFLOW_OUTCOMES[0];

  const StageIcon = (idx: number) =>
    idx === 0 ? PhoneCall : idx === 1 ? ClipboardList : idx === 2 ? CalendarCheck2 : Send;

  const packetProgressPct = ((activeStageIdx + 0.5) / HOW_IT_WORKS_STAGES.length) * 100;

  return (
    <section
      id="how-it-works"
      data-section-id="how-it-works"
      className="site-section"
      aria-labelledby="how-heading"
    >
      <div className="site-container">
        <motion.div
          className="section-head"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={SPRING_SETTLE}
        >
          <span className="section-eyebrow">How it works</span>
          <h2 id="how-heading" className="section-title" style={{ textWrap: 'balance' }}>
            From first ring to the right next step.
          </h2>
          <p className="section-sub">
            Click through the four operational stages and compare how Ansly concludes each type of HVAC inquiry.
          </p>
        </motion.div>

        {/* Animated Connector Bar Tracking Active Call Stage */}
        <div className="workflow-track-bar" aria-hidden="true">
          <div className="workflow-track-rail" />
          <motion.div
            className="workflow-packet-dot"
            animate={{ left: `${packetProgressPct}%` }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          />
        </div>

        <div className="steps-grid workflow-four-grid">
          {HOW_IT_WORKS_STAGES.map((stage, idx) => {
            const active = activeStageIdx === idx;
            const Icon = StageIcon(idx);
            return (
              <motion.button
                key={stage.step}
                type="button"
                className={`glass-surface step-card${active ? ' active' : ''}`}
                onClick={() => setActiveStageIdx(idx)}
                initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.975 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ ...SPRING_SETTLE, delay: idx * 0.065 }}
              >
                <div className="step-card-top">
                  <div className="step-num-group">
                    <span className="step-icon-tile">
                      <Icon size={17} />
                    </span>
                    <span className="step-num">{stage.step}</span>
                  </div>
                  <span className="mini-badge">{stage.tag}</span>
                </div>
                <h3 className="step-title">{stage.title}</h3>
                <p className="step-desc">{stage.description}</p>
              </motion.button>
            );
          })}
        </div>

        {/* Realistic Outcome Switcher */}
        <motion.div
          className="glass-surface workflow-outcome-panel"
          initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...SPRING_SETTLE, delay: 0.12 }}
        >
          <div className="workflow-outcome-head">
            <div>
              <span className="mini-badge">Outcome comparison</span>
              <h3 className="workspace-title" style={{ marginTop: 8 }}>
                Every call lands in one clear operational outcome
              </h3>
            </div>

            <div className="workflow-outcome-tabs" role="tablist" aria-label="Call outcome types">
              {WORKFLOW_OUTCOMES.map((outcome) => {
                const selected = outcome.id === activeOutcome.id;
                return (
                  <button
                    key={outcome.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`outcome-tab-${outcome.id}`}
                    className={`demo-tab-btn${selected ? ' active' : ''}`}
                    onClick={() => setActiveOutcomeId(outcome.id)}
                  >
                    <span>{outcome.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeOutcome.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="workflow-outcome-grid"
              role="tabpanel"
              aria-label={activeOutcome.label}
            >
              <div className="sub-card">
                <div className="sub-card-head">
                  <PhoneCall size={15} />
                  <span>Caller context</span>
                </div>
                <p className="trio-copy" style={{ opacity: 0.94 }}>
                  {activeOutcome.callerSummary}
                </p>
              </div>

              <div className="sub-card">
                <div className="sub-card-head">
                  <ClipboardList size={15} />
                  <span>Rule qualification</span>
                </div>
                <p className="trio-copy" style={{ opacity: 0.94 }}>
                  {activeOutcome.qualificationNote}
                </p>
              </div>

              <div className="sub-card accent">
                <div className="sub-card-head">
                  <ArrowRight size={15} />
                  <span>Next action</span>
                </div>
                <p className="trio-title" style={{ fontSize: 15 }}>
                  {activeOutcome.nextAction}
                </p>
                <p className="trio-copy">{activeOutcome.teamUpdate}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
