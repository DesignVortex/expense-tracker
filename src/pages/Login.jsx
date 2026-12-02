import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Delete } from 'lucide-react';
import { BrandMark, AuthAmbientBackground } from '../components/BrandMark';
import { hapticTap, hapticSuccess } from '../lib/haptics';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

export const Login = () => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberedHousehold, setRememberedHousehold] = useState(() => {
    try {
      const saved = localStorage.getItem('expense_last_household');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const { login } = useAuth();
  const navigate = useNavigate();

  const submitPin = useCallback(
    async (pinValue) => {
      if (pinValue.length < 4 || loading) return;
      setError('');
      setLoading(true);
      const { success, error: loginError } = await login(pinValue);
      if (success) {
        hapticSuccess();
        navigate('/');
      } else {
        setError(loginError || 'Incorrect PIN. Please try again.');
      }
      setLoading(false);
    },
    [loading, login, navigate]
  );

  const handleDigit = useCallback(
    (digit) => {
      if (loading) return;
      hapticTap(6);
      setError('');
      setPin((prev) => (prev.length < 6 ? prev + digit : prev));
    },
    [loading]
  );

  const handleBackspace = useCallback(() => {
    if (loading) return;
    hapticTap(6);
    setError('');
    setPin((prev) => prev.slice(0, -1));
  }, [loading]);

  const handleClearRemembered = () => {
    localStorage.removeItem('expense_last_household');
    setRememberedHousehold(null);
    setPin('');
    setError('');
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter' && pin.length >= 4) {
        e.preventDefault();
        submitPin(pin);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace, pin, submitPin]);

  const displaySlots = Math.max(4, pin.length > 4 ? pin.length : 4);
  const isReady = pin.length >= 4;

  return (
    <div className="ef-shell-outer">
      <div className="ef-shell">
        <AuthAmbientBackground />

        <main
          style={{
            position: 'relative',
            zIndex: 1,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            padding: '52px 24px 28px',
          }}
        >
          {/* Brand Header */}
          <div style={{ marginBottom: '32px' }}>
            <BrandMark size={36} />
          </div>

          {/* Greeting */}
          <div style={{ marginBottom: '28px' }}>
            <p
              style={{
                fontSize: '15px',
                fontWeight: 500,
                color: 'var(--ink-muted)',
                marginBottom: '6px',
              }}
            >
              {rememberedHousehold?.house_name ? 'Welcome back to' : 'Welcome back'}
            </p>
            <h1
              className="font-display-expanded"
              style={{
                fontSize: '36px',
                fontWeight: 800,
                lineHeight: 1.04,
                letterSpacing: '-0.035em',
                color: 'var(--ink-primary)',
                marginBottom: '10px',
              }}
            >
              {rememberedHousehold?.house_name || 'Your Household'}
            </h1>
            {rememberedHousehold?.house_name ? (
              <button
                type="button"
                onClick={handleClearRemembered}
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--peacock-blue)',
                  padding: 0,
                }}
              >
                Not your household? Switch
              </button>
            ) : (
              <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink-muted)' }}>
                Enter your PIN to view and log expenses
              </span>
            )}
          </div>

          {/* PIN Display */}
          <div style={{ marginBottom: '22px' }}>
            <label
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--ink-muted)',
                marginBottom: '12px',
              }}
            >
              Enter your 4-digit PIN
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${displaySlots}, 1fr)`,
                gap: '10px',
              }}
              aria-label={`PIN entry, ${pin.length} digits entered`}
            >
              {Array.from({ length: displaySlots }).map((_, idx) => {
                const isFilled = idx < pin.length;
                const isActive = idx === pin.length;
                return (
                  <div
                    key={idx}
                    style={{
                      height: '64px',
                      borderRadius: '20px',
                      backgroundColor: isFilled ? '#252943' : '#FFFFFF',
                      border: isFilled
                        ? 'none'
                        : isActive
                        ? '2px solid #3A4EFB'
                        : '1px solid #CDD0E2',
                      boxShadow: isActive ? 'var(--shadow-pin-active)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {isFilled && (
                      <span
                        style={{
                          width: '12px',
                          height: '12px',
                          borderRadius: '50%',
                          backgroundColor: '#E3FF3B',
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {error && (
              <p
                role="alert"
                style={{
                  marginTop: '10px',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--danger-text)',
                }}
              >
                {error}
              </p>
            )}
          </div>

          {/* Numeric Keypad */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              marginTop: 'auto',
              marginBottom: '20px',
            }}
          >
            {KEYPAD_ROWS.map((row, rowIdx) => (
              <div
                key={rowIdx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '10px',
                }}
              >
                {row.map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigit(digit)}
                    className="font-display-expanded"
                    style={{
                      height: '58px',
                      borderRadius: '20px',
                      backgroundColor: '#FFFFFF',
                      color: '#252943',
                      fontSize: '22px',
                      fontWeight: 700,
                      boxShadow: 'var(--shadow-key)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {digit}
                  </button>
                ))}
              </div>
            ))}

            {/* Bottom Keypad Row: Forgot PIN? | 0 | Backspace */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '10px',
                alignItems: 'center',
              }}
            >
              <Link
                to="/forgot-pin"
                style={{
                  height: '58px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--ink-subtle)',
                }}
              >
                Forgot PIN?
              </Link>
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="font-display-expanded"
                style={{
                  height: '58px',
                  borderRadius: '20px',
                  backgroundColor: '#FFFFFF',
                  color: '#252943',
                  fontSize: '22px',
                  fontWeight: 700,
                  boxShadow: 'var(--shadow-key)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                0
              </button>
              <button
                type="button"
                onClick={handleBackspace}
                aria-label="Delete digit"
                style={{
                  height: '58px',
                  borderRadius: '20px',
                  color: '#252943',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Delete size={22} strokeWidth={2} />
              </button>
            </div>
          </div>

          {/* Unlock CTA */}
          <button
            type="button"
            disabled={!isReady || loading}
            onClick={() => submitPin(pin)}
            className="ef-cta-haldi"
            style={{
              marginBottom: '18px',
            }}
          >
            {loading ? 'Unlocking...' : 'Unlock'}
          </button>

          {/* Footer */}
          <p
            style={{
              textAlign: 'center',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--ink-muted)',
            }}
          >
            New here?{' '}
            <Link
              to="/register"
              style={{ fontWeight: 700, color: 'var(--ink-primary)' }}
            >
              Create a household
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
};
