import { useEffect, useMemo, useState } from 'react';
import './App.css';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import SummaryCards from './components/SummaryCards';
import V3Features from './components/V3Features';
import V2Features from './components/V2Features';
import {
  createExpenseId,
  getTodayDateString,
  loadExpenses,
  saveExpenses,
  sumExpenses,
} from './utils/expenses';

const navItems = [
  { id: 'home', icon: '⌂', label: 'Home' },
  { id: 'activity', icon: '↕', label: 'Activity' },
  { id: 'analytics', icon: '◷', label: 'Analytics' },
  { id: 'tools', icon: '▦', label: 'More' },
];

const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(value || 0);

export default function App() {
  const [expenses, setExpenses] = useState(() => loadExpenses());
  const [todayDate, setTodayDate] = useState(() => getTodayDateString());
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [tab, setTab] = useState('home');

  useEffect(() => saveExpenses(expenses), [expenses]);

  useEffect(() => {
    const syncDate = () => setTodayDate(getTodayDateString());
    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  const monthPrefix = todayDate.slice(0, 7);
  const monthLabel = useMemo(() => {
    const [year, month] = todayDate.split('-').map(Number);
    return new Intl.DateTimeFormat('en-IN', {
      month: 'long', year: 'numeric',
    }).format(new Date(year, month - 1, 1));
  }, [todayDate]);

  const todaysExpenses = useMemo(
    () => expenses.filter((item) => item.date === todayDate),
    [expenses, todayDate]
  );
  const monthlyExpenses = useMemo(
    () => expenses.filter((item) => item.date?.startsWith(monthPrefix)),
    [expenses, monthPrefix]
  );
  const todayTotal = useMemo(() => sumExpenses(todaysExpenses), [todaysExpenses]);
  const monthlyTotal = useMemo(() => sumExpenses(monthlyExpenses), [monthlyExpenses]);
  const totalSpent = useMemo(() => sumExpenses(expenses), [expenses]);
  const recentExpenses = expenses.slice(0, 5);

  function handleAddExpense({ amount, category, date }) {
    setExpenses((prev) => [{
      id: createExpenseId(),
      amount,
      category,
      date,
      createdAt: Date.now(),
    }, ...prev]);
  }

  function handleConfirmDelete(id) {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
    setExpenseToDelete(null);
  }

  return (
    <div className="mc-app">
      <main className="mc-main">
        <header className="mc-header">
          <div className="mc-brand">
            <div className="mc-brand-icon">₹</div>
            <div>
              <p className="mc-eyebrow">PERSONAL FINANCE</p>
              <h1>Money <span>Command Center</span></h1>
            </div>
          </div>
          <div className="mc-date">{monthLabel}</div>
        </header>

        <section className="mc-welcome">
          <div>
            <p className="mc-eyebrow">YOUR FINANCIAL OVERVIEW</p>
            <h2>Take control of<br />your <span>money.</span></h2>
            <p className="mc-muted">Every rupee. One clear picture.</p>
          </div>
          <div className="mc-orb">₹</div>
        </section>

        <section className="mc-total-card">
          <div className="mc-total-top">
            <span>Total expenses tracked</span>
            <span className="mc-live-dot">● LIVE</span>
          </div>
          <div className="mc-total-value">{money(totalSpent)}</div>
          <div className="mc-total-bottom">
            <span>{expenses.length} transactions recorded</span>
            <span>This month: {money(monthlyTotal)}</span>
          </div>
          <div className="mc-progress"><span style={{
            width: `${totalSpent ? Math.min(100, (monthlyTotal / totalSpent) * 100) : 0}%`
          }} /></div>
        </section>

        <section className="mc-stats">
          <div className="mc-stat">
            <span className="mc-stat-icon green">↗</span>
            <span className="mc-stat-label">Today</span>
            <strong>{money(todayTotal)}</strong>
            <small>{todaysExpenses.length} transactions</small>
          </div>
          <div className="mc-stat">
            <span className="mc-stat-icon silver">▤</span>
            <span className="mc-stat-label">This month</span>
            <strong>{money(monthlyTotal)}</strong>
            <small>{monthlyExpenses.length} transactions</small>
          </div>
        </section>

        <div className="mc-section-heading">
          <div>
            <p className="mc-eyebrow">WORKSPACE</p>
            <h2>{navItems.find((item) => item.id === tab)?.label}</h2>
          </div>
          <span className="mc-section-mark">✦</span>
        </div>

        {tab === 'home' && (
          <>
            <SummaryCards
              todayTotal={todayTotal}
              monthlyTotal={monthlyTotal}
              todayCount={todaysExpenses.length}
              currentMonthLabel={monthLabel}
            />
            <section className="mc-panel">
              <div className="mc-panel-heading">
                <div><p className="mc-eyebrow">QUICK ACTION</p><h3>Add expense</h3></div>
                <span className="mc-plus">＋</span>
              </div>
              <ExpenseForm onAddExpense={handleAddExpense} />
            </section>
            <section className="mc-panel">
              <div className="mc-panel-heading">
                <div><p className="mc-eyebrow">LATEST RECORDS</p><h3>Recent activity</h3></div>
                <button className="mc-text-button" onClick={() => setTab('activity')}>View all →</button>
              </div>
              <ExpenseList
                expenses={recentExpenses}
                todayDate={todayDate}
                onRequestDelete={setExpenseToDelete}
              />
            </section>
          </>
        )}

        {tab === 'activity' && (
          <section className="mc-panel">
            <div className="mc-panel-heading">
              <div><p className="mc-eyebrow">TRANSACTION HISTORY</p><h3>All activity</h3></div>
              <span className="mc-count">{expenses.length} total</span>
            </div>
            <ExpenseList
              expenses={expenses}
              todayDate={todayDate}
              onRequestDelete={setExpenseToDelete}
            />
          </section>
        )}

        {tab === 'analytics' && (
          <section className="mc-panel mc-feature-panel">
            <p className="mc-eyebrow">INSIGHTS & PLANNING</p>
            <h3>Your financial insights</h3>
            <p className="mc-muted">Explore budgets, search, reports, recurring expenses and spending insights.</p>
            <V2Features expenses={expenses} setExpenses={setExpenses} />
          </section>
        )}

        {tab === 'tools' && (
          <section className="mc-panel mc-feature-panel">
            <p className="mc-eyebrow">YOUR FINANCE TOOLKIT</p>
            <h3>Manage everything</h3>
            <V3Features expenses={expenses} />
          </section>
        )}
      </main>

      <nav className="mc-bottom-nav" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`mc-nav-item ${tab === item.id ? 'active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            <span className="mc-nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <ConfirmDeleteModal
        expense={expenseToDelete}
        onConfirm={handleConfirmDelete}
        onCancel={() => setExpenseToDelete(null)}
      />
    </div>
  );
}
