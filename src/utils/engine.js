import { CreateMLCEngine } from '@mlc-ai/web-llm';

const MODEL_ID = 'Phi-3.5-mini-instruct-q4f16_1-MLC';

let engine = null;
let loadingPromise = null;

/**
 * Initialize the WebLLM engine with progress callback
 * @param {function} onProgress - ({ progress, text }) => void
 */
export async function initEngine(onProgress) {
  if (engine) return engine;
  if (loadingPromise) return loadingPromise;

  loadingPromise = CreateMLCEngine(MODEL_ID, {
    initProgressCallback: (report) => {
      onProgress?.({
        progress: report.progress,
        text: report.text,
      });
    },
  });

  engine = await loadingPromise;
  loadingPromise = null;
  return engine;
}

/**
 * Stream a completion from the engine
 * @param {Array} messages - OpenAI-style messages array
 * @param {function} onChunk - (chunk: string) => void
 * @returns {Promise<string>} - full response
 */
export async function streamCompletion(messages, onChunk) {
  if (!engine) throw new Error('Engine not initialized');

  const chunks = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: 0.7,
    max_tokens: 1024,
  });

  let full = '';
  for await (const chunk of chunks) {
    const delta = chunk.choices[0]?.delta?.content || '';
    full += delta;
    onChunk?.(delta);
  }
  return full;
}

/**
 * Run a one-shot completion (no streaming)
 */
export async function runCompletion(messages) {
  if (!engine) throw new Error('Engine not initialized');
  const result = await engine.chat.completions.create({
    messages,
    temperature: 0.3,
    max_tokens: 512,
  });
  return result.choices[0]?.message?.content || '';
}

export function isEngineReady() {
  return engine !== null;
}

export function resetEngine() {
  engine = null;
  loadingPromise = null;
}
