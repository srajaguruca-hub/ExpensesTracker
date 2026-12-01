import './V3Features.css';
import React, { useEffect, useMemo, useState } from 'react';

const KEY = 'expenses_tracker_v3_data';
const today = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
const money = n => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const initial = {
  income: [], savings: [], wallets: ['Cash', 'Bank', 'UPI'],
  goals: [], bills: [], pin: '', locked: false
};
const read = () => {
  try { return { ...initial, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { return initial; }
};

export default function V3Features({ expenses = [] }) {
  const [data, setData] = useState(read);
  const [tab, setTab] = useState('Overview');
  const [amount, setAmount] = useState('');
  const [title, setTitle] = useState('');
  const [wallet, setWallet] = useState('Cash');
  const [date, setDate] = useState(today());
  const [goal, setGoal] = useState('');
  const [target, setTarget] = useState('');
  const [billDate, setBillDate] = useState(today());
  const [pin, setPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [month, setMonth] = useState(today().slice(0, 7));
  const [calendarDate, setCalendarDate] = useState(today());
  const [newWallet, setNewWallet] = useState('');

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(data));
  }, [data]);

  const update = (key, value) => setData(d => ({ ...d, [key]: value }));
  const expenseRows = Array.isArray(expenses) ? expenses : [];
  const incomeTotal = data.income.reduce((s, x) => s + Number(x.amount || 0), 0);
  const expenseTotal = expenseRows.reduce((s, x) => s + Number(x.amount || 0), 0);
  const savingsTotal = data.savings.reduce((s, x) => s + Number(x.amount || 0), 0);
  const year = today().slice(0, 4);
  const yearlyIncome = data.income.filter(x => x.date?.startsWith(year)).reduce((s, x) => s + Number(x.amount || 0), 0);
  const yearlyExpense = expenseRows.filter(x => x.date?.startsWith(year)).reduce((s, x) => s + Number(x.amount || 0), 0);
  const monthlyIncome = data.income.filter(x => x.date?.startsWith(month)).reduce((s, x) => s + Number(x.amount || 0), 0);
  const monthlyExpense = expenseRows.filter(x => x.date?.startsWith(month)).reduce((s, x) => s + Number(x.amount || 0), 0);
  const selectedExpenses = expenseRows.filter(x => x.date === calendarDate);
  const selectedIncome = data.income.filter(x => x.date === calendarDate);
  const dueBills = data.bills.filter(x => x.status !== 'Paid').sort((a,b) => a.date.localeCompare(b.date));

  const addIncome = () => {
    if (!(Number(amount) > 0) || !title.trim()) return alert('Enter income name and valid amount');
    update('income', [{ id: Date.now(), title: title.trim(), amount: Number(amount), date, wallet }, ...data.income]);
    setAmount(''); setTitle('');
  };
  const addGoal = () => {
    if (!goal.trim() || !(Number(target) > 0)) return alert('Enter goal name and target');
    update('goals', [...data.goals, { id: Date.now(), name: goal.trim(), target: Number(target), saved: 0 }]);
    setGoal(''); setTarget('');
  };
  const addBill = () => {
    if (!title.trim() || !(Number(amount) > 0)) return alert('Enter bill name and amount');
    update('bills', [...data.bills, { id: Date.now(), name: title.trim(), amount: Number(amount), date: billDate, status: 'Due' }]);
    setTitle(''); setAmount('');
  };
  const addSaving = (g) => {
    const n = Number(prompt('Enter amount to save'));
    if (!(n > 0)) return;
    update('goals', data.goals.map(x => x.id === g.id ? { ...x, saved: x.saved + n } : x));
    update('savings', [...data.savings, { id: Date.now(), amount: n, date: today(), goal: g.name }]);
  };
  const remove = (key, id) => {
    if (confirm('Delete this item?')) update(key, data[key].filter(x => x.id !== id));
  };
  const exportData = () => {
    const blob = new Blob([JSON.stringify({ ...data, expenses: expenseRows }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'expenses-tracker-v3-backup.json'; a.click();
    URL.revokeObjectURL(a.href);
  };

  if (data.locked) return <div className="v3-lock">
    <div className="v3-panel v3-unlock">
      <div className="v3-logo">₹</div><h2>Expenses Tracker Locked</h2>
      <p>Your money dashboard is protected on this device.</p>
      <input type="password" inputMode="numeric" placeholder="Enter PIN" value={pin} onChange={e => setPin(e.target.value)} />
      <button onClick={() => { if (pin === data.pin) { update('locked', false); setPin(''); } else alert('Incorrect PIN'); }}>Unlock</button>
    </div>
  </div>;

  return <section className="v3-wrap">
    <div className="v3-heading"><div><span className="v3-kicker">PERSONAL FINANCE · V3</span><h2>✦ Money Command Center</h2><p>Your money. Your control.</p></div><button className="v3-iconbtn" onClick={exportData}>↧ Backup</button></div>
    <div className="v3-tabs">{['Overview','Income','Savings','Calendar','Wallets','Yearly','Bills','Lock'].map(t => <button className={tab === t ? 'active' : ''} key={t} onClick={() => setTab(t)}>{t}</button>)}</div>

    {tab === 'Overview' && <>
      <div className="v3-grid">
        <article><small>Total income</small><strong>{money(incomeTotal)}</strong></article>
        <article><small>Total expenses</small><strong>{money(expenseTotal)}</strong></article>
        <article><small>Saved towards goals</small><strong>{money(savingsTotal)}</strong></article>
        <article><small>Available balance*</small><strong>{money(incomeTotal - expenseTotal - savingsTotal)}</strong></article>
      </div>
      <p className="v3-note">*Calculated from income and expenses recorded in this app, minus savings contributions.</p>
      <h3>Upcoming bills</h3>
      {dueBills.slice(0, 4).map(b => <div className="v3-row" key={b.id}><div><b>{b.name}</b><small>{b.date}</small></div><strong>{money(b.amount)}</strong></div>)}
      {!dueBills.length && <p className="v3-muted">No pending bills. Add one in Bills.</p>}
      <button onClick={exportData}>Export V3 backup</button>
    </>}

    {tab === 'Income' && <>
      <h3>Add income</h3>
      <div className="v3-form"><input placeholder="Income source (Salary, Freelance...)" value={title} onChange={e => setTitle(e.target.value)} /><input type="number" min="0" placeholder="Amount ₹" value={amount} onChange={e => setAmount(e.target.value)} /><input type="date" value={date} onChange={e => setDate(e.target.value)} /><select value={wallet} onChange={e => setWallet(e.target.value)}>{data.wallets.map(w => <option key={w}>{w}</option>)}</select><button onClick={addIncome}>＋ Add income</button></div>
      <h3>Income history · {money(incomeTotal)}</h3>
      {data.income.map(x => <div className="v3-row" key={x.id}><div><b>{x.title}</b><small>{x.date} · {x.wallet}</small></div><strong>{money(x.amount)}</strong><button className="v3-delete" onClick={() => remove('income', x.id)}>×</button></div>)}
      {!data.income.length && <p className="v3-muted">No income added yet.</p>}
    </>}

    {tab === 'Savings' && <>
      <h3>Create a savings goal</h3>
      <div className="v3-form"><input placeholder="Goal name (e.g. New phone)" value={goal} onChange={e => setGoal(e.target.value)} /><input type="number" min="1" placeholder="Target amount ₹" value={target} onChange={e => setTarget(e.target.value)} /><button onClick={addGoal}>＋ Create goal</button></div>
      {data.goals.map(g => <article className="v3-goal" key={g.id}><div className="v3-row"><b>{g.name}</b><button className="v3-delete" onClick={() => remove('goals', g.id)}>×</button></div><strong>{money(g.saved)} / {money(g.target)}</strong><div className="v3-progress"><i style={{width: Math.min(100, g.saved / g.target * 100) + '%'}} /></div><small>{Math.min(100, Math.round(g.saved / g.target * 100))}% completed</small><button onClick={() => addSaving(g)}>＋ Add savings</button></article>)}
      {!data.goals.length && <p className="v3-muted">Create your first savings goal.</p>}
    </>}

    {tab === 'Calendar' && <>
      <h3>Money calendar</h3><input type="date" value={calendarDate} onChange={e => setCalendarDate(e.target.value)} />
      <h3>{calendarDate}</h3>
      {[...selectedExpenses.map(x => ({...x, kind:'Expense'})), ...selectedIncome.map(x => ({...x, kind:'Income'}))].map((x,i) => <div className="v3-row" key={i}><div><b>{x.kind}: {x.title || x.category || 'Transaction'}</b><small>{x.category || x.wallet || ''}</small></div><strong>{money(x.amount)}</strong></div>)}
      {!selectedExpenses.length && !selectedIncome.length && <p className="v3-muted">No recorded income or expenses on this date.</p>}
      <p className="v3-note">Calendar displays income and expenses recorded in the app.</p>
    </>}

    {tab === 'Wallets' && <>
      <h3>Your wallets</h3><div className="v3-form"><input placeholder="New wallet name" value={newWallet} onChange={e => setNewWallet(e.target.value)} /><button onClick={() => { if(newWallet.trim() && !data.wallets.includes(newWallet.trim())) update('wallets',[...data.wallets,newWallet.trim()]); setNewWallet(''); }}>＋ Add wallet</button></div>
      {data.wallets.map(w => <div className="v3-row" key={w}><b>◈ {w}</b><small>{data.income.filter(x => x.wallet === w).length} income entries</small>{data.wallets.length > 1 && <button className="v3-delete" onClick={() => { if(confirm('Remove wallet? Existing income records will remain.')) update('wallets',data.wallets.filter(x => x !== w)); }}>×</button>}</div>)}
      <p className="v3-note">Wallets label income entries. Existing expense records are not moved automatically.</p>
    </>}

    {tab === 'Yearly' && <>
      <h3>{year} · Annual report</h3><div className="v3-grid"><article><small>Income this year</small><strong>{money(yearlyIncome)}</strong></article><article><small>Expenses this year</small><strong>{money(yearlyExpense)}</strong></article><article><small>Net before savings</small><strong>{money(yearlyIncome-yearlyExpense)}</strong></article><article><small>Savings contributions</small><strong>{money(data.savings.filter(x => x.date?.startsWith(year)).reduce((s,x)=>s+x.amount,0))}</strong></article></div>
      <h3>Monthly breakdown</h3>
      {Array.from({length:12},(_,i)=>{const m=year+'-'+String(i+1).padStart(2,'0');const inc=data.income.filter(x=>x.date?.startsWith(m)).reduce((s,x)=>s+x.amount,0);const exp=expenseRows.filter(x=>x.date?.startsWith(m)).reduce((s,x)=>s+Number(x.amount||0),0);return <div className="v3-row" key={m}><b>{new Date(year,i,1).toLocaleString('en-IN',{month:'short'})}</b><small>In {money(inc)} · Out {money(exp)}</small><strong>{money(inc-exp)}</strong></div>})}
    </>}

    {tab === 'Bills' && <>
      <h3>Add a bill or payment</h3><div className="v3-form"><input placeholder="Bill name (Rent, Recharge...)" value={title} onChange={e=>setTitle(e.target.value)} /><input type="number" min="0" placeholder="Amount ₹" value={amount} onChange={e=>setAmount(e.target.value)} /><input type="date" value={billDate} onChange={e=>setBillDate(e.target.value)} /><button onClick={addBill}>＋ Add bill</button></div>
      <h3>Payment reminders</h3>{data.bills.map(b=><div className="v3-row" key={b.id}><div><b>{b.name}</b><small>{b.date} · {b.status}</small></div><strong>{money(b.amount)}</strong><button className="v3-small" onClick={()=>update('bills',data.bills.map(x=>x.id===b.id?{...x,status:x.status==='Paid'?'Due':'Paid'}:x))}>{b.status==='Paid'?'Undo':'Mark paid'}</button><button className="v3-delete" onClick={()=>remove('bills',b.id)}>×</button></div>)}
      {!data.bills.length && <p className="v3-muted">No bills added. Add a bill to track its due date.</p>}
      <p className="v3-note">Reminders are shown inside this app; browser notifications and automatic payments are not enabled.</p>
    </>}

    {tab === 'Lock' && <>
      <h3>App screen lock</h3><p className="v3-muted">{data.pin ? 'A PIN is configured on this device.' : 'Set a PIN to protect the app screen.'}</p>
      <div className="v3-form"><input type="password" inputMode="numeric" placeholder="New PIN (4–8 digits)" value={newPin} onChange={e=>setNewPin(e.target.value)} /><button onClick={()=>{if(!/^\d{4,8}$/.test(newPin)) return alert('PIN must contain 4 to 8 digits');update('pin',newPin);setNewPin('');alert('PIN saved on this device');}}>Save PIN</button></div>
      <button disabled={!data.pin} onClick={()=>update('locked',true)}>♙ Lock app now</button>
      <p className="v3-note">PIN is stored locally in this browser. Do not clear site data unless you have your backup.</p>
    </>}
  </section>;
}
