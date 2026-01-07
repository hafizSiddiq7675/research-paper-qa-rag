import { NextRequest, NextResponse } from 'next/server';
import { getVectorStore } from '@/lib/vectorStore';
import { queryWithRAG } from '@/lib/groqClient';
import {
  generateQueryVariations,
  detectSectionFromQuery,
  extractCitations,
  diversityRerank,
  extractKeySentences,
} from '@/lib/ragUtils';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const { query, filterFileName, useAdvanced = true } = await request.json();

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    const vectorStore = getVectorStore();

    // Check if there are any documents
    if (vectorStore.getDocumentCount() === 0) {
      return NextResponse.json(
        { error: 'No documents uploaded yet. Please upload research papers first.' },
        { status: 400 }
      );
    }

    let relevantDocs;

    if (useAdvanced) {
      // ADVANCED RAG: Multi-query retrieval with section awareness

      // 1. Detect if query is section-specific
      const targetSection = detectSectionFromQuery(query);

      if (targetSection) {
        // Section-aware search with increased context (10 chunks)
        relevantDocs = await vectorStore.searchBySection(query, targetSection, 10, filterFileName);
      } else {
        // 2. Generate query variations for better recall
        const queryVariations = generateQueryVariations(query);

        // 3. Multi-query retrieval with reciprocal rank fusion (10 chunks)
        relevantDocs = await vectorStore.advancedSearch(
          queryVariations,
          10,
          filterFileName
        );
      }

      // 4. Apply diversity re-ranking to avoid redundant results
      relevantDocs = diversityRerank(relevantDocs, 0.2);

      // Keep top 10 for better context
      relevantDocs = relevantDocs.slice(0, 10);
    } else {
      // BASIC RAG: Simple similarity search (5 chunks)
      relevantDocs = await vectorStore.similaritySearch(query, 5, filterFileName);
    }

    if (relevantDocs.length === 0) {
      return NextResponse.json({
        answer: 'No relevant information found in the uploaded papers.',
        sources: [],
        relevantChunks: [],
        citations: [],
      });
    }

    // Extract text from relevant documents
    const context = relevantDocs.map(doc => doc.text);

    // Query Groq with RAG
    const response = await queryWithRAG(query, context);

    // Extract citations from all relevant chunks
    const allCitations = relevantDocs.flatMap(doc => extractCitations(doc.text));
    const uniqueCitations = Array.from(
      new Map(allCitations.map(c => [c.text, c])).values()
    );

    return NextResponse.json({
      answer: response.answer,
      sources: relevantDocs.map(doc => ({
        fileName: doc.metadata.fileName,
        chunkIndex: doc.metadata.chunkIndex,
        section: doc.metadata.section,
      })),
      relevantChunks: relevantDocs.map(doc => ({
        text: extractKeySentences(doc.text, 3),
        fullText: doc.text.substring(0, 300) + '...',
        fileName: doc.metadata.fileName,
        section: doc.metadata.section,
      })),
      citations: uniqueCitations,
      retrievalMethod: useAdvanced ? 'advanced' : 'basic',
      chunksRetrieved: relevantDocs.length,
    });
  } catch (error: any) {
    console.error('Query error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process query' },
      { status: 500 }
    );
  }
}
