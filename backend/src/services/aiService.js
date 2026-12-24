import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

export const generateAIResponse = async (prompt) => {

    if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing");
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    for (let attempt = 1; attempt <= 3; attempt++) {

        try {
            const response = await ai.models.generateContent({
                model,
                contents: prompt,
                config: {
                    responseMimeType: "application/json"
                }
            });

            return response.text;

        } catch (error) {

            const retryable = [429, 500, 502, 503, 504]
                .includes(error.status);

            if (!retryable || attempt === 3) {
                throw error;
            }

            console.log(`Gemini failed. Retrying attempt ${attempt + 1}...`);

            await new Promise(resolve =>
                setTimeout(resolve, attempt * 2000)
            );
        }
    }
};