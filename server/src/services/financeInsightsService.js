/**
 * AI-Powered Financial Guidance Service
 * Analyzes verified farm_transactions to generate actionable insights while
 * strictly separating deterministic arithmetic from advisory recommendations.
 */

export function generateFinancialGuidance(ledgerSummary, language = 'en-IN') {
  const isKn = language === 'kn-IN' || language === 'kn';
  const isHi = language === 'hi-IN' || language === 'hi';

  const { totalIncome, totalExpense, netProfit, profitMarginPct, expenseBreakdown, transactions } = ledgerSummary;

  // 1. Compute Deterministic Statistical Facts
  let dominantCategory = null;
  let dominantPct = 0;
  if (expenseBreakdown && expenseBreakdown.length > 0) {
    const sorted = [...expenseBreakdown].sort((a, b) => b.amount - a.amount);
    dominantCategory = sorted[0];
    dominantPct = sorted[0].pct;
  }

  // Find highest single expense transaction
  let highestExpenseTx = null;
  const expenseTxs = (transactions || []).filter(t => t.transaction_type === 'expense');
  if (expenseTxs.length > 0) {
    highestExpenseTx = [...expenseTxs].sort((a, b) => Number(b.amount) - Number(a.amount))[0];
  }

  const factualMetrics = {
    totalIncome,
    totalExpense,
    netProfit,
    profitMarginPct,
    dominantCategoryName: dominantCategory?.name || 'General',
    dominantCategoryAmount: dominantCategory?.amount || 0,
    dominantCategoryPct: dominantPct,
    highestExpenseAmount: highestExpenseTx ? Number(highestExpenseTx.amount) : 0,
    highestExpenseCategory: highestExpenseTx ? highestExpenseTx.category : 'N/A',
    incomeToExpenseRatio: totalExpense > 0 ? (totalIncome / totalExpense).toFixed(2) : 'N/A'
  };

  // 2. Generate Actionable Advisory Insights (in active language)
  const insights = [];

  // Insight A: Dominant Spending Category Analysis
  if (dominantCategory && dominantPct >= 30) {
    const title = isKn
      ? `ಹೆಚ್ಚಿನ ವೆಚ್ಚ: ${dominantCategory.name} (${dominantPct}%)`
      : isHi
      ? `उच्चतम व्यय श्रेणी: ${dominantCategory.name} (${dominantPct}%)`
      : `High Spending Alert: ${dominantCategory.name} (${dominantPct}%)`;

    const desc = isKn
      ? `ನಿಮ್ಮ ಒಟ್ಟು ಕೃಷಿ ವೆಚ್ಚದಲ್ಲಿ ${dominantCategory.name} ವಿಭಾಗವು ಶೇ. ${dominantPct} ರಷ್ಟು ಪಾಲನ್ನು ಹೊಂದಿದೆ (₹${dominantCategory.amount.toLocaleString('en-IN')}). ಸ್ಥಳೀಯ ಕೃಷಿ ಪತ್ತಿನ ಸಹಕಾರಿ ಸಂಘ (PACS) ಮೂಲಕ ರಿಯಾಯಿತಿ ದರದಲ್ಲಿ ಖರೀದಿಸುವುದರಿಂದ ವೆಚ್ಚವನ್ನು ತಗ್ಗಿಸಬಹುದು.`
      : isHi
      ? `आपके कुल कृषि खर्च में ${dominantCategory.name} की हिस्सेदारी ${dominantPct}% (₹${dominantCategory.amount.toLocaleString('en-IN')}) है। स्थानीय प्राथमिक कृषि ऋण समिति (PACS) या किसान उत्पादक संगठन (FPO) के माध्यम से थोक खरीद कर लागत घटाई जा सकती है।`
      : `${dominantCategory.name} accounts for ${dominantPct}% of your total farm expenditure (₹${dominantCategory.amount.toLocaleString('en-IN')}). Consider collective bulk procurement through Primary Agricultural Credit Societies (PACS) or Farmer Producer Organizations (FPOs) to negotiate bulk discounts.`;

    insights.push({
      type: 'warning',
      category: dominantCategory.name,
      title,
      description: desc,
    });
  }

  // Insight B: Net Profitability & Cashflow Risk Assessment
  if (netProfit < 0) {
    const title = isKn
      ? 'ಕಾರ್ಯಕಾರಿ ಬಂಡವಾಳ ಎಚ್ಚರಿಕೆ (ಋಣಾತ್ಮಕ ಲಾಭ)'
      : isHi
      ? 'कार्यशील पूंजी जोखिम (नकारात्मक लाभ)'
      : 'Working Capital Risk: Expenses Exceed Income';

    const desc = isKn
      ? `ಪ್ರಸ್ತುತ ನಿಮ್ಮ ವೆಚ್ಚವು ಆದಾಯಕ್ಕಿಂತ ₹${Math.abs(netProfit).toLocaleString('en-IN')} ಹೆಚ್ಚಾಗಿದೆ. ಮುಂಬರುವ ಬೆಳೆ ಕಟಾವಿನವರೆಗೆ ಬಡ್ಡಿ ರಹಿತ ಕಿಸಾನ್ ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ (KCC) ಯೋಜನೆಯನ್ನು ಬಳಸಿಕೊಳ್ಳುವುದು ಸೂಕ್ತ.`
      : isHi
      ? `वर्तमान में आपका व्यय कुल आय से ₹${Math.abs(netProfit).toLocaleString('en-IN')} अधिक है। आगामी कटाई तक आपातकालीन नकदी प्रबंधन के लिए कम ब्याज वाले किसान क्रेडिट कार्ड (KCC) का लाभ उठाएं।`
      : `Currently, expenses exceed income by ₹${Math.abs(netProfit).toLocaleString('en-IN')}. Maintain liquidity by utilizing interest-subvented Kisan Credit Card (KCC) credit limits rather than informal high-interest loans until harvest sales materialize.`;

    insights.push({
      type: 'risk',
      category: 'Cashflow',
      title,
      description: desc,
    });
  } else if (totalIncome > 0 && profitMarginPct >= 20) {
    const title = isKn
      ? `ಧನಾತ್ಮಕ ಕಾರ್ಯಾಚರಣಾ ಲಾಭ (${profitMarginPct}%)`
      : isHi
      ? `सकारात्मक परिचालन लाभ (${profitMarginPct}%)`
      : `Healthy Farm Profit Margin (${profitMarginPct}%)`;

    const desc = isKn
      ? `ನಿಮ್ಮ ನಿವ್ವಳ ಲಾಭವು ₹${netProfit.toLocaleString('en-IN')} ಆಗಿದೆ. ಈ ಲಾಭಾಂಶವನ್ನು ಹನಿ ನೀರಾವರಿ ಅಥವಾ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಸುಧಾರಣೆಯಲ್ಲಿ ಮರುಹೂಡಿಕೆ ಮಾಡುವುದರಿಂದ ಮುಂದಿನ ಋತುವಿನಲ್ಲಿ ಹೆಚ್ಚಿನ ಉಳಿತಾಯ ಸಾಧ್ಯ.`
      : isHi
      ? `आपका शुद्ध लाभ ₹${netProfit.toLocaleString('en-IN')} है। इस अधिशेष का एक हिस्सा पीएमकेएसवाई सूक्ष्म-सिंचाई या जैविक खाद में पुनर्निवेश करके आगामी लागतों को कम किया जा सकता है।`
      : `Your farm is operating at a solid net profit of ₹${netProfit.toLocaleString('en-IN')}. Consider reinvesting a portion into water-efficient micro-irrigation (PMKSY subsidy) or farmyard composting to lower recurring input costs.`;

    insights.push({
      type: 'success',
      category: 'Profitability',
      title,
      description: desc,
    });
  }

  // Insight C: Input Subsidies Optimization
  const hasIrrigationOrPower = expenseBreakdown?.some(e => e.name === 'Irrigation');
  if (hasIrrigationOrPower) {
    const title = isKn
      ? 'ನೀರಾವರಿ ಸಹಾಯಧನ ಶಿಫಾರಸು (PMKSY)'
      : isHi
      ? 'सिंचाई सब्सिडी अनुशंसा (PMKSY)'
      : 'Irrigation Subsidy Opportunity (PMKSY)';

    const desc = isKn
      ? `ನಿಮ್ಮ ಲೆಕ್ಕಪತ್ರದಲ್ಲಿ ನೀರಾವರಿ ವೆಚ್ಚಗಳು ದಾಖಲಾಗಿವೆ. ಪ್ರಧಾನಮಂತ್ರಿ ಕೃಷಿ ಸಿಂಚಾಯಿ ಯೋಜನೆಯಡಿ ಹನಿ ನೀರಾವರಿಗೆ ಶೇ. 55 ರಷ್ಟು ಸಹಾಯಧನ ಲಭ್ಯವಿದ್ದು, ಕಿಸಾನ್‌ಸೇತು ಮೂಲಕ ನೇರವಾಗಿ ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದು.`
      : isHi
      ? `आपके बहीखाते में सिंचाई खर्च दर्ज है। पीएमकेएसवाई (प्रति बूंद अधिक फसल) के तहत ड्रिप/स्प्रिंकलर सिंचाई पर 55% तक सरकारी सब्सिडी उपलब्ध है, जिसके लिए आप किसानसेतु से तुरंत आवेदन कर सकते हैं।`
      : `Your ledger records recurring irrigation expenditure. Under PMKSY (Per Drop More Crop), small farmers qualify for up to 55% benchmark subsidy on drip/sprinkler systems. Apply directly via KisanSetu to lower long-term water and electricity costs.`;

    insights.push({
      type: 'opportunity',
      category: 'Subsidies',
      title,
      description: desc,
    });
  }

  // Fallback if no specific insights triggered
  if (insights.length === 0) {
    insights.push({
      type: 'info',
      category: 'Bookkeeping',
      title: isKn ? 'ಖರ್ಚು-ವೆಚ್ಚಗಳನ್ನು ನಿರಂತರವಾಗಿ ದಾಖಲಿಸಿ' : isHi ? 'नियमित बहीखाता प्रविष्टि' : 'Continuous Farm Bookkeeping',
      description: isKn 
        ? 'ನಿಮ್ಮ ಬೀಜ, ಗೊಬ್ಬರ ಮತ್ತು ಮಾರಾಟದ ಪ್ರತಿಯೊಂದು ವಹಿವಾಟನ್ನು ದಾಖಲಿಸುತ್ತಾ ಸಾಗಿ. ಹೆಚ್ಚಿನ ದಾಖಲೆಗಳು ನಿಖರವಾದ ಆರ್ಥಿಕ ವಿಶ್ಲೇಷಣೆಗೆ ನೆರವಾಗುತ್ತವೆ.'
        : isHi
        ? 'अपनी खाद, बीज, मजदूरी और उपज बिक्री को नियमित रूप से दर्ज करते रहें। अधिक प्रविष्टियों से सटीक वित्तीय मार्गदर्शन प्राप्त होता है।'
        : 'Continue logging all seed, fertilizer, wage, and harvest transactions. Regular entries yield more granular cost-optimization guidance.'
    });
  }

  return {
    factualMetrics,
    insights,
    disclaimer: isKn 
      ? 'ಗಮನಿಸಿ: ಎಲ್ಲಾ ಮೊತ್ತಗಳನ್ನು ನಿಮ್ಮ ಲೆಡ್ಜರ್ ಆಧಾರದಲ್ಲಿ ಲೆಕ್ಕಹಾಕಲಾಗಿದೆ. AI ಸಲಹೆಗಳು ಕೃಷಿ ನಿರ್ವಹಣಾ ಮಾರ್ಗದರ್ಶನಕ್ಕಾಗಿ ಮಾತ್ರ, ಯಾವುದೇ ಲಾಭದ ಭರವಸೆಯಲ್ಲ.'
      : isHi
      ? 'सूचना: सभी आंकड़े आपके बहीखाते से लिए गए हैं। एआई सुझाव केवल सूचनात्मक मार्गदर्शन हैं, लाभ की गारंटी नहीं।'
      : 'Note: All totals are computed strictly from your stored ledger. AI suggestions are informational guidance, not commercial profit guarantees.'
  };
}
