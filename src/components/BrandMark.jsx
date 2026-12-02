import React from 'react';

export const BrandMark = ({ size = 36 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.333),
        backgroundColor: '#252943',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle cx="12" cy="12" r="9.5" fill="#E3FF3B" />
        <path
          d="M5.5 11.2C7.8 9.2 10.6 9.2 12.8 11.2C14.8 13 17.2 13 19.2 11.4"
          stroke="#252943"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M6.2 15.1C8.3 13.4 10.9 13.4 12.9 15.1C14.7 16.6 16.8 16.6 18.5 15.2"
          stroke="#252943"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
    <span
      style={{
        fontSize: '18px',
        letterSpacing: '-0.02em',
        lineHeight: 1,
        display: 'inline-flex',
        alignItems: 'baseline',
      }}
    >
      <span style={{ fontFamily: 'var(--font-body)', fontWeight: 500, color: '#5B5E78' }}>
        expense
      </span>
      <span
        className="font-display-expanded"
        style={{ fontWeight: 800, color: '#252943' }}
      >
        flow
      </span>
    </span>
  </div>
);

export const AuthAmbientBackground = () => (
  <div
    aria-hidden="true"
    style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: 0,
    }}
  >
    <div
      style={{
        position: 'absolute',
        top: '-90px',
        right: '-90px',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        backgroundColor: '#33A4FA',
        opacity: 0.35,
        filter: 'blur(40px)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: '280px',
        left: '-110px',
        width: '260px',
        height: '260px',
        borderRadius: '50%',
        backgroundColor: '#3A4EFB',
        opacity: 0.12,
        filter: 'blur(50px)',
      }}
    />
  </div>
);
