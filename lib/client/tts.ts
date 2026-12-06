// Synthèse vocale du téléphone (Web Speech API), voix espagnoles d'Espagne en priorité.

export type TtsSettings = { voiceURI: string; rate: number };

export function getSpanishVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const all = window.speechSynthesis.getVoices();
  const es = all.filter((v) => v.lang.toLowerCase().startsWith("es"));
  // es-ES d'abord, puis les voix "premium"/"enhanced", puis le reste.
  const score = (v: SpeechSynthesisVoice) =>
    (v.lang.toLowerCase().replace("_", "-") === "es-es" ? 10 : 0) +
    (/premium|enhanced|natural|neural|google/i.test(v.name) ? 3 : 0);
  return es.sort((a, b) => score(b) - score(a));
}

export function waitForVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    const v = getSpanishVoices();
    if (v.length) return resolve(v);
    const done = () => resolve(getSpanishVoices());
    window.speechSynthesis.addEventListener("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
}

// Retire les explications en français entre crochets : on ne les lit pas.
export function speakable(text: string) {
  return text.replace(/\[[^\]]*\]?/g, " ").replace(/\*/g, "").replace(/\s+/g, " ").trim();
}

export function speak(text: string, s: TtsSettings, rateFactor = 1) {
  const t = speakable(text);
  if (!t || !("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(t);
  const voice = getSpanishVoices().find((v) => v.voiceURI === s.voiceURI) ?? getSpanishVoices()[0];
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? "es-ES";
  u.rate = Math.max(0.5, Math.min(1.5, s.rate * rateFactor));
  window.speechSynthesis.speak(u);
}

export function stopSpeaking() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

// iOS n'autorise la voix qu'après un geste de l'utilisateur : on la « débloque » au premier tap.
export function unlockSpeech() {
  if (!("speechSynthesis" in window)) return;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  window.speechSynthesis.speak(u);
}

// Découpe un flux de texte en phrases complètes à lire au fil de l'eau.
export class SentenceSpeaker {
  private buf = "";
  constructor(private s: TtsSettings) {}
  push(chunk: string) {
    this.buf += chunk;
    const re = /^([\s\S]*?[.!?…:](?:["»”)]*)?)(\s+)/;
    let m;
    while ((m = this.buf.match(re))) {
      speak(m[1], this.s);
      this.buf = this.buf.slice(m[0].length);
    }
  }
  flush() {
    if (this.buf.trim()) speak(this.buf, this.s);
    this.buf = "";
  }
}
