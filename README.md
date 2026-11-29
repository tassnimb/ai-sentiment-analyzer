# Moodly AI – AI Sentiment Analyzer (Projet SOA)

Application web d'analyse de sentiment qui consomme le service Web REST **Google Gemini API**.

```
┌──────────────────┐   HTTP/JSON   ┌──────────────────────┐   HTTPS/JSON   ┌───────────────────┐
│ Frontend Angular │ ────────────▶ │ Backend Spring Boot  │ ─────────────▶ │ Google Gemini API │
│  localhost:4200  │ ◀──────────── │   localhost:8080     │ ◀───────────── │  (IA externe)     │
└──────────────────┘               └──────────────────────┘                └───────────────────┘
                                     clé API protégée ici
```

```
.
├── backend/    API REST Spring Boot 3.5 (Java 17) – appelle Gemini
└── frontend/   Interface Angular 20 (TypeScript, composants standalone, signals)
```

---

## 1. Prérequis

| Outil | Version |
|---|---|
| Java JDK | 17 ou plus |
| Node.js | 20.19+ ou 22.12+ (LTS) |
| npm | 10+ |
| Clé API Gemini | gratuite sur https://aistudio.google.com/apikey |

Maven n'est pas nécessaire : le projet contient le wrapper `mvnw`.

---

## 2. Lancer le backend

```bash
cd backend
```

Créez le fichier `backend/.env` à partir de `.env.example` :

```
GEMINI_API_KEY=votre_cle_api
# Optionnel :
# GEMINI_MODEL=gemini-3.5-flash
```

Puis démarrez le serveur :

```bash
# Windows
mvnw.cmd spring-boot:run
# Linux / macOS
./mvnw spring-boot:run
```

Vérification : http://localhost:8080/api/test doit afficher `OK`.

> Le fichier `.env` est ignoré par Git : la clé ne doit jamais être commitée.
> On peut aussi définir la variable d'environnement système `GEMINI_API_KEY` au lieu du fichier.

---

## 3. Lancer le frontend

Dans un second terminal :

```bash
cd frontend
npm install
npm start
```

Ouvrez http://localhost:4200.

Build de production : `npm run build` (résultat dans `frontend/dist/moodly-ai/browser`).

L'URL du backend se règle dans `frontend/src/app/core/api.config.ts` (`API_BASE_URL`).

---

## 4. Service REST du backend

### `POST /api/analyze`

Requête :
```json
{ "text": "Ce produit est excellent, je suis très satisfait." }
```

Réponse `200 OK` :
```json
{
  "sentiment": "positif",
  "explication": "Le texte exprime une satisfaction claire.",
  "mots_cles": ["excellent", "très satisfait"]
}
```
`sentiment` ∈ `positif` | `negatif` | `neutre`.

Erreurs (toujours au format `{ "error": "..." }`) :

| Code | Cas |
|---|---|
| 400 | `Texte vide`, `Texte trop long` (> 1000 caractères), `Requête JSON invalide.` |
| 503 | `Gemini indisponible : ...` (clé manquante/invalide, quota, réseau, réponse invalide) |
| 500 | `Erreur interne du serveur.` |

### `GET /api/test`
Renvoie `OK` (texte brut). Sert à vérifier que le serveur est en ligne.

---

## 5. Fonctionnalités du frontend

| Exigence du cahier des charges | Réalisation |
|---|---|
| Saisir un texte | Zone de texte avec compteur `x / 1000` |
| Lancer l'analyse | Bouton **Analyser** (ou `Ctrl + Entrée`) |
| Envoyer le texte à Gemini | Via le backend : `POST /api/analyze` |
| Afficher le sentiment | Badge Positif / Négatif / Neutre, émoji et couleur |
| Afficher une explication | Champ `explication` |
| Afficher les mots-clés | Champ `mots_cles` sous forme de pastilles |
| Signaler les erreurs | Messages de validation et carte d'erreur avec **Réessayer** |

En plus :
- **Historique** : les 20 dernières analyses, filtrables, avec un bouton pour réanalyser. Elles sont stockées **uniquement dans le navigateur** (`localStorage`), car le backend n'a pas d'endpoint d'historique.
- Boutons d'exemples reprenant les 3 phrases de test du cahier des charges.

---

## 6. Scénarios de test

| # | Action | Résultat attendu dans l'interface |
|---|---|---|
| 1 | Exemple « Positif » → Analyser | Badge vert **Positif** |
| 2 | Exemple « Négatif » → Analyser | Badge rouge **Négatif** |
| 3 | Exemple « Neutre » → Analyser | Badge orange **Neutre** |
| 4 | Champ vide → Analyser | « Veuillez saisir un texte avant de lancer l'analyse. » (aucune requête envoyée) |
| 5 | Texte > 1000 caractères | Compteur en rouge et message « Le texte est trop long… » (aucune requête envoyée) |
| 6 | Backend arrêté → Analyser | « Impossible de joindre le serveur… » |
| 6b | Clé API invalide / quota Gemini | Message du backend « Gemini indisponible : … » |
| — | Réponse au-delà de 30 s | « Le serveur met trop de temps à répondre… » |

Pour tester directement le backend (Postman ou curl) :

```bash
curl -X POST http://localhost:8080/api/analyze -H "Content-Type: application/json" -d "{\"text\":\"Le service est très mauvais et je suis déçu.\"}"
curl -X POST http://localhost:8080/api/analyze -H "Content-Type: application/json" -d "{\"text\":\"\"}"
```

---

## 7. Dépannage

| Problème | Solution |
|---|---|
| `Gemini indisponible : Accès à Gemini refusé (clé API invalide ou modèle indisponible).` | Vérifiez la clé dans `backend/.env`, ou changez de modèle avec `GEMINI_MODEL` (liste : https://ai.google.dev/gemini-api/docs/models) |
| `Gemini indisponible : Clé API Gemini manquante côté serveur.` | Le fichier `.env` est introuvable : lancez le backend depuis le dossier `backend/` |
| `Quota Gemini dépassé` | Attendez un peu ou utilisez une autre clé |
| « Impossible de joindre le serveur » | Le backend n'est pas démarré sur le port 8080 |
