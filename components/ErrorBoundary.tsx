"use client";

import { Component, type ReactNode } from "react";

// Filet anti-plantage : au lieu d'un écran blanc, un message et un bouton pour repartir.
// La session en cours est déjà sauvegardée : elle sera proposée en reprise sur l'accueil.
export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="screen">
        <h1>Oups, l&apos;appli a planté</h1>
        <p className="muted">Ta session est sauvegardée. Recharge, puis touche « Reprendre la session interrompue ».</p>
        <p className="error small">{this.state.error.message}</p>
        <button className="primary" onClick={() => location.reload()}>
          Recharger
        </button>
      </main>
    );
  }
}
