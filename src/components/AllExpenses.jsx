import React, { useState, useMemo } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { useExpenses } from '../hooks/useExpenses';
import { CATEGORIES, resolveCategory } from '../lib/categories';
import { formatNumberINR } from '../lib/formatters';
import { TimeFilter } from './TimeFilter';
import { TransactionRow } from './TransactionList';

const formatDayHeading = (dateKey) => {
  const dateObj = new Date(`${dateKey}T12:00:00`);
  if (isToday(dateObj)) return `Today · ${format(dateObj, 'EEE, d MMM')}`;
  if (isYesterday(dateObj)) return `Yesterday · ${format(dateObj, 'EEE, d MMM')}`;
  return format(dateObj, 'EEEE · d MMM');
};

export const AllExpenses = ({
  onBack,
  initialCategory = 'all',
}) => {
  const [period, setPeriod] = useState('This month');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { expenses, loading, deleteExpense } = useExpenses({
    type: 'preset',
    value: period,
  });

  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return expenses.filter((tx) => {
      const cat = resolveCategory(tx.category);
      const matchesCategory =
        selectedCategory === 'all' || cat.id === selectedCategory;
      if (!matchesCategory) return false;

      if (!query) return true;
      const note = (tx.description || '').toLowerCase();
      const catName = cat.name.toLowerCase();
      const amt = String(tx.amount || '');
      return note.includes(query) || catName.includes(query) || amt.includes(query);
    });
  }, [expenses, selectedCategory, searchQuery]);

  const totalFiltered = useMemo(
    () =>
      filteredExpenses.reduce(
        (sum, tx) => sum + (parseFloat(tx.amount) || 0),
        0
      ),
    [filteredExpenses]
  );

  const groupedByDay = useMemo(() => {
    const groups = new Map();
    filteredExpenses.forEach((tx) => {
      const d = new Date(tx.date);
      const key = format(d, 'yyyy-MM-dd');
      if (!groups.has(key)) {
        groups.set(key, {
          key,
          label: formatDayHeading(key),
          items: [],
          total: 0,
        });
      }
      const grp = groups.get(key);
      grp.items.push(tx);
      grp.total += parseFloat(tx.amount) || 0;
    });
    return Array.from(groups.values());
  }, [filteredExpenses]);

  const summaryScope = useMemo(() => {
    if (period === 'Today') return 'today';
    if (period === 'This week') return 'this week';
    if (period === 'This year') return `in ${new Date().getFullYear()}`;
    return `in ${format(new Date(), 'MMMM')}`;
  }, [period]);

  return (
    <div className="ef-screen" style={{ gap: '16px' }}>
      {/* Top Bar */}
      <header className="ef-topbar">
        <button
          type="button"
          onClick={onBack}
          className="ef-icon-btn"
          aria-label="Back to home"
        >
          <ArrowLeft size={20} strokeWidth={2.2} />
        </button>

        <h1
          className="font-display-expanded"
          style={{
            fontSize: '22px',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--ink-primary)',
          }}
        >
          All expenses
        </h1>

        <button
          type="button"
          onClick={() => {
            setSearchOpen((prev) => !prev);
            if (searchOpen) setSearchQuery('');
          }}
          className="ef-icon-btn"
          aria-label={searchOpen ? 'Close search' : 'Search expenses'}
          style={{
            backgroundColor: searchOpen ? '#252943' : '#FFFFFF',
            color: searchOpen ? '#FFFFFF' : '#252943',
          }}
        >
          {searchOpen ? <X size={19} /> : <Search size={19} strokeWidth={2.1} />}
        </button>
      </header>

      {/* Expandable Search Input */}
      {searchOpen && (
        <div style={{ position: 'relative' }}>
          <Search
            size={17}
            color="#8587A3"
            style={{
              position: 'absolute',
              left: '16px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search note, category, or amount..."
            className="ef-input"
            autoFocus
            style={{ paddingLeft: '44px', borderRadius: '999px' }}
          />
        </div>
      )}

      {/* Period Filter Tabs */}
      <TimeFilter activeFilter={period} onChange={setPeriod} />

      {/* Category Filter Chips */}
      <div
        className="ef-hide-scrollbar"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          margin: '0 -24px',
          padding: '2px 24px',
        }}
        role="tablist"
        aria-label="Filter by category"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          style={{
            height: '34px',
            padding: '0 14px',
            borderRadius: '999px',
            fontSize: '13px',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            backgroundColor: selectedCategory === 'all' ? '#E3FF3B' : 'transparent',
            color: selectedCategory === 'all' ? '#252943' : '#3A3C55',
            border:
              selectedCategory === 'all'
                ? '1.5px solid #252943'
                : '1.5px solid #CDD0E2',
          }}
        >
          All
        </button>
        {CATEGORIES.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              style={{
                height: '34px',
                padding: '0 14px',
                borderRadius: '999px',
                fontSize: '13px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                backgroundColor: isActive ? '#E3FF3B' : 'transparent',
                color: isActive ? '#252943' : '#3A3C55',
                border: isActive
                  ? '1.5px solid #252943'
                  : '1.5px solid #CDD0E2',
              }}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Summary Line */}
      <p
        style={{
          fontSize: '13px',
          fontWeight: 600,
          color: 'var(--ink-muted)',
        }}
      >
        {loading
          ? 'Loading expenses...'
          : `${filteredExpenses.length} ${
              filteredExpenses.length === 1 ? 'expense' : 'expenses'
            } ${summaryScope} · ₹${formatNumberINR(totalFiltered)}`}
      </p>

      {/* Grouped Day Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {!loading && groupedByDay.length === 0 ? (
          <div className="ef-card" style={{ textAlign: 'center', padding: '28px 18px' }}>
            <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink-primary)' }}>
              No expenses match this filter
            </p>
            <p style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px' }}>
              Try another period, category, or clear your search.
            </p>
          </div>
        ) : (
          groupedByDay.map((group) => (
            <section
              key={group.key}
              className="ef-card"
              style={{ padding: '16px 18px 8px' }}
            >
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
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'var(--ink-primary)',
                  }}
                >
                  {group.label}
                </h2>
                <span
                  className="font-display-semi"
                  style={{
                    fontSize: '14px',
                    fontWeight: 700,
                    color: 'var(--ink-muted)',
                  }}
                >
                  ₹{formatNumberINR(group.total)}
                </span>
              </div>

              <div>
                {group.items.map((tx, idx) => (
                  <TransactionRow
                    key={tx.id}
                    tx={tx}
                    isLast={idx === group.items.length - 1}
                    onDelete={deleteExpense}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};
