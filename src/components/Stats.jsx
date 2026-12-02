import React, { useState, useEffect, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Sparkles,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  subMonths,
  addMonths,
  getDaysInMonth,
  getDay,
  isSameMonth,
} from 'date-fns';
import { useExpenses } from '../hooks/useExpenses';
import { CATEGORIES, resolveCategory } from '../lib/categories';
import { formatNumberINR } from '../lib/formatters';
import { exportToCSV } from '../lib/exportUtils';

const WEEKDAYS = [
  { label: 'M', weekend: false },
  { label: 'T', weekend: false },
  { label: 'W', weekend: false },
  { label: 'T', weekend: false },
  { label: 'F', weekend: false },
  { label: 'S', weekend: true },
  { label: 'S', weekend: true },
];

const getHeatStyle = (amount) => {
  if (!amount || amount <= 0) {
    return { bg: '#F4F5FA', color: '#8587A3' };
  }
  if (amount < 300) {
    return { bg: '#EEF0FF', color: '#252943' };
  }
  if (amount < 800) {
    return { bg: '#B9D9FD', color: '#252943' };
  }
  if (amount < 1500) {
    return { bg: '#33A4FA', color: '#FFFFFF' };
  }
  return { bg: '#3A4EFB', color: '#FFFFFF' };
};

export const Stats = ({ onSelectCategory }) => {
  const [selectedMonthDate, setSelectedMonthDate] = useState(() => startOfMonth(new Date()));
  const [selectedDay, setSelectedDay] = useState(null);
  const [prevMonthTotal, setPrevMonthTotal] = useState(null);

  const { expenses, loading, fetchRangeExpenses } = useExpenses({
    type: 'month',
    value: selectedMonthDate.toISOString(),
  });

  useEffect(() => {
    let active = true;
    const prevDate = subMonths(selectedMonthDate, 1);
    fetchRangeExpenses(startOfMonth(prevDate), endOfMonth(prevDate)).then((prevRows) => {
      if (!active) return;
      const sum = prevRows.reduce((acc, r) => acc + (parseFloat(r.amount) || 0), 0);
      setPrevMonthTotal(sum);
    });
    return () => {
      active = false;
    };
  }, [selectedMonthDate, fetchRangeExpenses]);

  const monthStats = useMemo(() => {
    const daysInMonth = getDaysInMonth(selectedMonthDate);
    const dailyTotals = Array.from({ length: daysInMonth }, () => 0);
    const categoryTotals = new Map();
    const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];

    let total = 0;

    expenses.forEach((tx) => {
      const amt = parseFloat(tx.amount) || 0;
      const d = new Date(tx.date);
      if (Number.isNaN(d.getTime())) return;

      total += amt;
      const dayIdx = d.getDate() - 1;
      if (dayIdx >= 0 && dayIdx < daysInMonth) {
        dailyTotals[dayIdx] += amt;
      }
      weekdayTotals[d.getDay()] += amt;

      const cat = resolveCategory(tx.category);
      categoryTotals.set(cat.id, (categoryTotals.get(cat.id) || 0) + amt);
    });

    let biggestDayNum = 1;
    let biggestDayAmt = 0;
    dailyTotals.forEach((val, idx) => {
      if (val > biggestDayAmt) {
        biggestDayAmt = val;
        biggestDayNum = idx + 1;
      }
    });

    const activeDaysCount = isSameMonth(selectedMonthDate, new Date())
      ? Math.max(1, new Date().getDate())
      : daysInMonth;
    const dailyAverage = total / activeDaysCount;

    const breakdown = CATEGORIES.map((cat) => {
      const value = categoryTotals.get(cat.id) || 0;
      return {
        ...cat,
        value,
        pct: total > 0 ? Math.round((value / total) * 100) : 0,
      };
    })
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);

    // Calendar Monday-start offset (Mon=0 ... Sun=6)
    const firstWeekdaySun0 = getDay(startOfMonth(selectedMonthDate));
    const leadingBlanks = (firstWeekdaySun0 + 6) % 7;

    // Heaviest weekday for AI insight
    const weekdayNames = [
      'Sundays',
      'Mondays',
      'Tuesdays',
      'Wednesdays',
      'Thursdays',
      'Fridays',
      'Saturdays',
    ];
    let heaviestWeekdayIdx = 0;
    weekdayTotals.forEach((val, idx) => {
      if (val > weekdayTotals[heaviestWeekdayIdx]) {
        heaviestWeekdayIdx = idx;
      }
    });

    return {
      total,
      daysInMonth,
      dailyTotals,
      dailyAverage,
      biggestDayNum,
      biggestDayAmt,
      breakdown,
      leadingBlanks,
      heaviestWeekday: weekdayNames[heaviestWeekdayIdx],
      activeDaysCount,
    };
  }, [expenses, selectedMonthDate]);

  const defaultSelectedDay =
    monthStats.biggestDayAmt > 0
      ? monthStats.biggestDayNum
      : isSameMonth(selectedMonthDate, new Date())
      ? new Date().getDate()
      : 1;

  const clampedSelectedDay = Math.min(
    selectedDay ?? defaultSelectedDay,
    monthStats.daysInMonth
  );
  const selectedDayDate = new Date(
    selectedMonthDate.getFullYear(),
    selectedMonthDate.getMonth(),
    clampedSelectedDay
  );
  const selectedDayAmount = monthStats.dailyTotals[clampedSelectedDay - 1] || 0;

  const biggestDayDate = new Date(
    selectedMonthDate.getFullYear(),
    selectedMonthDate.getMonth(),
    monthStats.biggestDayNum
  );

  const prevMonthName = format(subMonths(selectedMonthDate, 1), 'MMMM');
  const currentMonthName = format(selectedMonthDate, 'MMMM');

  let comparisonInfo = null;
  if (prevMonthTotal !== null && prevMonthTotal > 0 && monthStats.total > 0) {
    const diffPct = Math.round(
      ((monthStats.total - prevMonthTotal) / prevMonthTotal) * 100
    );
    if (diffPct < 0) {
      comparisonInfo = {
        direction: 'down',
        text: `${Math.abs(diffPct)}% less than ${prevMonthName}`,
      };
    } else if (diffPct > 0) {
      comparisonInfo = {
        direction: 'up',
        text: `${diffPct}% more than ${prevMonthName}`,
      };
    } else {
      comparisonInfo = {
        direction: 'same',
        text: `Same as ${prevMonthName}`,
      };
    }
  }

  const insightCopy = useMemo(() => {
    if (monthStats.total <= 0) {
      return `No expenses logged for ${currentMonthName} yet. Tap the + button below to record your first one.`;
    }
    const top = monthStats.breakdown[0];
    if (!top) return `You spent ₹${formatNumberINR(monthStats.total)} in ${currentMonthName}.`;
    const perDay = Math.round(top.value / monthStats.activeDaysCount);
    return `${top.name} led your spending at ₹${formatNumberINR(
      perDay
    )} a day (${top.pct}% of total). ${monthStats.heaviestWeekday} were your heaviest spending days.`;
  }, [monthStats, currentMonthName]);

  const handleExport = () => {
    if (!expenses.length) return;
    const slug = format(selectedMonthDate, 'yyyy-MM');
    exportToCSV(expenses, `expenses-${slug}.csv`);
  };

  return (
    <div className="ef-screen" style={{ gap: '16px' }}>
      {/* Header */}
      <header className="ef-topbar">
        <h1
          className="font-display-expanded"
          style={{
            fontSize: '24px',
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: 'var(--ink-primary)',
          }}
        >
          Insights
        </h1>

        <button
          type="button"
          className="ef-pill-btn"
          onClick={handleExport}
          disabled={!expenses.length}
          style={{ opacity: expenses.length ? 1 : 0.55 }}
        >
          <Download size={14} strokeWidth={2.2} />
          <span>Export</span>
        </button>
      </header>

      {/* Month Selector Pill */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '999px',
          padding: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <button
          type="button"
          aria-label="Previous month"
          onClick={() => {
            setSelectedDay(null);
            setSelectedMonthDate((d) => startOfMonth(subMonths(d, 1)));
          }}
          style={{
            width: '44px',
            height: '40px',
            borderRadius: '999px',
            backgroundColor: '#DEE0ED',
            color: '#252943',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronLeft size={18} strokeWidth={2.2} />
        </button>

        <span
          style={{
            fontSize: '15px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
          }}
        >
          {format(selectedMonthDate, 'MMMM yyyy')}
        </span>

        <button
          type="button"
          aria-label="Next month"
          onClick={() => {
            setSelectedDay(null);
            setSelectedMonthDate((d) => startOfMonth(addMonths(d, 1)));
          }}
          style={{
            width: '44px',
            height: '40px',
            borderRadius: '999px',
            backgroundColor: '#DEE0ED',
            color: '#252943',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ChevronRight size={18} strokeWidth={2.2} />
        </button>
      </div>

      {/* Monthly Total Hero Summary */}
      <section style={{ padding: '4px 2px' }}>
        <p
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'var(--ink-muted)',
            marginBottom: '6px',
          }}
        >
          Spent in {currentMonthName}
        </p>

        <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '10px' }}>
          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: '26px',
              color: 'var(--peacock-blue)',
              marginRight: '4px',
              transform: 'translateY(-10px)',
            }}
          >
            ₹
          </span>
          <span
            className="font-display-expanded"
            style={{
              fontSize: '50px',
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: '-0.045em',
              color: 'var(--ink-primary)',
            }}
          >
            {loading ? '—' : formatNumberINR(monthStats.total)}
          </span>
        </div>

        {comparisonInfo && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '6px 12px',
              borderRadius: '999px',
              backgroundColor: 'var(--peacock-tint)',
              color: 'var(--peacock-deep)',
              fontSize: '12px',
              fontWeight: 600,
            }}
          >
            {comparisonInfo.direction === 'down' && <ArrowDown size={13} strokeWidth={2.4} />}
            {comparisonInfo.direction === 'up' && <ArrowUp size={13} strokeWidth={2.4} />}
            {comparisonInfo.text}
          </span>
        )}
      </section>

      {/* 2-Column KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '10px',
        }}
      >
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: 'var(--radius-kpi)',
            padding: '14px 16px',
          }}
        >
          <p
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--ink-muted)',
              marginBottom: '6px',
            }}
          >
            Daily average
          </p>
          <p
            className="font-display-expanded"
            style={{
              fontSize: '24px',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: 'var(--ink-primary)',
            }}
          >
            ₹{formatNumberINR(monthStats.dailyAverage)}
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#252943',
            borderRadius: 'var(--radius-kpi)',
            padding: '14px 16px',
          }}
        >
          <p
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--ink-on-dark-muted)',
              marginBottom: '6px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {monthStats.biggestDayAmt > 0
              ? `Biggest day · ${format(biggestDayDate, 'EEE, d MMM')}`
              : 'Biggest day'}
          </p>
          <p
            className="font-display-expanded"
            style={{
              fontSize: '24px',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: '#E3FF3B',
            }}
          >
            ₹{formatNumberINR(monthStats.biggestDayAmt)}
          </p>
        </div>
      </div>

      {/* Day by Day Calendar Heatmap */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-hero)',
          padding: '20px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '4px',
          }}
        >
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--ink-primary)' }}>
            Day by day
          </h2>
          <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--ink-muted)' }}>
            Tap a day
          </span>
        </div>

        <p
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--ink-secondary)',
            marginBottom: '14px',
          }}
        >
          {format(selectedDayDate, 'EEE, d MMM')} · ₹{formatNumberINR(selectedDayAmount)}
        </p>

        {/* Weekday Headers */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '6px',
            marginBottom: '6px',
            textAlign: 'center',
          }}
        >
          {WEEKDAYS.map((wd, idx) => (
            <span
              key={idx}
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: wd.weekend ? 'var(--weekend-red)' : 'var(--ink-subtle)',
              }}
            >
              {wd.label}
            </span>
          ))}
        </div>

        {/* Calendar Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '6px',
            marginBottom: '14px',
          }}
        >
          {Array.from({ length: monthStats.leadingBlanks }).map((_, i) => (
            <div key={`blank-${i}`} />
          ))}

          {monthStats.dailyTotals.map((dayTotal, idx) => {
            const dayNum = idx + 1;
            const heat = getHeatStyle(dayTotal);
            const isSelected = clampedSelectedDay === dayNum;
            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(dayNum)}
                aria-label={`${format(
                  new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth(), dayNum),
                  'd MMMM'
                )}: ₹${formatNumberINR(dayTotal)}`}
                style={{
                  aspectRatio: '1',
                  borderRadius: 'var(--radius-cell)',
                  backgroundColor: heat.bg,
                  color: heat.color,
                  fontSize: '12px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isSelected
                    ? '0 0 0 2px #FFFFFF, 0 0 0 4px #252943'
                    : 'none',
                }}
              >
                {dayNum}
              </button>
            );
          })}
        </div>

        {/* Heatmap Legend */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            fontSize: '11px',
            fontWeight: 500,
            color: 'var(--ink-muted)',
          }}
        >
          <span>Under ₹300</span>
          {['#EEF0FF', '#B9D9FD', '#33A4FA', '#3A4EFB'].map((swatch) => (
            <span
              key={swatch}
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '4px',
                backgroundColor: swatch,
                display: 'inline-block',
              }}
            />
          ))}
          <span>₹1,500+</span>
        </div>
      </section>

      {/* Where it went Card */}
      <section
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: 'var(--radius-hero)',
          padding: '20px',
        }}
      >
        <h2
          style={{
            fontSize: '15px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
            marginBottom: '14px',
          }}
        >
          Where it went
        </h2>

        {monthStats.breakdown.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--ink-muted)' }}>
            No category spending data for {currentMonthName}.
          </p>
        ) : (
          <>
            {/* Segmented Proportional Bar */}
            <div
              style={{
                display: 'flex',
                gap: '3px',
                height: '14px',
                marginBottom: '14px',
              }}
            >
              {monthStats.breakdown.map((item, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === monthStats.breakdown.length - 1;
                return (
                  <div
                    key={item.id}
                    title={`${item.name}: ${item.pct}%`}
                    style={{
                      flex: Math.max(item.value, monthStats.total * 0.03),
                      backgroundColor: item.chartColor,
                      borderTopLeftRadius: isFirst ? '7px' : '3px',
                      borderBottomLeftRadius: isFirst ? '7px' : '3px',
                      borderTopRightRadius: isLast ? '7px' : '3px',
                      borderBottomRightRadius: isLast ? '7px' : '3px',
                    }}
                  />
                );
              })}
            </div>

            {/* Category Breakdown Rows */}
            <div>
              {monthStats.breakdown.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectCategory?.(item.id)}
                  style={{
                    width: '100%',
                    height: '42px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom:
                      idx === monthStats.breakdown.length - 1
                        ? 'none'
                        : '1px solid var(--border-divider-soft)',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        width: '10px',
                        height: '10px',
                        borderRadius: '3px',
                        backgroundColor: item.chartColor,
                        flexShrink: 0,
                      }}
                    />
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 600,
                        color: 'var(--ink-primary)',
                      }}
                    >
                      {item.name}
                    </span>
                  </span>

                  <span style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span
                      style={{
                        fontSize: '12px',
                        fontWeight: 500,
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {item.pct}%
                    </span>
                    <span
                      className="font-display-semi"
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        color: 'var(--ink-primary)',
                        width: '72px',
                        textAlign: 'right',
                      }}
                    >
                      ₹{formatNumberINR(item.value)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Worth Knowing AI Insight Banner */}
      <section
        style={{
          backgroundColor: 'var(--peacock-tint)',
          borderRadius: 'var(--radius-card)',
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-badge-icon)',
            backgroundColor: 'var(--peacock-blue)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Sparkles size={18} strokeWidth={2} />
        </div>
        <div>
          <h3
            style={{
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--peacock-deep)',
              marginBottom: '4px',
            }}
          >
            Worth knowing
          </h3>
          <p
            style={{
              fontSize: '13px',
              fontWeight: 500,
              lineHeight: 1.45,
              color: 'var(--ink-body)',
            }}
          >
            {insightCopy}
          </p>
        </div>
      </section>
    </div>
  );
};
