import React, { useState, useEffect } from 'react';
import { 
  IndianRupee, 
  TrendingUp, 
  TrendingDown, 
  Receipt, 
  BarChart3, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  Plus,
  RefreshCw,
  Sparkles,
  Calendar,
  Layers,
  X,
  Save,
  CheckCircle2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { PageHeader } from '../components/common/PageHeader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { LoadingState } from '../components/common/LoadingState.jsx';
import { useFarmer } from '../context/FarmerContext.jsx';
import { 
  fetchFinanceSummary, 
  createTransaction, 
  seedDemoFinance 
} from '../services/api.js';

const EXPENSE_CATEGORIES = [
  'Seeds & Saplings',
  'Fertilizers & Nutrients',
  'Pesticides & Crop Protection',
  'Labor & Weeding',
  'Irrigation & Power',
  'Machinery & Equipment Rental',
  'Transportation & Fuel',
  'Other Expense'
];

const INCOME_CATEGORIES = [
  'Harvest Sales',
  'Government Subsidy',
  'Crop Insurance Claim',
  'Equipment Rental Income',
  'Other Income'
];

export default function FinancePage() {
  const { farmer } = useFarmer();
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
    profitMarginPct: 0,
    expenseBreakdown: [],
    monthlyTrend: []
  });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Transaction Form State
  const [txType, setTxType] = useState('expense');
  const [category, setCategory] = useState('Seeds & Saplings');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));

  const loadFinance = async () => {
    setLoading(true);
    try {
      const response = await fetchFinanceSummary(farmer?.id);
      if (response?.success) {
        setStats(response.stats);
        setTransactions(response.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load finance summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinance();
  }, [farmer?.id]);

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    setSubmitting(true);
    try {
      await createTransaction({
        farmerId: farmer?.id,
        farmId: farmer?.farm?.id,
        transactionType: txType,
        category,
        amount: num,
        description: description || `${category} entry`,
        transactionDate: txDate,
      });
      setModalOpen(false);
      setAmount('');
      setDescription('');
      await loadFinance();
    } catch (err) {
      alert(`Failed to save: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetDemo = async () => {
    setLoading(true);
    try {
      await seedDemoFinance(farmer?.id);
      await loadFinance();
    } catch (err) {
      alert(`Reset error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={IndianRupee}
        title="Farm Financial Assistant & Ledger"
        subtitle="Voice-driven bookkeeping with strict deterministic backend calculations. Zero hallucinated arithmetic."
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-amber-100 text-kisan-amber-800 border border-kisan-amber-200">
            System B • Exact Arithmetic
          </span>
        }
      />

      {/* Financial Metrics Summary Area */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Total Farm Income</span>
            <div className="p-1.5 rounded-xl bg-kisan-green-100 text-kisan-green-800">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            ₹{stats.totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-stone-400">Crop sales & DBT subsidies</p>
        </div>

        {/* Total Expense */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Cultivation Cost</span>
            <div className="p-1.5 rounded-xl bg-amber-100 text-amber-800">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            ₹{stats.totalExpense.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-stone-400">Seeds, fertilizer, labor, fuel</p>
        </div>

        {/* Net Profit */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Net Farm Profit</span>
            <div className={`p-1.5 rounded-xl ${stats.netProfit >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className={`text-2xl sm:text-3xl font-black tracking-tight ${stats.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            ₹{stats.netProfit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[11px] text-stone-400">Pure function: Income - Expense</p>
        </div>

        {/* Profit Margin */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>Profit Margin</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
              Seasonal ROI
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {stats.profitMarginPct}%
          </p>
          <p className="text-[11px] text-stone-400">Deterministic percentage</p>
        </div>
      </div>

      {/* Guaranteed Accounting Accuracy Notice */}
      <div className="p-4 rounded-2xl bg-kisan-green-50/70 border border-kisan-green-200 text-xs text-kisan-green-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-green-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">Deterministic Engine Guarantee</p>
          <p className="text-kisan-green-800 leading-relaxed">
            All arithmetic totals, category breakdowns, and profit margins are calculated by pure backend functions. The AI assistant only extracts entities (e.g. ₹1,200 for fertilizer) and is prohibited from computing totals.
          </p>
        </div>
      </div>

      {/* Visualizations Section (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Monthly Cash Flow Comparison */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">Monthly Cash Flow Comparison</h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Live Recharts
            </span>
          </div>

          <div className="h-64 w-full">
            {stats.monthlyTrend && stats.monthlyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyTrend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#78716c' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#78716c' }} />
                  <Tooltip 
                    formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, '']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e7e5e4', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar dataKey="income" name="Income (₹)" fill="#15803d" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Expense (₹)" fill="#d97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-stone-400">
                No monthly entries logged yet
              </div>
            )}
          </div>
        </div>

        {/* Cultivation Expense Breakdown */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-700" />
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">Input Cost Category Distribution</h3>
            </div>
            <span className="text-[11px] font-semibold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
              Cost Allocation
            </span>
          </div>

          <div className="space-y-3 pt-1">
            {stats.expenseBreakdown && stats.expenseBreakdown.length > 0 ? (
              stats.expenseBreakdown.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-stone-700">{item.name}</span>
                    <span className="text-stone-900 font-bold">
                      ₹{item.amount.toLocaleString('en-IN')} <span className="text-stone-400 font-normal">({item.pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(item.pct, 100)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-stone-400 text-center py-10">No expenses recorded yet</p>
            )}
          </div>
        </div>

      </div>

      {/* Transaction Ledger Table */}
      <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-stone-700" />
              <h3 className="font-bold text-stone-900 text-base">Farm Transaction Ledger</h3>
              <span className="text-xs font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                {transactions.length} Entries
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Verified records with exact rupee timestamps
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleResetDemo}
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 hover:bg-stone-50 transition"
              title="Reset sample seasonal ledger"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Reset Demo Ledger</span>
            </button>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white text-xs font-bold shadow-2xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Record Entry</span>
            </button>
          </div>
        </div>

        {/* Table */}
        {loading && !transactions.length ? (
          <LoadingState message="Loading farm transactions from Supabase..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No Transactions Logged"
            description="Record crop input expenses or harvest sales to view exact calculations."
            hint="System B — Farm Financial Ledger"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 text-stone-500 border-b border-stone-200 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {transactions.map((tx) => {
                  const isInc = tx.transaction_type === 'income';
                  return (
                    <tr key={tx.id} className="hover:bg-stone-50/60 transition">
                      <td className="py-3 px-3 text-stone-500 whitespace-nowrap">
                        {tx.transaction_date || tx.created_at?.slice(0, 10)}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isInc ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {isInc ? '+ INCOME' : '- EXPENSE'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-stone-800">
                        {tx.category}
                      </td>
                      <td className="py-3 px-3 text-stone-600 max-w-xs truncate">
                        {tx.description}
                      </td>
                      <td className={`py-3 px-3 text-right font-bold whitespace-nowrap ${
                        isInc ? 'text-emerald-700' : 'text-amber-800'
                      }`}>
                        {isInc ? '+' : '-'} ₹{Number(tx.amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Transaction Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddTransaction} className="bg-white rounded-3xl border border-stone-200 max-w-md w-full shadow-2xl p-6 sm:p-7 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-base">Record Farm Transaction</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 p-1 bg-stone-100 rounded-xl text-xs font-bold text-stone-700">
              <button
                type="button"
                onClick={() => {
                  setTxType('expense');
                  setCategory(EXPENSE_CATEGORIES[0]);
                }}
                className={`py-2 rounded-lg transition ${txType === 'expense' ? 'bg-amber-600 text-white shadow-2xs font-bold' : ''}`}
              >
                - Cultivation Expense
              </button>
              <button
                type="button"
                onClick={() => {
                  setTxType('income');
                  setCategory(INCOME_CATEGORIES[0]);
                }}
                className={`py-2 rounded-lg transition ${txType === 'income' ? 'bg-kisan-green-700 text-white shadow-2xs font-bold' : ''}`}
              >
                + Farm Income
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 bg-white"
                >
                  {(txType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Amount (₹ INR)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  placeholder="e.g. 4500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold text-stone-900 focus:outline-none focus:border-kisan-green-600"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Description / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. 5 bags of Urea purchased from cooperative"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Date</label>
                <input
                  type="date"
                  value={txDate}
                  onChange={(e) => setTxDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{submitting ? 'Saving...' : 'Save Entry'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
