export interface RetellDeploymentConfig {
  agentId: string | null;
  tokenEndpoint: string;
  environmentLabel: string;
  isConfigured: boolean;
}

export interface RetellCallControls {
  onStartRetellWebCall?: (config: RetellDeploymentConfig) => Promise<void> | void;
  onEndRetellWebCall?: () => Promise<void> | void;
}

export type MicCheckStatus = 'idle' | 'checking' | 'ready' | 'denied' | 'unsupported';

export function getRetellDeploymentConfig(): RetellDeploymentConfig {
  const envAgentId =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_RETELL_AGENT_ID as string | undefined)?.trim() || null
      : null;

  const tokenEndpoint =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_RETELL_TOKEN_ENDPOINT as string | undefined)?.trim() ||
        '/api/retell/create-web-call'
      : '/api/retell/create-web-call';

  return {
    agentId: envAgentId,
    tokenEndpoint,
    environmentLabel: envAgentId ? 'Retell credentials supplied' : 'Awaiting Retell deployment config',
    isConfigured: Boolean(envAgentId),
  };
}

export const RETELL_DEPLOYMENT_CHECKLIST = [
  {
    key: 'VITE_RETELL_AGENT_ID',
    label: 'Retell HVAC Agent ID',
    detail: 'Target Retell voice agent ID for inbound customer call testing.',
  },
  {
    key: 'RETELL_API_KEY',
    label: 'Server-side Retell API Key',
    detail: 'Backend secret used by /api/retell/create-web-call to mint short-lived web call tokens.',
  },
  {
    key: 'ALLOWED_ORIGINS',
    label: 'Origin & Transfer Routing Rules',
    detail: 'Authorized domain origins and after-hours / human warm-transfer numbers.',
  },
] as const;
