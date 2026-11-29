import { Injectable, computed, signal } from '@angular/core';
import { AnalyzeResponse, isSentiment } from '../models/analysis.model';

export interface HistoryEntry {
  id: string;
  text: string;
  result: AnalyzeResponse;
  date: string; // ISO
}

const STORAGE_KEY = 'moodly-ai.history';
const MAX_ENTRIES = 20;

/**
 * Historique des analyses, stocké uniquement dans le navigateur (localStorage).
 * Le backend ne propose pas d'endpoint d'historique : rien n'est envoyé au serveur.
 */
@Injectable({ providedIn: 'root' })
export class HistoryService {
  private readonly _entries = signal<HistoryEntry[]>(this.load());

  readonly entries = this._entries.asReadonly();
  readonly count = computed(() => this._entries().length);

  /** Texte à recharger dans la page d'accueil (bouton « Réanalyser »). */
  readonly pendingText = signal<string | null>(null);

  add(text: string, result: AnalyzeResponse): void {
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      text,
      result,
      date: new Date().toISOString(),
    };
    this.update([entry, ...this._entries()].slice(0, MAX_ENTRIES));
  }

  remove(id: string): void {
    this.update(this._entries().filter((e) => e.id !== id));
  }

  clear(): void {
    this.update([]);
  }

  private update(entries: HistoryEntry[]): void {
    this._entries.set(entries);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // stockage indisponible (navigation privée, quota) : l'historique reste en mémoire
    }
  }

  private load(): HistoryEntry[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) {
        return [];
      }
      return parsed.filter(
        (e): e is HistoryEntry =>
          !!e &&
          typeof e.id === 'string' &&
          typeof e.text === 'string' &&
          typeof e.date === 'string' &&
          !!e.result &&
          isSentiment(e.result.sentiment) &&
          Array.isArray(e.result.mots_cles),
      );
    } catch {
      return [];
    }
  }
}
