import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  Check,
  Code2,
  Layers,
  MapPin,
  MessageSquare,
  Phone,
  Settings,
  Sparkles,
  Truck,
  UserCheck,
} from 'lucide-react';
import { BUSINESS_RULES, INTEGRATION_NODES, type BusinessRuleOption } from '../ansly/data';

interface IntegrationsSectionProps {
  sidekickUrl: string;
  onOpenIntegrationsDemo: () => void;
}

const NODE_ORBIT_DELTAS: Record<string, { dx: [number, number]; dy: [number, number] }> = {
  crm: { dx: [-14, 16], dy: [12, -10] },
  calendar: { dx: [-16, 14], dy: [-10, 12] },
  phone: { dx: [10, -10], dy: [16, -16] },
  dispatch: { dx: [-10, 10], dy: [-16, 16] },
  messaging: { dx: [16, -14], dy: [10, -12] },
  webhooks: { dx: [14, -16], dy: [-12, 10] },
};

const NODE_SYNC_SUMMARIES: Record<string, string> = {
  crm: 'Caller records, transcript notes, and ServiceTitan / HubSpot deals logged automatically.',
  calendar: 'Real-time technician capacity checked against Google Calendar & Cal.com before booking.',
  phone: 'Answered on the first ring with custom forwarding rules and warm human fallback.',
  dispatch: 'Urgent HVAC & home service requests dispatched straight into Jobber or Housecall Pro.',
  messaging: 'Instant appointment confirmations and missed-call rescue texts sent in seconds.',
  webhooks: 'Structured JSON webhooks pushed live to Make, Zapier, and custom endpoints.',
};

function ToolBrandLogo({ toolId }: { toolId: string }) {
  switch (toolId) {
    case 'servicetitan':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 14.5 L11 8 L14 14.5 M9.3 12.2 H12.7 M14.5 9.5 H17.5 M16 9.5 V15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'hubspot':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <circle cx="13.5" cy="12.5" r="3.4" fill="none" stroke="#FF7A59" strokeWidth="2.1" />
          <circle cx="13.5" cy="5.5" r="1.7" fill="#FF7A59" />
          <circle cx="7" cy="15.5" r="2" fill="#FF7A59" />
          <circle cx="19" cy="16.5" r="1.5" fill="#FF7A59" />
          <path d="M13.5 7.2 V9.1 M10.6 13.8 L8.7 14.8 M16.3 14.4 L17.8 15.6" stroke="#FF7A59" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'gcal':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="3" fill="#fff" stroke="#60A5FA" strokeWidth="1.8" />
          <path d="M4 9 H20" stroke="#3B82F6" strokeWidth="2" />
          <text x="12" y="16.5" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#1D4ED8">
            31
          </text>
        </svg>
      );
    case 'calcom':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <rect x="4" y="5" width="16" height="14" rx="3.5" fill="currentColor" opacity="0.16" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="9.5" cy="12" r="2.2" fill="currentColor" />
          <path d="M14 9.8 V14.2 M16.8 11.2 V14.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'jobber':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <rect x="5" y="5" width="14" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9.5 9 V14 C9.5 15.2 14.5 15.2 14.5 14 V9" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'housecall':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <path d="M5 10.5 L12 4.5 L19 10.5 V18.5 H5 Z" fill="none" stroke="#60A5FA" strokeWidth="1.9" strokeLinejoin="round" />
          <path d="M9.5 13 H14.5 M12 10.5 V15.5" stroke="#93C5FD" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'make':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <rect x="5" y="6" width="3" height="12" rx="1.2" transform="rotate(-14 6.5 12)" fill="#C084FC" />
          <rect x="10.5" y="6" width="3" height="12" rx="1.2" fill="#A855F7" />
          <rect x="16" y="6" width="3" height="12" rx="1.2" transform="rotate(8 17.5 12)" fill="#E879F9" />
        </svg>
      );
    case 'zapier':
      return (
        <svg viewBox="0 0 24 24" className="tool-svg-icon" aria-hidden="true">
          <path d="M12 4 V20 M4 12 H20 M6.3 6.3 L17.7 17.7 M17.7 6.3 L6.3 17.7" stroke="#FF7A33" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

function NodeCategoryIcon({ id }: { id: string }) {
  switch (id) {
    case 'crm':
      return <Layers size={18} />;
    case 'calendar':
      return <Calendar size={18} />;
    case 'phone':
      return <Phone size={18} />;
    case 'dispatch':
      return <Truck size={18} />;
    case 'messaging':
      return <MessageSquare size={18} />;
    case 'webhooks':
    default:
      return <Code2 size={18} />;
  }
}

function RuleRowIcon({ id }: { id: BusinessRuleOption['id'] }) {
  switch (id) {
    case 'rules':
      return <Settings size={17} />;
    case 'area':
      return <MapPin size={17} />;
    case 'availability':
      return <Calendar size={17} />;
    case 'fallback':
      return <UserCheck size={17} />;
    case 'records':
    default:
      return <Layers size={17} />;
  }
}

function ScrollOrbitNode({
  node,
  idx,
  selected,
  scrollProgress,
  onSelect,
}: {
  node: (typeof INTEGRATION_NODES)[number];
  idx: number;
  selected: boolean;
  scrollProgress: ReturnType<typeof useSpring>;
  onSelect: () => void;
}) {
  const delta = NODE_ORBIT_DELTAS[node.id] || { dx: [0, 0], dy: [0, 0] };
  const driftX = useTransform(scrollProgress, [0, 1], delta.dx);
  const driftY = useTransform(scrollProgress, [0, 1], delta.dy);

  return (
    <motion.div
      className={`orbit-node-slot ${node.positionClass}`}
      style={{ x: driftX, y: driftY }}
      initial={{ opacity: 0, scale: 0.84 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: idx * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <button
        type="button"
        className={`orbit-node${selected ? ' active' : ''}`}
        onClick={onSelect}
      >
        <div className="orbit-node-left">
          <span className="orbit-icon-tile">
            <NodeCategoryIcon id={node.id} />
          </span>
          <span className="orbit-node-cat">{node.category}</span>
        </div>

        {node.tools.length > 0 ? (
          <div className="orbit-node-tools">
            {node.tools.map((tool) => (
              <div key={tool.id} className="orbit-tool-item">
                <ToolBrandLogo toolId={tool.id} />
                <span>{tool.name}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="orbit-node-sub">{node.subtitle}</div>
        )}
      </button>
    </motion.div>
  );
}

export function IntegrationsSection({
  sidekickUrl,
  onOpenIntegrationsDemo,
}: IntegrationsSectionProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>('crm');
  const [activeRuleId, setActiveRuleId] = useState<BusinessRuleOption['id']>('rules');
  const [ruleToggleState, setRuleToggleState] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const rule of BUSINESS_RULES) {
      for (const toggle of rule.toggles) {
        initial[toggle.id] = toggle.defaultOn;
      }
    }
    return initial;
  });

  const orbitShowcaseRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: orbitShowcaseRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 24,
    mass: 0.5,
  });

  const outerOrbitRotate = useTransform(smoothScroll, [0, 1], [-22, 24]);
  const innerOrbitRotate = useTransform(smoothScroll, [0, 1], [18, -18]);
  const hubScale = useTransform(smoothScroll, [0, 0.48, 1], [0.88, 1.04, 0.98]);
  const hubLiftY = useTransform(smoothScroll, [0, 0.5, 1], [22, 0, -14]);

  const activeRule = BUSINESS_RULES.find((r) => r.id === activeRuleId) || BUSINESS_RULES[0];
  const selectedNode = INTEGRATION_NODES.find((n) => n.id === selectedNodeId) || INTEGRATION_NODES[0];

  const handleToggleRule = (toggleId: string) => {
    setRuleToggleState((prev) => ({
      ...prev,
      [toggleId]: !prev[toggleId],
    }));
  };

  return (
    <section
      id="integrations"
      data-section-id="integrations"
      className="site-section"
      aria-labelledby="integrations-heading"
    >
      <div className="site-container">
        <div className="section-head workflow-head">
          <span className="section-eyebrow">Integrations &amp; Controls</span>
          <h2 id="integrations-heading" className="section-title">
            Your tools. Your workflow. Your choice.
          </h2>
          <p className="section-sub">
            Connect Ansly with the tools you already use and keep your operations running the way you want.
          </p>
        </div>

        {/* 3D Scroll-Animated Orbital Integration Showcase */}
        <div ref={orbitShowcaseRef} className="glass-surface orbit-showcase">
          <div className="orbit-canvas">
            {/* Scroll-rotated 3D Perspective Orbital Halo */}
            <motion.div
              className="orbit-3d-rings"
              style={{ rotate: outerOrbitRotate }}
              aria-hidden="true"
            >
              <div className="orbit-3d-plane" />
              <div className="orbit-3d-plane inner" />
            </motion.div>

            <motion.svg
              className="orbit-ring-svg"
              viewBox="0 0 880 410"
              fill="none"
              style={{ rotate: innerOrbitRotate }}
              aria-hidden="true"
            >
              <ellipse
                cx="440"
                cy="205"
                rx="328"
                ry="148"
                stroke="rgba(255,255,255,0.36)"
                strokeWidth="2"
                strokeDasharray="6 7"
              />
              <ellipse
                cx="440"
                cy="205"
                rx="232"
                ry="108"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1.5"
              />
              {/* Orbital signal dots */}
              <circle cx="440" cy="57" r="6" fill="#fff" opacity="0.95" />
              <circle cx="150" cy="255" r="5" fill="#fff" opacity="0.82" />
              <circle cx="730" cy="155" r="5" fill="#fff" opacity="0.82" />
              <circle cx="520" cy="348" r="6" fill="#fff" opacity="0.95" />
            </motion.svg>

            {/* Center 3D Voice Agent Hub */}
            <motion.div
              className="orbit-center-hub"
              style={{ scale: hubScale, y: hubLiftY }}
              initial={{ opacity: 0, scale: 0.78 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                className="orbit-hub-conic"
                style={{ rotate: outerOrbitRotate }}
                aria-hidden="true"
              />
              <div className="orbit-hub-halo" aria-hidden="true" />
              <div className="orbit-hub-3d-stage">
                <img
                  src={sidekickUrl}
                  alt="Ansly 3D Voice Agent"
                  className="orbit-hub-model"
                />
                <div className="orbit-hub-pedestal" aria-hidden="true" />
              </div>
              <div className="orbit-hub-brand-bar">
                <span className="brand-logo orbit-hub-logo">
                  <img
                    src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                    alt="Ansly"
                    className="brand-logo-img"
                  />
                </span>
                <span className="orbit-hub-caption">3D Live Hub</span>
              </div>
            </motion.div>

            {/* 6 Scroll-Drifting & Pop-Up Radial Tool Cards */}
            {INTEGRATION_NODES.map((node, idx) => (
              <ScrollOrbitNode
                key={node.id}
                node={node}
                idx={idx}
                selected={selectedNodeId === node.id}
                scrollProgress={smoothScroll}
                onSelect={() => setSelectedNodeId(node.id)}
              />
            ))}
          </div>

          <div className="orbit-footer-row">
            <div className="orbit-sync-readout">
              <Sparkles size={14} />
              <span>
                <strong>{selectedNode.category}:</strong>{' '}
                {NODE_SYNC_SUMMARIES[selectedNode.id]}
              </span>
            </div>
            <div className="orbit-footer-actions">
              <span className="orbit-footnote">Potential connections · compatibility varies</span>
              <button type="button" className="light-pill-btn" onClick={onOpenIntegrationsDemo}>
                <span>Inspect live call sync</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Keep Control of Your Business Interactive Rules Panel */}
        <div className="glass-surface control-panel-wrap">
          <div className="control-left-copy">
            <h3 className="control-title">Keep control of your business.</h3>
            <p className="control-sub">
              Set the rules, define availability, and make sure Ansly works exactly the way your business operates.
            </p>
          </div>

          <div className="control-rules-list" role="tablist" aria-label="Business configuration categories">
            {BUSINESS_RULES.map((rule) => {
              const active = activeRuleId === rule.id;
              return (
                <button
                  key={rule.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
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

          {/* Interactive Settings Mockup Card */}
          <div className="control-settings-card" role="tabpanel" aria-label={`${activeRule.title} settings`}>
            <div className="settings-card-header">
              <span className="brand-logo settings-card-logo">
                <img
                  src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                  alt="Ansly"
                  className="brand-logo-img"
                />
              </span>
              <span className="settings-card-label">Business Settings</span>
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
                <h4 className="settings-pane-title">{activeRule.panelTitle}</h4>
                <div className="settings-toggles-list">
                  {activeRule.toggles.map((t) => {
                    const checked = Boolean(ruleToggleState[t.id]);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="switch"
                        aria-checked={checked}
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
