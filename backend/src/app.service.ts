import {
  Injectable,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom } from 'rxjs';
import { AxiosResponse } from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import {
  AuthResponse,
  CountryResponse,
  FixerResponse,
  JwtPayload,
  LoginDto,
  RestCountryData,
  User,
} from './types';

@Injectable()
export class AppService {
  private readonly dbPath = path.resolve(__dirname, '../../users.json');

  constructor(
    private jwtService: JwtService,
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  async login(credentials: LoginDto): Promise<AuthResponse> {
    // 1. Read Database
    const rawData = fs.readFileSync(this.dbPath, 'utf-8');
    const users: User[] = JSON.parse(rawData);

    // 2. Find User (by Email OR Username)
    const user = users.find(
      (u) =>
        u.username === credentials.usernameOrEmail ||
        u.email === credentials.usernameOrEmail,
    );

    // 3. Verify Password
    if (!user || user.password !== credentials.password) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // 4. Generate Token
    const payload: JwtPayload = { username: user.username, sub: 1 };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }

  async getCountry(name: string): Promise<CountryResponse> {
    // 1. Fetch Country Data
    let countryData: RestCountryData;

    try {
      const countryRes: AxiosResponse<RestCountryData[]> = await lastValueFrom(
        this.httpService.get<RestCountryData[]>(
          `https://restcountries.com/v3.1/name/${name}`,
        ),
      );
      countryData = countryRes.data[0];
    } catch (error) {
      throw new HttpException('Country not found', HttpStatus.NOT_FOUND);
    }

    const fullName: string = countryData.name.official;
    const population: number = countryData.population;
    const currencyKeys: string[] = Object.keys(countryData.currencies);

    // 2. Fetch Exchange Rates
    const fixerKey = this.configService.get<string>('FIXER_API_KEY');
    let rates: Record<string, number> = {};
    let usdRate = 0;

    try {
      const ratesRes: AxiosResponse<FixerResponse> = await lastValueFrom(
        this.httpService.get<FixerResponse>(
          `http://data.fixer.io/api/latest?access_key=${fixerKey}`,
        ),
      );

      if (!ratesRes.data.success || !ratesRes.data.rates) {
        throw new Error('Fixer API Error');
      }

      rates = ratesRes.data.rates;
      usdRate = rates['USD'];
    } catch (error) {
      console.error('Exchange rate fetch failed');
    }

    // 3. Map Data
    const currencyList = currencyKeys.map((code) => {
      const rateToEur: number = rates[code];

      // Calculate Rate to USD
      let rateToUsd: number | null = null;

      // Only calculate if we have both the USD rate and the specific currency rate
      // Fixer.io returns rates with EUR as base (EUR = 1)
      // To convert USD to target currency: (1 USD) * (1/USD_rate EUR) * (target_rate units/EUR)
      // Simplified: target_rate / USD_rate
      if (rateToEur && usdRate) {
        rateToUsd = rateToEur / usdRate;
      }

      return {
        code,
        name: countryData.currencies[code].name,
        exchangeRateToUSD: rateToUsd,
      };
    });

    return {
      fullName,
      population,
      currencies: currencyList,
    };
  }
}
