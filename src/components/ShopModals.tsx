import { useState, type FormEvent } from 'react';
import { Check, Sparkles, X } from 'lucide-react';

export type ModalKind = 'contact' | 'login' | 'signup' | 'trial' | null;

interface ShopModalsProps {
  activeModal: ModalKind;
  onClose: () => void;
}

export function ShopModals({ activeModal, onClose }: ShopModalsProps) {
  const [authMsg, setAuthMsg] = useState<string | null>(null);
  const [contactMsg, setContactMsg] = useState<string | null>(null);
  const [trialMsg, setTrialMsg] = useState<string | null>(null);

  if (!activeModal) return null;

  const handleAuthSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email') || '').trim();
    if (!email) return;
    setAuthMsg(activeModal === 'login' ? `Signed in as ${email}.` : `Account created for ${email}.`);
  };

  const handleContactSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setContactMsg('Our AI voice team received your inquiry and will reach out shortly.');
  };

  const handleTrialSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const businessName = String(form.get('businessName') || 'Cherry Hill Heating').trim();
    setTrialMsg(`Receptionist provisioned for "${businessName}". Forward calls or test live in sandbox.`);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ansly dialog"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: 22, fontWeight: 500 }}>
            {activeModal === 'contact' && 'Contact Sales'}
            {activeModal === 'login' && 'Log In to Ansly'}
            {activeModal === 'signup' && 'Create Account'}
            {activeModal === 'trial' && 'Try Ansly Free'}
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.14)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={18} />
          </button>
        </div>

        {activeModal === 'trial' && (
          <form onSubmit={handleTrialSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: 14, opacity: 0.85, lineHeight: 1.45 }}>
              Launch Ansly, your 24/7 voice receptionist, tailored to your services and booking calendar.
            </p>
            <input
              name="businessName"
              type="text"
              required
              defaultValue="Cherry Hill Heating & Cooling"
              aria-label="Business name"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
              }}
            />
            <input
              name="email"
              type="email"
              required
              placeholder="owner@localbusiness.com"
              aria-label="Work email"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '11px 16px',
                borderRadius: 999,
                background: '#10B981',
                color: '#032B1E',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
              }}
            >
              <Sparkles size={16} />
              Launch Free Voice Receptionist
            </button>
            {trialMsg && (
              <p style={{ fontSize: 13, opacity: 0.92, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Check size={15} /> {trialMsg}
              </p>
            )}
          </form>
        )}

        {activeModal === 'contact' && (
          <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              type="email"
              required
              placeholder="you@company.com"
              aria-label="Work email"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
              }}
            />
            <textarea
              rows={3}
              required
              placeholder="Tell us about your monthly call volume and scheduling tools..."
              aria-label="Message"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
                resize: 'none',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '11px 16px',
                borderRadius: 999,
                background: '#fff',
                color: '#064E3B',
                fontWeight: 500,
              }}
            >
              Request Sales Call
            </button>
            {contactMsg && <p style={{ fontSize: 13, opacity: 0.85 }}>{contactMsg}</p>}
          </form>
        )}

        {(activeModal === 'login' || activeModal === 'signup') && (
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <input
              name="email"
              type="email"
              required
              placeholder="you@ansly.ai"
              aria-label="Email address"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
              }}
            />
            <input
              name="password"
              type="password"
              required
              placeholder="Password"
              aria-label="Password"
              style={{
                padding: '10px 14px',
                borderRadius: 12,
                border: '1px solid rgba(255,255,255,0.22)',
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '11px 16px',
                borderRadius: 999,
                background: '#fff',
                color: '#064E3B',
                fontWeight: 500,
              }}
            >
              {activeModal === 'login' ? 'Log In' : 'Sign Up'}
            </button>
            {authMsg && <p style={{ fontSize: 13, opacity: 0.85 }}>{authMsg}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
