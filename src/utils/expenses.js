export const STORAGE_KEY = 'expenses_tracker_records_v1';

export const CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Entertainment',
  'Other',
];

/**
 * Return today's date as YYYY-MM-DD in the user's local timezone.
 */
export function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validate whether a string is a real YYYY-MM-DD calendar date.
 */
export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

/**
 * Format a numeric amount in Indian Rupees (₹).
 */
export function formatINR(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.round(safeAmount * 100) % 100 !== 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

/**
 * Format a YYYY-MM-DD date string into a readable local date (e.g. "1 Dec 2026").
 */
export function formatDisplayDate(dateString) {
  if (!isValidDateString(dateString)) {
    return dateString;
  }
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Validate raw form inputs and return field-level errors plus normalized values.
 */
export function validateExpenseInput({ amount, category, date }) {
  const errors = {};
  const trimmedAmount = String(amount ?? '').trim();
  const parsedAmount = Number(trimmedAmount);

  if (!trimmedAmount) {
    errors.amount = 'Please enter an amount.';
  } else if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    errors.amount = 'Amount must be greater than ₹0.';
  } else if (parsedAmount > 100000000) {
    errors.amount = 'Amount is too large.';
  }

  if (typeof category !== 'string' || !category.trim() || category.trim().length > 40) {
    errors.category = 'Please select a valid category.';
  }

  if (!date) {
    errors.date = 'Please choose a date.';
  } else if (!isValidDateString(date)) {
    errors.date = 'Please enter a valid date.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalizedAmount: Math.round(parsedAmount * 100) / 100,
  };
}

function isValidExpenseRecord(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    CATEGORIES.includes(item.category) &&
    isValidDateString(item.date)
  );
}

/**
 * Load persisted expenses safely from localStorage.
 */
export function loadExpenses() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidExpenseRecord);
  } catch {
    return [];
  }
}

/**
 * Save expenses safely to localStorage.
 */
export function saveExpenses(expenses) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Ignore storage quota / private mode failures gracefully.
  }
}

/**
 * Sum amounts safely to 2 decimal places.
 */
export function sumExpenses(expenses) {
  const totalPaise = expenses.reduce(
    (acc, item) => acc + Math.round(item.amount * 100),
    0
  );
  return totalPaise / 100;
}

/**
 * Generate a unique ID for a new expense record.
 */
export function createExpenseId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
