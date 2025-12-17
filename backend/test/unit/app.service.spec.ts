// Mock fs module before imports
jest.mock('fs', () => ({
  readFileSync: jest.fn(),
}));

import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import * as fs from 'fs';
import { AppService } from '../../src/app.service';
import {
  RestCountryData,
  FixerResponse,
  LoginDto,
  User,
} from '../../src/types';

describe('AppService', () => {
  let service: AppService;
  let jwtService: JwtService;
  let httpService: HttpService;
  let configService: ConfigService;

  const mockJwtService = {
    sign: jest.fn(),
  };

  const mockHttpService = {
    get: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  const mockUsers: User[] = [
    {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    },
    {
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123',
    },
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppService,
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: HttpService,
          useValue: mockHttpService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AppService>(AppService);
    jwtService = module.get<JwtService>(JwtService);
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);

    // Mock fs.readFileSync
    (fs.readFileSync as jest.Mock).mockReturnValue(JSON.stringify(mockUsers));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should return access token for valid username credentials', async () => {
      const credentials: LoginDto = {
        usernameOrEmail: 'testuser',
        password: 'password123',
      };
      const expectedToken = 'mock-jwt-token';

      mockJwtService.sign.mockReturnValue(expectedToken);

      const result = await service.login(credentials);

      expect(result).toEqual({ access_token: expectedToken });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        username: 'testuser',
        sub: 1,
      });
      expect(fs.readFileSync).toHaveBeenCalled();
    });

    it('should return access token for valid email credentials', async () => {
      const credentials: LoginDto = {
        usernameOrEmail: 'test@example.com',
        password: 'password123',
      };
      const expectedToken = 'mock-jwt-token';

      mockJwtService.sign.mockReturnValue(expectedToken);

      const result = await service.login(credentials);

      expect(result).toEqual({ access_token: expectedToken });
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        username: 'testuser',
        sub: 1,
      });
    });

    it('should throw UnauthorizedException for invalid password', async () => {
      const credentials: LoginDto = {
        usernameOrEmail: 'testuser',
        password: 'wrongpassword',
      };

      await expect(service.login(credentials)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(credentials)).rejects.toThrow(
        'Invalid credentials',
      );
      expect(mockJwtService.sign).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException for non-existent user', async () => {
      const credentials: LoginDto = {
        usernameOrEmail: 'nonexistent',
        password: 'password123',
      };

      await expect(service.login(credentials)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(service.login(credentials)).rejects.toThrow(
        'Invalid credentials',
      );
      expect(mockJwtService.sign).not.toHaveBeenCalled();
    });
  });

  describe('getCountry', () => {
    const mockCountryData: RestCountryData = {
      name: {
        official: 'United Kingdom',
        common: 'United Kingdom',
      },
      population: 67000000,
      currencies: {
        GBP: {
          name: 'British pound',
          symbol: '£',
        },
      },
    };

    const mockFixerResponse: FixerResponse = {
      success: true,
      rates: {
        USD: 1.1,
        GBP: 0.85,
        EUR: 1.0,
      },
    };

    beforeEach(() => {
      mockConfigService.get.mockReturnValue('test-api-key');
    });

    it('should return country data with exchange rates', async () => {
      const countryResponse: AxiosResponse<RestCountryData[]> = {
        data: [mockCountryData],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const fixerResponse: AxiosResponse<FixerResponse> = {
        data: mockFixerResponse,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get
        .mockReturnValueOnce(of(countryResponse))
        .mockReturnValueOnce(of(fixerResponse));

      const result = await service.getCountry('United Kingdom');

      expect(result).toEqual({
        fullName: 'United Kingdom',
        population: 67000000,
        currencies: [
          {
            code: 'GBP',
            name: 'British pound',
            exchangeRateToUSD: 0.85 / 1.1, // rateToEur / usdRate
          },
        ],
      });

      expect(mockHttpService.get).toHaveBeenCalledTimes(2);
      expect(mockConfigService.get).toHaveBeenCalledWith('FIXER_API_KEY');
    });

    it('should handle country with multiple currencies', async () => {
      const multiCurrencyData: RestCountryData = {
        name: {
          official: 'Test Country',
          common: 'Test',
        },
        population: 1000000,
        currencies: {
          USD: { name: 'US Dollar', symbol: '$' },
          EUR: { name: 'Euro', symbol: '€' },
        },
      };

      const countryResponse: AxiosResponse<RestCountryData[]> = {
        data: [multiCurrencyData],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const fixerResponse: AxiosResponse<FixerResponse> = {
        data: {
          success: true,
          rates: {
            USD: 1.1,
            EUR: 1.0,
          },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get
        .mockReturnValueOnce(of(countryResponse))
        .mockReturnValueOnce(of(fixerResponse));

      const result = await service.getCountry('Test');

      expect(result.currencies).toHaveLength(2);
      expect(result.currencies[0].code).toBe('USD');
      expect(result.currencies[1].code).toBe('EUR');
    });

    it('should throw HttpException when country is not found', async () => {
      mockHttpService.get.mockReturnValue(
        throwError(() => new Error('Not found')),
      );

      await expect(service.getCountry('NonExistentCountry')).rejects.toThrow(
        HttpException,
      );
      await expect(service.getCountry('NonExistentCountry')).rejects.toThrow(
        'Country not found',
      );
    });

    it('should handle missing exchange rates gracefully', async () => {
      const countryResponse: AxiosResponse<RestCountryData[]> = {
        data: [mockCountryData],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get
        .mockReturnValueOnce(of(countryResponse))
        .mockReturnValueOnce(throwError(() => new Error('API Error')));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await service.getCountry('United Kingdom');

      expect(result.currencies[0].exchangeRateToUSD).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Exchange rate fetch failed');

      consoleSpy.mockRestore();
    });

    it('should handle Fixer API error response', async () => {
      const countryResponse: AxiosResponse<RestCountryData[]> = {
        data: [mockCountryData],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const fixerErrorResponse: AxiosResponse<FixerResponse> = {
        data: {
          success: false,
          rates: {},
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get
        .mockReturnValueOnce(of(countryResponse))
        .mockReturnValueOnce(of(fixerErrorResponse));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await service.getCountry('United Kingdom');

      expect(result.currencies[0].exchangeRateToUSD).toBeNull();
      expect(consoleSpy).toHaveBeenCalledWith('Exchange rate fetch failed');

      consoleSpy.mockRestore();
    });

    it('should calculate exchange rate correctly', async () => {
      const countryResponse: AxiosResponse<RestCountryData[]> = {
        data: [mockCountryData],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const fixerResponse: AxiosResponse<FixerResponse> = {
        data: {
          success: true,
          rates: {
            USD: 1.1, // 1 EUR = 1.1 USD
            GBP: 0.85, // 1 EUR = 0.85 GBP
          },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get
        .mockReturnValueOnce(of(countryResponse))
        .mockReturnValueOnce(of(fixerResponse));

      const result = await service.getCountry('United Kingdom');

      // Expected: 0.85 / 1.1 = 0.772727...
      expect(result.currencies[0].exchangeRateToUSD).toBeCloseTo(0.7727, 4);
    });

    it('should handle currency without exchange rate', async () => {
      const countryResponse: AxiosResponse<RestCountryData[]> = {
        data: [mockCountryData],
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      const fixerResponse: AxiosResponse<FixerResponse> = {
        data: {
          success: true,
          rates: {
            USD: 1.1,
            // GBP not in rates
          },
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      };

      mockHttpService.get
        .mockReturnValueOnce(of(countryResponse))
        .mockReturnValueOnce(of(fixerResponse));

      const result = await service.getCountry('United Kingdom');

      expect(result.currencies[0].exchangeRateToUSD).toBeNull();
    });
  });
});

