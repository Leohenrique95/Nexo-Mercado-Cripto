import { TestBed } from '@angular/core/testing';
import { SelectedCoinService } from './selected-coin.service';
import { Coin } from './crypto.service';

describe('SelectedCoinService', () => {
  let service: SelectedCoinService;

  const mockCoin: Partial<Coin> = {
    id: 'bitcoin',
    name: 'Bitcoin',
    symbol: 'btc',
    current_price: 60000,
    image: '',
    price_change_percentage_24h: 1.5,
    market_cap: 1200000000000,
    total_volume: 30000000000,
    market_cap_rank: 1,
    high_24h: 61000,
    low_24h: 59000,
    circulating_supply: 19000000,
    ath: 69000,
    ath_change_percentage: -13
  } as Coin;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SelectedCoinService);
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve iniciar sem moeda selecionada', () => {
    expect(service.selectedCoin()).toBeNull();
  });

  it('deve abrir o simulador ao selecionar uma moeda', () => {
    service.selectCoin(mockCoin as Coin);
    expect(service.selectedCoin()?.id).toBe('bitcoin');
    expect(service.simulatorOpen()).toBeTrue();
  });

  it('deve fechar o simulador corretamente', () => {
    service.selectCoin(mockCoin as Coin);
    service.closeSimulator();
    expect(service.simulatorOpen()).toBeFalse();
  });
});