import React, { useState, useMemo, useEffect } from 'react';
import { Home, SlidersHorizontal, Check, WifiOff } from 'lucide-react';
import { format, isToday } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../hooks/useExpenses';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { formatNumberINR, getTimeGreeting } from '../lib/formatters';
import { TimeFilter } from '../components/TimeFilter';
import { SummaryCard } from '../components/SummaryCard';
import { TransactionList } from '../components/TransactionList';
import { ExpenseForm } from '../components/ExpenseForm';
import { AllExpenses } from '../components/AllExpenses';
import { Stats } from '../components/Stats';
import { AskAI } from '../components/AskAI';
import { InstallCard } from '../components/InstallCard';
import { Profile } from './Profile';
import { NavBar } from '../components/NavBar';

const getInitialTab = () => {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  if (params.get('action') === 'add') return 'add';
  if (params.get('tab') === 'insights') return 'insights';
  return 'home';
};

export const Dashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState(getInitialTab);
  const [homePeriod, setHomePeriod] = useState('This month');
  const [allExpensesCategory, setAllExpensesCategory] = useState('all');
  const [toast, setToast] = useState(null);

  const {
    isOnline,
    isIOS,
    canPromptNative,
    showBanner,
    promptInstall,
    dismissInstall,
  } = usePWAInstall();

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const { expenses, loading, refetch, getTotal } = useExpenses({
    type: 'preset',
    value: homePeriod,
  });

  // Fetch current month for Today's list even if user switches Home pill
  const {
    expenses: monthExpenses,
    refetch: refetchMonth,
  } = useExpenses({
    type: 'preset',
    value: 'This month',
  });

  const totalPeriodSpend = getTotal();

  const todayExpenses = useMemo(
    () => monthExpenses.filter((tx) => isToday(new Date(tx.date))),
    [monthExpenses]
  );

  const todayTotal = useMemo(
    () =>
      todayExpenses.reduce(
        (sum, tx) => sum + (parseFloat(tx.amount) || 0),
        0
      ),
    [todayExpenses]
  );

  const showToast = (message) => {
    setToast({ message });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, 3200);
  };

  const now = new Date();
  const greetingText = `${getTimeGreeting(now)} · ${format(now, 'EEE, d MMM')}`;
  const householdName = user?.house_name || user?.name || 'My Household';

  const showBottomNav = activeTab !== 'add' && activeTab !== 'profile';

  return (
    <div className="ef-shell-outer">
      <div className="ef-shell">
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {!isOnline && (
            <div
              role="status"
              style={{
                backgroundColor: '#252943',
                color: '#E3FF3B',
                fontSize: '12px',
                fontWeight: 600,
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <WifiOff size={14} />
              <span>Offline mode · showing cached expenses</span>
            </div>
          )}

          {activeTab === 'home' && (
            <div className="ef-screen ef-view-enter">
              {/* Top Header */}
              <header className="ef-topbar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: 'var(--radius-icon-btn)',
                      backgroundColor: 'var(--peacock-tint)',
                      color: 'var(--peacock-blue)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Home size={20} strokeWidth={2.1} />
                  </div>
                  <div>
                    <p
                      style={{
                        fontSize: '12px',
                        fontWeight: 500,
                        color: 'var(--ink-muted)',
                        lineHeight: 1.2,
                      }}
                    >
                      {greetingText}
                    </p>
                    <h1
                      style={{
                        fontSize: '17px',
                        fontWeight: 700,
                        color: 'var(--ink-primary)',
                        marginTop: '2px',
                      }}
                    >
                      {householdName}
                    </h1>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className="ef-icon-btn"
                  aria-label="Household settings"
                >
                  <SlidersHorizontal size={19} strokeWidth={2.1} />
                </button>
              </header>

              {/* Segmented Period Tabs */}
              <TimeFilter activeFilter={homePeriod} onChange={setHomePeriod} />

              {/* Hero Peacock Spend Card */}
              <SummaryCard
                totalExpenses={totalPeriodSpend}
                period={homePeriod}
                expenses={expenses}
              />

              {showBanner && (
                <InstallCard
                  isIOS={isIOS}
                  canPromptNative={canPromptNative}
                  onInstall={promptInstall}
                  onDismiss={dismissInstall}
                />
              )}

              {/* Today's Expenses White Card */}
              <section className="ef-card" style={{ padding: '18px 18px 8px' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: '6px',
                  }}
                >
                  <h2
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: 'var(--ink-primary)',
                    }}
                  >
                    Today ·{' '}
                    <span className="font-display-semi">
                      ₹{formatNumberINR(todayTotal)}
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setAllExpensesCategory('all');
                      setActiveTab('transactions');
                    }}
                    style={{
                      fontSize: '13px',
                      fontWeight: 600,
                      color: 'var(--peacock-blue)',
                    }}
                  >
                    See all
                  </button>
                </div>

                {loading && todayExpenses.length === 0 ? (
                  <p
                    style={{
                      fontSize: '13px',
                      color: 'var(--ink-muted)',
                      padding: '14px 0',
                    }}
                  >
                    Loading expenses...
                  </p>
                ) : (
                  <TransactionList
                    transactions={todayExpenses}
                    limit={5}
                    emptyMessage="Nothing logged today yet. Tap + below to add one."
                  />
                )}
              </section>
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="ef-view-enter">
              <AllExpenses
                initialCategory={allExpensesCategory}
                onBack={() => setActiveTab('home')}
              />
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="ef-view-enter">
              <Stats
                onSelectCategory={(catId) => {
                  setAllExpensesCategory(catId);
                  setActiveTab('transactions');
                }}
              />
            </div>
          )}

          {activeTab === 'ask-ai' && (
            <div className="ef-view-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <AskAI />
            </div>
          )}

          {activeTab === 'add' && (
            <div className="ef-view-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <ExpenseForm
                onCancel={() => setActiveTab('home')}
                onSuccess={async (saved) => {
                  await refetch();
                  await refetchMonth();
                  setActiveTab('home');
                  showToast(`Saved ₹${formatNumberINR(saved.amount)}`);
                }}
              />
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="ef-view-enter" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Profile onBack={() => setActiveTab('home')} />
            </div>
          )}
        </main>

        {/* Quick Confirmation Toast */}
        {toast && (
          <div
            role="status"
            style={{
              position: 'fixed',
              bottom: showBottomNav
                ? 'calc(98px + env(safe-area-inset-bottom, 0px))'
                : 'calc(24px + env(safe-area-inset-bottom, 0px))',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: '#252943',
              color: '#FFFFFF',
              borderRadius: '999px',
              padding: '10px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              boxShadow: '0 10px 25px rgba(37, 41, 67, 0.25)',
              zIndex: 120,
              maxWidth: 'calc(100% - 40px)',
            }}
          >
            <span
              style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: '#E3FF3B',
                color: '#252943',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Check size={12} strokeWidth={3} />
            </span>
            <span style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {toast.message}
            </span>
          </div>
        )}

        {showBottomNav && (
          <NavBar activeTab={activeTab} onTabChange={setActiveTab} />
        )}
      </div>
    </div>
  );
};
