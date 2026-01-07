import { NextRequest, NextResponse } from 'next/server';
import { parsePDF, cleanText } from '@/lib/pdfParser';
import { getVectorStore } from '@/lib/vectorStore';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Check file type
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Only PDF files are supported' },
        { status: 400 }
      );
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size exceeds 10MB limit' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Parse PDF
    const text = await parsePDF(buffer);
    const cleanedText = cleanText(text);

    // Add to vector store
    const vectorStore = getVectorStore();
    await vectorStore.addDocuments([cleanedText], file.name);

    return NextResponse.json({
      success: true,
      message: 'File uploaded and processed successfully',
      fileName: file.name,
      documentCount: vectorStore.getDocumentCount(),
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process file' },
      { status: 500 }
    );
  }
}
