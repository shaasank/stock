export const STOCK_CHECKLIST = [
  { id: 1, text: "ROE > 15% for 5+ years?", category: "Financial Health" },
  { id: 2, text: "ROCE > 20%?", category: "Financial Health" },
  { id: 3, text: "P/E < Industry average?", category: "Valuation" },
  { id: 4, text: "D/E < 1.0?", category: "Financial Health" },
  { id: 5, text: "Debt stable or declining?", category: "Financial Health" },
  { id: 6, text: "Market share growing?", category: "Growth" },
  { id: 7, text: "Has competitive moat?", category: "Business Quality" },
  { id: 8, text: "Management tenure > 5 years?", category: "Management" },
  { id: 9, text: "Insiders buying (not selling)?", category: "Management" },
  { id: 10, text: "Would you buy at 50% lower price?", category: "Psychology" }
];

export const MUTUAL_FUND_CHECKLIST = [
  { id: 1, text: "5Y CAGR > benchmark?", category: "Performance" },
  { id: 2, text: "Sharpe ratio > 0.60?", category: "Risk-Adjusted Return" },
  { id: 3, text: "Expense ratio < 0.75% (equity)?", category: "Cost" },
  { id: 4, text: "Fund manager > 5 years?", category: "Management" },
  { id: 5, text: "AUM > ₹500 Cr?", category: "Liquidity" },
  { id: 6, text: "Max drawdown < -30%?", category: "Risk" },
  { id: 7, text: "Top 2 quartiles historically?", category: "Performance" },
  { id: 8, text: "Direct plan (not Regular)?", category: "Cost" }
];

export const BOND_CHECKLIST = [
  { id: 1, text: "Credit rating AAA or AA+?", category: "Safety" },
  { id: 2, text: "YTM > G-sec yield by 2-3%?", category: "Returns" },
  { id: 3, text: "Maturity matches your need?", category: "Suitability" },
  { id: 4, text: "NOT a callable bond?", category: "Terms" },
  { id: 5, text: "Issuer business stable/growing?", category: "Safety" },
  { id: 6, text: "Can hold to maturity without worry?", category: "Psychology" }
];

export const DECISION_LOGIC = {
  stock: {
    buy: 8, // >= 8 YES
    skip: 6 // < 6 YES
  },
  mutualFund: {
    good: 7, // >= 7 YES
    acceptable: 5, // 5-6 YES
    avoid: 5 // < 5 YES
  },
  bond: {
    strongBuy: 5, // >= 5 YES
    acceptable: 4, // 4 YES
    skip: 4 // < 4 YES
  }
};
