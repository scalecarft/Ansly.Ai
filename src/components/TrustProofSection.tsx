import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  Building2,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Clock,
  PhoneCall,
  ShieldCheck,
  Star,
} from 'lucide-react';
import {
  HVAC_OEM_BRANDS,
  TRUST_METRICS,
  type HvacOemBrand,
  type TrustMetricItem,
} from '../ansly/data';
import avatarOne from '../assets/images/hvac_pro_avatar_one_1796302810148.jpg';
import avatarTwo from '../assets/images/hvac_pro_avatar_two_1796302811129.jpg';
import avatarThree from '../assets/images/hvac_pro_avatar_three_1796302810854.jpg';
import avatarFour from '../assets/images/hvac_pro_avatar_four_1796302810488.jpg';
import avatarFive from '../assets/images/hvac_pro_avatar_five_1796302811489.jpg';

const HVAC_PRO_AVATARS = [
  { id: 'pro-1', src: avatarOne, alt: 'US HVAC shop owner portrait', initials: 'RM' },
  { id: 'pro-2', src: avatarTwo, alt: 'HVAC service technician portrait', initials: 'LT' },
  { id: 'pro-3', src: avatarThree, alt: 'Commercial HVAC contractor portrait', initials: 'DK' },
  { id: 'pro-4', src: avatarFour, alt: 'HVAC operations coordinator portrait', initials: 'SL' },
  { id: 'pro-5', src: avatarFive, alt: 'Lead HVAC field technician portrait', initials: 'MJ' },
];

function formatMetricDisplay(value: number, item: TrustMetricItem): string {
  if (item.decimals && item.decimals > 0) {
    return `${value.toFixed(item.decimals)}${item.suffix}`;
  }
  return `${Math.round(value).toLocaleString('en-US')}${item.suffix}`;
}

function AnimatedMetricValue({
  item,
  inView,
  reduceMotion,
}: {
  item: TrustMetricItem;
  inView: boolean;
  reduceMotion: boolean | null;
}) {
  const [display, setDisplay] = useState(item.displayFallback);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (!inView || hasAnimatedRef.current || reduceMotion) {
      setDisplay(item.displayFallback);
      return;
    }

    hasAnimatedRef.current = true;
    const startVal = item.targetValue * 0.72;
    const duration = 640;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - startTime) / duration);
      if (elapsed >= 0.97) {
        setDisplay(item.displayFallback);
        return;
      }
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const current = startVal + (item.targetValue - startVal) * eased;
      setDisplay(formatMetricDisplay(current, item));
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, item, reduceMotion]);

  return <strong className="trust-metric-value">{display}</strong>;
}

function MetricIcon({ id }: { id: TrustMetricItem['id'] }) {
  if (id === 'calls') return <PhoneCall size={18} strokeWidth={2} />;
  if (id === 'bookings') return <CalendarCheck2 size={18} strokeWidth={2} />;
  if (id === 'minutes') return <Clock size={18} strokeWidth={2} />;
  return <Building2 size={18} strokeWidth={2} />;
}

function BrandWordmarkSvg({ id }: { id: HvacOemBrand['id'] }) {
  switch (id) {
    case 'trane':
      return (
        <svg viewBox="0 0 142 36" className="trust-oem-svg" aria-hidden="true">
          <g fill="currentColor">
            <circle cx="17" cy="18" r="12" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.9" />
            <rect x="8" y="11" width="18" height="2" rx="1" />
            <rect x="6" y="15" width="22" height="2" rx="1" />
            <rect x="6" y="19" width="22" height="2" rx="1" />
            <rect x="8" y="23" width="18" height="2" rx="1" />
            <text
              x="36"
              y="24"
              fontFamily="Archivo, sans-serif"
              fontWeight="800"
              fontStyle="italic"
              fontSize="18"
              letterSpacing="0.06em"
            >
              TRANE
            </text>
          </g>
        </svg>
      );
    case 'carrier':
      return (
        <svg viewBox="0 0 132 36" className="trust-oem-svg" aria-hidden="true">
          <ellipse
            cx="66"
            cy="18"
            rx="59"
            ry="13.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            opacity="0.95"
          />
          <text
            x="66"
            y="23"
            textAnchor="middle"
            fontFamily="Inter Tight, sans-serif"
            fontWeight="700"
            fontStyle="italic"
            fontSize="16.5"
            letterSpacing="0.03em"
            fill="currentColor"
          >
            Carrier
          </text>
        </svg>
      );
    case 'lennox':
      return (
        <svg viewBox="0 0 138 36" className="trust-oem-svg" aria-hidden="true">
          <g fill="currentColor">
            <text
              x="6"
              y="23.5"
              fontFamily="Archivo, sans-serif"
              fontWeight="800"
              fontStyle="italic"
              fontSize="18"
              letterSpacing="0.08em"
            >
              LENNOX
            </text>
            <path d="M117 9 L131 18 L117 27 L122 18 Z" opacity="0.94" />
          </g>
        </svg>
      );
    case 'daikin':
      return (
        <svg viewBox="0 0 136 36" className="trust-oem-svg" aria-hidden="true">
          <g fill="currentColor">
            <path d="M8 9 L28 9 L15 27 L5 27 Z" opacity="0.94" />
            <text
              x="34"
              y="24"
              fontFamily="Archivo, sans-serif"
              fontWeight="800"
              fontStyle="italic"
              fontSize="17"
              letterSpacing="0.06em"
            >
              DAIKIN
            </text>
          </g>
        </svg>
      );
    case 'rheem':
      return (
        <svg viewBox="0 0 118 36" className="trust-oem-svg" aria-hidden="true">
          <rect
            x="14"
            y="4"
            width="90"
            height="28"
            rx="14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            opacity="0.94"
          />
          <text
            x="59"
            y="23.5"
            textAnchor="middle"
            fontFamily="Archivo, sans-serif"
            fontWeight="800"
            fontSize="16.5"
            letterSpacing="0.02em"
            fill="currentColor"
          >
            Rheem
          </text>
        </svg>
      );
    case 'goodman':
      return (
        <svg viewBox="0 0 140 36" className="trust-oem-svg" aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="128"
            height="24"
            rx="6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            opacity="0.94"
          />
          <text
            x="70"
            y="23"
            textAnchor="middle"
            fontFamily="Archivo, sans-serif"
            fontWeight="700"
            fontSize="15.5"
            letterSpacing="0.03em"
            fill="currentColor"
          >
            Goodman
          </text>
        </svg>
      );
  }
}

function LaurelBranch({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 32 52"
      className={`trust-laurel-svg${flip ? ' flip' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M25 47 C13 38, 10 21, 19 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.65"
      />
      <path d="M18 7 C11 5, 8 9, 13 13 C16 14, 19 10, 18 7 Z" fill="currentColor" opacity="0.88" />
      <path d="M14 14 C6 13, 4 18, 10 21 C14 21, 16 17, 14 14 Z" fill="currentColor" opacity="0.9" />
      <path d="M12 22 C4 22, 3 28, 10 30 C14 29, 15 25, 12 22 Z" fill="currentColor" opacity="0.9" />
      <path d="M13 31 C5 33, 6 38, 13 39 C17 38, 17 33, 13 31 Z" fill="currentColor" opacity="0.86" />
      <path d="M18 39 C12 42, 14 47, 20 46 C23 44, 22 40, 18 39 Z" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function TrustProofSection() {
  const bandRef = useRef<HTMLElement | null>(null);
  const trackViewportRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(bandRef, { once: true, amount: 'some' });
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });

  const stageY = useTransform(smoothScroll, [0, 0.45, 1], [28, 0, -14]);
  const stageScale = useTransform(smoothScroll, [0, 0.42, 0.85, 1], [0.96, 1, 1, 0.985]);
  const brandsY = useTransform(smoothScroll, [0, 0.5, 1], [22, 0, -10]);
  const auraOpacity = useTransform(smoothScroll, [0, 0.4, 0.85, 1], [0.35, 0.95, 0.85, 0.4]);

  const [focusedBrandIdx, setFocusedBrandIdx] = useState(0);
  const [nudgeOffset, setNudgeOffset] = useState(0);
  const [failedAvatars, setFailedAvatars] = useState<Record<string, boolean>>({});

  const stepBrands = (dir: -1 | 1) => {
    setFocusedBrandIdx((curr) => (curr + dir + HVAC_OEM_BRANDS.length) % HVAC_OEM_BRANDS.length);
    setNudgeOffset((curr) => {
      const next = curr - dir * 168;
      if (next > 168) return -336;
      if (next < -504) return 0;
      return next;
    });
  };

  const popSpring = {
    type: 'spring',
    stiffness: 155,
    damping: 20,
    mass: 0.85,
  } as const;

  return (
    <section
      id="trust-proof"
      ref={bandRef}
      data-section-id="trust-proof"
      className="trust-proof-band"
      aria-label="HVAC industry trust metrics and supported brands"
    >
      {/* Scroll-Reactive Ambient Halo */}
      <motion.div
        className="trust-ambient-aura"
        aria-hidden="true"
        style={reduceMotion ? undefined : { opacity: auraOpacity }}
      />

      <div className="site-container trust-proof-container">
        {/* Top Trust Header Lockup with Pop-Up Entrance */}
        <motion.div
          className="trust-proof-head"
          initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.92 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={popSpring}
        >
          <div className="trust-verified-lockup">
            <span className="trust-shield-icon" aria-hidden="true">
              <ShieldCheck size={15} strokeWidth={2.2} />
            </span>
            <span className="trust-verified-copy">Trusted by HVAC Businesses Across the U.S.</span>
            <span className="trust-head-divider" aria-hidden="true">
              ·
            </span>
            <span className="trust-stars-group" aria-label="4.9 out of 5 rating">
              {[0, 1, 2, 3, 4].map((idx) => (
                <Star
                  key={idx}
                  size={13}
                  fill="currentColor"
                  strokeWidth={1.6}
                  className="trust-star-svg"
                  aria-hidden="true"
                />
              ))}
              <strong className="trust-head-score">4.9/5</strong>
            </span>
          </div>
        </motion.div>

        {/* Main 4-Column Frosted KPI Stage with Scroll Elevation + Spring Pop-Up */}
        <motion.div
          className="glass-surface trust-kpi-stage"
          style={reduceMotion ? undefined : { y: stageY, scale: stageScale }}
          initial={reduceMotion ? false : { opacity: 0, y: 32, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...popSpring, delay: 0.06 }}
        >
          <div className="trust-kpi-grid">
            {TRUST_METRICS.map((metric, idx) => (
              <motion.div
                key={metric.id}
                className="trust-kpi-cell"
                initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.88 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={reduceMotion ? undefined : { y: -3, scale: 1.02 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ ...popSpring, delay: 0.08 + idx * 0.065 }}
              >
                <div className="trust-metric-icon-tile" aria-hidden="true">
                  <MetricIcon id={metric.id} />
                </div>
                <AnimatedMetricValue item={metric} inView={inView} reduceMotion={reduceMotion} />
                <span className="trust-metric-label">{metric.label}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* HVAC Equipment & Partner Brand Marquee Strip */}
        <motion.div
          className="glass-surface trust-brands-capsule"
          style={reduceMotion ? undefined : { y: brandsY }}
          initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...popSpring, delay: 0.14 }}
        >
          <button
            type="button"
            className="trust-brand-nav-btn"
            aria-label="Previous HVAC equipment brand"
            onClick={() => stepBrands(-1)}
          >
            <ChevronLeft size={16} strokeWidth={2.2} />
          </button>

          <div
            ref={trackViewportRef}
            className="trust-brand-viewport"
            role="region"
            aria-label="HVAC brands handled on service calls"
          >
            <div
              className="trust-brand-marquee"
              style={
                nudgeOffset !== 0
                  ? { transform: `translateX(${nudgeOffset}px)`, animation: 'none' }
                  : undefined
              }
            >
              {[0, 1].map((dup) => (
                <div key={dup} className="trust-brand-track" aria-hidden={dup === 1}>
                  {HVAC_OEM_BRANDS.map((brand, bIdx) => (
                    <div key={`${dup}-${brand.id}`} className="trust-brand-item-wrap">
                      <button
                        type="button"
                        tabIndex={dup === 1 ? -1 : 0}
                        className={`trust-brand-item${
                          focusedBrandIdx === bIdx ? ' highlighted' : ''
                        }`}
                        aria-label={`${brand.name} HVAC dispatch support`}
                        onClick={() => setFocusedBrandIdx(bIdx)}
                      >
                        <BrandWordmarkSvg id={brand.id} />
                      </button>
                      <span className="trust-brand-sep" aria-hidden="true" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="trust-brand-nav-btn"
            aria-label="Next HVAC equipment brand"
            onClick={() => stepBrands(1)}
          >
            <ChevronRight size={16} strokeWidth={2.2} />
          </button>
        </motion.div>

        {/* Bottom Community Social Proof Row with Cascading Pop-In Avatars */}
        <motion.div
          className="trust-community-row"
          initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ ...popSpring, delay: 0.2 }}
        >
          <div className="trust-community-left">
            <div className="trust-avatar-stack" aria-label="HVAC professionals using Ansly">
              {HVAC_PRO_AVATARS.map((person, aIdx) => (
                <motion.div
                  key={person.id}
                  className="trust-avatar-ring"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.72, x: -8 }}
                  whileInView={{ opacity: 1, scale: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ ...popSpring, delay: 0.24 + aIdx * 0.045 }}
                >
                  {failedAvatars[person.id] ? (
                    <span className="trust-avatar-fallback" aria-label={person.alt}>
                      {person.initials}
                    </span>
                  ) : (
                    <img
                      src={person.src}
                      alt={person.alt}
                      referrerPolicy="no-referrer"
                      className="trust-avatar-img"
                      onError={() =>
                        setFailedAvatars((prev) => ({ ...prev, [person.id]: true }))
                      }
                    />
                  )}
                </motion.div>
              ))}
            </div>

            <span className="trust-community-divider" aria-hidden="true" />

            <div className="trust-community-copy">
              <strong>Join 1,000+ satisfied HVAC professionals</strong>
              <span>who are growing their business with Ansly.</span>
            </div>
          </div>

          <motion.div
            className="trust-laurel-rating"
            aria-label="Rated 4.9 out of 5 from 1,000 plus reviews"
            whileHover={reduceMotion ? undefined : { scale: 1.04 }}
            transition={{ duration: 0.2 }}
          >
            <LaurelBranch />
            <div className="trust-rating-emblem">
              <div className="trust-rating-top">
                <Star size={14} fill="currentColor" strokeWidth={1.6} aria-hidden="true" />
                <strong>4.9/5</strong>
              </div>
              <span>from 1,000+ reviews</span>
            </div>
            <LaurelBranch flip />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
