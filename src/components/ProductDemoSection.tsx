import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import {
  Activity,
  AudioLines,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  FileText,
  HelpCircle,
  MessageSquareText,
  Pause,
  PhoneCall,
  Play,
  RotateCcw,
  Send,
  SignalHigh,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Workflow,
} from 'lucide-react';
import {
  ANSLY_QA,
  DEMO_TABS,
  FOLLOWUP_MESSAGES,
  LEADS_PIPELINE,
  SAMPLE_CALLS,
  type DemoTabId,
  type SampleCallId,
} from '../ansly/data';
import { CALL_VOICE_MANIFESTS } from '../ansly/callScripts';
import { formatCallClock } from '../ansly/planner';
import { computeTranscriptViewState, isOutcomeConfirmed } from '../ansly/transcript';

interface ProductDemoSectionProps {
  activeTab: DemoTabId;
  onTabChange: (tab: DemoTabId) => void;
  activeCall: SampleCallId;
  onCallChange: (call: SampleCallId) => void;
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  sidekickUrl: string;
}

const WAVE_BARS = [26, 54, 74, 42, 86, 62, 34, 78, 92, 48, 66, 38, 82, 56, 30, 72, 60, 44];

export function ProductDemoSection({
  activeTab,
  onTabChange,
  activeCall,
  onCallChange,
  isPlaying,
  onPlayingChange,
  sidekickUrl,
}: ProductDemoSectionProps) {
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showFullTranscript, setShowFullTranscript] = useState(false);
  const [selectedBookingIdx, setSelectedBookingIdx] = useState(0);
  const [anslyQuestion, setAnslyQuestion] = useState(ANSLY_QA[0].question);
  const [anslyAnswer, setAnslyAnswer] = useState(ANSLY_QA[0].answer);
  const [customPrompt, setCustomPrompt] = useState('');

  const sectionRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const transcriptBodyRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);

  // Smooth scroll-linked entrance choreography from Hero downward into Live Call Workspace
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start 18%'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.55,
  });

  const bridgeScaleY = useTransform(smoothScroll, [0, 1], [0.25, 1]);
  const bridgeOpacity = useTransform(smoothScroll, [0, 0.35, 1], [0.25, 0.9, 1]);
  const headLiftY = useTransform(smoothScroll, [0, 1], [34, 0]);
  const headOpacity = useTransform(smoothScroll, [0, 0.65, 1], [0.65, 0.95, 1]);
  const stageLiftY = useTransform(smoothScroll, [0, 1], [44, 0]);
  const stageScale = useTransform(smoothScroll, [0, 1], [0.968, 1]);

  const callData = SAMPLE_CALLS[activeCall];
  const manifest = CALL_VOICE_MANIFESTS[activeCall];
  const effectiveDuration = Math.max(callData.durationSec, manifest.durationSec);

  const transcriptState = useMemo(
    () => computeTranscriptViewState(manifest.turns, currentTimeSec, hasStarted),
    [manifest.turns, currentTimeSec, hasStarted],
  );

  const outcomeConfirmed = isOutcomeConfirmed(
    manifest.outcomeConfirmedAtSec,
    currentTimeSec,
    hasStarted,
  );

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  // Sync audio playback with isPlaying prop (including when triggered from Hero CTA)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;

    if (isPlaying) {
      setHasStarted(true);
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
  }, [isPlaying, activeCall, muted, effectiveDuration, onPlayingChange, stopRaf]);

  // Reset timeline and blank transcript whenever scenario changes
  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.load();
    }
    setCurrentTimeSec(0);
    setHasStarted(false);
  }, [activeCall]);

  // Auto-scroll live transcript to keep the newest spoken words smoothly visible
  useEffect(() => {
    const box = transcriptBodyRef.current;
    if (!box || showFullTranscript) return;
    if (hasStarted && transcriptState.visibleTurns.length > 0) {
      box.scrollTo({
        top: box.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [
    hasStarted,
    showFullTranscript,
    transcriptState.visibleTurns.length,
    transcriptState.visibleTurns[transcriptState.visibleTurns.length - 1]?.visibleWords.length,
  ]);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!isPlaying) {
      if (currentTimeSec >= effectiveDuration - 0.15 && audio) {
        audio.currentTime = 0;
        setCurrentTimeSec(0);
      }
      setHasStarted(true);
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

  const handleReplay = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.muted = muted;
    }
    setCurrentTimeSec(0);
    setHasStarted(true);
    onPlayingChange(true);
    if (audio) {
      void audio.play().catch(() => undefined);
    }
  };

  const handleSelectScenario = (id: SampleCallId) => {
    if (id === activeCall) return;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    onPlayingChange(false);
    setCurrentTimeSec(0);
    setHasStarted(false);
    onCallChange(id);
  };

  const handleScrub = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, nextSec));
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = clamped;
    }
    setCurrentTimeSec(clamped);
    if (clamped > 0) {
      setHasStarted(true);
    }
  };

  const handleJumpToTurn = (startSec: number) => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = startSec;
      audio.muted = muted;
      void audio.play().catch(() => undefined);
    }
    setCurrentTimeSec(startSec);
    setHasStarted(true);
    onPlayingChange(true);
  };

  const handleAnslyPreset = (idx: number) => {
    const item = ANSLY_QA[idx];
    setAnslyQuestion(item.question);
    setAnslyAnswer(item.answer);
    if (item.triggerSampleCall) {
      onTabChange('calls');
      onCallChange('repair-booking');
      setTimeout(() => {
        handleReplay();
      }, 40);
    }
  };

  const handleAnslySubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = customPrompt.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    setAnslyQuestion(q);
    if (lower.includes('book') || lower.includes('calendar') || lower.includes('appointment')) {
      setAnslyAnswer(ANSLY_QA[1].answer);
    } else if (lower.includes('sample') || lower.includes('hear') || lower.includes('audio')) {
      setAnslyAnswer(ANSLY_QA[5].answer);
      onTabChange('calls');
      onCallChange('repair-booking');
      setTimeout(() => {
        handleReplay();
      }, 40);
    } else if (lower.includes('price') || lower.includes('cost') || lower.includes('minute') || lower.includes('estimate')) {
      setAnslyAnswer(ANSLY_QA[4].answer);
    } else {
      setAnslyAnswer(
        `Ansly handles "${q}" directly on the line — qualifying the caller in your business name, checking open slots, and logging contact and SMS follow-up details.`,
      );
    }
    setCustomPrompt('');
  };

  const progressPct = Math.min(100, (currentTimeSec / effectiveDuration) * 100);
  const callEnded = hasStarted && !isPlaying && currentTimeSec >= effectiveDuration - 0.15;

  const transcriptStatusLabel = !hasStarted
    ? 'Ready · Press Play'
    : callEnded
      ? 'Call complete'
      : !isPlaying
        ? 'Paused'
        : transcriptState.isPausedBetweenTurns
          ? 'Listening pause'
          : transcriptState.activeSpeaker === 'Ansly'
            ? 'Ansly speaking'
            : transcriptState.activeSpeaker === 'Jamie'
              ? 'Jamie speaking'
              : 'Connecting';

  const qualityStateLabel = isPlaying
    ? 'Streaming live'
    : callEnded
      ? 'Call logged'
      : hasStarted
        ? 'Line paused'
        : 'HD line ready';

  return (
    <section
      ref={sectionRef}
      id="product-demo"
      data-section-id="demo"
      className="site-section demo-section"
      aria-labelledby="demo-heading"
    >
      {/* Hidden native voice playback element */}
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

      <div className="site-container">
        {/* Smooth scroll-linked connector descending from Hero into Live Call Workspace */}
        <motion.div
          className="demo-scroll-bridge"
          style={{ opacity: bridgeOpacity }}
          aria-hidden="true"
        >
          <motion.span className="demo-bridge-stem" style={{ scaleY: bridgeScaleY }} />
          <span className="demo-bridge-node">
            <AudioLines size={14} />
          </span>
        </motion.div>

        <motion.div
          className="section-head demo-head"
          style={{ y: headLiftY, opacity: headOpacity }}
        >
          <span className="section-eyebrow">Live call workspace</span>
          <h2 id="demo-heading" className="section-title demo-title">
            Real customer calls, answered and booked on the spot.
          </h2>
          <p className="section-sub">
            Hear Ansly and Jamie across two full calls for Northline Heating and Air, with live word captions and confirmed scheduling.
          </p>
        </motion.div>

        {/* Consolidated Single-Surface Workspace */}
        <motion.div
          className="glass-surface demo-stage-card"
          style={{ y: stageLiftY, scale: stageScale }}
        >
          {/* Unified Workspace Tab Bar */}
          <div className="demo-tab-bar" role="tablist" aria-label="Ansly workspace views">
            {DEMO_TABS.map((tab) => {
              const active = activeTab === tab.id;
              const tabIcon =
                tab.id === 'calls' ? (
                  <PhoneCall size={15} />
                ) : tab.id === 'leads' ? (
                  <Users size={15} />
                ) : tab.id === 'bookings' ? (
                  <CalendarCheck2 size={15} />
                ) : tab.id === 'follow-ups' ? (
                  <MessageSquareText size={15} />
                ) : tab.id === 'integrations' ? (
                  <Workflow size={15} />
                ) : (
                  <HelpCircle size={15} />
                );
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`demo-tab-btn${active ? ' active' : ''}`}
                  onClick={() => onTabChange(tab.id)}
                >
                  {tabIcon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" aria-label={`${activeTab} workspace view`}>
            {activeTab === 'calls' && (
              <div className="calls-workspace">
                <div className="workspace-topbar">
                  <div>
                    <div className="workspace-kicker">
                      <AudioLines size={14} />
                      <span>Incoming call</span>
                      <span aria-hidden="true">·</span>
                      <span>{callData.businessName}</span>
                    </div>
                    <h3 className="workspace-title">{callData.title}</h3>
                  </div>

                  <div className="call-radio-group" role="radiogroup" aria-label="Select sample call">
                    {(['repair-booking', 'quote-followup'] as const).map((id) => {
                      const item = SAMPLE_CALLS[id];
                      const selected = activeCall === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          className={`call-radio-pill${selected ? ' active' : ''}`}
                          onClick={() => handleSelectScenario(id)}
                        >
                          <span>{item.label}</span>
                          <span className="call-radio-dur">{item.durationLabel}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Split Layout: Player + Intake/Outcome Left | Clean Word-by-Word Transcript Right */}
                <div className="calls-split-grid">
                  <div className="calls-player-col">
                    {/* Audio Console with Call Quality Indicator & Visual Progress Bar */}
                    <div className="audio-console">
                      <div className="audio-quality-bar" data-testid="call-quality-indicator">
                        <div className="quality-left">
                          <SignalHigh size={14} aria-hidden="true" />
                          <span className="quality-label">Call Quality</span>
                          <span className="quality-bars" aria-hidden="true">
                            <span className="q-bar q1" />
                            <span className="q-bar q2" />
                            <span className="q-bar q3" />
                            <span className="q-bar q4" />
                          </span>
                          <span className="quality-metrics">
                            HD 44.1 kHz · 240 ms latency · 99.4% clarity
                          </span>
                        </div>
                        <span className={`quality-state${isPlaying ? ' live' : ''}`}>
                          <Activity size={13} aria-hidden="true" />
                          <span>{qualityStateLabel}</span>
                        </span>
                      </div>

                      <div className="audio-controls-row">
                        <button
                          type="button"
                          className="audio-play-btn"
                          aria-label={isPlaying ? 'Pause sample call' : 'Play sample call'}
                          onClick={handleTogglePlay}
                        >
                          {isPlaying ? <Pause size={17} /> : <Play size={17} />}
                          <span>
                            {isPlaying
                              ? 'Pause'
                              : hasStarted && currentTimeSec > 0 && !callEnded
                                ? 'Resume'
                                : 'Play call'}
                          </span>
                        </button>

                        <button
                          type="button"
                          className="audio-icon-btn"
                          aria-label="Replay sample call"
                          title="Replay from opening greeting"
                          onClick={handleReplay}
                        >
                          <RotateCcw size={16} />
                        </button>

                        <button
                          type="button"
                          className="audio-icon-btn"
                          aria-label={muted ? 'Unmute call audio' : 'Mute call audio'}
                          onClick={() => setMuted((m) => !m)}
                        >
                          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                        </button>

                        <div className="waveform-strip" aria-hidden="true">
                          {WAVE_BARS.map((heightPct, i) => {
                            const barThreshold = (i / WAVE_BARS.length) * 100;
                            const activeBar = progressPct >= barThreshold;
                            return (
                              <span
                                key={i}
                                className={`wave-bar${activeBar ? ' lit' : ''}${isPlaying ? ' pulsing' : ''}`}
                                style={{
                                  height: `${Math.max(22, heightPct)}%`,
                                  animationDelay: `${i * 55}ms`,
                                }}
                              />
                            );
                          })}
                        </div>

                        <div className="audio-clock" data-testid="call-clock">
                          {formatCallClock(currentTimeSec)} / {callData.durationLabel}
                        </div>
                      </div>

                      {/* Visual Progress Bar + Accessible Seek Range */}
                      <div className="audio-progress-wrap">
                        <div
                          className="audio-progress-track"
                          data-testid="call-progress-bar"
                          aria-hidden="true"
                        >
                          <div
                            className="audio-progress-fill"
                            style={{ width: `${progressPct}%` }}
                          />
                          <span
                            className="audio-progress-thumb"
                            style={{ left: `${progressPct}%` }}
                          />
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={effectiveDuration}
                          step={0.1}
                          value={currentTimeSec}
                          aria-label="Seek call timeline"
                          className="audio-scrub-overlay"
                          onChange={(e) => handleScrub(Number(e.target.value))}
                        />
                        <div className="audio-progress-meta">
                          <span>{formatCallClock(currentTimeSec)} elapsed</span>
                          <span>{Math.round(progressPct)}%</span>
                          <span>{callData.durationLabel} total</span>
                        </div>
                      </div>

                      <div className="voice-cast-line">
                        <span>
                          <strong className="cast-name ansly">Ansly</strong> · Voice Coordinator
                        </span>
                        <span aria-hidden="true">/</span>
                        <span>
                          <strong className="cast-name jamie">Jamie</strong> · Customer
                        </span>
                      </div>
                    </div>

                    {/* Lead Details & Outcome Confirmation Cards */}
                    <div className="call-cards-row">
                      <div className="sub-card">
                        <div className="sub-card-head">
                          <UserCheck size={16} />
                          <span>Caller intake</span>
                        </div>
                        <dl className="detail-kv-grid">
                          <div>
                            <dt>Caller</dt>
                            <dd>{callData.callerName}</dd>
                          </div>
                          <div>
                            <dt>Service</dt>
                            <dd>{callData.service}</dd>
                          </div>
                          <div>
                            <dt>Details</dt>
                            <dd>{callData.requestSummary}</dd>
                          </div>
                          <div>
                            <dt>Target slot</dt>
                            <dd>{callData.timingLabel}</dd>
                          </div>
                        </dl>
                      </div>

                      <div
                        className={`sub-card outcome-card${outcomeConfirmed ? ' confirmed' : ''}`}
                        data-testid="call-outcome-card"
                        data-confirmed={outcomeConfirmed ? 'true' : 'false'}
                      >
                        <div className="sub-card-head">
                          {outcomeConfirmed ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}
                          <span>Call outcome</span>
                        </div>
                        <div className="booking-status-big">
                          {outcomeConfirmed ? callData.timingLabel : 'Confirming on call…'}
                        </div>
                        <div className="booking-status-text">
                          {outcomeConfirmed ? (
                            <span className="status-confirmed-inline">
                              <CheckCircle2 size={14} />
                              <span>{callData.appointmentStatus}</span>
                            </span>
                          ) : (
                            <span>{callData.pendingStatus}</span>
                          )}
                        </div>
                        <p className="booking-note">
                          {outcomeConfirmed
                            ? callData.outcomeDetail
                            : `Outcome locks when Ansly confirms ${callData.timingLabel.toLowerCase()}.`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Right-Hand Word-by-Word Live Transcript — Clean Ansly Frosted List */}
                  <div className="calls-transcript-panel" aria-label="Right-hand live transcript">
                    <div className="transcript-panel-head">
                      <div className="transcript-status-line" data-state={isPlaying ? 'live' : 'idle'}>
                        <AudioLines size={14} aria-hidden="true" />
                        <span>{transcriptStatusLabel}</span>
                      </div>
                      <button
                        type="button"
                        className={`full-transcript-btn${showFullTranscript ? ' active' : ''}`}
                        aria-expanded={showFullTranscript}
                        data-testid="full-transcript-toggle"
                        onClick={() => setShowFullTranscript((v) => !v)}
                      >
                        <FileText size={13} />
                        <span>{showFullTranscript ? 'Live mode' : 'Full transcript'}</span>
                      </button>
                    </div>

                    <div
                      ref={transcriptBodyRef}
                      className="transcript-stream-body"
                      aria-live="polite"
                      data-testid="live-transcript-body"
                    >
                      {!showFullTranscript && (!hasStarted || transcriptState.visibleTurns.length === 0) ? (
                        <div className="transcript-blank-state" data-testid="transcript-blank-state">
                          <span className="transcript-blank-kicker">Transcript ready</span>
                          <p>
                            Press Play to begin the call. Ansly’s greeting and Jamie’s replies reveal word for word in sync with the audio.
                          </p>
                        </div>
                      ) : !showFullTranscript ? (
                        <div className="transcript-turns-stack">
                          {transcriptState.visibleTurns.map((turn) => (
                            <div
                              key={turn.id}
                              className={`transcript-turn-row ${turn.speaker.toLowerCase()}${turn.isActiveTurn ? ' active' : ''}`}
                            >
                              <div className="turn-meta-row">
                                <span className={`turn-speaker-name ${turn.speaker.toLowerCase()}`}>
                                  {turn.speaker}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="turn-time-num">{formatCallClock(turn.startSec)}</span>
                              </div>
                              <p className="turn-words-flow">
                                {turn.visibleWords.map((word) => (
                                  <span
                                    key={`${turn.id}-${word.index}`}
                                    className={`word-token${word.isCurrent ? ' current' : ' spoken'}`}
                                  >
                                    {word.text}{' '}
                                  </span>
                                ))}
                              </p>
                            </div>
                          ))}

                          {outcomeConfirmed && (
                            <div className="transcript-outcome-banner" data-testid="transcript-outcome-banner">
                              <CheckCircle2 size={15} />
                              <span>{callData.outcomeHeadline}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="transcript-turns-stack full-mode" data-testid="full-transcript-list">
                          {manifest.turns.map((turn) => {
                            const activeTurn =
                              hasStarted && currentTimeSec >= turn.startSec && currentTimeSec <= turn.endSec;
                            const spokenTurn = hasStarted && currentTimeSec >= turn.startSec;
                            return (
                              <button
                                key={turn.id}
                                type="button"
                                className={`transcript-turn-row clickable ${turn.speaker.toLowerCase()}${activeTurn ? ' active' : ''}`}
                                onClick={() => handleJumpToTurn(turn.startSec)}
                              >
                                <div className="turn-meta-row">
                                  <span className={`turn-speaker-name ${turn.speaker.toLowerCase()}`}>
                                    {turn.speaker}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="turn-time-num">{formatCallClock(turn.startSec)}</span>
                                </div>
                                <p className="turn-words-flow">
                                  {turn.words.map((word, wIdx) => {
                                    const isWordCurrent =
                                      activeTurn &&
                                      currentTimeSec >= word.startSec &&
                                      currentTimeSec <= word.endSec + 0.12;
                                    const isWordSpoken = spokenTurn && currentTimeSec >= word.startSec;
                                    return (
                                      <span
                                        key={`${turn.id}-full-${wIdx}`}
                                        className={`word-token${isWordCurrent ? ' current' : isWordSpoken ? ' spoken' : ' ahead'}`}
                                      >
                                        {word.text}{' '}
                                      </span>
                                    );
                                  })}
                                </p>
                              </button>
                            );
                          })}
                          <div className="transcript-outcome-banner" data-testid="transcript-outcome-banner">
                            <CheckCircle2 size={15} />
                            <span>{callData.outcomeHeadline}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'leads' && (
              <div className="tab-pane-stack">
                <div className="workspace-topbar">
                  <div>
                    <div className="workspace-kicker">
                      <Users size={14} />
                      <span>Captured caller intake</span>
                    </div>
                    <h3 className="workspace-title">Qualified leads sorted before you check voicemail</h3>
                  </div>
                </div>
                <div className="leads-list">
                  {LEADS_PIPELINE.map((lead) => (
                    <div key={`${lead.name}-${lead.vertical}`} className="sub-card lead-row-card">
                      <div>
                        <div className="lead-row-meta">
                          <strong>{lead.name}</strong>
                          <span aria-hidden="true">·</span>
                          <span>{lead.vertical}</span>
                          <span aria-hidden="true">·</span>
                          <span>{lead.urgency}</span>
                        </div>
                        <p className="lead-detail-copy">{lead.detail}</p>
                      </div>
                      <div className="lead-slot-time">{lead.slot}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'bookings' && (
              <div className="tab-pane-stack">
                <div className="workspace-topbar">
                  <div>
                    <div className="workspace-kicker">
                      <CalendarCheck2 size={14} />
                      <span>Real-time slot reservation</span>
                    </div>
                    <h3 className="workspace-title">Confirmed calendar visits without back-and-forth</h3>
                  </div>
                </div>
                <div className="bookings-grid">
                  {LEADS_PIPELINE.map((item, idx) => {
                    const selected = selectedBookingIdx === idx;
                    return (
                      <button
                        key={`${item.name}-${item.vertical}`}
                        type="button"
                        className={`sub-card booking-slot-card${selected ? ' selected' : ''}`}
                        onClick={() => setSelectedBookingIdx(idx)}
                      >
                        <span className="booking-slot-time">{item.slot}</span>
                        <strong className="booking-slot-name">{item.name}</strong>
                        <span className="booking-slot-desc">{item.detail}</span>
                        <span className="booking-slot-state">
                          <CheckCircle2 size={14} /> Confirmed on team calendar
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === 'follow-ups' && (
              <div className="tab-pane-stack">
                <div className="workspace-topbar">
                  <div>
                    <div className="workspace-kicker">
                      <MessageSquareText size={14} />
                      <span>Post-call SMS &amp; CRM recap</span>
                    </div>
                    <h3 className="workspace-title">Callers receive confirmation within seconds</h3>
                  </div>
                </div>
                <div className="followup-stack">
                  {FOLLOWUP_MESSAGES.map((msg) => (
                    <div key={msg.recipient} className="sub-card">
                      <div className="followup-head">
                        <strong>
                          {msg.recipient} · {msg.channel}
                        </strong>
                        <span>{msg.time}</span>
                      </div>
                      <p className="followup-body">{msg.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'integrations' && (
              <div className="tab-pane-stack">
                <div className="workspace-topbar">
                  <div>
                    <div className="workspace-kicker">
                      <Workflow size={14} />
                      <span>Connected workflow sync</span>
                    </div>
                    <h3 className="workspace-title">One call, three updates</h3>
                  </div>
                </div>
                <div className="integrations-trio">
                  <div className="sub-card">
                    <div className="sub-card-head">
                      <UserCheck size={16} />
                      <span>Contacts</span>
                    </div>
                    <strong className="trio-title">Jamie Reed · AC repair</strong>
                    <p className="trio-copy">ZIP 78704, warm-air symptoms, and text-first dog note saved to CRM.</p>
                  </div>
                  <div className="sub-card">
                    <div className="sub-card-head">
                      <CalendarCheck2 size={16} />
                      <span>Calendar</span>
                    </div>
                    <strong className="trio-title">Visit booked · Tomorrow at 10 AM</strong>
                    <p className="trio-copy">Reserved directly in open technician capacity for Northline Heating and Air.</p>
                  </div>
                  <div className="sub-card">
                    <div className="sub-card-head">
                      <MessageSquareText size={16} />
                      <span>Messaging</span>
                    </div>
                    <strong className="trio-title">Text before arrival</strong>
                    <p className="trio-copy">Caller receives instant SMS confirmation and team gets dispatch alert.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ask-ansly' && (
              <div className="ask-ansly-grid">
                <div className="ask-ansly-list" role="list" aria-label="Common questions about Ansly">
                  <div className="workspace-kicker" style={{ marginBottom: 4 }}>
                    <HelpCircle size={14} />
                    <span>Common questions</span>
                  </div>
                  {ANSLY_QA.map((item, idx) => {
                    const selected = anslyQuestion === item.question;
                    return (
                      <button
                        key={item.question}
                        type="button"
                        className={`control-rule-row${selected ? ' active' : ''}`}
                        onClick={() => handleAnslyPreset(idx)}
                      >
                        <span className="control-rule-icon">
                          <PhoneCall size={15} />
                        </span>
                        <div className="control-rule-text">
                          <strong>{item.question}</strong>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="sub-card ask-ansly-pane">
                  <div className="ask-ansly-header">
                    <div className="ask-ansly-avatar">
                      <img src={sidekickUrl} alt="Ansly voice agent" className="ask-ansly-avatar-img" />
                    </div>
                    <div>
                      <div className="workspace-kicker">Ansly workspace guide</div>
                      <h3 className="workspace-title" style={{ marginTop: 2 }}>
                        Ask Ansly
                      </h3>
                    </div>
                  </div>

                  <div className="ask-ansly-reply" aria-live="polite">
                    <div className="ask-ansly-q">
                      <PhoneCall size={14} />
                      <span>{anslyQuestion}</span>
                    </div>
                    <p className="ask-ansly-a">{anslyAnswer}</p>
                  </div>

                  <form className="ask-ansly-form" onSubmit={handleAnslySubmit}>
                    <input
                      type="text"
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="Ask about bookings, call handling, or setup…"
                      aria-label="Ask Ansly a question"
                      className="ask-ansly-input"
                    />
                    <button type="submit" className="ask-ansly-send-btn" aria-label="Send question">
                      <Send size={15} />
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
