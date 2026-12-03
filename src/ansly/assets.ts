import { useEffect, useState } from 'react';
import callerHeadsetRaw from '../assets/images/agent_caller_headset_1796246584940.jpg';
import earbudsBookingRaw from '../assets/images/agent_earbuds_booking_1796246585121.jpg';
import dispatchStudioRaw from '../assets/images/agent_dispatch_studio_1796246586256.jpg';
import aiSidekickRaw from '../assets/images/agent_ai_sidekick_1796246587477.jpg';
import { loadTransparentCutout, type CutoutAsset } from './cutout';

export type MainImageKey = 'headset' | 'earbuds' | 'studio';

export const RAW_AGENT_IMAGES: Record<MainImageKey | 'sidekick', string> = {
  headset: callerHeadsetRaw,
  earbuds: earbudsBookingRaw,
  studio: dispatchStudioRaw,
  sidekick: aiSidekickRaw,
};

export interface CutoutState {
  ready: boolean;
  main: Record<MainImageKey, CutoutAsset>;
  sidekick: CutoutAsset;
}

const INITIAL_CUTOUTS: CutoutState = {
  ready: false,
  main: {
    headset: { url: callerHeadsetRaw, width: 768, height: 1024 },
    earbuds: { url: earbudsBookingRaw, width: 768, height: 1024 },
    studio: { url: dispatchStudioRaw, width: 768, height: 1024 },
  },
  sidekick: { url: aiSidekickRaw, width: 1024, height: 1024 },
};

export function useAgentCutouts(): CutoutState {
  const [state, setState] = useState<CutoutState>(INITIAL_CUTOUTS);

  useEffect(() => {
    let active = true;
    void Promise.all([
      loadTransparentCutout(callerHeadsetRaw),
      loadTransparentCutout(earbudsBookingRaw),
      loadTransparentCutout(dispatchStudioRaw),
      loadTransparentCutout(aiSidekickRaw),
    ]).then(([headset, earbuds, studio, sidekick]) => {
      if (!active) return;
      setState({
        ready: true,
        main: { headset, earbuds, studio },
        sidekick,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
