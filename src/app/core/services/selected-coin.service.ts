import { Injectable, signal } from '@angular/core';
import { Coin } from './crypto.service';

@Injectable({ providedIn: 'root' })
export class SelectedCoinService {
  // Signal compartilhado entre componentes
  selectedCoin = signal<Coin | null>(null);
  simulatorOpen = signal<boolean>(false);

  selectCoin(coin: Coin): void {
    this.selectedCoin.set(coin);
    this.simulatorOpen.set(true);
  }

  closeSimulator(): void {
    this.simulatorOpen.set(false);
  }
}