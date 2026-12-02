import React, { useMemo, useState } from 'react';
import {
  format,
  getDaysInMonth,
  startOfWeek,
  addDays,
  isSameDay,
  getMonth,
} from 'date-fns';
import { formatNumberINR } from '../lib/formatters';

const PERIOD_LABELS = {
  Today: 'Spent today',
  'This week': 'Spent this week',
  'This month': 'Spent this month',
  'This year': 'Spent this year',
};

export const SummaryCard = ({
  totalExpenses = 0,
  period = 'This month',
  expenses = [],
}) => {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const stripData = useMemo(() => {
    const now = new Date();

    if (period === 'This month') {
      const totalDays = getDaysInMonth(now);
      const todayDate = now.getDate();
      const monthPrefix = format(now, 'MMM');

      const buckets = Array.from({ length: totalDays }, (_, idx) => {
        const dayNum = idx + 1;
        const targetDate = new Date(now.getFullYear(), now.getMonth(), dayNum);
        const sum = expenses.reduce((acc, tx) => {
          const txDate = new Date(tx.date);
          return isSameDay(txDate, targetDate) ? acc + (parseFloat(tx.amount) || 0) : acc;
        }, 0);
        return {
          label: `${dayNum} ${monthPrefix}`,
          value: sum,
          isCurrent: dayNum === todayDate,
          isFuture: dayNum > todayDate,
        };
      });

      return {
        buckets,
        leftLabel: `1 ${monthPrefix}`,
        centerLabel: `Day ${todayDate} of ${totalDays}`,
        rightLabel: `${totalDays} ${monthPrefix}`,
      };
    }

    if (period === 'This week') {
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const buckets = Array.from({ length: 7 }, (_, idx) => {
        const dayDate = addDays(weekStart, idx);
        const sum = expenses.reduce((acc, tx) => {
          return isSameDay(new Date(tx.date), dayDate)
            ? acc + (parseFloat(tx.amount) || 0)
            : acc;
        }, 0);
        return {
          label: format(dayDate, 'EEE, d MMM'),
          value: sum,
          isCurrent: isSameDay(dayDate, now),
          isFuture: dayDate > now && !isSameDay(dayDate, now),
        };
      });

      return {
        buckets,
        leftLabel: 'Mon',
        centerLabel: format(now, 'EEE, d MMM'),
        rightLabel: 'Sun',
      };
    }

    if (period === 'This year') {
      const currentMonth = getMonth(now);
      const buckets = Array.from({ length: 12 }, (_, monthIdx) => {
        const sum = expenses.reduce((acc, tx) => {
          const d = new Date(tx.date);
          return d.getFullYear() === now.getFullYear() && d.getMonth() === monthIdx
            ? acc + (parseFloat(tx.amount) || 0)
            : acc;
        }, 0);
        return {
          label: format(new Date(now.getFullYear(), monthIdx, 1), 'MMM yyyy'),
          value: sum,
          isCurrent: monthIdx === currentMonth,
          isFuture: monthIdx > currentMonth,
        };
      });

      return {
        buckets,
        leftLabel: 'Jan',
        centerLabel: `${now.getFullYear()}`,
        rightLabel: 'Dec',
      };
    }

    // Today: 12 two-hour buckets
    const currentBucket = Math.floor(now.getHours() / 2);
    const buckets = Array.from({ length: 12 }, (_, idx) => {
      const startH = idx * 2;
      const sum = expenses.reduce((acc, tx) => {
        const d = new Date(tx.date);
        if (!isSameDay(d, now)) return acc;
        return Math.floor(d.getHours() / 2) === idx ? acc + (parseFloat(tx.amount) || 0) : acc;
      }, 0);
      const hourLabel = `${String(startH).padStart(2, '0')}:00`;
      return {
        label: hourLabel,
        value: sum,
        isCurrent: idx === currentBucket,
        isFuture: idx > currentBucket,
      };
    });

    return {
      buckets,
      leftLabel: '12 am',
      centerLabel: format(now, 'd MMM'),
      rightLabel: '11 pm',
    };
  }, [expenses, period]);

  const maxBucket = Math.max(1, ...stripData.buckets.map((b) => b.value));
  const activeBucket = hoveredIdx !== null ? stripData.buckets[hoveredIdx] : null;
  const formattedTotal = formatNumberINR(totalExpenses);
  const heroFontSize = formattedTotal.length > 7 ? '38px' : '44px';

  return (
    <section
      style={{
        position: 'relative',
        borderRadius: 'var(--radius-hero)',
        padding: '22px 22px 20px',
        background:
          'radial-gradient(120% 95% at 100% 0%, #33A4FA 0%, rgba(51, 164, 250, 0) 62%), #3A4EFB',
        boxShadow: 'var(--shadow-hero)',
        color: '#FFFFFF',
        overflow: 'hidden',
      }}
      aria-label="Spending summary"
    >
      {/* Subtle ambient light orb inside card */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-36px',
          right: '-24px',
          width: '140px',
          height: '140px',
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          opacity: 0.14,
          filter: 'blur(30px)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '6px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <p
          style={{
            fontSize: '13px',
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.86)',
          }}
        >
          {PERIOD_LABELS[period] || 'Spent this month'}
        </p>

        {activeBucket && (
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              backgroundColor: 'rgba(37, 41, 67, 0.45)',
              color: '#FFFFFF',
              padding: '3px 9px',
              borderRadius: '999px',
              backdropFilter: 'blur(8px)',
            }}
          >
            {activeBucket.label} · ₹{formatNumberINR(activeBucket.value)}
          </span>
        )}
      </div>

      {/* Hero Number */}
      <div
        style={{
          display: 'flex',
          alignItems: 'baseline',
          marginBottom: '18px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-body)',
            fontWeight: 600,
            fontSize: '26px',
            color: '#E3FF3B',
            marginRight: '4px',
            transform: 'translateY(-10px)',
            display: 'inline-block',
          }}
        >
          ₹
        </span>
        <span
          className="font-display-expanded"
          style={{
            fontSize: heroFontSize,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
          }}
        >
          {formattedTotal}
        </span>
      </div>

      {/* Daily/Period Bar Strip Chart */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '3px',
          height: '36px',
          marginBottom: '10px',
          position: 'relative',
          zIndex: 1,
        }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {stripData.buckets.map((bucket, idx) => {
          const hasSpend = bucket.value > 0;
          const heightPx = hasSpend
            ? Math.max(8, Math.round((bucket.value / maxBucket) * 34))
            : 4;

          let bg = 'rgba(255, 255, 255, 0.30)';
          if (bucket.isCurrent) {
            bg = '#FFFFFF';
          } else if (hasSpend) {
            bg = '#E3FF3B';
          } else if (!bucket.isFuture) {
            bg = 'rgba(255, 255, 255, 0.38)';
          }

          return (
            <button
              key={idx}
              type="button"
              aria-label={`${bucket.label}: ₹${formatNumberINR(bucket.value)}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx(hoveredIdx === idx ? null : idx)}
              style={{
                flex: 1,
                height: '36px',
                display: 'flex',
                alignItems: 'flex-end',
                padding: 0,
                background: 'transparent',
              }}
            >
              <span
                style={{
                  width: '100%',
                  height: `${heightPx}px`,
                  borderRadius: '3px',
                  backgroundColor: bg,
                  boxShadow: bucket.isCurrent
                    ? '0 0 0 2px #3A4EFB, 0 0 0 3.5px #FFFFFF'
                    : 'none',
                  transition: 'height 0.25s ease, background-color 0.2s ease',
                }}
              />
            </button>
          );
        })}
      </div>

      {/* Footer Date Labels */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
          fontWeight: 500,
          color: 'rgba(255, 255, 255, 0.78)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <span>{stripData.leftLabel}</span>
        <span>{stripData.centerLabel}</span>
        <span>{stripData.rightLabel}</span>
      </div>
    </section>
  );
};
