/**
 * Service to interact with OpenRouter API
 */

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export const getAnalysis = async (stockSymbol, apiKey, years, stockData = null) => {
  if (!apiKey) throw new Error("API Key is missing");

  // Using a model that might have better reasoning or online capabilities if available.
  // We'll stick to a free/cheap default but handle errors better.
  const model = "nvidia/nemotron-3-nano-30b-a3b:free";

  let dataContext = "";
  if (stockData) {
    dataContext = `
    REAL-TIME FINANCIAL DATA FROM API (Use this strictly for the checklist):
    ${JSON.stringify(stockData, null, 2)}
    
    If the data contains values for ROE, ROCE, Debt, Growth, Price, PE, etc., usage them directly to Answer Yes/No/Pass/Fail.
    `;
  }

  const prompt = `
  You are a strict, "Business-First" stock market analyst. 
  Analyze the stock "${stockSymbol}" (Indian Stock Market context if applicable, or generic) based ONLY on the following 10-point checklist. 
  
  User Investment Horizon: ${years} years.
  ${dataContext}
  
  The 10-Point Checklist:
  1. Business First: Simple, understandable, boring, repeatable? (Yes/No)
  2. Competitive Advantage (MOAT): Strong brand, cost advantage, network effect? (High/Medium/Low)
  3. Financial Health: Revenue/Profit growth > 10% CAGR? (Yes/No/Mixed)
  4. Return Ratios: ROE & ROCE > 15% consistently? (Yes/No)
  5. Debt Check: Debt/Equity < 0.5? Interest Coverage > 3? (Safe/Risky)
  6. Cash Flow: Operating Cash Flow > Net Profit? FCF positive? (Yes/No)
  7. Management Quality: High promoter holding? Transparent? (Good/Concern)
  8. Valuation: PE vs Industry? PEG < 1.5? (Overvalued/Fair/Undervalued)
  9. Technical Timing: Above 200 DMA? (Good Entry/Wait)
  10. Sector & Macro: Growing sector? Tailwinds? (Positive/Negative)

  Provide the output in valid JSON format:
  {
    "summary": "Short summary of the business...",
    "recommendation": "BUY" | "WAIT" | "AVOID",
    "checklist": [
      { "id": 1, "point": "Business First", "status": "Pass/Fail", "details": "Explanation..." },
      ... (for all 10 points)
    ],
    "price_prediction_percentage": "Estimated % return over ${years} years (conservative)"
  }
  `;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "Stock Analysis App",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": model,
        "messages": [
          { "role": "user", "content": prompt }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("API Error details:", data);
      throw new Error(data.error?.message || `API Error: ${response.status}`);
    }

    if (!data.choices || data.choices.length === 0) {
      console.error("Unexpected API response:", data);
      throw new Error("No response from AI. Try a different stock or check API limits.");
    }

    const content = data.choices[0].message.content;

    // Extract JSON from code block if present
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return JSON.parse(content);

  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

export const getSuggestions = async (amount, years, apiKey) => {
  const prompt = `
    Suggest 3 Indian stocks that strict PASS the following "Business First" criteria for a ${years}-year investment of amount ${amount}.
    Criteria: ROE > 15%, ROCE > 15%, Debt/Equity < 0.5, Consistent Profit Growth.
    Return JSON: { "suggestions": [{ "symbol": "RELIANCE", "name": "Reliance Industries", "reason": "..." }] }
    `;

  try {
    const response = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "http://localhost:5173",
        "X-Title": "Stock Analysis App",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "model": "nvidia/nemotron-3-nano-30b-a3b:free", // Use stable model
        "messages": [{ "role": "user", "content": prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Suggestions API Error:", data);
      throw new Error(data.error?.message || "Failed to fetch suggestions");
    }

    if (!data.choices || !data.choices.length) {
      throw new Error("No response from AI provider");
    }

    const content = data.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);

    try {
      return jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(content);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, content);
      throw new Error("AI returned invalid data format. Please try again.");
    }

  } catch (e) {
    console.error(e);
    throw e;
  }
}
