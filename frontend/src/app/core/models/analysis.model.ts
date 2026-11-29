/** Valeurs renvoyées par le backend (GeminiService normalise sans accent). */
export type Sentiment = 'positif' | 'negatif' | 'neutre';

export const SENTIMENTS: readonly Sentiment[] = ['positif', 'negatif', 'neutre'];

/** Corps de POST /api/analyze (AnalyzeRequest.java). */
export interface AnalyzeRequest {
  text: string;
}

/** Réponse 200 de POST /api/analyze (AnalyzeResponse.java). */
export interface AnalyzeResponse {
  sentiment: Sentiment;
  explication: string;
  mots_cles: string[];
}

/** Réponse d'erreur du backend (ErrorResponse.java). */
export interface ErrorResponse {
  error: string;
}

export type Tone = 'positive' | 'negative' | 'neutral';

export interface SentimentMeta {
  label: string;
  emoji: string;
  tone: Tone;
}

export const SENTIMENT_META: Record<Sentiment, SentimentMeta> = {
  positif: { label: 'Positif', emoji: '😊', tone: 'positive' },
  negatif: { label: 'Négatif', emoji: '😠', tone: 'negative' },
  neutre: { label: 'Neutre', emoji: '😐', tone: 'neutral' },
};

export function isSentiment(value: unknown): value is Sentiment {
  return typeof value === 'string' && (SENTIMENTS as readonly string[]).includes(value);
}
