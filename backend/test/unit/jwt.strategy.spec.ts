import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../src/jwt.strategy';
import { JwtPayload } from '../../src/types';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let configService: ConfigService;

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validate', () => {
    it('should return user object for valid payload', async () => {
      const payload: JwtPayload = {
        username: 'testuser',
        sub: 1,
      };

      const result = await strategy.validate(payload);

      expect(result).toEqual({
        userId: 1,
        username: 'testuser',
      });
    });

    it('should throw UnauthorizedException for null payload', async () => {
      await expect(strategy.validate(null as any)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException for undefined payload', async () => {
      await expect(strategy.validate(undefined as any)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should handle payload with different user ID', async () => {
      const payload: JwtPayload = {
        username: 'admin',
        sub: 42,
      };

      const result = await strategy.validate(payload);

      expect(result).toEqual({
        userId: 42,
        username: 'admin',
      });
    });
  });

  describe('constructor', () => {
    it('should use JWT_SECRET from config service', async () => {
      const customConfigService = {
        get: jest.fn().mockReturnValue('custom-secret-key'),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JwtStrategy,
          {
            provide: ConfigService,
            useValue: customConfigService,
          },
        ],
      }).compile();

      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);

      expect(customConfigService.get).toHaveBeenCalledWith('JWT_SECRET');
      expect(jwtStrategy).toBeDefined();
    });

    it('should use default secret when JWT_SECRET is not set', async () => {
      const customConfigService = {
        get: jest.fn().mockReturnValue(undefined),
      };

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          JwtStrategy,
          {
            provide: ConfigService,
            useValue: customConfigService,
          },
        ],
      }).compile();

      const jwtStrategy = module.get<JwtStrategy>(JwtStrategy);

      expect(customConfigService.get).toHaveBeenCalledWith('JWT_SECRET');
      expect(jwtStrategy).toBeDefined();
    });
  });
});

