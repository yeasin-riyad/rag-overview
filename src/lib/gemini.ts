
import { GoogleGenAI } from "@google/genai";

const EMBEDDING_MODEL = "gemini-embedding-001";
const CHAT_MODEL = "gemini-3.8-flash";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

// Generate embeddings
export async function embed(
  texts: string[],
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_DOCUMENT"
): Promise<number[][]> {
  if (texts.length === 0) return [];

  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: texts,
    config: {
      taskType,
      outputDimensionality: 1536,
    },
  });

  return (response.embeddings ?? []).map((item) => {
    if (!item.values) {
      throw new Error("Failed to generate embedding");
    }

    return item.values;
  });
}

// Ask questions using document context
export async function ask(
  query: string,
  contextChunks: string[],
): Promise<string> {
  const context =
    contextChunks.length > 0
      ? contextChunks.join("\n\n")
      : "(No matching passages were found in the document.)";

  const response = await ai.models.generateContent({
    model: CHAT_MODEL,

    contents: `Context:
${context}

Question: ${query}`,

    config: {
      temperature: 0.2,

      systemInstruction: `
        You answer questions using only the context passages provided.

        If the context does not contain enough information, say:
        "I could not find that information in the supplied document context."

        Do not invent facts beyond the context.
      `,
    },
  });

  return response.text ?? "";
}
