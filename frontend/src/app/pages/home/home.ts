import { Component, DestroyRef, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';
import { MAX_TEXT_LENGTH } from '../../core/api.config';
import { AnalyzeResponse } from '../../core/models/analysis.model';
import { HistoryService } from '../../core/services/history.service';
import { AnalysisError, SentimentService } from '../../core/services/sentiment.service';
import { SentimentResult } from '../../components/sentiment-result/sentiment-result';

interface Example {
  label: string;
  text: string;
}

@Component({
  selector: 'app-home',
  imports: [SentimentResult],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomePage {
  private readonly sentimentService = inject(SentimentService);
  private readonly history = inject(HistoryService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly textarea = viewChild<ElementRef<HTMLTextAreaElement>>('textarea');

  protected readonly maxLength = MAX_TEXT_LENGTH;

  /** Exemples tirés des scénarios de test du cahier des charges. */
  protected readonly examples: Example[] = [
    { label: 'Positif', text: 'Ce produit est excellent, je suis très satisfait.' },
    { label: 'Négatif', text: 'Le service est très mauvais et je suis déçu.' },
    { label: 'Neutre', text: 'Le magasin ouvre à neuf heures.' },
  ];

  protected readonly text = signal('');
  protected readonly loading = signal(false);
  protected readonly result = signal<AnalyzeResponse | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly validation = signal<string | null>(null);

  protected readonly length = computed(() => this.text().length);
  protected readonly isTooLong = computed(() => this.length() > this.maxLength);

  private request?: Subscription;

  constructor() {
    // Texte envoyé depuis l'historique (« Réanalyser »)
    const pending = this.history.pendingText();
    if (pending) {
      this.text.set(pending);
      this.history.pendingText.set(null);
    }
  }

  protected onInput(event: Event): void {
    this.text.set((event.target as HTMLTextAreaElement).value);
    if (this.validation()) {
      this.validation.set(null);
    }
  }

  /** Ctrl/Cmd + Entrée lance l'analyse. */
  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      this.analyze();
    }
  }

  protected useExample(text: string): void {
    this.text.set(text);
    this.validation.set(null);
    this.textarea()?.nativeElement.focus();
  }

  protected clear(): void {
    this.request?.unsubscribe();
    this.loading.set(false);
    this.text.set('');
    this.result.set(null);
    this.error.set(null);
    this.validation.set(null);
    this.textarea()?.nativeElement.focus();
  }

  protected analyze(): void {
    if (this.loading()) {
      return;
    }
    const text = this.text();

    // Validation côté client (le backend refait les mêmes contrôles)
    if (text.trim().length === 0) {
      this.validation.set('Veuillez saisir un texte avant de lancer l’analyse.');
      this.textarea()?.nativeElement.focus();
      return;
    }
    if (text.length > this.maxLength) {
      this.validation.set(
        `Le texte est trop long : ${text.length} caractères (maximum ${this.maxLength}). Raccourcissez-le pour lancer l’analyse.`,
      );
      return;
    }

    this.validation.set(null);
    this.error.set(null);
    this.result.set(null);
    this.loading.set(true);

    this.request = this.sentimentService
      .analyze(text)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.result.set(res);
          this.loading.set(false);
          this.history.add(text, res);
        },
        error: (err: AnalysisError) => {
          this.error.set(err.message);
          this.loading.set(false);
        },
      });
  }
}
