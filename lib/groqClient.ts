import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export interface QueryResponse {
  answer: string;
  sources: string[];
}

export async function queryWithRAG(
  query: string,
  context: string[]
): Promise<QueryResponse> {
  try {
    const contextText = context.join('\n\n---\n\n');

    const prompt = `You are a research assistant helping to answer questions about research papers.
Use the following context from research papers to answer the question.
If the answer cannot be found in the context, say so clearly.

Context:
${contextText}

Question: ${query}

Please provide a detailed answer based on the context above. Include specific references to the papers when possible.`;

    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: 'You are a helpful research assistant that answers questions based on provided research paper content. Always cite your sources and be accurate.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 1024,
    });

    const answer = completion.choices[0]?.message?.content || 'No response generated.';

    return {
      answer,
      sources: context.map((ctx, idx) => `Source ${idx + 1}`),
    };
  } catch (error) {
    console.error('Error querying Groq:', error);
    throw new Error('Failed to generate answer');
  }
}
