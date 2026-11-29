/**
 * Configuration de la communication avec le backend Spring Boot.
 *
 * Le backend expose (voir AnalyzeController.java) :
 *   - POST /api/analyze  -> { sentiment, explication, mots_cles } ou { error }
 *
 * Le CORS du backend autorise toutes les origines, l'appel direct est donc possible
 * depuis http://localhost:4200.
 */
export const API_BASE_URL = 'http://localhost:8080/api';

/** Doit rester identique à la limite du backend (AnalyzeController : length() > 1000 -> 400). */
export const MAX_TEXT_LENGTH = 1000;

/** Délai maximal d'attente de la réponse du backend (le 1er appel à Gemini peut être lent). */
export const REQUEST_TIMEOUT_MS = 90_000;
