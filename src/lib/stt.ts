// Whisper yedeği: mikrofonu kaydeder, sessizlikte kendiliğinden durur, sesi cihaz içinde yazıya çevirir.

type Phase = "loading" | "listening" | "processing";

let worker: Worker | null = null;
let ready = false;
let pct = 0;
let nextId = 1;
const waiting = new Map<number, { ok: (t: string) => void; fail: (e: string) => void }>();
const progressListeners = new Set<(pct: number, ready: boolean) => void>();

function getWorker() {
  if (worker) return worker;
  worker = new Worker(new URL("./whisper.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (e: MessageEvent<{ type: string; id?: number; text?: string; pct?: number; message?: string }>) => {
    const m = e.data;
    if (m.type === "progress") {
      pct = m.pct ?? pct;
      progressListeners.forEach((f) => f(pct, ready));
    } else if (m.type === "ready") {
      ready = true;
      progressListeners.forEach((f) => f(100, true));
    } else if (m.type === "result" && m.id) {
      waiting.get(m.id)?.ok(m.text ?? "");
      waiting.delete(m.id);
    } else if (m.type === "error") {
      if (m.id && waiting.has(m.id)) {
        waiting.get(m.id)!.fail(m.message ?? "error");
        waiting.delete(m.id);
      } else waiting.forEach((w) => w.fail(m.message ?? "error"));
    }
  };
  return worker;
}

/** Modeli arka planda indirmeye başla (ilk seferde ~250 MB, sonra tarayıcı önbelleğinden) */
export function preloadWhisper() {
  if (!ready) getWorker().postMessage({ type: "load" });
}

export function onWhisperProgress(f: (pct: number, ready: boolean) => void) {
  progressListeners.add(f);
  f(ready ? 100 : pct, ready);
  return () => {
    progressListeners.delete(f);
  };
}

function transcribe(audio: Float32Array) {
  const id = nextId++;
  return new Promise<string>((ok, fail) => {
    waiting.set(id, { ok, fail });
    getWorker().postMessage({ type: "transcribe", id, audio }, [audio.buffer]);
  });
}

async function toMono16k(blob: Blob) {
  const buf = await blob.arrayBuffer();
  const ctx = new AudioContext({ sampleRate: 16000 });
  try {
    const decoded = await ctx.decodeAudioData(buf);
    return new Float32Array(decoded.getChannelData(0));
  } finally {
    ctx.close();
  }
}

/** Yaşlı sesi için ön işleme: alçak uğultuyu kes, baştaki/sondaki sessizliği at, kısık sesi normal seviyeye yükselt */
export function prepareVoice(x: Float32Array, rate = 16000) {
  // 1) 70 Hz yüksek geçiren süzgeç: masa titreşimi, klima uğultusu gider; kalın erkek sesi (~90 Hz+) korunur
  const rc = 1 / (2 * Math.PI * 70);
  const a = rc / (rc + 1 / rate);
  const y = new Float32Array(x.length);
  let px = 0;
  let py = 0;
  for (let i = 0; i < x.length; i++) {
    py = a * (py + x[i] - px);
    px = x[i];
    y[i] = py;
  }
  // 2) 20 ms'lik pencerelerle enerji; en yüksek bölümün %8'inin altındaki baş/son sessizliği kırp (200 ms pay bırak)
  const win = Math.round(rate * 0.02);
  const energies: number[] = [];
  for (let i = 0; i < y.length; i += win) {
    let sum = 0;
    const end = Math.min(y.length, i + win);
    for (let j = i; j < end; j++) sum += y[j] * y[j];
    energies.push(Math.sqrt(sum / Math.max(1, end - i)));
  }
  const loud = Math.max(...energies, 1e-6);
  const gate = loud * 0.08;
  let first = energies.findIndex((e) => e > gate);
  let last = energies.length - 1 - [...energies].reverse().findIndex((e) => e > gate);
  if (first < 0) return y;
  const pad = 10; // 10 × 20 ms
  first = Math.max(0, first - pad);
  last = Math.min(energies.length - 1, last + pad);
  const out = y.slice(first * win, Math.min(y.length, (last + 1) * win));
  // 3) Tepe değeri 0,9'a çek (en fazla 20 kat yükselt; gürültüyü aşırı büyütmesin)
  let peak = 0;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const gain = Math.min(20, 0.9 / Math.max(peak, 1e-4));
  for (let i = 0; i < out.length; i++) out[i] *= gain;
  return out;
}

/** Kısık konuşanlar için mikrofon ayarları: otomatik kazanç açık, tek kanal */
export const MIC: MediaTrackConstraints = { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 };

/** Mikrofon seviyesini 0–1 arası bildirir (ekrandaki dalga gerçek sese göre oynasın) */
export function startMeter(stream: MediaStream, onLevel: (level: number) => void) {
  const ctx = new AudioContext();
  const an = ctx.createAnalyser();
  an.fftSize = 1024;
  ctx.createMediaStreamSource(stream).connect(an);
  const data = new Float32Array(an.fftSize);
  let raf = 0;
  const tick = () => {
    an.getFloatTimeDomainData(data);
    let sum = 0;
    for (const v of data) sum += v * v;
    onLevel(Math.min(1, Math.sqrt(sum / data.length) * 14));
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    ctx.close();
  };
}

export function listenWhisper(opts: {
  onPhase: (p: Phase) => void;
  onFinal: (text: string) => void;
  onError: (err: string) => void;
  onLevel?: (level: number) => void;
}) {
  let stopped = false;
  let finish: () => void = () => {
    stopped = true;
  };

  (async () => {
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: MIC });
    } catch (e) {
      opts.onError((e as DOMException)?.name === "NotAllowedError" ? "not-allowed" : "no-mic");
      return;
    }
    if (stopped) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    getWorker(); // model kayıt sırasında inmeye devam etsin
    preloadWhisper();

    const rec = new MediaRecorder(stream);
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);

    // Sessizlik algılama. Yaşlılar cümle ortasında duraklar: konuşmadan sonra 2 sn sessizlikte dur,
    // hiç konuşmazsa 7 sn bekle, en fazla 15 sn dinle.
    const ctx = new AudioContext();
    const src = ctx.createMediaStreamSource(stream);
    const an = ctx.createAnalyser();
    an.fftSize = 1024;
    src.connect(an);
    const data = new Float32Array(an.fftSize);
    let spoke = false;
    // Ortam gürültüsüne göre eşik: ilk yarım saniyenin ortalamasının 2,5 katı (en az 0,004: kısık sesi de yakala)
    let noise = 0;
    let noiseN = 0;
    let quietSince = performance.now();
    const started = performance.now();
    let raf = 0;
    const tick = () => {
      an.getFloatTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += v * v;
      const rms = Math.sqrt(sum / data.length);
      opts.onLevel?.(Math.min(1, rms * 14));
      const now = performance.now();
      if (now - started < 500) {
        noise += rms;
        noiseN++;
      }
      const threshold = Math.max(0.004, noiseN ? (noise / noiseN) * 2.5 : 0.02);
      if (now - started >= 500 && rms > threshold) {
        spoke = true;
        quietSince = now;
      }
      const silentTooLong = spoke ? now - quietSince > 2000 : now - started > 7000;
      if (silentTooLong || now - started > 15000) return finish();
      raf = requestAnimationFrame(tick);
    };

    finish = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      opts.onLevel?.(0);
      if (rec.state !== "inactive") rec.stop();
    };

    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      ctx.close();
      if (!spoke || !chunks.length) return opts.onFinal("");
      opts.onPhase(ready ? "processing" : "loading");
      try {
        const audio = prepareVoice(await toMono16k(new Blob(chunks, { type: rec.mimeType })));
        const text = await transcribe(audio);
        opts.onFinal(text);
      } catch (err) {
        console.error("[Whisper]", err);
        opts.onError("whisper");
      }
    };

    rec.start(250);
    opts.onPhase("listening");
    raf = requestAnimationFrame(tick);
  })();

  return () => finish();
}
