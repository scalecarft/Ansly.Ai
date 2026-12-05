import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowLeftRight, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { BENEFITS_TIMELINE } from '../ansly/data';

const SPRING_SETTLE = { type: 'spring', stiffness: 135, damping: 22 } as const;

export function BenefitsTimelineSection() {
  const reduceMotion = useReducedMotion();
  const [selectedMomentId, setSelectedMomentId] = useState(BENEFITS_TIMELINE[0].id);
  const [viewMode, setViewMode] = useState<'timeline' | 'overview'>('timeline');

  const activeMoment =
    BENEFITS_TIMELINE.find((m) => m.id === selectedMomentId) || BENEFITS_TIMELINE[0];

  return (
    <section
      id="benefits"
      data-section-id="benefits"
      className="site-section"
      aria-labelledby="benefits-heading"
    >
      <div className="site-container">
        <motion.div
          className="section-head"
          style={{ maxWidth: 860 }}
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={SPRING_SETTLE}
        >
          <span className="section-eyebrow">Operational impact</span>
          <h2 id="benefits-heading" className="section-title" style={{ textWrap: 'balance' }}>
            Same business. Fewer interruptions.
          </h2>
          <p className="section-sub">
            Compare how a typical HVAC day unfolds without Ansly versus with structured call handling—Focused strictly on day-to-day execution.
          </p>

          <div className="vertical-tabs" style={{ marginTop: 18 }}>
            <button
              type="button"
              className={`demo-tab-btn${viewMode === 'timeline' ? ' active' : ''}`}
              onClick={() => setViewMode('timeline')}
            >
              <Clock size={14} />
              <span>Day-in-the-life timeline</span>
            </button>
            <button
              type="button"
              className={`demo-tab-btn${viewMode === 'overview' ? ' active' : ''}`}
              onClick={() => setViewMode('overview')}
            >
              <ArrowLeftRight size={14} />
              <span>All 6 operational shifts</span>
            </button>
          </div>
        </motion.div>

        {viewMode === 'timeline' ? (
          <motion.div
            className="glass-surface benefits-stage"
            initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.978 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ ...SPRING_SETTLE, delay: 0.08 }}
          >
            <div className="benefits-moment-strip" role="tablist" aria-label="Moments of an HVAC workday">
              {BENEFITS_TIMELINE.map((moment) => {
                const selected = moment.id === activeMoment.id;
                return (
                  <button
                    key={moment.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={`call-radio-pill${selected ? ' active' : ''}`}
                    onClick={() => setSelectedMomentId(moment.id)}
                  >
                    <span>{moment.timeOfDay.split('·')[0].trim()}</span>
                    <span className="call-radio-dur">{moment.benefitFocus}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMoment.id}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="benefits-compare-grid"
                role="tabpanel"
                aria-label={activeMoment.timeOfDay}
              >
                <div className="sub-card benefits-col-without">
                  <div className="sub-card-head">
                    <XCircle size={16} />
                    <span>Without Ansly · {activeMoment.timeOfDay}</span>
                  </div>
                  <h3 className="trio-title" style={{ fontSize: 20 }}>
                    {activeMoment.withoutAnsly.title}
                  </h3>
                  <p className="trio-copy" style={{ fontSize: 15, opacity: 0.88 }}>
                    {activeMoment.withoutAnsly.detail}
                  </p>
                </div>

                <div className="sub-card accent benefits-col-with">
                  <div className="sub-card-head">
                    <CheckCircle2 size={16} />
                    <span>With Ansly · {activeMoment.benefitFocus}</span>
                  </div>
                  <h3 className="trio-title" style={{ fontSize: 20 }}>
                    {activeMoment.withAnsly.title}
                  </h3>
                  <p className="trio-copy" style={{ fontSize: 15, opacity: 0.96 }}>
                    {activeMoment.withAnsly.detail}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="benefits-overview-grid">
            {[
              {
                title: 'Potential reduction in missed inquiries',
                copy: 'First-ring pickup engages homeowners before they hang up for voicemail and dial the next shop.',
              },
              {
                title: 'Fewer interruptions for technicians and owners',
                copy: 'Hands-on diagnostic and installation work finishes faster when routine intake stops breaking focus.',
              },
              {
                title: 'Additional support for office staff',
                copy: 'Overflow callers get immediate, polite assistance instead of stacking up on hold during peak heatwaves or freezes.',
              },
              {
                title: 'Appointment coordination within your limits',
                copy: 'Schedules and reschedules follow crew buffers, service zones, and daily capacity rules.',
              },
              {
                title: 'Structured customer information capture',
                copy: 'Every call logs name, ZIP code, equipment age or symptoms, and property access notes consistently.',
              },
              {
                title: 'After-hours handling coverage',
                copy: 'Configured evening and weekend rules distinguish true emergencies from next-morning tune-up requests.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                className="glass-surface benefits-overview-card"
                initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ ...SPRING_SETTLE, delay: idx * 0.06 }}
              >
                <CheckCircle2 size={18} style={{ opacity: 0.9 }} />
                <h3 className="trio-title" style={{ marginTop: 10 }}>
                  {item.title}
                </h3>
                <p className="trio-copy">{item.copy}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
