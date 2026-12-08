"use client";

import { useEffect, useState } from "react";
import { getCode, setCode } from "@/lib/client/api";
import { speak, waitForVoices } from "@/lib/client/tts";

export type AppSettings = { voiceURI: string; rate: number; hideText: boolean; liveCorr: boolean; prep: boolean };

const KEY = "tdv-settings";
const DEFAULTS: AppSettings = { voiceURI: "", rate: 1, hideText: false, liveCorr: true, prep: true };

export function loadSettings(): AppSettings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return DEFAULTS;
  }
}

function save(s: AppSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* stockage indisponible */
  }
}

export default function Settings({
  settings,
  onChange,
  onBack,
}: {
  settings: AppSettings;
  onChange: (s: AppSettings) => void;
  onBack: () => void;
}) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [code, setCodeState] = useState("");

  useEffect(() => {
    setCodeState(getCode());
    waitForVoices().then(setVoices);
  }, []);

  const update = (patch: Partial<AppSettings>) => {
    const s = { ...settings, ...patch };
    save(s);
    onChange(s);
  };

  return (
    <main className="screen">
      <header className="top">
        <button className="icon" aria-label="Retour" onClick={onBack}>
          ←
        </button>
        <h1>Réglages</h1>
        <span className="icon" />
      </header>

      <label className="field">
        Code d&apos;accès
        <input
          type="password"
          value={code}
          autoComplete="off"
          onChange={(e) => {
            setCodeState(e.target.value);
            setCode(e.target.value);
          }}
          placeholder="Le APP_PASSWORD défini sur Vercel"
        />
      </label>

      <label className="field">
        Voix
        <select value={settings.voiceURI} onChange={(e) => update({ voiceURI: e.target.value })}>
          <option value="">Automatique (meilleure voix d&apos;Espagne)</option>
          {voices.map((v) => (
            <option key={v.voiceURI} value={v.voiceURI}>
              {v.name} ({v.lang})
            </option>
          ))}
        </select>
      </label>
      {!voices.length && <p className="muted">Aucune voix espagnole trouvée : ajoute-en une dans les réglages d&apos;accessibilité du téléphone.</p>}

      <label className="field">
        Vitesse de la voix : {settings.rate.toFixed(2)}
        <input
          type="range"
          min={0.6}
          max={1.3}
          step={0.05}
          value={settings.rate}
          onChange={(e) => update({ rate: Number(e.target.value) })}
        />
      </label>

      <button className="secondary" onClick={() => speak("Hola, buenos días. ¿Qué tal el viaje? Siéntese, por favor.", settings)}>
        Tester la voix
      </button>

      <label className="toggle">
        <input type="checkbox" checked={settings.prep} onChange={(e) => update({ prep: e.target.checked })} />
        Proposer une préparation de 3 min avant chaque session (vocabulaire, phrases clés, piège, échauffement ; toujours possible de passer)
      </label>

      <label className="toggle">
        <input type="checkbox" checked={settings.liveCorr} onChange={(e) => update({ liveCorr: e.target.checked })} />
        Corrections en direct sous chaque réplique, avec un exercice immédiat (la conversation continue normalement)
      </label>

      <label className="toggle">
        <input type="checkbox" checked={settings.hideText} onChange={(e) => update({ hideText: e.target.checked })} />
        Masquer le texte de l&apos;interlocuteur (entraînement à l&apos;écoute ; touche une bulle pour la lire)
      </label>

      <p className="muted small">
        Astuce Android : Paramètres › Accessibilité (ou Gestion générale) › Synthèse vocale › moteur Google › ⚙ › Installer les données vocales ›
        Español (España). Choisis-y une voix, puis reviens la sélectionner ici. Sur iPhone : Réglages › Accessibilité › Contenu énoncé ›
        Voix › Espagnol (Espagne).
      </p>
    </main>
  );
}
