import { pipeline } from '@xenova/transformers';

interface Document {
  id: string;
  text: string;
  embedding: number[];
  metadata: {
    fileName: string;
    pageNumber?: number;
    chunkIndex: number;
    section?: string;
  };
}

export class VectorStore {
  private documents: Document[] = [];
  private embedder: any = null;

  async initialize() {
    if (!this.embedder) {
      this.embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    }
  }

  async addDocuments(texts: string[], fileName: string) {
    await this.initialize();

    const fullText = texts.join('\n\n');
    const chunks = this.chunkTextWithOverlap(fullText, 1200, 200);

    for (let i = 0; i < chunks.length; i++) {
      const embedding = await this.createEmbedding(chunks[i].text);

      this.documents.push({
        id: `${fileName}-${i}-${Date.now()}`,
        text: chunks[i].text,
        embedding: Array.from(embedding.data) as number[],
        metadata: {
          fileName,
          chunkIndex: i,
          section: chunks[i].section,
        },
      });
    }
  }

  private detectSection(text: string): string | undefined {
    // Detect common academic section headers
    const sectionPatterns = [
      /^(ABSTRACT|Abstract)/i,
      /^(I+\.|1\.)\s*(INTRODUCTION|Introduction)/i,
      /^(II+\.|2\.)\s*(RELATED WORK|Related Work|Literature Review)/i,
      /^(III+\.|3\.)\s*(METHODOLOGY|Methodology|Methods|Method)/i,
      /^(IV+\.|4\.)\s*(RESULTS|Results|Findings)/i,
      /^(V+\.|5\.)\s*(DISCUSSION|Discussion)/i,
      /^(VI+\.|6\.)\s*(CONCLUSION|Conclusion)/i,
      /^(REFERENCES|References)/i,
      /^(ACKNOWLEDGMENTS?|Acknowledgments?)/i,
    ];

    for (const pattern of sectionPatterns) {
      const match = text.match(pattern);
      if (match) {
        return match[0];
      }
    }

    return undefined;
  }

  private chunkTextWithOverlap(
    text: string,
    chunkSize: number = 1200,
    overlap: number = 200
  ): Array<{ text: string; section?: string }> {
    const chunks: Array<{ text: string; section?: string }> = [];

    // Split by paragraphs first to maintain semantic boundaries
    const paragraphs = text.split(/\n\n+/);

    let currentChunk = '';
    let currentSection: string | undefined = undefined;

    for (const paragraph of paragraphs) {
      const trimmedParagraph = paragraph.trim();
      if (!trimmedParagraph) continue;

      // Check if this paragraph is a section header
      const detectedSection = this.detectSection(trimmedParagraph);
      if (detectedSection) {
        // If we have a chunk, save it before starting new section
        if (currentChunk.length > 0) {
          chunks.push({
            text: currentChunk.trim(),
            section: currentSection
          });
          currentChunk = '';
        }
        currentSection = detectedSection;
        currentChunk = trimmedParagraph + '\n\n';
        continue;
      }

      // Check if adding this paragraph exceeds chunk size
      if ((currentChunk + trimmedParagraph).length > chunkSize && currentChunk.length > 0) {
        chunks.push({
          text: currentChunk.trim(),
          section: currentSection
        });

        // Create overlap by taking last 'overlap' characters
        const overlapText = currentChunk.slice(-overlap);
        currentChunk = overlapText + trimmedParagraph + '\n\n';
      } else {
        currentChunk += trimmedParagraph + '\n\n';
      }
    }

    // Add the last chunk if it exists
    if (currentChunk.trim().length > 0) {
      chunks.push({
        text: currentChunk.trim(),
        section: currentSection
      });
    }

    return chunks;
  }

  private async createEmbedding(text: string) {
    const output = await this.embedder(text, {
      pooling: 'mean',
      normalize: true,
    });
    return output;
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return dotProduct / (magnitudeA * magnitudeB);
  }

  async similaritySearch(query: string, k: number = 5, filterFileName?: string): Promise<Document[]> {
    await this.initialize();

    const queryEmbedding = await this.createEmbedding(query);
    const queryVector = Array.from(queryEmbedding.data) as number[];

    // Filter documents by fileName if specified
    const filteredDocs = filterFileName
      ? this.documents.filter(doc => doc.metadata.fileName === filterFileName)
      : this.documents;

    if (filteredDocs.length === 0) {
      return [];
    }

    const similarities = filteredDocs.map(doc => ({
      document: doc,
      score: this.cosineSimilarity(queryVector, doc.embedding),
    }));

    similarities.sort((a, b) => b.score - a.score);

    return similarities.slice(0, k).map(s => s.document);
  }

  // Advanced: Multi-query retrieval with fusion
  async advancedSearch(
    queries: string[],
    k: number = 10,
    filterFileName?: string
  ): Promise<Document[]> {
    await this.initialize();

    // Get results for each query variant
    const allResults = await Promise.all(
      queries.map(async (query) => {
        const embedding = await this.createEmbedding(query);
        const vector = Array.from(embedding.data) as number[];

        const filteredDocs = filterFileName
          ? this.documents.filter(doc => doc.metadata.fileName === filterFileName)
          : this.documents;

        return filteredDocs.map(doc => ({
          document: doc,
          score: this.cosineSimilarity(vector, doc.embedding),
        }));
      })
    );

    // Reciprocal Rank Fusion (RRF)
    const fusedScores = this.reciprocalRankFusion(allResults);

    return fusedScores.slice(0, k).map(item => item.document);
  }

  // Reciprocal Rank Fusion for combining multiple rankings
  private reciprocalRankFusion(
    resultSets: Array<Array<{ document: Document; score: number }>>
  ): Array<{ document: Document; score: number }> {
    const rrf_k = 60; // RRF constant
    const docScores = new Map<string, number>();
    const docMap = new Map<string, Document>();

    resultSets.forEach(results => {
      // Sort by score
      const sorted = [...results].sort((a, b) => b.score - a.score);

      sorted.forEach((item, rank) => {
        const docId = item.document.id;
        const rrfScore = 1 / (rrf_k + rank + 1);

        docScores.set(docId, (docScores.get(docId) || 0) + rrfScore);
        docMap.set(docId, item.document);
      });
    });

    // Convert to array and sort by fused score
    const fused = Array.from(docScores.entries())
      .map(([docId, score]) => ({
        document: docMap.get(docId)!,
        score,
      }))
      .sort((a, b) => b.score - a.score);

    return fused;
  }

  // Section-aware search
  async searchBySection(
    query: string,
    section: string,
    k: number = 5,
    filterFileName?: string
  ): Promise<Document[]> {
    await this.initialize();

    const queryEmbedding = await this.createEmbedding(query);
    const queryVector = Array.from(queryEmbedding.data) as number[];

    // Filter by section AND fileName
    let filteredDocs = this.documents.filter(doc => {
      const matchesSection = doc.metadata.section?.toLowerCase().includes(section.toLowerCase());
      const matchesFile = !filterFileName || doc.metadata.fileName === filterFileName;
      return matchesSection && matchesFile;
    });

    if (filteredDocs.length === 0) {
      // Fallback to regular search if no section matches
      filteredDocs = filterFileName
        ? this.documents.filter(doc => doc.metadata.fileName === filterFileName)
        : this.documents;
    }

    const similarities = filteredDocs.map(doc => ({
      document: doc,
      score: this.cosineSimilarity(queryVector, doc.embedding),
    }));

    similarities.sort((a, b) => b.score - a.score);

    return similarities.slice(0, k).map(s => s.document);
  }

  getDocumentCount(): number {
    return this.documents.length;
  }

  getUploadedFiles(): string[] {
    const fileNames = new Set(this.documents.map(doc => doc.metadata.fileName));
    return Array.from(fileNames);
  }

  removeDocument(fileName: string): void {
    this.documents = this.documents.filter(doc => doc.metadata.fileName !== fileName);
  }

  clear() {
    this.documents = [];
  }
}

// Singleton instance - use global to persist across hot reloads in dev mode
declare global {
  var vectorStoreInstance: VectorStore | undefined;
}

export function getVectorStore(): VectorStore {
  if (!global.vectorStoreInstance) {
    global.vectorStoreInstance = new VectorStore();
  }
  return global.vectorStoreInstance;
}
