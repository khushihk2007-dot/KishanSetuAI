import { supabase, isConfigured } from '../config/supabase.js';
import { generateFinancialGuidance } from '../services/financeInsightsService.js';
import { FALLBACK_TRANSACTIONS } from '../config/mockFallbacks.js';

/**
 * Pure deterministic arithmetic functions (zero AI hallucination)
 */
export function calculateLedgerTotals(transactions = []) {
  let totalIncome = 0;
  let totalExpense = 0;
  const categoryExpenses = {};
  const categoryIncomes = {};
  const monthlyBuckets = {};

  transactions.forEach((tx) => {
    const amt = Number(tx.amount) || 0;
    const type = (tx.transaction_type || '').toLowerCase();
    const cat = tx.category || 'General';
    const dateStr = tx.transaction_date || (tx.created_at ? tx.created_at.slice(0, 10) : '2026-11-01');
    const monthKey = dateStr.slice(0, 7); // 'YYYY-MM'

    if (!monthlyBuckets[monthKey]) {
      monthlyBuckets[monthKey] = { month: monthKey, income: 0, expense: 0 };
    }

    if (type === 'income') {
      totalIncome += amt;
      categoryIncomes[cat] = (categoryIncomes[cat] || 0) + amt;
      monthlyBuckets[monthKey].income += amt;
    } else if (type === 'expense') {
      totalExpense += amt;
      categoryExpenses[cat] = (categoryExpenses[cat] || 0) + amt;
      monthlyBuckets[monthKey].expense += amt;
    }
  });

  const netProfit = totalIncome - totalExpense;
  const profitMarginPct = totalIncome > 0 
    ? Number(((netProfit / totalIncome) * 100).toFixed(1)) 
    : 0;

  const monthlyTrend = Object.values(monthlyBuckets).sort((a, b) => a.month.localeCompare(b.month));

  const expenseBreakdown = Object.entries(categoryExpenses).map(([name, value]) => ({
    name,
    amount: value,
    pct: totalExpense > 0 ? Number(((value / totalExpense) * 100).toFixed(1)) : 0,
  }));

  return {
    totalIncome: Number(totalIncome.toFixed(2)),
    totalExpense: Number(totalExpense.toFixed(2)),
    netProfit: Number(netProfit.toFixed(2)),
    profitMarginPct,
    expenseBreakdown,
    monthlyTrend,
  };
}

/**
 * GET /api/finance/summary
 */
export async function getFinanceSummary(req, res, next) {
  try {
    const language = req.query.language || 'en-IN';

    if (!isConfigured || !supabase) {
      const stats = calculateLedgerTotals(FALLBACK_TRANSACTIONS);
      const guidance = generateFinancialGuidance({
        ...stats,
        transactions: FALLBACK_TRANSACTIONS,
      }, language);
      return res.json({
        success: true,
        stats,
        guidance,
        transactions: FALLBACK_TRANSACTIONS,
        source: 'demo-finance-records',
      });
    }

    let { farmer_id } = req.query;

    if (!farmer_id) {
      const { data: latestFarmer } = await supabase
        .from('farmers')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestFarmer) {
        farmer_id = latestFarmer.id;
      }
    }

    let query = supabase
      .from('farm_transactions')
      .select('*')
      .order('transaction_date', { ascending: false });

    if (farmer_id) {
      query = query.eq('farmer_id', farmer_id);
    }

    const { data: transactions, error } = await query;

    if (error) {
      throw error;
    }

    const stats = calculateLedgerTotals(transactions || []);
    const language = req.query.language || 'en-IN';
    const guidance = generateFinancialGuidance({
      ...stats,
      transactions: transactions || [],
    }, language);

    res.json({
      success: true,
      stats,
      guidance,
      transactions: transactions || [],
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/finance/insights
 */
export async function getFinancialInsights(req, res, next) {
  try {
    let { farmer_id, language = 'en-IN' } = req.query;

    if (!isConfigured || !supabase) {
      const stats = calculateLedgerTotals(FALLBACK_TRANSACTIONS);
      const guidance = generateFinancialGuidance({
        ...stats,
        transactions: FALLBACK_TRANSACTIONS,
      }, language);
      return res.json({
        success: true,
        stats,
        guidance,
      });
    }

    if (!farmer_id) {
      const { data: latestFarmer } = await supabase
        .from('farmers')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestFarmer) {
        farmer_id = latestFarmer.id;
      }
    }

    let query = supabase
      .from('farm_transactions')
      .select('*')
      .order('transaction_date', { ascending: false });

    if (farmer_id) {
      query = query.eq('farmer_id', farmer_id);
    }

    const { data: transactions, error } = await query;
    if (error) throw error;

    const stats = calculateLedgerTotals(transactions || []);
    const guidance = generateFinancialGuidance({
      ...stats,
      transactions: transactions || [],
    }, language);

    res.json({
      success: true,
      data: guidance,
      stats,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/finance/transactions
 */
export async function createTransaction(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.status(503).json({
        success: false,
        error: { message: 'Database service is currently unconfigured.' },
      });
    }

    let {
      farmerId,
      farmId,
      transactionType,
      category,
      amount,
      description,
      transactionDate,
    } = req.body;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Amount must be a positive number.' },
      });
    }

    const cleanType = (transactionType || '').toLowerCase();
    if (cleanType !== 'income' && cleanType !== 'expense') {
      return res.status(400).json({
        success: false,
        error: { message: "transactionType must be either 'income' or 'expense'." },
      });
    }

    if (!farmerId) {
      const { data: latestFarmer } = await supabase
        .from('farmers')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestFarmer) {
        farmerId = latestFarmer.id;
      }
    }

    const cleanDate = transactionDate || new Date().toISOString().slice(0, 10);
    let finalDescription = description ? description.trim() : `${cleanType.toUpperCase()} entry`;
    if (req.body.cropName && !finalDescription.toLowerCase().includes(req.body.cropName.toLowerCase())) {
      finalDescription = `${req.body.cropName}${req.body.quantitySold ? ` (${req.body.quantitySold})` : ''} - ${finalDescription}`;
    }

    const { data: tx, error } = await supabase
      .from('farm_transactions')
      .insert({
        farmer_id: farmerId,
        farm_id: farmId || null,
        transaction_type: cleanType,
        category: category ? category.trim() : (cleanType === 'income' ? 'Crop sale income' : 'Other expenses'),
        amount: numAmount,
        description: finalDescription,
        transaction_date: cleanDate,
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.status(201).json({
      success: true,
      message: 'Transaction saved to farm ledger.',
      data: tx,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/finance/transactions/:id
 * Updates an existing farm transaction
 */
export async function updateTransaction(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.status(503).json({
        success: false,
        error: { message: 'Database service is currently unconfigured.' },
      });
    }

    const { id } = req.params;
    const {
      amount,
      transactionType,
      category,
      description,
      transactionDate,
      farmId,
    } = req.body;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return res.status(400).json({
        success: false,
        error: { message: 'Amount must be a positive number.' },
      });
    }

    const cleanType = (transactionType || 'expense').toLowerCase();
    if (cleanType !== 'income' && cleanType !== 'expense') {
      return res.status(400).json({
        success: false,
        error: { message: "transactionType must be either 'income' or 'expense'." },
      });
    }

    const updatePayload = {
      amount: numAmount,
      transaction_type: cleanType,
      category: category ? category.trim() : (cleanType === 'income' ? 'Crop sale income' : 'Other expenses'),
      description: description ? description.trim() : `${cleanType.toUpperCase()} entry`,
      transaction_date: transactionDate || new Date().toISOString().slice(0, 10),
    };

    if (farmId !== undefined) {
      updatePayload.farm_id = farmId || null;
    }

    const { data: updated, error } = await supabase
      .from('farm_transactions')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: 'Transaction updated successfully.',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * DELETE /api/finance/transactions/:id
 * Deletes a farm transaction
 */
export async function deleteTransaction(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.status(503).json({
        success: false,
        error: { message: 'Database service is currently unconfigured.' },
      });
    }

    const { id } = req.params;

    const { error } = await supabase
      .from('farm_transactions')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: 'Transaction deleted successfully from ledger.',
      id,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/finance/seed-demo
 * Pre-seeds realistic seasonal transactions for Ramesh Patil
 */
export async function seedDemoTransactions(req, res, next) {
  try {
    if (!isConfigured || !supabase) {
      return res.json({
        success: true,
        message: 'Demo farm financial records active (fallback mode)',
        count: FALLBACK_TRANSACTIONS.length,
        data: FALLBACK_TRANSACTIONS,
      });
    }

    let { farmerId } = req.body;

    if (!farmerId) {
      const { data: latestFarmer } = await supabase
        .from('farmers')
        .select('id, farms(id)')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestFarmer) {
        farmerId = latestFarmer.id;
      }
    }

    if (!farmerId) {
      return res.status(400).json({
        success: false,
        error: { message: 'No registered farmer found to seed transactions for.' },
      });
    }

    const demoRecords = [
      {
        farmer_id: farmerId,
        transaction_type: 'expense',
        category: 'Seeds & Saplings',
        amount: 8500,
        description: 'Sugarcane sets (Co 86032 variety) for 2 acres',
        transaction_date: '2026-09-15',
      },
      {
        farmer_id: farmerId,
        transaction_type: 'expense',
        category: 'Fertilizers & Nutrients',
        amount: 14200,
        description: 'DAP, Urea & Potash basal dose',
        transaction_date: '2026-10-02',
      },
      {
        farmer_id: farmerId,
        transaction_type: 'expense',
        category: 'Labor & Weeding',
        amount: 9600,
        description: 'Inter-row weeding and earthing up (8 laborer-days)',
        transaction_date: '2026-10-20',
      },
      {
        farmer_id: farmerId,
        transaction_type: 'expense',
        category: 'Irrigation & Power',
        amount: 6400,
        description: 'Electricity charges & diesel for pump set',
        transaction_date: '2026-11-05',
      },
      {
        farmer_id: farmerId,
        transaction_type: 'income',
        category: 'Government Subsidy',
        amount: 2000,
        description: 'PM-KISAN DBT 17th Installment credited to Aadhaar bank',
        transaction_date: '2026-10-15',
      },
      {
        farmer_id: farmerId,
        transaction_type: 'income',
        category: 'Harvest Sales',
        amount: 48000,
        description: 'Maize grain harvest sale to APMC Mandi (24 quintals @ ₹2,000/qtl)',
        transaction_date: '2026-11-12',
      },
      {
        farmer_id: farmerId,
        transaction_type: 'income',
        category: 'Harvest Sales',
        amount: 35000,
        description: 'Sugarcane factory harvesting advance payment',
        transaction_date: '2026-11-25',
      },
    ];

    // Clear existing for this farmer to prevent endless duplicates
    await supabase.from('farm_transactions').delete().eq('farmer_id', farmerId);

    const { data, error } = await supabase
      .from('farm_transactions')
      .insert(demoRecords)
      .select();

    if (error) {
      throw error;
    }

    res.json({
      success: true,
      message: `Seeded ${data.length} seasonal transactions into farm ledger.`,
      count: data.length,
    });
  } catch (error) {
    next(error);
  }
}
