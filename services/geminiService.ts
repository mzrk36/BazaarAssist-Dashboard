
import { GoogleGenAI, Chat, GenerateContentResponse, Content } from "@google/genai";
import { FAQ, Message, Role } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function faqsToContext(faqs: FAQ[]): string {
  if (faqs.length === 0) {
    return "No knowledge base provided.";
  }
  return `
    Please use the following information from the business's knowledge base to answer user questions.
    If the answer is not in this knowledge base, say that you do not have that information.
    --- KNOWLEDGE BASE START ---
    ${faqs.map(faq => `Q: ${faq.question}\nA: ${faq.answer}`).join('\n\n')}
    --- KNOWLEDGE BASE END ---
  `;
}

// FIX: Convert internal message format to Gemini API's history format.
function messagesToHistory(messages: Message[]): Content[] {
  return messages.map(msg => ({
    role: msg.role === Role.ASSISTANT ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));
}

export async function getChatResponseStream(
  userMessage: string,
  history: Message[],
  faqs: FAQ[]
): Promise<AsyncGenerator<string, void, unknown>> {

  const knowledgeBaseContext = faqsToContext(faqs);

  const chat: Chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    // FIX: Pass conversation history to maintain context in multi-turn chats.
    history: messagesToHistory(history),
    config: {
      systemInstruction: `You are BazaarAssist, a friendly and professional customer support and sales assistant for a small business.
      Your goal is to help customers by answering their questions based on the provided knowledge base.
      You must respond in the same language as the user's question. You can handle both English and Urdu.
      Keep your answers concise and helpful.
      ${knowledgeBaseContext}
      `,
    },
  });

  const stream = await chat.sendMessageStream({ message: userMessage });

  async function* generator(): AsyncGenerator<string, void, unknown> {
    for await (const chunk of stream) {
      yield chunk.text;
    }
  }

  return generator();
}
