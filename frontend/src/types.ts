export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
}

export interface CurrencyInfo {
  code: string;
  name: string;
  exchangeRateToUSD: number | null;
}

export interface CountryResponse {
  fullName: string;
  population: number;
  currencies: CurrencyInfo[];
}

export interface Country {
  fullName: string;
  population: number;
  currencies: CurrencyInfo[];
}
