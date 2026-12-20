import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Home,
  TrendingDown,
  TrendingUp,
  Target,
  Calendar as CalendarIcon,
  BarChart3,
  Settings,
  Plus,
  Wallet,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const API_BASE = 'http://localhost:5000/api/transactions';

const CATEGORIES = {
  Food: { color: '#f87171' },
  Travel: { color: '#60a5fa' },
  Bills: { color: '#fbbf24' },
  Shopping: { color: '#a78bfa' },
  Salary: { color: '#34d399' },
  Other: { color: '#94a3b8' },
};

const Sidebar = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'expenses', label: 'Expenses', icon: TrendingDown },
    { id: 'income', label: 'Income', icon: TrendingUp },
    { id: 'budgets', label: 'Budgets', icon: Target },
    { id: 'planning', label: 'Planning', icon: CalendarIcon },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-full md:w-60 lg:w-64 shrink-0 bg-white border-b md:border-b-0 md:border-r border-slate-200 md:min-h-screen">
      <div className="px-5 py-5 md:px-6 md:py-7">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white grid place-items-center font-bold text-lg">F</div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">FinTrack</h1>
            <p className="text-xs text-slate-500">Personal finance</p>
          </div>
        </div>
      </div>
      <nav className="px-3 pb-3 md:px-4 md:pb-6">
        <p className="hidden md:block px-3 mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Workspace</p>
        <ul className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <li key={item.id} className="shrink-0 md:w-full">
                <button
                  onClick={() => setActiveSection(item.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition w-full ${
                    active ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export function FinanceDashboard() {
  const [transactions, setTransactions] = useState([]);
  const [activeSection, setActiveSection] = useState('overview');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [expenseSearch, setExpenseSearch] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('All');
  const [incomeSearch, setIncomeSearch] = useState('');
  const [incomeCategory, setIncomeCategory] = useState('All');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [editingId, setEditingId] = useState(null);

  const goToPreviousMonth = () => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const currentMonth = selectedDate.toLocaleString('en-IN', { month: 'long' });
  const currentYear = selectedDate.getFullYear();
  const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch(API_BASE);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setTransactions(data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!title.trim() || !amount) return;

    try {
      const method = editingId ? 'PUT' : 'POST';
      const url = editingId ? `${API_BASE}/${editingId}` : API_BASE;
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          amount: parseFloat(amount),
          type,
          category,
        }),
      });

      if (!res.ok) throw new Error('Failed to save');
      
      setTitle('');
      setAmount('');
      setType('expense');
      setCategory('Food');
      setEditingId(null);
      
      await fetchTransactions();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleEdit = (tx) => {
    setEditingId(tx._id);
    setTitle(tx.title);
    setAmount(tx.amount.toString());
    setType(tx.type);
    setCategory(tx.category);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    
    try {
      const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchTransactions();
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  const totals = transactions.reduce(
    (acc, tx) => {
      if (tx.type === 'income') acc.balance += tx.amount;
      else acc.balance -= tx.amount;
      return acc;
    },
    { balance: 0 }
  );

  const expenses = transactions.filter((tx) => tx.type === 'expense');
  const totalExpenses = expenses.reduce((sum, tx) => sum + tx.amount, 0);
  const topExpense = expenses.reduce((highest, tx) => {
    if (!highest || tx.amount > highest.amount) return tx;
    return highest;
  }, null);

  const expenseCategories = ['All', ...Array.from(new Set(expenses.map((tx) => tx.category)))];
  const expensesByCategory = expenses.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  const filteredExpenses = expenses.filter((tx) => {
    const matchesSearch = tx.title.toLowerCase().includes(expenseSearch.toLowerCase());
    const matchesCategory = expenseCategory === 'All' || tx.category === expenseCategory;
    return matchesSearch && matchesCategory;
  });

  const averageExpense = expenses.length ? totalExpenses / expenses.length : 0;

  const income = transactions.filter((tx) => tx.type === 'income');
  const totalIncome = income.reduce((sum, tx) => sum + tx.amount, 0);
  const topIncome = income.reduce((highest, tx) => {
    if (!highest || tx.amount > highest.amount) return tx;
    return highest;
  }, null);

  const incomeCategories = ['All', ...Array.from(new Set(income.map((tx) => tx.category)))];
  const incomeByCategory = income.reduce((acc, tx) => {
    acc[tx.category] = (acc[tx.category] || 0) + tx.amount;
    return acc;
  }, {});

  const filteredIncome = income.filter((tx) => {
    const matchesSearch = tx.title.toLowerCase().includes(incomeSearch.toLowerCase());
    const matchesCategory = incomeCategory === 'All' || tx.category === incomeCategory;
    return matchesSearch && matchesCategory;
  });

  const averageIncome = income.length ? totalIncome / income.length : 0;

  // Overview figures are scoped to the month selected in the header.
  const monthlyTransactions = transactions.filter((tx) => {
    const txDate = new Date(tx.date || tx.createdAt);
    return !Number.isNaN(txDate.getTime()) &&
      txDate.getMonth() === selectedDate.getMonth() &&
      txDate.getFullYear() === selectedDate.getFullYear();
  });

  const monthlyIncome = monthlyTransactions
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  const monthlyExpenses = monthlyTransactions
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + Number(tx.amount || 0), 0);
  const monthlyBalance = monthlyIncome - monthlyExpenses;

  const monthlyCategoryData = Object.entries(
    monthlyTransactions
      .filter((tx) => tx.type === 'expense')
      .reduce((acc, tx) => {
        acc[tx.category] = (acc[tx.category] || 0) + Number(tx.amount || 0);
        return acc;
      }, {})
  )
    .map(([name, value]) => ({
      name,
      value,
      color: CATEGORIES[name]?.color || CATEGORIES.Other.color,
    }))
    .sort((a, b) => b.value - a.value);

  const monthlyChartData = Array.from(
    { length: new Date(currentYear, selectedDate.getMonth() + 1, 0).getDate() },
    (_, index) => {
      const day = index + 1;
      const dayTransactions = monthlyTransactions.filter((tx) => {
        const txDate = new Date(tx.date || tx.createdAt);
        return txDate.getDate() === day;
      });
      return {
        day: String(day),
        income: dayTransactions
          .filter((tx) => tx.type === 'income')
          .reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
        expenses: dayTransactions
          .filter((tx) => tx.type === 'expense')
          .reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
      };
    }
  );

  const lastSevenDaysData = Array.from({ length: 7 }, (_, index) => {
    const dayDate = new Date();
    dayDate.setHours(0, 0, 0, 0);
    dayDate.setDate(dayDate.getDate() - (6 - index));
    const expensesForDay = transactions.filter((tx) => {
      const txDate = new Date(tx.date || tx.createdAt);
      return tx.type === 'expense' &&
        txDate.getFullYear() === dayDate.getFullYear() &&
        txDate.getMonth() === dayDate.getMonth() &&
        txDate.getDate() === dayDate.getDate();
    });
    return {
      day: dayDate.toLocaleDateString('en-IN', { weekday: 'short' }),
      expenses: expensesForDay.reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
    };
  });

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt))
    .slice(0, 6);

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen md:h-screen flex flex-col md:flex-row bg-slate-50 text-slate-800">

      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />

      <div className="flex-1 min-w-0 flex flex-col md:overflow-hidden">

        {/* HEADER */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 md:px-8 bg-white border-b border-slate-200">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-slate-400">Your finances</p>
            <div className="flex items-center gap-3 mt-1">
              <button onClick={goToPreviousMonth} aria-label="Previous month" className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                <ChevronLeft size={17} />
              </button>
              <h2 className="min-w-36 text-lg font-semibold text-slate-900">{currentMonth} {currentYear}</h2>
              <button onClick={goToNextMonth} aria-label="Next month" className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50">
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">INR · ₹</span>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 overflow-y-auto flex-1">
          {activeSection === 'overview' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">A clear picture of your money</p>
                  <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 mt-1">Monthly overview</h1>
                </div>
                <p className="text-sm text-slate-500">Showing transactions for {currentMonth} {currentYear}</p>
              </div>

              {/* SUMMARY CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-slate-900 text-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-300">Monthly balance</p>
                    <span className="w-9 h-9 rounded-xl bg-white/10 grid place-items-center"><Wallet size={18} /></span>
                  </div>
                  <p className="text-3xl font-bold tracking-tight mt-5">{formatCurrency(monthlyBalance)}</p>
                  <p className="text-xs text-slate-400 mt-2">Income minus expenses this month</p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">Income</p>
                    <span className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 grid place-items-center"><TrendingUp size={18} /></span>
                  </div>
                  <p className="text-3xl font-bold tracking-tight text-slate-900 mt-5">{formatCurrency(monthlyIncome)}</p>
                  <p className="text-xs text-slate-400 mt-2">{monthlyTransactions.filter((tx) => tx.type === 'income').length} income transactions</p>
                </div>
                <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">Expenses</p>
                    <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 grid place-items-center"><TrendingDown size={18} /></span>
                  </div>
                  <p className="text-3xl font-bold tracking-tight text-slate-900 mt-5">{formatCurrency(monthlyExpenses)}</p>
                  <p className="text-xs text-slate-400 mt-2">{monthlyTransactions.filter((tx) => tx.type === 'expense').length} expense transactions</p>
                </div>
              </div>

              {/* MONTHLY TREND + CATEGORY BREAKDOWN */}
              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.65fr)_minmax(280px,0.85fr)] gap-5">
                <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
                    <div>
                      <h2 className="font-semibold text-slate-900">Income vs expenses</h2>
                      <p className="text-xs text-slate-500 mt-1">Daily activity throughout the selected month</p>
                    </div>
                    <div className="flex gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-emerald-500" />Income</span>
                      <span className="flex items-center gap-1.5"><i className="w-2 h-2 rounded-full bg-rose-500" />Expenses</span>
                    </div>
                  </div>
                  {monthlyTransactions.length === 0 ? (
                    <div className="h-64 grid place-items-center text-sm text-slate-400">No transactions recorded for this month yet.</div>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={monthlyChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                        <defs>
                          <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.20} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                          <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f43f5e" stopOpacity={0.16} /><stop offset="95%" stopColor="#f43f5e" stopOpacity={0} /></linearGradient>
                        </defs>
                        <CartesianGrid stroke="#eef2f7" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip formatter={(value) => formatCurrency(value)} labelFormatter={(label) => `${currentMonth} ${label}`} />
                        <Area type="monotone" dataKey="income" name="Income" stroke="#10b981" strokeWidth={2.5} fill="url(#incomeFill)" />
                        <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" strokeWidth={2.5} fill="url(#expenseFill)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </section>

                <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm min-w-0">
                  <h2 className="font-semibold text-slate-900">Spending by category</h2>
                  <p className="text-xs text-slate-500 mt-1">Where your money went this month</p>
                  {monthlyCategoryData.length === 0 ? (
                    <div className="h-56 grid place-items-center text-sm text-slate-400 text-center">No expense categories to show yet.</div>
                  ) : (
                    <>
                      <div className="h-52 mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie data={monthlyCategoryData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>
                              {monthlyCategoryData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                            </Pie>
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="space-y-3">
                        {monthlyCategoryData.slice(0, 5).map((item) => (
                          <div key={item.name} className="flex items-center justify-between gap-3 text-sm">
                            <span className="flex items-center gap-2 text-slate-600"><i className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />{item.name}</span>
                            <span className="font-semibold text-slate-800">{formatCurrency(item.value)}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </section>
              </div>

              {/* LAST 7 DAYS + QUICK ADD */}
              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.4fr)_minmax(300px,0.8fr)] gap-5">
                <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm min-w-0">
                  <h2 className="font-semibold text-slate-900">Last 7 days</h2>
                  <p className="text-xs text-slate-500 mt-1">Daily spending activity</p>
                  <div className="mt-4">
                    <ResponsiveContainer width="100%" height={210}>
                      <BarChart data={lastSevenDaysData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                        <CartesianGrid stroke="#eef2f7" strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                        <Tooltip formatter={(value) => formatCurrency(value)} />
                        <Bar dataKey="expenses" name="Expenses" fill="#3b82f6" radius={[6, 6, 0, 0]} maxBarSize={34} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>

                <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-semibold text-slate-900">{editingId ? 'Edit transaction' : 'Quick add'}</h2>
                      <p className="text-xs text-slate-500 mt-1">Record income or an expense</p>
                    </div>
                    <span className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 grid place-items-center"><Plus size={18} /></span>
                  </div>
                  <form onSubmit={handleAddTransaction} className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                      <button type="button" onClick={() => setType('expense')} className={`py-2 rounded-lg text-sm font-medium ${type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}>Expense</button>
                      <button type="button" onClick={() => setType('income')} className={`py-2 rounded-lg text-sm font-medium ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}>Income</button>
                    </div>
                    <input placeholder="Transaction title" className="w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    <div className="grid grid-cols-2 gap-2">
                      <input type="number" min="0.01" step="0.01" placeholder="Amount (₹)" className="min-w-0 w-full px-3 py-2.5 border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400" value={amount} onChange={(e) => setAmount(e.target.value)} required />
                      <select className="min-w-0 w-full px-2 py-2.5 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-blue-400" value={category} onChange={(e) => setCategory(e.target.value)}>
                        {Object.keys(CATEGORIES).map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="flex gap-2">
                      <button type="submit" className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">{editingId ? 'Save changes' : 'Add transaction'}</button>
                      {editingId && <button type="button" onClick={() => { setEditingId(null); setTitle(''); setAmount(''); setType('expense'); setCategory('Food'); }} className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium">Cancel</button>}
                    </div>
                  </form>
                </section>
              </div>

              {/* RECENT TRANSACTIONS */}
              <section className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="font-semibold text-slate-900">Recent transactions</h2>
                    <p className="text-xs text-slate-500 mt-1">Your latest recorded activity</p>
                  </div>
                  <span className="text-xs font-medium text-slate-500">{transactions.length} total</span>
                </div>
                {recentTransactions.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-400">No transactions yet. Add your first transaction above.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentTransactions.map((tx) => (
                      <div key={tx._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-xl grid place-items-center ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                            {tx.type === 'income' ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 truncate">{tx.title}</p>
                            <p className="text-xs text-slate-500">{tx.category} · {new Date(tx.date || tx.createdAt).toLocaleDateString('en-IN')}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 sm:gap-5">
                          <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>{tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount)}</span>
                          <button onClick={() => { handleEdit(tx); setActiveSection('overview'); }} className="text-xs font-medium text-blue-600 hover:text-blue-800">Edit</button>
                          <button onClick={() => handleDelete(tx._id)} className="text-xs font-medium text-rose-600 hover:text-rose-800">Delete</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {activeSection === 'expenses' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-bold text-gray-800">Expenses</h2>
                <p className="text-sm text-gray-500">Track where your money is going this month.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Total spent</span>
                    <TrendingDown size={20} className="text-[#C05746]" />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">₹{totalExpenses.toFixed(2)}</p>
                  <p className="text-xs text-gray-400 mt-2">{expenses.length} expense entries</p>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Average expense</span>
                    <BarChart3 size={20} className="text-[#60a5fa]" />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">₹{averageExpense.toFixed(2)}</p>
                  <p className="text-xs text-gray-400 mt-2">Per transaction</p>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Largest spend</span>
                    <CalendarIcon size={20} className="text-[#a78bfa]" />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">
                    ₹{topExpense ? topExpense.amount.toFixed(2) : '0.00'}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">{topExpense ? topExpense.title : 'No expenses yet'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-6">
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex flex-col md:flex-row gap-3 md:items-center">
                      <div className="relative flex-1">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          value={expenseSearch}
                          onChange={(e) => setExpenseSearch(e.target.value)}
                          placeholder="Search expenses"
                          className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#C05746]"
                        />
                      </div>

                      <select
                        value={expenseCategory}
                        onChange={(e) => setExpenseCategory(e.target.value)}
                        className="md:w-52 p-3 border border-gray-200 rounded-xl bg-white outline-none focus:border-[#C05746]"
                      >
                        {expenseCategories.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-800">Expense list</h3>
                      <span className="text-sm text-gray-400">{filteredExpenses.length} shown</span>
                    </div>

                    {filteredExpenses.length === 0 ? (
                      <div className="py-10 text-center text-gray-400">
                        No expenses match your filters.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredExpenses.map((tx) => (
                          <div key={tx._id} className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: `${CATEGORIES[tx.category]?.color || CATEGORIES.Other.color}22` }}
                              >
                                <TrendingDown size={20} style={{ color: CATEGORIES[tx.category]?.color || CATEGORIES.Other.color }} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-gray-800 truncate">{tx.title}</p>
                                <p className="text-xs text-gray-500">
                                  {tx.category} · {tx.date ? new Date(tx.date).toLocaleDateString() : 'No date'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4">
                              <span className="font-semibold text-[#C05746]">-₹{tx.amount.toFixed(2)}</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleEdit(tx)}
                                  className="px-3 py-1.5 text-sm rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(tx._id)}
                                  className="px-3 py-1.5 text-sm rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
                  <h3 className="font-semibold text-gray-800 mb-4">Category breakdown</h3>
                  {Object.keys(expensesByCategory).length === 0 ? (
                    <p className="text-sm text-gray-400">Add expenses to see categories.</p>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(expensesByCategory)
                        .sort((a, b) => b[1] - a[1])
                        .map(([name, amount]) => {
                          const percentage = totalExpenses ? (amount / totalExpenses) * 100 : 0;
                          const color = CATEGORIES[name]?.color || CATEGORIES.Other.color;

                          return (
                            <div key={name}>
                              <div className="flex items-center justify-between mb-2 text-sm">
                                <span className="font-medium text-gray-700">{name}</span>
                                <span className="text-gray-500">₹{amount.toFixed(2)}</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${percentage}%`, backgroundColor: color }}
                                />
                              </div>
                              <p className="text-xs text-gray-400 mt-1">{percentage.toFixed(0)}% of expenses</p>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'income' && (
            <div className="space-y-6">
              <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-bold text-gray-800">Income</h2>
                <p className="text-sm text-gray-500">Review your earnings and income sources for this month.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Total income</span>
                    <TrendingUp size={20} className="text-[#34d399]" />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">₹{totalIncome.toFixed(2)}</p>
                  <p className="text-xs text-gray-400 mt-2">{income.length} income entries</p>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Average income</span>
                    <BarChart3 size={20} className="text-[#60a5fa]" />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">₹{averageIncome.toFixed(2)}</p>
                  <p className="text-xs text-gray-400 mt-2">Per transaction</p>
                </div>

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-500">Largest source</span>
                    <CalendarIcon size={20} className="text-[#a78bfa]" />
                  </div>
                  <p className="text-3xl font-bold text-gray-800">
                    ₹{topIncome ? topIncome.amount.toFixed(2) : '0.00'}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">{topIncome ? topIncome.title : 'No income yet'}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-6">
                <div className="space-y-6">
                  <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex flex-col md:flex-row gap-3 md:items-center">
                      <div className="relative flex-1">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          value={incomeSearch}
                          onChange={(e) => setIncomeSearch(e.target.value)}
                          placeholder="Search income"
                          className="w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl outline-none focus:border-[#34d399]"
                        />
                      </div>

                      <select
                        value={incomeCategory}
                        onChange={(e) => setIncomeCategory(e.target.value)}
                        className="md:w-52 p-3 border border-gray-200 rounded-xl bg-white outline-none focus:border-[#34d399]"
                      >
                        {incomeCategories.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-800">Income list</h3>
                      <span className="text-sm text-gray-400">{filteredIncome.length} shown</span>
                    </div>

                    {filteredIncome.length === 0 ? (
                      <div className="py-10 text-center text-gray-400">
                        No income entries match your filters.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredIncome.map((tx) => (
                          <div key={tx._id} className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={{ backgroundColor: `${CATEGORIES[tx.category]?.color || CATEGORIES.Other.color}22` }}
                              >
                                <TrendingUp size={20} style={{ color: CATEGORIES[tx.category]?.color || CATEGORIES.Other.color }} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-gray-800 truncate">{tx.title}</p>
                                <p className="text-xs text-gray-500">
                                  {tx.category} · {tx.date ? new Date(tx.date).toLocaleDateString() : 'No date'}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center justify-between sm:justify-end gap-4">
                              <span className="font-semibold text-[#34d399]">+₹{tx.amount.toFixed(2)}</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleEdit(tx)}
                                  className="px-3 py-1.5 text-sm rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100"
                                >
                                  Edit
                                </button>
                                <button
                                  onClick={() => handleDelete(tx._id)}
                                  className="px-3 py-1.5 text-sm rounded-lg bg-red-50 text-red-700 hover:bg-red-100"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-fit">
                  <h3 className="font-semibold text-gray-800 mb-4">Income sources</h3>
                  {Object.keys(incomeByCategory).length === 0 ? (
                    <p className="text-sm text-gray-400">Add income to see sources.</p>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(incomeByCategory)
                        .sort((a, b) => b[1] - a[1])
                        .map(([name, amount]) => {
                          const percentage = totalIncome ? (amount / totalIncome) * 100 : 0;
                          const color = CATEGORIES[name]?.color || CATEGORIES.Other.color;

                          return (
                            <div key={name}>
                              <div className="flex items-center justify-between mb-2 text-sm">
                                <span className="font-medium text-gray-700">{name}</span>
                                <span className="text-gray-500">₹{amount.toFixed(2)}</span>
                              </div>
                              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full rounded-full"
                                  style={{ width: `${percentage}%`, backgroundColor: color }}
                                />
                              </div>
                              <p className="text-xs text-gray-400 mt-1">{percentage.toFixed(0)}% of income</p>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'reports' && (
            <div className="text-xl font-semibold">Reports Section</div>
          )}
        </main>
      </div>
    </div>
  );
}
