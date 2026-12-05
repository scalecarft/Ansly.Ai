import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  AudioLines,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  FileText,
  Headset,
  Layers,
  Mic,
  MicOff,
  Pause,
  PhoneCall,
  Play,
  Repeat,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  CONSOLIDATED_SCENARIOS,
  DASHBOARD_PILLARS,
  SAMPLE_CALLS,
  type ConsolidatedScenarioId,
  type DashboardPillarItem,
} from '../ansly/data';
import { CALL_VOICE_MANIFESTS } from '../ansly/callScripts';
import { formatCallClock } from '../ansly/planner';
import { computeTranscriptViewState, isOutcomeConfirmed } from '../ansly/transcript';
import {
  getRetellDeploymentConfig,
  RETELL_DEPLOYMENT_CHECKLIST,
  type MicCheckStatus,
  type RetellCallControls,
} from '../ansly/retellConfig';
import { DashboardSceneBackdrop } from './DashboardSceneAssets';

interface ConsolidatedDashboardSectionProps {
  sidekickUrl: string;
  activeScenarioId: ConsolidatedScenarioId;
  onScenarioChange: (id: ConsolidatedScenarioId) => void;
  isCallPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  isTryAgentOpen: boolean;
  onTryAgentOpenChange: (open: boolean) => void;
  onBookConsultation: () => void;
  retellControls?: RetellCallControls;
}

const CENTER_WAVE_WEIGHTS = [0.35, 0.72, 0.96, 0.54, 0.84, 0.42];

function ScenarioIcon({ id }: { id: ConsolidatedScenarioId }) {
  switch (id) {
    case 'new-service-request':
      return <Wrench size={18} strokeWidth={2} />;
    case 'rescheduling-cancellation':
      return <CalendarClock size={18} strokeWidth={2} />;
    case 'frustrated-customer':
      return <Users size={18} strokeWidth={2} />;
    case 'fully-booked-schedule':
      return <Clock3 size={18} strokeWidth={2} />;
    case 'after-hours-inquiry':
      return <Zap size={18} strokeWidth={2} />;
    case 'pricing-question':
      return <Tag size={18} strokeWidth={2} />;
    case 'returning-customer':
    default:
      return <Repeat size={18} strokeWidth={2} />;
  }
}

function PillarIcon({ id }: { id: DashboardPillarItem['id'] }) {
  switch (id) {
    case 'conversations':
      return <PhoneCall size={18} strokeWidth={2} />;
    case 'full-call':
      return <Zap size={18} strokeWidth={2} />;
    case 'action':
      return <CalendarClock size={18} strokeWidth={2} />;
    case 'hvac-built':
    default:
      return <ShieldCheck size={18} strokeWidth={2} />;
  }
}

export function ConsolidatedDashboardSection({
  sidekickUrl,
  activeScenarioId,
  onScenarioChange,
  isCallPlaying,
  onPlayingChange,
  isTryAgentOpen,
  onTryAgentOpenChange,
  onBookConsultation,
  retellControls,
}: ConsolidatedDashboardSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 115,
    damping: 25,
    mass: 0.45,
  });

  const bridgeScaleY = useTransform(smoothScroll, [0, 0.25], [0.25, 1]);
  const headerParallaxY = useTransform(smoothScroll, [0, 0.45, 1], [24, 0, -16]);
  const workspaceScale = useTransform(smoothScroll, [0, 0.35, 0.85, 1], [0.965, 1, 1, 0.99]);
  const workspaceY = useTransform(smoothScroll, [0, 0.35, 1], [28, 0, -12]);

  const activeScenario = useMemo(
    () => CONSOLIDATED_SCENARIOS.find((s) => s.id === activeScenarioId) || CONSOLIDATED_SCENARIOS[0],
    [activeScenarioId],
  );

  const isRecorded = activeScenario.kind === 'recorded' && Boolean(activeScenario.sampleCallId);
  const sampleCallId = activeScenario.sampleCallId || 'repair-booking';
  const callData = SAMPLE_CALLS[sampleCallId];
  const manifest = CALL_VOICE_MANIFESTS[sampleCallId];
  const effectiveDuration = Math.max(callData.durationSec, manifest.durationSec);

  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [hasStartedAudio, setHasStartedAudio] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showFullTranscript, setShowFullTranscript] = useState(false);

  const [walkthroughStep, setWalkthroughStep] = useState<number>(activeScenario.turns.length);
  const [isWalkthroughPlaying, setIsWalkthroughPlaying] = useState(false);

  const [micCheckStatus, setMicCheckStatus] = useState<MicCheckStatus>('idle');
  const [tryGreetingTone, setTryGreetingTone] = useState<'warm' | 'dispatch' | 'after-hours'>('warm');
  const retellConfig = useMemo(() => getRetellDeploymentConfig(), []);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptBodyRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;

    if (!isRecorded) {
      audio.pause();
      stopRaf();
      if (isCallPlaying) onPlayingChange(false);
      return;
    }

    if (isCallPlaying) {
      setHasStartedAudio(true);
      if (audio.currentTime >= effectiveDuration - 0.1) {
        audio.currentTime = 0;
        setCurrentTimeSec(0);
      }
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          onPlayingChange(false);
        });
      }
      const tick = () => {
        const el = audioRef.current;
        if (el && !el.paused) {
          setCurrentTimeSec(el.currentTime);
          rafRef.current = requestAnimationFrame(tick);
        }
      };
      stopRaf();
      rafRef.current = requestAnimationFrame(tick);
    } else {
      audio.pause();
      stopRaf();
    }

    return () => stopRaf();
  }, [isCallPlaying, isRecorded, sampleCallId, muted, effectiveDuration, onPlayingChange, stopRaf]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.load();
    }
    setCurrentTimeSec(0);
    setHasStartedAudio(false);
    setShowFullTranscript(false);
    setIsWalkthroughPlaying(false);
    setWalkthroughStep(activeScenario.turns.length);
  }, [activeScenarioId, activeScenario.turns.length]);

  useEffect(() => {
    if (!isWalkthroughPlaying || isRecorded) return;
    if (walkthroughStep >= activeScenario.turns.length) {
      setIsWalkthroughPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setWalkthroughStep((prev) => Math.min(activeScenario.turns.length, prev + 1));
    }, 1450);
    return () => window.clearTimeout(timer);
  }, [isWalkthroughPlaying, isRecorded, walkthroughStep, activeScenario.turns.length]);

  const transcriptState = useMemo(
    () => computeTranscriptViewState(manifest.turns, currentTimeSec, hasStartedAudio),
    [manifest.turns, currentTimeSec, hasStartedAudio],
  );

  const audioOutcomeConfirmed = isOutcomeConfirmed(
    manifest.outcomeConfirmedAtSec,
    currentTimeSec,
    hasStartedAudio,
  );

  useEffect(() => {
    const box = transcriptBodyRef.current;
    if (!box || showFullTranscript || isTryAgentOpen) return;
    if (isRecorded && hasStartedAudio && transcriptState.visibleTurns.length > 0) {
      box.scrollTo({ top: box.scrollHeight, behavior: 'smooth' });
    }
  }, [
    isRecorded,
    hasStartedAudio,
    showFullTranscript,
    isTryAgentOpen,
    transcriptState.visibleTurns.length,
    transcriptState.visibleTurns[transcriptState.visibleTurns.length - 1]?.visibleWords.length,
  ]);

  const handleSelectScenario = (id: ConsolidatedScenarioId) => {
    if (isTryAgentOpen) {
      onTryAgentOpenChange(false);
    }
    if (id === activeScenarioId) return;
    onPlayingChange(false);
    onScenarioChange(id);
  };

  const handleToggleRecordedPlay = () => {
    if (!isRecorded) return;
    if (isTryAgentOpen) onTryAgentOpenChange(false);
    const audio = audioRef.current;
    if (!isCallPlaying) {
      if (currentTimeSec >= effectiveDuration - 0.15 && audio) {
        audio.currentTime = 0;
        setCurrentTimeSec(0);
      }
      setHasStartedAudio(true);
      if (audio) {
        audio.muted = muted;
        void audio.play().catch(() => undefined);
      }
      onPlayingChange(true);
    } else {
      if (audio) audio.pause();
      onPlayingChange(false);
    }
  };

  const handleReplayRecorded = () => {
    if (!isRecorded) return;
    if (isTryAgentOpen) onTryAgentOpenChange(false);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = muted;
    }
    setCurrentTimeSec(0);
    setHasStartedAudio(true);
    onPlayingChange(true);
    if (audio) {
      void audio.play().catch(() => undefined);
    }
  };

  const handleScrub = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, nextSec));
    const audio = audioRef.current;
    if (audio) audio.currentTime = clamped;
    setCurrentTimeSec(clamped);
    if (clamped > 0) setHasStartedAudio(true);
  };

  const handleJumpToTurn = (startSec: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = startSec;
      audio.muted = muted;
      void audio.play().catch(() => undefined);
    }
    setCurrentTimeSec(startSec);
    setHasStartedAudio(true);
    onPlayingChange(true);
  };

  const handleToggleWalkthrough = () => {
    if (isRecorded) {
      handleToggleRecordedPlay();
      return;
    }
    if (isTryAgentOpen) onTryAgentOpenChange(false);
    if (isWalkthroughPlaying) {
      setIsWalkthroughPlaying(false);
      return;
    }
    if (walkthroughStep >= activeScenario.turns.length) {
      setWalkthroughStep(1);
    }
    setIsWalkthroughPlaying(true);
  };

  const handleResetWalkthrough = () => {
    setIsWalkthroughPlaying(false);
    setWalkthroughStep(activeScenario.turns.length);
  };

  // Manual-only Microphone Hardware Readiness Check (NEVER called automatically)
  const handleCheckMicReadiness = async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicCheckStatus('unsupported');
      return;
    }
    setMicCheckStatus('checking');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((track) => track.stop());
      setMicCheckStatus('ready');
    } catch {
      setMicCheckStatus('denied');
    }
  };

  const progressPct = isRecorded ? Math.min(100, (currentTimeSec / effectiveDuration) * 100) : 0;
  const callEnded =
    isRecorded && hasStartedAudio && !isCallPlaying && currentTimeSec >= effectiveDuration - 0.15;

  const getFieldDisplayValue = (
    field: (typeof activeScenario.fields)[number],
  ): { text: string; pending: boolean } => {
    if (!isRecorded || !hasStartedAudio || showFullTranscript) {
      return { text: field.value, pending: false };
    }
    const stages = callData.stages;
    let reached = true;
    if (field.stageKey === 'issue') reached = currentTimeSec >= stages.issueAtSec;
    else if (field.stageKey === 'zip') reached = currentTimeSec >= stages.zipAtSec;
    else if (field.stageKey === 'slot') reached = currentTimeSec >= stages.slotCheckAtSec;
    else if (field.stageKey === 'caller') reached = currentTimeSec >= stages.callerNameAtSec;
    return {
      text: reached ? field.value : field.pendingValue || field.value,
      pending: !reached,
    };
  };

  const isOutcomeActive = isRecorded
    ? !hasStartedAudio || showFullTranscript || audioOutcomeConfirmed
    : walkthroughStep >= activeScenario.turns.length;

  const isCenterReactive = isCallPlaying || isWalkthroughPlaying || isTryAgentOpen;

  const springPop = {
    type: 'spring',
    stiffness: 150,
    damping: 21,
    mass: 0.85,
  } as const;

  const greetingPreviewText =
    tryGreetingTone === 'dispatch'
      ? '“Northline Heating and Air dispatch — I’m Ansly, the automated receptionist. Share your street address and whether it’s cooling or heating, and I’ll check our next technician window.”'
      : tryGreetingTone === 'after-hours'
        ? '“You’ve reached Northline Heating and Air’s after-hours line. I’m Ansly — are you calling about an urgent no-heat, leak, or safety concern, or looking to schedule tomorrow?”'
        : '“Thanks for calling Northline Heating and Air. I’m Ansly, the automated receptionist. How can I help with your heating or cooling today?”';

  return (
    <section
      id="product-dashboard"
      ref={sectionRef}
      data-section-id="product-dashboard"
      className="dash-section"
      aria-labelledby="dash-heading"
    >
      <audio
        ref={audioRef}
        src={callData.audioUrl}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTimeSec(e.currentTarget.currentTime)}
        onEnded={() => {
          setCurrentTimeSec(effectiveDuration);
          onPlayingChange(false);
        }}
      />

      {/* Atmospheric Dusk Residence + HVAC Fleet Backdrop */}
      <DashboardSceneBackdrop />

      <div className="site-container dash-container">
        {/* Scroll Conductor Stem */}
        <div className="dash-scroll-conductor" aria-hidden="true">
          <motion.span
            className="dash-conductor-stem"
            style={reduceMotion ? undefined : { scaleY: bridgeScaleY }}
          />
          <motion.span
            className="dash-conductor-node"
            initial={reduceMotion ? false : { scale: 0.7, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={springPop}
          >
            <AudioLines size={14} strokeWidth={2.2} />
          </motion.span>
        </div>

        {/* Editorial Heroic Header Over Twilight Backdrop */}
        <motion.div
          className="dash-header"
          style={reduceMotion ? undefined : { y: headerParallaxY }}
          initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={springPop}
        >
          <div className="dash-eyebrow-row">
            <span className="dash-eyebrow-rule" aria-hidden="true" />
            <span className="dash-eyebrow-text">The Ansly Product Experience for HVAC</span>
            <span className="dash-eyebrow-rule" aria-hidden="true" />
          </div>

          <h2 id="dash-heading" className="dash-display-title">
            See how Ansly handles real <em>HVAC calls</em> for your business.
          </h2>

          <p className="dash-subtitle">
            From new service requests to urgent issues, listen to real HVAC customer calls and watch
            how Ansly answers, qualifies, and takes action—all in one live workspace.
          </p>
        </motion.div>

        {/* Consolidated 3-Column Frosted Glass Workspace */}
        <motion.div
          className="dash-three-col"
          style={reduceMotion ? undefined : { y: workspaceY, scale: workspaceScale }}
          initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...springPop, delay: 0.05 }}
        >
          {/* LEFT COLUMN: 7 Real HVAC Scenarios */}
          <motion.div
            className="glass-surface dash-card dash-scenarios-card"
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ ...springPop, delay: 0.08 }}
          >
            <div className="dash-card-head">
              <span className="dash-icon-tile" aria-hidden="true">
                <Layers size={19} strokeWidth={2} />
              </span>
              <div>
                <h3 className="dash-card-title">Real HVAC Scenarios</h3>
                <p className="dash-card-sub">Common customer calls your shop receives.</p>
              </div>
            </div>

            <div className="dash-scenarios-list" role="tablist" aria-label="Real HVAC Scenarios">
              {CONSOLIDATED_SCENARIOS.map((item, idx) => {
                const selected = item.id === activeScenario.id && !isTryAgentOpen;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    data-testid={`dash-scenario-${item.id}`}
                    className={`dash-scenario-btn${selected ? ' active' : ''}`}
                    onClick={() => handleSelectScenario(item.id)}
                    initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.95 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    whileHover={reduceMotion ? undefined : { y: -1.5, scale: 1.008 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      ...springPop,
                      delay: Math.min(0.35, 0.05 + idx * 0.045),
                    }}
                  >
                    <span className="dash-scenario-icon" aria-hidden="true">
                      <ScenarioIcon id={item.id} />
                    </span>
                    <div className="dash-scenario-copy">
                      <div className="dash-scenario-title-row">
                        <strong>{item.title}</strong>
                        <span className="dash-scenario-type">{item.badgeText}</span>
                      </div>
                      <span className="dash-scenario-desc">{item.shortDesc}</span>
                    </div>
                    <span className="dash-scenario-arrow" aria-hidden="true">
                      <ArrowRight size={15} strokeWidth={2.2} />
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* CENTER COLUMN: Original 3D Ansly Agent Pedestal + Try Agent CTA */}
          <motion.div
            className="dash-center-stage"
            initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.92 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ ...springPop, delay: 0.12 }}
          >
            <div className="dash-mascot-arena">
              <div
                className={`dash-ambient-glow${isCenterReactive ? ' reactive' : ''}`}
                aria-hidden="true"
              />
              <div className="dash-pedestal-ring outer" aria-hidden="true" />
              <div className="dash-pedestal-ring inner" aria-hidden="true" />

              {/* Flanking Pearl Equalizer Strips */}
              <div className="dash-wave-flank left" aria-hidden="true">
                {CENTER_WAVE_WEIGHTS.map((w, idx) => (
                  <motion.span
                    key={`l-${idx}`}
                    className="dash-wave-bar"
                    animate={
                      reduceMotion
                        ? undefined
                        : isCallPlaying || isWalkthroughPlaying
                          ? { scaleY: [0.32, w, 0.44, w * 0.9] }
                          : { scaleY: [w * 0.45, w * 0.68, w * 0.45] }
                    }
                    transition={{
                      repeat: Infinity,
                      duration: isCallPlaying ? 0.68 + idx * 0.08 : 2.6 + idx * 0.14,
                      ease: 'easeInOut',
                    }}
                  />
                ))}
              </div>

              <div className="dash-wave-flank right" aria-hidden="true">
                {CENTER_WAVE_WEIGHTS.slice()
                  .reverse()
                  .map((w, idx) => (
                    <motion.span
                      key={`r-${idx}`}
                      className="dash-wave-bar"
                      animate={
                        reduceMotion
                          ? undefined
                          : isCallPlaying || isWalkthroughPlaying
                            ? { scaleY: [0.36, w, 0.4, w * 0.95] }
                            : { scaleY: [w * 0.48, w * 0.64, w * 0.48] }
                      }
                      transition={{
                        repeat: Infinity,
                        duration: isCallPlaying ? 0.72 + idx * 0.08 : 2.8 + idx * 0.12,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
              </div>

              {/* Original Ansly 3D Agent Character */}
              <motion.img
                src={sidekickUrl}
                alt="Ansly AI HVAC Voice Agent"
                referrerPolicy="no-referrer"
                className="dash-center-mascot"
                animate={
                  reduceMotion
                    ? undefined
                    : isCenterReactive
                      ? { y: [0, -7, 0], scale: [1, 1.03, 1] }
                      : { y: [0, -5, 0] }
                }
                transition={{
                  repeat: Infinity,
                  duration: isCenterReactive ? 2.1 : 3.8,
                  ease: 'easeInOut',
                }}
              />

              {/* Dark Frosted Glass Pedestal with Ansly Wordmark */}
              <div className="dash-pedestal-base" aria-hidden="true">
                <div className="dash-pedestal-top" />
                <div className="dash-pedestal-front">
                  <span className="dash-pedestal-logo-wrap">
                    <img
                      src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                      alt=""
                      className="dash-pedestal-logo-img"
                    />
                  </span>
                </div>
              </div>
            </div>

            <div className="dash-center-info">
              <div className="dash-agent-title-box">Your AI HVAC Call Agent</div>

              <div className="dash-check-strip" aria-label="Core capabilities">
                <span className="dash-check-item">
                  <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                  <span>Answers calls</span>
                </span>
                <span className="dash-check-sep" aria-hidden="true" />
                <span className="dash-check-item">
                  <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                  <span>Qualifies the need</span>
                </span>
                <span className="dash-check-sep" aria-hidden="true" />
                <span className="dash-check-item">
                  <Check size={13} strokeWidth={2.6} aria-hidden="true" />
                  <span>Takes action</span>
                </span>
              </div>

              <button
                type="button"
                data-testid="dash-try-agent-btn"
                className={`dash-try-cta${isTryAgentOpen ? ' active' : ''}`}
                onClick={() => onTryAgentOpenChange(!isTryAgentOpen)}
              >
                <span className="dash-try-cta-label">
                  <Headset size={18} strokeWidth={2.1} aria-hidden="true" />
                  <span>{isTryAgentOpen ? 'Viewing Try Agent' : 'Try Agent Now'}</span>
                </span>
                <span className="dash-try-cta-arrow" aria-hidden="true">
                  <ArrowRight size={15} strokeWidth={2.3} />
                </span>
              </button>

              {isRecorded ? (
                <button
                  type="button"
                  data-testid="dash-secondary-play-btn"
                  className="dash-secondary-link"
                  onClick={handleToggleRecordedPlay}
                >
                  {isCallPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>
                    {isCallPlaying
                      ? `Pause sample call (${callData.durationLabel})`
                      : `Play a real HVAC call (${callData.durationLabel} demo)`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="dash-secondary-walkthrough-btn"
                  className="dash-secondary-link"
                  onClick={handleToggleWalkthrough}
                >
                  {isWalkthroughPlaying ? <Pause size={15} /> : <Play size={15} />}
                  <span>
                    {isWalkthroughPlaying
                      ? 'Pause walkthrough'
                      : 'Step through illustrative call'}
                  </span>
                </button>
              )}
            </div>
          </motion.div>

          {/* RIGHT COLUMN: Synchronized Response Stage OR Try Agent Voice Studio */}
          <motion.div
            className="glass-surface dash-card dash-response-card"
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ ...springPop, delay: 0.14 }}
          >
            <AnimatePresence mode="wait">
              {isTryAgentOpen ? (
                <motion.div
                  key="try-agent-studio"
                  initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
                  transition={springPop}
                  className="dash-try-panel"
                  data-testid="try-agent-interface"
                >
                  <div className="dash-card-head dash-try-head">
                    <span className="dash-icon-tile" aria-hidden="true">
                      <Headset size={19} strokeWidth={2} />
                    </span>
                    <div className="dash-try-head-copy">
                      <h3 className="dash-card-title">Try Ansly Voice Agent</h3>
                      <p className="dash-card-sub">
                        Retell voice test interface · Microphone never starts automatically.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="dash-back-btn"
                      onClick={() => onTryAgentOpenChange(false)}
                    >
                      <ArrowLeft size={14} />
                      <span>Calls</span>
                    </button>
                  </div>

                  {/* Honest Pre-Deployment Config Banner */}
                  <div className="dash-retell-banner" data-testid="retell-config-status">
                    <div className="dash-retell-status-line">
                      <ShieldCheck size={16} aria-hidden="true" />
                      <strong>{retellConfig.environmentLabel}</strong>
                    </div>
                    <p>
                      {retellConfig.isConfigured
                        ? `Ready to connect with Retell Agent ${retellConfig.agentId}. Click Start Voice Check below to begin.`
                        : 'This voice studio is wired and ready for Retell deployment credentials. Live voice calls and bookings will activate once your Retell Agent ID and server token route are supplied.'}
                    </p>
                  </div>

                  {/* Manual Microphone Readiness Check */}
                  <div className="dash-sub-panel">
                    <div className="dash-sub-panel-head">
                      <span className="dash-sub-panel-title">
                        <Mic size={15} aria-hidden="true" />
                        <span>1. Microphone readiness check (manual only)</span>
                      </span>
                      <span className={`dash-mic-badge state-${micCheckStatus}`}>
                        {micCheckStatus === 'ready'
                          ? 'Mic ready'
                          : micCheckStatus === 'checking'
                            ? 'Checking…'
                            : micCheckStatus === 'denied'
                              ? 'Permission blocked'
                              : micCheckStatus === 'unsupported'
                                ? 'Browser audio unavailable'
                                : 'Off until clicked'}
                      </span>
                    </div>

                    <div className="dash-mic-actions">
                      <button
                        type="button"
                        data-testid="try-agent-mic-check"
                        className="dash-action-btn"
                        onClick={() => void handleCheckMicReadiness()}
                      >
                        {micCheckStatus === 'ready' ? <Mic size={15} /> : <MicOff size={15} />}
                        <span>
                          {micCheckStatus === 'ready'
                            ? 'Re-check microphone'
                            : 'Check microphone access'}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid="try-agent-start-retell"
                        className="dash-retell-start-btn"
                        disabled={!retellConfig.isConfigured}
                        onClick={() => {
                          if (retellConfig.isConfigured && retellControls?.onStartRetellWebCall) {
                            void retellControls.onStartRetellWebCall(retellConfig);
                          }
                        }}
                      >
                        <PhoneCall size={15} />
                        <span>
                          {retellConfig.isConfigured
                            ? 'Start Retell voice test'
                            : 'Awaiting Retell config'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Greeting Style Preview */}
                  <div className="dash-sub-panel">
                    <div className="dash-sub-panel-head">
                      <span className="dash-sub-panel-title">
                        <Sparkles size={15} aria-hidden="true" />
                        <span>2. Preview HVAC call opening behavior</span>
                      </span>
                    </div>

                    <div className="dash-tone-tabs" role="radiogroup" aria-label="HVAC greeting style">
                      {(
                        [
                          { id: 'warm', label: 'Warm Reception' },
                          { id: 'dispatch', label: 'Rapid Dispatch' },
                          { id: 'after-hours', label: 'After-Hours' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          role="radio"
                          aria-checked={tryGreetingTone === opt.id}
                          className={`dash-tone-btn${tryGreetingTone === opt.id ? ' active' : ''}`}
                          onClick={() => setTryGreetingTone(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <p className="dash-greeting-quote">{greetingPreviewText}</p>
                  </div>

                  {/* Retell Deployment Checklist */}
                  <div className="dash-checklist-box">
                    <span className="dash-checklist-kicker">Prepared Retell integration hooks</span>
                    <ul className="dash-checklist-items">
                      {RETELL_DEPLOYMENT_CHECKLIST.map((req) => (
                        <li key={req.key}>
                          <strong>{req.label}</strong>
                          <span>{req.detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="dash-try-footer">
                    <button
                      type="button"
                      className="dash-secondary-link"
                      onClick={() => {
                        onTryAgentOpenChange(false);
                        onScenarioChange('new-service-request');
                        onPlayingChange(true);
                      }}
                    >
                      <Play size={14} />
                      <span>Listen to sample repair call</span>
                    </button>
                    <button
                      type="button"
                      className="dash-consult-mini-btn"
                      onClick={onBookConsultation}
                    >
                      <span>Book 20-min setup call</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key={activeScenario.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
                  transition={springPop}
                  className="dash-response-inner"
                  role="tabpanel"
                  aria-label={activeScenario.title}
                >
                  <div className="dash-card-head dash-response-head">
                    <span className="dash-icon-tile" aria-hidden="true">
                      <PhoneCall size={19} strokeWidth={2} />
                    </span>
                    <div className="dash-response-head-copy">
                      <div className="dash-response-title-row">
                        <h3 className="dash-card-title">See How Ansly Responds</h3>
                        <span className={`dash-kind-tag ${activeScenario.kind}`}>
                          {activeScenario.badgeText}
                        </span>
                      </div>
                      <p className="dash-card-sub">
                        {isRecorded
                          ? 'A real sample HVAC call, synced step by step—so you know what happens.'
                          : 'Illustrative HVAC demonstration showing how Ansly qualifies and routes this situation.'}
                      </p>
                    </div>
                  </div>

                  {/* Audio Console OR Walkthrough Controls */}
                  {isRecorded ? (
                    <div className="dash-audio-bar" data-testid="dash-audio-console">
                      <div className="dash-audio-top">
                        <button
                          type="button"
                          data-testid="dash-audio-play-btn"
                          className="dash-audio-play-btn"
                          aria-label={isCallPlaying ? 'Pause sample call' : 'Play sample call'}
                          onClick={handleToggleRecordedPlay}
                        >
                          {isCallPlaying ? <Pause size={14} /> : <Play size={14} />}
                          <span>
                            {isCallPlaying
                              ? 'Pause'
                              : hasStartedAudio && currentTimeSec > 0 && !callEnded
                                ? 'Resume'
                                : 'Play call'}
                          </span>
                        </button>

                        <button
                          type="button"
                          className="dash-icon-circle-btn"
                          aria-label="Replay sample call"
                          title="Replay from opening greeting"
                          onClick={handleReplayRecorded}
                        >
                          <RotateCcw size={14} />
                        </button>

                        <button
                          type="button"
                          className="dash-icon-circle-btn"
                          aria-label={muted ? 'Unmute call audio' : 'Mute call audio'}
                          onClick={() => setMuted((m) => !m)}
                        >
                          {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                        </button>

                        <div className="dash-audio-scrubber-wrap">
                          <div className="dash-audio-track" aria-hidden="true">
                            <div className="dash-audio-fill" style={{ width: `${progressPct}%` }} />
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={effectiveDuration}
                            step={0.1}
                            value={currentTimeSec}
                            aria-label="Seek call timeline"
                            className="dash-audio-range"
                            onChange={(e) => handleScrub(Number(e.target.value))}
                          />
                        </div>

                        <span className="dash-audio-clock" data-testid="dash-audio-clock">
                          {formatCallClock(currentTimeSec)} / {callData.durationLabel}
                        </span>

                        <button
                          type="button"
                          data-testid="dash-full-transcript-btn"
                          className={`dash-transcript-mode-btn${showFullTranscript ? ' active' : ''}`}
                          onClick={() => setShowFullTranscript((v) => !v)}
                        >
                          <FileText size={13} />
                          <span>{showFullTranscript ? 'Live sync' : 'Full script'}</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="dash-walkthrough-bar">
                      <span className="dash-walkthrough-note">
                        Illustrative conversation · Step {walkthroughStep} of{' '}
                        {activeScenario.turns.length}
                      </span>
                      <div className="dash-walkthrough-actions">
                        <button
                          type="button"
                          className="dash-walkthrough-btn"
                          onClick={handleToggleWalkthrough}
                        >
                          {isWalkthroughPlaying ? <Pause size={13} /> : <Play size={13} />}
                          <span>{isWalkthroughPlaying ? 'Pause' : 'Animate steps'}</span>
                        </button>
                        <button
                          type="button"
                          className="dash-icon-circle-btn"
                          aria-label="Show all illustrative steps"
                          title="Reset to full view"
                          onClick={handleResetWalkthrough}
                        >
                          <RotateCcw size={13} />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Conversation Exchange Panel */}
                  <div
                    ref={transcriptBodyRef}
                    className="dash-chat-stream"
                    aria-live="polite"
                    data-testid="dash-conversation-stream"
                  >
                    {isRecorded && showFullTranscript ? (
                      <div className="dash-turns-list" data-testid="dash-full-transcript">
                        {manifest.turns.map((turn, tIdx) => {
                          const activeTurn =
                            hasStartedAudio &&
                            currentTimeSec >= turn.startSec &&
                            currentTimeSec <= turn.endSec;
                          const spokenTurn = hasStartedAudio && currentTimeSec >= turn.startSec;
                          return (
                            <motion.button
                              key={turn.id}
                              type="button"
                              initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              transition={{ ...springPop, delay: Math.min(0.24, tIdx * 0.03) }}
                              className={`dash-turn-bubble clickable ${turn.speaker === 'Ansly' ? 'is-ansly' : 'is-caller'}${activeTurn ? ' active' : ''}`}
                              onClick={() => handleJumpToTurn(turn.startSec)}
                            >
                              <div className="dash-turn-avatar" aria-hidden="true">
                                {turn.speaker === 'Ansly' ? 'A' : 'C'}
                              </div>
                              <div className="dash-turn-content">
                                <div className="dash-turn-meta">
                                  <strong>
                                    {turn.speaker === 'Ansly' ? 'Ansly (AI Agent)' : 'Caller'}
                                  </strong>
                                  <span>{formatCallClock(turn.startSec)}</span>
                                </div>
                                <p className="dash-turn-text">
                                  {turn.words.map((word, wIdx) => {
                                    const isWordCurrent =
                                      activeTurn &&
                                      currentTimeSec >= word.startSec &&
                                      currentTimeSec <= word.endSec + 0.12;
                                    const isWordSpoken =
                                      spokenTurn && currentTimeSec >= word.startSec;
                                    return (
                                      <span
                                        key={`${turn.id}-w-${wIdx}`}
                                        className={`dash-word${isWordCurrent ? ' current' : isWordSpoken ? ' spoken' : ''}`}
                                      >
                                        {word.text}{' '}
                                      </span>
                                    );
                                  })}
                                </p>
                              </div>
                              {turn.speaker === 'Ansly' && (
                                <span className="dash-turn-voice-mark" aria-hidden="true">
                                  <AudioLines size={14} />
                                </span>
                              )}
                            </motion.button>
                          );
                        })}
                      </div>
                    ) : isRecorded && hasStartedAudio ? (
                      <div className="dash-turns-list" data-testid="dash-live-synced-turns">
                        {transcriptState.visibleTurns.map((turn) => (
                          <motion.div
                            key={turn.id}
                            initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.96 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={springPop}
                            className={`dash-turn-bubble ${turn.speaker === 'Ansly' ? 'is-ansly' : 'is-caller'}${turn.isActiveTurn ? ' active' : ''}`}
                          >
                            <div className="dash-turn-avatar" aria-hidden="true">
                              {turn.speaker === 'Ansly' ? 'A' : 'C'}
                            </div>
                            <div className="dash-turn-content">
                              <div className="dash-turn-meta">
                                <strong>
                                  {turn.speaker === 'Ansly' ? 'Ansly (AI Agent)' : 'Caller'}
                                </strong>
                                <span>{formatCallClock(turn.startSec)}</span>
                              </div>
                              <p className="dash-turn-text">
                                {turn.visibleWords.map((word) => (
                                  <span
                                    key={`${turn.id}-${word.index}`}
                                    className={`dash-word${word.isCurrent ? ' current' : ' spoken'}`}
                                  >
                                    {word.text}{' '}
                                  </span>
                                ))}
                              </p>
                            </div>
                            {turn.speaker === 'Ansly' && (
                              <span className="dash-turn-voice-mark" aria-hidden="true">
                                <AudioLines size={14} />
                              </span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    ) : (
                      <div className="dash-turns-list" data-testid="dash-preview-turns">
                        {activeScenario.turns.slice(0, walkthroughStep).map((turn, tIdx) => (
                          <motion.div
                            key={turn.id}
                            initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.96 }}
                            whileInView={{ opacity: 1, y: 0, scale: 1 }}
                            viewport={{ once: true, amount: 'some' }}
                            transition={{ ...springPop, delay: Math.min(0.24, tIdx * 0.045) }}
                            className={`dash-turn-bubble ${turn.speaker === 'Ansly' ? 'is-ansly' : 'is-caller'}`}
                          >
                            <div className="dash-turn-avatar" aria-hidden="true">
                              {turn.speaker === 'Ansly' ? 'A' : 'C'}
                            </div>
                            <div className="dash-turn-content">
                              <div className="dash-turn-meta">
                                <strong>
                                  {turn.speaker === 'Ansly' ? 'Ansly (AI Agent)' : 'Caller'}
                                </strong>
                                <span>{turn.timeLabel}</span>
                              </div>
                              <p className="dash-turn-text">{turn.text}</p>
                            </div>
                            {turn.isVoiceReply && (
                              <span className="dash-turn-voice-mark" aria-hidden="true">
                                <AudioLines size={14} />
                              </span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Structured Outcome Card + Progressive Detail Grid */}
                  <motion.div
                    className={`dash-outcome-box${isOutcomeActive ? ' confirmed' : ''}`}
                    data-testid="dash-outcome-box"
                    initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ ...springPop, delay: 0.1 }}
                  >
                    <div className="dash-outcome-top">
                      <span className="dash-outcome-check" aria-hidden="true">
                        {isOutcomeActive ? (
                          <CheckCircle2 size={18} strokeWidth={2.2} />
                        ) : (
                          <Clock3 size={18} strokeWidth={2.2} />
                        )}
                      </span>
                      <div>
                        <h4 className="dash-outcome-title">
                          {isOutcomeActive
                            ? activeScenario.outcomeTitle
                            : 'Call Outcome: Qualifying on the line…'}
                        </h4>
                        <p className="dash-outcome-sub">
                          {isOutcomeActive
                            ? activeScenario.outcomeSubtitle
                            : 'Captured details fill automatically as Ansly speaks with the caller.'}
                        </p>
                      </div>
                    </div>

                    <dl className="dash-outcome-fields">
                      {activeScenario.fields.map((field) => {
                        const resolved = getFieldDisplayValue(field);
                        return (
                          <div key={field.label} className="dash-outcome-field">
                            <dt>{field.label}</dt>
                            <dd className={resolved.pending ? 'pending' : ''}>{resolved.text}</dd>
                          </div>
                        );
                      })}
                    </dl>
                  </motion.div>

                  {/* Plain-English Operational Meaning */}
                  <div className="dash-meaning-note">
                    <p>{activeScenario.shopMeaning}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Bottom 4-Pillar Frosted Summary Bar */}
        <motion.div
          className="glass-surface dash-pillars-bar"
          initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...springPop, delay: 0.14 }}
        >
          {DASHBOARD_PILLARS.map((pillar, pIdx) => (
            <motion.div
              key={pillar.id}
              className="dash-pillar-item"
              initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ ...springPop, delay: 0.16 + pIdx * 0.055 }}
            >
              <span className="dash-icon-tile pillar" aria-hidden="true">
                <PillarIcon id={pillar.id} />
              </span>
              <div className="dash-pillar-copy">
                <h4>{pillar.title}</h4>
                <p>{pillar.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
