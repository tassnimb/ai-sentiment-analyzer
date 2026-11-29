import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, TimeoutError, catchError, map, throwError, timeout } from 'rxjs';
import { API_BASE_URL, REQUEST_TIMEOUT_MS } from '../api.config';
import { AnalyzeRequest, AnalyzeResponse, isSentiment } from '../models/analysis.model';

/** Erreur prête à être affichée à l'utilisateur. */
export class AnalysisError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'AnalysisError';
  }
}

/**
 * Client du service REST exposé par le backend Spring Boot.
 * Le frontend ne contacte jamais Gemini directement : la clé API reste côté serveur.
 */
@Injectable({ providedIn: 'root' })
export class SentimentService {
  private readonly http = inject(HttpClient);

  /** POST /api/analyze */
  analyze(text: string): Observable<AnalyzeResponse> {
    const body: AnalyzeRequest = { text };

    return this.http.post<AnalyzeResponse>(`${API_BASE_URL}/analyze`, body).pipe(
      timeout(REQUEST_TIMEOUT_MS),
      map((res) => this.validate(res)),
      catchError((err: unknown) => throwError(() => this.toAnalysisError(err))),
    );
  }

  /** Vérifie que la réponse respecte bien le format attendu. */
  private validate(res: AnalyzeResponse | null): AnalyzeResponse {
    if (
      !res ||
      !isSentiment(res.sentiment) ||
      typeof res.explication !== 'string' ||
      !Array.isArray(res.mots_cles)
    ) {
      throw new AnalysisError('Réponse inattendue du serveur : format JSON non reconnu.', 200);
    }
    return {
      sentiment: res.sentiment,
      explication: res.explication,
      mots_cles: res.mots_cles.filter((k): k is string => typeof k === 'string' && k.trim() !== ''),
    };
  }

  private toAnalysisError(err: unknown): AnalysisError {
    if (err instanceof AnalysisError) {
      return err;
    }
    if (err instanceof TimeoutError) {
      return new AnalysisError(
        'Le serveur met trop de temps à répondre. Réessayez dans quelques instants.',
        408,
      );
    }
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return new AnalysisError(
          'Impossible de joindre le serveur. Vérifiez que le backend est démarré sur http://localhost:8080.',
          0,
        );
      }
      // Le backend renvoie toujours { "error": "..." } en cas d'échec.
      const body: unknown = err.error;
      const serverMessage =
        body && typeof body === 'object' && typeof (body as { error?: unknown }).error === 'string'
          ? (body as { error: string }).error
          : null;

      if (serverMessage) {
        return new AnalysisError(serverMessage, err.status);
      }
      switch (err.status) {
        case 400:
          return new AnalysisError('Requête invalide.', 400);
        case 503:
          return new AnalysisError('Le service Gemini est indisponible pour le moment.', 503);
        default:
          return new AnalysisError(`Erreur du serveur (code ${err.status}).`, err.status);
      }
    }
    return new AnalysisError('Une erreur inattendue est survenue.', -1);
  }
}
