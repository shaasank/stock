
const BASE_URL = "https://api.mfapi.in/mf";

export const searchMF = async (query) => {
    try {
        const response = await fetch(`${BASE_URL}/search?q=${query}`);
        if (!response.ok) return [];
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("MF Search Error:", error);
        return [];
    }
};

export const getMFDetails = async (schemeCode) => {
    try {
        const response = await fetch(`${BASE_URL}/${schemeCode}`);
        if (!response.ok) return null;
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("MF Details Error:", error);
        return null;
    }
};

export const calculateCAGR = (currentNav, oldNav, years) => {
    if (!currentNav || !oldNav || !years) return 0;
    // CAGR = (Current / Old) ^ (1/n) - 1
    const cagr = Math.pow(currentNav / oldNav, 1 / years) - 1;
    return (cagr * 100).toFixed(2); // Return as percentage
};

/**
 * Finds the price closest to a specific date in the past.
 * @param {Array} history - Array of { date, nav } sorted desc (standard mfapi response)
 * @param {number} yearsAgo - Number of years to look back
 */
export const getHistoricNav = (history, yearsAgo) => {
    if (!history || history.length === 0) return null;

    const today = new Date();
    const targetDate = new Date(today.setFullYear(today.getFullYear() - yearsAgo));

    // Find the closest entry
    // History is typically sorted latest first.
    const entry = history.find(item => {
        // format is dd-mm-yyyy
        const parts = item.date.split('-');
        const itemDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`); // yyyy-mm-dd
        return itemDate <= targetDate;
    });

    return entry ? parseFloat(entry.nav) : null;
};
