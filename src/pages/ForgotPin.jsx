import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { BrandMark, AuthAmbientBackground } from '../components/BrandMark';

export const ForgotPin = () => {
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verifiedUser, setVerifiedUser] = useState(null);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const { verifyUser, resetPin } = useAuth();
  const navigate = useNavigate();

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { success, user, error: verifyError } = await verifyUser(phoneNumber.trim());
    if (success && user) {
      setVerifiedUser(user);
      setStep(2);
    } else {
      setError(verifyError || 'No household found with this phone number.');
    }
    setLoading(false);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');

    if (newPin.length < 4 || newPin.length > 6) {
      setError('PIN must be 4–6 digits.');
      return;
    }

    if (newPin !== confirmPin) {
      setError('PINs do not match.');
      return;
    }

    setLoading(true);
    const { success, error: resetError } = await resetPin(verifiedUser.id, newPin);
    if (success) {
      setSuccessMsg('PIN updated! Redirecting to unlock...');
      setTimeout(() => navigate('/login'), 1200);
    } else {
      setError(resetError || 'Failed to reset PIN.');
    }
    setLoading(false);
  };

  return (
    <div className="ef-shell-outer">
      <div className="ef-shell">
        <AuthAmbientBackground />

        <main
          className="ef-screen-full"
          style={{ zIndex: 1, paddingTop: '28px', paddingBottom: '28px' }}
        >
          <div className="ef-topbar">
            <Link to="/login" className="ef-icon-btn" aria-label="Back to login">
              <ArrowLeft size={20} strokeWidth={2.2} />
            </Link>
            <BrandMark size={32} />
            <div style={{ width: '44px' }} />
          </div>

          <div style={{ marginTop: '8px', marginBottom: '4px' }}>
            <p
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: 'var(--ink-muted)',
                marginBottom: '4px',
              }}
            >
              {step === 1 ? 'Recover access' : verifiedUser?.house_name || verifiedUser?.name}
            </p>
            <h1
              className="font-display-expanded"
              style={{
                fontSize: '30px',
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: '-0.03em',
                color: 'var(--ink-primary)',
              }}
            >
              Reset your PIN
            </h1>
          </div>

          {step === 1 ? (
            <form
              onSubmit={handleVerify}
              className="ef-card"
              style={{
                borderRadius: '28px',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div>
                <label
                  htmlFor="fp-phone"
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--ink-muted)',
                    marginBottom: '6px',
                  }}
                >
                  Registered phone number
                </label>
                <input
                  id="fp-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="ef-input"
                  placeholder="e.g. 98765 43210"
                  required
                />
              </div>

              {error && (
                <p role="alert" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--danger-text)' }}>
                  {error}
                </p>
              )}

              <button type="submit" className="ef-cta-haldi" disabled={loading}>
                {loading ? 'Checking...' : 'Verify number'}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleReset}
              className="ef-card"
              style={{
                borderRadius: '28px',
                padding: '22px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
              }}
            >
              <div>
                <label
                  htmlFor="fp-new-pin"
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--ink-muted)',
                    marginBottom: '6px',
                  }}
                >
                  New 4-digit PIN
                </label>
                <input
                  id="fp-new-pin"
                  type="password"
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="ef-input font-display-expanded"
                  placeholder="••••"
                  maxLength={6}
                  style={{ letterSpacing: '0.25em', fontSize: '18px' }}
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="fp-confirm-pin"
                  style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--ink-muted)',
                    marginBottom: '6px',
                  }}
                >
                  Confirm new PIN
                </label>
                <input
                  id="fp-confirm-pin"
                  type="password"
                  inputMode="numeric"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="ef-input font-display-expanded"
                  placeholder="••••"
                  maxLength={6}
                  style={{ letterSpacing: '0.25em', fontSize: '18px' }}
                  required
                />
              </div>

              {error && (
                <p role="alert" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--danger-text)' }}>
                  {error}
                </p>
              )}

              {successMsg && (
                <p style={{ fontSize: '13px', fontWeight: 600, color: '#2A37C9' }}>
                  {successMsg}
                </p>
              )}

              <button type="submit" className="ef-cta-haldi" disabled={loading || !!successMsg}>
                <Check size={18} strokeWidth={2.5} />
                {loading ? 'Saving...' : 'Save new PIN'}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};
