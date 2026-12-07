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

function streamAlive() {
  return !!stream && stream.getAudioTracks().some((t) => t.readyState === "live");
}

export class Recorder {
  private rec: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private fmt = pickMime();

  async start() {
    // Android coupe parfois le micro quand l'écran se met en veille ou qu'on change d'appli : on le rouvre.
    if (!streamAlive()) {
      stream?.getTracks().forEach((t) => t.stop());
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    }
    this.chunks = [];
    this.rec = this.fmt.mime ? new MediaRecorder(stream!, { mimeType: this.fmt.mime }) : new MediaRecorder(stream!);
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start(1000); // un morceau par seconde : rien n'est perdu si l'enregistrement s'interrompt
  }

  stop(): Promise<File> {
    return new Promise((resolve) => {
      const rec = this.rec;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        const type = rec?.mimeType || this.fmt.mime || "audio/mp4";
        const blob = new Blob(this.chunks, { type });
        const ext = type.includes("webm") ? "webm" : type.includes("ogg") ? "ogg" : "m4a";
        this.rec = null;
        resolve(new File([blob], `audio.${ext}`, { type }));
      };
      if (!rec || rec.state === "inactive") return finish();
      rec.onstop = finish;
      // Filet de sécurité : si le navigateur n'émet jamais « stop », on envoie ce qu'on a.
      setTimeout(finish, 2500);
      try {
        rec.stop();
      } catch {
        finish();
      }
    });
  }

  cancel() {
    try {
      if (this.rec && this.rec.state !== "inactive") this.rec.stop();
    } catch {
      /* déjà arrêté */
    }
    this.rec = null;
    this.chunks = [];
  }
}

// Libère le micro (le point rouge disparaît) en fin de session.
export function releaseMic() {
  stream?.getTracks().forEach((t) => t.stop());
  stream = null;
}
