interface TranscriptPanelProps {
  transcript: string
  interimTranscript: string
  detectedWords: string[]
  isListening: boolean
}

export function TranscriptPanel({
  transcript,
  interimTranscript,
  detectedWords,
  isListening,
}: TranscriptPanelProps) {
  const displayTranscript = transcript.slice(-120)
  const truncated = transcript.length > 120

  return (
    <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
      {isListening ? (
        <>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs text-gray-500">Listening...</span>
          </div>
          <p className="text-sm text-gray-700 min-h-[2rem]">
            {truncated && <span className="text-gray-400">…</span>}
            {displayTranscript}
            <span className="text-gray-400 italic">{interimTranscript}</span>
          </p>
          {detectedWords.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {detectedWords.map((word, i) => (
                <span
                  key={`${word}-${i}`}
                  className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full"
                >
                  {word}
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-gray-400">
          Tap &ldquo;Start Listening&rdquo; to enable auto-detection
        </p>
      )}
    </div>
  )
}
