import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { BrandMark, AuthAmbientBackground } from '../components/BrandMark';

export const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    house_name: '',
    phone_number: '',
    pin: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'pin') {
      setFormData((prev) => ({ ...prev, pin: value.replace(/\D/g, '').slice(0, 6) }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.name || !formData.house_name || !formData.phone_number || !formData.pin) {
      setError('All fields are required.');
      setLoading(false);
      return;
    }

    if (formData.pin.length < 4) {
      setError('PIN must be at least 4 digits.');
      setLoading(false);
      return;
    }

    const { success, error: regError } = await register({
      name: formData.name.trim(),
      house_name: formData.house_name.trim(),
      phone_number: formData.phone_number.trim(),
      pin: formData.pin,
    });

    if (success) {
      navigate('/');
    } else {
      setError(regError || 'Failed to create household.');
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
              Get started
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
              Create a household
            </h1>
          </div>

          <form
            onSubmit={handleSubmit}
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
                htmlFor="reg-name"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  marginBottom: '6px',
                }}
              >
                Your name
              </label>
              <input
                id="reg-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="ef-input"
                placeholder="e.g. Vishal Gurjar"
              />
            </div>

            <div>
              <label
                htmlFor="reg-house"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  marginBottom: '6px',
                }}
              >
                Household name
              </label>
              <input
                id="reg-house"
                type="text"
                name="house_name"
                value={formData.house_name}
                onChange={handleChange}
                className="ef-input"
                placeholder="e.g. Chandan One"
              />
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  marginBottom: '6px',
                }}
              >
                Phone number
              </label>
              <input
                id="reg-phone"
                type="tel"
                name="phone_number"
                value={formData.phone_number}
                onChange={handleChange}
                className="ef-input"
                placeholder="e.g. 98765 43210"
              />
            </div>

            <div>
              <label
                htmlFor="reg-pin"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  marginBottom: '6px',
                }}
              >
                4-digit login PIN
              </label>
              <input
                id="reg-pin"
                type="password"
                inputMode="numeric"
                name="pin"
                value={formData.pin}
                onChange={handleChange}
                className="ef-input font-display-expanded"
                placeholder="••••"
                maxLength={6}
                style={{ letterSpacing: '0.25em', fontSize: '18px' }}
              />
            </div>

            {error && (
              <p
                role="alert"
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--danger-text)',
                }}
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              className="ef-cta-haldi"
              disabled={loading}
              style={{ marginTop: '4px' }}
            >
              {loading ? 'Creating household...' : 'Create household'}
            </button>
          </form>

          <p
            style={{
              marginTop: 'auto',
              textAlign: 'center',
              fontSize: '13px',
              fontWeight: 500,
              color: 'var(--ink-muted)',
            }}
          >
            Already have a household?{' '}
            <Link to="/login" style={{ fontWeight: 700, color: 'var(--ink-primary)' }}>
              Unlock with PIN
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
};
