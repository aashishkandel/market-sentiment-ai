const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
export const MODEL_ID = true
  ? 'Qwen2-0.5B-Instruct-q4f16_1-MLC'
  : 'Phi-3.5-mini-instruct-q4f16_1-MLC'; //TODO: change this later

export const MODEL_NAME = isMobile ? 'Qwen2-0.5B' : 'Phi-3.5-mini';

let engine = null;
let loadingPromise = null;
let errorOccurred = false;

/**
 * Initialize the WebLLM engine with progress callback
 * @param {function} onProgress - ({ progress, text }) => void
 */
export async function initEngine(onProgress) {
  if (engine && !errorOccurred) return engine;
  if (loadingPromise) return loadingPromise;

  if (!navigator.gpu) {
    throw new Error('WebGPU is not available. Please enable it in Safari > Advanced > Experimental Features.');
  }

  const { CreateMLCEngine } = await import('@mlc-ai/web-llm');

  loadingPromise = (async () => {
    try {
      if (engine) {
        console.log('Unloading previous engine...');
        await engine.unload();
      }

      const newEngine = await CreateMLCEngine(MODEL_ID, {
        initProgressCallback: (report) => {
          onProgress?.({
            progress: report.progress,
            text: report.text,
          });
        },
      });

      engine = newEngine;
      errorOccurred = false;
      return engine;
    } catch (err) {
      errorOccurred = true;
      engine = null;
      throw err;
    } finally {
      loadingPromise = null;
    }
  })();

  return loadingPromise;
}

/**
 * Stream a completion from the engine
 * @param {Array} messages - OpenAI-style messages array
 * @param {function} onChunk - (chunk: string) => void
 * @returns {Promise<string>} - full response
 */
export async function streamCompletion(messages, onChunk) {
  if (!engine || errorOccurred) throw new Error('Engine not ready. Please try again.');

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
    const msg = err.message || '';
    if (
      msg.includes('disposed') ||
      msg.includes('deleted') ||
      msg.includes('Tokenizer') ||
      msg.includes('context lost')
    ) {
      errorOccurred = true;
      console.warn('Recoverable Engine Error detected:', msg);
      throw new Error('AI connection was suspended. Please click "Analyze" again to re-connect.');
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
  return engine !== null && !errorOccurred && !loadingPromise;
}

export function resetEngine() {
  engine = null;
  loadingPromise = null;
}
