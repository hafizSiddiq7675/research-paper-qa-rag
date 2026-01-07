export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import - pdf-parse exports as named export in ESM
    const { default: pdf } = await import('pdf-parse') as any;
    const data = await pdf(buffer);
    return data.text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

export function cleanText(text: string): string {
  // Remove excessive whitespace and normalize
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
