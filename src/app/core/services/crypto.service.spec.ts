import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CryptoService, Coin } from './crypto.service';

describe('CryptoService', () => {
  let service: CryptoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CryptoService]
    });
    service = TestBed.inject(CryptoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve retornar lista de moedas do mercado', () => {
    const mockCoins: Partial<Coin>[] = [
      { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', current_price: 60000, price_change_percentage_24h: 2.5 }
    ];

    service.getMarket('usd', 1).subscribe(coins => {
      expect(coins.length).toBe(1);
      expect(coins[0].id).toBe('bitcoin');
    });

    const req = httpMock.expectOne(r => r.url.includes('/coins/markets'));
    expect(req.request.method).toBe('GET');
    req.flush(mockCoins);
  });

  it('deve buscar dados históricos de uma moeda', () => {
    const mockHist = { prices: [[1700000000000, 60000], [1700086400000, 61000]] };

    service.getHistoricalData('bitcoin', 7).subscribe(data => {
      expect(data.prices.length).toBe(2);
    });

    const req = httpMock.expectOne(r => r.url.includes('/coins/bitcoin/market_chart'));
    expect(req.request.method).toBe('GET');
    req.flush(mockHist);
  });
});