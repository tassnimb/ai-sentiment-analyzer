import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { SENTIMENT_META, Sentiment } from '../../core/models/analysis.model';
import { HistoryEntry, HistoryService } from '../../core/services/history.service';
import { SentimentResult } from '../../components/sentiment-result/sentiment-result';

type Filter = 'tous' | Sentiment;

@Component({
  selector: 'app-history',
  imports: [SentimentResult, RouterLink],
  templateUrl: './history.html',
  styleUrl: './history.css',
})
export class HistoryPage {
  private readonly router = inject(Router);
  protected readonly history = inject(HistoryService);

  protected readonly filter = signal<Filter>('tous');
  protected readonly confirmClear = signal(false);

  protected readonly filters: { value: Filter; label: string }[] = [
    { value: 'tous', label: 'Tous' },
    { value: 'positif', label: SENTIMENT_META.positif.label },
    { value: 'negatif', label: SENTIMENT_META.negatif.label },
    { value: 'neutre', label: SENTIMENT_META.neutre.label },
  ];

  protected readonly stats = computed(() => {
    const entries = this.history.entries();
    return {
      positif: entries.filter((e) => e.result.sentiment === 'positif').length,
      negatif: entries.filter((e) => e.result.sentiment === 'negatif').length,
      neutre: entries.filter((e) => e.result.sentiment === 'neutre').length,
    };
  });

  protected readonly visible = computed(() => {
    const f = this.filter();
    const entries = this.history.entries();
    return f === 'tous' ? entries : entries.filter((e) => e.result.sentiment === f);
  });

  private readonly dateFormat = new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  protected formatDate(iso: string): string {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? '' : this.dateFormat.format(d);
  }

  protected countFor(f: Filter): number {
    return f === 'tous' ? this.history.count() : this.stats()[f];
  }

  protected reanalyze(entry: HistoryEntry): void {
    this.history.pendingText.set(entry.text);
    this.router.navigateByUrl('/');
  }

  protected remove(entry: HistoryEntry): void {
    this.history.remove(entry.id);
  }

  protected clearAll(): void {
    if (!this.confirmClear()) {
      this.confirmClear.set(true);
      return;
    }
    this.history.clear();
    this.confirmClear.set(false);
    this.filter.set('tous');
  }
}
