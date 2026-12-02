import { resolveCategory } from './categories';

export const exportToCSV = (data, filename = 'expense-flow-export.csv') => {
  if (!data || !data.length) {
    return false;
  }

  const headers = ['Date', 'Amount (INR)', 'Category', 'Note'];
  const csvRows = [headers.join(',')];

  data.forEach((row) => {
    const cat = resolveCategory(row.category);
    const note = row.description || row.note || '';
    const dateStr = row.date ? new Date(row.date).toISOString().split('T')[0] : '';
    const values = [
      dateStr,
      row.amount ?? '',
      `"${cat.name.replace(/"/g, '""')}"`,
      `"${String(note).replace(/"/g, '""')}"`,
    ];
    csvRows.push(values.join(','));
  });

  const csvData = csvRows.join('\n');
  const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return true;
};
