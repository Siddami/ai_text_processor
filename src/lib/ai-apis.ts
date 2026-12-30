// Chrome's built-in AI APIs: https://developer.chrome.com/docs/ai/built-in-apis

const UNSUPPORTED =
  'needs a recent version of Chrome on a supported device.';

type OnProgress = (percent: number) => void;

// Reports progress only when Chrome still has to download the model
const createMonitor = (status: Availability, onProgress?: OnProgress) =>
  (m: CreateMonitor) => {
    if (status === 'available') return;
    onProgress?.(0);
    m.addEventListener('downloadprogress', (e) => {
      onProgress?.(Math.round(e.loaded * 100));
    });
  };

export async function detectLanguage(
  text: string,
  onProgress?: OnProgress
): Promise<{ detectedLanguage: string; confidence: number }> {
  if (!('LanguageDetector' in self)) {
    throw new Error(`Language detection ${UNSUPPORTED}`);
  }
  const status = await LanguageDetector.availability();
  if (status === 'unavailable') {
    throw new Error('Language detection is not available on this device.');
  }

  const detector = await LanguageDetector.create({
    monitor: createMonitor(status, onProgress),
  });
  const [best] = await detector.detect(text);
  detector.destroy();

  // "und" means Chrome could not tell which language it is
  if (!best?.detectedLanguage || best.detectedLanguage === 'und') {
    throw new Error('Could not detect the language. Try a longer sentence.');
  }

  return {
    detectedLanguage: best.detectedLanguage,
    confidence: best.confidence ?? 0,
  };
}

export async function translateText(
  text: string,
  targetLanguage: string,
  sourceLanguage: string,
  onProgress?: OnProgress
): Promise<string> {
  if (!('Translator' in self)) {
    throw new Error(`Translation ${UNSUPPORTED}`);
  }
  if (sourceLanguage === targetLanguage) {
    throw new Error('The text is already in that language. Pick another one.');
  }

  const options = { sourceLanguage, targetLanguage };
  const status = await Translator.availability(options);
  if (status === 'unavailable') {
    throw new Error('Chrome cannot translate between these two languages.');
  }

  const translator = await Translator.create({
    ...options,
    monitor: createMonitor(status, onProgress),
  });
  const translation = await translator.translate(text);
  translator.destroy();
  return translation;
}

export async function summarizeText(
  text: string,
  onProgress?: OnProgress
): Promise<string> {
  if (!('Summarizer' in self)) {
    throw new Error(`Summarization ${UNSUPPORTED}`);
  }

  // availability() and create() must receive the same options
  const options: SummarizerCreateCoreOptions = {
    type: 'key-points',
    format: 'plain-text',
    length: 'short',
    expectedInputLanguages: ['en'],
    outputLanguage: 'en',
  };
  const status = await Summarizer.availability(options);
  if (status === 'unavailable') {
    throw new Error('Summarization is not available on this device.');
  }

  const summarizer = await Summarizer.create({
    ...options,
    monitor: createMonitor(status, onProgress),
  });
  const summary = await summarizer.summarize(text);
  summarizer.destroy();
  return summary;
}
