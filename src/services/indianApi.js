/**
 * Service to interact with stock.indianapi.in
 */

const BASE_URL = "https://stock.indianapi.in";

export const getStockDetails = async (symbol, apiKey) => {
    if (!apiKey) return null;

    try {
        const response = await fetch(`${BASE_URL}/stock?name=${symbol}`, {
            headers: {
                "X-Api-Key": apiKey
            }
        });

        if (!response.ok) {
            console.warn("Stock API Error:", response.status);
            return null;
        }

        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Failed to fetch stock details:", error);
        return null;
    }
};
