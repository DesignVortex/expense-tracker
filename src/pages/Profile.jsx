import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Home,
  Phone,
  Lock,
  Bell,
  Download,
  ChevronRight,
  LogOut,
  Pencil,
  Check,
  X,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { exportToCSV } from '../lib/exportUtils';

export const Profile = ({ onBack }) => {
  const { user, logout, updateProfile } = useAuth();
  const { fetchAllExpenses } = useExpenses();
  const { isStandalone, isIOS, canPromptNative, promptInstall } = usePWAInstall();
  const navigate = useNavigate();

  const [reminderOn, setReminderOn] = useState(() => {
    const saved = localStorage.getItem('expense_daily_reminder');
    return saved === null ? true : saved === 'true';
  });

  const [editMode, setEditMode] = useState(false);
  const [houseName, setHouseName] = useState(user?.house_name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phone_number || '');
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/');
    }
  };

  const handleToggleReminder = () => {
    const next = !reminderOn;
    setReminderOn(next);
    localStorage.setItem('expense_daily_reminder', String(next));
  };

  const handleSaveProfile = async (e) => {
    e?.preventDefault();
    if (!houseName.trim() || !phoneNumber.trim()) {
      setErrorMsg('Household name and phone number cannot be empty.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    const res = await updateProfile({
      house_name: houseName.trim(),
      phone_number: phoneNumber.trim(),
    });
    setSaving(false);
    if (res?.success) {
      setEditMode(false);
      setStatusMsg('Household details updated.');
      setTimeout(() => setStatusMsg(''), 2500);
    } else {
      setErrorMsg(res?.error || 'Could not update profile.');
    }
  };

  const handleChangePin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPin.length < 4 || newPin.length > 6) {
      setErrorMsg('PIN must be 4–6 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      setErrorMsg('PINs do not match.');
      return;
    }
    setSaving(true);
    const res = await updateProfile({ pin: newPin });
    setSaving(false);
    if (res?.success) {
      setPinModalOpen(false);
      setNewPin('');
      setConfirmPin('');
      setStatusMsg('Login PIN updated.');
      setTimeout(() => setStatusMsg(''), 2500);
    } else {
      setErrorMsg(res?.error || 'Could not update PIN.');
    }
  };

  const handleExportAll = async () => {
    const all = await fetchAllExpenses();
    if (!all.length) {
      setStatusMsg('No expenses to export yet.');
      setTimeout(() => setStatusMsg(''), 2500);
      return;
    }
    const slug = (user?.house_name || 'household').toLowerCase().replace(/\s+/g, '-');
    exportToCSV(all, `${slug}-expenses.csv`);
    setStatusMsg(`Exported ${all.length} expenses as CSV.`);
    setTimeout(() => setStatusMsg(''), 2500);
  };

  const handleInstallApp = async () => {
    if (canPromptNative) {
      const res = await promptInstall();
      if (res?.outcome === 'accepted') {
        setStatusMsg('Expense Flow added to your home screen.');
        setTimeout(() => setStatusMsg(''), 2500);
      }
      return;
    }
    if (isIOS) {
      setStatusMsg('In Safari, tap Share and choose "Add to Home Screen".');
    } else {
      setStatusMsg('Open your browser menu and tap "Add to Home screen" or "Install app".');
    }
    setTimeout(() => setStatusMsg(''), 4000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="ef-screen-full" style={{ gap: '18px', paddingBottom: '32px' }}>
      {/* Header */}
      <header className="ef-topbar">
        <button
          type="button"
          onClick={handleBack}
          className="ef-icon-btn"
          aria-label="Back to home"
        >
          <ArrowLeft size={20} strokeWidth={2.2} />
        </button>

        <h1
          style={{
            fontSize: '17px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
          }}
        >
          Household
        </h1>

        <button
          type="button"
          className="ef-pill-btn"
          onClick={() => {
            setHouseName(user?.house_name || '');
            setPhoneNumber(user?.phone_number || '');
            setErrorMsg('');
            setEditMode((prev) => !prev);
          }}
        >
          {editMode ? <X size={14} /> : <Pencil size={13} strokeWidth={2.2} />}
          <span>{editMode ? 'Cancel' : 'Edit'}</span>
        </button>
      </header>

      {/* Dark Identity Hero Card */}
      <section
        style={{
          position: 'relative',
          backgroundColor: '#252943',
          borderRadius: 'var(--radius-hero)',
          padding: '22px',
          color: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        {/* Ambient Peacock Glow Orb */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: '-60px',
            left: '-40px',
            width: '180px',
            height: '180px',
            borderRadius: '50%',
            backgroundColor: '#3A4EFB',
            opacity: 0.35,
            filter: 'blur(40px)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: '18px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '17px',
              backgroundColor: '#E3FF3B',
              color: '#252943',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Home size={24} strokeWidth={2.1} />
          </div>

          <span
            style={{
              padding: '6px 12px',
              borderRadius: '999px',
              backgroundColor: 'rgba(255, 255, 255, 0.10)',
              color: 'var(--ink-on-dark-badge)',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            Admin
          </span>
        </div>

        <h2
          className="font-display-expanded"
          style={{
            fontSize: '28px',
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: '-0.035em',
            color: '#FFFFFF',
            marginBottom: '6px',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {user?.house_name || 'My Household'}
        </h2>
        <p
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--ink-on-dark-muted)',
            position: 'relative',
            zIndex: 1,
          }}
        >
          {user?.name || 'Member'}
          {user?.phone_number ? ` · ${user.phone_number}` : ''}
        </p>
      </section>

      {statusMsg && (
        <div
          role="status"
          style={{
            padding: '10px 14px',
            borderRadius: '14px',
            backgroundColor: 'var(--peacock-tint)',
            color: 'var(--peacock-deep)',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          style={{
            padding: '10px 14px',
            borderRadius: '14px',
            backgroundColor: '#FBE1EA',
            color: '#B0284F',
            fontSize: '13px',
            fontWeight: 600,
          }}
        >
          {errorMsg}
        </div>
      )}

      {/* Inline Edit Form when Edit clicked */}
      {editMode && (
        <form
          onSubmit={handleSaveProfile}
          className="ef-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          <div>
            <label
              htmlFor="edit-house"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ink-muted)',
                marginBottom: '6px',
              }}
            >
              Household name
            </label>
            <input
              id="edit-house"
              type="text"
              value={houseName}
              onChange={(e) => setHouseName(e.target.value)}
              className="ef-input"
            />
          </div>
          <div>
            <label
              htmlFor="edit-phone"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: 'var(--ink-muted)',
                marginBottom: '6px',
              }}
            >
              Phone number
            </label>
            <input
              id="edit-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="ef-input"
            />
          </div>
          <button type="submit" className="ef-cta-haldi" disabled={saving}>
            <Check size={18} strokeWidth={2.4} />
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      )}

      {/* ACCOUNT Section */}
      <div>
        <p
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ink-muted)',
            marginBottom: '8px',
            paddingLeft: '4px',
          }}
        >
          ACCOUNT
        </p>
        <div
          className="ef-card"
          style={{ padding: '4px 18px' }}
        >
          <button
            type="button"
            onClick={() => setEditMode(true)}
            style={{
              width: '100%',
              minHeight: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border-divider)',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-badge-icon)',
                  backgroundColor: '#E3E7FF',
                  color: '#3A4EFB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Home size={17} strokeWidth={2} />
              </span>
              <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                Household name
              </span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink-muted)' }}>
                {user?.house_name || 'Set name'}
              </span>
              <ChevronRight size={16} color="#8587A3" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setEditMode(true)}
            style={{
              width: '100%',
              minHeight: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid var(--border-divider)',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-badge-icon)',
                  backgroundColor: '#F1FFB0',
                  color: '#586400',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Phone size={17} strokeWidth={2} />
              </span>
              <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                Phone number
              </span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--ink-muted)' }}>
                {user?.phone_number || 'Add phone'}
              </span>
              <ChevronRight size={16} color="#8587A3" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setErrorMsg('');
              setPinModalOpen((prev) => !prev);
            }}
            style={{
              width: '100%',
              minHeight: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-badge-icon)',
                  backgroundColor: '#DDF0FF',
                  color: '#1A78C2',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Lock size={17} strokeWidth={2} />
              </span>
              <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                Change login PIN
              </span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: 'var(--ink-muted)',
                  letterSpacing: '0.15em',
                }}
              >
                ••••
              </span>
              <ChevronRight size={16} color="#8587A3" />
            </span>
          </button>
        </div>
      </div>

      {pinModalOpen && (
        <form
          onSubmit={handleChangePin}
          className="ef-card"
          style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
        >
          <p style={{ fontSize: '14px', fontWeight: 700, color: 'var(--ink-primary)' }}>
            Update login PIN
          </p>
          <input
            type="password"
            inputMode="numeric"
            placeholder="New 4–6 digit PIN"
            value={newPin}
            onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="ef-input"
            maxLength={6}
            required
          />
          <input
            type="password"
            inputMode="numeric"
            placeholder="Confirm new PIN"
            value={confirmPin}
            onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            className="ef-input"
            maxLength={6}
            required
          />
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setPinModalOpen(false)}
              style={{
                flex: 1,
                height: '46px',
                borderRadius: '999px',
                backgroundColor: '#DEE0ED',
                color: '#252943',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 1,
                height: '46px',
                borderRadius: '999px',
                backgroundColor: '#E3FF3B',
                color: '#252943',
                fontSize: '14px',
                fontWeight: 700,
              }}
            >
              {saving ? 'Updating...' : 'Save PIN'}
            </button>
          </div>
        </form>
      )}

      {/* PREFERENCES Section */}
      <div>
        <p
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ink-muted)',
            marginBottom: '8px',
            paddingLeft: '4px',
          }}
        >
          PREFERENCES
        </p>
        <div
          className="ef-card"
          style={{ padding: '4px 18px' }}
        >
          <div
            style={{
              minHeight: '64px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              borderBottom: '1px solid var(--border-divider)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-badge-icon)',
                  backgroundColor: '#FBE1EA',
                  color: '#C2305F',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Bell size={17} strokeWidth={2} />
              </span>
              <div>
                <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                  Daily reminder
                </p>
                <p style={{ fontSize: '12px', fontWeight: 500, color: 'var(--ink-muted)' }}>
                  9:00 pm, if nothing is logged
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={reminderOn}
              aria-label="Toggle daily reminder"
              onClick={handleToggleReminder}
              style={{
                width: '52px',
                height: '32px',
                borderRadius: '999px',
                backgroundColor: reminderOn ? '#3A4EFB' : '#C9CCDF',
                padding: '3px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: reminderOn ? 'flex-end' : 'flex-start',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: '#FFFFFF',
                }}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportAll}
            style={{
              width: '100%',
              minHeight: '60px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: isStandalone ? 'none' : '1px solid var(--border-divider)',
              textAlign: 'left',
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-badge-icon)',
                  backgroundColor: '#ECECF2',
                  color: '#4A4C66',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Download size={17} strokeWidth={2} />
              </span>
              <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                Export expenses
              </span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--ink-muted)' }}>
                CSV
              </span>
              <ChevronRight size={16} color="#8587A3" />
            </span>
          </button>

          {!isStandalone && (
            <button
              type="button"
              onClick={handleInstallApp}
              style={{
                width: '100%',
                minHeight: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-badge-icon)',
                    backgroundColor: '#252943',
                    color: '#E3FF3B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Smartphone size={17} strokeWidth={2} />
                </span>
                <div>
                  <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
                    Install mobile app
                  </p>
                  <p style={{ fontSize: '12px', fontWeight: 500, color: 'var(--ink-muted)' }}>
                    {canPromptNative
                      ? 'Add directly to home screen'
                      : 'Android & iOS home screen'}
                  </p>
                </div>
              </span>
              <ChevronRight size={16} color="#8587A3" />
            </button>
          )}
        </div>
      </div>

      {/* Log Out Pill CTA */}
      <button
        type="button"
        onClick={handleLogout}
        style={{
          marginTop: 'auto',
          width: '100%',
          height: '52px',
          borderRadius: '999px',
          border: '1.5px solid var(--danger-border)',
          backgroundColor: 'rgba(255, 255, 255, 0.35)',
          color: 'var(--danger-text)',
          fontSize: '15px',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        <LogOut size={17} strokeWidth={2.2} />
        <span>Log out</span>
      </button>
    </div>
  );
};
