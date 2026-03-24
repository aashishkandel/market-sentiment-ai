const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
export const MODEL_ID = isMobile 
  ? 'Qwen2-0.5B-Instruct-q4f16_1-MLC' 
  : 'Phi-3.5-mini-instruct-q4f16_1-MLC';

export const MODEL_NAME = isMobile ? 'Qwen2-0.5B' : 'Phi-3.5-mini';

let engine = null;
let loadingPromise = null;
let isDisposed = false;

/**
 * Initialize the WebLLM engine with progress callback
 * @param {function} onProgress - ({ progress, text }) => void
 */
export async function initEngine(onProgress) {
  if (engine && !isDisposed) return engine;
  if (loadingPromise) return loadingPromise;

  if (!navigator.gpu) {
    throw new Error('WebGPU is not available in your browser. If you are on iOS Safari, enable "WebGPU" in Settings > Safari > Advanced > Experimental Features.');
  }

  const { CreateMLCEngine } = await import('@mlc-ai/web-llm');

  loadingPromise = CreateMLCEngine(MODEL_ID, {
    initProgressCallback: (report) => {
      onProgress?.({
        progress: report.progress,
        text: report.text,
      });
    },
  }).then(e => {
    engine = e;
    loadingPromise = null;
    isDisposed = false;
    return e;
  }).catch(err => {
    loadingPromise = null;
    throw err;
  });

  return loadingPromise;
}

/**
 * Stream a completion from the engine
 * @param {Array} messages - OpenAI-style messages array
 * @param {function} onChunk - (chunk: string) => void
 * @returns {Promise<string>} - full response
 */
export async function streamCompletion(messages, onChunk) {
  if (!engine || isDisposed) throw new Error('Engine not initialized or has been disposed');

  try {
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
  } catch (err) {
    if (err.message?.includes('already been disposed') || err.message?.includes('context lost')) {
      isDisposed = true;
      engine = null;
      throw new Error('AI engine was suspended by system. Please try searching again to re-initialize.');
    }
    throw err;
  }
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
  return engine !== null && !isDisposed;
}

export function resetEngine() {
  engine = null;
  loadingPromise = null;
}
