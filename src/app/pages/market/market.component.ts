import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { Subscription, interval } from 'rxjs';
import { switchMap, startWith } from 'rxjs/operators';

import { CryptoService, Coin } from '../../core/services/crypto.service';
import { SelectedCoinService } from '../../core/services/selected-coin.service';
import { CoinCardComponent } from '../../shared/components/coin-card/coin-card.component';
import { SimulatorPanelComponent } from '../simulator/simulator-panel.component';

@Component({
  selector: 'app-market',
  standalone: true,
  imports: [CommonModule, FormsModule, CoinCardComponent, SimulatorPanelComponent],
  animations: [
    trigger('listAnim', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(12px)' }),
          stagger(40, animate('300ms ease-out', style({ opacity: 1, transform: 'none' })))
        ], { optional: true })
      ])
    ])
  ],
  template: `
    <div class="market-layout" [class.panel-open]="coinService.simulatorOpen()">

      <!-- SIDEBAR -->
      <aside class="sidebar">
        <div class="logo">
          <span class="logo-mark">N</span>
          <span class="logo-text">NEXO</span>
        </div>
        <nav class="nav">
          <a class="nav-item active">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
            Mercado
          </a>
        </nav>
        <div class="sidebar-footer">
          <div class="update-status">
            <span class="pulse-dot"></span>
            Atualiza a cada 60s
          </div>
        </div>
      </aside>

      <!-- MAIN CONTENT -->
      <main class="main-content">
        <!-- HEADER -->
        <header class="page-header">
          <div class="header-left">
            <h1 class="page-title">Mercado Cripto</h1>
            <p class="page-subtitle">Top {{ coins().length }} moedas por capitalização de mercado</p>
          </div>
          <div class="header-right">
            <div class="search-box">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input type="text" placeholder="Buscar moeda..." [(ngModel)]="searchQuery" class="search-input">
            </div>
            <div class="currency-toggle">
              <button [class.active]="currency === 'usd'" (click)="setCurrency('usd')">USD</button>
              <button [class.active]="currency === 'brl'" (click)="setCurrency('brl')">BRL</button>
            </div>
          </div>
        </header>

        <!-- STATS BAR -->
        <div class="stats-bar" *ngIf="coins().length > 0">
          <div class="stat-item">
            <span class="stat-label">Total Moedas</span>
            <span class="stat-value">{{ coins().length }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Gainers 24h</span>
            <span class="stat-value positive">{{ gainersCount() }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Losers 24h</span>
            <span class="stat-value negative">{{ losersCount() }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Maior Alta</span>
            <span class="stat-value positive" *ngIf="topGainer()">
              {{ topGainer()!.symbol | uppercase }} +{{ topGainer()!.price_change_percentage_24h | number:'1.2-2' }}%
            </span>
          </div>
        </div>

        <!-- TABLE HEADER -->
        <div class="table-header" *ngIf="!loading()">
          <span>#</span>
          <span>Moeda</span>
          <span>Preço / 24h</span>
          <span>Cap. Mercado</span>
          <span>Volume 24h</span>
          <span></span>
        </div>

        <!-- LOADING -->
        <div class="loading-state" *ngIf="loading()">
          <div class="loader-ring"></div>
          <p>Carregando mercado...</p>
        </div>

        <!-- ERROR -->
        <div class="error-state" *ngIf="error() && !loading()">
          <p>⚠ Erro ao carregar dados. Verifique sua conexão.</p>
          <button (click)="loadData()">Tentar novamente</button>
        </div>

        <!-- COINS LIST -->
        <div class="coins-list" [@listAnim]="filteredCoins().length" *ngIf="!loading() && !error()">
          <app-coin-card
            *ngFor="let coin of filteredCoins(); trackBy: trackById"
            [coin]="coin"
            [isSelected]="coinService.selectedCoin()?.id === coin.id && coinService.simulatorOpen()"
            (select)="onCoinSelect($event)"
          />
          <div class="empty-state" *ngIf="filteredCoins().length === 0">
            Nenhuma moeda encontrada para "{{ searchQuery }}"
          </div>
        </div>
      </main>

      <!-- SIMULATOR PANEL -->
      <app-simulator-panel
        [class.open]="coinService.simulatorOpen()"
      />
    </div>
  `,
  styles: [`
    .market-layout {
      display: grid;
      grid-template-columns: 220px 1fr;
      grid-template-rows: 100vh;
      height: 100vh;
      overflow: hidden;
      transition: grid-template-columns 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .market-layout.panel-open {
      grid-template-columns: 220px 1fr 400px;
    }

    /* SIDEBAR */
    .sidebar {
      background: var(--black-soft);
      border-right: 1px solid var(--black-border);
      display: flex;
      flex-direction: column;
      padding: 32px 0;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 24px 32px;
      border-bottom: 1px solid var(--black-border);
    }

    .logo-mark {
      width: 32px;
      height: 32px;
      background: var(--gold);
      color: var(--black);
      font-family: 'Cormorant Garamond', serif;
      font-weight: 700;
      font-size: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 6px;
    }

    .logo-text {
      font-family: 'Syne', sans-serif;
      font-weight: 800;
      font-size: 18px;
      letter-spacing: 0.15em;
      color: var(--gold-light);
    }

    .nav {
      padding: 24px 16px;
      flex: 1;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius);
      font-size: 13px;
      color: var(--text-muted);
      transition: all 0.15s ease;
      cursor: pointer;
    }

    .nav-item.active, .nav-item:hover {
      background: var(--gold-glow);
      color: var(--gold-light);
    }

    .sidebar-footer {
      padding: 0 24px;
    }

    .update-status {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 11px;
      color: var(--text-dim);
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      background: var(--green);
      border-radius: 50%;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.8); }
    }

    /* MAIN */
    .main-content {
      overflow-y: auto;
      padding: 32px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .page-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
    }

    .page-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 36px;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1;
    }

    .page-subtitle {
      margin-top: 6px;
      font-size: 12px;
      color: var(--text-muted);
      letter-spacing: 0.05em;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .search-box {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      background: var(--black-card);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      color: var(--text-muted);
    }

    .search-input {
      background: none;
      border: none;
      outline: none;
      color: var(--text-primary);
      font-family: 'DM Mono', monospace;
      font-size: 13px;
      width: 160px;
    }

    .search-input::placeholder { color: var(--text-dim); }

    .currency-toggle {
      display: flex;
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    .currency-toggle button {
      padding: 8px 14px;
      background: var(--black-card);
      border: none;
      color: var(--text-muted);
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 12px;
      letter-spacing: 0.08em;
      transition: all 0.15s ease;
    }

    .currency-toggle button.active {
      background: var(--gold-glow);
      color: var(--gold);
    }

    /* STATS BAR */
    .stats-bar {
      display: flex;
      gap: 1px;
      background: var(--black-border);
      border: 1px solid var(--black-border);
      border-radius: var(--radius);
      overflow: hidden;
    }

    .stat-item {
      flex: 1;
      padding: 14px 20px;
      background: var(--black-card);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-label {
      font-size: 10px;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    .stat-value {
      font-family: 'DM Mono', monospace;
      font-size: 16px;
      color: var(--text-primary);
    }

    .stat-value.positive { color: var(--green); }
    .stat-value.negative { color: var(--red); }

    /* TABLE HEADER */
    .table-header {
      display: grid;
      grid-template-columns: 40px 200px 1fr 1fr 1fr auto;
      gap: 16px;
      padding: 0 24px;
      font-size: 10px;
      color: var(--text-dim);
      text-transform: uppercase;
      letter-spacing: 0.1em;
    }

    /* COINS LIST */
    .coins-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    /* LOADING */
    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
      padding: 80px;
      color: var(--text-muted);
    }

    .loader-ring {
      width: 40px;
      height: 40px;
      border: 2px solid var(--black-border);
      border-top-color: var(--gold);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin { to { transform: rotate(360deg); } }

    /* ERROR */
    .error-state {
      text-align: center;
      padding: 60px;
      color: var(--red);
    }

    .error-state button {
      margin-top: 12px;
      padding: 8px 20px;
      background: transparent;
      border: 1px solid var(--red);
      color: var(--red);
      border-radius: var(--radius);
      font-family: 'Syne', sans-serif;
      font-weight: 700;
      font-size: 12px;
    }

    .empty-state {
      text-align: center;
      padding: 40px;
      color: var(--text-dim);
    }
  `]
})
export class MarketComponent implements OnInit, OnDestroy {
  coins = signal<Coin[]>([]);
  loading = signal(true);
  error = signal(false);
  searchQuery = '';
  currency = 'usd';

  private sub?: Subscription;

  filteredCoins = computed(() =>
    this.coins().filter(c =>
      c.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      c.symbol.toLowerCase().includes(this.searchQuery.toLowerCase())
    )
  );

  gainersCount = computed(() =>
    this.coins().filter(c => c.price_change_percentage_24h > 0).length
  );

  losersCount = computed(() =>
    this.coins().filter(c => c.price_change_percentage_24h < 0).length
  );

  topGainer = computed(() =>
    [...this.coins()].sort((a, b) =>
      b.price_change_percentage_24h - a.price_change_percentage_24h
    )[0] || null
  );

  constructor(
    private cryptoService: CryptoService,
    public coinService: SelectedCoinService
  ) {}

  ngOnInit(): void {
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  startPolling(): void {
    this.sub = interval(60000).pipe(
      startWith(0),
      switchMap(() => this.cryptoService.getMarket(this.currency))
    ).subscribe({
      next: (data) => {
        this.coins.set(data);
        this.loading.set(false);
        this.error.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      }
    });
  }

  loadData(): void {
    this.loading.set(true);
    this.error.set(false);
    this.sub?.unsubscribe();
    this.startPolling();
  }

  setCurrency(c: string): void {
    this.currency = c;
    this.loadData();
  }

  onCoinSelect(coin: Coin): void {
    this.coinService.selectCoin(coin);
  }

  trackById(_: number, coin: Coin): string {
    return coin.id;
  }
}