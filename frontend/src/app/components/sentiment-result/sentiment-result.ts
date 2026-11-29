import { Component, computed, input } from '@angular/core';
import { AnalyzeResponse, SENTIMENT_META } from '../../core/models/analysis.model';

@Component({
  selector: 'app-sentiment-result',
  templateUrl: './sentiment-result.html',
  styleUrl: './sentiment-result.css',
  host: {
    '[attr.data-tone]': 'meta().tone',
    '[class.compact]': 'compact()',
  },
})
export class SentimentResult {
  readonly result = input.required<AnalyzeResponse>();
  /** Version réduite utilisée dans l'historique. */
  readonly compact = input(false);

  protected readonly meta = computed(() => SENTIMENT_META[this.result().sentiment]);
}
