import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'market',
    pathMatch: 'full'
  },
  {
    path: 'market',
    loadComponent: () =>
      import('./pages/market/market.component').then(m => m.MarketComponent)
  }
];