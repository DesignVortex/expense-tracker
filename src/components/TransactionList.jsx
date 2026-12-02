import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { resolveCategory } from '../lib/categories';
import { CategoryIcon } from './CategoryIcon';
import { formatNumberINR } from '../lib/formatters';

export const TransactionRow = ({ tx, isLast, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  const category = resolveCategory(tx.category);
  const title = tx.description?.trim() || category.name;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '12px 0',
        borderBottom: isLast ? 'none' : '1px solid var(--border-divider)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
        <div
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '13px',
            backgroundColor: category.iconBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <CategoryIcon category={category} size={18} strokeWidth={2} />
        </div>

        <div style={{ minWidth: 0 }}>
          <p
            style={{
              fontSize: '15px',
              fontWeight: 600,
              color: 'var(--ink-primary)',
              lineHeight: 1.25,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {title}
          </p>
          <p
            style={{
              fontSize: '12px',
              fontWeight: 500,
              color: 'var(--ink-muted)',
              marginTop: '2px',
            }}
          >
            {category.name}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <span
          className="font-display-semi"
          style={{
            fontSize: '16px',
            fontWeight: 700,
            color: 'var(--ink-primary)',
          }}
        >
          ₹{formatNumberINR(tx.amount)}
        </span>

        {onDelete && (
          confirming ? (
            <button
              type="button"
              onClick={() => onDelete(tx.id)}
              aria-label={`Confirm delete ${title}`}
              style={{
                fontSize: '11px',
                fontWeight: 700,
                padding: '4px 8px',
                borderRadius: '999px',
                backgroundColor: '#FBE1EA',
                color: '#B0284F',
              }}
            >
              Delete
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              onBlur={() => setTimeout(() => setConfirming(false), 180)}
              aria-label={`Delete ${title}`}
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '9px',
                color: 'var(--ink-placeholder)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Trash2 size={14} strokeWidth={2} />
            </button>
          )
        )}
      </div>
    </div>
  );
};

export const TransactionList = ({
  transactions = [],
  limit,
  emptyMessage = 'No expenses logged yet.',
  onDelete,
}) => {
  const list = limit ? transactions.slice(0, limit) : transactions;

  if (list.length === 0) {
    return (
      <p
        style={{
          fontSize: '13px',
          fontWeight: 500,
          color: 'var(--ink-muted)',
          padding: '16px 0 8px',
          textAlign: 'center',
        }}
      >
        {emptyMessage}
      </p>
    );
  }

  return (
    <div>
      {list.map((tx, idx) => (
        <TransactionRow
          key={tx.id}
          tx={tx}
          isLast={idx === list.length - 1}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};
