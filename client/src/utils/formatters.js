/**
 * Multilingual Number, Currency, and Date Formatters
 */

export function getLocale(langCode) {
  if (langCode === 'kn-IN' || langCode === 'kn') return 'kn-IN';
  if (langCode === 'hi-IN' || langCode === 'hi') return 'hi-IN';
  return 'en-IN';
}

export function formatCurrency(amount, lang = 'en-IN') {
  if (amount === null || amount === undefined || isNaN(Number(amount))) {
    return '₹0';
  }
  const locale = getLocale(lang);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(Number(amount));
  } catch (e) {
    return `₹${Number(amount).toLocaleString('en-IN')}`;
  }
}

export function formatDate(dateVal, lang = 'en-IN', options = {}) {
  if (!dateVal) return '';
  const locale = getLocale(lang);
  const defaultOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  };
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return new Intl.DateTimeFormat(locale, defaultOptions).format(d);
  } catch (e) {
    return String(dateVal);
  }
}

export function formatNumber(num, lang = 'en-IN', options = {}) {
  if (num === null || num === undefined || isNaN(Number(num))) {
    return '0';
  }
  const locale = getLocale(lang);
  try {
    return new Intl.NumberFormat(locale, options).format(Number(num));
  } catch (e) {
    return Number(num).toLocaleString('en-IN');
  }
}
