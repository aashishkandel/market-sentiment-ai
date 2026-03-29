// Multi-source data fetcher for market sentiment
// Runs 5 sources concurrently via Promise.all

const PROXY = 'https://cors-proxy.htmldriven.com/?url='; 
// Alternative if htmldriven fails: 'https://corsproxy.io/?url='
const CORS_PROXY = 'https://corsproxy.io/?url=';

function encode(url) {
  return CORS_PROXY + encodeURIComponent(url);
}

async function fetchRedditWSB(query) {
  try {
    const url = `https://www.reddit.com/r/wallstreetbets/search.json?q=${encodeURIComponent(query)}&sort=new&limit=15&t=week`;
    const res = await fetch(encode(url), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    return (parsed?.data?.children || []).slice(0, 10).map((p) => ({
      source: 'Reddit WSB',
      title: p.data.title,
      text: p.data.selftext?.slice(0, 300) || '',
      score: p.data.score,
      url: `https://reddit.com${p.data.permalink}`,
      time: new Date(p.data.created_utc * 1000).toLocaleDateString(),
    }));
  } catch (e) {
    console.warn('[Reddit WSB] fetch failed:', e.message);
    return [];
  }
}

async function fetchRedditInvesting(query) {
  try {
    const url = `https://www.reddit.com/r/investing/search.json?q=${encodeURIComponent(query)}&sort=new&limit=10&t=week`;
    const res = await fetch(encode(url), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = await res.json();
    return (parsed?.data?.children || []).slice(0, 6).map((p) => ({
      source: 'Reddit Investing',
      title: p.data.title,
      text: p.data.selftext?.slice(0, 250) || '',
      score: p.data.score,
      url: `https://reddit.com${p.data.permalink}`,
      time: new Date(p.data.created_utc * 1000).toLocaleDateString(),
    }));
  } catch (e) {
    console.warn('[Reddit Investing] fetch failed:', e.message);
    return [];
  }
}

async function fetchHackerNews(query) {
  try {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=10`;
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    const data = await res.json();
    return (data.hits || []).slice(0, 8).map((h) => ({
      source: 'Hacker News',
      title: h.title,
      text: h.story_text?.replace(/<[^>]*>/g, '').slice(0, 250) || '',
      score: h.points,
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      time: new Date(h.created_at).toLocaleDateString(),
    }));
  } catch (e) {
    console.warn('[HackerNews] fetch failed:', e.message);
    return [];
  }
}

async function fetchGoogleNews(query) {
  try {
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;
    const res = await fetch(encode(url), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'application/xml');
    const items = Array.from(doc.querySelectorAll('item')).slice(0, 10);
    return items.map((item) => ({
      source: 'Google News',
      title: item.querySelector('title')?.textContent || '',
      text: (item.querySelector('description')?.textContent || '').replace(/<[^>]*>/g, '').slice(0, 250),
      score: null,
      url: item.querySelector('link')?.textContent || '',
      time: item.querySelector('pubDate')?.textContent
        ? new Date(item.querySelector('pubDate').textContent).toLocaleDateString()
        : '',
    }));
  } catch (e) {
    console.warn('[Google News] fetch failed:', e.message);
    return [];
  }
}

async function fetchYahooFinance(query) {
  try {
    const url = `https://finance.yahoo.com/rss/headline?s=${encodeURIComponent(query)}`;
    const res = await fetch(encode(url), { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'application/xml');
    const items = Array.from(doc.querySelectorAll('item')).slice(0, 8);
    return items.map((item) => ({
      source: 'Yahoo Finance',
      title: item.querySelector('title')?.textContent || '',
      text: (item.querySelector('description')?.textContent || '').replace(/<[^>]*>/g, '').slice(0, 250),
      score: null,
      url: item.querySelector('link')?.textContent || '',
      time: item.querySelector('pubDate')?.textContent
        ? new Date(item.querySelector('pubDate').textContent).toLocaleDateString()
        : '',
    }));
  } catch (e) {
    console.warn('[Yahoo Finance] fetch failed:', e.message);
    return [];
  }
}

async function fetchCoinGeckoNews() {
  // Crypto-specific: CoinGecko has a free public status API; fallback for crypto tokens
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/search/trending`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const coins = (data.coins || []).slice(0, 5).map((c) => ({
      source: 'CoinGecko Trending',
      title: `${c.item.name} (${c.item.symbol}) trending at rank #${c.item.market_cap_rank}`,
      text: `Price BTC: ${c.item.price_btc?.toFixed(8)}`,
      score: c.item.score,
      url: `https://www.coingecko.com/en/coins/${c.item.id}`,
      time: new Date().toLocaleDateString(),
    }));
    return coins;
  } catch (e) {
    console.warn('[CoinGecko] fetch failed:', e.message);
    return [];
  }
}

/**
 * Fetch from all sources concurrently and merge results
 * @param {string} query - Ticker or keyword
 * @returns {Promise<{ articles: Array, contextText: string }>}
 */
export async function fetchAllSources(query) {
  const [wsb, investing, hn, gnews, yf, cg] = await Promise.all([
    fetchRedditWSB(query),
    fetchRedditInvesting(query),
    fetchHackerNews(query),
    fetchGoogleNews(query),
    fetchYahooFinance(query),
    fetchCoinGeckoNews(),
  ]);

  const articles = [...wsb, ...investing, ...hn, ...gnews, ...yf, ...cg];

  // Build context text, truncated to save memory
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  let contextText = `Latest news and discussions about "${query}":\n\n`;
  let charCount = contextText.length;
  const limit = isMobile ? 3500 : 12000; // Much smaller for mobile to save KV cache RAM

  for (const art of articles) {
    const entry = `[${art.source}] ${art.title}${art.text ? ' — ' + art.text : ''}\n`;
    if (charCount + entry.length > limit) break;
    contextText += entry;
    charCount += entry.length;
  }

  return { articles, contextText };
}

