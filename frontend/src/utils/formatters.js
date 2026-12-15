export const CATEGORY_COLORS = {
  Food: '#FF9500',
  Housing: '#0071E3',
  Transport: '#5AC8FA',
  Shopping: '#AF52DE',
  Entertainment: '#FF2D55',
  Utilities: '#5856D6',
  Health: '#34C759',
  Education: '#00C7BE',
  Travel: '#FF6B22',
  Salary: '#34C759',
  Freelance: '#30B0C7',
  Investments: '#0071E3',
  Gift: '#AF52DE',
  Other: '#8E8E93',
};

export const EXPENSE_CATEGORIES = [
  'Food',
  'Housing',
  'Transport',
  'Shopping',
  'Entertainment',
  'Utilities',
  'Health',
  'Education',
  'Travel',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Gift',
  'Other',
];

export const PAYMENT_METHODS = ['Card', 'Cash', 'Bank Transfer', 'UPI', 'Other'];

export function formatCurrency(amount, currency = '$') {
  const num = Number(amount) || 0;
  const sign = num < 0 ? '-' : '';
  return `${sign}${currency}${Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatShortDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function exportMonthlyCSV(transactions, periodLabel) {
  const headers = ['Date', 'Type', 'Category', 'Description', 'Payment Method', 'Amount'];
  const rows = transactions.map((t) => [
    new Date(t.date).toISOString().slice(0, 10),
    t.type,
    t.category,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    t.paymentMethod || 'Card',
    t.amount.toFixed(2),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `finance-report-${periodLabel.toLowerCase().replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
