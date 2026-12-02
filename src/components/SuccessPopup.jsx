import React from 'react';
import { Check } from 'lucide-react';
import { resolveCategory } from '../lib/categories';
import { formatNumberINR } from '../lib/formatters';

export const SuccessPopup = ({
  isOpen,
  amount,
  category,
  onAddMore,
  onHome,
}) => {
  if (!isOpen) return null;
  const resolved = resolveCategory(category);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(37, 41, 67, 0.45)',
        backdropFilter: 'blur(6px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        className="ef-card"
        style={{
          width: '100%',
          maxWidth: '340px',
          borderRadius: '28px',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '18px',
            backgroundColor: '#E3FF3B',
            color: '#252943',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 14px',
          }}
        >
          <Check size={28} strokeWidth={2.8} />
        </div>

        <h3
          className="font-display-expanded"
          style={{
            fontSize: '22px',
            fontWeight: 800,
            color: 'var(--ink-primary)',
            marginBottom: '6px',
          }}
        >
          Saved ₹{formatNumberINR(amount)}
        </h3>
        <p
          style={{
            fontSize: '14px',
            fontWeight: 500,
            color: 'var(--ink-muted)',
            marginBottom: '20px',
          }}
        >
          Added to {resolved.name} for today.
        </p>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="button"
            onClick={onAddMore}
            style={{
              flex: 1,
              height: '48px',
              borderRadius: '999px',
              backgroundColor: '#DEE0ED',
              color: '#252943',
              fontSize: '14px',
              fontWeight: 700,
            }}
          >
            Add another
          </button>
          <button
            type="button"
            onClick={onHome}
            style={{
              flex: 1,
              height: '48px',
              borderRadius: '999px',
              backgroundColor: '#E3FF3B',
              color: '#252943',
              fontSize: '14px',
              fontWeight: 700,
            }}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
