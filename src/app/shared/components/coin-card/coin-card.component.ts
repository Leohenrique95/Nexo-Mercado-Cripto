import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Coin } from '../../../core/services/crypto.service';

@Component({
  selector: 'app-coin-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="coin-card" (click)="onSelect()" [class.selected]="isSelected">
      <div class="card-rank">#{{ coin.market_cap_rank }}</div>

      <div class="card-identity">
        <img [src]="coin.image" [alt]="coin.name" class="coin-icon">
        <div class="coin-names">
          <span class="coin-name">{{ coin.name }}</span>
          <span class="coin-symbol">{{ coin.symbol | uppercase }}</span>
        </div>
      </div>

      <div class="card-price">
        <span class="price-value">{{ coin.current_price | currency:'USD':'symbol':'1.2-6' }}</span>
        <span class="price-change" [class.positive]="coin.price_change_percentage_24h > 0"
                                   [class.negative]="coin.price_change_percentage_24h < 0">
          {{ coin.price_change_percentage_24h > 0 ? '▲' : '▼' }}
          {{ coin.price_change_percentage_24h | number:'1.2-2' }}%
        </span>
      </div>

      <div class="card-market">
        <span class="market-label">Mkt Cap</span>
        <span class="market-value">{{ formatBig(coin.market_cap) }}</span>
      </div>

      <div class="card-volume">
        <span class="market-label">Volume 24h</span>
        <span class="market-value">{{ formatBig(coin.total_volume) }}</span>
      </div>

      <button class="simulate-btn">
        <span>Simular</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  `,
  styles: [`
    .coin-card {
      display: grid;
      grid-template-columns: 40px 200px 1fr 1fr 1fr auto;
      align-items: center;
      gap: 16px;
      padding: 16px 24px;
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      cursor: pointer;
      transition: all 0.2s ease;
      position: relative;
      overflow: hidden;
    }

    .coin-card::before {
      content: '';
      position: absolute;
      left: 0; top: 0; bottom: 0;
      width: 2px;
      background: transparent;
      transition: background 0.2s ease;
    }

    .coin-card:hover, .coin-card.selected {
      border-color: var(--gold-dim);
      background: #1a1810;
    }

    .coin-card:hover::before, .coin-card.selected::before {
      background: var(--gold);
    }

    .card-rank {
      font-size: 11px;
      color: var(--text-dim);
      font-family: 'DM Mono', monospace;
    }

    .card-identity {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .coin-icon {
      width: 32px;
      height: 32px;
      border-radius: 50%;
    }

    .coin-names {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .coin-name {
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 13px;
      color: var(--text-primary);
    }

    .coin-symbol {
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 0.1em;
    }

    .card-price {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .price-value {
      font-size: 14px;
      font-weight: 500;
      color: var(--text-primary);
    }

    .price-change {
      font-size: 12px;
      font-weight: 500;
    }

    .price-change.positive { color: var(--green); }
    .price-change.negative { color: var(--red); }

    .market-label {
      display: block;
      font-size: 10px;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: 2px;
    }

    .market-value {
      font-size: 13px;
      color: var(--text-muted);
    }

    .simulate-btn {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      background: transparent;
      border: 1px solid var(--gold-dim);
      border-radius: var(--radius);
      color: var(--gold);
      font-size: 12px;
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      transition: all 0.2s ease;
      white-space: nowrap;
    }

    .simulate-btn:hover {
      background: var(--gold-glow);
      border-color: var(--gold);
    }

    @media (max-width: 900px) {
      .coin-card {
        grid-template-columns: 30px 1fr auto;
        grid-template-rows: auto auto;
        gap: 8px;
        padding: 14px 16px;
      }
      .card-rank { grid-row: 1; }
      .card-identity { grid-row: 1; }
      .card-price { grid-row: 1; text-align: right; }
      .card-market, .card-volume { display: none; }
      .simulate-btn { grid-column: 1 / -1; grid-row: 2; justify-content: center; width: 100%; }
    }
  `]
})
export class CoinCardComponent {
  @Input() coin!: Coin;
  @Input() isSelected = false;
  @Output() select = new EventEmitter<Coin>();

  onSelect(): void {
    this.select.emit(this.coin);
  }

  formatBig(value: number): string {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    return `$${value.toLocaleString()}`;
  }
}