'use client';

interface Source {
  fileName: string;
  chunkIndex: number;
}

interface RelevantChunk {
  text: string;
  fileName: string;
}

interface ResultsProps {
  answer: string;
  sources: Source[];
  relevantChunks: RelevantChunk[];
  query: string;
}

export default function Results({ answer, sources, relevantChunks, query }: ResultsProps) {
  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-2">Question</h3>
        <p className="text-gray-300">{query}</p>
      </div>

      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-4">Answer</h3>
        <div className="prose prose-invert max-w-none">
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">{answer}</p>
        </div>
      </div>

      {sources.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Sources</h3>
          <div className="space-y-2">
            {sources.map((source, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 text-sm text-gray-400"
              >
                <svg
                  className="w-4 h-4 text-blue-400"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9 2a2 2 0 00-2 2v8a2 2 0 002 2h6a2 2 0 002-2V6.414A2 2 0 0016.414 5L14 2.586A2 2 0 0012.586 2H9z" />
                  <path d="M3 8a2 2 0 012-2v10h8a2 2 0 01-2 2H5a2 2 0 01-2-2V8z" />
                </svg>
                <span className="text-white">{source.fileName}</span>
                <span>- Chunk {source.chunkIndex + 1}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {relevantChunks.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
          <h3 className="text-lg font-semibold text-white mb-4">Relevant Excerpts</h3>
          <div className="space-y-4">
            {relevantChunks.map((chunk, idx) => (
              <div
                key={idx}
                className="bg-gray-900 rounded-lg p-4 border border-gray-700"
              >
                <p className="text-sm text-gray-400 mb-2">{chunk.fileName}</p>
                <p className="text-gray-300 text-sm leading-relaxed">{chunk.text}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
