// RAG Utility Functions for Enhanced Retrieval

export interface Citation {
  type: 'reference' | 'figure' | 'table' | 'equation';
  text: string;
  number?: string;
}

/**
 * Extract citations from text
 */
export function extractCitations(text: string): Citation[] {
  const citations: Citation[] = [];

  // Extract reference citations like [1], [2-5], [10]
  const refPattern = /\[(\d+(?:-\d+)?(?:,\s*\d+(?:-\d+)?)*)\]/g;
  let match;
  while ((match = refPattern.exec(text)) !== null) {
    citations.push({
      type: 'reference',
      text: match[0],
      number: match[1],
    });
  }

  // Extract figure references
  const figPattern = /(?:Figure|Fig\.?)\s+(\d+)/gi;
  while ((match = figPattern.exec(text)) !== null) {
    citations.push({
      type: 'figure',
      text: match[0],
      number: match[1],
    });
  }

  // Extract table references
  const tablePattern = /Table\s+(\d+)/gi;
  while ((match = tablePattern.exec(text)) !== null) {
    citations.push({
      type: 'table',
      text: match[0],
      number: match[1],
    });
  }

  // Extract equation references
  const eqPattern = /(?:Equation|Eq\.?)\s+\((\d+)\)/gi;
  while ((match = eqPattern.exec(text)) !== null) {
    citations.push({
      type: 'equation',
      text: match[0],
      number: match[1],
    });
  }

  return citations;
}

/**
 * Generate query variations for better retrieval
 */
export function generateQueryVariations(query: string): string[] {
  const variations: string[] = [query]; // Always include original

  // Convert question to statement form
  if (query.toLowerCase().startsWith('what is')) {
    variations.push(query.replace(/^what is/i, '').trim());
  }

  if (query.toLowerCase().startsWith('how does')) {
    variations.push(query.replace(/^how does/i, '').trim() + ' mechanism');
  }

  // Add "explain" variation
  if (!query.toLowerCase().includes('explain')) {
    variations.push(`explain ${query}`);
  }

  // Add "describe" variation
  if (!query.toLowerCase().includes('describe')) {
    variations.push(`describe ${query}`);
  }

  // Section-specific variations
  if (query.toLowerCase().includes('introduction')) {
    variations.push(query.replace(/introduction/i, 'overview'));
    variations.push(query.replace(/introduction/i, 'background'));
  }

  if (query.toLowerCase().includes('methodology')) {
    variations.push(query.replace(/methodology/i, 'methods'));
    variations.push(query.replace(/methodology/i, 'approach'));
  }

  if (query.toLowerCase().includes('conclusion')) {
    variations.push(query.replace(/conclusion/i, 'findings'));
    variations.push(query.replace(/conclusion/i, 'results'));
  }

  // Remove duplicates
  return Array.from(new Set(variations));
}

/**
 * Detect section from query
 */
export function detectSectionFromQuery(query: string): string | null {
  const lowerQuery = query.toLowerCase();

  const sectionKeywords = [
    { keywords: ['abstract', 'summary', 'overview'], section: 'abstract' },
    { keywords: ['introduction', 'background', 'context'], section: 'introduction' },
    { keywords: ['related work', 'literature', 'prior work'], section: 'related work' },
    { keywords: ['methodology', 'method', 'approach', 'technique'], section: 'methodology' },
    { keywords: ['result', 'finding', 'outcome', 'performance'], section: 'results' },
    { keywords: ['discussion', 'analysis', 'interpretation'], section: 'discussion' },
    { keywords: ['conclusion', 'summary', 'future work'], section: 'conclusion' },
  ];

  for (const { keywords, section } of sectionKeywords) {
    if (keywords.some(keyword => lowerQuery.includes(keyword))) {
      return section;
    }
  }

  return null;
}

/**
 * Calculate relevance diversity score
 */
export function calculateDiversityScore(texts: string[]): number {
  if (texts.length < 2) return 1.0;

  let totalSimilarity = 0;
  let comparisons = 0;

  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const similarity = simpleTextSimilarity(texts[i], texts[j]);
      totalSimilarity += similarity;
      comparisons++;
    }
  }

  const avgSimilarity = totalSimilarity / comparisons;
  // Return diversity (inverse of similarity)
  return 1 - avgSimilarity;
}

/**
 * Simple text similarity using token overlap
 */
function simpleTextSimilarity(text1: string, text2: string): number {
  const tokens1 = new Set(text1.toLowerCase().split(/\s+/));
  const tokens2 = new Set(text2.toLowerCase().split(/\s+/));

  const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
  const union = new Set([...tokens1, ...tokens2]);

  return intersection.size / union.size;
}

/**
 * Re-rank chunks by adding diversity bonus
 */
export function diversityRerank<T extends { text: string }>(
  chunks: T[],
  diversityWeight: number = 0.3
): T[] {
  if (chunks.length <= 1) return chunks;

  const selected: T[] = [chunks[0]]; // Always take top result
  const remaining = chunks.slice(1);

  while (remaining.length > 0 && selected.length < chunks.length) {
    let bestIndex = 0;
    let bestScore = -Infinity;

    for (let i = 0; i < remaining.length; i++) {
      // Calculate diversity from already selected chunks
      const diversityScores = selected.map(s =>
        1 - simpleTextSimilarity(s.text, remaining[i].text)
      );
      const avgDiversity = diversityScores.reduce((a, b) => a + b, 0) / diversityScores.length;

      // Original ranking score (position-based)
      const rankScore = 1 / (i + 2); // +2 to avoid division by zero

      // Combined score
      const combinedScore = (1 - diversityWeight) * rankScore + diversityWeight * avgDiversity;

      if (combinedScore > bestScore) {
        bestScore = combinedScore;
        bestIndex = i;
      }
    }

    selected.push(remaining[bestIndex]);
    remaining.splice(bestIndex, 1);
  }

  return selected;
}

/**
 * Extract key sentences from chunks for preview
 */
export function extractKeySentences(text: string, maxSentences: number = 2): string {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];

  // Prioritize sentences with citations or important keywords
  const scored = sentences.map(sentence => {
    let score = 0;

    // Has citations
    if (/\[\d+\]/.test(sentence)) score += 2;

    // Has important keywords
    if (/\b(propose|introduce|demonstrate|show|find|result)\b/i.test(sentence)) score += 1;

    // Longer sentences tend to be more informative
    score += sentence.length / 200;

    return { sentence: sentence.trim(), score };
  });

  // Sort by score and take top sentences
  const topSentences = scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .map(s => s.sentence);

  return topSentences.join(' ');
}
