import { useState } from 'react';
import {
  CATEGORIES,
  formatDisplayDate,
  getTodayDateString,
  validateExpenseInput,
} from '../utils/expenses';

export default function ExpenseForm({ onAddExpense }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [date, setDate] = useState(() => getTodayDateString());
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');

  function handleAmountChange(event) {
    setAmount(event.target.value);
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }));
    }
    if (feedback) setFeedback('');
  }

  function handleCategoryChange(event) {
    setCategory(event.target.value);
    setCustomCategory('');
    if (errors.category) {
      setErrors((prev) => ({ ...prev, category: undefined }));
    }
    if (feedback) setFeedback('');
  }

  function handleDateChange(event) {
    setDate(event.target.value);
    if (errors.date) {
      setErrors((prev) => ({ ...prev, date: undefined }));
    }
    if (feedback) setFeedback('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    const finalCategory = category === 'Other' ? customCategory.trim() : category;
    const validation = validateExpenseInput({ amount, category: finalCategory, date });

    if (!validation.isValid) {
      setErrors(validation.errors);
      setFeedback('');
      return;
    }

    onAddExpense({
      amount: validation.normalizedAmount,
      category: finalCategory,
      date,
    });

    const today = getTodayDateString();
    setAmount('');
    setCategory(CATEGORIES[0]);
    setCustomCategory('');
    setDate(today);
    setErrors({});
    setFeedback(
      date === today
        ? 'Expense added to today.'
        : `Expense saved for ${formatDisplayDate(date)}.`
    );
  }

  return (
    <section className="card add-expense-card" aria-labelledby="add-expense-heading">
      <div className="section-header">
        <h2 id="add-expense-heading" className="section-title">
          Add Expense
        </h2>
      </div>

      <form className="expense-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="expense-amount" className="form-label">
              Amount (₹)
            </label>
            <div className={`input-prefix-wrap ${errors.amount ? 'has-error' : ''}`}>
              <span className="input-prefix" aria-hidden="true">
                ₹
              </span>
              <input
                id="expense-amount"
                name="amount"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={handleAmountChange}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'amount-error' : undefined}
                className="form-input form-input--amount"
              />
            </div>
            {errors.amount && (
              <p id="amount-error" className="field-error" role="alert">
                {errors.amount}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="expense-category" className="form-label">
              Category
            </label>
            <select
              id="expense-category"
              name="category"
              value={category}
              onChange={handleCategoryChange}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? 'category-error' : undefined}
              className={`form-input form-select ${errors.category ? 'has-error' : ''}`}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {category === 'Other' && (
              <input
                type="text"
                name="customCategory"
                placeholder="Enter your category (e.g. Medical, Petrol)"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                maxLength={40}
                required
                className="form-input"
                aria-label="Custom category"
              />
            )}
            {errors.category && (
              <p id="category-error" className="field-error" role="alert">
                {errors.category}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="expense-date" className="form-label">
              Date
            </label>
            <input
              id="expense-date"
              name="date"
              type="date"
              value={date}
              onChange={handleDateChange}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
              className={`form-input ${errors.date ? 'has-error' : ''}`}
            />
            {errors.date && (
              <p id="date-error" className="field-error" role="alert">
                {errors.date}
              </p>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Add Expense
          </button>
          {feedback && (
            <p className="form-feedback" role="status" aria-live="polite">
              {feedback}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
