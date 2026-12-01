import { formatINR } from '../utils/expenses';

export default function SummaryCards({
  todayTotal,
  monthlyTotal,
  todayCount,
  currentMonthLabel,
}) {
  return (
    <section className="summary-grid" aria-label="Spending summary">
      <article className="summary-card summary-card--today">
        <div className="summary-card__header">
          <span className="summary-card__label">Today&apos;s Total</span>
          <span className="summary-card__meta">
            {todayCount === 1 ? '1 entry' : `${todayCount} entries`}
          </span>
        </div>
        <p className="summary-card__amount" data-testid="today-total">
          {formatINR(todayTotal)}
        </p>
      </article>

      <article className="summary-card summary-card--month">
        <div className="summary-card__header">
          <span className="summary-card__label">Monthly Total</span>
          <span className="summary-card__meta">{currentMonthLabel}</span>
        </div>
        <p className="summary-card__amount" data-testid="monthly-total">
          {formatINR(monthlyTotal)}
        </p>
      </article>
    </section>
  );
}
