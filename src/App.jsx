import { useEffect, useMemo, useState } from 'react';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import ExpenseForm from './components/ExpenseForm';
import ExpenseList from './components/ExpenseList';
import SummaryCards from './components/SummaryCards';
import {
  createExpenseId,
  getTodayDateString,
  loadExpenses,
  saveExpenses,
  sumExpenses,
} from './utils/expenses';

export default function App() {
  const [expenses, setExpenses] = useState(() => loadExpenses());
  const [todayDate, setTodayDate] = useState(() => getTodayDateString());
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  useEffect(() => {
    function syncDate() {
      const current = getTodayDateString();
      setTodayDate((prev) => (prev === current ? prev : current));
    }

    window.addEventListener('focus', syncDate);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      window.removeEventListener('focus', syncDate);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  const currentMonthPrefix = todayDate.slice(0, 7);

  const currentMonthLabel = useMemo(() => {
    const [year, month] = todayDate.split('-').map(Number);
    return new Intl.DateTimeFormat('en-IN', {
      month: 'long',
      year: 'numeric',
    }).format(new Date(year, month - 1, 1));
  }, [todayDate]);

  const todaysExpenses = useMemo(
    () => expenses.filter((expense) => expense.date === todayDate),
    [expenses, todayDate]
  );

  const monthlyExpenses = useMemo(
    () => expenses.filter((expense) => expense.date.startsWith(currentMonthPrefix)),
    [expenses, currentMonthPrefix]
  );

  const todayTotal = useMemo(() => sumExpenses(todaysExpenses), [todaysExpenses]);
  const monthlyTotal = useMemo(
    () => sumExpenses(monthlyExpenses),
    [monthlyExpenses]
  );

  function handleAddExpense({ amount, category, date }) {
    const newExpense = {
      id: createExpenseId(),
      amount,
      category,
      date,
      createdAt: Date.now(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  }

  function handleConfirmDelete(id) {
    setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    setExpenseToDelete(null);
  }

  return (
    <div className="app-shell">
      <main className="dashboard">
        <header className="app-header">
          <div className="app-header__badge" aria-hidden="true">
            ₹
          </div>
          <div>
            <h1 className="app-title">Expenses Tracker</h1>
            <p className="app-subtitle">Manage your daily spending.</p>
          </div>
        </header>

        <SummaryCards
          todayTotal={todayTotal}
          monthlyTotal={monthlyTotal}
          todayCount={todaysExpenses.length}
          currentMonthLabel={currentMonthLabel}
        />

        <ExpenseForm onAddExpense={handleAddExpense} />

        <ExpenseList
          expenses={todaysExpenses}
          todayDate={todayDate}
          onRequestDelete={setExpenseToDelete}
        />
      </main>

      <ConfirmDeleteModal
        expense={expenseToDelete}
        onConfirm={handleConfirmDelete}
        onCancel={() => setExpenseToDelete(null)}
      />
    </div>
  );
}
