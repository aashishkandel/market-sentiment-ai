/**
 * Standardized sentiment parser for the application
 * Extracts score and label from AI generated text
 */
export function parseSentiment(text) {
  if (!text) return null;
  
  // Look for "Sentiment Score: XX" or "Score: XX"
  const m = text.match(/sentiment[^\d]*?(\d{1,3})/i) || text.match(/score[:\s]+(\d{1,3})/i);
  
  if (m) {
    const s = parseInt(m[1]);
    if (s >= 0 && s <= 100) {
      return { 
        score: s, 
        label: s >= 60 ? 'Bullish' : s <= 40 ? 'Bearish' : 'Neutral' 
      };
    }
  }
  
  return null;
}
