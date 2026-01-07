import { NextRequest, NextResponse } from 'next/server';
import { getVectorStore } from '@/lib/vectorStore';

export const runtime = 'nodejs';

// GET - List all uploaded documents
export async function GET() {
  try {
    const vectorStore = getVectorStore();
    const files = vectorStore.getUploadedFiles();

    return NextResponse.json({
      files,
      count: files.length,
    });
  } catch (error: any) {
    console.error('Error listing documents:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list documents' },
      { status: 500 }
    );
  }
}

// DELETE - Remove a specific document
export async function DELETE(request: NextRequest) {
  try {
    const { fileName } = await request.json();

    if (!fileName) {
      return NextResponse.json(
        { error: 'fileName is required' },
        { status: 400 }
      );
    }

    const vectorStore = getVectorStore();
    vectorStore.removeDocument(fileName);

    return NextResponse.json({
      success: true,
      message: `Document ${fileName} removed successfully`,
      remainingFiles: vectorStore.getUploadedFiles(),
    });
  } catch (error: any) {
    console.error('Error deleting document:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete document' },
      { status: 500 }
    );
  }
}
