# Tutor de ventas

Une web app perso pour pratiquer l'espagnol oral : small talk, rendez-vous de vente Petit Futé (tunnel en 31 questions, 6 prospects), subjonctif et bilans de session.

## Ce qu'il te faut

- Un compte **GitHub** (gratuit)
- Un compte **Vercel** (gratuit, connexion avec GitHub) : https://vercel.com
- Une clé **Groq** (gratuite) : https://console.groq.com/keys
- Une clé **Anthropic** avec quelques euros de crédit : https://console.anthropic.com/settings/keys

## Mise en ligne (15 minutes)

1. Décompresse le zip et envoie le dossier sur un nouveau dépôt GitHub **privé** (sur github.com : New repository › « uploading an existing file », puis glisse le contenu du dossier).
2. Sur Vercel : **Add New › Project**, choisis le dépôt, puis **Deploy**. Vercel détecte Next.js tout seul.
3. Avant ou après le premier déploiement, va dans **Settings › Environment Variables** et ajoute :
   - `GROQ_API_KEY` : ta clé Groq
   - `ANTHROPIC_API_KEY` : ta clé Anthropic
   - `APP_PASSWORD` : un code de ton choix (il protège tes clés si quelqu'un trouve l'URL)
4. **Deployments › ⋯ › Redeploy** pour que les variables soient prises en compte.
5. Ouvre l'URL `https://ton-projet.vercel.app` sur ton téléphone.

## Installer sur le téléphone

- **iPhone (Safari)** : bouton Partager › **Sur l'écran d'accueil**.
- **Android (Chrome)** : menu ⋮ › **Installer l'application** (ou « Ajouter à l'écran d'accueil »).

Au premier lancement : ⚙ Réglages › entre ton code d'accès, choisis la voix, teste-la. Autorise le micro quand le téléphone le demande.

Pour une voix plus naturelle sur Android : Paramètres › Accessibilité (ou Gestion générale) › Synthèse vocale › moteur **Google** › ⚙ › **Installer les données vocales** › Español (España) › choisis une voix. Puis sélectionne-la dans les réglages de l'appli. Si le moteur installé est celui de Samsung, passe au moteur Google : ses voix espagnoles sont meilleures.

## Utilisation

- **Small talk** : 7 situations (libre, appel à froid, météo, foot, famille, gastronomie, arrivée sur place).
- **Rendez-vous** : choisis un prospect (Carmen → Pedro, du plus facile au plus dur) et une phase, ou le rendez-vous complet. « Tes questions pour cette phase » affiche ton antisèche.
- **Subjonctif** : drills express avec Sofía (correction immédiate) ou conversation où le prospect te force à l'utiliser.
- **Terminer** : génère le bilan (erreurs, subjonctifs, expressions, note de fluidité). Tout est stocké sur le téléphone, rien sur un serveur.
- **Exercices sur tes erreurs** : depuis un bilan (« Travailler ces erreurs maintenant ») ou depuis l'écran Bilans (« Exercices sur mes erreurs récentes », les 10 dernières erreurs différentes). Sofía te fait 2 ou 3 exercices oraux par erreur, avec des phrases nouvelles : traduction depuis le français, phrase à compléter, transformation, question. Correction immédiate.
- **Repetir más despacio** relit la dernière réplique lentement. **Clavier** permet d'écrire au lieu de parler.
- Réglage « Masquer le texte » : les réponses sont floutées pour travailler l'écoute ; touche une bulle pour la lire.

## Coûts

- Vercel, Groq : gratuits à ce volume.
- Anthropic (Claude Haiku) : environ 1 à 3 €/mois pour 20 minutes par jour.

## Modifier le contenu

- `lib/content/tunnel.ts` : les phases et les 31 questions.
- `lib/content/prospects.ts` : les 6 prospects et leurs données cachées, les objections.
- `lib/content/offres.ts` : le catalogue et les chiffres clés (à mettre à jour avec les tarifs 2027).
- `lib/prompts.ts` : le comportement des personnages, du coach de subjonctif et du bilan.

Après une modification sur GitHub, Vercel redéploie automatiquement.

## Tester en local (optionnel)

```bash
npm install
cp .env.example .env.local   # puis remplis les clés
npm run dev                  # http://localhost:3000
```

Sans clés, `MOCK=1` dans `.env.local` donne des réponses factices pour voir l'interface.

## Limites connues

- Whisper corrige parfois tes fautes en transcrivant : certaines erreurs n'apparaîtront pas dans le bilan.
- La voix est celle du téléphone : correcte mais un peu robotique. Passer à Kokoro ou Piper est prévu en v2.
- Le mode « appuyer pour parler » : appuie une fois pour parler, une seconde fois pour envoyer.
