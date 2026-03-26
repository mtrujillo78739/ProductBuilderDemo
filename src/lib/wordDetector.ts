function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[""]/g, '"')
    .trim()
}

export function detectWords(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>,
): string[] {
  const normalizedTranscript = normalizeText(transcript)
  const detected: string[] = []

  for (const word of cardWords) {
    if (alreadyFilled.has(word.toLowerCase())) continue
    const normalizedWord = normalizeText(word)

    if (normalizedWord.includes(' ')) {
      if (normalizedTranscript.includes(normalizedWord)) {
        detected.push(word)
      }
    } else {
      const regex = new RegExp(`\\b${escapeRegex(normalizedWord)}\\b`, 'i')
      if (regex.test(normalizedTranscript)) {
        detected.push(word)
      }
    }
  }

  return detected
}

export const WORD_ALIASES: Record<string, string[]> = {
  'ci/cd': ['ci cd', 'cicd', 'continuous integration'],
  'mvp': ['minimum viable product', 'm.v.p.'],
  'roi': ['return on investment', 'r.o.i.'],
  'api': ['a.p.i.'],
  'devops': ['dev ops', 'dev-ops'],
}

export function detectWordsWithAliases(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>,
): string[] {
  const detected = detectWords(transcript, cardWords, alreadyFilled)
  const detectedLower = new Set(detected.map(w => w.toLowerCase()))

  for (const word of cardWords) {
    if (alreadyFilled.has(word.toLowerCase())) continue
    if (detectedLower.has(word.toLowerCase())) continue

    const aliases = WORD_ALIASES[word.toLowerCase()]
    if (aliases) {
      const normalizedTranscript = normalizeText(transcript)
      for (const alias of aliases) {
        if (normalizedTranscript.includes(alias)) {
          detected.push(word)
          detectedLower.add(word.toLowerCase())
          break
        }
      }
    }
  }

  return detected
}
