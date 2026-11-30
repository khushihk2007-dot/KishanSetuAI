import { supabase, isConfigured } from '../config/supabase.js';
import { calculateLedgerTotals } from '../controllers/financeController.js';
import { ai, isGeminiConfigured, geminiModel } from '../config/gemini.js';

export const STANDARD_EXPENSE_CATEGORIES = [
  'Seeds',
  'Fertilizers',
  'Pesticides',
  'Labour',
  'Irrigation',
  'Equipment',
  'Transportation',
  'Other expenses',
];

export const STANDARD_INCOME_CATEGORIES = [
  'Crop sale income',
  'Other agricultural income',
];

/**
 * Normalizes input category to standard categories
 */
export function normalizeExpenseCategory(rawCat = '') {
  const c = rawCat.toLowerCase();
  if (c.includes('seed') || c.includes('ಬೀಜ') || c.includes('बीज')) return 'Seeds';
  if (c.includes('fertiliz') || c.includes('urea') || c.includes('dap') || c.includes('ಗೊಬ್ಬರ') || c.includes('खाद')) return 'Fertilizers';
  if (c.includes('pest') || c.includes('insect') || c.includes('ಕೀಟನಾಶಕ') || c.includes('कीटनाशक')) return 'Pesticides';
  if (c.includes('labour') || c.includes('labor') || c.includes('worker') || c.includes('ಕೂಲಿ') || c.includes('मजदूरी') || c.includes('मजदूर')) return 'Labour';
  if (c.includes('irrigat') || c.includes('water') || c.includes('pump') || c.includes('ನೀರಾವರಿ') || c.includes('सिंचाई')) return 'Irrigation';
  if (c.includes('equip') || c.includes('tractor') || c.includes('machin') || c.includes('ಯಂತ್ರ') || c.includes('उपकरण') || c.includes('ट्रैक्टर')) return 'Equipment';
  if (c.includes('transport') || c.includes('fuel') || c.includes('diesel') || c.includes('ಸಾರಿಗೆ') || c.includes('ಡೀಸೆಲ್') || c.includes('परिवहन') || c.includes('डीजल')) return 'Transportation';
  return 'Other expenses';
}

/**
 * Checks if the user message is inquiring about financial totals or summaries
 */
export function isFinanceQuery(message = '') {
  const m = message.toLowerCase();
  const queryTerms = [
    'total expense', 'total income', 'how much did i spend', 'how much have i spent',
    'expenses this month', 'ledger summary', 'my profit', 'net profit', 'farm finance',
    'ಒಟ್ಟು ಖರ್ಚು', 'ಈ ತಿಂಗಳ ಖರ್ಚು', 'ನನ್ನ ಲಾಭ', 'ಒಟ್ಟು ಆದಾಯ',
    'कुल खर्च', 'इस महीने का खर्च', 'मेरा मुनाफा', 'कुल आय', 'लाभ हानि'
  ];
  return queryTerms.some((t) => m.includes(t));
}

/**
 * Checks if the user message is asking to record an income or expense
 */
export function isRecordTransactionIntent(message = '') {
  const m = message.toLowerCase();
  const recordTerms = [
    'spent', 'spend', 'paid', 'bought', 'purchased', 'expense', 'cost',
    'earned', 'received', 'got', 'sold', 'income', 'sale',
    'ಖರ್ಚು', 'ನೀಡಿದೆ', 'ಖರೀದಿಸಿದೆ', 'ಮಾರಾಟ', 'ಗಳಿಸಿದೆ', 'ಬಂದಿದೆ',
    'खर्च', 'खरीदा', 'दिया', 'कमाए', 'बेचा', 'बिक्री', 'मिले'
  ];
  const hasCurrencyIndicator = /\d+/.test(m) && (
    m.includes('rupee') || m.includes('rs') || m.includes('₹') ||
    m.includes('ರೂಪಾಯಿ') || m.includes('ರೂ') ||
    m.includes('रुपये') || m.includes('रु') ||
    m.includes('thousand') || m.includes('hazar') || m.includes('ಸಾವಿರ') || m.includes('हजार')
  );
  return recordTerms.some((t) => m.includes(t)) || hasCurrencyIndicator;
}

/**
 * Deterministic regex extractor for financial transaction details
 */
export function extractTransactionRegex(message = '') {
  const m = message.toLowerCase();

  // 1. Transaction Type
  let transactionType = 'expense';
  if (
    m.includes('earned') || m.includes('received') || m.includes('sold') ||
    m.includes('income') || m.includes('sale') ||
    m.includes('ಮಾರಾಟ') || m.includes('ಗಳಿಸಿದೆ') || m.includes('ಬಂದಿದೆ') ||
    m.includes('कमाए') || m.includes('बेचा') || m.includes('बिक्री') || m.includes('मिले')
  ) {
    transactionType = 'income';
  }

  // 2. Extract Amount
  let amount = null;
  // Match numbers with comma, decimals, or plain numbers followed by currency or preceding currency
  const amtMatch = message.match(/(?:₹|rs\.?|inr)?\s*([0-9]+(?:,[0-9]+)*(?:\.[0-9]+)?)\s*(?:rupees?|rs\.?|₹|ರೂಪಾಯಿ|ರೊ|रुपये|रु)?/i);
  if (amtMatch && amtMatch[1]) {
    const rawNum = parseFloat(amtMatch[1].replace(/,/g, ''));
    if (!isNaN(rawNum) && rawNum > 0) {
      amount = rawNum;
    }
  }

  // Handle words like "15 thousand" / "15 हजार" / "15 ಸಾವಿರ"
  if (!amount) {
    const thousandMatch = message.match(/([0-9]+)\s*(?:thousand|k|hazar|ಸಾವಿರ|हजार)/i);
    if (thousandMatch && thousandMatch[1]) {
      amount = parseFloat(thousandMatch[1]) * 1000;
    }
  }

  // 3. Category & Description
  let category = 'Other expenses';
  let description = '';
  let cropName = null;
  let quantitySold = null;

  if (transactionType === 'income') {
    category = 'Crop sale income';
    // Look for common crops
    const cropMatch = message.match(/(?:selling|sale of|harvest of|ಮಾರಾಟ|ಮಾರಾಟದಿಂದ|बेचकर|बिक्री)\s+([A-Za-z\u0C80-\u0CFF\u0900-\u097F]+)/i) ||
                      message.match(/([A-Za-z\u0C80-\u0CFF\u0900-\u097F]+)\s+(?:sale|harvest|ಮಾರಾಟ|बिक्री)/i);
    if (cropMatch && cropMatch[1]) {
      cropName = cropMatch[1].trim();
      description = `Sale of ${cropName}`;
    } else {
      description = 'Agricultural harvest sale';
    }

    // Check quantity if present (e.g. "15 quintals", "500 kg")
    const qtyMatch = message.match(/(\d+(?:\.\d+)?\s*(?:quintals?|kg|bags?|tonnes?|ಕ್ವಿಂಟಾಲ್|ಕೆಜಿ|क्विंटल|किलो))/i);
    if (qtyMatch) {
      quantitySold = qtyMatch[1];
      description += ` (${quantitySold})`;
    }
  } else {
    category = normalizeExpenseCategory(message);
    description = `${category} expense`;
  }

  return {
    transactionType,
    amount,
    category,
    description,
    cropName,
    quantitySold,
    transactionDate: new Date().toISOString().slice(0, 10),
  };
}

/**
 * Handle finance query asking for summary totals
 */
export async function handleFinanceQueryResponse(message, language = 'en-IN', farmerId = null) {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  let transactions = [];
  if (isConfigured && supabase) {
    let query = supabase.from('farm_transactions').select('*');
    if (farmerId) query = query.eq('farmer_id', farmerId);
    const { data } = await query;
    if (data) transactions = data;
  }

  const totals = calculateLedgerTotals(transactions);
  const now = new Date();
  const currentMonthKey = now.toISOString().slice(0, 7);
  const monthBucket = totals.monthlyTrend.find((m) => m.month === currentMonthKey) || { income: 0, expense: 0 };
  const monthNet = monthBucket.income - monthBucket.expense;

  if (isKn) {
    return `ನಿಮ್ಮ ಕೃಷಿ ಲೆಕ್ಕಪತ್ರದ ಪ್ರಕಾರ, ಈ ತಿಂಗಳ (${currentMonthKey}) ಒಟ್ಟು ಖರ್ಚು ₹${monthBucket.expense.toLocaleString('en-IN')}, ಒಟ್ಟು ಆದಾಯ ₹${monthBucket.income.toLocaleString('en-IN')}, ಮತ್ತು ನಿವ್ವಳ ಲಾಭ ₹${monthNet.toLocaleString('en-IN')} ಆಗಿದೆ. (ಸಮಗ್ರ ಒಟ್ಟು ಖರ್ಚು: ₹${totals.totalExpense.toLocaleString('en-IN')}, ಒಟ್ಟು ಆದಾಯ: ₹${totals.totalIncome.toLocaleString('en-IN')})`;
  }
  if (isHi) {
    return `आपके कृषि लेजर के अनुसार, इस महीने (${currentMonthKey}) का कुल खर्च ₹${monthBucket.expense.toLocaleString('en-IN')}, कुल आय ₹${monthBucket.income.toLocaleString('en-IN')} और शुद्ध लाभ ₹${monthNet.toLocaleString('en-IN')} है। (कुल संचयी खर्च: ₹${totals.totalExpense.toLocaleString('en-IN')}, कुल आय: ₹${totals.totalIncome.toLocaleString('en-IN')})`;
  }
  return `According to your farm ledger, your total expenses for this month (${currentMonthKey}) are ₹${monthBucket.expense.toLocaleString('en-IN')}, total income is ₹${monthBucket.income.toLocaleString('en-IN')}, and net profit is ₹${monthNet.toLocaleString('en-IN')}. (All-time total expenses: ₹${totals.totalExpense.toLocaleString('en-IN')}, total income: ₹${totals.totalIncome.toLocaleString('en-IN')})`;
}

/**
 * Handle recording transaction intent:
 * Extracts transaction details and forms a proposal for explicit farmer confirmation
 */
export async function handleTransactionProposal(message, language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  let extracted = extractTransactionRegex(message);

  // If Gemini is available, refine details with high speed and fallback to regex
  if (isGeminiConfigured && ai) {
    try {
      const prompt = `
Extract agricultural farm ledger transaction details from: "${message}".
Return JSON ONLY:
{
  "transactionType": "expense" or "income",
  "amount": number or null,
  "category": "Seeds"|"Fertilizers"|"Pesticides"|"Labour"|"Irrigation"|"Equipment"|"Transportation"|"Other expenses"|"Crop sale income"|"Other agricultural income",
  "description": string,
  "cropName": string or null,
  "quantitySold": string or null
}
`;
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Timeout')), 3000)
      );
      const aiPromise = ai.models.generateContent({
        model: geminiModel,
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: { responseMimeType: 'application/json', temperature: 0.1 },
      });
      const res = await Promise.race([aiPromise, timeoutPromise]);
      const parsed = JSON.parse(res.text);
      if (parsed.amount && !isNaN(parsed.amount)) extracted.amount = Number(parsed.amount);
      if (parsed.transactionType) extracted.transactionType = parsed.transactionType.toLowerCase();
      if (parsed.category) extracted.category = parsed.category;
      if (parsed.description) extracted.description = parsed.description;
      if (parsed.cropName) extracted.cropName = parsed.cropName;
      if (parsed.quantitySold) extracted.quantitySold = parsed.quantitySold;
    } catch (e) {
      // Regex extraction is ready
    }
  }

  // Check if amount is missing -> ask one question at a time
  if (!extracted.amount) {
    const askMsg = isKn
      ? `ನೀವು ${extracted.category} ಕುರಿತು ವಿವರ ನೀಡಿದ್ದೀರಿ. ದಯವಿಟ್ಟು ಮೊತ್ತವನ್ನು (ರೂಪಾಯಿಗಳಲ್ಲಿ) ತಿಳಿಸಬಹುದೇ?`
      : isHi
      ? `मैंने ${extracted.category} का विवरण नोट किया है। कृपया बताएं कि कितने रुपये की राशि है?`
      : `I noted your entry for ${extracted.category}. Could you please specify the amount in rupees?`;

    return {
      replyText: askMsg,
      transactionProposal: null,
      needsClarification: true,
      pendingField: 'amount',
    };
  }

  // Transaction is complete -> generate proposal for confirmation
  const formattedAmount = `₹${extracted.amount.toLocaleString('en-IN')}`;
  let replyText = '';

  if (extracted.transactionType === 'income') {
    replyText = isKn
      ? `${extracted.cropName || 'ಬೆಳೆ'} ಮಾರಾಟದ ಮೂಲಕ ${formattedAmount} ಆದಾಯದ ನಮೂದನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಕೃಷಿ ಲೆಕ್ಕಪತ್ರದಲ್ಲಿ ಉಳಿಸಲು ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ದೃಢೀಕರಿಸಿ.`
      : isHi
      ? `${extracted.cropName || 'फसल'} बिक्री से ${formattedAmount} की आय का विवरण तैयार किया गया है। लेजर में सहेजने के लिए कृपया पुष्टि करें।`
      : `I have prepared an income entry of ${formattedAmount} for ${extracted.description}. Please confirm to save it to your farm ledger.`;
  } else {
    replyText = isKn
      ? `${extracted.category} ವಿಭಾಗದಡಿ ${formattedAmount} ಖರ್ಚಿನ ನಮೂದನ್ನು ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಕೃಷಿ ಲೆಕ್ಕಪತ್ರದಲ್ಲಿ ಉಳಿಸಲು ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ದೃಢೀಕರಿಸಿ.`
      : isHi
      ? `${extracted.category} श्रेणी के तहत ${formattedAmount} के खर्च का विवरण तैयार किया गया है। लेजर में सहेजने के लिए कृपया पुष्टि करें।`
      : `I have prepared an expense entry of ${formattedAmount} under ${extracted.category}. Please confirm to save it to your farm ledger.`;
  }

  return {
    replyText,
    transactionProposal: {
      transactionType: extracted.transactionType,
      amount: extracted.amount,
      category: extracted.category,
      description: extracted.description,
      cropName: extracted.cropName || null,
      quantitySold: extracted.quantitySold || null,
      transactionDate: extracted.transactionDate || new Date().toISOString().slice(0, 10),
    },
    needsClarification: false,
  };
}
