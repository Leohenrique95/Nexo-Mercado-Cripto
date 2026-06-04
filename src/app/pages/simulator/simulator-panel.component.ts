import { Component, signal, computed, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectedCoinService } from '../../core/services/selected-coin.service';
import { CryptoService } from '../../core/services/crypto.service';

interface SimulationResult {
  investedAmount: number;
  currentValue: number;
  profit: number;
  profitPercent: number;
  bestCase: number;
  worstCase: number;
}

@Component({
  selector: 'app-simulator-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="simulator-panel" [class.visible]="coinService.simulatorOpen()">

      <!-- CLOSE BTN -->
      <button class="close-btn" (click)="coinService.closeSimulator()">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      </button>

      <ng-container *ngIf="coinService.selectedCoin() as coin">
        <!-- COIN HEADER -->
        <div class="panel-header">
          <img [src]="coin.image" [alt]="coin.name" class="panel-coin-img">
          <div>
            <h2 class="panel-coin-name">{{ coin.name }}</h2>
            <span class="panel-coin-symbol">{{ coin.symbol | uppercase }}</span>
          </div>
          <div class="panel-price">
            <span class="current-price">{{ coin.current_price | currency:'USD':'symbol':'1.2-6' }}</span>
            <span class="price-change"
              [class.positive]="coin.price_change_percentage_24h > 0"
              [class.negative]="coin.price_change_percentage_24h < 0">
              {{ coin.price_change_percentage_24h > 0 ? '▲' : '▼' }}
              {{ coin.price_change_percentage_24h | number:'1.2-2' }}% 24h
            </span>
          </div>
        </div>

        <!-- DIVIDER -->
        <div class="gold-divider"></div>

        <!-- SIMULATOR TITLE -->
        <p class="section-label">Simulador de Investimento</p>

        <!-- AMOUNT INPUT -->
        <div class="input-group">
          <label class="input-label">Valor investido (USD)</label>
          <div class="input-wrapper">
            <span class="input-prefix">$</span>
            <input
              type="number"
              [(ngModel)]="investmentAmount"
              (ngModelChange)="calculate()"
              min="1"
              placeholder="1000"
              class="amount-input"
            >
          </div>
          <div class="quick-amounts">
            <button *ngFor="let q of quickAmounts" (click)="setAmount(q)">
              {{ q | number }}
            </button>
          </div>
        </div>

        <!-- DATE INPUT -->
        <div class="input-group">
          <label class="input-label">Data de entrada</label>
          <select [(ngModel)]="selectedDays" (ngModelChange)="calculate()" class="select-input">
            <option value="7">1 semana atrás</option>
            <option value="30">1 mês atrás</option>
            <option value="90">3 meses atrás</option>
            <option value="180">6 meses atrás</option>
            <option value="365">1 ano atrás</option>
          </select>
        </div>

        <!-- LOADING HIST DATA -->
        <div class="hist-loading" *ngIf="loadingHist()">
          <div class="mini-loader"></div>
          <span>Carregando histórico...</span>
        </div>

        <!-- RESULT CARD -->
        <div class="result-card" *ngIf="result() && !loadingHist()">
          <div class="result-top">
            <div class="result-col">
              <span class="result-label">Investido</span>
              <span class="result-value">{{ result()!.investedAmount | currency:'USD' }}</span>
            </div>
            <div class="result-arrow">→</div>
            <div class="result-col">
              <span class="result-label">Valor Atual</span>
              <span class="result-value highlight">{{ result()!.currentValue | currency:'USD' }}</span>
            </div>
          </div>

          <div class="profit-display" [class.profit-pos]="result()!.profit >= 0" [class.profit-neg]="result()!.profit < 0">
            <span class="profit-sign">{{ result()!.profit >= 0 ? '+' : '' }}</span>
            <span class="profit-amount">{{ result()!.profit | currency:'USD' }}</span>
            <span class="profit-percent">({{ result()!.profitPercent | number:'1.2-2' }}%)</span>
          </div>

          <!-- MINI STATS -->
          <div class="mini-stats">
            <div class="mini-stat">
              <span class="mini-label">Cotas compradas</span>
              <span class="mini-val">{{ quotas() | number:'1.4-8' }} {{ coin.symbol | uppercase }}</span>
            </div>
            <div class="mini-stat">
              <span class="mini-label">Preço entrada (est.)</span>
              <span class="mini-val">{{ entryPrice() | currency:'USD':'symbol':'1.2-6' }}</span>
            </div>
          </div>

          <!-- SCENARIO BAR -->
          <div class="scenario-bar">
            <div class="scenario-item bear">
              <span class="sc-label">Bear (-50%)</span>
              <span class="sc-val">{{ result()!.worstCase | currency:'USD' }}</span>
            </div>
            <div class="scenario-item bull">
              <span class="sc-label">Bull (+100%)</span>
              <span class="sc-val">{{ result()!.bestCase | currency:'USD' }}</span>
            </div>
          </div>
        </div>

        <!-- DISCLAIMER -->
        <p class="disclaimer">
          ⚠ Simulação baseada em dados históricos. Não constitui recomendação de investimento.
        </p>
      </ng-container>
    </div>
  `,
  styles: [`
    .simulator-panel {
      background: var(--black-soft);
      border-left: 1px solid var(--black-border);
      overflow-y: auto;
       height: 100vh;
      padding: 32px 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
      position: relative;
      transform: translateX(100%);
      transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .simulator-panel.visible {
      transform: translateX(0);
    }

    .close-btn {
      position: absolute;
      top: 16px;
      right: 16px;
      width: 32px;
      height: 32px;
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      color: var(--text-muted);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
    }

    .close-btn:hover {
      border-color: var(--gold-dim);
      color: var(--gold);
    }

    .panel-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding-right: 40px;
    }

    .panel-coin-img {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }

    .panel-coin-name {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: 16px;
    }

    .panel-coin-symbol {
      font-size: 11px;
      color: var(--text-muted);
      letter-spacing: 0.1em;
    }

    .panel-price {
      margin-left: auto;
      text-align: right;
    }

    .current-price {
      display: block;
      font-size: 15px;
      font-weight: 500;
    }

    .price-change {
      font-size: 12px;
    }

    .price-change.positive { color: var(--green); }
    .price-change.negative { color: var(--red); }

    .gold-divider {
      height: 1px;
      background: linear-gradient(90deg, var(--gold), transparent);
    }

    .section-label {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: var(--gold);
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .input-label {
      font-size: 11px;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .input-wrapper {
      display: flex;
      align-items: center;
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      overflow: hidden;
      transition: border-color 0.15s;
    }

    .input-wrapper:focus-within {
      border-color: var(--gold-dim);
    }

    .input-prefix {
      padding: 10px 12px;
      color: var(--gold);
      font-family: 'DM Mono', monospace;
      background: var(--gold-glow);
      border-right: 1px solid var(--black-border);
    }

    .amount-input {
      flex: 1;
      padding: 10px 14px;
      background: none;
      border: none;
      outline: none;
      color: var(--text-primary);
      font-family: 'DM Mono', monospace;
      font-size: 15px;
    }

    .amount-input::-webkit-outer-spin-button,
    .amount-input::-webkit-inner-spin-button { -webkit-appearance: none; }

    .quick-amounts {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .quick-amounts button {
      padding: 5px 10px;
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      color: var(--text-muted);
      font-size: 11px;
      font-family: 'DM Mono', monospace;
      transition: all 0.15s ease;
    }

    .quick-amounts button:hover {
      border-color: var(--gold-dim);
      color: var(--gold);
    }

    .select-input {
      padding: 10px 14px;
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      color: var(--text-primary);
      font-family: 'DM Mono', monospace;
      font-size: 13px;
      outline: none;
      cursor: pointer;
    }

    .select-input:focus { border-color: var(--gold-dim); }

    .hist-loading {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--text-muted);
      font-size: 12px;
    }

    .mini-loader {
      width: 16px;
      height: 16px;
      border: 2px solid var(--black-border);
      border-top-color: var(--gold);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* RESULT CARD */
    .result-card {
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius-lg);
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .result-top {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .result-col {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .result-label {
      font-size: 10px;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .result-value {
      font-family: 'DM Mono', monospace;
      font-size: 14px;
      color: var(--text-primary);
    }

    .result-value.highlight { color: var(--gold-light); }

    .result-arrow {
      color: var(--text-dim);
      font-size: 18px;
    }

    .profit-display {
      text-align: center;
      padding: 16px;
      border-radius: var(--radius);
      display: flex;
      align-items: baseline;
      justify-content: center;
      gap: 6px;
    }

    .profit-display.profit-pos { background: rgba(76, 175, 132, 0.1); }
    .profit-display.profit-neg { background: rgba(224, 82, 82, 0.1); }

    .profit-sign { font-size: 20px; }
    .profit-amount { font-family: 'Cormorant Garamond', serif; font-size: 28px; font-weight: 600; }
    .profit-percent { font-size: 14px; color: var(--text-muted); }

    .profit-pos .profit-sign,
    .profit-pos .profit-amount,
    .profit-pos .profit-percent { color: var(--green); }

    .profit-neg .profit-sign,
    .profit-neg .profit-amount,
    .profit-neg .profit-percent { color: var(--red); }

    .mini-stats {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .mini-stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid var(--black-border);
    }

    .mini-label { font-size: 11px; color: var(--text-dim); }
    .mini-val { font-size: 12px; color: var(--text-muted); font-family: 'DM Mono', monospace; }

    .scenario-bar {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }

    .scenario-item {
      padding: 10px 12px;
      border-radius: var(--radius);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .scenario-item.bear { background: rgba(224, 82, 82, 0.08); border: 1px solid rgba(224, 82, 82, 0.2); }
    .scenario-item.bull { background: rgba(76, 175, 132, 0.08); border: 1px solid rgba(76, 175, 132, 0.2); }

    .sc-label { font-size: 10px; color: var(--text-dim); }
    .sc-val { font-size: 13px; font-family: 'DM Mono', monospace; }
    .bear .sc-val { color: var(--red); }
    .bull .sc-val { color: var(--green); }

    .disclaimer {
      font-size: 10px;
      color: var(--text-dim);
      line-height: 1.6;
      padding: 12px;
      background: var(--black-card);
      border-radius: var(--radius);
      border-left: 2px solid var(--gold-dim);
    }
  `]
})
export class SimulatorPanelComponent implements OnInit {
  investmentAmount = 1000;
  selectedDays = 30;
  loadingHist = signal(false);
  result = signal<SimulationResult | null>(null);
  entryPrice = signal(0);
  quotas = signal(0);

  quickAmounts = [100, 500, 1000, 5000, 10000];

  private historicalPrices: [number, number][] = [];
  private lastCoinId = '';

  constructor(
    public coinService: SelectedCoinService,
    private cryptoService: CryptoService
  ) {
    // Reage quando a moeda selecionada mudar
  effect(() => {
  const coin = this.coinService.selectedCoin();
  if (coin && coin.id !== this.lastCoinId) {
    this.lastCoinId = coin.id;
    this.loadHistoricalData(coin.id);
  }
}, { allowSignalWrites: true });
  }

  ngOnInit(): void {}

  loadHistoricalData(coinId: string): void {
    this.loadingHist.set(true);
    this.result.set(null);

    this.cryptoService.getHistoricalData(coinId, 365).subscribe({
      next: (data) => {
        this.historicalPrices = data.prices;
        this.loadingHist.set(false);
        this.calculate();
      },
      error: () => {
        this.loadingHist.set(false);
      }
    });
  }

  calculate(): void {
    const coin = this.coinService.selectedCoin();
    if (!coin || this.historicalPrices.length === 0) return;

    const daysAgo = Number(this.selectedDays);
    const targetIndex = Math.max(0, this.historicalPrices.length - daysAgo - 1);
    const entryPriceVal = this.historicalPrices[targetIndex]?.[1] ?? coin.current_price;
    const currentPriceVal = coin.current_price;

    const quotasVal = this.investmentAmount / entryPriceVal;
    const currentValue = quotasVal * currentPriceVal;
    const profit = currentValue - this.investmentAmount;
    const profitPercent = ((currentValue - this.investmentAmount) / this.investmentAmount) * 100;

    this.entryPrice.set(entryPriceVal);
    this.quotas.set(quotasVal);

    this.result.set({
      investedAmount: this.investmentAmount,
      currentValue,
      profit,
      profitPercent,
      bestCase: currentValue * 2,
      worstCase: currentValue * 0.5
    });
  }

  setAmount(amount: number): void {
    this.investmentAmount = amount;
    this.calculate();
  }
}