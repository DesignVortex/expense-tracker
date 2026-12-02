import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfYear,
  endOfYear,
  startOfDay,
  endOfDay,
} from 'date-fns';

const getRangeFromFilter = (filter = { type: 'preset', value: 'This month' }) => {
  const now = new Date();
  let start;
  let end;

  if (filter.type === 'month') {
    const date = new Date(filter.value);
    start = startOfMonth(date);
    end = endOfMonth(date);
  } else if (filter.type === 'specific_date') {
    const date = new Date(filter.value);
    start = startOfDay(date);
    end = endOfDay(date);
  } else if (filter.type === 'date_range') {
    start = startOfDay(new Date(filter.value.start));
    end = endOfDay(new Date(filter.value.end));
  } else if (filter.type === 'preset') {
    switch (filter.value) {
      case 'Today':
        start = startOfDay(now);
        end = endOfDay(now);
        break;
      case 'This week':
        start = startOfWeek(now, { weekStartsOn: 1 });
        end = endOfWeek(now, { weekStartsOn: 1 });
        break;
      case 'This month':
        start = startOfMonth(now);
        end = endOfMonth(now);
        break;
      case 'This year':
        start = startOfYear(now);
        end = endOfYear(now);
        break;
      default:
        start = startOfMonth(now);
        end = endOfMonth(now);
    }
  } else {
    start = startOfMonth(now);
    end = endOfMonth(now);
  }

  return { start, end };
};

const readCachedExpenses = (cacheKey) => {
  try {
    const raw = localStorage.getItem(cacheKey);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCachedExpenses = (cacheKey, rows) => {
  try {
    localStorage.setItem(cacheKey, JSON.stringify(rows));
  } catch {
    // Ignore quota errors
  }
};

export const useExpenses = (filter = { type: 'preset', value: 'This month' }) => {
  const { user } = useAuth();
  const filterKey = JSON.stringify(filter);
  const cacheKey = user?.id ? `ef_cache_${user.id}_${filterKey}` : null;

  const [expenses, setExpenses] = useState(() =>
    cacheKey ? readCachedExpenses(cacheKey) || [] : []
  );
  const [loading, setLoading] = useState(() =>
    cacheKey ? !readCachedExpenses(cacheKey) : true
  );

  const fetchExpenses = useCallback(async () => {
    if (!user?.id) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    const key = `ef_cache_${user.id}_${filterKey}`;
    const cached = readCachedExpenses(key);
    if (cached) {
      setExpenses(cached);
    }

    try {
      if (!cached) setLoading(true);
      const parsedFilter = JSON.parse(filterKey);
      const { start, end } = getRangeFromFilter(parsedFilter);

      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', start.toISOString())
        .lte('date', end.toISOString())
        .order('date', { ascending: false });

      if (error) throw error;
      const rows = data || [];
      setExpenses(rows);
      writeCachedExpenses(key, rows);
    } catch (error) {
      console.error('Error fetching expenses:', error.message);
    } finally {
      setLoading(false);
    }
  }, [filterKey, user?.id]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const fetchRangeExpenses = useCallback(
    async (startDate, endDate) => {
      if (!user?.id) return [];
      const key = `ef_range_${user.id}_${startDate.toISOString().slice(0, 10)}`;
      try {
        const { data, error } = await supabase
          .from('expenses')
          .select('*')
          .eq('user_id', user.id)
          .gte('date', startDate.toISOString())
          .lte('date', endDate.toISOString())
          .order('date', { ascending: false });

        if (error) throw error;
        const rows = data || [];
        writeCachedExpenses(key, rows);
        return rows;
      } catch (error) {
        console.error('Error fetching range expenses:', error.message);
        return readCachedExpenses(key) || [];
      }
    },
    [user?.id]
  );

  const fetchAllExpenses = useCallback(async () => {
    if (!user?.id) return [];
    const key = `ef_all_${user.id}`;
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('user_id', user.id)
        .order('date', { ascending: false });

      if (error) throw error;
      const rows = data || [];
      writeCachedExpenses(key, rows);
      return rows;
    } catch (error) {
      console.error('Error fetching all expenses:', error.message);
      return readCachedExpenses(key) || [];
    }
  }, [user?.id]);

  const addExpense = async (expense) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return {
        success: false,
        error: 'You are offline. Reconnect to save new expenses.',
      };
    }

    try {
      const newExpense = {
        amount: parseFloat(expense.amount),
        description: expense.description || '',
        category: expense.category,
        date: expense.date ? new Date(expense.date).toISOString() : new Date().toISOString(),
        user_id: user.id,
      };

      const { data, error } = await supabase
        .from('expenses')
        .insert([newExpense])
        .select();

      if (error) throw error;

      if (data) {
        await fetchExpenses();
        return { success: true, data: data[0] };
      }
      return { success: false, error: 'Failed to save expense' };
    } catch (error) {
      console.error('Error adding expense:', error);
      return {
        success: false,
        error:
          error.code === '42501' || error.message?.includes('row-level security')
            ? 'DB Permission Error. Run: alter table expenses disable row level security;'
            : error.message || 'Error saving expense',
      };
    }
  };

  const deleteExpense = async (id) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return {
        success: false,
        error: 'You are offline. Reconnect to delete expenses.',
      };
    }

    try {
      const { error } = await supabase.from('expenses').delete().eq('id', id);
      if (error) throw error;
      setExpenses((prev) => {
        const next = prev.filter((exp) => exp.id !== id);
        if (cacheKey) writeCachedExpenses(cacheKey, next);
        return next;
      });
      return { success: true };
    } catch (error) {
      console.error('Error deleting expense:', error.message);
      return { success: false, error: error.message };
    }
  };

  const getTotal = () => {
    return expenses.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  return {
    expenses,
    loading,
    refetch: fetchExpenses,
    fetchRangeExpenses,
    fetchAllExpenses,
    addExpense,
    deleteExpense,
    getTotal,
  };
};
