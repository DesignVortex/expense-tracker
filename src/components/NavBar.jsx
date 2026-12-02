import React from 'react';
import { Home, Plus, PieChart, Sparkles } from 'lucide-react';
import { hapticTap } from '../lib/haptics';

export const NavBar = ({ activeTab, onTabChange }) => {
  const isHomeActive = activeTab === 'home' || activeTab === 'transactions';
  const isInsightsActive = activeTab === 'insights';
  const isAskActive = activeTab === 'ask-ai';

  const handleSelect = (tab) => {
    hapticTap(tab === 'add' ? 12 : 6);
    onTabChange(tab);
  };

  return (
    <nav
      aria-label="Primary navigation"
      style={{
        position: 'fixed',
        bottom: 'calc(18px + env(safe-area-inset-bottom, 0px))',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'calc(100% - 40px)',
        maxWidth: '390px',
        height: '68px',
        borderRadius: '34px',
        backgroundColor: 'var(--surface-nav-glass)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.9)',
        boxShadow: 'var(--shadow-nav)',
        padding: '0 16px',
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr 1fr',
        alignItems: 'center',
        gap: '6px',
        zIndex: 100,
      }}
    >
      <button
        type="button"
        onClick={() => handleSelect('home')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3px',
          color: isHomeActive ? '#252943' : '#545772',
          height: '100%',
        }}
      >
        <Home size={20} strokeWidth={isHomeActive ? 2.4 : 1.9} />
        <span style={{ fontSize: '11px', fontWeight: isHomeActive ? 700 : 500 }}>
          Home
        </span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('add')}
        aria-label="Add expense"
        style={{
          width: '52px',
          height: '52px',
          borderRadius: '50%',
          backgroundColor: '#E3FF3B',
          color: '#252943',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-fab)',
          margin: '0 6px',
        }}
      >
        <Plus size={24} strokeWidth={2.6} />
      </button>

      <button
        type="button"
        onClick={() => handleSelect('insights')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3px',
          color: isInsightsActive ? '#252943' : '#545772',
          height: '100%',
        }}
      >
        <PieChart size={20} strokeWidth={isInsightsActive ? 2.4 : 1.9} />
        <span style={{ fontSize: '11px', fontWeight: isInsightsActive ? 700 : 500 }}>
          Insights
        </span>
      </button>

      <button
        type="button"
        onClick={() => handleSelect('ask-ai')}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3px',
          color: isAskActive ? '#252943' : '#545772',
          height: '100%',
        }}
      >
        <Sparkles size={20} strokeWidth={isAskActive ? 2.4 : 1.9} />
        <span style={{ fontSize: '11px', fontWeight: isAskActive ? 700 : 500 }}>
          Ask AI
        </span>
      </button>
    </nav>
  );
};
