import React from 'react';
import { Smartphone, Share, X } from 'lucide-react';

export const InstallCard = ({
  isIOS,
  canPromptNative,
  onInstall,
  onDismiss,
}) => {
  return (
    <section
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-card)',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
      }}
      aria-label="Install Expense Flow mobile app"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '13px',
            backgroundColor: '#252943',
            color: '#E3FF3B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {isIOS && !canPromptNative ? (
            <Share size={18} strokeWidth={2.2} />
          ) : (
            <Smartphone size={18} strokeWidth={2.2} />
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: 'var(--ink-primary)',
            }}
          >
            Add to Home Screen
          </p>
          <p
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--ink-muted)',
              marginTop: '2px',
            }}
          >
            {canPromptNative
              ? 'Use full-screen like a native app'
              : 'Tap Share, then Add to Home Screen'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        {canPromptNative && (
          <button
            type="button"
            onClick={onInstall}
            style={{
              height: '34px',
              padding: '0 14px',
              borderRadius: '999px',
              backgroundColor: '#E3FF3B',
              color: '#252943',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            Install
          </button>
        )}
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss install tip"
          style={{
            width: '30px',
            height: '30px',
            borderRadius: '999px',
            color: 'var(--ink-placeholder)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X size={16} />
        </button>
      </div>
    </section>
  );
};
