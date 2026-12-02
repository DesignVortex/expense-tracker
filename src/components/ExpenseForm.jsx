import React, { useState, useEffect, useCallback, useRef } from 'react';
import { X, Calendar, Delete } from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { useExpenses } from '../hooks/useExpenses';
import { CATEGORIES } from '../lib/categories';
import { CategoryIcon } from './CategoryIcon';
import { formatNumberINR } from '../lib/formatters';
import { hapticTap, hapticSuccess } from '../lib/haptics';

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

const formatPillDate = (dateStr) => {
  const parsed = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  if (isToday(parsed)) return `Today, ${format(parsed, 'd MMM')}`;
  if (isYesterday(parsed)) return `Yesterday, ${format(parsed, 'd MMM')}`;
  return format(parsed, 'EEE, d MMM');
};

export const ExpenseForm = ({ onSuccess, onCancel, initialPreset }) => {
  const { addExpense } = useExpenses();
  const [amountStr, setAmountStr] = useState(
    initialPreset?.amount ? String(Math.round(initialPreset.amount)) : ''
  );
  const [categoryId, setCategoryId] = useState(
    initialPreset?.category || CATEGORIES[0].id
  );
  const [note, setNote] = useState(initialPreset?.description || '');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const noteInputRef = useRef(null);
  const dateInputRef = useRef(null);

  const numericAmount = parseInt(amountStr || '0', 10);

  const appendDigits = useCallback((digits) => {
    hapticTap(6);
    setError('');
    setAmountStr((prev) => {
      if (prev === '' && (digits === '0' || digits === '00')) return '';
      const next = prev + digits;
      if (next.length > 7) return prev;
      return next;
    });
  }, []);

  const handleBackspace = useCallback(() => {
    hapticTap(6);
    setError('');
    setAmountStr((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.activeElement === noteInputRef.current) return;
      if (document.activeElement === dateInputRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        appendDigits(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [appendDigits, handleBackspace]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!numericAmount || numericAmount <= 0 || loading) return;

    setLoading(true);
    setError('');

    const now = new Date();
    const chosenDate = new Date(`${date}T${format(now, 'HH:mm:ss')}`);

    const result = await addExpense({
      amount: numericAmount,
      category: categoryId,
      description: note.trim(),
      date: chosenDate.toISOString(),
    });

    setLoading(false);

    if (result?.success) {
      hapticSuccess();
      onSuccess?.({
        amount: numericAmount,
        category: categoryId,
        description: note.trim(),
      });
    } else {
      setError(result?.error || 'Could not save expense.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="ef-screen-full"
      style={{
        minHeight: '100%',
        justifyContent: 'space-between',
        gap: '14px',
      }}
    >
      {/* Top Bar */}
      <header className="ef-topbar">
        <button
          type="button"
          onClick={onCancel}
          className="ef-icon-btn"
          aria-label="Close new expense"
        >
          <X size={20} strokeWidth={2.2} />
        </button>

        <h1
          style={{
            fontSize: '17px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
          }}
        >
          New expense
        </h1>

        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="ef-pill-btn"
            onClick={() => {
              if (dateInputRef.current?.showPicker) {
                dateInputRef.current.showPicker();
              } else {
                dateInputRef.current?.focus();
                dateInputRef.current?.click();
              }
            }}
          >
            <Calendar size={14} strokeWidth={2} />
            <span>{formatPillDate(date)}</span>
          </button>
          <input
            ref={dateInputRef}
            type="date"
            value={date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            aria-label="Select expense date"
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0,
              width: '100%',
              height: '100%',
              cursor: 'pointer',
            }}
          />
        </div>
      </header>

      {/* Amount Display */}
      <div style={{ textAlign: 'center', padding: '6px 0 4px' }}>
        <p
          style={{
            fontSize: '12px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--ink-muted)',
            marginBottom: '6px',
          }}
        >
          AMOUNT
        </p>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-body)',
              fontWeight: 600,
              fontSize: '28px',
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
              fontSize: amountStr.length > 6 ? '44px' : '56px',
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.045em',
              color: amountStr ? 'var(--ink-primary)' : 'var(--ink-placeholder)',
            }}
          >
            {amountStr ? formatNumberINR(numericAmount) : '0'}
          </span>
          <span className="ef-caret" aria-hidden="true" />
        </div>
      </div>

      {/* Category 4x2 Grid */}
      <div>
        <p
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--ink-muted)',
            marginBottom: '8px',
          }}
        >
          Category
        </p>
        <div
          role="radiogroup"
          aria-label="Expense category"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '8px',
          }}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setCategoryId(cat.id)}
                style={{
                  height: '72px',
                  borderRadius: '18px',
                  backgroundColor: isSelected ? '#252943' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#252943',
                  padding: '8px 4px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
              >
                <span
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '10px',
                    backgroundColor: isSelected ? '#E3FF3B' : cat.iconBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <CategoryIcon
                    category={cat}
                    size={16}
                    color={isSelected ? '#252943' : cat.iconFg}
                    strokeWidth={2}
                  />
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    lineHeight: 1.15,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                  }}
                >
                  {cat.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Note Input */}
      <div>
        <label
          htmlFor="expense-note"
          style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--ink-muted)',
            marginBottom: '6px',
          }}
        >
          Note (optional)
        </label>
        <input
          id="expense-note"
          ref={noteInputRef}
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="e.g. 2 litres from the dairy"
          className="ef-input"
        />
      </div>

      {error && (
        <p role="alert" style={{ fontSize: '13px', fontWeight: 600, color: 'var(--danger-text)' }}>
          {error}
        </p>
      )}

      {/* Custom Numeric Keypad */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {KEYPAD_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '8px',
            }}
          >
            {row.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigits(digit)}
                className="font-display-expanded"
                style={{
                  height: '50px',
                  borderRadius: '16px',
                  backgroundColor: 'var(--surface-soft-key)',
                  color: '#252943',
                  fontSize: '20px',
                  fontWeight: 700,
                }}
              >
                {digit}
              </button>
            ))}
          </div>
        ))}

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '8px',
          }}
        >
          <button
            type="button"
            onClick={() => appendDigits('00')}
            className="font-display-expanded"
            style={{
              height: '50px',
              borderRadius: '16px',
              backgroundColor: 'var(--surface-soft-key)',
              color: '#252943',
              fontSize: '18px',
              fontWeight: 700,
            }}
          >
            00
          </button>
          <button
            type="button"
            onClick={() => appendDigits('0')}
            className="font-display-expanded"
            style={{
              height: '50px',
              borderRadius: '16px',
              backgroundColor: 'var(--surface-soft-key)',
              color: '#252943',
              fontSize: '20px',
              fontWeight: 700,
            }}
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            style={{
              height: '50px',
              borderRadius: '16px',
              backgroundColor: 'var(--surface-soft-key)',
              color: '#252943',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Delete size={20} strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Save Expense CTA */}
      <button
        type="submit"
        disabled={numericAmount <= 0 || loading}
        className="ef-cta-haldi"
      >
        {loading
          ? 'Saving...'
          : numericAmount > 0
          ? `Save expense · ₹${formatNumberINR(numericAmount)}`
          : 'Enter amount to save'}
      </button>
    </form>
  );
};
