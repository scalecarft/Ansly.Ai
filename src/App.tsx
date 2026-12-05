import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Clock,
  Headset,
  Menu,
  Play,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import { useAgentCutouts } from './ansly/assets';
import {
  HERO_DESCRIPTION,
  HERO_HOOK,
  HERO_PERSONAS,
  SECTION_COLORS,
  type ConsolidatedScenarioId,
  type HvacProblemItem,
  type SampleCallId,
} from './ansly/data';
import {
  computeDropStartY,
  computeFallEndY,
  computeFlightControlPoint,
  computeFrameMetrics,
  computeMotionBlurUnits,
  computeQuadraticBezierPoint,
  computeSidekickHiddenOffset,
  easings,
  parseHoldParam,
  wrapVariantIndex,
  type FrameMetrics,
} from './gloop/math';
import { TweenEngine } from './gloop/tween';
import { ConsolidatedDashboardSection } from './components/ConsolidatedDashboardSection';
import { TrustProofSection } from './components/TrustProofSection';
import { ProblemSelectorSection } from './components/ProblemSelectorSection';
import { MarketingSections, type AssessmentState } from './components/MarketingSections';
import { ShopModals, type ModalKind } from './components/ShopModals';

interface FigurePose {
  x: number;
  y: number;
  r: number;
  s: number;
  visible: boolean;
  filterId: 'vb0' | 'vb1' | null;
}

const initialPose = (): FigurePose => ({
  x: 0,
  y: 0,
  r: 0,
  s: 1,
  visible: false,
  filterId: null,
});

type NavKey = 'product' | 'how-it-works' | 'product-dashboard' | 'integrations' | 'business-impact';
type DropdownKey = 'product' | null;

const DROPDOWN_DATA: {
  title: string;
  desc: string;
  targetId: string;
  scenarioId?: ConsolidatedScenarioId;
}[] = [
  {
    title: 'Product Dashboard',
    desc: 'Listen to real HVAC calls alongside live qualification and Try Agent.',
    targetId: 'product-dashboard',
    scenarioId: 'new-service-request',
  },
  {
    title: 'Real HVAC Conversations',
    desc: 'Explore 8 HVAC situations from emergency repairs to billing handoffs.',
    targetId: 'scenarios',
  },
  {
    title: 'Business Rules & Guardrails',
    desc: 'See how hours, ZIP boundaries, pricing rules, and escalation work.',
    targetId: 'business-control',
  },
];

export default function App() {
  const cutouts = useAgentCutouts();
  const cutoutsRef = useRef(cutouts);
  cutoutsRef.current = cutouts;

  const [displayIdx, setDisplayIdx] = useState(0);
  const [flyDisabled, setFlyDisabled] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey>('product');
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalKind>(null);
  const activeModalRef = useRef<ModalKind>(null);
  activeModalRef.current = activeModal;

  // Consolidated Product Dashboard & Try Agent State
  const [activeScenarioId, setActiveScenarioId] =
    useState<ConsolidatedScenarioId>('new-service-request');
  const [isCallPlaying, setIsCallPlaying] = useState(false);
  const [isTryAgentOpen, setIsTryAgentOpen] = useState(false);

  // Optional Section 12 Self-Evaluation State (local until opted-in on consultation booking)
  const [assessment, setAssessment] = useState<AssessmentState>({
    selectedBenefits: [],
    customBenefit: '',
    selectedHesitations: [],
    customHesitation: '',
    shareConsent: false,
  });

  const heroRef = useRef<HTMLElement | null>(null);
  const voiceWordRef = useRef<HTMLDivElement | null>(null);
  const agentWordRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const variantCopyRef = useRef<HTMLDivElement | null>(null);
  const navCtaRef = useRef<HTMLButtonElement | null>(null);
  const vb0BlurRef = useRef<SVGFEGaussianBlurElement | null>(null);
  const vb1BlurRef = useRef<SVGFEGaussianBlurElement | null>(null);

  const mainRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const sideRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);

  const metricsRef = useRef<FrameMetrics>(computeFrameMetrics(1440, 900, false));
  const engineRef = useRef<TweenEngine | null>(null);
  const activeSectionRef = useRef<string>('hero');

  const stateRef = useRef({
    currentIdx: 0,
    isIntroRunning: false,
    isSwitching: false,
    isBuying: false,
    reducedMotion: false,
    holdMs: 2800,
    queuedDir: null as number | null,
    queuedTarget: null as number | null,
    queuedFlight: false,
    autoTimer: null as number | null,
    nextFilterSlot: 0,
    mainPose: [initialPose(), initialPose(), initialPose(), initialPose()],
    sidePose: [initialPose(), initialPose(), initialPose(), initialPose()],
    shadowOpacity: 0,
  });

  const scrollToSection = useCallback((id: string) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    if (!openDropdown && !mobileMenuOpen) return;
    const onDocDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && !target.closest('.nav-wrap')) {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocDown);
    return () => document.removeEventListener('pointerdown', onDocDown);
  }, [openDropdown, mobileMenuOpen]);

  const applyPose = useCallback((el: HTMLDivElement | null, pose: FigurePose, u: number) => {
    if (!el) return;
    el.style.visibility = pose.visible ? 'visible' : 'hidden';
    el.style.transform = `translate(${pose.x * u}px, ${pose.y * u}px) rotate(${pose.r}deg) scale(${pose.s})`;
  }, []);

  const setMotionBlur = useCallback(
    (el: HTMLDivElement | null, filterId: 'vb0' | 'vb1', blurUnits: number) => {
      const blurNode = filterId === 'vb0' ? vb0BlurRef.current : vb1BlurRef.current;
      const u = metricsRef.current.u;
      if (blurUnits >= 0.4) {
        if (blurNode) {
          blurNode.setAttribute('stdDeviation', `0 ${(blurUnits * u).toFixed(2)}`);
        }
        if (el) {
          el.style.filter = `url(#${filterId}) drop-shadow(0 ${18 * u}px ${22 * u}px rgba(42, 8, 32, 0.25))`;
        }
      } else {
        if (blurNode) {
          blurNode.setAttribute('stdDeviation', '0 0');
        }
        if (el) {
          el.style.filter = '';
        }
      }
    },
    [],
  );

  const applyShadow = useCallback((opacity: number) => {
    stateRef.current.shadowOpacity = opacity;
    const el = shadowRef.current;
    if (!el) return;
    el.style.opacity = String(opacity);
    el.style.transform = `translateX(-50%) scaleX(${0.55 + 0.45 * opacity})`;
  }, []);

  const layout = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isPortrait = window.matchMedia('(orientation: portrait) and (max-width: 1100px)').matches;
    const m = computeFrameMetrics(vw, vh, isPortrait);
    metricsRef.current = m;
    document.documentElement.style.setProperty('--u', `${m.u}px`);

    const curCutouts = cutoutsRef.current;
    const mainTargetH = (m.isPortrait ? 316 : 548) * m.u;
    const sideTargetH = (m.isPortrait ? 172 : 300) * m.u;

    HERO_PERSONAS.forEach((persona, i) => {
      const mainEl = mainRefs.current[i];
      const mainAsset = curCutouts.main[persona.imageKey];
      if (mainEl && mainAsset) {
        const aspect = mainAsset.width / Math.max(1, mainAsset.height);
        const h = mainTargetH;
        const w = h * aspect;
        mainEl.style.width = `${w}px`;
        mainEl.style.height = `${h}px`;
        mainEl.style.left = `${m.mainCx * m.u - w / 2}px`;
        mainEl.style.top = `${m.mainBase * m.u - h}px`;
        mainEl.style.backgroundImage = `url("${mainAsset.url}")`;
        mainEl.style.backgroundSize = '100% 100%';
        mainEl.style.backgroundPosition = 'center';
        applyPose(mainEl, stateRef.current.mainPose[i], m.u);
      }

      const sideEl = sideRefs.current[i];
      const sideAsset = curCutouts.sidekick;
      if (sideEl && sideAsset) {
        const aspect = sideAsset.width / Math.max(1, sideAsset.height);
        const h = sideTargetH;
        const w = h * aspect;
        sideEl.style.width = `${w}px`;
        sideEl.style.height = `${h}px`;
        sideEl.style.left = `${m.sideCx * m.u - w / 2}px`;
        sideEl.style.top = `${m.sideBase * m.u - h}px`;
        sideEl.style.backgroundImage = `url("${sideAsset.url}")`;
        sideEl.style.backgroundSize = '100% 100%';
        sideEl.style.backgroundPosition = 'center';
        applyPose(sideEl, stateRef.current.sidePose[i], m.u);
      }
    });
  }, [applyPose]);

  useEffect(() => {
    layout();
  }, [cutouts, layout]);

  const clearAutoplay = useCallback(() => {
    const st = stateRef.current;
    if (st.autoTimer !== null) {
      clearTimeout(st.autoTimer);
      st.autoTimer = null;
    }
  }, []);

  const dropInMain = useCallback(
    async (idx: number, duration: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const el = mainRefs.current[idx];
      const pose = stateRef.current.mainPose[idx];
      const m = metricsRef.current;
      const startY = computeDropStartY(m);
      const filterId: 'vb0' | 'vb1' = stateRef.current.nextFilterSlot % 2 === 0 ? 'vb0' : 'vb1';
      stateRef.current.nextFilterSlot += 1;

      pose.x = 0;
      pose.y = startY;
      pose.r = 0;
      pose.s = 1;
      pose.visible = true;
      pose.filterId = filterId;
      applyPose(el, pose, m.u);

      let prevY = startY;
      await engine.tween(
        duration,
        (eased, raw) => {
          const curU = metricsRef.current.u;
          const nextY = startY * (1 - eased);
          const deltaY = nextY - prevY;
          prevY = nextY;
          pose.y = nextY;
          applyPose(el, pose, curU);

          if (raw <= 0.6) {
            const blur = computeMotionBlurUnits(deltaY);
            setMotionBlur(el, filterId, blur);
          } else {
            setMotionBlur(el, filterId, 0);
          }

          const shadowRaw = Math.min(1, raw / 0.9);
          applyShadow(easings.out3(shadowRaw));
        },
        'land',
      );
      pose.y = 0;
      applyPose(el, pose, metricsRef.current.u);
      setMotionBlur(el, filterId, 0);
      applyShadow(1);
    },
    [applyPose, applyShadow, setMotionBlur],
  );

  const fallOutMain = useCallback(
    async (idx: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const el = mainRefs.current[idx];
      const pose = stateRef.current.mainPose[idx];
      const m = metricsRef.current;
      const startX = pose.x;
      const startR = pose.r;
      const endY = computeFallEndY(m);
      const filterId: 'vb0' | 'vb1' = stateRef.current.nextFilterSlot % 2 === 0 ? 'vb0' : 'vb1';
      stateRef.current.nextFilterSlot += 1;
      pose.filterId = filterId;

      let prevY = pose.y;
      const startY = pose.y;
      await engine.tween(
        700,
        (eased, raw) => {
          const curU = metricsRef.current.u;
          const nextY = startY + (endY - startY) * eased;
          const deltaY = nextY - prevY;
          prevY = nextY;
          pose.x = startX * (1 - eased);
          pose.r = startR * (1 - eased);
          pose.y = nextY;
          applyPose(el, pose, curU);

          const blur = computeMotionBlurUnits(deltaY);
          setMotionBlur(el, filterId, blur);

          const shadowRaw = Math.min(1, raw / 0.7);
          applyShadow(1 - easings.out3(shadowRaw));
        },
        'in3s',
      );

      setMotionBlur(el, filterId, 0);
      pose.visible = false;
      pose.x = 0;
      pose.y = 0;
      pose.r = 0;
      pose.s = 1;
      applyPose(el, pose, metricsRef.current.u);
      applyShadow(0);
    },
    [applyPose, applyShadow, setMotionBlur],
  );

  const slideSidekickOut = useCallback(
    async (idx: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const el = sideRefs.current[idx];
      const pose = stateRef.current.sidePose[idx];
      const off = computeSidekickHiddenOffset(metricsRef.current);

      pose.x = off.x;
      pose.y = off.y;
      pose.r = off.r;
      pose.s = off.s;
      pose.visible = true;
      applyPose(el, pose, metricsRef.current.u);

      await engine.tween(
        850,
        (eased) => {
          pose.x = off.x * (1 - eased);
          pose.y = off.y * (1 - eased);
          pose.r = -12 * eased;
          pose.s = off.s + (1 - off.s) * eased;
          applyPose(el, pose, metricsRef.current.u);
        },
        'out3',
      );

      pose.x = 0;
      pose.y = 0;
      pose.r = -12;
      pose.s = 1;
      applyPose(el, pose, metricsRef.current.u);
    },
    [applyPose],
  );

  const slideSidekickIn = useCallback(
    async (idx: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const el = sideRefs.current[idx];
      const pose = stateRef.current.sidePose[idx];
      const off = computeSidekickHiddenOffset(metricsRef.current);

      await engine.tween(
        480,
        (eased) => {
          pose.x = off.x * eased;
          pose.y = off.y * eased;
          pose.r = -12 * (1 - eased);
          pose.s = 1 + (off.s - 1) * eased;
          applyPose(el, pose, metricsRef.current.u);
        },
        'io2',
      );

      pose.visible = false;
      pose.x = 0;
      pose.y = 0;
      pose.r = -12;
      pose.s = 1;
      applyPose(el, pose, metricsRef.current.u);
    },
    [applyPose],
  );

  const swapVariantCopy = useCallback(async (nextIdx: number) => {
    const engine = engineRef.current;
    const el = variantCopyRef.current;
    if (!engine || !el) {
      setDisplayIdx(nextIdx);
      return;
    }

    await engine.tween(
      320,
      (eased) => {
        const u = metricsRef.current.u;
        el.style.opacity = String(1 - eased);
        el.style.transform = `translateY(${-10 * eased * u}px)`;
      },
      'in2',
    );

    setDisplayIdx(nextIdx);

    await engine.tween(
      650,
      (eased) => {
        const u = metricsRef.current.u;
        el.style.opacity = String(eased);
        el.style.transform = `translateY(${12 * (1 - eased) * u}px)`;
      },
      'out3',
    );

    el.style.opacity = '';
    el.style.transform = '';
  }, []);

  const scheduleAutoplayRef = useRef<() => void>(() => {});
  const switchVariantRef = useRef<(dir: number, explicitIdx?: number) => Promise<void>>(async () => {});
  const handleLaunchFlightRef = useRef<() => Promise<void>>(async () => {});

  const processQueue = useCallback(() => {
    const st = stateRef.current;
    if (st.isIntroRunning || st.isSwitching || st.isBuying) return;
    if (st.queuedFlight) {
      st.queuedFlight = false;
      void handleLaunchFlightRef.current();
      return;
    }
    if (st.queuedTarget !== null) {
      const target = st.queuedTarget;
      st.queuedTarget = null;
      st.queuedDir = null;
      void switchVariantRef.current(1, target);
      return;
    }
    if (st.queuedDir !== null) {
      const dir = st.queuedDir;
      st.queuedDir = null;
      void switchVariantRef.current(dir);
      return;
    }
    scheduleAutoplayRef.current();
  }, []);

  const instantSwap = useCallback(
    (nextIdx: number) => {
      const st = stateRef.current;
      const oldIdx = st.currentIdx;
      if (oldIdx === nextIdx) return;

      st.mainPose[oldIdx].visible = false;
      st.sidePose[oldIdx].visible = false;
      applyPose(mainRefs.current[oldIdx], st.mainPose[oldIdx], metricsRef.current.u);
      applyPose(sideRefs.current[oldIdx], st.sidePose[oldIdx], metricsRef.current.u);

      st.currentIdx = nextIdx;
      if (activeSectionRef.current === 'hero') {
        document.documentElement.style.setProperty('--bg', HERO_PERSONAS[nextIdx].bg);
      }
      setDisplayIdx(nextIdx);

      st.mainPose[nextIdx] = { x: 0, y: 0, r: 0, s: 1, visible: true, filterId: null };
      st.sidePose[nextIdx] = { x: 0, y: 0, r: -12, s: 1, visible: true, filterId: null };
      applyPose(mainRefs.current[nextIdx], st.mainPose[nextIdx], metricsRef.current.u);
      applyPose(sideRefs.current[nextIdx], st.sidePose[nextIdx], metricsRef.current.u);
      applyShadow(1);
    },
    [applyPose, applyShadow],
  );

  const switchVariant = useCallback(
    async (dir: number, explicitIdx?: number) => {
      const st = stateRef.current;
      const nextIdx =
        explicitIdx !== undefined
          ? explicitIdx
          : wrapVariantIndex(st.currentIdx, dir, HERO_PERSONAS.length);

      if (st.reducedMotion) {
        instantSwap(nextIdx);
        return;
      }

      if (st.isIntroRunning || st.isSwitching || st.isBuying) {
        if (explicitIdx !== undefined) {
          st.queuedTarget = explicitIdx;
        } else {
          st.queuedDir = dir;
          st.queuedTarget = null;
        }
        return;
      }

      if (nextIdx === st.currentIdx) {
        scheduleAutoplayRef.current();
        return;
      }

      clearAutoplay();
      st.isSwitching = true;
      const oldIdx = st.currentIdx;
      st.currentIdx = nextIdx;

      const engine = engineRef.current!;
      const sideInP = slideSidekickIn(oldIdx);
      const fallP = engine.wait(260).then(() => fallOutMain(oldIdx));
      const bgAndTextP = engine.wait(620).then(() => {
        if (activeSectionRef.current === 'hero') {
          document.documentElement.style.setProperty('--bg', HERO_PERSONAS[nextIdx].bg);
        }
        return swapVariantCopy(nextIdx);
      });
      const dropP = engine.wait(820).then(() => dropInMain(nextIdx, 950));

      await Promise.all([sideInP, fallP, bgAndTextP, dropP]);
      await engine.wait(350);
      await slideSidekickOut(nextIdx);

      st.isSwitching = false;
      processQueue();
    },
    [
      clearAutoplay,
      dropInMain,
      fallOutMain,
      instantSwap,
      processQueue,
      slideSidekickIn,
      slideSidekickOut,
      swapVariantCopy,
    ],
  );

  const scheduleAutoplay = useCallback(() => {
    const st = stateRef.current;
    if (
      st.reducedMotion ||
      st.isIntroRunning ||
      st.isSwitching ||
      st.isBuying ||
      activeSectionRef.current !== 'hero'
    ) {
      return;
    }
    clearAutoplay();
    st.autoTimer = window.setTimeout(() => {
      st.autoTimer = null;
      if (activeSectionRef.current === 'hero') {
        void switchVariantRef.current(1);
      }
    }, st.holdMs);
  }, [clearAutoplay]);

  const handleLaunchFlight = useCallback(async () => {
    const st = stateRef.current;
    if (st.reducedMotion) {
      setActiveModal('consultation');
      return;
    }
    if (st.isIntroRunning || st.isSwitching) {
      st.queuedFlight = true;
      return;
    }
    if (st.isBuying) return;

    clearAutoplay();
    st.isBuying = true;
    setFlyDisabled(true);

    const idx = st.currentIdx;
    const mainEl = mainRefs.current[idx];
    const targetEl = navCtaRef.current;
    const engine = engineRef.current;

    if (mainEl && targetEl && engine) {
      const rect = mainEl.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();

      const flyer = document.createElement('div');
      flyer.className = 'flyer';
      flyer.style.left = `${rect.left}px`;
      flyer.style.top = `${rect.top}px`;
      flyer.style.width = `${rect.width}px`;
      flyer.style.height = `${rect.height}px`;
      flyer.style.backgroundImage = mainEl.style.backgroundImage;
      flyer.style.backgroundSize = '100% 100%';
      flyer.style.backgroundPosition = 'center';
      document.body.appendChild(flyer);

      st.mainPose[idx].visible = false;
      applyPose(mainEl, st.mainPose[idx], metricsRef.current.u);

      const start = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      const end = {
        x: targetRect.left + targetRect.width / 2,
        y: targetRect.top + targetRect.height / 2,
      };
      const ctrl = computeFlightControlPoint(start, end, rect.height);
      const endScale = Math.max(0.06, (targetRect.width * 0.45) / rect.width);

      const sideInP = slideSidekickIn(idx);
      const shadowOutP = engine.tween(
        300,
        (eased) => {
          applyShadow(1 - eased);
        },
        'out3',
      );
      const flyP = engine.tween(
        1050,
        (eased, raw) => {
          const pt = computeQuadraticBezierPoint(start, ctrl, end, eased);
          const sc = 1 + (endScale - 1) * easings.out3(raw);
          const rot = -14 * eased;
          const op = raw > 0.88 ? Math.max(0, 1 - (raw - 0.88) / 0.12) : 1;
          flyer.style.transform = `translate(${pt.x - start.x}px, ${pt.y - start.y}px) rotate(${rot}deg) scale(${sc})`;
          flyer.style.opacity = String(op);
        },
        'io3',
      );

      await Promise.all([sideInP, shadowOutP, flyP]);
      flyer.remove();

      targetEl.classList.remove('bump');
      void targetEl.offsetWidth;
      targetEl.classList.add('bump');
      window.setTimeout(() => {
        targetEl.classList.remove('bump');
      }, 720);

      setActiveModal('consultation');

      await engine.wait(280);
      await dropInMain(idx, 920);
      await engine.wait(260);
      await slideSidekickOut(idx);
    } else {
      setActiveModal('consultation');
    }

    st.isBuying = false;
    setFlyDisabled(false);
    processQueue();
  }, [
    applyPose,
    applyShadow,
    clearAutoplay,
    dropInMain,
    processQueue,
    slideSidekickIn,
    slideSidekickOut,
  ]);

  useEffect(() => {
    scheduleAutoplayRef.current = scheduleAutoplay;
    switchVariantRef.current = switchVariant;
    handleLaunchFlightRef.current = handleLaunchFlight;
  }, [scheduleAutoplay, switchVariant, handleLaunchFlight]);

  // Multi-section scroll color-mixing observer anchored at viewport upper-middle
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-section-id]'));
    if (sections.length === 0) return;

    const syncActiveSection = () => {
      setIsScrolled(window.scrollY > 40);

      const anchorY = window.innerHeight * 0.42;
      let chosen: HTMLElement = sections[0];
      let bestDist = Infinity;

      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= anchorY && rect.bottom >= anchorY) {
          chosen = sec;
          bestDist = 0;
          break;
        }
        const dist = Math.min(Math.abs(rect.top - anchorY), Math.abs(rect.bottom - anchorY));
        if (dist < bestDist) {
          bestDist = dist;
          chosen = sec;
        }
      }

      const secId = chosen.getAttribute('data-section-id') || 'hero';
      if (activeSectionRef.current === secId) return;
      activeSectionRef.current = secId;

      if (secId === 'hero') {
        const persona = HERO_PERSONAS[stateRef.current.currentIdx];
        document.documentElement.style.setProperty('--bg', persona.bg);
        setActiveNav('product');
        scheduleAutoplayRef.current();
      } else {
        clearAutoplay();
        const color = SECTION_COLORS[secId];
        if (color) {
          document.documentElement.style.setProperty('--bg', color);
        }
        if (secId === 'product-dashboard' || secId === 'trust-proof')
          setActiveNav('product-dashboard');
        else if (secId === 'problem-id') setActiveNav('product');
        else if (secId === 'how-it-works' || secId === 'scenarios') setActiveNav('how-it-works');
        else if (secId === 'integrations' || secId === 'business-control')
          setActiveNav('integrations');
        else if (secId === 'benefits' || secId === 'pricing' || secId === 'faq' || secId === 'assessment')
          setActiveNav('business-impact');
      }
    };

    syncActiveSection();
    window.addEventListener('scroll', syncActiveSection, { passive: true });
    window.addEventListener('resize', syncActiveSection);
    return () => {
      window.removeEventListener('scroll', syncActiveSection);
      window.removeEventListener('resize', syncActiveSection);
    };
  }, [clearAutoplay]);

  // Intro & initialization effect
  useEffect(() => {
    const engine = new TweenEngine();
    engineRef.current = engine;
    const st = stateRef.current;

    st.holdMs = parseHoldParam(window.location.search, 2800);
    st.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.style.setProperty('--bg', HERO_PERSONAS[0].bg);
    layout();

    const onResize = () => layout();
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveModal(null);
        setOpenDropdown(null);
        setMobileMenuOpen(false);
        return;
      }
      if (activeModalRef.current || activeSectionRef.current !== 'hero') return;
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        void switchVariantRef.current(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        void switchVariantRef.current(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let cancelled = false;

    const runIntro = async () => {
      if (cancelled) return;

      if (st.reducedMotion) {
        document.body.classList.remove('pre');
        if (voiceWordRef.current) voiceWordRef.current.style.opacity = '1';
        if (agentWordRef.current) agentWordRef.current.style.opacity = '0.93';
        if (descRef.current) descRef.current.style.opacity = '0.88';
        st.mainPose[0] = { x: 0, y: 0, r: 0, s: 1, visible: true, filterId: null };
        st.sidePose[0] = { x: 0, y: 0, r: -12, s: 1, visible: true, filterId: null };
        applyPose(mainRefs.current[0], st.mainPose[0], metricsRef.current.u);
        applyPose(sideRefs.current[0], st.sidePose[0], metricsRef.current.u);
        applyShadow(1);
        return;
      }

      st.isIntroRunning = true;

      const riseEls = Array.from(document.querySelectorAll<HTMLElement>('.rise'));
      const voiceEl = voiceWordRef.current;
      const agentEl = agentWordRef.current;
      const descEl = descRef.current;

      const u0 = metricsRef.current.u;
      for (const el of riseEls) {
        el.style.opacity = '0';
        el.style.transform = `translateY(${16 * u0}px)`;
      }
      if (voiceEl) voiceEl.style.opacity = '0';
      if (agentEl) agentEl.style.opacity = '0';
      if (descEl) {
        descEl.style.opacity = '0';
        descEl.style.transform = `translateY(${10 * u0}px)`;
      }

      document.body.classList.remove('pre');

      const uiRiseP = engine.tween(
        800,
        (eased) => {
          const u = metricsRef.current.u;
          for (const el of riseEls) {
            el.style.opacity = String(eased);
            el.style.transform = `translateY(${16 * (1 - eased) * u}px)`;
          }
        },
        'out3',
      );

      const voiceP = engine.wait(280).then(async () => {
        if (!voiceEl || cancelled) return;
        const m = metricsRef.current;
        const leftUnits = m.isPortrait ? 18 : 117;
        const widthUnits = voiceEl.offsetWidth / m.u;
        const startOffset = -(leftUnits + widthUnits + m.frameLeft + 40);

        await engine.tween(
          920,
          (eased, raw) => {
            const u = metricsRef.current.u;
            voiceEl.style.transform = `translateX(${startOffset * (1 - eased) * u}px)`;
            voiceEl.style.opacity = String(Math.min(1, easings.out3(raw) * 1.15));
          },
          'out4',
        );
        voiceEl.style.transform = '';
        voiceEl.style.opacity = '1';
      });

      const agentP = engine.wait(900).then(async () => {
        if (!agentEl || cancelled) return;
        const m = metricsRef.current;
        const viewportRightUnits = m.frameW + m.frameLeft;
        const leftUnits = m.isPortrait ? m.frameW - 18 - agentEl.offsetWidth / m.u : 744;
        const startOffset = viewportRightUnits - leftUnits + 40;

        await engine.tween(
          920,
          (eased, raw) => {
            const u = metricsRef.current.u;
            agentEl.style.transform = `translateX(${startOffset * (1 - eased) * u}px)`;
            agentEl.style.opacity = String(Math.min(0.93, easings.out3(raw) * 1.07));
          },
          'out4',
        );
        agentEl.style.transform = '';
        agentEl.style.opacity = '0.93';
      });

      const dropP = engine.wait(900).then(() => dropInMain(0, 980));

      const descP = engine.wait(1350).then(async () => {
        if (!descEl || cancelled) return;
        await engine.tween(
          850,
          (eased) => {
            const u = metricsRef.current.u;
            descEl.style.opacity = String(0.88 * eased);
            descEl.style.transform = `translateY(${10 * (1 - eased) * u}px)`;
          },
          'out3',
        );
        descEl.style.transform = '';
        descEl.style.opacity = '0.88';
      });

      const sideP = engine.wait(2200).then(() => slideSidekickOut(0));

      await Promise.all([uiRiseP, voiceP, agentP, dropP, descP, sideP]);
      if (cancelled) return;

      for (const el of riseEls) {
        el.style.opacity = '';
        el.style.transform = '';
      }

      st.isIntroRunning = false;
      processQueue();
    };

    const fontsPromise = document.fonts?.ready ? document.fonts.ready.catch(() => undefined) : Promise.resolve();
    void Promise.race([fontsPromise, engine.wait(2200)]).then(runIntro);

    return () => {
      cancelled = true;
      clearAutoplay();
      engine.cancelAll();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pointer drag / swipe on hero stage
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let isDragging = false;
    let lastDx = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a, button, .nav-wrap, .modal-backdrop')) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      isDragging = false;
      lastDx = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      lastDx = dx;

      if (!isDragging) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          isDragging = true;
          hero.classList.add('dragging');
          clearAutoplay();
          try {
            hero.setPointerCapture(pointerId);
          } catch {
            // ignore
          }
        } else {
          return;
        }
      }

      const st = stateRef.current;
      if (st.reducedMotion || st.isIntroRunning || st.isSwitching || st.isBuying) return;

      const u = metricsRef.current.u;
      const dxUnits = dx / u;
      const idx = st.currentIdx;
      const pose = st.mainPose[idx];
      pose.x = dxUnits * 0.35;
      pose.r = dxUnits * 0.012;
      applyPose(mainRefs.current[idx], pose, u);
    };

    const finishPointer = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const wasDragging = isDragging;
      const dx = lastDx;
      pointerId = null;
      isDragging = false;
      hero.classList.remove('dragging');
      try {
        if (hero.hasPointerCapture(e.pointerId)) {
          hero.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }

      if (!wasDragging) return;

      const st = stateRef.current;
      if (Math.abs(dx) > 60) {
        const dir = dx < 0 ? 1 : -1;
        void switchVariantRef.current(dir);
        return;
      }

      if (st.reducedMotion || st.isIntroRunning || st.isSwitching || st.isBuying) return;

      const idx = st.currentIdx;
      const pose = st.mainPose[idx];
      const startDragX = pose.x;
      const startDragR = pose.r;
      const engine = engineRef.current;
      if (!engine) return;

      void engine
        .tween(
          520,
          (eased) => {
            pose.x = startDragX * (1 - eased);
            pose.r = startDragR * (1 - eased);
            applyPose(mainRefs.current[idx], pose, metricsRef.current.u);
          },
          'out3',
        )
        .then(() => {
          pose.x = 0;
          pose.r = 0;
          applyPose(mainRefs.current[idx], pose, metricsRef.current.u);
          scheduleAutoplayRef.current();
        });
    };

    hero.addEventListener('pointerdown', onPointerDown);
    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('pointerup', finishPointer);
    hero.addEventListener('pointercancel', finishPointer);

    return () => {
      hero.removeEventListener('pointerdown', onPointerDown);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerup', finishPointer);
      hero.removeEventListener('pointercancel', finishPointer);
    };
  }, [applyPose, clearAutoplay]);

  const currentPersona = HERO_PERSONAS[displayIdx];

  const handlePlaySampleCall = (callId: SampleCallId = 'repair-booking') => {
    setIsTryAgentOpen(false);
    setActiveScenarioId(callId === 'quote-followup' ? 'pricing-question' : 'new-service-request');
    setIsCallPlaying(true);
    setActiveNav('product-dashboard');
    scrollToSection('product-dashboard');
  };

  const handleOpenTryAgent = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    setIsCallPlaying(false);
    setIsTryAgentOpen(true);
    setActiveNav('product-dashboard');
    scrollToSection('product-dashboard');
  };

  const handleProblemAction = (problem: HvacProblemItem) => {
    if (problem.demoTarget === 'dashboard-repair') {
      handlePlaySampleCall('repair-booking');
    } else if (problem.demoTarget === 'dashboard-quote') {
      handlePlaySampleCall('quote-followup');
    } else if (problem.demoTarget === 'sandbox-customer') {
      handleOpenTryAgent();
    } else if (problem.demoTarget === 'workflow') {
      scrollToSection('how-it-works');
    } else {
      scrollToSection('business-control');
    }
  };

  return (
    <div className="site-shell">
      <svg className="svg-filters" aria-hidden="true">
        <defs>
          <filter id="vb0" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur ref={vb0BlurRef} stdDeviation="0 0" />
          </filter>
          <filter id="vb1" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur ref={vb1BlurRef} stdDeviation="0 0" />
          </filter>
        </defs>
      </svg>

      {/* Morphing Navigation Header: Architectural Squared on Hero -> Floating Pill on Scroll */}
      <header className={`nav-wrap rise${isScrolled ? ' scrolled' : ''}`}>
        <nav className={`nav-pill${isScrolled ? ' scrolled' : ''}`} aria-label="Primary navigation">
          <a
            href="#hero-stage"
            className="brand"
            aria-label="Ansly"
            onClick={(e) => {
              e.preventDefault();
              setActiveNav('product');
              scrollToSection('hero-stage');
            }}
          >
            <span className="brand-logo">
              <img
                src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
                alt="Ansly"
                className="brand-logo-img"
              />
            </span>
          </a>

          <span className="nav-divider" aria-hidden="true" />

          <div className="saas-nav-links">
            <button
              type="button"
              className={`saas-nav-item${activeNav === 'product' ? ' active' : ''}`}
              aria-expanded={openDropdown === 'product'}
              onClick={() => {
                setActiveNav('product');
                setOpenDropdown((d) => (d === 'product' ? null : 'product'));
              }}
            >
              <span>Product</span>
              <ChevronDown
                size={14}
                strokeWidth={1.9}
                className={`saas-chevron${openDropdown === 'product' ? ' open' : ''}`}
              />
            </button>

            <button
              type="button"
              className={`saas-nav-item${activeNav === 'product-dashboard' ? ' active' : ''}`}
              onClick={() => {
                setActiveNav('product-dashboard');
                setIsTryAgentOpen(false);
                scrollToSection('product-dashboard');
              }}
            >
              <span>Product Dashboard</span>
            </button>

            <button
              type="button"
              className={`saas-nav-item${activeNav === 'how-it-works' ? ' active' : ''}`}
              onClick={() => {
                setActiveNav('how-it-works');
                scrollToSection('how-it-works');
              }}
            >
              <span>How it works</span>
            </button>

            <button
              type="button"
              className={`saas-nav-item${activeNav === 'integrations' ? ' active' : ''}`}
              onClick={() => {
                setActiveNav('integrations');
                scrollToSection('integrations');
              }}
            >
              <span>Integrations</span>
            </button>

            <button
              type="button"
              className={`saas-nav-item${activeNav === 'business-impact' ? ' active' : ''}`}
              onClick={() => {
                setActiveNav('business-impact');
                scrollToSection('business-impact');
              }}
            >
              <span>Business impact</span>
            </button>
          </div>

          <div className="saas-nav-actions">
            <span className="nav-divider" aria-hidden="true" />

            <button
              type="button"
              data-testid="nav-try-agent"
              className="saas-try-btn"
              onClick={handleOpenTryAgent}
            >
              <Headset size={15} strokeWidth={2.1} aria-hidden="true" />
              <span>Try Agent</span>
            </button>

            <button
              ref={navCtaRef}
              type="button"
              data-testid="nav-book-call"
              className="saas-cta-btn"
              onClick={() => {
                setOpenDropdown(null);
                setMobileMenuOpen(false);
                setActiveModal('consultation');
              }}
            >
              <span>Book a call</span>
              <span className="saas-cta-arrow" aria-hidden="true">
                {isScrolled ? <ArrowUpRight size={15} strokeWidth={2.2} /> : <ArrowRight size={15} strokeWidth={2.2} />}
              </span>
            </button>

            <button
              type="button"
              className="saas-menu-btn"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        {openDropdown === 'product' && (
          <div className="saas-dropdown" role="menu" aria-label="Product sections">
            {DROPDOWN_DATA.map((item) => (
              <button
                key={item.title}
                type="button"
                className="saas-dropdown-item"
                role="menuitem"
                onClick={() => {
                  if (item.scenarioId) {
                    setIsTryAgentOpen(false);
                    setActiveScenarioId(item.scenarioId);
                  }
                  scrollToSection(item.targetId);
                }}
              >
                <span className="saas-dropdown-title">{item.title}</span>
                <span className="saas-dropdown-desc">{item.desc}</span>
              </button>
            ))}
          </div>
        )}

        {mobileMenuOpen && (
          <div className="saas-mobile-drawer" role="menu" aria-label="Mobile navigation">
            <button
              type="button"
              className="saas-mobile-link"
              onClick={() => {
                setIsTryAgentOpen(false);
                scrollToSection('product-dashboard');
              }}
            >
              <span>Product Dashboard</span>
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="saas-mobile-link"
              onClick={() => scrollToSection('how-it-works')}
            >
              <span>How it works</span>
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="saas-mobile-link"
              onClick={() => scrollToSection('integrations')}
            >
              <span>Integrations</span>
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="saas-mobile-link"
              onClick={() => scrollToSection('business-impact')}
            >
              <span>Business impact</span>
              <ArrowRight size={15} />
            </button>
            <button
              type="button"
              className="saas-mobile-link"
              onClick={handleOpenTryAgent}
            >
              <span>Try Agent</span>
              <Headset size={15} />
            </button>
            <button
              type="button"
              className="saas-mobile-link"
              onClick={() => {
                setMobileMenuOpen(false);
                setActiveModal('consultation');
              }}
            >
              <span>Book a call</span>
              <ArrowRight size={15} />
            </button>
          </div>
        )}
      </header>

      <main>
        {/* SECTION 01: Kinetic 3D Voice Agent Hero */}
        <section
          id="hero-stage"
          ref={heroRef}
          data-section-id="hero"
          className="hero"
          data-testid="hero"
          data-variant={currentPersona.id}
        >
          <div className="frame" data-testid="frame">
            <div ref={voiceWordRef} className="word word-art" data-testid="voice-word">
              VOICE
            </div>

            <div ref={shadowRef} className="contact-shadow" data-testid="shadow" />

            {HERO_PERSONAS.map((v, i) => (
              <div
                key={`${v.id}-side`}
                ref={(el) => {
                  sideRefs.current[i] = el;
                }}
                className="figure figure-side"
                aria-hidden="true"
              />
            ))}

            {HERO_PERSONAS.map((v, i) => (
              <div
                key={`${v.id}-main`}
                ref={(el) => {
                  mainRefs.current[i] = el;
                }}
                className="figure figure-main"
                aria-hidden="true"
              />
            ))}

            <div ref={agentWordRef} className="word word-toys" data-testid="agent-word">
              AGENT
            </div>

            <div className="variant-block rise">
              <span className="premium-pill icon-badge">
                {currentPersona.id === 'on-a-job' ? (
                  <Wrench size={13} />
                ) : currentPersona.id === 'office-busy' ? (
                  <Headset size={13} />
                ) : currentPersona.id === 'after-hours' ? (
                  <Clock size={13} />
                ) : (
                  <ShieldCheck size={13} />
                )}
                <span>{currentPersona.badge}</span>
              </span>

              <h1 className="hero-hook-title" data-testid="hero-hook">
                {HERO_HOOK}
              </h1>

              <div ref={variantCopyRef} className="variant-copy">
                <div className="variant-name" data-testid="variant-name">
                  {currentPersona.name}
                </div>
                <p className="variant-spec" data-testid="variant-spec">
                  {currentPersona.spec}
                </p>
                <p className="variant-quote">{currentPersona.quote}</p>
              </div>
            </div>

            <p ref={descRef} className="desc">
              {HERO_DESCRIPTION}
            </p>

            <div className="arrows rise">
              <button
                type="button"
                className="arrow-btn"
                aria-label="Previous HVAC situation"
                onClick={() => void switchVariant(-1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14.5 6 l-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                className="arrow-btn"
                aria-label="Next HVAC situation"
                onClick={() => void switchVariant(1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9.5 6 l6 6 -6 6" />
                </svg>
              </button>
            </div>
          </div>

          {/* Bottom Hero Action Bar */}
          <div className="bottom-bar rise">
            <div className="auth-group">
              <button
                type="button"
                data-testid="hero-primary-cta"
                className="buy-btn hero-test-btn"
                onClick={handleOpenTryAgent}
              >
                Put Ansly to the test
              </button>
              <button
                type="button"
                className="ghost-pill hero-play-pill"
                onClick={() => handlePlaySampleCall('repair-booking')}
              >
                <Play size={14} style={{ marginRight: 7 }} />
                <span>Hear a sample call</span>
              </button>
            </div>

            <div className="price" aria-label="AI Reception for HVAC">
              HVAC Dispatch
            </div>

            <div className="hero-meta-note">by ScaleCraft · Built for HVAC teams</div>

            <button
              type="button"
              className="ghost-pill hero-consult-pill"
              disabled={flyDisabled}
              onClick={() => void handleLaunchFlight()}
            >
              Book consultation
            </button>
          </div>
        </section>

        {/* SECTION 02: Consolidated Product Experience & Call Dashboard */}
        <ConsolidatedDashboardSection
          sidekickUrl={cutouts.sidekick.url}
          activeScenarioId={activeScenarioId}
          onScenarioChange={setActiveScenarioId}
          isCallPlaying={isCallPlaying}
          onPlayingChange={setIsCallPlaying}
          isTryAgentOpen={isTryAgentOpen}
          onTryAgentOpenChange={setIsTryAgentOpen}
          onBookConsultation={() => setActiveModal('consultation')}
        />

        {/* Scroll-Animated HVAC Proof Bridge */}
        <TrustProofSection />

        {/* SECTION 03: Problem Identification */}
        <ProblemSelectorSection onExploreProblemAction={handleProblemAction} />

        {/* SECTIONS 05–13: Workflow, Scenarios, Benefits, Integrations (Locked), Business Control, Calculator, FAQ, Assessment & Footer */}
        <MarketingSections
          cutouts={cutouts}
          assessment={assessment}
          onAssessmentChange={setAssessment}
          onPlayScenarioAudio={(callId) => handlePlaySampleCall(callId)}
          onOpenIntegrationsDemo={() => handlePlaySampleCall('repair-booking')}
          onOpenConsultation={() => setActiveModal('consultation')}
          onOpenPrivacy={() => setActiveModal('privacy')}
          onOpenTerms={() => setActiveModal('terms')}
          onScrollTop={() => scrollToSection('hero-stage')}
        />
      </main>

      <ShopModals
        activeModal={activeModal}
        assessment={assessment}
        onClose={() => setActiveModal(null)}
      />
    </div>
  );
}
