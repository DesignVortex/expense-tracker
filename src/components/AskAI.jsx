import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { format, startOfMonth, endOfMonth, subMonths, isSameMonth } from 'date-fns';
import { useExpenses } from '../hooks/useExpenses';
import { resolveCategory } from '../lib/categories';
import { formatNumberINR } from '../lib/formatters';

const SUGGESTED_PROMPTS = [
  'Where did I spend most this month?',
  'What is my daily average?',
  'Show my biggest expenses',
  'Compare this month vs last month',
];

const buildAnswer = (question, allExpenses) => {
  const q = question.toLowerCase();
  const now = new Date();
  const prevMonthDate = subMonths(now, 1);

  const thisMonthExpenses = allExpenses.filter((tx) =>
    isSameMonth(new Date(tx.date), now)
  );
  const prevMonthExpenses = allExpenses.filter((tx) =>
    isSameMonth(new Date(tx.date), prevMonthDate)
  );

  const sumExpenses = (list) =>
    list.reduce((acc, tx) => acc + (parseFloat(tx.amount) || 0), 0);

  if (allExpenses.length === 0) {
    return {
      headline: 'No expenses logged yet',
      body: 'Once you add a few household expenses, ask me about top categories, daily averages, or monthly comparisons.',
    };
  }

  // Category-specific check
  const matchedCat = allExpenses.find((tx) => {
    const cat = resolveCategory(tx.category);
    return (
      q.includes(cat.name.toLowerCase()) ||
      q.includes(cat.shortName.toLowerCase())
    );
  });

  if (matchedCat) {
    const targetCat = resolveCategory(matchedCat.category);
    const catThisMonth = thisMonthExpenses.filter(
      (tx) => resolveCategory(tx.category).id === targetCat.id
    );
    const totalCatMonth = sumExpenses(catThisMonth);
    const totalCatAll = sumExpenses(
      allExpenses.filter((tx) => resolveCategory(tx.category).id === targetCat.id)
    );
    return {
      headline: `${targetCat.name}: ₹${formatNumberINR(totalCatMonth)} this month`,
      body: `You logged ${catThisMonth.length} ${targetCat.name} expense${
        catThisMonth.length === 1 ? '' : 's'
      } in ${format(now, 'MMMM')}, and ₹${formatNumberINR(totalCatAll)} across all recorded history.`,
    };
  }

  if (q.includes('compar') || q.includes('last month') || q.includes('previous')) {
    const currTotal = sumExpenses(thisMonthExpenses);
    const prevTotal = sumExpenses(prevMonthExpenses);
    if (prevTotal === 0) {
      return {
        headline: `₹${formatNumberINR(currTotal)} spent in ${format(now, 'MMMM')}`,
        body: `There were no recorded expenses in ${format(prevMonthDate, 'MMMM')} to compare against yet.`,
      };
    }
    const diff = currTotal - prevTotal;
    const pct = Math.round((Math.abs(diff) / prevTotal) * 100);
    return {
      headline:
        diff <= 0
          ? `${pct}% less than ${format(prevMonthDate, 'MMMM')}`
          : `${pct}% more than ${format(prevMonthDate, 'MMMM')}`,
      body: `${format(now, 'MMMM')}: ₹${formatNumberINR(currTotal)} vs ${format(
        prevMonthDate,
        'MMMM'
      )}: ₹${formatNumberINR(prevTotal)}.`,
    };
  }

  if (q.includes('average') || q.includes('daily')) {
    const currTotal = sumExpenses(thisMonthExpenses);
    const avg = currTotal / Math.max(1, now.getDate());
    return {
      headline: `₹${formatNumberINR(avg)} per day`,
      body: `Across ${now.getDate()} days of ${format(
        now,
        'MMMM'
      )}, you have spent ₹${formatNumberINR(currTotal)} across ${
        thisMonthExpenses.length
      } transactions.`,
    };
  }

  if (q.includes('biggest') || q.includes('top') || q.includes('largest') || q.includes('high')) {
    const source = thisMonthExpenses.length ? thisMonthExpenses : allExpenses;
    const sorted = [...source].sort(
      (a, b) => (parseFloat(b.amount) || 0) - (parseFloat(a.amount) || 0)
    );
    const topItems = sorted.slice(0, 3);
    const lines = topItems
      .map((tx) => {
        const cat = resolveCategory(tx.category);
        return `${tx.description?.trim() || cat.name} (₹${formatNumberINR(tx.amount)})`;
      })
      .join(', ');
    return {
      headline: `Top spend: ₹${formatNumberINR(topItems[0]?.amount || 0)}`,
      body: `Your highest expenses ${
        thisMonthExpenses.length ? 'this month' : 'overall'
      } are ${lines}.`,
    };
  }

  // Default: top category breakdown
  const source = thisMonthExpenses.length ? thisMonthExpenses : allExpenses;
  const total = sumExpenses(source);
  const byCat = new Map();
  source.forEach((tx) => {
    const cat = resolveCategory(tx.category);
    byCat.set(cat.id, {
      name: cat.name,
      total: (byCat.get(cat.id)?.total || 0) + (parseFloat(tx.amount) || 0),
    });
  });
  const topCat = Array.from(byCat.values()).sort((a, b) => b.total - a.total)[0];
  const pct = total > 0 && topCat ? Math.round((topCat.total / total) * 100) : 0;

  return {
    headline: topCat
      ? `${topCat.name} is #1 at ₹${formatNumberINR(topCat.total)}`
      : `Total spent: ₹${formatNumberINR(total)}`,
    body: topCat
      ? `${topCat.name} makes up ${pct}% of your ₹${formatNumberINR(total)} spending ${
          thisMonthExpenses.length ? `in ${format(now, 'MMMM')}` : 'recorded'
        }.`
      : 'Keep logging expenses to unlock deeper patterns.',
  };
};

export const AskAI = () => {
  const { fetchAllExpenses } = useExpenses();
  const [allExpenses, setAllExpenses] = useState([]);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      headline: 'Ask anything about your household spending',
      body: 'Tap a quick question below or type your own — answers are calculated directly from your live Expense Flow data.',
    },
  ]);

  useEffect(() => {
    let active = true;
    fetchAllExpenses().then((rows) => {
      if (active) setAllExpenses(rows);
    });
    return () => {
      active = false;
    };
  }, [fetchAllExpenses]);

  const monthSummary = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const items = allExpenses.filter((tx) => {
      const d = new Date(tx.date);
      return d >= monthStart && d <= monthEnd;
    });
    const total = items.reduce((acc, tx) => acc + (parseFloat(tx.amount) || 0), 0);
    return { count: items.length, total };
  }, [allExpenses]);

  const handleAsk = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const answer = buildAnswer(trimmed, allExpenses);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', body: trimmed },
      { id: `a-${Date.now() + 1}`, role: 'assistant', ...answer },
    ]);
    setQuestion('');
  };

  return (
    <div className="ef-screen" style={{ gap: '16px' }}>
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
          Ask AI
        </h1>

        <span
          style={{
            padding: '6px 12px',
            borderRadius: '999px',
            backgroundColor: 'var(--peacock-tint)',
            color: 'var(--peacock-deep)',
            fontSize: '12px',
            fontWeight: 700,
          }}
        >
          {monthSummary.count} this month
        </span>
      </header>

      {/* Suggestion Chips */}
      <div
        className="ef-hide-scrollbar"
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          margin: '0 -24px',
          padding: '2px 24px',
        }}
      >
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleAsk(prompt)}
            style={{
              height: '34px',
              padding: '0 14px',
              borderRadius: '999px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #CDD0E2',
              color: '#252943',
              fontSize: '12px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {messages.map((msg) =>
          msg.role === 'user' ? (
            <div
              key={msg.id}
              style={{
                alignSelf: 'flex-end',
                maxWidth: '84%',
                backgroundColor: '#252943',
                color: '#FFFFFF',
                borderRadius: '20px 20px 6px 20px',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: 500,
              }}
            >
              {msg.body}
            </div>
          ) : (
            <div
              key={msg.id}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '24px',
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '11px',
                  backgroundColor: '#3A4EFB',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Sparkles size={16} strokeWidth={2.2} />
              </div>
              <div>
                {msg.headline && (
                  <p
                    className="font-display-semi"
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: 'var(--ink-primary)',
                      marginBottom: '4px',
                    }}
                  >
                    {msg.headline}
                  </p>
                )}
                <p
                  style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    lineHeight: 1.45,
                    color: 'var(--ink-body)',
                  }}
                >
                  {msg.body}
                </p>
              </div>
            </div>
          )
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAsk(question);
        }}
        style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'center',
          marginTop: 'auto',
        }}
      >
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about milk, groceries, averages..."
          className="ef-input"
          style={{ borderRadius: '999px' }}
        />
        <button
          type="submit"
          aria-label="Send question"
          disabled={!question.trim()}
          style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            backgroundColor: question.trim() ? '#E3FF3B' : '#C9CCDF',
            color: '#252943',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Send size={18} strokeWidth={2.2} />
        </button>
      </form>
    </div>
  );
};
