import localforage from 'localforage';

const store = localforage.createInstance({
  name: 'market-sentiment',
  storeName: 'sentiment_history',
});

/**
 * Save a sentiment score for a ticker on a given date
 * @param {string} ticker
 * @param {number} score - 0-100
 * @param {string} label - 'Bullish' | 'Bearish' | 'Neutral'
 * @param {string} summary - short AI summary
 */
export async function saveSentiment(ticker, score, label, summary) {
  const key = ticker.toUpperCase();
  const existing = (await store.getItem(key)) || [];
  const entry = {
    date: new Date().toISOString().split('T')[0],
    timestamp: Date.now(),
    score,
    label,
    summary: summary?.slice(0, 200) || '',
  };
  // Deduplicate by date (keep latest of day)
  const filtered = existing.filter((e) => e.date !== entry.date);
  const updated = [...filtered, entry].slice(-60); // keep 60 days
  await store.setItem(key, updated);
  return updated;
}

/**
 * Get historical sentiment for a ticker
 * @param {string} ticker
 * @returns {Promise<Array>}
 */
export async function getSentimentHistory(ticker) {
  return (await store.getItem(ticker.toUpperCase())) || [];
}

/**
 * Get all tracked tickers
 * @returns {Promise<string[]>}
 */
export async function getAllTickers() {
  const keys = await store.keys();
  return keys;
}

/**
 * Clear history for a ticker
 * @param {string} ticker
 */
export async function clearHistory(ticker) {
  await store.removeItem(ticker.toUpperCase());
}

/**
 * Export all data as JSON
 */
export async function exportData() {
  const keys = await store.keys();
  const result = {};
  for (const key of keys) {
    result[key] = await store.getItem(key);
  }
  return result;
}
