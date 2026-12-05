import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import hvacDispatchBackdropImg from '../assets/images/hvac_dispatch_backdrop_1796472139055.jpg';
import hvacFleetVanImg from '../assets/images/hvac_fleet_van_1796472138002.jpg';

export function DashboardSceneBackdrop() {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [leftFailed, setLeftFailed] = useState(false);
  const [rightFailed, setRightFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: backdropRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.45,
  });

  const leftY = useTransform(smoothProgress, [0, 1], [34, -36]);
  const leftScale = useTransform(smoothProgress, [0, 0.5, 1], [0.96, 1.02, 1.04]);
  const rightY = useTransform(smoothProgress, [0, 1], [44, -28]);
  const rightScale = useTransform(smoothProgress, [0, 0.5, 1], [0.95, 1.02, 1.05]);
  const auraScale = useTransform(smoothProgress, [0, 0.5, 1], [0.92, 1.06, 0.98]);

  return (
    <div ref={backdropRef} className="dash-scene-backdrop" aria-hidden="true">
      {/* Layered Twilight Atmospheric Light Field */}
      <motion.div
        className="dash-bg-aura aura-center"
        style={reduceMotion ? undefined : { scale: auraScale }}
      />
      <div className="dash-bg-aura aura-left" />
      <div className="dash-bg-aura aura-right" />
      <div className="dash-bg-architectural-grid" />

      {/* Left Photographic Dusk Residence + Outdoor HVAC Unit */}
      <motion.div
        className="dash-scene-photo-frame left"
        style={reduceMotion ? undefined : { y: leftY, scale: leftScale }}
      >
        {!leftFailed ? (
          <img
            src={hvacDispatchBackdropImg}
            alt=""
            referrerPolicy="no-referrer"
            className="dash-scene-photo-img"
            onError={() => setLeftFailed(true)}
          />
        ) : null}
        <div className="dash-scene-photo-veil left" />
      </motion.div>

      {/* Right Photographic Commercial HVAC Fleet Van + Clean Ansly Branding */}
      <motion.div
        className="dash-scene-photo-frame right"
        style={reduceMotion ? undefined : { y: rightY, scale: rightScale }}
      >
        {!rightFailed ? (
          <img
            src={hvacFleetVanImg}
            alt=""
            referrerPolicy="no-referrer"
            className="dash-scene-photo-img"
            onError={() => setRightFailed(true)}
          />
        ) : null}
        <div className="dash-scene-photo-veil right" />
        <div className="dash-van-brand-badge">
          <span className="dash-van-logo-wrap">
            <img
              src="/assets/aistudio/White_Rounded_Futuristic__Ansly__Wordmark__1__fbebc62f.png"
              alt=""
              className="dash-van-logo-img"
            />
          </span>
          <span className="dash-van-brand-sub">HVAC Dispatch</span>
        </div>
      </motion.div>

      {/* Center Contrast Scrim ensuring clean display typography legibility */}
      <div className="dash-scene-center-scrim" />
    </div>
  );
}
