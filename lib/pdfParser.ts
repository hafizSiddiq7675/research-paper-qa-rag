export async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import for CommonJS module (server-side only)
    const pdfParse = require('pdf-parse');

    const data = await pdfParse(buffer);
    return cleanText(data.text);
  } catch (error) {
    console.error('Error parsing PDF:', error);
    throw new Error('Failed to parse PDF file');
  }
}

export function cleanText(text: string): string {
  // Preserve section headers and structure while cleaning
  return text
    // Normalize line breaks
    .replace(/\r\n/g, '\n')
    // Preserve section headers (I. INTRODUCTION, 1. Introduction, etc.)
    .replace(/\n([IVX]+\.|\d+\.)\s+([A-Z][A-Z\s]+)\n/g, '\n\n$1 $2\n\n')
    // Preserve common academic section headers
    .replace(/\n(ABSTRACT|INTRODUCTION|METHODOLOGY|RESULTS|DISCUSSION|CONCLUSION|REFERENCES|ACKNOWLEDGMENTS?)\n/gi, '\n\n$1\n\n')
    // Remove excessive whitespace but keep paragraph breaks
    .replace(/[ \t]+/g, ' ')
    // Normalize multiple newlines to max 2
    .replace(/\n{3,}/g, '\n\n')
    // Remove spaces at start/end of lines
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .trim();
}
