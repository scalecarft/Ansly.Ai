import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Mail, X } from 'lucide-react';
import type { AssessmentState } from './MarketingSections';

export type ModalKind = 'consultation' | 'privacy' | 'terms' | null;

interface ShopModalsProps {
  activeModal: ModalKind;
  assessment: AssessmentState;
  onClose: () => void;
}

export function ShopModals({ activeModal, assessment, onClose }: ShopModalsProps) {
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<{
    requestId: string;
    message: string;
    attachedNotes: boolean;
  } | null>(null);

  useEffect(() => {
    setErrorMsg(null);
    setReceipt(null);
    setSubmitting(false);
  }, [activeModal]);

  if (!activeModal) return null;

  const hasAssessmentNotes =
    assessment.selectedBenefits.length > 0 ||
    assessment.selectedHesitations.length > 0 ||
    assessment.customBenefit.trim().length > 0 ||
    assessment.customHesitation.trim().length > 0;

  const handleConsultationSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    const form = new FormData(e.currentTarget);
    const name = String(form.get('name') || '').trim();
    const businessName = String(form.get('businessName') || '').trim();
    const email = String(form.get('email') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const preferredTime = String(form.get('preferredTime') || '').trim();

    if (!name || !email) {
      setErrorMsg('Please enter your name and email address.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/consultations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          businessName,
          email,
          phone,
          preferredTime,
          assessmentShared: assessment.shareConsent && hasAssessmentNotes,
          assessment:
            assessment.shareConsent && hasAssessmentNotes
              ? {
                  benefits: assessment.selectedBenefits,
                  customBenefit: assessment.customBenefit.trim(),
                  hesitations: assessment.selectedHesitations,
                  customHesitation: assessment.customHesitation.trim(),
                }
              : undefined,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        requestId?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || 'Unable to submit your request right now.');
        setSubmitting(false);
        return;
      }

      setReceipt({
        requestId: data.requestId || 'SC-REQ',
        message:
          data.message ||
          'Request logged. No external calendar invite has been scheduled automatically—ScaleCraft will reply by email to confirm your 20-minute window.',
        attachedNotes: assessment.shareConsent && hasAssessmentNotes,
      });
    } catch {
      setErrorMsg(
        'Could not reach the consultation endpoint. You can also email scalecarft@gmail.com directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Ansly consultation and information dialog"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel" style={{ width: 'min(500px, calc(100vw - 32px))' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 14,
            gap: 12,
          }}
        >
          <h2 style={{ fontSize: 21, fontWeight: 500, lineHeight: 1.2 }}>
            {activeModal === 'consultation' && 'Book a free 20-minute consultation'}
            {activeModal === 'privacy' && 'Privacy Policy · Ansly by ScaleCraft'}
            {activeModal === 'terms' && 'Terms & Disclosure · Ansly'}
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
              flexShrink: 0,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {activeModal === 'consultation' && (
          <>
            {receipt ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    background: 'rgba(16, 185, 129, 0.16)',
                    border: '1px solid rgba(110, 231, 183, 0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <CheckCircle2 size={17} />
                    <span>Request recorded ({receipt.requestId})</span>
                  </div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.5, opacity: 0.92 }}>
                    {receipt.message}
                  </p>
                  {receipt.attachedNotes && (
                    <p style={{ fontSize: 12.5, opacity: 0.8 }}>
                      Your self-evaluation notes were included per your opt-in consent.
                    </p>
                  )}
                </div>

                <a
                  href="mailto:scalecarft@gmail.com"
                  style={{
                    fontSize: 13,
                    opacity: 0.85,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Mail size={14} />
                  <span>Direct contact: scalecarft@gmail.com</span>
                </a>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleConsultationSubmit(e)}
                style={{ display: 'flex', flexDirection: 'column', gap: 11 }}
              >
                <p style={{ fontSize: 13.5, opacity: 0.85, lineHeight: 1.48 }}>
                  Walk through your HVAC call flow, business rules, and integration compatibility with ScaleCraft. No obligation and no pushy pitch.
                </p>

                <input
                  name="name"
                  type="text"
                  required
                  placeholder="Your name *"
                  aria-label="Your name"
                  className="modal-field-input"
                />
                <input
                  name="businessName"
                  type="text"
                  placeholder="HVAC company name (optional)"
                  aria-label="HVAC company name"
                  className="modal-field-input"
                />
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="Work email *"
                  aria-label="Work email"
                  className="modal-field-input"
                />
                <input
                  name="phone"
                  type="tel"
                  placeholder="Phone number (optional)"
                  aria-label="Phone number"
                  className="modal-field-input"
                />
                <input
                  name="preferredTime"
                  type="text"
                  placeholder="Preferred day / time window (e.g. Tue mornings CST)"
                  aria-label="Preferred consultation window"
                  className="modal-field-input"
                />

                {assessment.shareConsent && hasAssessmentNotes && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 12,
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.16)',
                      fontSize: 12.5,
                      opacity: 0.9,
                    }}
                  >
                    Including your optional evaluation notes ({assessment.selectedBenefits.length}{' '}
                    benefits, {assessment.selectedHesitations.length} concerns).
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    style={{
                      padding: '9px 12px',
                      borderRadius: 10,
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid rgba(252, 165, 165, 0.45)',
                      fontSize: 13,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 7,
                    }}
                  >
                    <AlertCircle size={15} />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="light-pill-btn"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
                >
                  {submitting ? 'Submitting request…' : 'Request 20-minute consultation'}
                </button>
              </form>
            )}
          </>
        )}

        {activeModal === 'privacy' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, lineHeight: 1.55, opacity: 0.9 }}>
            <p>
              <strong>Voice Interface &amp; Microphone Use:</strong> Microphone access is never started automatically. Browser audio checks or voice sessions only run when you explicitly click to start inside the Try Agent interface.
            </p>
            <p>
              <strong>Optional Self-Evaluation Notes:</strong> Selections in the personal evaluation stay in your browser unless you explicitly check the sharing box and submit a consultation request.
            </p>
            <p>
              <strong>Contact:</strong> For privacy or data questions, email{' '}
              <a href="mailto:scalecarft@gmail.com" style={{ textDecoration: 'underline' }}>
                scalecarft@gmail.com
              </a>
              .
            </p>
          </div>
        )}

        {activeModal === 'terms' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13.5, lineHeight: 1.55, opacity: 0.9 }}>
            <p>
              <strong>Demonstrations &amp; Estimates:</strong> The Product Dashboard, Northline Heating and Air sample audio calls, illustrative HVAC scenario walkthroughs, and interactive business-rule toggles demonstrate potential Ansly workflows.
            </p>
            <p>
              <strong>No Guaranteed Projections:</strong> Worksheet outputs in the Business Impact section reflect only the mathematical product of your entered assumptions and do not promise specific bookings, savings, or profit.
            </p>
            <p>
              <strong>Software Compatibility:</strong> Exact software integrations (CRM, calendar, dispatch, webhooks) depend on plan configuration and API availability confirmed during your consultation with ScaleCraft.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
