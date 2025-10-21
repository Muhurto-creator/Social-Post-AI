
import { GoogleGenAI, Chat, GenerateContentResponse, GroundingChunk } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const textModel = "gemini-2.5-flash";
const imageModel = "imagen-4.0-generate-001";

const getPlatformPrompt = (idea: string, tone: string, platform: string): string => {
    switch (platform) {
        case 'LinkedIn':
            return `Based on the following idea or URL: "${idea}", write a long-form, insightful post for LinkedIn with a ${tone} tone. Use professional language, structure it with paragraphs and bullet points for readability. Conclude with a call-to-action or a question to encourage engagement.`;
        case 'Twitter/X':
            return `Based on the following idea or URL: "${idea}", write a short, punchy, and engaging post for Twitter/X with a ${tone} tone. Keep it under 280 characters. Include 1-2 relevant hashtags. Make it attention-grabbing.`;
        case 'Instagram':
            return `Based on the following idea or URL: "${idea}", write a visually-focused caption for Instagram with a ${tone} tone. Start with a strong hook. Include a mix of popular and niche hashtags. Also, create a concise, visually descriptive prompt for an AI image generator that captures the essence of this post. The prompt should be on a new line and start with "IMAGE PROMPT:".`;
        default:
            return idea;
    }
};

export const generatePostText = async (idea: string, tone: string, platform: string): Promise<{ text: string, imagePrompt: string, sources: GroundingChunk[] | undefined }> => {
    try {
        const prompt = getPlatformPrompt(idea, tone, platform);
        const response = await ai.models.generateContent({
            model: textModel,
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const fullText = response.text;
        const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        
        let text = fullText;
        let imagePrompt = `A high-quality, visually appealing image related to: ${idea}`;

        if (platform === 'Instagram') {
            const lines = fullText.split('\n');
            const promptLineIndex = lines.findIndex(line => line.startsWith("IMAGE PROMPT:"));
            if (promptLineIndex !== -1) {
                imagePrompt = lines[promptLineIndex].replace("IMAGE PROMPT:", "").trim();
                text = lines.slice(0, promptLineIndex).join('\n').trim();
            }
        } else {
             imagePrompt = `Create a visually compelling, ${tone.toLowerCase()} image for a social media post about "${idea}"`;
        }

        return { text, imagePrompt, sources };
    } catch (error) {
        console.error(`Error generating text for ${platform}:`, error);
        throw new Error(`Failed to generate text content for ${platform}.`);
    }
};

type AspectRatio = "1:1" | "16:9" | "4:3";

export const generateImage = async (prompt: string, aspectRatio: AspectRatio): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: imageModel,
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio,
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error(`Error generating image with aspect ratio ${aspectRatio}:`, error);
        throw new Error('Failed to generate image.');
    }
};


const chat: Chat = ai.chats.create({
  model: textModel,
  config: {
    systemInstruction: 'You are a friendly and helpful chatbot. Answer the user\'s questions concisely.',
  },
});

export const sendMessageToChat = async (message: string): Promise<AsyncGenerator<GenerateContentResponse>> => {
    return chat.sendMessageStream({ message });
};
