import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  circulating_supply: number;
  ath: number;
  ath_change_percentage: number;
}

export interface HistoricalData {
  prices: [number, number][];
}

@Injectable({ providedIn: 'root' })
export class CryptoService {
  private baseUrl = 'https://api.coingecko.com/api/v3';

  constructor(private http: HttpClient) {}

  getMarket(currency = 'usd', perPage = 20): Observable<Coin[]> {
    const params = new HttpParams()
      .set('vs_currency', currency)
      .set('order', 'market_cap_desc')
      .set('per_page', perPage)
      .set('page', 1)
      .set('sparkline', false)
      .set('price_change_percentage', '24h');

    return this.http.get<Coin[]>(`${this.baseUrl}/coins/markets`, { params });
  }

  getHistoricalData(coinId: string, days = 30, currency = 'usd'): Observable<HistoricalData> {
    const params = new HttpParams()
      .set('vs_currency', currency)
      .set('days', days)
      .set('interval', 'daily');

    return this.http.get<HistoricalData>(
      `${this.baseUrl}/coins/${coinId}/market_chart`, { params }
    );
  }
}