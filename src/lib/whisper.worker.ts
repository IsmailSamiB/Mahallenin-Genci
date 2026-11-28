/// <reference lib="webworker" />
// Cihaz içi konuşma tanıma (Whisper base, çok dilli). Arayüz donmasın diye ayrı iş parçacığında çalışır.
import { env, pipeline } from "@huggingface/transformers";

env.allowLocalModels = false;

// small: Türkçede base'den belirgin biçimde daha isabetli (~250 MB, bir kez iner, sonra önbellekten)
const MODEL = "onnx-community/whisper-small";
if (env.backends.onnx.wasm) env.backends.onnx.wasm.numThreads = Math.min(4, navigator.hardwareConcurrency || 2);

type Asr = (audio: Float32Array, opts: Record<string, unknown>) => Promise<{ text: string } | { text: string }[]>;
let asr: Promise<Asr> | null = null;

function load() {
  if (!asr) {
    asr = pipeline("automatic-speech-recognition", MODEL, {
      dtype: "q8",
      device: "wasm",
      progress_callback: (p: { status: string; progress?: number }) => {
        if (p.status === "progress_total") postMessage({ type: "progress", pct: Math.round(p.progress ?? 0) });
      },
    }) as unknown as Promise<Asr>;
    asr.catch(() => {
      asr = null;
    });
  }
  return asr;
}

self.onmessage = async (e: MessageEvent<{ type: "load" } | { type: "transcribe"; id: number; audio: Float32Array }>) => {
  const msg = e.data;
  try {
    if (msg.type === "load") {
      await load();
      postMessage({ type: "ready" });
      return;
    }
    const run = await load();
    postMessage({ type: "ready" });
    const out = await run(msg.audio, { language: "turkish", task: "transcribe" });
    const text = (Array.isArray(out) ? out[0]?.text : out.text) ?? "";
    postMessage({ type: "result", id: msg.id, text: text.trim() });
  } catch (err) {
    postMessage({ type: "error", id: msg.type === "transcribe" ? msg.id : -1, message: String(err) });
  }
};
