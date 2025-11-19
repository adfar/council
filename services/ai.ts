import OpenAI from 'openai';

// We use the OpenAI SDK because OpenRouter is API-compatible
export const createAIClient = (apiKey: string) => {
    return new OpenAI({
        baseURL: 'https://openrouter.ai/api/v1',
        apiKey: apiKey,
        dangerouslyAllowBrowser: true, // We are running in a "Thin Client" mode as requested
        defaultHeaders: {
            'HTTP-Referer': 'https://council-app.com', // Required by OpenRouter
            'X-Title': 'Council AI Platform',
        },
    });
};

export const generateCompletion = async (
    apiKey: string,
    model: string,
    systemPrompt: string,
    userPrompt: string
) => {
    if (!apiKey) throw new Error('API Key is required');

    const client = createAIClient(apiKey);

    try {
        const completion = await client.chat.completions.create({
            model: model,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
        });

        return completion.choices[0]?.message?.content || 'No response generated.';
    } catch (error) {
        console.error('AI Generation Error:', error);
        throw error;
    }
};
