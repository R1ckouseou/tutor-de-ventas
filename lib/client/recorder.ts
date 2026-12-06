// Enregistrement micro, compatible Chrome Android (webm) et Safari iOS (mp4).

let stream: MediaStream | null = null;

function pickMime(): { mime: string; ext: string } {
  const candidates = [
    { mime: "audio/webm;codecs=opus", ext: "webm" },
    { mime: "audio/webm", ext: "webm" },
    { mime: "audio/mp4", ext: "m4a" },
    { mime: "audio/ogg;codecs=opus", ext: "ogg" },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c.mime)) return c;
  }
  return { mime: "", ext: "m4a" };
}

export class Recorder {
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private fmt = pickMime();

  async start() {
    if (!stream || stream.getTracks().every((t) => t.readyState === "ended")) {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    }
    this.chunks = [];
    this.rec = this.fmt.mime ? new MediaRecorder(stream, { mimeType: this.fmt.mime }) : new MediaRecorder(stream);
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start();
  }

  stop(): Promise<File> {
    return new Promise((resolve) => {
      if (!this.rec) return resolve(new File([], "empty"));
      this.rec.onstop = () => {
        const type = this.rec?.mimeType || this.fmt.mime || "audio/mp4";
        const blob = new Blob(this.chunks, { type });
        resolve(new File([blob], `audio.${type.includes("webm") ? "webm" : type.includes("ogg") ? "ogg" : "m4a"}`, { type }));
      };
      this.rec.stop();
    });
  }
}

// Libère le micro (le point rouge disparaît) en fin de session.
export function releaseMic() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}
