import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from '../../src/app.controller';
import { AppService } from '../../src/app.service';
import { LoginDto, AuthResponse, CountryResponse } from '../../src/types';

describe('AppController', () => {
  let controller: AppController;
  let service: AppService;

  const mockAppService = {
    login: jest.fn(),
    getCountry: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: AppService,
          useValue: mockAppService,
        },
      ],
    }).compile();

    controller = module.get<AppController>(AppController);
    service = module.get<AppService>(AppService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getWelcome', () => {
    it('should return welcome message', () => {
      const result = controller.getWelcome();

      expect(result).toEqual({
        message: 'Welcome to the Country API',
        version: '1.0',
        docs: '/api/docs',
        health: 'OK',
      });
    });
  });

  describe('login', () => {
    it('should call service.login and return auth response', async () => {
      const loginDto: LoginDto = {
        usernameOrEmail: 'testuser',
        password: 'password123',
      };

      const expectedResponse: AuthResponse = {
        access_token: 'mock-jwt-token',
      };

      mockAppService.login.mockResolvedValue(expectedResponse);

      const result = await controller.login(loginDto);

      expect(result).toEqual(expectedResponse);
      expect(mockAppService.login).toHaveBeenCalledWith(loginDto);
      expect(mockAppService.login).toHaveBeenCalledTimes(1);
    });

    it('should propagate service errors', async () => {
      const loginDto: LoginDto = {
        usernameOrEmail: 'testuser',
        password: 'wrongpassword',
      };

      mockAppService.login.mockRejectedValue(
        new Error('Invalid credentials'),
      );

      await expect(controller.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
      expect(mockAppService.login).toHaveBeenCalledWith(loginDto);
    });
  });

  describe('getCountry', () => {
    it('should call service.getCountry and return country response', async () => {
      const countryName = 'United Kingdom';
      const expectedResponse: CountryResponse = {
        fullName: 'United Kingdom',
        population: 67000000,
        currencies: [
          {
            code: 'GBP',
            name: 'British pound',
            exchangeRateToUSD: 0.77,
          },
        ],
      };

      mockAppService.getCountry.mockResolvedValue(expectedResponse);

      const result = await controller.getCountry(countryName);

      expect(result).toEqual(expectedResponse);
      expect(mockAppService.getCountry).toHaveBeenCalledWith(countryName);
      expect(mockAppService.getCountry).toHaveBeenCalledTimes(1);
    });

    it('should propagate service errors', async () => {
      const countryName = 'NonExistentCountry';

      mockAppService.getCountry.mockRejectedValue(
        new Error('Country not found'),
      );

      await expect(controller.getCountry(countryName)).rejects.toThrow(
        'Country not found',
      );
      expect(mockAppService.getCountry).toHaveBeenCalledWith(countryName);
    });
  });
});

