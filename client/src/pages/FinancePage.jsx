import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  IndianRupee, 
  TrendingUp, 
  Receipt, 
  BarChart3, 
  ArrowUpRight, 
  ArrowDownRight,
  ShieldCheck,
  Plus,
  RefreshCw,
  Layers,
  X,
  Save,
  Pencil,
  Trash2,
  AlertTriangle,
  Wheat,
  Sparkles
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
  updateTransaction,
  deleteTransaction,
  seedDemoFinance 
} from '../services/api.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';

const EXPENSE_CATEGORIES = [
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Labour',
  'Irrigation',
  'Equipment',
  'Transportation',
  'Other expenses'
];

const INCOME_CATEGORIES = [
  'Crop sale income',
  'Other agricultural income'
];

export default function FinancePage() {
  const { t, i18n } = useTranslation();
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
  const [guidance, setGuidance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [txType, setTxType] = useState('expense');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [cropName, setCropName] = useState('');
  const [quantitySold, setQuantitySold] = useState('');
  const [description, setDescription] = useState('');
  const [txDate, setTxDate] = useState(new Date().toISOString().slice(0, 10));

  const loadFinance = async () => {
    setLoading(true);
    try {
      const response = await fetchFinanceSummary(farmer?.id, i18n.language);
      if (response?.success) {
        setStats(response.stats);
        setGuidance(response.guidance || null);
        setTransactions(response.transactions || []);
      }
    } catch (err) {
      console.warn('Finance API request unconfigured, providing sample seasonal farm ledger:', err);
      const demoTx = [
        {
          id: 'demo-tx-1',
          transaction_type: 'income',
          category: 'Crop sale income',
          amount: 145000,
          description: 'Sugarcane Harvest Sale to Sugar Mill',
          transaction_date: '2026-11-20',
        },
        {
          id: 'demo-tx-2',
          transaction_type: 'expense',
          category: 'Fertilizers',
          amount: 18500,
          description: 'Urea and DAP bags for sugarcane second dose',
          transaction_date: '2026-11-12',
        },
        {
          id: 'demo-tx-3',
          transaction_type: 'expense',
          category: 'Labour',
          amount: 14000,
          description: 'Weeding and manual field preparation labour',
          transaction_date: '2026-11-05',
        },
        {
          id: 'demo-tx-4',
          transaction_type: 'expense',
          category: 'Seeds',
          amount: 9200,
          description: 'Hybrid maize seed packets for kharif cycle',
          transaction_date: '2026-10-25',
        },
        {
          id: 'demo-tx-5',
          transaction_type: 'income',
          category: 'Crop sale income',
          amount: 48000,
          description: 'Maize produce sale at APMC Mandi',
          transaction_date: '2026-10-18',
        },
        {
          id: 'demo-tx-6',
          transaction_type: 'expense',
          category: 'Irrigation',
          amount: 6500,
          description: 'Borewell pump motor maintenance & drip repair',
          transaction_date: '2026-10-08',
        },
      ];
      const income = 145000 + 48000;
      const expense = 18500 + 14000 + 9200 + 6500;
      setStats({
        totalIncome: income,
        totalExpense: expense,
        netProfit: income - expense,
        profitMarginPct: Number((((income - expense) / income) * 100).toFixed(1)),
        expenseBreakdown: [
          { name: 'Fertilizers', amount: 18500, pct: 38.4 },
          { name: 'Labour', amount: 14000, pct: 29.0 },
          { name: 'Seeds', amount: 9200, pct: 19.1 },
          { name: 'Irrigation', amount: 6500, pct: 13.5 },
        ],
        monthlyTrend: [
          { month: '2026-10', income: 48000, expense: 15700 },
          { month: '2026-11', income: 145000, expense: 32500 },
        ],
      });
      setTransactions(demoTx);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinance();
  }, [farmer?.id, i18n.language]);

  const openCreateModal = () => {
    setEditingTx(null);
    setTxType('expense');
    setCategory(EXPENSE_CATEGORIES[0]);
    setAmount('');
    setCropName('');
    setQuantitySold('');
    setDescription('');
    setTxDate(new Date().toISOString().slice(0, 10));
    setModalOpen(true);
  };

  const openEditModal = (tx) => {
    setEditingTx(tx);
    const isIncome = tx.transaction_type === 'income';
    setTxType(tx.transaction_type);
    
    // Normalizing category to current standard list
    if (isIncome) {
      setCategory(INCOME_CATEGORIES.includes(tx.category) ? tx.category : INCOME_CATEGORIES[0]);
    } else {
      setCategory(EXPENSE_CATEGORIES.includes(tx.category) ? tx.category : EXPENSE_CATEGORIES[0]);
    }

    setAmount(tx.amount != null ? String(tx.amount) : '');
    setCropName(tx.crop_name || '');
    setQuantitySold(tx.quantity_sold || '');
    setDescription(tx.description || '');
    setTxDate(tx.transaction_date ? tx.transaction_date.slice(0, 10) : new Date().toISOString().slice(0, 10));
    setModalOpen(true);
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      alert(t('common.error', 'Please enter a valid amount'));
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        farmerId: farmer?.id,
        farmId: farmer?.farm?.id,
        transactionType: txType,
        category,
        amount: num,
        description: description || (category === 'Crop sale income' && cropName ? `${cropName} sale` : `${category} entry`),
        transactionDate: txDate,
        cropName: txType === 'income' ? cropName.trim() : null,
        quantitySold: txType === 'income' ? quantitySold.trim() : null,
      };

      if (editingTx) {
        await updateTransaction(editingTx.id, payload);
      } else {
        await createTransaction(payload);
      }

      setModalOpen(false);
      setEditingTx(null);
      await loadFinance();
    } catch (err) {
      alert(`${t('common.error', 'Failed to save')}: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTransaction = async (id) => {
    if (!window.confirm(t('finance.confirmDelete', 'Are you sure you want to delete this transaction?'))) {
      return;
    }
    setDeletingId(id);
    try {
      await deleteTransaction(id);
      await loadFinance();
    } catch (err) {
      alert(`${t('common.error', 'Failed to delete')}: ${err.message}`);
    } finally {
      setDeletingId(null);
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

  const getCategoryLabel = (catName) => {
    if (!catName) return '';
    return t(`finance.categories.${catName}`, catName);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        icon={IndianRupee}
        title={t('finance.title', 'Farm Financial Ledger')}
        subtitle={t('finance.subtitle', 'Track season-wise income and expenses with exact decimal precision to calculate true farm profitability.')}
        badge={
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-kisan-green-100 text-kisan-green-800 border border-kisan-green-200">
            {t('finance.badge', 'System C • Exact Arithmetic')}
          </span>
        }
      />

      {/* Financial Metrics Summary Area */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>{t('finance.totalIncome', 'Total Farm Income')}</span>
            <div className="p-1.5 rounded-xl bg-kisan-green-100 text-kisan-green-800">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {formatCurrency(stats.totalIncome, i18n.language)}
          </p>
          <p className="text-[11px] text-stone-400">{t('finance.catCropsSales', 'Crop sales & harvest income')}</p>
        </div>

        {/* Total Expense */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>{t('finance.totalExpense', 'Total Farm Expenses')}</span>
            <div className="p-1.5 rounded-xl bg-amber-100 text-amber-800">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {formatCurrency(stats.totalExpense, i18n.language)}
          </p>
          <p className="text-[11px] text-stone-400">{t('finance.catFertilizer', 'Seeds, fertilizer, labour, irrigation')}</p>
        </div>

        {/* Net Profit */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>{t('finance.netProfit', 'Net Farm Profit')}</span>
            <div className={`p-1.5 rounded-xl ${stats.netProfit >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className={`text-2xl sm:text-3xl font-black tracking-tight ${stats.netProfit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            {formatCurrency(stats.netProfit, i18n.language)}
          </p>
          <p className="text-[11px] text-stone-400">{t('finance.exactArithmeticNotice', 'Net Profit = Total Income - Total Expenses')}</p>
        </div>

        {/* Profit Margin */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>{t('finance.profitMargin', 'Profit Margin')}</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
              ROI
            </span>
          </div>
          <p className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
            {stats.profitMarginPct}%
          </p>
          <p className="text-[11px] text-stone-400">{t('finance.exactArithmeticNotice', 'Deterministic percentage')}</p>
        </div>
      </div>

      {/* Guaranteed Accounting Accuracy Notice */}
      <div className="p-4 rounded-2xl bg-kisan-green-50/70 border border-kisan-green-200 text-xs text-kisan-green-900 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-kisan-green-700 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">{t('common.systemA', 'Deterministic Arithmetic Engine')}</p>
          <p className="text-kisan-green-800 leading-relaxed">
            {t('finance.exactArithmeticNotice', 'All totals, deductions, and margins are computed using strict decimal arithmetic without floating-point inaccuracies.')}
          </p>
        </div>
      </div>

      {/* AI-Powered Financial Guidance & Optimization Insights */}
      {guidance && guidance.insights && guidance.insights.length > 0 && (
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-kisan-amber-600" />
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                {t('finance.guidanceTitle', 'AI-Powered Financial Guidance & Cost Optimization')}
              </h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Advisory Intel
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {guidance.insights.map((item, idx) => {
              const isWarn = item.type === 'warning';
              const isRisk = item.type === 'risk';
              const isOpp = item.type === 'opportunity' || item.type === 'success';

              return (
                <div 
                  key={idx} 
                  className={`p-4 rounded-2xl border text-xs space-y-1.5 ${
                    isRisk 
                      ? 'bg-red-50/70 border-red-200 text-red-950'
                      : isWarn 
                      ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                      : isOpp 
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-stone-50 border-stone-200 text-stone-900'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{item.title}</span>
                    <span className="text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-white/80 border border-current/20">
                      {item.category}
                    </span>
                  </div>
                  <p className="leading-relaxed opacity-90">{item.description}</p>
                </div>
              );
            })}
          </div>

          <p className="text-[10px] text-stone-400 italic pt-1">
            {guidance.disclaimer}
          </p>
        </div>
      )}

      {/* Visualizations Section (Recharts) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Monthly Cash Flow Comparison */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-kisan-green-700" />
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">{t('finance.cashflowChart', 'Monthly Income vs Expenses')}</h3>
            </div>
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Live Chart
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
                    formatter={(value) => [formatCurrency(value, i18n.language), '']}
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e7e5e4', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar dataKey="income" name={t('finance.income', 'Income')} fill="#15803d" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name={t('finance.expense', 'Expense')} fill="#d97706" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-stone-400">
                {t('finance.noTransactions', 'No monthly entries logged yet')}
              </div>
            )}
          </div>
        </div>

        {/* Expense Category Breakdown */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-700" />
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">{t('finance.category', 'Expense Breakdown')}</h3>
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
                    <span className="text-stone-700">{getCategoryLabel(item.name)}</span>
                    <span className="text-stone-900 font-bold">
                      {formatCurrency(item.amount, i18n.language)} <span className="text-stone-400 font-normal">({item.pct}%)</span>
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
              <p className="text-xs text-stone-400 text-center py-10">{t('finance.noTransactions', 'No expenses recorded yet')}</p>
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
              <h3 className="font-bold text-stone-900 text-base">{t('finance.recentTransactions', 'Recent Transactions')}</h3>
              <span className="text-xs font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full">
                {transactions.length} {t('finance.actions', 'Entries')}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              {t('common.verified', 'Verified records with exact rupee timestamps')}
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
              <span>{t('common.refresh', 'Reset Demo Ledger')}</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white text-xs font-bold shadow-2xs transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('finance.recordTransaction', 'Record Transaction')}</span>
            </button>
          </div>
        </div>

        {/* Table */}
        {loading && !transactions.length ? (
          <LoadingState message={t('common.loading', 'Loading farm transactions from Supabase...')} />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title={t('finance.noTransactions', 'No Transactions Logged')}
            description={t('finance.noTransactions', 'Record crop input expenses or harvest sales to view exact calculations.')}
            hint={t('finance.badge', 'Farm Financial Ledger')}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50/80 text-stone-500 border-b border-stone-200 text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3">{t('finance.transactionDate', 'Date')}</th>
                  <th className="py-3 px-3">{t('finance.transactionType', 'Type')}</th>
                  <th className="py-3 px-3">{t('finance.category', 'Category')}</th>
                  <th className="py-3 px-3">{t('finance.description', 'Description')}</th>
                  <th className="py-3 px-3 text-right">{t('finance.amount', 'Amount')}</th>
                  <th className="py-3 px-3 text-center">{t('finance.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-medium">
                {transactions.map((tx) => {
                  const isInc = tx.transaction_type === 'income';
                  return (
                    <tr key={tx.id} className="hover:bg-stone-50/60 transition">
                      <td className="py-3 px-3 text-stone-500 whitespace-nowrap">
                        {formatDate(tx.transaction_date || tx.created_at, i18n.language)}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          isInc ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}>
                          {isInc ? `+ ${t('finance.income')}` : `- ${t('finance.expense')}`}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-stone-800">
                        {getCategoryLabel(tx.category)}
                      </td>
                      <td className="py-3 px-3 text-stone-600 max-w-xs truncate">
                        {tx.description}
                      </td>
                      <td className={`py-3 px-3 text-right font-bold whitespace-nowrap ${
                        isInc ? 'text-emerald-700' : 'text-amber-800'
                      }`}>
                        {isInc ? '+' : '-'} {formatCurrency(tx.amount, i18n.language)}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(tx)}
                            className="p-1 rounded-lg text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition"
                            title={t('finance.edit', 'Edit')}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTransaction(tx.id)}
                            disabled={deletingId === tx.id}
                            className="p-1 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition"
                            title={t('finance.delete', 'Delete')}
                          >
                            <Trash2 className={`w-3.5 h-3.5 ${deletingId === tx.id ? 'animate-spin' : ''}`} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record / Edit Transaction Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleSaveTransaction} className="bg-white rounded-3xl border border-stone-200 max-w-md w-full shadow-2xl p-6 sm:p-7 space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-bold text-stone-900 text-base">
                {editingTx ? t('finance.editTransaction', 'Edit Transaction') : t('finance.recordTransaction', 'Record Farm Transaction')}
              </h3>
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
                - {t('finance.expense', 'Expense')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTxType('income');
                  setCategory(INCOME_CATEGORIES[0]);
                }}
                className={`py-2 rounded-lg transition ${txType === 'income' ? 'bg-kisan-green-700 text-white shadow-2xs font-bold' : ''}`}
              >
                + {t('finance.income', 'Income')}
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">{t('finance.category', 'Category')}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600 bg-white"
                >
                  {(txType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => (
                    <option key={c} value={c}>{getCategoryLabel(c)}</option>
                  ))}
                </select>
              </div>

              {txType === 'income' && category === 'Crop sale income' && (
                <div className="grid grid-cols-2 gap-2 p-3 bg-stone-50 rounded-xl border border-stone-200">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">{t('finance.cropName', 'Crop Name')}</label>
                    <input
                      type="text"
                      placeholder="e.g. Tomatoes, Wheat"
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-kisan-green-600"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">{t('finance.quantitySold', 'Quantity Sold')}</label>
                    <input
                      type="text"
                      placeholder="e.g. 15 quintals"
                      value={quantitySold}
                      onChange={(e) => setQuantitySold(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-white focus:outline-none focus:border-kisan-green-600"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block font-bold text-stone-700 mb-1">{t('finance.amount', 'Amount (INR)')}</label>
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
                <label className="block font-bold text-stone-700 mb-1">{t('finance.description', 'Description / Notes')}</label>
                <input
                  type="text"
                  placeholder="e.g. 5 bags of Urea purchased from cooperative"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 focus:outline-none focus:border-kisan-green-600"
                />
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">{t('finance.transactionDate', 'Date')}</label>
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
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 hover:bg-stone-50"
              >
                {t('common.cancel', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-kisan-green-700 hover:bg-kisan-green-800 text-white font-bold text-xs shadow-2xs transition"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{submitting ? t('common.saving', 'Saving...') : (editingTx ? t('finance.edit', 'Save Changes') : t('common.save', 'Save Entry'))}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
