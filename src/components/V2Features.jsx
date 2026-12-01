import { useEffect, useMemo, useState } from 'react';
import { formatINR, getTodayDateString } from '../utils/expenses';
const BKEY='expenses_tracker_budget_v2';
const RKEY='expenses_tracker_recurring_v2';
const CATS=['Food','Travel','Shopping','Bills','Entertainment','Other'];
export default function V2Features({expenses,setExpenses}) {
 const [month,setMonth]=useState(getTodayDateString().slice(0,7));
 const [budget,setBudget]=useState(()=>localStorage.getItem(BKEY)||'');
 const [query,setQuery]=useState(''); const [filter,setFilter]=useState('All');
 const [rules,setRules]=useState(()=>{try{return JSON.parse(localStorage.getItem(RKEY)||'[]')}catch{return []}});
 const [newAmount,setNewAmount]=useState(''); const [newCat,setNewCat]=useState('Food');
 useEffect(()=>localStorage.setItem(BKEY,budget),[budget]);
 useEffect(()=>localStorage.setItem(RKEY,JSON.stringify(rules)),[rules]);
 const monthly=useMemo(()=>expenses.filter(e=>e.date?.startsWith(month)),[expenses,month]);
 const total=monthly.reduce((s,e)=>s+Number(e.amount||0),0);
 const limit=Number(budget)||0; const remaining=limit-total;
 const groups=Object.entries(monthly.reduce((a,e)=>{a[e.category]=(a[e.category]||0)+Number(e.amount||0);return a},{})).sort((a,b)=>b[1]-a[1]);
 const max=Math.max(1,...groups.map(x=>x[1]));
 const filtered=expenses.filter(e=>(filter==='All'||e.category===filter)&&(`${e.category} ${e.date} ${e.amount}`).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
 const avg=monthly.length?total/monthly.length:0;
 function csv(){const rows=[['Date','Category','Amount'],...monthly.map(e=>[e.date,e.category,e.amount])];const data=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');download(new Blob([data],{type:'text/csv'}),`expenses-${month}.csv`)}
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
 function backup(){download(new Blob([JSON.stringify({version:2,exportedAt:new Date().toISOString(),expenses,budget,rules},null,2)],{type:'application/json'}),'expenses-backup.json')}
 function restore(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!Array.isArray(d.expenses)||!d.expenses.every(e=>e&&typeof e.id==='string'&&Number(e.amount)>0&&typeof e.category==='string'&&typeof e.date==='string'))throw Error('Invalid backup');if(!confirm('Replace current expenses with this backup?'))return;setExpenses(d.expenses);setBudget(String(d.budget||''));setRules(Array.isArray(d.rules)?d.rules:[]);alert('Backup restored')}catch(e){alert('Invalid backup file: '+e.message)}};r.readAsText(file)}
 function addRule(){const a=Number(newAmount);if(!Number.isFinite(a)||a<=0){alert('Enter a valid amount');return}setRules(p=>[...p,{id:Date.now().toString(),amount:a,category:newCat}]);setNewAmount('')}
 function addRecurring(rule){const today=getTodayDateString(),key=today.slice(0,7);if(expenses.some(e=>e.recurringId===rule.id&&e.date.startsWith(key))){alert('Already added for this month');return}setExpenses(p=>[{id:'rec-'+rule.id+'-'+key,amount:rule.amount,category:rule.category,date:today,createdAt:Date.now(),recurringId:rule.id},...p]);}
 return <section className="card v2-panel"><div className="section-header"><h2 className="section-title">✦ Smart Money Dashboard · V2</h2><p className="section-subtitle">Analytics, budget and expense tools</p></div>
 <div className="v2-grid"><div className="v2-tile"><small>Monthly spending</small><strong>{formatINR(total)}</strong></div><div className="v2-tile"><small>Budget remaining</small><strong>{limit?formatINR(remaining):'Not set'}</strong></div><div className="v2-tile"><small>Daily average</small><strong>{formatINR(avg)}</strong></div></div>
 <label className="v2-label">Analytics month</label><input className="form-input" type="month" value={month} onChange={e=>setMonth(e.target.value)}/>
 <h3>📊 Category analytics</h3>{groups.length?groups.map(([cat,val])=><div className="v2-bar-row" key={cat}><div><span>{cat}</span><b>{formatINR(val)}</b></div><div className="v2-track"><i style={{width:(val/max*100)+'%'}}/></div></div>):<p>No expenses for this month yet.</p>}
 <h3>🎯 Monthly budget</h3><label className="v2-label">Budget limit (₹)</label><input className="form-input" type="number" min="0" placeholder="e.g. 10000" value={budget} onChange={e=>setBudget(e.target.value)}/>{limit>0&&<><div className="v2-track v2-budget"><i style={{width:Math.min(100,total/limit*100)+'%'}}/></div><p>{formatINR(total)} spent of {formatINR(limit)} · {remaining>=0?formatINR(remaining)+' left':'Over budget by '+formatINR(-remaining)}</p>{total>=limit&&<p className="v2-warning">⚠️ Monthly budget reached or exceeded.</p>}{total>=limit*.8&&total<limit&&<p className="v2-warning">⚠️ You have used 80% or more of your budget.</p>}</>}
 <h3>💡 Spending insights</h3><p>{groups.length?'Highest category: '+groups[0][0]+' ('+formatINR(groups[0][1])+').':'Add expenses to see insights.'}</p><p>{monthly.length+' transactions this month. Average transaction: '+formatINR(monthly.length?total/monthly.length:0)+'.'}</p>
 <h3>🔎 Search expenses</h3><input className="form-input" placeholder="Search category, date or amount" value={query} onChange={e=>setQuery(e.target.value)}/><select className="form-input" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{CATS.map(c=><option key={c}>{c}</option>)}</select><div className="v2-results">{filtered.slice(0,50).map(e=><div className="v2-result" key={e.id}><span>{e.category} · {e.date}</span><b>{formatINR(e.amount)}</b><button className="btn btn-danger-ghost" onClick={()=>{if(confirm('Delete this expense?'))setExpenses(p=>p.filter(x=>x.id!==e.id))}}>Delete</button></div>)}{!filtered.length&&<p>No matching expenses.</p>}</div>
 <h3>🔁 Recurring monthly expenses</h3><div className="v2-grid"><input className="form-input" type="number" min="0.01" placeholder="Amount ₹" value={newAmount} onChange={e=>setNewAmount(e.target.value)}/><select className="form-input" value={newCat} onChange={e=>setNewCat(e.target.value)}>{CATS.map(c=><option key={c}>{c}</option>)}</select><button className="btn btn-primary" onClick={addRule}>Save recurring</button></div><p className="section-subtitle">Recurring entries are added when you tap the button; they are not automatic payments.</p>{rules.map(r=><div className="v2-result" key={r.id}><span>{r.category} · {formatINR(r.amount)}</span><button className="btn btn-primary" onClick={()=>addRecurring(r)}>Add this month</button><button className="btn btn-danger-ghost" onClick={()=>setRules(p=>p.filter(x=>x.id!==r.id))}>Remove</button></div>)}
 <h3>📦 Export & backup</h3><div className="v2-actions"><button className="btn btn-primary" onClick={csv}>Download monthly CSV</button><button className="btn btn-secondary" onClick={backup}>Download JSON backup</button><label className="btn btn-secondary">Restore backup<input hidden type="file" accept="application/json,.json" onChange={e=>{if(e.target.files?.[0])restore(e.target.files[0]);e.target.value=''}}/></label></div>
 </section>
}
