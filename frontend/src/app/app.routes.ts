import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Moodly AI – Analyse de sentiment' },
  {
    path: 'historique',
    loadComponent: () => import('./pages/history/history').then((m) => m.HistoryPage),
    title: 'Historique – Moodly AI',
  },
  { path: '**', redirectTo: '' },
];
