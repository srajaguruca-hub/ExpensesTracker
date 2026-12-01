import { formatDisplayDate, formatINR } from '../utils/expenses';

const CATEGORY_CLASS = {
  Food: 'badge--food',
  Travel: 'badge--travel',
  Shopping: 'badge--shopping',
  Bills: 'badge--bills',
  Entertainment: 'badge--entertainment',
  Other: 'badge--other',
};

export default function ExpenseList({ expenses, todayDate, onRequestDelete }) {
  return (
    <section className="card expense-list-card" aria-labelledby="todays-expenses-heading">
      <div className="section-header section-header--split">
        <div>
          <h2 id="todays-expenses-heading" className="section-title">
            Today&apos;s Expenses
          </h2>
          <p className="section-subtitle">{formatDisplayDate(todayDate)}</p>
        </div>
        {expenses.length > 0 && (
          <span className="count-pill">
            {expenses.length} {expenses.length === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state__icon" aria-hidden="true">
            ₹
          </div>
          <h3 className="empty-state__title">No expenses recorded for today</h3>
          <p className="empty-state__text">
            Add your first expense above to start tracking today&apos;s spending.
          </p>
        </div>
      ) : (
        <ul className="expense-list">
          {expenses.map((expense) => (
            <li key={expense.id} className="expense-item">
              <div className="expense-item__main">
                <span
                  className={`category-badge ${
                    CATEGORY_CLASS[expense.category] || 'badge--other'
                  }`}
                >
                  {expense.category}
                </span>
                <span className="expense-item__date">
                  {formatDisplayDate(expense.date)}
                </span>
              </div>

              <div className="expense-item__right">
                <span className="expense-item__amount">
                  {formatINR(expense.amount)}
                </span>
                <button
                  type="button"
                  className="btn btn-danger-ghost"
                  onClick={() => onRequestDelete(expense)}
                  aria-label={`Delete ${expense.category} expense of ${formatINR(
                    expense.amount
                  )}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
