// Browser STT/TTS helpers.
// Voice cloning is out of scope for this prototype — we use the system voice as a stand-in,
// preferring a Hindi/Indian-English voice when available.

export interface RecognizerHandlers {
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (err: string) => void;
  onEnd: () => void;
}

type AnyWindow = typeof window & {
  SpeechRecognition?: any;
  webkitSpeechRecognition?: any;
};

export function speechSupported(): boolean {
  if (typeof window === "undefined") return false;
  const w = window as AnyWindow;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function makeRecognizer(lang = "en-IN", handlers?: Partial<RecognizerHandlers>) {
  if (typeof window === "undefined") return null;
  const w = window as AnyWindow;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = false;
  rec.interimResults = true;

  rec.onresult = (e: any) => {
    let transcript = "";
    let isFinal = false;
    for (let i = 0; i < e.results.length; i++) {
      transcript += e.results[i][0].transcript;
      if (e.results[i].isFinal) isFinal = true;
    }
    handlers?.onResult?.(transcript.trim(), isFinal);
  };
  rec.onerror = (e: any) => handlers?.onError?.(e.error || "unknown");
  rec.onend = () => handlers?.onEnd?.();

  return rec;
}

interface SpeakOptions {
  lang?: string;
  rate?: number; // 0.7 – 1.2 per §11
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function pickVoice(lang = "en-IN"): SpeechSynthesisVoice | null {
  if (!ttsSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const exact = voices.find((v) => v.lang === lang);
  if (exact) return exact;
  const indian = voices.find((v) => v.lang?.endsWith("-IN"));
  if (indian) return indian;
  return voices[0];
}

export function speak(text: string, opts: SpeakOptions = {}) {
  if (!ttsSupported()) return;
  const utt = new SpeechSynthesisUtterance(text);
  utt.lang = opts.lang ?? "en-IN";
  utt.rate = opts.rate ?? 0.9; // §11 senior default
  utt.pitch = opts.pitch ?? 1;
  const v = pickVoice(utt.lang);
  if (v) utt.voice = v;
  utt.onstart = () => opts.onStart?.();
  utt.onend = () => opts.onEnd?.();
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utt);
}

export function cancelSpeech() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}
