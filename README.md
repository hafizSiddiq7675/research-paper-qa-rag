# Research Paper Q&A System

## Demo Video
[Watch Demo Video](https://www.dropbox.com/scl/fi/tr765c0bwnbehgrgv56c9/Screen-Recording-2026-01-07-at-11.37.59-AM.mov?rlkey=1ah796o9nubdnxs6e0v1jtzwq&st=6xxa5s81&dl=0)

A Next.js application that uses RAG (Retrieval Augmented Generation) with Groq API to answer questions about uploaded research papers.

## Features

### Core Features
- **PDF Upload**: Upload multiple research papers via sidebar
- **Document Management**: Select, view, and delete uploaded documents
- **Document-Specific Search**: Search within a specific document or across all documents
- **Vector Search**: Semantic search using embeddings with cosine similarity
- **RAG Pipeline**: Context-aware answers using Groq LLM
- **Source Citations**: View relevant excerpts with source references
- **Modern UI**: Clean, responsive interface with Tailwind CSS

### Advanced RAG Features (NEW)
- **Dual RAG Modes**:
  - **Basic Mode**: Fast 5-chunk retrieval with simple similarity search
  - **Advanced Mode** (default): Enhanced 10-chunk retrieval with intelligent ranking
- **Multi-Query Retrieval**: Automatically generates query variations for better recall
- **Reciprocal Rank Fusion (RRF)**: Combines multiple query results for optimal ranking
- **Section-Aware Retrieval**: Detects and prioritizes specific paper sections (Introduction, Methodology, Results, etc.)
- **Diversity Re-ranking**: Eliminates redundant chunks, maximizes information diversity
- **Citation Extraction**: Automatically extracts references [1], figures, tables, and equations
- **Enhanced Chunking**: 1200-char chunks with 200-char overlap for better context preservation
- **Section Detection**: Preserves academic paper structure with metadata tagging

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **AI/ML**:
  - Groq API (llama-3.3-70b-versatile)
  - Xenova Transformers (all-MiniLM-L6-v2 embeddings)
- **Document Processing**: pdf-parse

## Quick Start

```bash
# 1. Check prerequisites
node -v  # Should be v20.x.x or higher
npm -v   # Should be 10.x.x or higher

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your GROQ_API_KEY

# 4. Run development server
npm run dev

# 5. Open browser at http://localhost:3000
```

## Setup

### Prerequisites

- **Node.js 20.x** or higher (tested with v20.17.0)
- **npm 10.x** or higher (tested with v10.8.2)
- Groq API account (free tier available)

**Check your versions:**
```bash
node -v  # Should show v20.x.x or higher
npm -v   # Should show 10.x.x or higher
```

### 1. Clone or Download the Repository

```bash
cd research-QA
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages:
- Next.js 16, React 19, TypeScript
- Groq SDK for LLM integration
- Xenova Transformers for embeddings
- pdf-parse for PDF processing
- Tailwind CSS for styling

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_MAX_FILE_SIZE=10485760
```

**Getting your Groq API key:**
1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new API key
5. Copy and paste it into `.env.local`

**Note:** The `.env.example` file is provided as a template.

### 4. Run the Application

#### Development Mode (Recommended for testing)

```bash
npm run dev
```

The application will start at [http://localhost:3000](http://localhost:3000)

- Hot reload enabled (changes reflect automatically)
- Better error messages and debugging
- Faster iteration during development

#### Production Mode (Optimized build)

```bash
npm run build  # Build optimized production bundle
npm start      # Start production server
```

The production build:
- Optimized and minified code
- Better performance
- Smaller bundle size
- Runs at [http://localhost:3000](http://localhost:3000)

## Usage Guide

### Step 1: Upload Documents

1. Look for the **sidebar** on the left side of the screen
2. Click the **"+ Upload PDF"** button
3. Select a PDF file (max 10MB) from your computer
4. Wait for the upload to complete (you'll see a success message)
5. The document appears in the sidebar list
6. **Upload multiple documents**: Repeat steps 2-5 to add more papers

**Supported formats:** PDF only (currently)

### Step 2: Select Documents for Search

You have two search modes:

#### A. Search All Documents (Default)
- Don't click on any document
- Your questions will search across **all uploaded papers**
- Results may include content from multiple documents

#### B. Search Specific Document
1. **Click on a document** in the sidebar
2. The selected document turns **blue** with "Selected for search" label
3. Your questions will search **only within that document**
4. To deselect: Click the document again or click **"Search All"** button

### Step 3: Ask Questions

1. Type your question in the **search bar** at the top
   - Examples:
     - "What is the main contribution of this paper?"
     - "Explain the methodology used"
     - "What are the key findings?"
     - "Summarize the introduction"

2. Press **Enter** or click the **search button**

3. Wait for the AI to process your query (usually 2-5 seconds)

### Step 4: View Results

The results section displays:

- **Answer**: AI-generated response based on document content
- **Sources**: List of relevant document sections
- **Excerpts**: Text chunks from the original papers that were used to generate the answer
- **File Names**: Which document each excerpt came from

### Step 5: Manage Documents

#### Delete a Document
1. Hover over a document in the sidebar
2. Click the **trash icon (🗑️)** on the right
3. Confirm deletion (if prompted)
4. All associated data is removed from the system

#### View Document List
- All uploaded documents are visible in the sidebar
- Each shows the filename
- Selected document is highlighted in blue

## Example Workflow

```
1. Upload "machine_learning_paper.pdf"
2. Upload "neural_networks_research.pdf"
3. Click on "machine_learning_paper.pdf" to select it
4. Ask: "What datasets were used in the experiments?"
   → Gets answer ONLY from machine_learning_paper.pdf
5. Click "Search All"
6. Ask: "Compare the approaches to neural network training"
   → Gets answer from BOTH papers
7. Click trash icon to remove "machine_learning_paper.pdf"
```

## How It Works

### RAG Pipeline

#### 1. Document Upload & Processing
- **PDF Parsing**: Text extracted from uploaded PDF files
- **Text Cleaning**: Preserves section headers and academic structure
- **Smart Chunking**:
  - Chunk size: **1200 characters** (optimized for academic papers)
  - Overlap: **200 characters** between chunks for context continuity
  - Paragraph-based splitting at semantic boundaries
  - Section detection: Identifies Abstract, Introduction, Methodology, Results, Discussion, Conclusion
- **Embedding Generation**: Each chunk converted to 384-dimensional vector using Xenova/all-MiniLM-L6-v2
- **Metadata Tagging**: Each chunk tagged with fileName, chunkIndex, and section information

#### 2. Query Processing (Advanced Mode)

**Step 1: Section Detection**
- Analyzes query to detect target section keywords
- Example: "Summarize the introduction" → targets Introduction section

**Step 2A: Section-Aware Search** (if section detected)
- Filters chunks by detected section
- Retrieves top 10 chunks from that section
- Fallback to general search if no section matches

**Step 2B: Multi-Query Retrieval** (if no section detected)
- Generates semantic query variations:
  - Original query
  - Statement form (removes "what is", "how does")
  - "explain [query]" variant
  - "describe [query]" variant
  - Section synonyms (methodology → methods, approach)
- Performs vector search for each variation
- Applies **Reciprocal Rank Fusion (RRF)** to combine results

**Step 3: Diversity Re-ranking**
- Calculates text similarity between retrieved chunks
- Eliminates redundant information
- Maximizes diversity while preserving relevance
- Keeps top 10 diverse chunks

**Step 4: Citation Extraction**
- Extracts references: [1], [2-5], [10]
- Extracts figures: Figure 1, Fig. 2
- Extracts tables: Table 3
- Extracts equations: Eq. (4)

#### 3. Answer Generation
- **Context Assembly**: Top 10 chunks combined as context (Advanced) or 5 chunks (Basic)
- **LLM Query**: Context + query sent to Groq API (llama-3.3-70b-versatile)
- **Response Formatting**: Answer, sources, citations, and excerpts returned to user
- **Source Attribution**: Each chunk includes fileName, section, and chunkIndex

### Performance Improvements

| Metric | Before | After (Advanced) | Improvement |
|--------|--------|------------------|-------------|
| Context chunks | 5 | 10 | +100% |
| Chunk size | 500 chars | 1200 chars | +140% |
| Chunk overlap | 0 | 200 chars | Better continuity |
| Query variations | 1 | 2-5 | Better recall |
| Re-ranking | None | RRF + Diversity | Higher quality |
| Section awareness | No | Yes | Targeted retrieval |
| Citations | Manual | Auto-extracted | Enhanced references |

## API Endpoints

### POST /api/upload
Upload and process PDF files

**Request**: FormData with file
**Response**:
```json
{
  "success": true,
  "fileName": "paper.pdf",
  "documentCount": 15
}
```

### POST /api/query
Query the knowledge base with advanced RAG features

**Request**:
```json
{
  "query": "What is the main contribution of this paper?",
  "filterFileName": "paper.pdf",  // Optional: search specific document
  "useAdvanced": true              // Optional: default true (Advanced mode)
}
```

**Response**:
```json
{
  "answer": "The main contribution is...",
  "sources": [
    {
      "fileName": "paper.pdf",
      "chunkIndex": 0,
      "section": "Introduction"  // NEW: Section metadata
    }
  ],
  "relevantChunks": [
    {
      "text": "Key sentences extracted...",  // NEW: Smart sentence extraction
      "fullText": "Full chunk preview (300 chars)...",
      "fileName": "paper.pdf",
      "section": "Introduction"
    }
  ],
  "citations": [  // NEW: Auto-extracted citations
    {
      "type": "reference",
      "text": "[1]",
      "number": "1"
    },
    {
      "type": "figure",
      "text": "Figure 2",
      "number": "2"
    }
  ],
  "retrievalMethod": "advanced",  // NEW: "advanced" or "basic"
  "chunksRetrieved": 10          // NEW: Actual number of chunks used
}
```

### GET /api/documents
Get list of uploaded documents

**Response**:
```json
{
  "files": ["paper1.pdf", "paper2.pdf"],
  "count": 2
}
```

## Project Structure

```
research-QA/
├── app/
│   ├── api/
│   │   ├── upload/
│   │   │   └── route.ts      # PDF upload & processing endpoint
│   │   ├── query/
│   │   │   └── route.ts      # Query endpoint with Advanced RAG
│   │   └── documents/
│   │       └── route.ts      # Document list endpoint
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main UI
├── components/
│   ├── Sidebar.tsx           # File upload & document management
│   ├── SearchBar.tsx         # Query input with mode selection
│   └── Results.tsx           # Answer display with citations
├── lib/
│   ├── vectorStore.ts        # Vector embeddings, search, RRF, section-aware retrieval
│   ├── ragUtils.ts           # Advanced RAG utilities (NEW)
│   │                         #   - Query expansion
│   │                         #   - Citation extraction
│   │                         #   - Diversity re-ranking
│   │                         #   - Section detection
│   ├── pdfParser.ts          # PDF processing with section preservation
│   └── groqClient.ts         # Groq API integration
└── public/
```

### Key Files Explained

**lib/vectorStore.ts** - Core vector search engine
- `addDocuments()`: Processes and embeds documents with section metadata
- `similaritySearch()`: Basic 5-chunk retrieval
- `advancedSearch()`: Multi-query retrieval with Reciprocal Rank Fusion
- `searchBySection()`: Section-aware targeted retrieval
- `chunkTextWithOverlap()`: Smart chunking with 1200-char size and 200-char overlap

**lib/ragUtils.ts** - Advanced RAG utilities (NEW)
- `generateQueryVariations()`: Creates semantic query variations
- `detectSectionFromQuery()`: Identifies target section from user query
- `extractCitations()`: Extracts references, figures, tables, equations
- `diversityRerank()`: Re-ranks chunks to maximize information diversity
- `extractKeySentences()`: Extracts most important sentences for previews

**app/api/query/route.ts** - Query orchestration
- Section detection logic
- Advanced vs Basic mode switching
- Multi-query retrieval pipeline
- Diversity re-ranking application
- Citation extraction and deduplication

## Limitations

- In-memory vector store (resets on server restart)
- 10MB file size limit
- PDF files only
- Single-session (no user accounts)

## Future Enhancements

### Infrastructure
- [ ] Persistent vector database (Pinecone/Weaviate/Qdrant)
- [ ] Redis caching for embeddings
- [ ] Multi-user support with authentication

### Features
- [ ] Support for more file formats (DOCX, TXT, HTML, arXiv)
- [ ] Chat history and conversation context
- [ ] Export answers as markdown/PDF
- [ ] Highlighting citations in source chunks
- [ ] Interactive citation navigation
- [ ] Document comparison mode
- [ ] Custom chunking strategies per document type
- [ ] Hybrid search (keyword + semantic)

### Advanced RAG
- [ ] Cross-encoder re-ranking for higher precision
- [ ] Dynamic chunk sizing based on content
- [ ] Graph-based citation network
- [ ] Multi-hop reasoning across documents
- [ ] Query decomposition for complex questions
- [ ] Confidence scoring for answers

## Advanced RAG Features Guide

### How to Use Advanced Mode

Advanced mode is **enabled by default** for all queries. It provides significantly better results compared to Basic mode.

#### When Advanced Mode Excels

**Section-Specific Queries** (triggers section-aware retrieval):
- ✅ "Summarize the introduction"
- ✅ "What methodology was used?"
- ✅ "Explain the results section"
- ✅ "What are the conclusions?"
- ✅ "Describe the experimental approach"

**General Queries** (triggers multi-query retrieval):
- ✅ "What is the main contribution?"
- ✅ "How does the proposed method work?"
- ✅ "Compare this with previous approaches"
- ✅ "What are the limitations?"

#### Advanced vs Basic Mode Comparison

| Aspect | Basic Mode | Advanced Mode |
|--------|-----------|---------------|
| Chunks retrieved | 5 | 10 |
| Query processing | Single query | 2-5 variations |
| Ranking | Simple similarity | RRF + Diversity |
| Section awareness | No | Yes |
| Citation extraction | No | Yes |
| Speed | Faster (~1-2s) | Slightly slower (~2-3s) |
| Quality | Good | Excellent |

#### How Query Expansion Works

When you ask: **"What is transformer architecture?"**

The system generates:
1. "What is transformer architecture?" (original)
2. "transformer architecture" (statement form)
3. "explain transformer architecture" (explanation variant)
4. "describe transformer architecture" (description variant)

Then searches with all variants and combines results using RRF for comprehensive coverage.

#### How Section-Aware Retrieval Works

**Query**: "Summarize the methodology"

**Detection**: System identifies "methodology" keyword

**Retrieval**:
1. Filters chunks tagged with "Methodology" section
2. Performs vector search within those chunks
3. Returns top 10 most relevant methodology chunks
4. Falls back to general search if section has no matches

**Result**: Highly targeted, relevant content from the exact section you need.

#### Citation Extraction Examples

The system automatically finds and extracts:

- **References**: `[1]`, `[2-5]`, `[10, 15, 20]`
- **Figures**: `Figure 1`, `Fig. 2`
- **Tables**: `Table 3`
- **Equations**: `Equation (4)`, `Eq. (5)`

These appear in the `citations` array in the response for easy reference.

### Switching to Basic Mode (Optional)

If you need faster responses and don't require advanced features:

**Frontend** (modify request):
```javascript
const response = await fetch('/api/query', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: userQuery,
    useAdvanced: false  // Disable advanced mode
  })
});
```

**Use Basic Mode when**:
- Quick lookups needed
- Simple factual queries
- Testing or debugging
- Latency is critical

## Troubleshooting

**"No documents uploaded yet"**: Upload at least one PDF before querying

**Upload fails**: Check file is PDF and under 10MB

**API errors**: Verify GROQ_API_KEY is set correctly in `.env.local`

**Poor results with section queries**: Ensure your PDF has clear section headers (Abstract, Introduction, etc.). The system looks for standard academic paper formatting.

**Missing citations**: Citations are only extracted if they exist in the retrieved chunks. If the answer doesn't include cited content, the citations array will be empty.

**Slow queries**: Advanced mode takes 2-3 seconds due to multi-query processing. Switch to Basic mode for faster responses if needed.

## License

ISC
